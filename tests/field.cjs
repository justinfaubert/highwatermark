// node tests/field.cjs [--meters]. Listen to the actual production graph in
// two isolated passes so the score can't hide a gap or a leaking loop.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');

async function render({source,sounds}){
  const sr=48000,ac=new OfflineAudioContext(2,25*sr,sr),pending=[];
  const resume=ac.resume.bind(ac),decode=ac.decodeAudioData.bind(ac);
  ac.resume=()=>Promise.resolve();
  ac.decodeAudioData=bytes=>{const p=decode(bytes);pending.push(p);return p};
  const view={hidden:false,addEventListener(){}};
  const fixed=Object.create(Math);fixed.random=()=>.5;
  const load=new Function('window','document','SOUNDS','STREAM','setTimeout','Math',source+';return SFX');
  const s=load({AudioContext:class {constructor(){return ac}}},view,sounds,false,fn=>fn(),fixed);
  s.unlock();await Promise.all(pending);
  const initial=pending.length;
  s.scene('wood');s.wood(50,628,0);await Promise.all(pending);
  const harp=index=>s.play('windHarp',{index});
  const jobs=[
    [1,()=>s.wood(9550,628,1)],
    [2,()=>s.wood(12140,628,2)],
    [3,()=>s.wood(12140,405,3,1)],
    [4,()=>s.wood(12140,364,3.05,1)],
    [4.2,()=>s.wood(12140,204,3.25,1)],
    [4.4,()=>s.wood(12140,44,3.45,1)],
    [4.6,()=>s.wood(12140,-116,3.65,1)],
    [5,()=>{s.wood(40,625,4);s.play('wings')}],
    [6,()=>s.play('liana')],
    [7,()=>{s.play('step',{surface:'soil'});s.play('wings',{x:-1,kite:true})}],
    [8,()=>s.play('wings',{x:1})],
    [9,()=>harp(0)],[12,()=>harp(1)],[15,()=>harp(2)],
    [17,()=>s.pause(true)],[17.3,()=>harp(2)],[18,()=>s.pause(false)],
    [19,()=>s.mute(true)],[19.3,()=>s.play('wings')],[20,()=>s.mute(false)],
    [21,()=>{s.play('fisher',{x:.9});harp(1);s.scene('title')}],
    [22,()=>{s.scene('wood');s.wood(700,610,.1);s.scene('mill');s.scene('wood');s.wood(700,610,.1)}],
    [23,()=>{s.wood(700,610,.2);s.play('land',{surface:'moss'})}],
    [24,()=>s.scene('title')]
  ];
  const stops=jobs.map(([t,fn])=>[ac.suspend(t),fn]),done=ac.startRendering();
  for(const [wait,fn] of stops){await wait;fn();await resume()}
  const pcm=await done,L=pcm.getChannelData(0),R=pcm.getChannelData(1);
  function measure(t,seconds=.4){
    let l=0,r=0,peak=0;
    const n=Math.round(seconds*sr),k=Math.round(t*sr);
    for(let i=k;i<k+n;i++){
      l+=L[i]**2;r+=R[i]**2;peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))
    }
    return {rms:10*Math.log10((l+r)/(2*n)+1e-15),pan:10*Math.log10((l+1e-16)/(r+1e-16)),peak}
  }
  // Project each interval onto the three physical fundamentals.
  function strength(t,hz){
    let x=0,y=0;
    const n=Math.round(.18*sr);
    for(let j=0;j<n;j++){
      const i=Math.round((t+.055)*sr)+j,theta=j*2*Math.PI*hz/sr;
      x+=(L[i]+R[i])*Math.sin(theta);y+=(L[i]+R[i])*Math.cos(theta)
    }
    return Math.hypot(x,y)/n
  }
  return {initial,total:pending.length,
    floor:measure(.54),west:measure(1.55),east:measure(2.55),vent:measure(3.5),
    air:measure(4.5),rope:measure(6),left:measure(7,.3),right:measure(8,.3),
    harps:[9,12,15].map(t=>[146.83,174.61,220].map(hz=>strength(t,hz))),
    silent:[17.3,19.3,21.45,24.45].map(t=>measure(t).rms),
    active:[18.4,20.4,22.4].map(t=>measure(t).rms),peak:measure(0,25).peak}
}

