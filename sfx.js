/* Original sampled score + performance kit. The Web Audio clock runs independently of the rendering rate. */
const SFX = (()=>{
  'use strict';
  let ac, bus, fx, scoreFilter, wetFilter, scoreDucker;
  let location='title', paused=false, muted=false, immersed=false;
  let lastPulse=0, rightBoot=false, leaves, wind;
  const loops=Object.create(null), decoded=Object.create(null), recent=Object.create(null);
  const waiting=[];
  const fetching=new Set();
  let reportFailure;
  const cuts={
    air:[0,.49], clink:[.59,.664], leather:[1.354,.571], draw:[2.025,.97],
    pip:[3.095,.7], gold:[3.895,.6], up:[4.595,.821], desk:[5.516,1.03],
    buoy:[6.646,.766], swish:[7.512,.795], dive:[8.407,2.646], toll:[11.153,4.67], growl:[15.923,3.282],
    hammer:[0,.724,'arms'], shell:[.824,.955,'arms'], tink:[1.879,.156,'arms'],
    whine:[2.135,.806,'arms'], stepA:[3.041,.286,'arms'], stepB:[3.427,.492,'arms']
  };
  const space={move:.045,next:.045,talk:.065,coin:.04,hit:.04,splash:.18,swim:.33,bubble:.15,roar:.48,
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
  // Low wind in the trunks, brighter leaves in separate gusts to either
  // side. Fade all three at the city gate and stop their clocks together.
  function canopy(inside){
    if(!inside){
      if(wind){
        smooth(wind.fader.gain,0,.21);
        for(const node of wind.sources)node.stop(ac.currentTime+1.5);
        wind=null
      }
      return
    }
    if(wind)return;
    wind={fader:volume(0,bus),sources:[]};
    for(const [side,low,high,speed,hz,level] of [
        [0,88,392,.67,.093,.076],[-.71,450,1670,1.03,.148,.028],[.62,720,2180,1.21,.202,.025]]){
      const gain=volume(level,pan(wind.fader,side)), gust=ac.createOscillator();
      gust.frequency.value=hz;
      gust.connect(volume(level*.78,gain.gain));gust.start();
      const branch=filter(filter(gain,high),low);
      branch.type='highpass';
      const air=ac.createBufferSource();
      air.buffer=rustle();air.loop=true;air.playbackRate.value=speed;
      air.connect(branch);air.start(0,Math.random()*2);
      wind.sources.push(air,gust)
    }
    smooth(wind.fader.gain,.43,.39)
  }
  function wake(){
    if(ac&&(ac.state==='suspended'||ac.state==='interrupted')) ac.resume().catch(()=>{});
  }
  function output(){
    if(!ac)return;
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
    bus=volume(0,limit);fx=volume(1,bus);
    wetFilter=filter(fx,16800);scoreFilter=filter(bus,16800);scoreDucker=volume(1,scoreFilter);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();output()});
    output();mix();
    if(STREAM){requestBank('kit');requestBank('arms');return}
    // Dialogue and movement cues can sound before the long samples finish decoding.
    const delays={kit:0,arms:1,copper:7,Serein:42,Liria:23,miramar:32,wash:56,cantor:124,breakwater:210};
    for(const [key,delay] of Object.entries(delays)){
      const src=SOUNDS[key];if(!src)continue;
      const decode=()=>{
        const b64=src.slice(src.indexOf(',')+1);
        let bytes;
        if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(b64);
        else {
          const s=atob(b64);bytes=new Uint8Array(s.length);
          for(let j=0;j<s.length;j++)bytes[j]=s.charCodeAt(j);
        }
        ac.decodeAudioData(bytes.buffer).then(buf=>bankReady(key,buf)).catch(()=>{});
      };
      // Space the base64 work out for older phones.
      if(!delay)decode();
      else setTimeout(decode,delay);
    }
  }
  function bankReady(key,buf){
    decoded[key]=buf;
    if(key==='kit'){
      const t=performance.now();
      for(const [event,when,contact] of waiting.splice(0))if(t-when<300)play(event,contact);
    }else if(key!=='arms')mix()
  }
  async function requestBank(key){
    if(decoded[key]||fetching.has(key))return;
    fetching.add(key);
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
    if(!decoded[key]){
      if(STREAM&&level>0)requestBank(key);
      return
    }
    let ch=loops[key];
    if(!ch&&level>0){
      const voice=ac.createBufferSource();
      voice.buffer=decoded[key];
      voice.loop=true;
      const fader=volume(0,key==='wash'?bus:scoreDucker);
      voice.connect(fader);voice.start();
      ch=loops[key]={voice,fader};
    }
    if(!ch)return;
    smooth(ch.fader.gain,level,tc);
    if(level===0&&key!=='wash'&&key!=='miramar'){
      // Let the title, arcade, and boss cues start on a downbeat each visit.
      ch.voice.stop(ac.currentTime+tc*7);
      delete loops[key];
    }
  }
  function mix(){
    if(!ac)return;
    const fight=location==='boss', arcade=location==='arcade', intro=location==='title';
    loop('copper',intro?.37:0,intro?.023:.085);
    const forest=location==='wood',town=location==='liria'||forest,shore=location==='shore';
    canopy(forest);
    loop('Liria',town?.327:0,town?.076:.19);
    const fort=location==='serein';
    loop('Serein',fort?.32:0,.12);
    loop('miramar',fight||arcade||intro||town||shore||fort?0:location==='end'?.40:immersed?.296:.327,fight||arcade?.09:.18);
    loop('breakwater',arcade?.337:0,arcade?.022:.105);
    loop('cantor',fight?.327:0,fight?.026:.10);
    loop('wash',shore?.14:immersed?(fight?.147:.26):0,.115);
    smooth(scoreFilter.frequency,immersed?(fight||arcade?6400:2250):17400,.15);
    smooth(wetFilter.frequency,immersed?3700:17200,.075);
  }
  function scene(key){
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
    if(surface==='moss'||surface==='soil'){
      const grit=ac.createBufferSource(),fader=volume(0,filter(wetFilter,2250));
      grit.buffer=rustle();grit.playbackRate.value=rateScale;
      fader.gain.setValueAtTime(0,plant);
      fader.gain.linearRampToValueAtTime(level*drag*.81,plant+.029);
      fader.gain.exponentialRampToValueAtTime(.0001,plant+.21);
      grit.connect(fader);grit.start(plant,Math.random()*2,.23)
    }
  }
  function play(event,contact){
    if(!ac||paused||muted||document.hidden)return;
    if(!decoded.kit){
      if(waiting.length<12)waiting.push([event,performance.now(),contact]);
      return;
    }
    const now=ac.currentTime;
    if(now-(recent[event]??-1)<(space[event]||.035))return;
    recent[event]=now;
    const drift=.95+Math.random()*.1;
    function fire(cut,vol,rate=1,delay=0,len=9,skip=0,output=wetFilter){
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
    switch(event){
      case 'breaker':fire('dive',.38,.79);fire('swish',.26,.55,.21);break;
      case 'catch':fire('leather',.31,.80);fire('swish',.14,1.21);fire('stepB',.32,.75,.19);break;
      case 'watchBell':fire('toll',.46,.83);fire('buoy',.17,1.17,.16);break;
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
      case 'counterCut':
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
  return Object.freeze({unlock,play,scene,wet,
    onStreamFailure(handler){reportFailure=handler},
    mute(value){muted=!!value;if(!muted)wake();output()},
    pause(value){paused=!!value;if(!paused)wake();output()}
  })
})();
