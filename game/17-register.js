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
 resetPlumb(load.plumb);
 paintedRestore();
 const {water}=load;
 // Restore surface and wake as well as the swimmer's speed and stroke.
 westPier.reset();harbourResponse.reset();landfall.restore(load.landfall);
 resetBasin();surface=water.surface;wakeField=water.wakeField;
 heights.set(water.heights);velocity.set(water.velocity);
 noticeTime=shake=freeze=fade=repeatTimer=0;
 lines=[];afterDialog=null;dust=[];words=[];sparks=[];echo=[];waves=[];focus=null;
 document.body.dataset.room=place;
 if(inWood()&&!list.some(e=>e.type==='kite'))nestKites();
 if(inWood()&&!list.some(isChoir))nestChoir();
 if(inStory()&&(arc.journey.shift||onLine()||inWard())){streetBook(arc.journey);syncHomes(arc.journey);if(place==='heights')highCar[2]=arc.journey.home.high.y}
 if(onLine())setLineLoad(arc.journey.shift.hand);
 if(inMill())setLift(arc.journey);
 if(inFulling())trestleStep(0,true);
 if(onChoir())resumeChoir();
 // Focus loss or a disconnected pad can put the opening on the save
 // screen. Rebuild its unsaved story state from this run, even after a
 // different sibling just finished the swim.
 if(inSwim())restoreFirstSwim(selected);
 const scene=inSwim()?'undertow':atHome()||onChoir()||inWard()||onDock()?place:inFulling()||onLine()?'mill':inSchool()||inMill()?'shore':inWood()?'wood':place==='roofs'?'liria':inFort()?fortScene():inLiria()?liriaScene():postRoom()?(place==='court'?'boss':'arcade'):
   sector()?(place==='throne'?'boss':['emporium','fontaine'].includes(place)?'hotel':'arcade'):
   place==='well'?'roof':place==='vault'?'room':place;
 SFX.scene(scene);SFX.wet(hero.wet);
 setMode('play');focus=interaction().active;pauseGame()
}
// Selecting a name previews that hero’s slot. Only a labelled action
// opens it or starts again, and neither action writes to the register.
function titleHero(i){
 if(selected!==i){selected=i;beep('move')}
}
function titleAction(label,key,x,y,w,fn,primary){
 const h=66,col=primary?gold:cold;
 cartouche(x,y,w,h,primary,'#529db9');
 const mid=x+w/2;
 pix(label,mid,y+(wasTouch?23:12),3,cream);
 if(!wasTouch){
   const half=key.length*6+11;
   for(const sign of [-1,1])line(mid+sign*half,y+48,mid+sign*(half+19),y+48,primary?'#9b725d':'#316087',2);
   pix(key,mid,y+41,2,col)
 }
 choiceRects.push([x,y,w,h,fn])
}
function registerOnTitle(){
 registerMessage();
 const slot=currentSlot(),story=route===4;
 const x=500,w=412,half=(w-16)/2,y=story?526:528;
 const name=selected?'Silvio':'Celia';
 titleAction('New game',controller?'A':'Enter',x,y,slot?half:w,()=>route===4?beginTale(selected):start(selected),true);
 if(slot){
   titleAction('Continue',controller?'View':'R',x+w-half,y,half,continueRun,false);
   const room=name+'  /  '+rooms[slot.place].name;
   pix(room,x+w/2,614,2,cold);
   pix('Save replaces this journey',x+w/2,640,2,dim)
 }else{
   pix(selected?'Silvio   /   The drowned':'Celia   /   The diver',x+w/2,614,2,cream)
 }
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
   const w=mode==='pause'&&inStory()?478:677;
   box(480-w/2,98,w,47,'#080e29','#b5986a');
   pix(register.status,480,115,2,cream)
 }
}