async function delivery({source,sounds}){
  const ac=new OfflineAudioContext(2,48000,48000),calls=[],started=[];
  ac.resume=()=>Promise.resolve();
  const urls=Object.fromEntries(Object.keys(sounds).map(k=>[k,k]));
  const make=ac.createBufferSource.bind(ac);
  ac.createBufferSource=()=>{
    const voice=make(),play=voice.start.bind(voice);
    voice.start=(...args)=>{started.push(voice.buffer.duration);play(...args)};
    return voice
  };
  // Hold back the forest until after the player has left. The second
  // entrance must reuse completed banks and retry only the missing one.
  let retry,release;
  const gate=new Promise(r=>{release=r});
  const fake=async key=>{
    calls.push(key);await gate;
    if(key==='woodKit'&&!retry)return {ok:false};
    return fetch(sounds[key])
  };
  const load=new Function('window','document','SOUNDS','STREAM','fetch',source+';return SFX');
  const s=load({AudioContext:class {constructor(){return ac}}},{hidden:false,addEventListener(){}},urls,true,fake);
  s.onStreamFailure((key,fn)=>{retry=fn});
  s.unlock();const before=calls.length;
  s.scene('wood');s.scene('title');release();
  const until=async check=>{
    for(let i=0;i<500;i++){if(check())return;await new Promise(r=>setTimeout(r,10))}
    throw Error('Audio request timed out')
  };
  let n=0;
  const decode=ac.decodeAudioData.bind(ac);
  ac.decodeAudioData=async buf=>{const b=await decode(buf);n++;return b};
  await until(()=>retry&&n===3);
  const late=started.slice();retry();await until(()=>n===4);
  s.scene('wood');s.wood(100,630,0);s.wood(200,630,.5);
  return {before,calls,late,started}
}

(async()=>{
  const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'sfx.js'),'utf8');
  const read=k=>'data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,'assets/sound',k+'.mp3')).toString('base64');
  const sounds={woodKit:read('woodKit'),woodWind:read('woodWind'),woodFalls:read('woodFalls')};
  const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await b.newPage(),m=await p.evaluate(render,{source,sounds:{...sounds,kit:read('kit'),arms:read('arms')}});
    if(process.argv.includes('--meters'))console.log(m);
    assert.equal(m.initial,2);assert.equal(m.total,5);
    assert(m.floor.rms> -49&&m.floor.rms< -30,'distant trees');
    assert(m.west.pan< -1.5&&m.east.pan>1.5&&m.east.rms>m.floor.rms,'crossing the falls');
    assert(m.air.rms>m.vent.rms+3,'updraft not audible');
    assert(m.left.pan>4&&m.right.pan< -4,'wing direction');
    assert(m.rope.peak>.071&&m.peak<.85,'rope attack and headroom');
    assert(m.silent.every(db=>db< -76)&&m.active.every(db=>db> -50),'pause, mute and room transitions');
    m.harps.forEach((row,i)=>assert(row[i]>.007&&row[i]===Math.max(...row),'wire '+i));
    const d=await p.evaluate(delivery,{source,sounds:{...sounds,Saltwind:read('Saltwind')}});
    if(process.argv.includes('--meters'))console.log(d);
    assert.equal(d.before,0);
    assert.deepEqual(d.calls.sort(),['Saltwind','woodFalls','woodKit','woodKit','woodWind']);
    assert(d.late.every(duration=>duration<3),'late decode started a sample outside the forest');
    assert.equal(d.started.filter(v=>v>3).length,3);
    console.log('PASS recorded wind, channel position, launch, wings, harp resonance, pause, mute, exit, late load and retry')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
