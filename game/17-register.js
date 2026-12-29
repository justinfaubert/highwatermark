// The register is explicit. Starting over, retrying or passing through a room
// never writes over a save. Every story route has a slot for each hero.
const register={key:null,data:null,status:'',until:0};
function slotKey(){return 'miramar.register.1.'+route+'.'+selected}
function currentSlot(){
 const key=slotKey();
 if(register.key===key)return register.data;
 register.key=key;register.data=null;
 if(route===2)return null;
 try{
   const raw=localStorage.getItem(key);
   if(!raw)return null;
   const s=JSON.parse(raw);
   if(s.version!==1||s.selected!==selected||s.route!==route||!Object.hasOwn(rooms,s.place))return null;
   if(!s.hero||!Number.isFinite(s.hero.x)||!Number.isFinite(s.hero.y)||!(s.hero.hp>0)||
       !s.flags||!s.arc||!s.water||!Array.isArray(s.visited)||!Array.isArray(s.list)||
       !Array.isArray(s.shots)||!Array.isArray(s.loot)||!Array.isArray(s.water.heights)||
       !Array.isArray(s.water.velocity)||!Array.isArray(s.water.wakeField)||
       s.water.heights.length>heights.length||s.water.velocity.length>velocity.length)return null;
   if(route!==1&&(!s.arc.cells||!s.arc.spawn||!s.arc.cleared||!s.arc.picked))return null;
   register.data=s
 }catch{}
 return register.data
}
function saveRun(){
 if(mode!=='pause'||waveRoom())return;
 const water={surface,wakeField,heights:Array.from(heights.subarray(0,R+1)),velocity:Array.from(velocity.subarray(0,R+1))};
 // Store references to pierced enemies by index. A projectile already inside
 // a guard must not score a second hit when the page is reopened.
 const state={version:1,route,selected,place,hero,flags,arc:sector()?arc:{},coins,caught,deathCount,
   T,elapsed,local,clearTime,visited,comboLeft,comboHits,cam,trackX,scrollYpx,trackY,
   list,loot,shots:shots.map(b=>b.hit?{...b,hit:b.hit.map(e=>list.indexOf(e))}:b),
   water,pulse,clearing,chargeGate,tip,tipTime,toast,toastTime};
 try{
   localStorage.setItem(slotKey(),JSON.stringify(state));
   register.key=null;
   register.status='Saved   /   '+which+'   /   '+rooms[place].name;beep('pickup')
 }catch{
   register.status='Storage unavailable. Keep this tab open.';beep('miss')
 }
 register.until=clock+3
}
function continueRun(){
 const s=currentSlot();if(!s||mode!=='title')return;
 // Keep the stored copy immutable through repeated loads.
 const load=JSON.parse(JSON.stringify(s));
 flush();SFX.pause(false);
 which=selected?'silvio':'celia';
 ({place,hero,flags,arc,coins,caught,deathCount,T,elapsed,local,clearTime,visited,comboLeft,
   comboHits,cam,trackX,scrollYpx,trackY,list,loot,shots,pulse,clearing,chargeGate,tip,tipTime,
   toast,toastTime}=load);
 for(const b of shots)if(b.hit)b.hit=b.hit.map(i=>list[i]).filter(Boolean);
 const {water}=load;
 // Restore surface and wake as well as the swimmer's speed and stroke.
 resetBasin();surface=water.surface;wakeField=water.wakeField;
 heights.set(water.heights);velocity.set(water.velocity);
 noticeTime=shake=freeze=fade=repeatTimer=0;
 lines=[];afterDialog=null;dust=[];words=[];sparks=[];echo=[];waves=[];focus=null;
 document.body.dataset.room=place;
 const scene=inFort()?fortScene():inLiria()?liriaScene():postRoom()?(place==='court'?'boss':'arcade'):
   sector()?(place==='throne'?'boss':['emporium','fontaine'].includes(place)?'hotel':'arcade'):
   place==='well'?'roof':place==='vault'?'room':place;
 SFX.scene(scene);SFX.wet(hero.wet);
 setMode('play');focus=interaction().active;pauseGame()
}
function registerOnTitle(){
 const slot=currentSlot();
 if(!slot)return;
 box(509,526,423,113,'#060d29f2','#98705a');
 const key=wasTouch?'':controller?'  /  Back':'  /  R';
 btn('Continue'+key,721,537,390,47,false,continueRun,3);
 pix((selected?'Silvio':'Celia')+'  /  '+rooms[slot.place].name,721,602,2,cold)
}
function registerButton(){
 if(waveRoom())return;
 const key=wasTouch?'':controller?'  Back':'  R';
 const y=sector()?51:61;
 btn('Save'+key,805,y,165,40,false,saveRun,2);
 if(register.until>clock){
   box(142,98,677,47,'#080e29','#b5986a');
   pix(register.status,480,115,2,cream)
 }
}
