// Three heights, relative to a planted fencer. Up is -1, the ribs are 0.
// Only an actual new attack can meet steel. Holding still chains ordinary cuts.
const inSchool=()=>place==='soundings';
const inMeasure=(e,p)=>abs(p.x-e.x)<214&&abs(p.y-e.y-75)<91;
const fencer=e=>e.type==='salt'||e.type==='warden';
function swordNear(p){
 return inSchool()||list.some(e=>!e.dead&&(fencer(e)||e.type==='keeper')&&abs(p.x-e.x)<316&&abs(p.y-e.y-75)<99)
}
function pointerCut(p){
 const aim=aimVector(p);
 if(!aim)return null;
 const face=abs(aim[0])>.12?Math.sign(aim[0]):0;
 if(sight.device==='pad')return sight.stick?[face,abs(aim[1])<.38?0:Math.sign(aim[1])]:null;
 // Position of the blade is measured against the ribs, not the gun shoulder.
 const dy=sight.y/sightZoom()+sightTop()-(p.y-p.h*.53);
 return [face,abs(dy)<23?0:Math.sign(dy)]
}
function chooseCut(p,ver){
 const [face,pitch]=p.queue&&p.cutEdge||((pointerHeld('attack')||sight.stick)&&pointerCut(p))||[0,ver];
 if(face)p.face=face;
 p.cut=p.wet?0:pitch;
 p.cutEdge=null;p.intent=!!p.queue;
 p.counter=false;p.bound=false
}
// A measured three-press chain needs two real hits. Each cut can only
// advance it once, including when an arc crosses two enemies at once.
function beginCut(p,ver){
 const joined=T-p.last<.69;
 const clean=joined&&p.connected===p.swing&&p.linkRoom===place&&T-p.last<=(p.ground&&!p.wet&&worn('shuttle')?.59:.47);
 chooseCut(p,ver);
 p.combo=joined?p.combo%3+1:1;
 p.links=!p.intent||inSchool()?0:p.combo===1?1:clean&&p.links===p.combo-1?p.combo:0;
 p.finish=p.links===3;
 p.swing++;p.last=T;
 // A planted saber has time to draw through a shoulder and recover.
 // Under water the flat of the blade drags. A cut takes half as long again
 // and the third touch, a thrust, is the quickest way through it.
 const footed=p.ground&&!p.wet&&!inSchool();
 p.attack=p.attackTime=p.wet
   ? (p.finish?.5:[0,.43,.45,.42][p.combo])
   :footed
   ? (p.finish?.469:[0,.338,.354,.411][p.combo])
   : (p.finish?.381:[0,.269,.283,.338][p.combo]);
 if(p.wet)waterSwing(p);
 if(p.finish){
   if(p.wet)whirl(p.x,p.y-p.h*.5,464*p.face*Math.cos(p.angle),464*Math.sin(p.angle));
   else if(p.cut<0&&p.ground){p.vy=-469;p.ground=false;p.grace=0}
   else if(p.cut>0&&!p.ground)p.vy=Math.max(p.vy,590);
   beep('counterCut')
 }
}
function connectCut(p,e){
 if(!p.links||p.connected===p.swing)return;
 p.connected=p.swing;p.linkRoom=place;
 if(p.finish){
   const x=e.x,y=e.y+29*p.cut;
   freeze=Math.max(freeze,.077);shake=Math.max(shake,4);
   for(let i=-1;i<=1;i+=2)for(let j=0;j<7;j++){
     const v=i*(116+j*58);
     fx(x,y,v,p.cut*v*.38-74+22*j,.23,'spark',j%2?gold:cold,4)
   }
 }else if(p.links===2)beep('tink')
}
function lineOf(e){return e.lineHeight??0}
function chooseGuard(e){
 // The second attack punishes repeating the last successful open cut.
 const base=e.captain?2:Math.floor(e.x0??e.id)%3;
 const order=[0,-1,1,0,1,-1];
 e.lineHeight=e.rememberCut??order[((e.beatCount||0)+base)%order.length];
 e.rememberCut=null;e.beatCount=(e.beatCount||0)+1
}
function bladeWarning(e,time){
 chooseGuard(e);e.volley=false;
 setPhase(e,'wind',time);beep(['steelHigh','steelMid','steelLow'][lineOf(e)+1])
}
function earlyGuard(e){
 return !e.volley&&(e.phase==='wind'||(e.phase==='rush'||e.phase==='strike')&&e.age<.067)
}
function inTime(e){return earlyGuard(e)&&(e.phase!=='wind'||e.cool<=(e.drill&&!e.captain?.245:e.captain?.159:.19))}
function canMeet(e,p){
 return inTime(e)&&!p.counter&&p.attack>0&&p.intent&&p.attackTime-p.attack<.143&&
   (p.cut||0)===lineOf(e)&&(e.x-p.x)*p.face>0&&(p.x-e.x)*e.face>0&&inMeasure(e,p)
}
function answerSteel(e,p){
 p.counter=true;
 if(e.drill){schoolAnswer(e);return}
 e.openUntil=T+.84;e.shield=0;e.broken=1.25;
 e.vx=0;e.swing=e.struck=true;
 e.recoil=-e.face*139;
 setPhase(e,e.type==='salt'?'recover':'rest',.8);
 p.inv=Math.max(p.inv,.235);p.power=Math.min(100,p.power+18);p.cool=0;
 p.lag=Math.min(p.lag,.14);
 // The captain's second lesson lets the riposte travel through a rank.
 if(flags.counterstroke){
   const x=e.x+8*p.face,y=e.y+lineOf(e)*24;
   shots.push({friend:true,x,y,vx:810*p.face,vy:0,life:.54,counter:true,hit:[e]})
 }
 if(inStory())recordNote('steel');
 const x=(e.x+p.x)/2,y=e.y+lineOf(e)*42;
 burst(x,y,24,cold,262);ring(x,y,72,cream,.3);beep('parry');freeze=.071;shake=4;
 damageFoe(e,5,true,'riposte');connectCut(p,e)
}
function meetCut(e,p){
 if(!fencer(e)||p.wet)return false;
 if(canMeet(e,p)){answerSteel(e,p);return true}
 if(e.drill){
   if(e.phase==='wind')schoolMiss(e,(p.cut||0)!==lineOf(e)?'Wrong height':'Early');
   return true
 }
 if(e.bound||!inMeasure(e,p)||(p.x-e.x)*e.face<=0||e.broken>0)return false;
 const covers=earlyGuard(e)||e.phase==='idle'&&e.shield>0||e.phase==='hunt';
 if(!covers)return false;
 if(worn('saltEdge')&&p.combo===3&&e.phase==='idle'){
   e.shield=0;e.broken=1.25;beep('ricochet');
   burst(e.x+e.face*41,e.y,18,'#ec89ff',220);return false
 }
 if((p.cut||0)!==lineOf(e)){e.rememberCut=p.cut||0;return false}
 // Wrong timing. The sentry keeps the beat. Two idle clashes split the guard.
 if(e.phase==='idle'&&--e.shield<=0){e.broken=1.25;setPhase(e,'rest',.47)}
 const x=e.x+e.face*42,y=e.y+lineOf(e)*42;
 beep('ricochet');burst(x,y,9,gold,156);ring(x,y,32,gold,.17);freeze=.045;
 p.vx=-p.face*138;return true
}
// A round can cross an open well in the fort, never an intact floor.
// Start at the shoulder so the part from shoulder to muzzle counts too.
function caughtByDeck(x,y,u,v){
 if(!inFort()||y===v)return false;
 for(const [left,right,h]of rooms[place].platforms){
   const t=(h-y)/(v-y);
   if(t>=0&&t<=1&&x+t*(u-x)>=left&&x+t*(u-x)<=right)return true
 }
 return false
}
function returnFire(e,seconds){
 e.volley=true;e.face=Math.sign(hero.x-e.x)||e.face;
 e.aim=Math.atan2(hero.y-77-e.y,hero.x-e.x);
 // Decide the load at the start of the tell. A return earns one opening,
 // then this guard loads iron. Never swap projectiles under the player.
 e.iron=!!e.loadIron;e.loadIron=false;
 setPhase(e,'wind',seconds);beep(e.iron?'ricochet':'enemy')
}
function wardenShot(e){
 const x=e.x+e.face*41,y=e.y-7;
 if(e.iron)bolt(e,x,y,e.aim,480,'spine');
 else{
   bolt(e,x,y,e.aim,454);
   if(place==='crown'||e.replied)bolt(e,x,y,e.aim-.16*e.face,387,'spine')
 }
 e.replied=true;e.volley=false;setPhase(e,'rest',.46)
}
// A lit shield catches frontal pistol fire, but the arm opens as he commits.
// One charged shot spends the shield. It cannot also stagger the bearer.
function meetRound(e,b){
 if(e.drill)return true;
 if(e.type!=='warden'||place==='shaft'||e.perch||e.broken>0||!e.shield||
    b.vx*e.face>=0||e.phase!=='idle'&&!(e.phase==='wind'&&e.volley))return false;
 const x=e.x+e.face*47;
 ring(x,e.y,42,gold,.22);burst(x,e.y,13,cream,210);beep('ricochet');freeze=.027;
 if(e.phase==='idle'&&abs(e.x-hero.x)>245)returnFire(e,.54);
 if(b.heavy){
   e.shield=0;e.broken=1.27;e.recoil=-e.face*110;
   if(e.phase==='idle')setPhase(e,'rest',.45)
 }
 return true
}
