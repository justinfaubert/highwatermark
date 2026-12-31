// Furniture has a position in the set, a place for the runner's feet and
// a moment at which the work changes hands. Approaches use the ordinary
// gait. Nobody can take the rind twice by pausing on a drawing.
const houseJobs={
 chair:{x:530,end:0}, tea:{x:530,end:2.72},
 peel:{x:1103,end:3.46}, fire:{x:962,end:1.86}, flower:{x:1047,end:1.62}
};
function guestBook(){
 return {out:0,grace:0,rind:false,spiced:0,early:false,heat:0,rest:0,tidy:false,pulled:false,work:null,beat:null,phrase:null}
}
function validGuest(h,id,p){
 const q=h.guest;
 if(q===undefined)return true; // earlier journeys
 const num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
 if(!q||typeof q.early!=='boolean'||typeof q.pulled!=='boolean'||typeof q.rind!=='boolean'||typeof q.tidy!=='boolean'||
   !num(q.out,0,1)||!num(q.grace,-.2,.2)||!num(q.heat,0,45)||!num(q.rest,0,1e9)||
   !Number.isInteger(q.spiced)||!num(q.spiced,0,h.day))return false;
 const rhythm=(a,n,end)=>Array.isArray(a)&&num(a.length,n,12)&&
   a.every((v,i)=>num(v,0,end)&&(i?num(v-a[i-1],.09,.65):v===0));
 const f=q.phrase;
 if(f!==null&&(!f||!Number.isInteger(f.day)||!num(f.day,1,h.day)||!rhythm(f.taps,3,7.15)))return false;
 const b=q.beat;
 if(b!==null&&(id!=='supper'||!h.seated||h.seat!==1||!b||typeof b.recall!=='boolean'||
    !num(b.time,0,16)||!rhythm(b.taps,b.recall?3:1,b.recall?7.15:b.time)||
    !Number.isInteger(b.next)||!num(b.next,0,b.taps.length)))return false;
 const w=q.work;
 if(w===null)return true;
 if(!w||typeof w.id!=='string'||!Object.hasOwn(houseJobs,w.id)||id!=='supper'||!p.ground||p.y!==584)return false;
 const job=houseJobs[w.id];
 if(!num(w.from,job.x-123,job.x+123)||!num(w.approach,0,1.3)||!num(w.turn,0,.3)||
   !num(w.time,-w.approach-w.turn-.001,job.end)||
   !num(p.x,Math.min(w.from,job.x)-.01,Math.max(w.from,job.x)+.01)||
   w.time>=0&&p.x!==job.x)return false;
 if(w.id==='tea')return h.seat===1&&h.seated;
 if(h.seat||h.seated)return false;
 if(w.id==='fire')return q.rind===(w.time<.85);
 if(w.id==='peel')return q.rind===(w.time>=.54);
 if(w.id==='flower')return w.time<.78?h.rose&&!h.vase:h.vase&&!h.rose;
 return true
}
function visitKitchen(){
 const trip=decodeRun(pierVisits[selected]);
 if(!trip){registerNotice('Visit unavailable',true);return}
 resumeSnapshot(trip);resume();
 const h=streetBook(arc.journey);
 // An invitation, early enough to help. The player can leave, meet Belén,
 // take a room or return on the next watch. Never write a title visit to disk.
 h.invited=true;skipStreet(86);arrive('supper',308,584,1);
 hint('The chair by the window is yours. Try the oranges by the stove.',5)
}
function takeSeat(h){
 h.seated=true;h.guest.rest=0;h.guest.tidy=false;
 h.guest.pulled=h.guest.out>.97
}
function startChore(h,id){
 const q=h.guest,p=hero,job=houseJobs[id];
 if(!p.ground||p.y!==584||q.work||!job)return;
 q.beat=null;
 const d=job.x-p.x;
 if(abs(d)>123)return;
 // Allow release of the direction already held at Use. A fresh press,
 // reversal or jump always cancels on its first simulation step.
 q.grace=.18*(Number(held('right'))-Number(held('left')));
 const approach=abs(d)<3?0:.09+abs(d)/210;
 const turn=(approach?d<0:p.face<0)?.28:0;
 Object.assign(p,{vx:0,vy:0,dash:0,glide:0,dodgeQueue:0,buffer:0,pivot:null});
 tipTime=toastTime=0;
 if(!approach)p.x=job.x;
 if(approach)p.face=Math.sign(d);
 else p.face=1;
 if(!turn&&!approach&&id==='chair'){takeSeat(h);return}
 q.work={id,time:-approach-turn,approach,turn,from:p.x}
}
function kitchenStep(p,hor,dt){
 const h=arc.journey.home,q=h.guest,w=q.work;
 if(!hor||Math.sign(q.grace)!==Math.sign(hor)||hit('left')||hit('right'))q.grace=0;
 else q.grace=Math.sign(q.grace)*Math.max(0,Math.abs(q.grace)-dt);
 const leave=(hor&&!q.grace)||hit('jump')||hit('dash');
 if(w){
   if(leave&&w.id!=='tea'){q.work=null;p.vx=0;return false}
   const {id,time,turn,approach,from}=w,job=houseJobs[id];
   w.time+=dt;
   const t=w.time,crossed=a=>time<a&&t>=a;
   if(t< -turn){
     const x=lerp(from,job.x,settle01(1+(t+turn)/approach));
     p.vx=(x-p.x)/dt;p.walk+=abs(x-p.x)*.004;p.x=x;
     return true
   }
   p.x=job.x;p.vx=p.vy=0;p.face=1;
   if(t<0)return true;
   if(id==='chair'){q.work=null;takeSeat(h);return true}
   if(id==='tea'){
     // Even a hasty departure has a return stroke. Skip the pause at
     // the lips, never the travel of the china back to its saucer.
     if(leave&&!q.tidy){
       q.tidy=true;
       if(t<.48)w.time=2.72-t;
       else if(t<1.58)w.time=2.24-.66*Math.min(1,(t-.48)/.75)
     }
     if(q.tidy)w.time+=dt*3.5;
     if(crossed(.48)||time>=.48&&time<2.24&&w.time>=2.24)SFX.play('cupDown')
   }
   if(id==='peel'&&crossed(.54)){q.rind=true;SFX.play('tearRind')}
   if(id==='flower'&&crossed(.78)){h.rose=false;h.vase=true;SFX.play('cupDown')}
   if(id==='fire'&&crossed(.85)){
     q.rind=false;q.spiced=h.day;q.early=h.t>=0&&h.t<77;q.heat=45;SFX.play('rindFire')
   }
   if(w.time>=job.end){
     q.work=null;
     if(id==='tea'&&q.tidy){h.seated=false;q.tidy=false}
     if(id==='peel')hint('A square of orange peel. For the fire, says the note.',3.6);
     if(id==='flower'&&h.at==='supper'&&h.action!=='sleep')roseMemory();
     if(id==='fire'&&h.at==='supper'&&h.action==='cook')
       say([['Paz','Shut your eyes. What street are you on?'],
         [localHero(),which==='celia'?'The alley behind the jail. By the high window.':'My father’s shop.'],
         ['Paz',which==='celia'?'I was going to say the Christmas market.':'He could get those japanned trays to shine like water.']])
   }
   return true
 }
 if(!h.seated&&h.seat<=0)return false;
 if(leave){h.seated=false;q.tidy=false}
 if(!h.seated)q.beat=null;
 const old=h.seat;
 h.seat=clamp(old+dt*(h.seated?(q.pulled?1.74:1.39):q.tidy?-1.55:-2.42),0,1);
 const pull=settle01((h.seat-.206)/.24);
 if(h.seated){
   if(pull>q.out){
     if(!q.out)SFX.play('chairDrag');
     q.out=pull
   }
   if(old<.82&&h.seat>=.82)SFX.play('chair');
   if(worn('tideglass')&&old<.88&&h.seat>=.88)SFX.play('cupDown',{distance:.62});
   if(h.seat===1){
     q.rest+=dt;
     if(hit('up'))startChore(h,'tea');
     else kitchenRhythm(h,dt)
   }
 }else{
   if(q.tidy){
     if(q.out===1&&pull<1)SFX.play('chairDrag',{distance:.35});
     q.out=pull
   }
   if(!h.seat){q.rest=0;q.tidy=false}
 }
 p.vx=p.vy=0;p.face=1;p.stride=null;
 return true
}
function roseMemory(){
 say([['Paz','My mother used to drink her gin out of that. She told us it was water.']])
}
function stoveObjects(at,h){
 const q=h.guest;
 at(1000,q.rind?'Feed the fire':'The grate','grate',()=>{
   if(q.rind)startChore(h,'fire');
   else say([[localHero(),q.heat?'A curl of black rind. Still orange on the inside.':'Little black squares among the coals. They smell of oranges.']])
 },64);
 if(h.rose&&!h.vase)at(1084,'Set the rose','blueGlass',()=>startChore(h,'flower'),44);
 at(1140,q.rind?'Oranges':'Take some peel','peel',()=>{
   if(q.rind)say([['Pinned to the basket','For the stove. Try it when it’s cold.']]);
   else startChore(h,'peel')
 },74)
}

