// The watch clock measures time spent in this yard. Dialogue, pause and a
// visit to town all leave the same people waiting when you return.
function reliefState(){
 const row=yard();
 return row.duty??={time:0,next:11.6,leg:0,round:0,missing:null,met:false}
}
function watchTable(){return pans()?744:820}
function postName(id){
 return (pans()?['Lio','Serra','Paz','Vela','Galo']:['Otto','Anza','Miro','Sima','Captain'])[id]||'Reserve'
}
function inService(e){return e&&!e.dead&&!e.bound&&!e.pursuit&&e.floor===610}
function shiftPair(){return [list[0],list[2]]}
function reserveBeat(e,id){
 const [, , ,a,b,l,r]=duties[place][id];
 e.a=a;e.b=b;e.l=l;e.r=r;e.beat=id
}
function leaveBeat(e){
 if(!e.relief)return;
 e.relief=false;
 // End the walk in the zone actually occupied, even if interrupted halfway.
 if(!e.pursuit&&e.floor===610){
   const home=e.beat??e.id;
   reserveBeat(e,home);
   e.l=Math.min(e.l,e.x);e.r=Math.max(e.r,e.x)
 }
}
function endRelief(d){
 for(const e of shiftPair())if(e)leaveBeat(e);
 d.next=d.time+22;d.leg=0;d.words=null
}
function shiftWalk(e,x,dt){
 if(e.phase!=='patrol'||!inService(e))return false;
 e.walk=0;e.linger=0;e.relief=true;
 if(saltWalk(e,x,110,dt,2))return true;
 return false
}
function watchLine(d,who,s){
 const text=postName(who)+'   '+s;
 if(d.words===text)return;
 d.words=text;d.speaker=who;
 if(abs(hero.x-watchTable())<597)beep('talk')
}
function missingWatch(d,lonely){
 const id=lonely.id===0?2:0;
 d.missing=id;
 // Search the absent partner’s beat. Only a sighting reveals the prisoner.
 const mate=list[id],other=mate.beat??mate.id;
 const [,,,a,b,l,r]=duties[place][other];
 endRelief(d);
 lonely.l=Math.min(lonely.l,l);lonely.r=Math.max(lonely.r,r);
 lonely.wary=true;lonely.checking=true;
 investigate(lonely,(a+b)/2,'missing')
}
function offDuty(e){
 e.relief=false;e.dead=true;e.home=true;e.walk=0;
 yard().out[e.id]={x:e.x,face:-1,home:true,floor:e.floor};
 arc.fort.walkHome={x:e.x,pace:0};flags.redTin='home';beep('buoy');
 hint('Lio has left for the bakery. Look below the awnings in town.',5)
}
function reliefStep(dt){
 const f=arc.fort;
 if(f.charter)return;
 if(pans()&&f.walkHome){
   f.walkHome.x-=dt*144;f.walkHome.pace=(f.walkHome.pace+dt*1.35)%1;
   if(f.walkHome.x< -65)f.walkHome=null
 }
 const d=reliefState(),x=watchTable();
 d.time+=dt;
 if(pans()&&flags.redTin==='line'){
   f.tinTime=(f.tinTime||0)+dt;
   if(f.tinTime>=2.35){flags.redTin='table';beep('cup')}
 }
 if(yard().alarm||!countLeft()||pans()&&flags.redTin==='home'){
   if(d.leg)endRelief(d);
   return
 }
 const pair=shiftPair();
 if(!d.leg){
   if(d.time<d.next)return;
   if(!pair.some(inService)||pair.some(e=>!e.dead&&(e.phase!=='patrol'||e.pursuit||e.bound||e.suspicion>.08)))return;
   d.leg=1;d.round++;d.start=d.time;d.missing=null;
   for(const e of pair)if(inService(e)){
     e.relief=true;e.linger=0;e.checking=false;
     e.l=Math.min(e.l,254);e.r=Math.max(e.r,1509)
   }
   if(abs(hero.x-x)<740)beep('buoy')
 }
 if(pair.some(e=>!e.dead&&(e.phase!=='patrol'||e.pursuit||e.bound||e.suspicion>.12))){
   endRelief(d);return
 }
 const on=pair.filter(inService);
 if(!on.length){endRelief(d);return}
 const supper=pans()&&flags.redTin==='table';
 if(d.leg===1){
   let set=true;
   for(const e of on){
     const dir=(e.beat??e.id)===0?1:-1;
     if(shiftWalk(e,x-dir*89,dt))e.face=dir;
     else set=false
   }
   if(!set)return;
   d.leg=2;d.start=d.time
 }
 if(d.leg===2){
   const t=d.time-d.start;
   for(const e of on)e.walk=0;
   if(on.length===1){
     const one=on[0],other=one.id===0?2:0;
     watchLine(d,one.id,postName(other)+'?');
     if(t>=2.55)missingWatch(d,one);
     return
   }
   if(supper){
     if(!d.served){d.start=d.time;d.served=true;return}
     if(t<2.4)watchLine(d,0,'Red tin. It’s time.');
     else if(t<5)watchLine(d,2,'Go. I’ll walk both.');
     else{
       offDuty(list[0]);endRelief(d);
       Object.assign(list[2],{a:409,b:1180,l:254,r:1418,face:1,covering:true});
       d.met=true
     }
     return
   }
   d.served=false;
   if(t<2.27)watchLine(d,0,pans()?'Who has the ovens?':'Still a grain short.');
   else if(t<4.6)watchLine(d,2,pans()?'Ask Alma. Red tin.':'Check your cuffs.');
   else{
     d.leg=3;d.met=true;d.words=null;
     for(const e of on){
       e.beat=(e.beat??e.id)===0?2:0;
       e.face=e.beat===0?-1:1
     }
   }
 }else if(d.leg===3){
   let crossed=true;
   for(const e of on)if(!shiftWalk(e,x+(e.beat===0?-117:117),dt))crossed=false;
   if(crossed)endRelief(d)
 }
}
function rememberWatch(){
 if(!inFort()||!arc.fort||arc.fort.charter||!list.length)return;
 // A recover deliberately refreshes surviving guards. Crossing a doorway
 // does not heal, rearm, teleport or unbind the watch.
 const row=yard();
 row.leftAt=T;
 row.posted=list;
 if(pans())arc.fort.walkHome=null
}
function restoreWatch(retry){
 const row=yard(),posted=row.posted;
 delete row.posted;
 if(posted&&!retry&&posted.length===list.length){
   list=posted;
   for(const e of list){
     const elapsedAway=T-(row.leftAt??T);
     for(const key of ['darkUntil','baitUntil','cut','trailUntil'])if(e[key]!=null)e[key]+=elapsedAway;
     for(const mark of [e.trail,e.reel,e.pursuit])if(mark?.at!=null)mark.at+=elapsedAway;
     e.tolled=false;
     if(e.bound){e.bound=false;investigate(e,e.x,'struggle')}
   }
 }else if(retry){
   row.duty=null;
   if(pans()&&flags.redTin==='home')Object.assign(list[2],{a:409,b:1180,l:254,r:1418,covering:true})
 }
 reliefState()
}
