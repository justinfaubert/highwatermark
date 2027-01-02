// Play the seven actual masters through production Web Audio. The clock
// jumps to each ending so this can run on every build in a few seconds.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'sfx.js'),'utf8');
const cues=[['copper','title',169.96],['Saltwind','wood',236.56],['breakwater','arcade',171.84],['cantor','boss',200.52],['Lido','lido',118.52],
  ['GlassBeforeDawn','berta',96],['TheOtherSide','otherKitchen',64]];

async function audition({source,key,room,src,sr}){
  const ac=new OfflineAudioContext(2,4*sr,sr),pending=[];
  const decode=ac.decodeAudioData.bind(ac),make=ac.createBufferSource.bind(ac);
  ac.decodeAudioData=data=>{const got=decode(data);pending.push(got);return got};
  const view={hidden:false,addEventListener(){}};
  const load=new Function('window','document','SOUNDS','STREAM','setTimeout',source+';return SFX');
  const api=load({AudioContext:class {constructor(){return ac}}},view,{[key]:src},false,f=>f());
  let voice;
  ac.createBufferSource=()=>{
    const node=make(),play=node.start.bind(node);
    node.start=(...args)=>{
      if(node.buffer.duration<60)return play(...args);
      voice=node;
      play(0,node.buffer.duration-2)
    };
    return node
  };
  api.scene(room);api.unlock();await Promise.all(pending);
  if(!voice?.loop)throw Error('Missing looping voice '+key);
  const buf=voice.buffer,pcm=await ac.startRendering(),A=pcm.getChannelData(0),B=pcm.getChannelData(1);
  const db=x=>10*Math.log10(x+1e-15);
  let sum=0,peak=0;
  for(let i=0;i<buf.numberOfChannels;i++){
    const a=buf.getChannelData(i);
    for(let k=0;k<a.length;k++){const v=a[k];sum+=v*v;peak=Math.max(peak,Math.abs(v))}
  }
  const input=db(sum/(buf.length*buf.numberOfChannels));
  // Read the gain from the graph by comparing clean playback immediately
  // after the wrap with the matching part of the unfiltered stereo master.
  const head=Math.round(sr*voice.loopStart);
  let after=0,before=0,step=0,renderPeak=0,agreement=0;
  for(const [c,out] of [A,B].entries()){
    const raw=buf.getChannelData(c);
    for(let i=0;i<sr;i++){
      const sample=out[2*sr+i],ref=raw[head+i];
      before+=ref*ref;after+=sample*sample;agreement+=ref*sample
    }
    step=Math.max(step,Math.abs(out[2*sr]-out[2*sr-1]));
    for(const x of out)renderPeak=Math.max(renderPeak,Math.abs(x))
  }
  const gain=db(after/before);
  const alignment=agreement/Math.sqrt(before*after);
  return {key,length:buf.duration,channels:buf.numberOfChannels,head,step,alignment,renderPeak,peak,input,gain,output:input+gain}
}

