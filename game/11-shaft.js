// The fourth route uses the same fixed step and actor coordinates as the Arcade.
// The bottom of a boot is the hero's anchor. Only the camera subtracts scrollYpx.
const postRoom=()=>place==='shaft'||place==='court';
const SHAFT_HEIGHT=2880;
let scrollYpx=0,trackY=0;
const serviceLedges=[[214,1730,255],[730,1660,240],[293,1500,218],[653,1275,182],
                     [300,1050,184],[650,825,184],[480,598,420]];
arcRooms.shaft=arcRooms.court=true;
rooms.shaft={name:'The Service Shaft',floor:2720,s:1840,wide:960,ledges:serviceLedges,
  platforms:[[0,960,2720],...serviceLedges.map(([x,y,w])=>[x-w/2,x+w/2,y])]};
rooms.court={name:'Dead Letter Office',floor:576,s:850,wide:960,ledges:[],platforms:[[0,960,576]]};
function initPost(){
 Object.assign(arc,{water:false,upper:false,jet:0,kicks:0,returns:0,flights:0,record:0,dead:{},backwash:[]})
}
function startPost(){
 flags.spurs=false;hero.h=147;hero.hp=hero.max=8;
 initPost();
 arrive('shaft',214,1730)
}
function postalEntry(retry){
 const upper=place==='court';
 arc.spawn={id:place,x:hero.x,y:hero.y,face:hero.face};
 arc.backwash=[];arc.wing=spawnLetter();
 arc.jet=flags.boots?1:0;
 comboLeft=comboHits=0;
 hero.inv=1.3;hero.hp=hero.max;hero.power=100;
 trackY=scrollYpx=upper?0:clamp(hero.y-370,0,SHAFT_HEIGHT-H);
 if(upper){
   flags.won=false;arc.returns=0;arc.cells.court0=true;
   enemy('addressee',694,230,.96);
   Object.assign(list[0],{w:275,max:245,hp:245,shield:0,recoil:0});
   SFX.scene('boss');beep('roar');
   hint('Cut the red letters back at the seal to crack it.',5.5)
 }else{
   // Never respawn a defeated officer on a checkpoint retry.
   const manifest=[
     ['pike',535,2090,6],['ray',719,2204,8],['pike',264,2410,7],
     ['ray',580,2530,31,'The Sounder'],
     ['moth',390,1070,8],['moth',615,781,9],['moth',480,525,50,'The Postmaster']
   ];
   manifest.forEach(([type,x,y,hp,rank],index)=>{
     if(arc.dead[index])return;
     recruit(type,x,y,.85+(index%3)*.27);const e=list.at(-1);
     Object.assign(e,{index,rank,hp,max:hp,w:rank?(type==='ray'?229:204):e.w,depth:y>1840})
   });
   SFX.scene('arcade');
   banner(rooms.shaft.name,1.8);
   hint(retry||mailRun()?postObjective():'Dive to the mailroom. The courier went down with the post.',6)
 }
 SFX.wet(hero.wet);setMode('play')
}
function postalCamera(dt){
 if(place!=='shaft')return;
 const target=hero.y-392+clamp(hero.vy*.22,-134,126);
 trackY=clamp(lerp(trackY,target,1-Math.exp(-dt*8.8)),hero.y-569,hero.y-263);
 trackY=clamp(trackY,0,SHAFT_HEIGHT-H);scrollYpx=Math.round(trackY);
 arc.cells['shaft'+Math.floor(hero.y/H)]=true;
}
function postObjective(){
 if(place==='court')return flags.won?'Collect the last prayer at the center of the Office.':'Reflect the red letters. Strike while the seal is cracked.';
 if(arc.delivered)return 'Mailroom doors lead west to the Procession and east to the Gunsmith.';
 if(!arc.water)return mailRun()?'Hunt the Sounder. The left door leads back to the Procession.':'Dive and defeat the Sounder and its three guards.';
 if(!flags.boots)return 'Open the chest at the lower right of the mailroom.';
 if(hero.wet)return 'Ride the jet up. Jump and steer to the right balcony.';
 if(hero.y>1120)return 'Touch a gold wall and jump. Let go of the direction to cross.';
 if(!arc.upper)return 'Hunt the Postmaster and the two wax moths above.';
 return 'Use the hanging conch at the top of the shaft.'
}
function postMarkers(near){
 if(place==='court'){
   if(flags.won)near(480,502,'Last prayer','seal',lastPrayer,true,175,152);
   return
 }
 if(mailRun())mailDoors(near);
 if(arc.delivered){near(480,506,'Gunsmith','lift',backToShop,true,154,126);return}
 if(!flags.boots&&arc.water)near(746,2646,'Open postbag','boots',takeBoots,true,141,146);
 if(arc.upper)near(480,506,'Ring posthorn','summons',summonKeeper,true,154,126)
}
function takeBoots(){
 if(!arc.water){hint(postObjective());return}
 flags.boots=true;flags.bell=true;hero.hp=hero.max;hero.power=100;
 arc.spawn={id:'shaft',x:214,y:1730,face:1};
 prize('Courier boots');
 say([['The courier’s boots','There is salt inside them, and a thumbprint where a child has tried to polish the brass.'],
 ['Posthorn','Rise in the center current. Jump toward the right balcony. The boots can kick off the gold walls.']],
 ()=>hint('Ride the jet up. Jump and steer to the right balcony.',6))
}
function summonKeeper(){
 if(!arc.upper||!flags.boots){hint(postObjective());return}
 say([['Office of petitions','Each year the Miramar sent a list of its drowned to Vesper. Each year a receipt came back down the stairs.'],
 [which==='celia'?'Celia':'Silvio',which==='celia'?'I wrote the list for eleven years. My name was on the twelfth.':'My father’s name was on every list. He was the one who carried them up.'],
 ['The Addressee','I signed his name. Would you have preferred to know how far the stairs went on?']],()=>arrive('court',163,576,1))
}
function lastPrayer(){
 bankLoot();finalTime=elapsed;
 const name=which==='celia'?'Celia':'Silvio';
 const lines=[['The last prayer','There is no heaven behind the seal. There is a stool, a pen, and eleven thousand letters written in the same hand.'],
 ['The letter','Please let my mother die before the water reaches the bed.'],
 [name,which==='celia'?'It was mine. I had forgotten how carefully I used to write.':'I knew the hand. My father had written it for the whole street.'],
 ['The receipt',arc.returns>=3?'For every letter you sent back, a door downstairs has opened. Your little courier has taken the stairs.':'On the back, beneath the date, a second hand has written, “I sat with her.”']];
 if(mailRun()){deliverPrayer(lines);return}
 say(lines,()=>{SFX.scene('end');beep('win');setMode('end')})
}
function postalKill(e){
 if(e.type==='addressee'){
   flags.won=true;shots=[];hero.inv=6;addresseeKill(e);
   hint('Take the last prayer from the center of the Office.',10);infoUpdate();return
 }
 arc.dead[e.index]=true;
 if(!list.some(z=>!z.dead&&z.depth===e.depth)){
   if(e.depth){arc.water=true;hint('Open the brass chest on the lower right.',7)}
   else {
     arc.upper=true;noticeTime=0;flags.familiar=flags.spurs=flags.split=true;
     arc.spawn={id:'shaft',x:480,y:598,face:1};
     prize('The Unsent');hint(arc.north?'The letter echoes your split shot. Ring the conch.':'Your letter echoes charged shots. Ring the conch at the top.',7)
   }
   shots=[];hero.hp=hero.max;hero.power=100;infoUpdate()
 }else if(e.rank)hint('Clear the remaining sentries.',3)
}
function postEnemy(e,dt){
 // Separate patrols on either side of the surface. Attacks and hits use world coordinates.
 const near=abs(hero.y-74-e.y)<(e.seen?590:439);
 if(!near||e.depth!==hero.wet||!e.depth&&!flags.boots){
   e.cool=Math.max(.42,e.cool);if(e.phase!=='idle'){e.vx=e.vy=e.angle=0;setPhase(e,'idle',.65)}
   return
 }
 if(!e.seen&&e.rank&&!e.depth)hint('Slash the Postmaster’s red darts to return them.',3.2);
 arcAI(e,dt);
 if(e.depth){
   let [u,v]=current(e.x,e.y);e.x+=u*dt*.2;e.y+=v*dt*.24;
   e.y=clamp(e.y,1932,2646)
 }else{e.x=clamp(e.x,254,706);e.y=clamp(e.y,331,1460)}
}
function spawnLetter(){
 return worn('familiar')?{x:hero.x-hero.face*76,y:hero.y-hero.h*.85}:null
}
function postTick(dt){
 if(place==='shaft'){
   arc.jet=lerp(arc.jet,flags.boots?1:0,dt*3.7);
   for(const w of arc.backwash){w.t-=dt;w.x+=w.u*dt*.21;w.y+=w.v*dt*.21}
   arc.backwash=arc.backwash.filter(w=>w.t>0);
   if(flags.boots&&!hero.wet&&!arc.wallHelp&&hero.ground){
     arc.wallHelp=true;hint('Jump toward a gold wall. Jump again on contact.',7)
   }
   if(flags.boots&&hero.y<1090&&!arc.mid&&!arc.upper){
     arc.mid=true;arc.spawn={id:'shaft',x:301,y:1050,face:1};
     note('Checkpoint',1.2)
   }
   if(Math.random()<dt*42){
     const x=Math.random()<.6&&arc.jet?rnd(424,536):rnd(75,885);
     fx(x,rnd(1880,2720),0,-22,rnd(.75,2.9),'foam',cold,rnd(1,4))
   }
 }
 if(worn('familiar')){
   const wing=arc.wing??=spawnLetter();
   wing.x=lerp(wing.x,hero.x-hero.face*76,dt*6);
   wing.y=lerp(wing.y,hero.y-hero.h*.85+11*Math.cos(T*4),dt*8)
 }
}
