// He fences for touches. Keep all bout state on the actor so a save taken
// during a leap or a return cut is just another frame of the same lesson.
function faceStudent(e){
 const dir=Math.sign(hero.x-e.x);
 if(dir&&dir!==e.face&&abs(hero.x-e.x)>16){
   e.turn=.136;e.face=dir
 }
}
function neloFeet(e,dt){
 const old=e.y+75;
 e.x=clamp(e.x+e.vx*dt,55,1225);e.walk+=e.vx*dt*e.face/242;
 e.vy+=dt*2160;
 const y=old+dt*e.vy;
 e.ground=false;e.y=y-75;
 for(const [left,right,h] of rooms.fulling.platforms){
   if(e.x<left||e.x>right||e.vy<0||old>h+.01||y<h||h<fullFloor&&e.fall>0)continue;
   if(e.vy>320){e.landed=.11;bootContact(e,h)}
   e.y=h-75;e.vy=0;e.ground=true;break
 }
}
function callStroke(e,reply=false){
 const pattern=[0,-1,1,0,1,-1];
 e.lineHeight=reply?(e.lineHeight===1?-1:1):pattern[e.beat++%pattern.length];
 e.captain=e.lineHeight===-1;e.returning=reply;e.struck=false;e.parried=false;
 setPhase(e,'wind',(reply?.39:e.captain?.605:e.lineHeight?.54:.505)-(e.hard?.083:0));
 millSound(['high','thrust','low'][e.lineHeight+1],e.x)
}
function canAnswerNelo(e){
 return e.phase==='wind'&&e.cool<=(e.hard?.123:.177)||e.phase==='rush'&&e.age<.052&&!e.struck
}
function fencingContact(e,p,bright=false){
 const x=lerp(p.x,e.x,.56);
 // Bind on the student's extended blade. The low sweep is at the ankle.
 const y=p.y-([141,73,22][1+p.cut]||73)*p.h/147;
 e.sparkX=x;e.sparkY=y;e.flash=T;e.bright=bright;
 freeze=Math.max(freeze,bright?.071:.031);shake=Math.max(shake,bright?3:1);
 burst(x,y,bright?14:6,bright?cold:gold,bright?265:162)
}
function markNelo(e,p,scored,reason){
 e[scored?'you':'him']++;e.winner=scored;e.reason=reason;
 e.breakSide=e.x<420?1:e.x>860?-1:Math.sign(e.x-p.x)||1;
 e.slip=0;e.fall=0;e.turn=0;e.landed=0;
 e.vx=scored?236*Math.sign(e.x-p.x):0;
 setPhase(e,'point',e.you===3||e.him===3?1.02:.91);
 freeze=Math.max(freeze,.084);shake=3;
 const x=scored?e.x:p.x,y=(scored?e.y:p.y-75)+(scored?(p.cut||0):e.lineHeight)*30;
 e.flash=T;e.sparkX=x;e.sparkY=y;e.bright=scored;
 burst(x,y,18,scored?cold:gold,290);millSound('tag',x);
 if(!scored){
   p.attack=p.queue=p.lag=p.guard=0;p.hurt=.21;p.vx=e.face*280;
   if(!e.tip)e.tip=e.captain?'The high stroke takes two studs. Breathe between blocks.':'Watch where I hold the stick. Cut at that height when the point turns blue.'
 }else e.tip=''
}
function keeperTouch(e,p){markNelo(e,p,false,'Nelo')}
function keeperBlocked(e,p){
 e.checkedAt=T;e.struck=true;e.vx=-98*e.face;
 millSound('catch',e.x);setPhase(e,'recover',e.hard?.27:.5);
 e.tip='You caught it. Now three separate cuts. The third gets through.'
}
function keeperCut(e,p,q){
 if(!e.duel||e.breaking||e.phase==='point'||e.phase==='salute'||e.last===p.swing||q>.76)return;
 const gap=(e.x-p.x)*p.face,side=(p.x-e.x)*e.face;
 const high=p.cut||0,level=p.y-75-e.y;
 if(gap<0||gap>(p.finish?205:178)||abs(level+high*23)>84)return;
 const counter=canAnswerNelo(e)&&side>=0&&p.intent&&q<.5&&high===e.lineHeight;
 // Counter input is live from the button edge. Otherwise let the tip
 // reach the body before registering a hit, including on a spinning cut.
 if(!counter&&q<(p.finish?.422:.168))return;
 p.bound=true;e.last=p.swing;
 if(counter){
   p.counter=true;connectCut(p,e);e.vx=-e.face*116;e.parried=true;
   setPhase(e,'parried',.75);fencingContact(e,p,true);millSound('perfect',e.x);
   e.tip='You turned my stick. Touch me once more before I recover.';return
 }
 const flank=side<0&&['wind','rush','recover'].includes(e.phase);
 const read=e.read===high;
 if(p.intent&&(flank||e.phase==='parried'||p.finish&&!read)){
   connectCut(p,e);
   const reason=flank?'Pass':e.phase==='parried'?'Riposte':high<0?'Rising cut':high>0?'Sweep':'Turn';
   e.read=high;markNelo(e,p,true,reason);return
 }
 // Catch each contact once. A relentless arm can make noise, but it
 // takes three distinct presses to bind his stick and unwrap his guard.
 if(p.finish&&read){
   p.links=0;e.tip='You finished twice at the same height. I can wait there.';
   e.slip=.25;
   if(e.ground)callStroke(e,true)
 }else{
   connectCut(p,e);
   if(p.links===2&&e.read!=null&&['pace','recover'].includes(e.phase))e.slip=.173
 }
 e.catchAt=T;fencingContact(e,p);millSound('catch',e.x);
 if(!p.intent)e.tip='Ease off between the cuts. I can hear you coming a mile off.';
 else if(!(p.finish&&read)&&e.phase==='wind')e.tip='Watch the height. Let the brass turn blue before you answer.'
}
function keeperTick(e,dt){
 const p=hero;
 e.clock+=dt;e.age+=dt;e.cool-=dt;
 for(const key of ['landed','turn','fall','slip'])e[key]=Math.max(0,(e[key]||0)-dt);
 const dx=p.x-e.x,d=abs(dx),rise=e.y+75-p.y;
 const slide=(v,k=22)=>{e.vx=lerp(e.vx,v,1-Math.exp(-k*dt))};
 const pace=()=>setPhase(e,'pace',e.hard?.055:.16);
 switch(e.phase){
 case 'idle':
   faceStudent(e);slide(0);break;
 case 'point':
   slide(0,10);
   if(e.cool<=0){
     if(e.you>=3||e.him>=3){finishBout(e);return}
     e.parried=false;faceStudent(e);
     // Spring clear after the touch. He can take a trestle, vault over
     // the student in a corner, or be pursued during the next approach.
     e.dest=clamp(e.x+e.breakSide*(e.hard?276:358),118,1162);
     e.breaking=true;setPhase(e,'spring',.205)
   }
   break;
 case 'salute':
   faceStudent(e);slide(d<245?-e.face*150:0);
   if(e.cool<=0){p.links=0;p.last=-10;pace()}
   break;
 case 'pace':{
   faceStudent(e);
   const same=abs(rise)<69;
   const chase=e.hard?353:285;
   // On a slow approach he slips the line, then gathers for a thrust.
   if(e.checkStep>0){
     e.checkStep-=dt;slide(-e.face*225);
     if(e.cool>0)e.cool+=dt;
     break
   }
   slide(e.face*(same&&d<113?-192:d>161||!same&&d>75?chase:0),15);
   if(!e.ground||e.turn||e.cool>0)break;
   if(rise>69&&d<363&&p.ground){
     // Aim for where there is timber, not for a moving player in the air.
     const deck=trestles.find(([l,r,h])=>p.x>=l-12&&p.x<=r+12&&p.y===h);
     if(deck){
       e.dest=clamp(p.x-e.face*105,deck[0]+24,deck[1]-24);
       setPhase(e,'spring',.145);break
     }
   }
   if(rise< -69&&d<320){e.fall=.51;e.ground=false;break}
   if(same&&d<204){
     if(e.feint){e.feint=false;e.checkStep=e.hard?.169:.224}
     else callStroke(e)
   }
   break
 }
 case 'spring':
   slide(0);
   if(e.cool<=0){
     e.vy=-996;e.ground=false;e.vx=clamp((e.dest-e.x)/.69,-498,498);
     setPhase(e,'jump',1)
   }
   break;
 case 'jump':
   if(e.ground){
     e.vx=0;faceStudent(e);
     if(e.breaking){
       p.links=0;p.last=-10;e.breaking=false;
       e.feint=(e.you+e.him)%2===1;e.checkStep=0;
       setPhase(e,'pace',e.hard?.19:.31)
     }else pace()
   }
   else if((e.dest-e.x)*e.vx<0)slide(0);
   break;
 case 'wind':
   // Lock direction before the counter beat. The escaping shoulder is safe.
   if(e.cool>.245)faceStudent(e);
   slide(e.face*(d<106?-136:d>206?106:0));
   if(e.cool<=0){
     e.drive=clamp((d-95)*11,186,e.hard?901:755);
     setPhase(e,'rush',.228);millSound('swing',e.x)
   }
   break;
 case 'rush':{
   const f=e.age/e.span;
   e.vx=e.face*e.drive*Math.max(0,1-f*1.33);
   const reach=clamp(f*3.6,0,1)*(e.lineHeight===0?170:151);
   const height=p.y-75-e.y;
   if(!e.struck&&f>.21&&f<.68&&dx*e.face>=0&&d<reach&&
       abs(height-e.lineHeight*39)<73&&p.inv<=0){
     e.struck=true;damagePlayer(e.x,1,e);break
   }
   if(e.cool<=0)setPhase(e,'recover',e.hard?.23:.415);
   break
 }
 case 'recover':
   slide(0);
   if(e.cool<=0){
     if(e.hard&&!e.returning&&d<207&&abs(rise)<71){faceStudent(e);callStroke(e,true)}
     else pace()
   }
   break;
 case 'parried':
   slide(0,10);
   if(e.cool<=0)pace();
   break
 }
 // Leave room for the leading foot. A jump or dash can cross shoulders.
 if(e.duel&&!e.breaking&&e.phase!=='point'&&p.ground&&e.ground&&!p.dash&&p.inv<=0&&abs(rise)<62&&d<108&&d>0){
   const side=Math.sign(dx),gap=108-d;
   const before=e.x;
   e.x=clamp(e.x-side*gap*.4,55,1225);
   p.x=clamp(p.x+side*(gap-abs(e.x-before)),33,1247);
   if(e.vx*side>0)e.vx=0
 }
 neloFeet(e,dt)
}
