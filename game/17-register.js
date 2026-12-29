// Manual slots are separate per hero and route. Opening an imported copy
// never writes over the browser's copy. Only an explicit Save replaces it.
const register={key:null,data:null,status:'',until:0,request:0};
function slotKey(version=2){return 'miramar.register.'+version+'.'+route+'.'+selected}
function currentSlot(){
 const key=slotKey();
 if(register.key===key)return register.data;
 register.key=key;register.data=null;
 if(route===2)return null;
 try{
   const s=decodeRun(localStorage.getItem(key)??localStorage.getItem(slotKey(1)));
   if(s&&s.selected===selected&&s.route===route)register.data=s
 }catch{}
 return register.data
}
function registerNotice(text,failed=false){
 register.status=text;register.on=mode;register.until=clock+4;beep(failed?'miss':'pickup')
}
function saveRun(){
 if(mode!=='pause'||waveRoom())return;
 if(arc.journey?.rehearsal){registerNotice('Rehearsal only. Journey kept.',true);return}
 try{
   const raw=snapshot();
   if(!decodeRun(raw)){registerNotice('Cannot save this state. Old save kept.',true);return}
   localStorage.setItem(slotKey(),raw);
   register.key=null;
   registerNotice('Saved   /   '+which+'   /   '+rooms[place].name)
 }catch{
   registerNotice('Storage unavailable. Download a copy.',true)
 }
}
function exportRun(){
 if(mode!=='pause'||waveRoom())return;
 if(arc.journey?.rehearsal){registerNotice('Rehearsal only. Journey kept.',true);return}
 try{
   const raw=snapshot();
   if(!decodeRun(raw))throw Error();
   const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
   const link=document.createElement('a');
   link.download='highwatermark-'+which+'-'+place+'-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.json';
   link.href=url;document.body.append(link);
   try{link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
   registerNotice('Copy requested. Check your downloads.')
 }catch{registerNotice('Could not download. Keep this tab open.',true)}
}
function importRun(){
 if(mode!=='title')return;
 const request=++register.request;
 const input=document.createElement('input');
 input.type='file';input.accept='.json,application/json';
 input.onchange=async()=>{
   const file=input.files[0];if(!file)return;
   let load;
   try{if(file.size<=maxSaveBytes)load=decodeRun(await file.text())}catch{}
   if(mode!=='title'||request!==register.request)return;
   if(!load){registerNotice('Unreadable or incompatible save. No change.',true);return}
   resumeSnapshot(load);
   registerNotice('Imported '+which+'. Use Save to replace this slot.')
 };
 input.click()
}
function continueRun(){
 const s=currentSlot();if(!s||mode!=='title')return;
 resumeSnapshot(JSON.parse(JSON.stringify(s)))
}
function resumeSnapshot(load){
 flush();SFX.pause(false);
 ({route,selected,random:runRandom}=load);
 which=selected?'silvio':'celia';
 ({place,hero,flags,arc,coins,caught,deathCount,T,elapsed,local,clearTime,visited,comboLeft,
   comboHits,cam,trackX,scrollYpx,trackY,list,loot,shots,pulse,clearing,chargeGate,tip,tipTime,
   toast,toastTime}=load);
 for(const b of shots)if(b.hit)b.hit=b.hit.map(i=>list[i]);
 const {water}=load;
 // Restore surface and wake as well as the swimmer's speed and stroke.
 resetBasin();surface=water.surface;wakeField=water.wakeField;
 heights.set(water.heights);velocity.set(water.velocity);
 noticeTime=shake=freeze=fade=repeatTimer=0;
 lines=[];afterDialog=null;dust=[];words=[];sparks=[];echo=[];waves=[];focus=null;
 document.body.dataset.room=place;
 if(inMill())setLift(arc.journey);
 if(inFulling())trestleStep(0,true);
 const scene=inFulling()?'mill':inSchool()||inMill()?'shore':inWood()?'wood':place==='roofs'?'liria':inFort()?fortScene():inLiria()?liriaScene():postRoom()?(place==='court'?'boss':'arcade'):
   sector()?(place==='throne'?'boss':['emporium','fontaine'].includes(place)?'hotel':'arcade'):
   place==='well'?'roof':place==='vault'?'room':place;
 SFX.scene(scene);SFX.wet(hero.wet);
 setMode('play');focus=interaction().active;pauseGame()
}
function registerOnTitle(){
 registerMessage();
 const slot=currentSlot();
 if(!slot)return;
 box(509,526,423,113,'#060d29f2','#98705a');
 const key=wasTouch?'':controller?'  /  Back':'  /  R';
 btn('Continue'+key,721,537,390,47,false,continueRun,3);
 pix((selected?'Silvio':'Celia')+'  /  '+rooms[slot.place].name,721,602,2,cold)
}
function registerButton(){
 if(waveRoom())return;
 if(arc.journey?.rehearsal){registerMessage();return}
 const key=wasTouch?'':controller?'  Back':'  R';
 const y=sector()?51:61;
 btn('Download'+(wasTouch||controller?'':'  O'),141,y,165,40,false,exportRun,2);
 btn('Save'+key,805,y,165,40,false,saveRun,2);
 registerMessage()
}
function registerMessage(){
 if(register.on===mode&&register.until>clock){
   box(142,98,677,47,'#080e29','#b5986a');
   pix(register.status,480,115,2,cream)
 }
}
