// Foot, flax, iron and tile in the Ropewalk. Short, finite sounds only.
// Synthesise on first use at a fixed rate. The browser resamples at output.
function loftSound(){
  const rate=24000, tau=2*Math.PI;
  // Dry seconds, peak before centre pan, minimum retrigger time, variations.
  const spec={
    step:[.19,.075,.075,9], skid:[.29,.070,.14,5],
    jump:[.31,.082,.09,5], land:[.36,.116,.09,6],
    catch:[.33,.106,.10,5], climb:[.32,.073,.10,6],
    release:[.28,.068,.09,5], ledge:[.29,.089,.10,5],
    pull:[.41,.074,.14,4], finish:[1.84,.100,.75,1],
    creak:[.37,.058,.28,6],
    draw:[.39,.108,.046,3], sheathe:[.33,.100,.046,3],
    cut:[.35,.144,.050,5], windup:[.33,.109,.113,4],
    parry:[.69,.165,.060,5], block:[.31,.143,.055,5],
    hit:[.39,.157,.048,6], hurt:[.36,.161,.069,6],
    break:[1.08,.192,.24,3], dodge:[.33,.106,.092,5],
    wall:[.32,.124,.078,5],
    // Secondary voices. The floor, beam and free tail answer only under load.
    floor:[.45,.089], beam:[.38,.078], snap:[.25,.070],
    // A cut can inherit the moving contact of a recent parry.
    slide:[.25,.070], shell:[.54,.090], shock:[.31,.078]
  };
  const load={land:['floor',.38], catch:['beam',.27], release:['snap',.69],
              hit:['shell',.57],hurt:['shock',.59],wall:['floor',.47]};
  const bank=new Map(), recent=new Map();
  let ctx,master,scabbard,muted=false;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  function render(name,index,stroke=0){
    const [duration,peak]=spec[name];
    const dry=new Float32Array(Math.ceil(rate*duration));
    // Hold the material still on replay. Vary the weight, timing and
    // contact area rather than dropping or raising the whole room in pitch.
    let seed=8435+7919*index+name.charCodeAt(1)+stroke*2339;
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const choose=(low,high)=>low+random()*(high-low);
    const size=choose(.944,1.06);
    const air=hz=>1-Math.exp(-tau*hz/rate);
    // A moving trace of friction with a soft attack. Two real poles at
    // each edge take the brittle top and the DC out of the pressure wave.
    function rub(at,length,gain,lo,hi,rise=.15){
      const fast=air(hi),slow=air(lo), n=Math.ceil(rate*length);
      const level=gain/Math.sqrt(fast-slow);
      let a=0,b=0,c=0,d=0,grip=1;
      let k=Math.round(at*rate);
      for(let j=0;j<n&&k<dry.length;j++,k++){
        const p=j/n;
        if(j%103===0)grip=choose(.52,1.35);
        a+=fast*(random()*2-1-a);b+=fast*(a-b);
        c+=slow*(b-c);d+=slow*(c-d);
        const env=p<rise?p/rise:(1-p)/(1-rise);
        dry[k]+=(b-d)*level*grip*env*env;
      }
    }
    // A single damped material mode. Frequencies are mechanical resonances.
    function knock(at,hz,decay,level,attack=.0018){
      const n=Math.ceil(rate*decay*6), ramp=1/(attack*rate);
      const pole=Math.exp(-1/(rate*decay)), k=2*pole*Math.cos(tau*hz/rate);
      let a=Math.sin(tau*hz/rate)*level,b=0,i=Math.round(at*rate);
      for(let j=0;j<n&&i<dry.length;j++,i++){
        dry[i]+=a*Math.min(1,j*ramp);
        const next=k*a-pole*pole*b;b=a;a=next;
      }
    }
    function tile(t,w){
      // Short porcelain return over the much lower sound of a loaded foot.
      knock(t,choose(92,113),.021,w*.48,.0045);
      knock(t,162*size,.014,w*.22);
      knock(t+.002,391,.019,w*.078);
      knock(t+.005,792,.018,w*.052);
      knock(t+.009,211,.026,w*.088,.006);
      rub(t,.081,w*.82,78,346*size,.12);
      rub(t+.001,.038,w*.32,285,1185*size,.08);
    }
    function foot(t,w){
      tile(t,w);
      const toes=t+choose(.017,.042);
      tile(toes,w*choose(.26,.50));
      rub(toes,.084,w*choose(.10,.23),502,2100*size);
      rub(toes+.009,.032,w*.07,1340,3375);
    }
    function cloth(t,w){
      rub(t,.186,w*.57,352,1403*size,.41);
      rub(t+.028,.098,w*.35,1440,3830,.32);
    }
    function hemp(t,w){
      rub(t,.163,w*.86,141,690,.32);
      rub(t+.013,.148,w*.51,742,2318*size,.42);
      // Individual catches on the twisted fibres as pressure rises.
      for(let i=0;i<12;i++){
        const v=i/12;
        const at=t+.012+v*.074+v*v*.052+choose(0,.002);
        knock(at,(253-68*v)*size,.008,w*choose(.14,.40));
        knock(at,(632-184*v)*size,.006,w*choose(.064,.189));
        rub(at,.018,w*.26,521,1590,.11);
      }
    }
    function iron(t,w){
      for(const [f,life,l] of [[482,.027,.35],[970,.022,.24],[1633,.037,.21],[3093,.018,.16]]){
        knock(t,f,life,w*l);
      }
      rub(t,.035,w*.34,470,3300,.082);
    }
    // The eye twists in a timber mortise. Each small slip excites the same
    // wooden body. Gaps widen irregularly as the load eases off the spar.
    function strain(t,w){
      rub(t,.182,w*.64,100,470,.30);
      let at=t;
      for(let i=0;i<13;i++){
        const force=w*Math.sin((i+.5)*Math.PI/13)*choose(.43,1);
        knock(at,136*size,.018,.35*force,.003);
        knock(at,278*size,.010,.32*force);
        knock(at,579,.005,.12*force);
        rub(at,.012,.30*force,315,1350,.09);
        at+=choose(.003,.008)+.013*(i/13)**2;
      }
    }
    // Turbulence along the blade. The tip passes the ear before the wake
    // from the fuller and hilt. Sweep a band of noise, with the brightness
    // crest, pressure peak and falloff timed separately for each layer.
    function sweep(at,span,w,f0,top,f1,damping,apex,lead,wake=false){
      const g=f=>Math.tan(Math.PI*f/rate);
      const start=g(f0),crest=g(top),end=g(f1);
      const n=Math.round(span*rate);
      let i=Math.round(at*rate),s1=0,s2=0,buffet=1;
      for(let j=0;j<n&&i<dry.length;j++,i++){
        const u=j/n,v=clamp(u+lead,0,1);
        const k=v<apex?start+(crest-start)*v/apex:crest+(end-crest)*(v-apex)/(1-apex);
        const a=(s1+k*(random()*2-1-s2))/(1+k*(k+damping)),b=s2+k*a;
        s1=2*a-s1;s2=2*b-s2;
        if(j%151===0)buffet=choose(.67,1.09);
        const env=u<apex?u/apex:(1-u)/(1-apex);
        dry[i]+=w*buffet*(wake?env*(1.55-.55*env):env*env)*a;
      }
    }
    // One family of resonances per object. Contact near the guard damps
    // the thin blade. Striking out along its length frees the high modes.
    function blade(t,w,free){
      for(const [f,l,d] of [[313,.24,.028],[879,.29,.056],[1693,.32,.119],
        [1726,.14,.064],[2794,.19,.095],[4109,.14,.065],[5830,.08,.032]]){
        knock(t,f*choose(.994,1.006),d*free,w*l,.00075);
      }
      rub(t,.024,w*.73,1450,6110,.07);
    }
    function bronze(t,w,life){
      for(const [f,l,d] of [[207,.37,.048],[428,.23,.051],[741,.32,.071],
        [1234,.17,.065],[1878,.095,.047],[3630,.080,.034]]){
        knock(t,f*size,d*life,w*l,.0014);
      }
      rub(t,.045,w*.6,330,2980,.08);
    }
    function grind(t,span,w){
      // Burrs ride over one another as the surfaces slide apart. Their
      // spacing separates the hiss of contact from the ringing attack.
      sweep(t,span,w*.81,962,4230,1689,.81,.42,.09,true);
      for(let i=0;i<23;i++){
        const v=i/23,at=t+v*(.61+.39*v)*span;
        const force=w*(1-v)*choose(.32,1);
        knock(at,choose(1580,4480),.004,force*.34,.00035);
        rub(at,.008,force*.62,781,5041,.08);
      }
    }
    function wood(t,w){
      knock(t,134*size,.024,w*.61,.0024);
      knock(t,279*size,.018,w*.42,.0013);
      knock(t,557*size,.010,w*.22,.0014);
      rub(t,.082,w*.75,90,640,.065);
      rub(t,.018,w*.68,540,4140,.079);
    }
    switch(name){
      case 'draw':
      case 'sheathe':{
        // Cue on first movement. Standing, walking and running change the
        // time spent in the throat, never the pitch of the released blade.
        const out=name==='draw',end=[20,14,9][stroke]/120;
        cloth(0,.38);
        if(out){
          bronze(0,.46,.23);
          rub(.002,.034,.67,136,1128,.13);
          sweep(.004,end,.61,790,3840,4450,.55,.82,0,true);
          blade(end,.74,.65);
        }else{
          // Locate the mouth with the point, then sink into the lining.
          blade(0,.31,.22);
          sweep(.003,end,.48,3280,3870,730,.63,.20,0,true);
          wood(end,.82);
          bronze(end+.002,.72,.48);
          iron(end+choose(.012,.020),.23);
        }
        // Short catches along the welt. Progressively more of the blade
        // rings free on the way out, progressively less on the way in.
        for(let i=0;i<16;i++){
          const p=(i+random())/16,free=out?p:1-p,at=p*end;
          rub(at,.013,.38,489,1760+3030*free,.09);
          knock(at,choose(1680,1740),.003+.012*free,
            choose(.034,.091)*(.36+free),.0006);
        }
        break;
      }
      case 'cut':{
        // Light horizontal, rising, committed descending cut.
        const span=[.204,.251,.287][stroke]*size,apex=[.30,.41,.32][stroke];
        const weight=[.65,.81,1.29][stroke];
        rub(0,.056,.25,326,2177,.21);
        cloth(.004,.18);
        sweep(0,span,weight*2.02,86,[730,932,574][stroke],78,.43,apex,.02,true);
        sweep(.006,span*.76,.54,412,[2156,3068,2021][stroke],206,.49,apex,-.05,true);
        sweep(.019,span*.72,.25,1693,5238,602,1.04,apex,.086,true);
        // A little quillon chatter at the turn of the wrist.
        iron(choose(.009,.018),.090);
        blade(span*apex,.106+.046*stroke,.61);
        if(stroke===2)rub(.061,.149,.49,89,334,.21);
        break;
      }
      case 'windup':{
        // The pawl takes one, two or three teeth. The first click always
        // coincides with the first movement, even on a heavy attack.
        const count=stroke+1,step=choose(.061,.073);
        const slack=choose(.004,.010);
        for(let i=0;i<count;i++){
          const t=i*step;
          iron(t,1.07);
          bronze(t+slack,.54,.47);
          rub(t+.008,.031,.31,693,3118,.42);
        }
        strain(.004,.31);
        sweep(.006,.130+stroke*.051,.39,285,1266,745,.64,.68,0);
        break;
      }
      case 'parry':
        // A hard edge contact breaks into a free ring in both blades.
        blade(0,1.16,.82);
        bronze(.003,.68,.76);
        rub(.001,.046,.65,140,921,.075);
        grind(.008,.108,.83);
        blade(choose(.032,.046),.43,1.24);
        break;
      case 'slide':
        // The last inch of sliding steel runs straight into the riposte.
        grind(0,.115,.94);
        blade(.002,.35,.48);
        blade(choose(.023,.032),.18,.62);
        break;
      case 'block':
        wood(0,.75);blade(.001,.58,.26);bronze(.004,.53,.36);
        iron(choose(.019,.032),.44);
        rub(.014,.095,.61,107,740,.16);
        rub(.036,.105,.37,277,2021,.13);
        break;
      case 'hit':
        // Bite at the bronze facing, stop in the timber, scrape on the way out.
        rub(0,.019,1.03,851,5650,.06);
        blade(.002,.33,.25);bronze(.002,.79,.53);
        wood(choose(.006,.012),1.14);
        grind(.017,.113,.64);
        rub(.023,.129,.58,93,470,.18);
        break;
      case 'shell':
        // Hard cuts reach the loose plate and the pin behind it.
        knock(.006,81*size,.048,.59,.006);
        bronze(.021,.76,1.11);
        bronze(choose(.061,.078),.24,.75);
        iron(.092,.18);
        break;
      case 'hurt':
        // Damped impact and forced breath. No steel ring on this contact.
        rub(0,.021,.74,340,3298,.12);
        rub(.002,.084,1.15,87,485,.11);
        knock(.002,108*size,.027,.71,.004);
        knock(.012,175*size,.018,.46,.007);
        sweep(.021,.263,.54,1010,1951,359,.55,.23,0,true);
        cloth(.046,.37);
        break;
      case 'shock':
        knock(.006,68,.051,.63,.008);
        knock(.019,103,.037,.31,.013);
        rub(.013,.19,.47,92,436,.23);
        break;
      case 'break':{
        wood(0,1.2);blade(.004,.47,.72);bronze(.011,.76,1.14);
        // Splits open in succession. A loose pin and a piece of shell each
        // follow a different bouncing path onto the same tile.
        for(let i=0;i<14;i++){
          const t=.009+choose(0,.146);
          rub(t,choose(.015,.055),choose(.19,.48),334,4172,.06);
          knock(t,choose(220,1130),.008,.17,.0005);
        }
        wood(.115,.65);tile(.128,.74);
        for(const [metal,first,interval] of [[iron,.153,.133],[bronze,.226,.214]]){
          let t=first,hop=interval;
          for(let i=0;i<5;i++){
            const force=.58*Math.pow(.61,i);
            tile(t,force*.63);metal(t+.001,force,.76);
            t+=hop;hop*=.60;
          }
        }
        break;
      }
      case 'dodge':
        rub(0,.069,.67,163,1177,.13);cloth(.006,.97);
        sweep(.007,.192,1.53,124,733,121,.99,.37,.07);
        rub(.103,.122,.39,169,1042,.23);
        break;
      case 'wall':
        tile(0,.84);
        rub(.004,.045,.55,627,2561,.14);
        knock(.008,269*size,.039,.31,.003);
        rub(.018,.126,.74,149,915,.22);
        sweep(.017,.089,.23,1470,3048,405,.42,.27,.05);
        break;
      case 'step': foot(0,1);break;
      case 'skid':
        rub(0,.233,.94,174,840*size,.23);
        rub(.014,.185,.67,660,2420*size,.19);
        rub(.11,.119,.32,145,1850,.31);
        break;
      case 'jump':
        tile(0,.62);rub(.021,.095,.36,280,1677,.39);
        cloth(.037,.63);break;
      case 'land':
        foot(0,1);tile(choose(.039,.074),.53);
        cloth(.050,.43);rub(.099,.165,.19,438,1521,.25);break;
      case 'floor':
        // Sole, compression, then a low return through the vault below.
        rub(.006,.119,.69,82,360,.23);
        knock(.009,68,.051,.72,.012);
        knock(.022,113,.046,.32,.009);
        knock(.049,157,.036,.18,.012);
        rub(.058,.19,.34,147,1040,.13);
        rub(.092,.167,.19,393,2210,.28);break;
      case 'catch':
        rub(0,.050,.92,176,1425,.13);
        rub(choose(.013,.031),.045,.50,152,1034,.15);
        hemp(.001,.81);cloth(.017,.26);break;
      case 'beam':
        knock(.024,91,.045,.61,.012);
        iron(.035,.57);iron(choose(.064,.091),.20);
        strain(.046,.64);break;
      case 'creak':
        strain(.002,1);hemp(.056,.26);break;
      case 'climb':
        hemp(0,.87);cloth(.064,.37);strain(.072,.37);break;
      case 'release':
        rub(0,.066,.58,276,1970,.22);cloth(.008,.80);
        rub(.019,.141,.78,104,558,.37);break;
      case 'snap':
        knock(.007,118*size,.029,.43,.004);
        rub(.002,.041,.76,170,1040,.13);
        rub(.019,.101,.41,533,2440,.20);
        iron(.055,.24);break;
      case 'ledge':
        for(const t of [0,choose(.023,.053)]){
          tile(t,.49);rub(t,.045,.54,449,2250,.09);
          knock(t+.004,516*size,.013,.09);
        }
        rub(.046,.147,.18,393,1618);break;
      case 'pull':
        cloth(0,.74);rub(.048,.174,.41,145,1730,.34);
        tile(.175,.42);rub(.182,.15,.17,277,1304);break;
      case 'finish':
        // One worn brass bell struck at its lip. Close doublets give the
        // short metallic bloom and the slower beating in the tail.
        rub(0,.035,.38,330,2460,.07);
        knock(.002,182,.017,.27);
        for(const [f,life,l] of [[427,.27,.28],[431,.25,.15],[873,.29,.56],
          [876.2,.26,.29],[1041,.19,.23],[1447,.14,.18],[1829,.08,.19],
          [2372,.053,.11],[3471,.043,.093],[4790,.022,.039]]){
          knock(.003,f,life,l,.0031);
        }
        break;
    }
    // Shared floor reflection, then different paths from the piers on
    // either side. Only the room spreads. The impulse stays at the body.
    const clip=ctx.createBuffer(2,dry.length+Math.ceil(rate*.17),rate);
    const l=clip.getChannelData(0),r=clip.getChannelData(1);
    let hottest=0,soft=0,dull=0;
    for(let i=0;i<dry.length;i++){
      const v=dry[i]*Math.min(1,(dry.length-i)/386);
      soft+=.34*(v-soft);
      dull+=.17*(soft-dull);
      l[i]+=v;r[i]+=v;
      l[i+321]+=.143*soft;r[i+321]+=.143*soft;
      l[i+709]-=.113*soft;r[i+857]-=.100*soft;
      l[i+1379]+=.080*soft;r[i+1187]+=.092*soft;
      l[i+1853]+=.067*dull;r[i+2069]+=.059*dull;
      l[i+2691]-=.034*dull;r[i+2387]-=.040*dull;
      l[i+3501]+=.025*dull;r[i+3741]+=.021*dull;
      hottest=Math.max(hottest,Math.abs(l[i]),Math.abs(r[i]));
    }
    const gain=Math.SQRT1_2*peak*choose(.86,1)/Math.max(hottest,.001);
    for(let i=0;i<l.length;i++){l[i]*=gain;r[i]*=gain}
    return clip;
  }
  function unlock(){
    if(muted)return;
    try{
      if(!ctx){
        const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
        if(!Audio)return;
        ctx=new Audio({latencyHint:'interactive'});
        master=ctx.createGain();master.connect(ctx.destination);
        // Prime the most frequent pair while waiting for the first stride.
        globalThis.requestIdleCallback?.(()=>{
          for(const name of ['step','jump']){
            if(!bank.has(name+'0'))bank.set(name+'0',render(name,0));
          }
        },{timeout:130});
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{ctx=null;master=null}
  }
  function mute(value){
    muted=!!value;
    if(master)master.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.006);
  }
  function play(name,power=1,pan=0){
    if(!master||muted||!Object.hasOwn(spec,name)||!spec[name][3]||ctx.state!=='running')return;
    if(!Number.isFinite(power)||power<=0)return;
    const t=ctx.currentTime, last=recent.get(name);
    const carry=name==='draw'||name==='sheathe';
    if(last&&t-last.t<spec[name][2]&&(!carry||scabbard?.name===name))return;
    // Only a fresh draw can interrupt a return. A 'cut' may be the warden's.
    if(carry&&scabbard)scabbard.level.setTargetAtTime(0,t,.0018);
    const index=((last?.index??-1)+1)%spec[name][3];
    recent.set(name,{index,t});
    // Use .50, .73 and 1 for the three strokes. Share these thresholds
    // with the training machine so its tell agrees with its attack.
    const stroke=(carry||name==='cut'||name==='windup')?(power>=.85?2:power>=.60?1:0):0;
    let bus=master;
    if(ctx.createStereoPanner){
      bus=ctx.createStereoPanner();
      bus.pan.value=Number.isFinite(pan)?clamp(pan,-1,1)*.72:0;
      bus.connect(master);
    }
    function voice(label,gain){
      const key=label+index+(stroke?'/'+stroke:'');
      if(!bank.has(key))bank.set(key,render(label,index,stroke));
      const source=ctx.createBufferSource(), level=ctx.createGain();
      source.buffer=bank.get(key);
      level.gain.value=gain;
      source.connect(level);level.connect(bus);
      if(carry)scabbard={name,level:level.gain};
      return source;
    }
    power=Math.min(1,power);
    // A careful draw has a longer scrape. Keep its total energy down.
    const contact=voice(name,carry?power**.75:Math.sqrt(power));
    let reply;
    if(load[name]){
      const [extra,threshold]=load[name];
      if(power>threshold)reply=voice(extra,(power-threshold)/(1-threshold));
    }
    if(name==='cut'){
      const parry=recent.get('parry');
      if(parry&&t-parry.t<.54&&(!last||last.t<parry.t))reply=voice('slide',.77);
    }
    // Keep the contact and the resonant body in sync, including their
    // first cold render. Let the initial footfall through before the bell.
    const when=ctx.currentTime+(name==='finish' ? .092 : 0);
    contact.start(when);reply?.start(when);
  }
  return {unlock,mute,play};
}
