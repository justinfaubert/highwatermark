// node tests/mill-sound.cjs. Exercise sfx.js against a real Web Audio
// graph in Chromium. Isolate the mechanical bed and cues from sea and score.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');

async function render({source,sounds}){
  const sr=48000,ac=new OfflineAudioContext(2,28*sr,sr),pending=[];
  // The bench owns the transport. Resolve sample loading before time zero.
  const resume=ac.resume.bind(ac),decode=ac.decodeAudioData.bind(ac);
  ac.resume=()=>Promise.resolve();
  ac.decodeAudioData=bytes=>{const p=decode(bytes);pending.push(p);return p};
  const view={hidden:false,addEventListener(){}};
  // Measure dry cuts at the midpoint of the optional ±5% pitch drift.
  const pitch=Object.create(Math);pitch.random=()=>.5;
  const load=new Function('window','document','SOUNDS','STREAM','setTimeout','Math',source+';return SFX');
  const s=load({AudioContext:class {constructor(){return ac}}},view,sounds,false,fn=>fn(),pitch);
  s.scene('mill');s.unlock();await Promise.all(pending);
  const cues=['thrust','low','high','swing','catch','perfect','tag','win','lift'];
  const jobs=cues.map((cue,i)=>[i+1,()=>s.mill(cue)]);
  jobs.push(
    [10,()=>s.mill('catch',-1)],[11,()=>s.mill('catch',1)],
    [12,()=>{for(let i=0;i<8;i++)s.mill('catch')}],
    [13,()=>s.pause(true)],[13.3,()=>s.mill('tag')],[14,()=>s.pause(false)],
    [15,()=>s.mute(true)],[15.3,()=>s.mill('perfect')],[16,()=>s.mute(false)],
    [17,()=>{view.hidden=true;s.mill('win');view.hidden=false}],
    [18,()=>s.scene('shore')],[18.4,()=>s.mill('win')],
    [19,()=>s.scene('mill')],[20,()=>{s.mill('win');s.scene('title')}],
    [21,()=>{s.scene('mill');s.scene('shore');s.scene('mill')}],
    [22,()=>{s.play('slash');s.mill('perfect');s.mill('tag');s.mill('lift')}],
    [23,()=>s.play('slash')],[24,()=>s.play('upswing')],
    [25,()=>s.play('thrust')],[26,()=>s.play('tink')],
    [26.5,()=>s.play('counterCut')],[27,()=>s.scene('title')]
  );
  const times=jobs.map(([t,fn])=>[ac.suspend(t),fn]),done=ac.startRendering();
  for(const [wait,fn] of times){await wait;fn();await resume()}
  const pcm=await done,L=pcm.getChannelData(0),R=pcm.getChannelData(1);
  const db=x=>20*Math.log10(Math.max(x,1e-9));
  function meter(t,span=.26){
    const from=Math.round(t*sr),n=Math.round(span*sr);
    let l=0,r=0,edge=0,peak=0,peakAt=0;
    for(let i=from;i<from+n;i++){
      l+=L[i]**2;r+=R[i]**2;
      edge+=(L[i]-L[i-1])**2+(R[i]-R[i-1])**2;
      const v=Math.max(Math.abs(L[i]),Math.abs(R[i]));
      if(v>peak){peak=v;peakAt=(i-from)*1000/sr}
    }
    return {peak:db(peak),peakAt,rms:db(Math.sqrt((l+r)/(2*n))),pan:db(Math.sqrt(l/r)),
      brightness:db(Math.sqrt(edge/(l+r)))}
  }
  return {
    cues:Object.fromEntries(cues.map((name,i)=>[name,meter(i+1)])),
    strokes:[23,24,25].map(t=>meter(t)),link:meter(26),turn:meter(26.5),
    belt:meter(.25,.65),left:meter(10),right:meter(11),duplicate:meter(12),
    silent:[13.29,15.29,18.4,20.4,27.4].map(t=>meter(t,.5).peak),
    resumed:[14.1,16.1,19.1,21.35].map(t=>meter(t,.56).peak),
    hidden:meter(17).peak,overlap:meter(22).peak
  }
}

(async()=>{
  const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'sfx.js'),'utf8');
  const sounds={};
  for(const k of ['kit','arms']){
    sounds[k]='data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,'assets/sound',k+'.mp3')).toString('base64')
  }
  const br=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await br.newPage(),m=await p.evaluate(render,{source,sounds}),c=m.cues;
    for(const [k,v] of Object.entries(c)){
      assert(v.rms>m.belt.rms+7&&v.peak< -6,k+' headroom and audibility');
    }
    assert(c.low.brightness+4<c.thrust.brightness&&c.thrust.brightness+1<c.high.brightness,'distinct wind-ups');
    assert(c.perfect.brightness>c.catch.brightness+3,'wrapped catch and turning steel');
    assert(m.strokes.every(v=>v.peakAt>30&&v.peakAt<75),'player stroke timing');
    assert(m.turn.peakAt>115&&m.turn.peakAt<155,'finishing turn timing');
    assert(m.link.rms>m.belt.rms+6,'missing second contact');
    assert(m.left.pan>6&&m.right.pan< -6,'contact follows visible side');
    assert(Math.abs(m.duplicate.rms-c.catch.rms)<1,'simultaneous catches should share a sound');
    assert(m.silent.every(peak=>peak< -75),'sound leaked through pause, mute or room exit');
    assert(m.resumed.every(peak=>peak> -60&&peak< -28),'belt failed to recover');
    assert(m.hidden< -28&&m.overlap< -2,'hidden cue or clipped overlap');
    if(process.argv.includes('--meters'))console.log(m);
    console.log('PASS mill wind-ups, contacts, combo timing, pan, duplicate guard, pause, mute, exit and return');
  }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
