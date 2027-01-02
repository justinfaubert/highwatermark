/* Original sampled score + performance kit. The Web Audio clock runs independently of the rendering rate. */
const SFX = (()=>{
  'use strict';
  let ac, bus, fx, scoreFilter, wetFilter, scoreDucker, stereo, centre;
  let location='title', paused=false, muted=false, immersed=false;
  let lastPulse=0, rightBoot=false, leaves, wind;
  const loops=Object.create(null), decoded=Object.create(null), recent=Object.create(null);
  const waiting=[];
  const fetching=new Set();
  // Justin’s long masters finish on a decaying tail. The overlap is in
  // seconds, short enough to leave the last attack of each cue intact.
  const overlaps={TheOtherSide:.42,GlassBeforeDawn:.34,Lido:.18,copper:.68,Saltwind:.82,breakwater:.24,cantor:.21};
  const marks=new Map();
  let requestedScore,decodingScore;
  let reportFailure;
  const cuts={
    homeRelease:[0,1.13,'bodyCloth'], wetCuff:[1.25,.62,'bodyCloth'],
    air:[0,.49], clink:[.59,.664], leather:[1.354,.571], draw:[2.025,.97],
    pip:[3.095,.7], gold:[3.895,.6], up:[4.595,.821], desk:[5.516,1.03],
    buoy:[6.646,.766], swish:[7.512,.795], dive:[8.407,2.646], toll:[11.153,4.67], growl:[15.923,3.282],
    hammer:[0,.724,'arms'], shell:[.824,.955,'arms'], tink:[1.879,.156,'arms'],
    whine:[2.135,.806,'arms'], stepA:[3.041,.286,'arms'], stepB:[3.427,.492,'arms'],
    leaf1:[0,.24,'woodKit'],leaf2:[.3,.24,'woodKit'],leaf3:[.6,.24,'woodKit'],leaf4:[.9,.24,'woodKit'],
    creak:[1.2,.68,'woodKit'],wing:[2,.58,'woodKit'],birdA:[2.7,1.65,'woodKit'],birdB:[4.5,1.65,'woodKit']
  };
  const space={windHarp:.28,wings:.37,fisher:.41,move:.045,next:.045,talk:.065,coin:.04,hit:.04,splash:.18,swim:.33,bubble:.15,roar:.48,
               enemy:.19,bolt:.085,hurt:.12,charge:.33,miss:.075,jump:.06,dash:.06,land:.085,slash:.06,bell:.20,
               shoot:.047,blast:.11,ricochet:.078,parry:.085,step:.125};
  const volume=(v,into)=>{
    const n=ac.createGain();n.gain.value=v;n.connect(into);return n;
  };
  function smooth(param,value,tc=.05) {
    const t=ac.currentTime;
    param.cancelScheduledValues(t);
    param.setTargetAtTime(value,t,tc);
  }
  function filter(into,hz){
    const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=hz;f.Q.value=.1;f.connect(into);return f
  }
  function pan(into,side){
    if(!ac.createStereoPanner)return into;
    const f=ac.createStereoPanner();f.pan.value=side;f.connect(into);return f
  }
  // A single short source excites the canopy and the leaf litter. Its seed
  // is private so listening, muting or restoring never changes the world.
  function rustle(){
    if(leaves)return leaves;
    leaves=ac.createBuffer(1,64529,24000);
    const samples=leaves.getChannelData(0);
    let seed=213123;
    for(let i=0;i<samples.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      samples[i]=seed/2147483648-1
    }
    return leaves
  }
  // One set of voices for the whole crossing. A bank can arrive mid-run,
  // after a retry or after leaving. Only the current wood gets to start it.
  function canopy(inside){
    if(!inside){
      if(wind){
        smooth(wind.fader.gain,0,.04);
        for(const node of wind.sources)node.stop(ac.currentTime+.31);
        wind=null
      }
      return
    }
    if(!wind){
      const fader=volume(0,bus), direction=pan(fader,0);
      const gust=volume(0,fader), top=filter(gust,1300);
      top.Q.value=.78;
      const bottom=filter(top,184);bottom.type='highpass';
      const air=ac.createBufferSource();
      air.buffer=rustle();air.loop=true;air.connect(bottom);air.start();
      wind={fader,trees:volume(.14,fader),water:volume(0,direction),direction,
            gust,top,sources:[air],last:null,step:0};
      smooth(fader.gain,1,.115)
    }
    for(const key of ['woodWind','woodFalls','woodKit']){
      if(!decoded[key]){requestBank(key,key==='woodKit'?0:key==='woodWind'?9:34);continue}
      if(key==='woodKit'||wind[key])continue;
      const voice=ac.createBufferSource();
      voice.buffer=decoded[key];voice.loop=true;
      voice.connect(key==='woodWind'?wind.trees:wind.water);
      voice.start();wind[key]=voice;wind.sources.push(voice)
    }
  }
  function wood(x,y,t,force=0){
    if(!wind||paused||muted||document.hidden)return;
    const w=wind,jet=Math.max(0,Math.min(1,force));
    if(w.last===null||t<w.last||t-w.last>1){
      // A restored save gets a new conversational pause, never a backlog.
      w.call=t+3.6;w.answer=false;w.side=1
    }else if(t-w.last<.032&&Math.abs(jet-w.jet)<.12)return;
    // A boot at the vent feels a draft. Climbing into the column opens
    // the top of the spectrum as the air moves past the runner's ears.
    const dt=t-w.last;
    const lift=w.last!==null&&dt>0&&dt<.25?Math.min(1,Math.max(0,(w.y-y)/(dt*660))):0;
    const rush=jet*(.27+.73*lift);
    w.last=t;w.jet=jet;w.y=y;
    const high=Math.min(1,Math.max(0,(610-y)/1500));
    const breeze=typeof seaBreeze==='function'?seaBreeze(x,t):.5;
    // Hear both channels from the island between them. Rise above their
    // spray and leave the close drops behind while the wind opens up.
    const a=(10085-x)/670,b=(11460-x)/715;
    const west=1/(1+a*a),east=1/(1+b*b);
    const side=(a*west+b*east)/(west+east);
    if(w.direction.pan)smooth(w.direction.pan,.76*Math.tanh(side*1.5),.085);
    smooth(w.water.gain,.235*Math.min(1,west+east)*(1-.89*high),.107);
    smooth(w.trees.gain,.125+.054*breeze+.07*high+.085*rush,.153);
    smooth(w.top.frequency,780+580*breeze+860*high+720*rush,.058);
    smooth(w.gust.gain,.008+.019*high+.073*rush,jet>.15?.05:.129);
    if(t<w.call||!decoded.woodKit)return;
    // Different voices on opposite banks. Use the world clock for the
    // rests and send each phrase through the same exit fade as the trees.
    const answer=w.answer;
    const level=(.107-.042*high)*(1-.59*jet);
    samplePlayer(ac.currentTime)(answer?'birdB':'birdA',level,.89+.19*Math.random(),
      0,1.94,0,pan(w.fader,w.side*(answer?-.58:.69)));
    w.call=t+(answer?8.4+Math.random()*7.2:2.1+Math.random()*1.75);
    if(answer)w.side*=-1;
    w.answer=!answer
  }
  // Reeds of wire in the updraft. Adjacent strings take a little
  // longer to speak, then beat against the first as the gust dies away.
  function windHarp(slot){
    if(!wind)return;
    const now=ac.currentTime,index=Math.max(0,Math.min(2,slot|0));
    const root=[146.83,174.61,220][index],body=volume(1,wind.fader);
    const side=(index-1)*.24;
    // Air catching rough wire, then the hemp settling on the frame.
    const rasp=ac.createBufferSource(),gain=volume(0,pan(body,side));
    const edge=filter(gain,root*5);
    edge.type='bandpass';edge.Q.value=2.45;
    edge.frequency.exponentialRampToValueAtTime(root*14,now+.115);
    edge.frequency.exponentialRampToValueAtTime(root*3,now+.96);
    gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.069,now+.055);
    gain.gain.exponentialRampToValueAtTime(.0001,now+1.42);
    rasp.buffer=rustle();rasp.connect(edge);
    rasp.start(now,.25*index);rasp.stop(now+1.45);
    samplePlayer(now)('creak',.069,1.41+index*.13,0,.127,0,body);
    // Partial, strength, delay, rise, decay and spread across the frame.
    for(const [multiple,level,delay,rise,tail,spread] of [
       [1,.027,0,.012,2.25,0],[2,.019,.004,.07,4.05,-.22],
       [2.008,.014,.038,.124,3.64,.22],[3.003,.021,.011,.136,4.8,.30],
       [2.993,.017,.06,.26,4.26,-.24],[4.006,.031,.003,.053,5.18,-.35],
       [4.021,.021,.052,.151,4.62,.28],[6.015,.023,.03,.083,4.55,.35],
       [5.991,.017,.17,.31,4.2,-.41],[8.046,.015,.001,.019,2.88,.42],
       [8.093,.009,.145,.289,2.24,-.54],[11.12,.007,0,.019,.69,-.29]]){
      const at=now+.003+delay,hz=root*multiple;
      const voice=ac.createOscillator(),a=volume(0,pan(body,side+spread)),g=a.gain;
      voice.frequency.setValueAtTime(hz*(1-.014*multiple**.5),at);
      voice.frequency.exponentialRampToValueAtTime(hz*1.002,at+rise);
      voice.frequency.exponentialRampToValueAtTime(hz,at+rise+.29);
      g.setValueAtTime(0,at);g.linearRampToValueAtTime(level,at+rise);
      g.exponentialRampToValueAtTime(level*.46,at+rise+tail*.34);
      g.exponentialRampToValueAtTime(.00004,at+rise+tail);
      voice.connect(a);voice.start(at);voice.stop(at+rise+tail+.015)
    }
    dip(.6,1.14,.71)
  }
  function wake(){
    if(ac&&(ac.state==='suspended'||ac.state==='interrupted')) ac.resume().catch(()=>{});
  }
  // The Tile Sea shares its music with the town below. Its air follows
  // the height of the eaves and the same crosswind that catches the sail.
  // A late network decode can fill the bank but cannot reopen this scene.
  let eaves,clothBus,askedForAir=false;
  function quietClose(){
    if(eaves){
      smooth(eaves.amp.gain,0,.034);
      eaves.voice.stop(ac.currentTime+.23);eaves=null
    }
    if(clothBus){smooth(clothBus.gain,0,.024);clothBus=null}
  }
  function roof(force,y){
    if(!ac||location!=='liria'||paused||muted||document.hidden)return;
    if(!decoded.roofAir){
      // Only one attempt from the simulation, even for a broken local
      // file. The stream loader owns retries from the recovery screen.
      if(!askedForAir){askedForAir=true;requestBank('roofAir')}
      return
    }
    const now=ac.currentTime;
    if(!eaves){
      const amp=volume(0,fx),edge=filter(amp,690),voice=ac.createBufferSource();
      voice.buffer=decoded.roofAir;voice.loop=true;
      edge.Q.value=.68;
      voice.connect(edge);voice.start(now,now%voice.buffer.duration);
      eaves={voice,amp,edge,next:now}
    }
    if(now<eaves.next)return;
    eaves.next=now+.04;
    const high=Math.max(0,Math.min(1,(1110-y)/790));
    const gust=Math.max(0,Math.min(1,force/212));
    // Behind the bell tower the pitch falls away. Let the catch and
    // strain cues carry across it without dipping the rest of the score.
    smooth(eaves.amp.gain,.007+.045*high+.106*gust,.14);
    smooth(eaves.edge.frequency,590+1420*high+3100*gust,.11);
    smooth(eaves.voice.playbackRate,.86+.15*high+.08*gust,.19)
  }
  function movement(event,contact){
    // No pending queue. A delayed cloth sound would miss the wrist.
    const strength=Math.min(1,contact?.strength??1),home=event==='homeRelease';
    if(!decoded.bodyCloth||location==='title'||home&&location!=='berta'||!(strength>0))return;
    const now=ac.currentTime;
    if(now-(recent[event]??-2)<(home?1.2:.55))return;
    recent[event]=now;
    clothBus??=volume(1,fx);
    const level=home?.19:.26,side=Math.max(-1,Math.min(1,contact?.side||0));
    samplePlayer(now)(event,level*strength,home?.94:1,0,2,0,side?pan(clothBus,side):clothBus)
  }
  function output(){
    if(!ac)return;
    if(paused||muted||document.hidden)quietClose();
    smooth(bus.gain,paused||muted||document.hidden?0:.80,.018);
  }
  function unlock(){
    if(ac){wake();return}
    const A=window.AudioContext||window.webkitAudioContext;
    if(!A||typeof SOUNDS==='undefined')return;
    try {ac=new A({latencyHint:'interactive'})} catch {return}
    wake();
    const limit=ac.createWaveShaper(), curve=new Float32Array(4097);
    for(let i=0;i<curve.length;i++){
      const x=i/2048-1,a=Math.abs(x);
      curve[i]=a<.74?x:Math.sign(x)*(.74+.23*Math.tanh((a-.74)/.23));
    }
    limit.curve=curve;limit.connect(ac.destination);
    // Downmix before the limiter. Two short complementary fades let a
    // listener put the glass on while an echo is still in the water.
    stereo=volume(1,limit);centre=volume(0,limit);
    centre.channelCount=1;centre.channelCountMode='explicit';
    bus=volume(0,stereo);bus.connect(centre);fx=volume(1,bus);
    wetFilter=filter(fx,16800);scoreFilter=filter(bus,16800);scoreDucker=volume(1,scoreFilter);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();output()});
    output();
    requestBank('kit');requestBank('arms',1);requestBank('bodyCloth',2);
    mix()
  }
  // Play the opening once, then overlap its return with the final reverb.
  // The sample immediately after the overlap follows the mixed tail in
  // the audio clock. Changing room or frame rate cannot move the seam.
  function joinScore(buf,seconds){
    const n=Math.round(seconds*buf.sampleRate),ramp=Math.round(.03*buf.sampleRate);
    if(n*2>buf.length)return;
    for(let c=0;c<buf.numberOfChannels;c++){
      const a=buf.getChannelData(c),end=a.length-n;
      for(let i=0;i<n;i++){
        const out=Math.min(1,(n-i-1)/ramp),intro=Math.min(1,i/ramp);
        a[end+i]=a[end+i]*out+a[i]*intro
      }
    }
  }
  function embeddedSound(src){
    const s=src.slice(src.indexOf(',')+1);
    if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s).buffer;
    const raw=atob(s),bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    return bytes.buffer
  }
  function bankReady(key,buf){
    if(overlaps[key]){
      // A stream can complete after a change of scene. Never let a late
      // response evict the playing score. Only one long master stays hot.
      if(requestedScore!==key&&decoded[requestedScore])return;
      for(const k in overlaps)delete decoded[k];
      joinScore(buf,overlaps[key])
    }
    decoded[key]=buf;
    if(key==='kit'){
      const t=performance.now();
      for(const [event,when,contact] of waiting.splice(0))if(t-when<300)play(event,contact);
    }else if(key!=='arms'&&key!=='bodyCloth'&&key!=='roofAir')mix()
  }
  async function requestBank(key,delay=0){
    if(decoded[key]||fetching.has(key)||!SOUNDS[key])return;
    if(!STREAM&&overlaps[key]&&decodingScore)return;
    fetching.add(key);
    if(!STREAM){
      // Starting the journey with the first key can skip the title bank
      // entirely. Serialize the large PCM allocations on fast transitions.
      if(overlaps[key])decodingScore=key;
      const decode=async()=>{
        try{
          if(overlaps[key]&&key!==requestedScore)return;
          const buf=await ac.decodeAudioData(embeddedSound(SOUNDS[key]));
          bankReady(key,buf)
        }catch{/* Keep the effects and the rest of the game available. */}
        finally{
          fetching.delete(key);
          if(decodingScore===key){
            decodingScore=null;
            if(requestedScore&&requestedScore!==key)requestBank(requestedScore)
          }
        }
      };
      if(delay)setTimeout(decode,delay);
      else decode();
      return
    }
    const abort=new AbortController(),limit=setTimeout(()=>abort.abort(),20000);
    try{
      const response=await fetch(SOUNDS[key],{signal:abort.signal});
      if(!response.ok)throw Error();
      bankReady(key,await ac.decodeAudioData(await response.arrayBuffer()));
      fetching.delete(key)
    }catch{
      // Keep failed banks out of the mix until the player chooses to retry.
      reportFailure(key,()=>{fetching.delete(key);requestBank(key)})
    }finally{clearTimeout(limit)}
  }
  function loop(key,level,tc=.15){
    if(!loops[key]&&!decoded[key]){
      if(level>0)requestBank(key,overlaps[key]?18:0);
      return
    }
    let ch=loops[key];
    if(!ch&&level>0){
      const voice=ac.createBufferSource();
      voice.buffer=decoded[key];
      voice.loop=true;
      const fader=volume(0,key==='wash'?bus:scoreDucker);
      // A step into the shop or a look back from the roof shouldn't
      // repeat the introduction. The title and each battle open afresh.
      const mark=marks.get(key),now=ac.currentTime;
      const offset=mark&&now-mark.left<90?mark.position:0;
      if(overlaps[key]){voice.loopStart=overlaps[key];voice.loopEnd=voice.buffer.duration}
      const ceiling=key==='Lido'?filter(fader,19000):null;
      voice.connect(ceiling||fader);voice.start(now,offset);
      ch=loops[key]={voice,fader,at:now-offset,ceiling};
    }
    if(!ch)return;
    smooth(ch.fader.gain,level,tc);
    if(level===0&&key!=='wash'&&key!=='miramar'){
      if(key==='Saltwind'||key==='breakwater'||key==='GlassBeforeDawn'){
        const pos=ac.currentTime-ch.at,n=ch.voice.buffer.duration,head=ch.voice.loopStart;
        const position=pos<n?pos:head+(pos-n)%(n-head);
        marks.set(key,{left:ac.currentTime,position})
      }
      ch.voice.stop(ac.currentTime+tc*7);
      delete loops[key];
    }
  }
  function mix(){
    if(!ac)return;
    const choir=location==='lowChoir';
    const gallery=location==='lidoGallery',passage=location==='backPassage',club=location==='lido'||gallery||passage,fight=location==='boss', arcade=location==='arcade'||location==='arsenal'||choir, intro=location==='title';
    const kitchen=location==='otherKitchen'||location==='silver',home=location==='berta',quay=location==='waterside';
    const inside=location==='assay'||location==='relay'||location==='supper'||location==='alcove';
    const street=location==='heights'||location==='lucero'||location==='azul'||location==='patio';
    const forest=location==='wood',town=location==='liria'||forest||inside||street,mill=location==='mill',shore=location==='shore'||mill||location==='sixth';
    // Keep the kitchen running through the reverse shot. The bedroom begins
    // as the water clears, so staying to listen never costs a second intro.
    requestedScore=kitchen?'TheOtherSide':home?'GlassBeforeDawn':club?'Lido':intro?'copper':forest?'Saltwind':arcade?'breakwater':fight?'cantor':null;
    loop('Lido',passage?.248:gallery?.203:club?.328:0,.084);
    if(loops.Lido?.ceiling)smooth(loops.Lido.ceiling.frequency,passage?1260:gallery?580:19000,.18);
    loop('TheOtherSide',kitchen?(location==='silver'?.69:1.21):0,.33);
    loop('GlassBeforeDawn',home?.298:0,home?.42:.29);
    loop('copper',intro?.29:0,intro?.023:.085);
    canopy(forest);millRoom(mill);hydroRoom(choir);
    loop('Liria',quay?.215:inside?.152:location==='heights'?.19:street?.26:location==='liria'?.327:0,.24);
    loop('Saltwind',forest?.294:0,forest?.052:.26);
    const fort=location==='serein';
    loop('Serein',fort?.32:0,.12);
    loop('miramar',home||kitchen||quay||club||fight||arcade||intro||town||shore||fort?0:location==='end'?.40:immersed?.296:.327,fight||arcade?.09:.18);
    loop('breakwater',choir&&immersed?.236:arcade?.30:0,arcade?.022:.105);
    loop('cantor',fight?.304:0,fight?.026:.10);
    if(intro)marks.clear();
    loop('wash',home?.032:quay?.083:kitchen?.019:choir?(immersed?.096:.145):location==='sixth'?.25:inside?.028:street?.076:mill?.07:shore?.14:immersed?(fight?.147:.26):0,.115);
    if(choir){hydroMix();return}
    smooth(scoreFilter.frequency,location==='silver'?1800:immersed?(fight||arcade?6400:2250):home||kitchen?10200:inside?3580:17400,.18);
    smooth(wetFilter.frequency,immersed?3700:17200,.075);
  }
  function scene(key){
    // A descent from roofs to Liria can keep the same scene key.
    quietClose();
    if(location===key)return;
    location=key;immersed=['deep','room','sluice','boss'].includes(key);mix();
  }
  function wet(v){
    if(immersed!==!!v){immersed=!!v;mix()}
  }
  function dip(level,hold,recover){
    const p=scoreDucker.gain,now=ac.currentTime;
    if(lastPulse>now&&level>.2)return;
    lastPulse=now+hold;
    p.cancelScheduledValues(now);p.setTargetAtTime(level,now,.012);
    p.setTargetAtTime(1,now+hold,recover);
  }
  // Inharmonic modes of a single casting. Neighbouring partials beat as
  // the lip flexes. The mouth loses its bright edge before the skirt fades.
  function bronze(now,last){
    const t=now+.019,body=volume(last?1:.78,fx);
    const wall=ac.createDelay(1);
    wall.delayTime.value=.22;wall.connect(filter(volume(.19,pan(fx,-.56)),1250));body.connect(wall);
    if(last){
      const water=ac.createDelay(2);
      water.delayTime.value=1.21;
      water.connect(filter(volume(.125,pan(fx,.58)),530));body.connect(water)
    }
    for(const [hz,peak,life] of [
        [135.5,.091,6.4],[270.7,.081,5.1],[272.3,.051,4.3],[323.4,.051,3.8],
        [408.3,.033,3],[537.4,.045,3.6],[542.7,.032,2.6],[727,.036,1.9],
        [849,.022,1.55],[1096,.019,1.12],[1524,.015,.69],[2098,.011,.43]]){
      const ring=ac.createOscillator(),amp=volume(0,body),g=amp.gain;
      ring.frequency.value=hz;
      g.setValueAtTime(0,t);
      g.linearRampToValueAtTime(peak,t+.003+1.8/hz);
      g.exponentialRampToValueAtTime(.0001,t+life);
      ring.connect(amp);ring.start(t);ring.stop(t+life+.01)
    }
    dip(last?.27:.46,last?.55:.32,.41)
  }
  // Low-pass cutoff, boot pitch, contact, scuff, short material resonance.
  const soles={
    stone:[1360,.81,.082,.026,242],
    tile: [1540,.86,.074,.024,370],
    wood: [1030,.73,.078,.030,168],
    soil: [ 760,.69,.064,.042,121],
    moss: [ 535,.62,.051,.033,96]
  };
  function stepSound(now,land,contact,fire,drift){
    const {surface='stone',weight=.77,soft=.83,pitch=1}=contact||{};
    const [hz,rate,sole,drag,body]=soles[surface]||soles.stone;
    const level=soft*weight*(land?1.49:1),rateScale=drift*pitch;
    rightBoot=!rightBoot;
    const cut=filter(wetFilter,hz*(.55+soft*.45)*rateScale);
    const plant=now+.003;
    // Heel contact followed by roll and release. The fastest hard click is
    // kept beneath both the leather body and the low surface response.
    fire(rightBoot?'stepA':'stepB',level*sole,rate*rateScale*(rightBoot?1:.96),0,.174,.003,cut);
    fire('leather',level*drag,.63*rateScale,.023,.151,.089,cut);
    const foot=ac.createOscillator(),amp=volume(0,wetFilter),g=amp.gain;
    foot.frequency.setValueAtTime(body*rateScale,plant);
    foot.frequency.exponentialRampToValueAtTime(body*.78,plant+.057);
    g.setValueAtTime(0,plant);g.linearRampToValueAtTime(.031*level,plant+.011);
    g.exponentialRampToValueAtTime(.00008,plant+(surface==='wood'?.145:.088));
    foot.connect(amp);foot.start(plant);foot.stop(plant+.15);
    if(wind&&decoded.woodKit&&(surface==='soil'||surface==='moss')){
      // Let one boot shift the leaves as the other plants. Keep the drop
      // into moss short and dark so a full sprint never turns into a hiss.
      const softBed=surface==='moss';
      wind.step=(wind.step+1+Math.floor(Math.random()*3))%4;
      fire('leaf'+(1+wind.step),level*(softBed?.063:.103),rateScale*(softBed?.79:.94),
        .009,land?.229:.169,0,filter(wind.fader,softBed?1530:3170))
    }else if(surface==='moss'||surface==='soil'){
      const grit=ac.createBufferSource(),fader=volume(0,filter(wetFilter,2250));
      grit.buffer=rustle();grit.playbackRate.value=rateScale;
      fader.gain.setValueAtTime(0,plant);
      fader.gain.linearRampToValueAtTime(level*drag*.81,plant+.029);
      fader.gain.exponentialRampToValueAtTime(.0001,plant+.21);
      grit.connect(fader);grit.start(plant,Math.random()*2,.23)
    }
  }
  function samplePlayer(now){
    return function fire(cut,vol,rate=1,delay=0,len=9,skip=0,output=wetFilter){
      const [offset,duration,bank='kit']=cuts[cut], t=now+.003+delay;
      const size=Math.min(len,(duration-skip-.002)/rate);
      if(size<=0||!decoded[bank])return;
      const n=ac.createBufferSource();
      n.buffer=decoded[bank];n.playbackRate.value=rate;
      const amp=volume(0,output===1?fx:output), g=amp.gain;
      n.connect(amp);
      const onset=Math.min(.003,size*.12),release=Math.min(size*.35,.074);
      g.setValueAtTime(0,t);g.linearRampToValueAtTime(vol,t+onset);g.setValueAtTime(vol,t+size-release);
      g.linearRampToValueAtTime(0,t+size);
      n.start(t,offset+skip);n.stop(t+size+.005);
    }
  }
  // The Low Choir continues Breakwater on the same transport as the
  // Arsenal. Keep the hearing aid, pressure and reflections local to it.
  let sea,reef;
  function shrimpBed(){
    if(reef)return reef;
    // Tiny paired pressure spikes with irregular quiet gaps. Their long
    // rests come from the same local bed that covers noise in play.
    const rate=24000;
    reef=ac.createBuffer(1,92613,rate);
    const a=reef.getChannelData(0);
    let seed=9817;
    function draw(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    for(let i=0;i<720;i++){
      const start=Math.floor(draw()*(a.length-245)),level=.06+draw()**4*.56;
      const hz=1300+draw()*4300;
      for(let k=0;k<92;k++){
        const tick=level*Math.exp(-k/14)*(.65*Math.sin(6.283*hz*k/rate)+draw()-.5);
        a[start+k]+=tick;a[start+k+137]-=.33*tick
      }
    }
    return reef
  }
  function hydroRoom(inside){
    if(!inside){
      if(!sea)return;
      smooth(centre.gain,0,.024);smooth(stereo.gain,1,.024);
      smooth(sea.fader.gain,0,.029);
      sea.reef.stop(ac.currentTime+.24);sea=null;return
    }
    if(sea)return;
    const fader=volume(0,fx),drift=volume(1,fader),shells=volume(0,fader);
    // A short, almost dark reply. Dry bone contacts bypass the nave.
    const wall=ac.createDelay(.3);wall.delayTime.value=.163;
    wall.connect(filter(volume(.173,fader),1100));drift.connect(wall);
    const reef=ac.createBufferSource();
    reef.buffer=shrimpBed();reef.loop=true;reef.connect(filter(shells,4470));reef.start();
    sea={fader,drift,shells,reef,last:{},band:0,glass:false,clock:null};
    smooth(fader.gain,1,.052)
  }
  function hydroMix(){
    const band=immersed?sea.band||1:0,width=band&&!sea.glass?.052:1;
    const time=band?.068:.022;
    smooth(centre.gain,1-width,time);smooth(stereo.gain,width,time);
    // The long low frequencies come up through the middle of the nave.
    // The full score is still running under the cut when the player exits.
    smooth(scoreFilter.frequency,[17400,1970,352,785,534][band],time);
    smooth(wetFilter.frequency,[17200,3450,1740,2200,1870][band],time)
  }
  function depth(t,band,glass,breath,crackle){
    if(!sea||paused||muted||document.hidden)return;
    if(sea.band!==band||sea.glass!==glass){
      sea.band=band;sea.glass=glass;hydroMix()
    }
    if(sea.clock===null||t<sea.clock||t-sea.clock>.5){
      sea.heart=t+.28;sea.sleep=t+.8
    }
    sea.clock=t;
    const bed=immersed?crackle:0;
    if(sea.bed!==bed){
      sea.bed=bed;
      smooth(sea.shells.gain,bed*.389,.046)
    }
    if(!immersed)return;
    if(t>=sea.heart){
      const short=1-breath;
      hydro('pulse',0,.215+.785*short*short);
      sea.heart=t+1.29-.81*short
    }
    if(band===2&&t>=sea.sleep){
      hydro('sleeper',0,.94);sea.sleep=t+3.33
    }
  }
  const seaGaps={ping:.12,whistle:.12,metal:.094,air:.11,bone:.066,knock:.119,
    dive:.21,breach:.215,skim:.156,bell:.065,shroud:.29,inhale:.418,exhale:.418,
    pulse:.36,sleeper:2.45,weaver:.34,lure:.27,claw:.139,snap:.173,stroke:.188,stone:.117};
  function hydro(key,side=0,level=1){
    if(!sea||paused||muted||document.hidden||level<=0||!Object.hasOwn(seaGaps,key))return;
    const now=ac.currentTime,t=now+.004;
    if(now-(sea.last[key]??-5)<seaGaps[key])return;
    sea.last[key]=now;
    const dry=['bone','pulse','sleeper','dive','skim','breach','stroke'].includes(key);
    const out=volume(Math.min(1,level),pan(dry?sea.fader:sea.drift,.89*Math.max(-1,Math.min(1,side))));
    const fire=samplePlayer(now);
    const cut=(name,amp,rate,duration,skip=0,delay=0,hz=3800)=>
      fire(name,amp,rate,delay,duration,skip,filter(out,hz));
    // Short body resonances. Unpitched contacts and a few decaying
    // inharmonic partials keep materials distinct on a mono speaker.
    function body(start,end,amp,life,delay=0,rise=.004){
      const voice=ac.createOscillator(),level=volume(0,out),a=t+delay;
      voice.frequency.setValueAtTime(start,a);
      voice.frequency.exponentialRampToValueAtTime(end,a+life*.54);
      level.gain.setValueAtTime(0,a);level.gain.linearRampToValueAtTime(amp,a+rise);
      level.gain.exponentialRampToValueAtTime(.00006,a+life);
      voice.connect(level);voice.start(a);voice.stop(a+life+.005)
    }
    function wash(from,to,amp,life,rise,delay=0){
      const voice=ac.createBufferSource(),level=volume(0,out),band=filter(level,from),a=t+delay;
      band.type='bandpass';band.Q.value=1.56;
      band.frequency.setValueAtTime(from,a);band.frequency.exponentialRampToValueAtTime(to,a+life*.84);
      level.gain.setValueAtTime(0,a);level.gain.linearRampToValueAtTime(amp,a+rise);
      level.gain.exponentialRampToValueAtTime(.0001,a+life);
      voice.buffer=rustle();voice.connect(band);voice.start(a,.191);voice.stop(a+life+.005)
    }
    switch(key){
      case 'ping':
        cut('tink',.213,1.37,.106,0,0,7600);body(1516,1495,.118,.568);
        body(3370,3367,.046,.369);body(4696,4695,.033,.133);dip(.59,.31,.21);break;
      case 'whistle':
        wash(1390,605,.175,.39,.04);body(532,773,.152,.58,.015,.065);
        body(1052,1553,.048,.48,.034,.077);dip(.59,.32,.19);break;
      case 'metal': // Bright rim with a slow beat in the tail.
        cut('clink',.255,.81,.133,.023,0,6200);
        body(1028,1025,.122,1.29);body(1040,1031,.061,.89);
        body(2812,2807,.057,.544);break;
      case 'air': // The trapped bubble answers twice and rises.
        body(359,552,.143,.461,0,.012);body(884,1066,.069,.347,.016,.021);
        body(699,901,.091,.55,.159,.025);cut('buoy',.091,1.23,.195,.031,.025);break;
      case 'bone':
        cut('desk',.332,1.621,.053,.008);body(782,416,.151,.083);
        body(1635,1130,.126,.039);wash(3950,1970,.139,.039,.002);break;
      case 'stone':
        cut('stepB',.299,.84,.17,.007);body(235,93,.145,.221);
        wash(740,276,.126,.317,.037);break;
      case 'knock':
        cut('desk',.295,.778,.119,.011,0,1320);body(270,148,.14,.192);
        body(308,168,.112,.26,.219);cut('desk',.222,.69,.117,.011,.219,1480);break;
      case 'dive':
        cut('dive',.47,.891,.88,.03,0,1640);wash(3150,180,.31,.83,.032);
        body(279,74,.191,.34);
        for(let i=0;i<6;i++)body(319+i*81,522+i*135,.071-i*.006,.138,.037*i+i*i*.009);
        dip(.68,.132,.26);break;
      case 'breach':
        cut('dive',.223,1.58,.338,.027,0,6410);cut('air',.296,.76,.48,.04,.089,8200);
        wash(340,7440,.21,.562,.088);body(221,468,.097,.206);
        for(let i=1;i<=4;i++)body(650+88*i,1051+116*i,.038,.094,.091+i*i*.023);break;
      case 'skim':
        cut('dive',.235,1.59,.172,.039,0,5470);body(281,135,.115,.155);
        wash(970,4240,.191,.219,.025);break;
      case 'stroke':
        body(327,561,.071,.176);cut('swish',.17,1.41,.231,.058);break;
      case 'pulse':
        body(132,62,.112,.26,0,.022);body(91,64,.098,.196,.154,.016);
        cut('leather',.122,.46,.12,.121,0,630);break;
      case 'sleeper':
        body(54,32,.122,1.72,0,.109);body(94,73,.058,1.16,.024,.061);
        body(71,41,.091,1.86,.64,.142);wash(173,70,.112,1.57,.214);break;
      case 'bell':
        cut('toll',.248,.91,1.57,0,0,2420);body(268,265,.117,1.636);
        body(541,528,.064,1.75);body(1173,1171,.051,.682);break;
      case 'lure':
        cut('leather',.224,1.39,.23,.018);body(814,1451,.067,.379);
        body(1717,1452,.046,.46,.068,.037);break;
      case 'shroud':
        wash(944,176,.193,1.31,.246);cut('growl',.167,.692,1.27,.317,.057,972);break;
      case 'claw':
        for(let i=0;i<3;i++)cut('tink',.242,.69+i*.21,.086,.018,i*.112,5440);
        wash(440,2290,.158,.485,.291);break;
      case 'snap':
        cut('hammer',.424,.86,.243,.025,0,6700);wash(7170,412,.31,.28,.003);
        body(331,49,.26,.446);dip(.511,.204,.15);break;
      case 'weaver':
        wash(416,1713,.115,.717,.168);body(168,584,.071,.557,0,.096);
        body(413,135,.053,.751,.185,.142);break;
      case 'inhale':
        wash(151,1203,.213,1.76,.932);body(76,186,.152,1.53,0,.796);
        cut('growl',.217,.566,1.66,.455,.002,1220);break;
      case 'exhale':
        wash(761,197,.232,1.66,.147);body(167,71,.133,1.661,0,.099);
        cut('growl',.312,.579,1.616,.199,.054,1670);body(342,117,.079,1.25,.141,.148);break
    }
  }
  // Two belts heard through the floor. The steady side is the axle in
  // its bearing. The faster, brighter side rubs the wood under tension.
  let belt;
  function millRoom(inside){
    if(!inside){
      if(!belt)return;
      smooth(belt.fader.gain,0,.039);
      for(const voice of belt.sources)voice.stop(ac.currentTime+.27);
      belt=null;
      return
    }
    if(belt)return;
    const fader=volume(0,wetFilter),floor=volume(1,fader);
    // A single soft reflection in the rafters for contacts, never the
    // revolving noise floor. Collapsing it to mono leaves the dry cue
    // easy to localise and avoids cancelling the attack on small speakers.
    const wall=ac.createDelay(.1);
    wall.delayTime.value=.054;
    wall.channelCount=1;wall.channelCountMode='explicit';
    wall.connect(filter(volume(.16,fader),2700));floor.connect(wall);
    belt={fader,floor,motor:volume(1,fader),sources:[],last:{}};
    for(const [side,hz,rate,depth,turn,offset] of [
        [-.42,122,.72,.047,.25,.2],[.59,427,.92,.012,.5,1.25]]){
      const bow=volume(depth,pan(belt.motor,side));
      const rasp=filter(bow,hz);rasp.type='bandpass';rasp.Q.value=1.9;
      const noise=ac.createBufferSource(),sway=ac.createOscillator();
      noise.buffer=rustle();noise.loop=true;noise.playbackRate.value=rate;
      sway.frequency.value=turn;
      sway.connect(volume(depth*.79,bow.gain));
      sway.connect(volume(hz*.24,rasp.frequency));
      noise.connect(rasp);noise.start(0,offset);sway.start();
      belt.sources.push(noise,sway)
    }
    smooth(fader.gain,1,.052)
  }
  // The cadence comes from the actual lifts, blade and scoring events,
  // never a timer that can run on through hit-stop or a paused bout.
  const intervals={rollers:.8,stamp:.21,thrust:.14,low:.14,high:.14,swing:.09,lift:.24,
                   catch:.074,perfect:.094,tag:.065,win:.65};
  function mill(cue,side=0){
    if(!belt||paused||muted||document.hidden||!Object.hasOwn(intervals,cue))return;
    const now=ac.currentTime, t=now+.003;
    if(now-(belt.last[cue]??-1)<intervals[cue])return;
    belt.last[cue]=now;
    const out=pan(belt.floor,.68*Math.max(-1,Math.min(1,side)));
    const fire=samplePlayer(now),grain=.98+Math.random()*.04;
    // A narrow swipe, a short impact or a free ringing partial. Use a
    // fixed cutoff for bright metal so a long session is easy on the ear.
    const edge=filter(out,5700),wood=filter(out,1740);
    function touch(cut,gain,rate,delay,len,skip,hard=false){
      fire(cut,gain,rate*grain,delay,len,skip,hard?edge:wood)
    }
    function body(from,to,level,span,delay=0){
      const source=ac.createOscillator(),amp=volume(0,out),a=t+delay;
      source.frequency.setValueAtTime(from,a);
      source.frequency.exponentialRampToValueAtTime(to,a+span*.53);
      amp.gain.setValueAtTime(0,a);
      amp.gain.linearRampToValueAtTime(level,a+.004);
      amp.gain.exponentialRampToValueAtTime(.00007,a+span);
      source.connect(amp);source.start(a);source.stop(a+span+.006)
    }
    switch(cue){
      case 'rollers':
        // The clank starts the protected interval. The belt drags for
        // the rest of the interval and catches again on the final tooth.
        touch('clink',.095,.53,0,.16,.036,true);
        touch('draw',.106,.46,.055,.61,.083);
        touch('leather',.16,.52,.46,.36,.08);
        touch('stepA',.093,.77,.785,.14,.01);
        body(112,63,.056,.61);body(182,123,.032,.21,.722);break;
      case 'stamp':
        touch('clink',.123,1.29,0,.087,.028,true);
        touch('stepB',.17,.93,.033,.092,.02);
        touch('clink',.085,.82,.137,.21,.087,true);
        body(176,86,.061,.19,.026);break;
      case 'lift': // Ratchet takes the weight, then the plank settles.
        touch('stepA',.088,.65,0,.11,.012);
        touch('clink',.089,.43,.02,.118,.04,true);
        touch('leather',.091,.59,.074,.24,.099);
        body(131,89,.052,.272,.075);body(283,219,.021,.19,.079);break;
      case 'low': // Heel dragged twice, close to the boards.
        touch('stepB',.23,.66,0,.146,.01);
        touch('leather',.195,.49,.086,.25,.10);
        body(222,119,.04,.22);body(168,95,.039,.21,.091);break;
      case 'thrust': // Short, dry click of the guard against the point.
        touch('clink',.223,.65,0,.13,.04,true);
        touch('air',.14,1.5,.004,.128,.044);
        body(832,823,.035,.108);break;
      case 'high': // A single long scrape up the haft.
        touch('draw',.19,.53,0,.304,.129,true);
        touch('whine',.14,.96,.008,.246,.018,true);
        body(1930,1956,.017,.26,.02);break;
      case 'swing':
        touch('air',.37,1.12,0,.2,.075);
        touch('draw',.128,.74,0,.18,.09,true);break;
      case 'catch':case 'perfect':{
        const free=cue==='perfect';
        // The wrapped steel damps against the stick on an ordinary
        // catch. On a turn the guard itself is free to ring.
        touch('clink',free?.445:.27,free?.9:.61,0,.25,.04,free);
        touch('stepB',.285,.84,0,.146,.011);
        body(276,149,.097,.148);
        body(621,453,.061,.092);
        body(1324,1308,free?.055:.031,free?.54:.104);
        if(free){
          touch('draw',.138,1.05,.014,.22,.12,true);
          body(2493,2488,.046,.555,.008);
          body(3321,3321,.02,.32,.01)
        }
        break
      }
      case 'tag':
        touch('leather',.42,.8,0,.22,.103);
        touch('stepA',.26,1.07,.006,.12,.006);
        body(197,86,.108,.205);body(482,291,.04,.117);break;
      case 'win': // Two salutes against the rail. Let the second ring.
        touch('stepB',.25,.68,0,.13,.012);
        body(223,164,.064,.155);
        touch('clink',.338,.74,.146,.42,.04,true);
        body(634,633,.061,.72,.146);body(1534,1534,.032,.46,.149);
        body(2311,2309,.023,.37,.149);break
    }
  }
  // In the bout, set the air peak near the first possible contact.
  // The scoring touch has room to speak while the cloth still trails it.
  const strokes={slash:[1.22,.082,.34],upswing:[1.51,.071,.32],thrust:[.89,.084,.39]};
  function play(event,contact){
    if(!ac||paused||muted||document.hidden)return;
    if(event==='homeRelease'||event==='wetCuff')return movement(event,contact);
    if(!decoded.kit&&event!=='windHarp'){
      if(waiting.length<12)waiting.push([event,performance.now(),contact]);
      return;
    }
    const now=ac.currentTime;
    if(now-(recent[event]??-1)<(space[event]||.035))return;
    recent[event]=now;
    const drift=.95+Math.random()*.1;
    const fire=samplePlayer(now);
    if(belt&&Object.hasOwn(strokes,event)){
      const [rate,skip,level]=strokes[event],edge=filter(belt.floor,6300);
      fire('air',level,rate*drift,0,.205,skip,edge);
      fire('draw',.177,rate*.94,0,.212,.111,edge);
      return
    }
    switch(event){
      case 'lastRide':
        dip(.09,6.65,1.16);
        fire('leather',.21,.55,0,.42);fire('clink',.095,.51,.19,.5,.034);
        fire('dive',.075,.38,2.4,1.6,.24);break;
      case 'faience':
        fire('draw',.12,.93,0,.104,.122);
        fire('clink',contact.set?.19:.074,contact.set?1.49:.91,.094,.156,.017);break;
      case 'tack':
        fire('stepB',.19,.83,.004,.092);
        fire('clink',.16,1.12+contact.index*.07,.01,.143,.011);break;
      case 'chairChain': {
        const l=.085*(1-contact.distance),out=filter(pan(fx,contact.side),1120);
        fire('leather',l,.68*drift,0,.23,.063,out);
        fire('clink',l*.52,.56*drift,.125,.192,.02,out);break
      }
      case 'nib': {
        const out=filter(pan(fx,contact.side),3850);
        fire('draw',.056,1.58*drift,0,.125,.31,out);
        fire('leather',.033,1.82*drift,.054,.085,.09,out);break
      }
      case 'packetTooth':{
        const out=filter(pan(fx,contact.side),2450);
        fire('desk',.041,1.49*drift,0,.038,.022,out);
        fire('clink',.019,.78*drift,.023,.057,.042,out);
        break
      }
      case 'knuckle': case 'spoonNote':
      case 'chairDrag': case 'tearRind': case 'cupDown': case 'rindFire':
      case 'eveningStep': case 'spoon': case 'kettle': case 'yardWater':
      case 'latch': case 'chair': case 'breadBoard': {
        const far=contact?.distance||0;
        const out=filter(pan(fx,contact?.side||0),event==='spoon'?4600:1820);
        const tap=(name,vol,rate,len,skip=0,delay=0)=>fire(name,vol*(1-far),rate*drift,delay,len,skip,out);
        if(event==='eveningStep')tap(contact?.left?'stepA':'stepB',.065,.89,.143,.01);
        if(event==='spoon'){tap('clink',.058,1.24,.17,.02);tap('clink',.03,1.19,.12,.033,.124)}
        if(event==='kettle')tap('air',.045,.58,.58,.079);
        if(event==='yardWater')tap('dive',.036,1.37,.54,.46);
        if(event==='knuckle'){tap('desk',.24,1.23,.084,.018);tap('stepA',.11,1.03,.065)}
        if(event==='spoonNote'){tap('clink',.196,1.19,.123,.02);tap('desk',.095,1.31,.07,.01)}
        if(event==='chairDrag'){tap('stepB',.11,.80,.11);tap('leather',.14,.47,.18,.042,.022);tap('desk',.064,.77,.06,0,.17)}
        if(event==='cupDown'){tap('clink',.091,1.41,.20,.02);tap('desk',.047,.93,.07,.015,.024)}
        if(event==='tearRind'){tap('leather',.08,1.64,.19,.061);tap('stepA',.048,1.44,.075,0,.1)}
        if(event==='rindFire'){tap('air',.16,1.12,.64,.068,.26);for(let i=0;i<5;i++)tap('stepB',.06-i*.007,1.42+i*.16,.052,.005,.29+.034*i*i)}
        if(event==='chair')tap('leather',.21,.69,.35);
        if(event==='breadBoard'){tap('stepB',.12,.65,.134);tap('leather',.09,1.03,.17,.062,.155)}
        if(event==='latch'){tap('clink',.13,.77,.24);tap('draw',.1,.57,.43,.15,.114)}
        break
      }
      case 'windHarp':windHarp(contact?.index);break;
      case 'liana':
        fire('leather',.31,.79*drift,0,.23);fire('swish',.12,1.37,.025,.2);
        if(wind)fire('creak',.21,.94*drift,.066,.69,0,wind.fader);
        break;
      case 'palmBrass':
        fire('stepA',.18,.75,0,.124,.009);fire('tink',.075,.56,.014,.122);break;
      case 'palmStone':
        fire('stepB',.23,.85,0,.136,.017);fire('leather',.085,.68,.04,.166);break;
      case 'haul':fire('leather',.14,1.26*drift,0,.125,.042);break;
      case 'rush':fire('air',.19,.81*drift,0,.29,.025);break;
      case 'castOff':fire('air',.28,1.14*drift,0,.29);fire('up',.092,.82,0,.17,.047);break;
      case 'wings':{
        if(wind&&decoded.woodKit){
          // Perching birds flutter. A hunting kite leads with a low beat.
          const large=contact?.kite||contact?.x==null;
          fire('wing',large?.31:.24,(large?.77:1.31)*drift,
            0,.79,0,pan(wind.fader,(contact?.x??0)*.86));break
        }
        const out=pan(wetFilter,(contact?.x??0)*.86);
        for(let i=0;i<4;i++){
          const t=now+.057+i*.107;
          const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1260+i*163;f.Q.value=.63;f.connect(out);
          const node=volume(0,f),flap=ac.createBufferSource();
          node.gain.setValueAtTime(.0001,t);
          node.gain.linearRampToValueAtTime(.082-i*.012,t+.027);
          node.gain.exponentialRampToValueAtTime(.0001,t+.096);
          flap.buffer=rustle();flap.connect(node);flap.start(t,.31*i,.1)
        }
        break
      }
      case 'fisher':{
        if(wind&&decoded.woodKit){
          fire('birdA',.212,drift,0,1.76,0,pan(wind.fader,contact?.x??0));
          wind.call=(wind.last??0)+2.2;wind.answer=true;break
        }
        // A short, falling whistle. The answer trails into the canopy.
        const out=pan(wetFilter,contact.x);
        for(let i=0;i<2;i++){
          const t=now+i*.194,d=i?.096:.125,voice=ac.createOscillator(),v=volume(0,out);
          voice.frequency.setValueAtTime(i?2620:2880,t);
          voice.frequency.exponentialRampToValueAtTime(i?3240:3670,t+.029);
          voice.frequency.exponentialRampToValueAtTime(i?2330:2720,t+d);
          v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(i?.009:.017,t+.019);
          v.gain.exponentialRampToValueAtTime(.0001,t+d);
          voice.connect(v);voice.start(t);voice.stop(t+d+.003)
        }
        break
      }
      case 'breaker':fire('dive',.38,.79);fire('swish',.26,.55,.21);break;
      case 'catch':fire('leather',.31,.80);fire('swish',.14,1.21);fire('stepB',.32,.75,.19);break;
      case 'watchBell':fire('toll',.46,.83);fire('buoy',.17,1.17,.16);break;
      case 'canary':{
        const voice=ac.createOscillator(),v=volume(0,pan(wetFilter,.27)),dur=contact.duration;
        voice.frequency.setValueAtTime(2710*drift,now);
        voice.frequency.exponentialRampToValueAtTime(3920*drift,now+.028);
        voice.frequency.exponentialRampToValueAtTime(2480*drift,now+dur);
        v.gain.setValueAtTime(.0001,now);v.gain.linearRampToValueAtTime(.017,now+.016);
        v.gain.exponentialRampToValueAtTime(.0001,now+dur);
        voice.connect(v);voice.start(now);voice.stop(now+dur+.01);break
      }
      case 'watchStrain':{
        const out=filter(pan(fx,.29),1630);
        fire('leather',.23,.64,0,.37,.035,out);
        fire('draw',.15,.43,.04,.41,.062,out);break
      }
      case 'watchCatch':{
        const out=filter(pan(fx,-.18),3500);
        fire('clink',.15,1.31,0,.15,.035,out);
        fire('leather',.14,1.05,.08,.14,.021,out);break
      }
      case 'watchGrille':{
        const out=filter(pan(fx,.62),1180);
        for(let i=0;i<9;i++)fire('clink',.11,.46+.06*(i%3),.6+.1*i,.18,.016,out);
        fire('hammer',.26,.44,1.5,.6,.016,out);break
      }
      case 'ropeFirst':case 'ropeLast':{
        const last=event==='ropeLast';
        fire('toll',last?.34:.27,1,0,4.1,.031,1);
        fire('hammer',last?.24:.19,.68,.004,.17,.062,filter(fx,1750));
        fire('clink',last?.14:.11,.52,.003,.23,.026,filter(fx,2420));
        bronze(now,last);break
      }
      case 'alarm':fire('toll',.63,1.14);fire('toll',.39,1.1,.43);break;
      case 'notice':fire('whine',.20,.85);break;
      case 'vesper':fire('dive',.57,.45);fire('toll',.49,.52,.23);break;
      case 'cup':fire('clink',.35,1.34);fire('buoy',.23,.90,.21);break;
      case 'buoy':fire('buoy',.28,.83);fire('swish',.14,.5);break;
      case 'move': fire('pip',.102,1.04,0,.074,.04,1);break;
      case 'start': fire('draw',.25,.97);fire('desk',.15,.67,.13);break;
      case 'next': fire('gold',.112,1.26,0,.09,.038,1);break;
      case 'talk': fire('desk',.151,.905,0,.62,0,1);break;
      case 'jump': fire('air',.14,1.16*drift);fire('up',.097,.86,0,.215,.046);break;
      case 'land':case 'step':stepSound(now,event==='land',contact,fire,drift);break;
      case 'dash':fire('air',.37,.87*drift,0,.33,.03);fire(immersed?'swish':'draw',immersed?.195:.079,1.16);break;
      case 'slash':fire('air',.428,1.28*drift,0,.22,.045);fire('draw',.205,1.22*drift,0,.28,.085);break;
      case 'upswing':fire('air',.38,1.57*drift,0,.21,.035);fire('draw',.19,1.44*drift,0,.27,.066);break;
      case 'thrust':fire('air',.39,.93*drift,0,.31,.04);fire('draw',.28,.85*drift,0,.32,.045);fire('clink',.12,.79,.062,.22,.04);break;
      case 'shoot':
        // The hammer's hard transient defines the shot even on small speakers.
        fire('hammer',.53,1.21*drift,0,.34,.008);
        fire('shell',.31,1.55*drift,0,.165,.002);
        fire('tink',.176,.77*drift,.117,.14);
        break;
      case 'blast':
        fire('hammer',.515,.875,0,.55,.009);
        fire('shell',.63,.855,0,.88,.002);
        fire('whine',.165,.72,.065,.8);
        fire('toll',.125,1.46,.012,.62);
        dip(.72,.11,.15);break;
      case 'tink':fire('clink',.17,1.17,.009,.14,.04,filter(belt?.floor||wetFilter,6500));break;
      case 'counterCut':
        if(belt){
          // A full turn carries the tip past the shoulder a second
          // time. keeperCut opens contact at .36 × .381 s.
          const edge=filter(belt.floor,4600);
          fire('whine',.13,.66,.011,.26,.055,edge);
          fire('air',.31,.84,.084,.19,.089,edge);
          fire('leather',.12,.74,.102,.19,.103,belt.floor);
          break
        }
        fire('draw',.25,.68,0,.34);
        fire('tink',.29,1.19,.09,.28);
        fire('whine',.14,.63,.025,.38);break;
      case 'steelHigh':case 'steelMid':case 'steelLow':{
        const pitch={steelHigh:1.54,steelMid:1.03,steelLow:.68}[event];
        fire('draw',.27,pitch,0,.32,.022);
        fire('tink',.27,pitch,.045,.32);break
      }
      case 'ricochet':
        fire('tink',.34,1.12*drift);
        fire('whine',.254,1.59*drift,.008,.325);
        break;
      case 'parry':
        fire('clink',.433,.887*drift,0,.48,.018);
        fire('tink',.42,.79*drift);
        fire('draw',.212,.775,.009,.45,.13);
        fire('desk',.133,1.3,.021,.38,0,1);
        dip(.64,.065,.108);break;
      case 'hit':fire('leather',.615,.86*drift,0,.31,.048);fire('clink',.304,1.04*drift,0,.45,.017);break;
      case 'hurt':fire('leather',.64,.57,0,.38,.045);fire('toll',.25,1.69,0,.37);fire('clink',.23,.62,.035);dip(.52,.15,.10);break;
      case 'pinBowl':fire('gold',.105,1.43,0,.15,0,1);fire('gold',.043,1.26,.085,.09,0,1);break;
      case 'coin':fire('gold',.36,drift,0,.41,0,1);break;
      case 'splash':fire('dive',.47,drift);fire('swish',.39,1.23*drift);break;
      case 'swim':fire('swish',.109,.80*drift,0,.51,.039);fire('buoy',.061,1.19*drift,.08);break;
      case 'bubble':fire('buoy',.128,1.42*drift,0,.32,.022);break;
      case 'pickup':fire('pip',.188,.92,0,.74,0,1);fire('desk',.127,1.04,.39,1,0,1);break;
      case 'bell':
        dip(.045,.57,.43);
        fire('toll',.69,1,0,4.1,0,1);fire('desk',.38,.39,.018,2.24,0,1);
        fire('clink',.27,.48,.015,.65,.019);fire('dive',.37,.73,.09,2.40);break;
      case 'charge':fire('up',.125,.695,0,.49,.055);fire('draw',.238,.59,.024,.83);break;
      case 'enemy':fire('growl',.26,1.80*drift,0,.39,.048);break;
      case 'bolt':fire('air',.224,1.96*drift,0,.22,.038);fire('buoy',.217,1.45,0,.31,.046);break;
      case 'roar':fire('growl',.68,.95,0,3.27,.016,1);dip(.42,.35,.26);break;
      case 'death':fire('toll',.445,.795,0,2.1);fire('dive',.251,.59,0,1.84);dip(.1,.78,.43);break;
      case 'win':fire('desk',.24,.795,0,1.25,0,1);fire('draw',.15,.79,.12);fire('pip',.137,.867,.23,.77,0,1);break;
      case 'lock':fire('gold',.27,.76,0,.21,.018);fire('clink',.128,.755,0,.18,.016);break;
      case 'miss':fire('leather',.37,.84,0,.20,.046);fire('clink',.213,.476,0,.31,.016);break;
      case 'open':fire('clink',.22,.661,0,.43,.016);fire('draw',.156,.553,.045,.87);fire('desk',.139,1.045,.167);break;
      case 'shop':fire('gold',.286,.918);fire('desk',.128,.87,.159);break;
      case 'heal':fire('buoy',.132,1.14);fire('pip',.171,.72,.056,.72,0,1);break;
    }
  }
  function millBrake(on){
    if(belt&&belt.stopped!==on){belt.stopped=on;smooth(belt.motor.gain,on?0:1,.075)}
  }
  return Object.freeze({unlock,play,scene,wet,mill,millBrake,wood,roof,hydro,depth,
    clubTime(){
      const d=loops.Lido;
      if(!d)return null;
      const n=d.voice.buffer.duration-d.voice.loopStart;
      return Math.max(0,ac.currentTime-d.at-(ac.outputLatency||0))%n
    },
    onStreamFailure(handler){reportFailure=handler},
    mute(value){muted=!!value;if(!muted)wake();output()},
    pause(value){paused=!!value;if(!paused)wake();output()}
  })
})();