async function switches({source,stream}){
  // Short silent buffers stand in for the four already verified masters.
  // An instrumented clock measures marks, concurrent decodes and requests.
  const ac=new OfflineAudioContext(2,48000,48000),make=ac.createBufferSource.bind(ac);
  let now=0,release,gate=null,decoding=0,high=0;
  Object.defineProperty(ac,'currentTime',{get:()=>now});
  const tasks=[],starts=[],decoded=[],requests=[],buffers=new Map();
  const names=['copper','Saltwind','breakwater','cantor'];
  const sounds=Object.fromEntries(names.map((k,i)=>[k,stream?k:'data:audio/mpeg;base64,'+btoa(String.fromCharCode(i))]));
  const fetch=async k=>{requests.push(k);return {ok:true,arrayBuffer:async()=>new Uint8Array([names.indexOf(k)]).buffer}};
  ac.decodeAudioData=async bytes=>{
    const k=names[new Uint8Array(bytes)[0]];
    high=Math.max(high,++decoding);
    decoded.push(k);
    if(gate&&k==='copper')await gate;
    const buf=ac.createBuffer(1,3*48000,48000);
    buffers.set(buf,k);
    decoding--;return buf
  };
  ac.createBufferSource=()=>{
    const node=make(),start=node.start.bind(node);
    node.start=(t,offset)=>{
      if(buffers.has(node.buffer))starts.push([buffers.get(node.buffer),offset]);
      start(t,offset)
    };
    return node
  };
  const load=new Function('window','document','SOUNDS','STREAM','setTimeout','fetch',source+';return SFX');
  const api=load({AudioContext:class {constructor(){return ac}}},{hidden:false,addEventListener(){}},sounds,stream,f=>tasks.push(f),fetch);
  const settle=async()=>{
    while(tasks.length)tasks.shift()();
    await new Promise(r=>setTimeout(r,0))
  };
  gate=new Promise(r=>{release=r});
  api.unlock();await settle();const initial=decoded.slice();
  // A quick entrance while Copper decodes. The obsolete response should
  // never start after a different song has taken its place.
  api.scene('wood');await settle();release();await settle();
  now=1.4;api.scene('liria');now=2;api.scene('wood');await settle();
  now=2.6;api.scene('arcade');await settle();now=3.5;api.scene('hotel');
  now=5;api.scene('arcade');await settle();
  now=6;api.scene('boss');await settle();now=7;api.scene('arcade');await settle();
  now=8;api.scene('title');await settle();now=10;api.scene('wood');await settle();
  now=14;api.scene('liria');now=19;api.scene('wood');await settle();
  now=20;api.scene('liria');now=111;api.scene('wood');await settle();
  return {initial,high,starts,decoded,requests}
}

(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const sr=process.argv.includes('--44100')?44100:48000;
    for(const [key,room,seconds] of cues){
      const bytes=fs.readFileSync(path.join(root,'assets/sound',key+'.mp3'));
      assert.notEqual(bytes.toString('ascii',0,3),'ID3','remove personal tags before shipping');
      const p=await b.newPage(),src='data:audio/mpeg;base64,'+bytes.toString('base64');
      const m=await p.evaluate(audition,{source,key,room,src,sr});await p.close();
      if(process.argv.includes('--meters'))console.log(m);
      assert(Math.abs(m.length-seconds)<.03&&m.channels===2,key+' duration and stereo');
      assert(m.head>5000&&m.head<48000&&m.step<.025&&m.alignment>.84,key+' wrap');
      assert(m.renderPeak>.02&&m.renderPeak<.32&&m.peak<.91,key+' headroom');
      // Intimate cues sit under the knock and pan, below the full-band streets.
      const target=room==='otherKitchen'?-35.5:room==='berta'?-34.3:-29.5;
      assert(Math.abs(m.output-target)<1.5,key+' score balance')
    }
    for(const stream of [false,true]){
      const p=await b.newPage(),m=await p.evaluate(switches,{source,stream});await p.close();
      if(process.argv.includes('--meters'))console.log(m);
      assert.deepEqual(m.initial,['copper']);
      if(!stream)assert.equal(m.high,1,'serialize long offline decodes');
      assert.deepEqual(m.decoded,['copper','Saltwind','breakwater','cantor','breakwater','copper','Saltwind']);
      if(stream)assert.deepEqual(m.requests,m.decoded);
      assert.deepEqual(m.starts.map(([k,t])=>[k,Math.round(100*t)]),[
        ['Saltwind',0],['Saltwind',140],['breakwater',0],['breakwater',90],
        ['cantor',0],['breakwater',190],['copper',0],['Saltwind',0],
        ['Saltwind',182],['Saltwind',0]
      ])
    }
    console.log('PASS full remixes, decode, stereo levels, clocked loop seams, cold entry, late stream, detour, score eviction and restart')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
