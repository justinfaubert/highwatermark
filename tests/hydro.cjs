// CHROME=/usr/bin/chromium node tests/hydro.cjs [--meters]
// Probe the production swim forces in prescribed flows. Render the actual
// Web Audio graph at 48 kHz with only the contact kit and arms loaded.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {chromium}=require('playwright-core');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name));
function swim(){
 const quiet=()=>{},noise=[],journal={scales:0,breath:.4};
 const room={surface:1260,surfaceAt:()=>1260,place:'lowChoir',T:2,
   dist:Math.hypot,abs:Math.abs,clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),
   lerp:(x,y,f)=>x+(y-x)*f,rnd:()=>0,settle01:t=>t<=0?0:t>=1?1:t*t*(3-2*t),
   SFX:{},sight:{},cold:'',cream:'',fx:quiet,whirl:quiet,burst:quiet,impulse:quiet,beep:quiet,ring:quiet,
   choirBook:()=>journal,choirJet:()=>null,choirRay:()=>false,choirNoise:(_x,_y,k)=>noise.push(k),worn:()=>false};
 vm.runInNewContext(['game/02-hydro.js','game/99-hydro.js'].map(f=>read(f).toString()).join('\n'),room);
 const at=(vx=0,vy=0,y=1297)=>({x:1000,y,vx,vy,h:183,wet:false,stroke:0,dash:0});
 const enter=p=>room.choirCross(p,1,1,1260,true);
 const steep=at(210,1835),flat=at(1835,210);
 enter(steep);enter(flat);
 assert(steep.vy>1700&&flat.vx<620&&noise[0]<noise[1]*.4,'entry angle affects speed and noise');
 function advance(p,n,x=0,y=0,u=0,v=0,cruise=310){
   for(let i=0;i<n;i++){
     room.T+=1/120;p.stroke=Math.max(0,p.stroke-1/120);
     room.choirSwim(p,1/120,x,y,cruise,u,v);
     p.x+=p.vx/120;p.y+=p.vy/120
   }
   return p
 }
 advance(steep,95,0,1);
 assert(steep.y>2380&&steep.vy>1140,'a spire dive carries into the Choir');
 advance(steep,14,0,-1);
 assert(steep.vy<0,'a deliberate reversal cancels the dive');
 const skim=at(1050,230);
 for(let i=1;i<=3;i++){
   const last=skim.vx;
   room.choirCross(skim,1,0,1260,true);
   assert(!skim.wet&&skim.skipCount===i&&skim.vx<last&&skim.vy<0,'skip '+i);
   skim.vy=-skim.vy;room.T+=.27
 }
 const ordinary={...skim};room.choirCross(ordinary,1,0,1260,true);
 assert(ordinary.wet,'third skim spends the run');
 room.choirRay=()=>true;room.choirCross(skim,1,0,1260,true);
 assert(!skim.wet&&skim.vx>800&&skim.vy<0,'a ray extends the run');
 room.choirRay=()=>false;
 const wall=at(0,0,2880);wall.wet=true;wall.pushDir=-1;
 room.choirKick(wall,0,-1);advance(wall,33,0,-1);
 assert(wall.x<888&&wall.y<2620,'wall push retains lateral energy with Up held');
 assert(room.validChoirMotion(wall,room.T)&&!room.validChoirMotion({...wall,pushDir:8},room.T),'contact save bounds');
 for(const speed of [310,335]){
   const a=at(),b=at(),c=at(),h=Math.SQRT1_2;
   advance(a,120,1,0,295,0,speed);advance(b,120,h,-h,295,0,speed);
   advance(c,120,0,0,295,0,speed);
   assert(Math.abs(a.vx-295*.86-speed)<1&&Math.abs(c.vx-295*.86)<15,'cruise and loose drift');
   assert(Math.hypot(b.vx-295*.86,b.vy)>speed+132,'diagonal lift');
   const kick=at(0,0,2600);kick.wet=true;
   room.choirKick(kick,1,0);advance(kick,49,1,0,0,0,speed);
   const slow={...kick,strokeAt:room.T-.9};
   room.choirKick(kick,1,0);room.choirKick(slow,1,0);
   assert(kick.vx>slow.vx+131,'a timed kick carries more speed');
   assert.equal(journal.breath,.4);
   journal.scales=7;
   advance(kick,49,1,0,0,0,speed);room.choirKick(kick,1,0);
   assert(Math.abs(journal.breath-.414)<.00001,'all three shoals give air on the beat');
   journal.scales=0;journal.breath=.4
 }
}