// A child's game played on the kitchen table. Store intervals in the
// simulation, never the audio clock. Silence after the last knock passes
// the turn to Paz. Interrupt her and she waits to hear the new pattern.
const knockDelay=10/120,answerDelay=87/120;
function answerAt(b){return b.time-(b.recall?0:b.taps.at(-1))-answerDelay}
function kitchenRhythm(h,dt,tap=hit('down')){
 const q=h.guest;
 const together=h.at==='supper'&&h.action==='sit';
 let b=q.beat;
 if(!tap&&!b&&together&&q.phrase&&q.phrase.day<h.day&&h.t>=103&&h.t<120){
   // Once on a later evening, Paz starts. The saved phrase includes
   // the player's hesitations. Let a new knock interrupt at any time.
   q.phrase.day=h.day;
   b=q.beat={time:0,taps:q.phrase.taps.slice(),next:0,recall:true}
 }
 if(tap){
   if(!b||b.recall||answerAt(b)>=-.08||b.taps.length===12){
     b=q.beat={time:0,taps:[0],next:0,recall:false}
   }else if(b.time-b.taps.at(-1)>=.1)b.taps.push(b.time)
 }
 if(!b)return;
 const before=b.time-b.taps.at(-1);
 b.time+=dt;
 if(!b.recall&&before<knockDelay&&before+dt>=knockDelay)SFX.play('knuckle',{side:-.27});
 const reply=answerAt(b);
 if(together){
   if(reply>=b.taps[b.next]){
     SFX.play('spoonNote',{side:.34});
     b.next++;
     if(!b.recall&&b.next===b.taps.length&&b.next>=3){
       q.phrase={day:h.day,taps:b.taps.slice()};
       recordNote('blueKnock')
     }
   }
 }else if(reply>0)b.next=b.taps.length;
 if(reply>b.taps.at(-1)+1.02)q.beat=null
}
function spoonLift(h){
 const b=h.guest.beat;
 if(!b||!h.seated||h.action!=='sit')return null;
 const t=answerAt(b);
 if(t<-.3||t>b.taps.at(-1)+.36)return null;
 const near=Math.min(...b.taps.map(a=>Math.abs(t-a)));
 return settle01(near/.095)
}
