// Exercise the actual movement cuts and sky mix, isolated from the score.
// CHROME=/usr/bin/chromium node tests/foley.cjs [--meters]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');

async function render({source,sounds,stream,sr}){
  const ac=new OfflineAudioContext(2,17*sr,sr),pending=[],starts=[];
  const resume=ac.resume.bind(ac),decode=ac.decodeAudioData.bind(ac),make=ac.createBufferSource.bind(ac);
  ac.resume=()=>Promise.resolve();
  ac.decodeAudioData=bytes=>{const p=decode(bytes);pending.push(p);return p};
  ac.createBufferSource=()=>{
    const voice=make(),start=voice.start.bind(voice);
    voice.start=(...args)=>{starts.push([voice.loop,ac.currentTime]);start(...args)};
    return voice
  };
  let visibility;
  const view={hidden:false,addEventListener(key,fn){if(key==='visibilitychange')visibility=fn}};
  function hidden(value){view.hidden=value;visibility()}
  const load=new Function('window','document','SOUNDS','STREAM','setTimeout',source+';return SFX');
  // In stream mode let the browser fetch these same two MP3s as data URLs.
  const s=load({AudioContext:class {constructor(){return ac}}},view,sounds,stream,(fn,t)=>t<50?fn():setTimeout(fn,t));
  s.scene('liria');s.unlock();
  const ridge=()=>{for(let i=0;i<24;i++)s.roof(212,280)};
  ridge();s.scene('title');
  for(let i=0;pending.length<2&&i<200;i++)await new Promise(r=>setTimeout(r,5));
  await Promise.all(pending);
  const jobs=[
    [.5,()=>{s.scene('berta');s.play('homeRelease');s.play('homeRelease')}],
    [2,()=>s.play('wetCuff')],[2.8,()=>s.play('wetCuff',{strength:0})],
    [3.6,()=>{s.scene('liria');s.play('homeRelease');s.roof(0,1110)}],
    [5,()=>s.roof(0,490)],[6.8,ridge],[8.2,()=>s.scene('liria')],
    [9,ridge],[10,()=>{s.pause(true);ridge()}],[10.3,()=>s.pause(false)],
    [10.8,ridge],[11.6,()=>{s.mute(true);ridge()}],[11.9,()=>s.mute(false)],
    [12.4,ridge],[13.2,()=>{hidden(true);ridge()}],[13.5,()=>hidden(false)],
    [14,ridge],[14.8,()=>{s.scene('title');ridge();s.play('wetCuff')}],
    [15.7,()=>{s.scene('berta');s.play('homeRelease')}],[15.8,()=>s.scene('title')]
  ];
  const times=jobs.map(([t,fn])=>[ac.suspend(t),fn]),done=ac.startRendering();
  for(const [wait,fn] of times){await wait;fn();await resume()}
  const pcm=await done,L=pcm.getChannelData(0),R=pcm.getChannelData(1);
  const db=x=>20*Math.log10(Math.max(x,1e-9));
  function meter(t,span=.26){
    const from=Math.round(t*sr),n=Math.round(span*sr);
    let rms=0,peak=0,peakAt=0;
    for(let i=from;i<from+n;i++){
      rms+=L[i]**2+R[i]**2;
      const v=Math.max(Math.abs(L[i]),Math.abs(R[i]));
      if(v>peak){peak=v;peakAt=(i-from)*1000/sr}
    }
    return {peak:db(peak),peakAt,rms:db(Math.sqrt(rms/(2*n)))}
  }
  return {starts,home:meter(.5,1.2),first:meter(2,.28),second:meter(2.28,.32),
    ground:meter(4.1,.8),bell:meter(5.6,1),ridge:meter(7.25,.8),
    silent:[.05,2.9,8.56,10.4,12,13.6,15.2,16.06].map(t=>meter(t,.31).peak),
    resumed:[9.45,11.25,12.85,14.45].map(t=>meter(t,.3).peak)}
}

(async()=>{
  const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'sfx.js'),'utf8'),sounds={};
  for(const k of ['bodyCloth','roofAir'])
    sounds[k]='data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,'assets/sound',k+'.mp3')).toString('base64');
  const br=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await br.newPage();
    for(const [stream,sr] of [[false,48000],[true,44100]]){
      const m=await p.evaluate(render,{source,sounds,stream,sr});
      if(process.argv.includes('--meters'))console.log(sr,m);
      assert.equal(m.starts.filter(([loop])=>!loop).length,3,'duplicate or late movement cue');
      assert.equal(m.starts.filter(([loop])=>loop).length,5,'missing or duplicate wind source');
      assert(m.home.peakAt>180&&m.home.peakAt<650&&m.home.rms> -48&&m.home.peak< -14,'release timing and level');
      assert(m.first.peakAt>135&&m.first.peakAt<230&&m.second.peakAt<125,'paired drop timing');
      assert([m.first,m.second].every(d=>d.peak> -30&&d.peak< -12),'drop headroom and audibility');
      assert(m.ground.rms+9<m.bell.rms&&m.bell.rms+4<m.ridge.rms&&m.ridge.peak< -16,'height and exposure');
      assert(m.silent.every(peak=>peak< -78),'leak on load, mute, pause, hidden tab or exit');
      assert(m.resumed.every(peak=>peak> -54),'wind did not resume');
    }
    console.log('PASS shoulder release, cuff drops and rooftop air at 48 kHz embedded and 44.1 kHz stream');
  }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
