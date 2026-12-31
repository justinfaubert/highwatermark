// Original transparent courier sprites. Atlas rows contain 3 flaps and 3 props.
function postSprite(frame,x,y,w){
 const u=frame%3*512,v=frame>2?512:0;
 g.drawImage(art.mail,u,v,512,512,Math.round(x-w/2),Math.round(y-w/2),w,w)
}
function shaftBackdrop(){
 g.imageSmoothingEnabled=true;
 const h=H+(SHAFT_HEIGHT-H)*.93;
 g.drawImage(art.shaft,0,-Math.round(scrollYpx*.93),W,h);g.imageSmoothingEnabled=false;
 // Air mail overhead and a second school under the water gate.
 const t=(T*.084)%1;
 if(scrollYpx<480){
   const y=361-scrollYpx*.91-76*Math.sin(t*Math.PI)+8*Math.sin(t*42);
   if(y>-20){g.save();g.globalAlpha=.52;postSprite([0,1,2,1][Math.floor(T*12)%4],148+647*t,y,31);g.restore()}
 }
 if(surface-scrollYpx<H-80)glassShoal(124,Math.max(30,surface-scrollYpx+13),702,213,-1,.68);
 // Tiny distant signal lamps move on a separate plane.
 for(let i=0;i<40;i++){
  let x=130+(i*174.8)%700,y=((i*37+T*(i%7+4)-scrollYpx*.44)%770+770)%770;
  if(y+scrollYpx>surface)continue;
  g.fillStyle=i%4?'#ffdc927a':'#eee4ffbc';g.fillRect(Math.floor(x),Math.floor(y),2,i%4+1)
 }
}
function postFittings(a){
 if(place==='court'){
   if(flags.won){shine(480,473,107,'#ffd35269');postSprite([0,1,2,1][Math.floor(T*8)%4],480,471+Math.sin(T*4)*9,111)}
   return
 }
 // Teeth on both walls project 32 px behind the hero's center on contact.
 for(let side of [-1,1]){
   g.save();g.translate(480,0);g.scale(side,1);
   for(let i=0;i<5;i++){
     let y=578+191*i;
     if(y+212<scrollYpx||y>scrollYpx+H)continue;
     g.drawImage(art.mail,1193,529,178,452,236,y,77,202)
   }
   if(flags.boots)for(let i=0;i<3;i++){
     const y=1484-((T*109+i*301)%900);
     shine(240,y,20,'#90eaff88');star(240,y,5,cold)
   }
   g.restore()
 }
 for(let [x,y,w] of serviceLedges)if(y>scrollYpx-124&&y<scrollYpx+H)prop('ledge',x,y,w);
 if(scrollYpx<650){
   shine(480,510,85,arc.upper?'#ffe08e77':'#bb69ff52');
   if(arc.upper)postSprite(4,480,497+Math.sin(T*3)*6,106)
 }
 if(scrollYpx>1010){
   g.fillStyle='#06345348';g.fillRect(0,surface,W,SHAFT_HEIGHT-surface);
   if(arc.jet>.01){
     g.save();g.globalAlpha=arc.jet;
     const tint=g.createLinearGradient(373,0,587,0);
     tint.addColorStop(0,'#0ef7ff00');tint.addColorStop(.5,'#40f8ff40');tint.addColorStop(1,'#0ef7ff00');
     g.fillStyle=tint;g.fillRect(373,surface,214,852);
     for(let j=0;j<80;j++){
       const y=2668-((T*(248+j%7*35)+61.2*j)%824);
       let x=480+Math.sin(j*65)*59+7*Math.cos(T*5+j);
       line(x,y,x+Math.sin(j),y+5+j%13,j%2?'#97ebffaa':'#ecffff71',j%3+1)
     }
     g.restore()
   }
   for(let i=0;i<4;i++)prop('ledge',i*240+120,2720,244);
   if(!flags.boots){prop('chest',746,2720,109);if(arc.water)shine(746,2670,93,'#ffd07266')}
   postSprite(4,480,2668,105);shine(496,2642,43,flags.boots?'#00edff99':'#aa71ea44');
   for(const z of a)if(z.tag==='mailHatch'||z.tag==='freight')drawMailDoor(z);
   renderWater()
 }
}
function rankMark(e){
 if(e.dead||abs(e.y-hero.y)>580)return;
 const d=e.w*.42;
 for(let j=-1;j<=1;j++)gem(e.x+j*16,e.y-d-11+(j?5:0),j?6:10,e.depth?cold:gold)
}
function postForeground(){
 if(worn('familiar')&&arc.wing&&!flags.won){
   const x=clamp(arc.wing.x,35,span()-35),y=arc.wing.y;
   shine(x,y,33,arc.stamp>T?'#ffdb61bb':'#ffe5a34b');
   postSprite([0,1,2,1][Math.floor(T*9)%4],x,y,68)
 }
 if(place!=='shaft')return;
 if(scrollYpx>1050&&arc.jet>.08){
   for(let j=0;j<9;j++){
     const t=(T*1.5+j*1.37)%1,x=480+Math.cos(j*7+T*2)*66;
     g.fillStyle='#c2f9ffbf';g.fillRect(x,surfaceAt(x)-Math.sin(t*3.14)*21,3,3)
   }
 }
}
function postHUD(){
 if(place==='court')addresseeHud();
 else{
   const group=hero.y>1812;
   const officer=list.find(e=>e.rank&&e.depth===group&&!e.dead&&abs(e.y-hero.y)<506);
   if(officer)bossGauge(officer,officer.rank);
   else{
     const goal=arc.delivered?'Mail passage open':arc.upper?'Ring the posthorn':!flags.boots?(arc.water?'Collect the boots':'Dive for the postbag'):hero.wet?'Ride the current':'Climb the shaft';
     if(!quietStory()){let w=goal.length*12+44;box(480-w/2,20,w,35,'#08102be8','#907456');pix(goal,480,30,2,cream)}
   }
   g.fillStyle='#030a22d9';g.fillRect(911,171,14,358);
   const mark=y=>174+350*y/SHAFT_HEIGHT;
   for(let [x,y] of serviceLedges)line(913,mark(y),923,mark(y),dim);
   line(913,mark(surface),923,mark(surface),cold,3);
   for(let e of list)if(!quietStory()&&!e.dead)gem(918,mark(e.y),5,red);
   gem(918,mark(hero.y),9,gold)
 }
 if(flags.boots)postSprite(3,209,55,40);
 if(worn('familiar')){postSprite(1,250,55,43);if(arc.stamp>T)pix('Primed',250,80,2,gold)}
 if(!quietStory()&&comboLeft>0&&comboHits>1)pix(comboHits+' hits',20,78,2,cold,'left')
}
function postalMap(){
 dark(.68);box(43,33,874,655,'#060a23f7','#c59759');
 pix('The Service Shaft',480,62,4,gold);write(postObjective(),480,118,25,cream,'center',790);
 line(74,151,882,151,'#746888');line(337,177,337,525,'#554473');
 const slots=[['The Office',place==='court'],['Sorting hall',arc.upper||arc.mid],['Brass rails',flags.boots],['Landing',true],['Mailroom',arc.water||hero.wet]];
 const index=place==='court'?0:hero.y<1051?1:hero.y<1580?2:hero.wet?4:3;
 for(let i=0;i<5;i++){
  const y=208+68*i;
  if(i<4)line(201,y+20,201,y+54,dim,3);
  box(90,y-21,222,43,i===index?'#523437':slots[i][1]?'#183165':'#0b1129',i===index?gold:'#566386');
  pix(slots[i][0],201,y-7,2,i===index?gold:cream);if(i===index)gem(104,y,8,cold)
 }
 const right=[
  [3,'Courier boots',flags.boots,'Jump at a gold wall to spring across.'],
  [4,'Posthorn',flags.boots,'A jet rises from the submerged horn.'],
  [1,'The Unsent',flags.familiar,'Kick off a wall to boost its next shot.']
 ];
 right.forEach(([frame,name,ok,help],i)=>{
  const y=219+99*i;
  g.save();if(!ok)g.globalAlpha=.36;postSprite(frame,403,y,80);g.restore();
  pix(name,465,y-20,3,ok?gold:dim,'left');write(ok?help:i<2?'Recover the courier’s postbag.':'Defeat the upper watch.',465,y+23,21,cream,'left',418)
 });
 pix(arc.kicks+' kicks   '+arc.returns+' returned   '+coins+' G',615,497,2,gold);
 line(74,540,882,540,'#746888');
 const deliver=mailRun()&&place==='court'&&flags.won;
 ['Resume',muted?'Sound off':'Sound on',deliver?'Heal':'Retry','Quit',mailRun()?(deliver?'Deliver':'Withdraw'):'Replay'].forEach((t,i)=>btn(t,151+pauseSlot(i)*164,565,149,48,menuIndex===i,()=>actPause(i),2));
 const exit=mailRun()?(deliver?'Take the prayer to the gunsmith.':'Return to the Procession with your gear. The duel resets.'):
   place==='court'?'Restart the duel.':'Restart the entire shaft and reset its gear.';
 write(['Resume the hunt.','Toggle music and effects.',deliver?'Restore health and keep the last prayer.':'Return to the last checkpoint with full health.',
   'Return to the title screen.',exit][menuIndex],584,660,21,dim,'center',548)
}
function postalEnd(){
 picture(art.court);dark(.73);box(97,64,766,586,'#080a21f3');
 pix('The Addressee',480,108,5,gold);
 postSprite([0,1,2,1][Math.floor(clock*7)%4],480,232,147);
 write('On Monday, the hotel advertised for a clerk.',480,335,28,cream);
 write(arc.returns>=3?'By noon, three of the dead had applied.':'The only qualification was a legible hand.',480,376,25,cold);
 copper(429,612,174);
 pix(arc.kicks+' kicks   '+arc.returns+' letters   '+deathCount+' falls',480,473,2,gold);
 pix(Math.floor(finalTime/60)+':'+String(Math.floor(finalTime%60)).padStart(2,'0')+'    /    '+which,480,516,2,dim);
 btn('Title screen',480,567,352,52,true,resetTitle)
}