async function render({source,sounds}){
 const rate=48000,ac=new OfflineAudioContext(2,36*rate,rate),loading=[];
 const resume=ac.resume.bind(ac),decode=ac.decodeAudioData.bind(ac);
 ac.resume=()=>Promise.resolve();
 ac.decodeAudioData=data=>{const p=decode(data);loading.push(p);return p};
 const view={hidden:false,addEventListener(){}};
 const load=new Function('window','document','SOUNDS','STREAM','setTimeout',source+';return SFX');
 const s=load({AudioContext:class {constructor(){return ac}}},view,sounds,false,f=>f());
 s.scene('lowChoir');s.unlock();await Promise.all(loading);
 const names=['ping','whistle','bone','metal','air','stone','knock','dive','breach','skim','stroke',
   'bell','lure','shroud','claw','snap','weaver','inhale','exhale'];
 const jobs=names.map((key,i)=>[i+1,()=>s.hydro(key)]);
 jobs.push(
   [21,()=>s.hydro('ping',-1)],
   [22,()=>{s.wet(true);s.depth(22,1,false,1,0)}],
   [22.5,()=>s.hydro('ping',-1)],
   [23,()=>s.depth(23,2,true,1,0)],
   [23.5,()=>s.hydro('ping',1)],
   [24,()=>{s.wet(false);s.depth(24,0,false,1,0)}],
   [24.5,()=>s.hydro('ping',1)],
   [25,()=>{s.wet(true);s.depth(25,1,false,1,1)}],
   [26,()=>s.depth(26,1,false,1,0)],
   [27,()=>s.depth(27,3,false,.04,0)],
   [27.4,()=>s.depth(27.4,3,false,.04,0)],
   [28,()=>s.depth(28,2,false,1,0)],
   [28.5,()=>s.depth(28.5,2,false,1,0)],
   [29,()=>s.depth(29,2,false,1,0)],
   [31,()=>{s.pause(true);s.hydro('snap')}],
   [32,()=>{s.pause(false);s.mute(true);s.hydro('bell')}],
   [33,()=>{s.mute(false);view.hidden=true;s.hydro('air');view.hidden=false}],
   [34,()=>{s.hydro('bell');s.scene('arsenal')}],
   [35,()=>s.hydro('ping')]
 );
 const stops=jobs.map(([t,fn])=>[ac.suspend(t),fn]),done=ac.startRendering();
 for(const [stop,fn] of stops){await stop;fn();await resume()}
 const pcm=await done,l=pcm.getChannelData(0),r=pcm.getChannelData(1),db=x=>10*Math.log10(x+1e-16);
 function meter(t,span=.44){
   const start=Math.round(t*rate),n=Math.round(span*rate);
   let L=0,R=0,peak=0,edge=0;
   for(let i=start;i<start+n;i++){
     L+=l[i]**2;R+=r[i]**2;edge+=(l[i]-l[i-1])**2+(r[i]-r[i-1])**2;
     peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
   }
   return {peak:db(peak*peak),rms:db((L+R)/(2*n)),pan:db(L)-db(R),brightness:db(edge/(L+R+1e-16))}
 }
 return {cues:Object.fromEntries(names.map((k,i)=>[k,meter(1+i,k==='inhale'?.94:.42)])),
   dryBone:meter(3.14,.29),tail:meter(4.32,.33),pans:[21,22.5,23.5,24.5].map(t=>meter(t).pan),
   bed:meter(25.4),quiet:meter(26.5),heart:meter(27.4),sleeper:meter(29,.87),
   silent:[31.3,32.3,33,34.42,35].map(t=>meter(t).peak)}
}

// A repeatable wide-band test signal through the actual score path.
// A single source should survive all four changes of listening position.
async function pressure(source){
 const sr=48000,ac=new OfflineAudioContext(2,6*sr,sr),signal=ac.createBuffer(1,7*sr,sr);
 const resume=ac.resume.bind(ac),create=ac.createBufferSource.bind(ac);
 let starts=0,seed=75;
 const noise=signal.getChannelData(0);
 for(let i=0;i<noise.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed/4294967296-.5
 }
 ac.resume=()=>Promise.resolve();
 ac.decodeAudioData=async()=>signal;
 ac.createBufferSource=()=>{
   const voice=create(),start=voice.start.bind(voice);
   voice.start=(...args)=>{if(voice.buffer===signal)starts++;start(...args)};
   return voice
 };
 const load=new Function('window','document','SOUNDS','STREAM','setTimeout',source+';return SFX');
 const s=load({AudioContext:class {constructor(){return ac}}},{hidden:false,addEventListener(){}},
   {breakwater:'data:audio/mpeg;base64,QQ=='},false,f=>f());
 s.scene('arsenal');s.unlock();await Promise.resolve();
 const jobs=[
   [1,()=>s.scene('lowChoir')],
   [2,()=>{s.wet(true);s.depth(2,1,true,1,0)}],
   [3,()=>s.depth(3,2,true,1,0)],
   [4,()=>{s.wet(false);s.depth(4,0,false,1,0)}],
   [5,()=>s.scene('arsenal')]
 ];
 const stops=jobs.map(([t,f])=>[ac.suspend(t),f]),done=ac.startRendering();
 for(const [stop,fn] of stops){await stop;fn();await resume()}
 const l=(await done).getChannelData(0);
 function edge(t){
   let delta=0,sum=0;
   for(let i=t*sr+sr/2;i<(t+1)*sr;i++){
     delta+=(l[i]-l[i-1])**2;sum+=l[i]**2
   }
   return 10*Math.log10(delta/sum)
 }
 return {starts,edges:[0,1,2,3,4,5].map(edge)}
}

(async()=>{
 swim();
 const sounds={};
 for(const k of ['kit','arms'])sounds[k]='data:audio/mpeg;base64,'+read('assets/sound/'+k+'.mp3').toString('base64');
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
   const p=await b.newPage(),source=read('sfx.js').toString();
   const m=await p.evaluate(render,{source,sounds}),mix=await p.evaluate(pressure,source);
   if(process.argv.includes('--meters'))console.log(m,mix);
   const [dock,sky,shallows,choir,breach,back]=mix.edges;
   assert(mix.starts===1&&[sky,breach,back].every(x=>Math.abs(x-dock)<.5),'continuity across both shorelines');
   assert(sky>shallows+10&&shallows>choir+9,'pressure closes the score in two steps');
   for(const [name,level] of Object.entries(m.cues)){
     assert(level.peak> -37&&level.peak< -4,name+' peak')
   }
   assert(m.tail.rms>m.dryBone.rms+19,'dry bone and long metal decay');
   assert(m.cues.metal.brightness>m.cues.air.brightness+3,'metal and hollow air');
   const [air,wet,glass,exit]=m.pans;
   assert(air>8&&Math.abs(wet)<1.2&&glass< -8&&exit< -8,'direction restored with glass or breach');
   assert(m.bed.rms> -62&&m.quiet.peak< -70&&m.heart.peak> -32&&m.sleeper.rms> -48,'bed, rest and two heartbeats');
   assert(m.silent.every(t=>t< -70),'pause, mute, hidden, exit');
   console.log('PASS Low Choir entry, glide, skims, ray, wall push, timed kicks, tacking, material echoes, direction, calls, heartbeats and quiet')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
