function enemy(type,x,y,delay=1){
 const boss=type==='boss',ray=type==='ray';
 let hp=boss?96:ray?10:8;
 const livery=list.filter(e=>e.type===type).length%3;
 list.push({x,y,sy:y,type,livery,w:boss?310:ray?136:125,hp,max:hp,face:x>hero.x?-1:1,vx:0,vy:0,phase:'idle',cool:delay,age:0,stun:0,angle:0,pattern:0,dead:false,clock:0,id:rollRun('motion')*8})
}
function guardDown(){return flags.wave&&list.every(e=>e.dead)}
function damagePlayer(x,dmg=1,source=null){
 const p=hero;
 if(mode!=='play'||p.inv>0||p.toll>0||flags.won)return;
 if(stopWithBlade(p,source))return;
 if(source?.type==='keeper'){keeperTouch(source,p);return}
 if(inFort()&&p.bind)breakHold();
 if(arc.fort?.charter==='kitchen'&&sector()&&p.ration){
   p.ration=false;dmg=Math.max(0,dmg-1);float(p.x,p.y-152,'Ration',gold);beep('heal')
 }
 if(dmg>0)bodyMemory.struck();
 p.hp-=dmg;p.hurt=.21;p.inv=sector()&&!postRoom()?.92:1.18;p.vy=-197;p.vx=p.x<x?-356:356;p.dash=p.attack=p.fire=0;p.hold=p.load=0;p.charging=p.firePending=p.heavy=false;comboHits=0;
 shake=7;freeze=.057;beep('hurt');burst(p.x,p.y-70,14,red,238);
 if(p.hp<=0){deathCount++;beep('death');setMode('dead')}
}
function addLoot(e){
 let value=e.type==='ray'?12:e.type==='boss'||e.type==='regent'?80:7;
 for(let i=0;i<3;i++){
  let a=i*rad/3;
  loot.push({x:e.x,y:e.y,vx:150*Math.cos(a),vy:156*Math.sin(a),age:0,value:i===0?value-2:1})
 }
 if(!flags.scale&&e.type==='pike'&&(rollRun('drops')<.3||(flags.pikes||0)>=2)){
   flags.scale=true;prize('Pike scale');hint('Pike scale. Dash a second time while you are in the air.',5)
 }
}
function damageFoe(e,n,parry=false,method='saber'){
 if(e.dead||e.type==='keeper')return;
 if(onChoir())return hitBeast(e,n,method);
 // Allow a single return per victim during the volley. Later shards scatter.
 if(e.drill)return;
 if(method==='saber'&&fencer(e)&&e.openUntil>T){
   n+=5;e.openUntil=0;ring(e.x,e.y,85,cold,.24);beep('thrust')
 }
 if(method==='parry'&&e.type!=='addressee'){
   if(e.lastReturn!=null&&T-e.lastReturn<.21){
     burst(e.x,e.y,5,cold,155);
     return
   }
   e.lastReturn=T
 }
 if(e.type==='addressee'){n=addresseeHit(e,n,parry,method);if(n<=0)return}
 if(worn('pelican')&&method==='parry')pelicanReturn();
 if(e.type==='salt'){saltHit(e,n,method);return}
 if(isChoir(e)&&shellGuard(e,method))return;
 if(sector()&&!arcHit(e,n,parry,method))return;
 if(e.dead)return;
 if(e.ward>0){
   if(n<10){burst(e.x+e.face*103,e.y,6,cold,128);beep('lock');return}
   e.ward=0;e.cool=.14;e.pattern=1;tipTime=0;burst(e.x,e.y,24,gold,302)
 }
 const before=e.hp;
 e.hp-=n;
 if(e.type==='boss'&&before>e.max/2&&e.hp<=e.max/2&&e.hp>0){
   // Across the halfway mark a resonant shell converts the attack into a second voice.
   e.ward=3.25;shots=[];e.vx=e.vy=0;setPhase(e,'rest',3.45);
   hero.power=100;hero.hp=Math.min(hero.max,hero.hp+1);beep('roar');
   hint('Ring the Bell to break its shell!',3.5);
   burst(e.x,e.y,34,cold,330);ring(e.x,e.y,275,cream);
 }e.stun=.145;e.hitAt=T;
 if(e.type==='kite'){e.flash=.105;foldKite(e)}
 if(!sector()&&e.type!=='boss'&&e.phase!=='rush')e.x=clamp(e.x+hero.face*14,53,903);
 float(e.x+rnd(-26,26),e.y-36,String(n),parry?cold:gold);
 beep('hit');burst(e.x,e.y,10,parry?cold:gold,218);freeze=Math.max(freeze,.035);shake=Math.max(shake,method==='shot'?1.7:3);
 if(e.hp<=0){
  if(flags.rights&&method==='saber'){coins+=6;float(e.x,e.y-82,'+6 G',gold)}
  recordWeaponKill(method);e.dead=true;e.age=0;e.phase='dead';caught++;
  if(e.type==='pike')flags.pikes=(flags.pikes||0)+1;
  burst(e.x,e.y,38,gold,268);addLoot(e);if(postRoom())postalKill(e);else if(sector())arcKill(e);ring(e.x,e.y,100,cold);
  if(e.type==='boss'){
   flags.won=true;shots=[];beep('win');shake=13;freeze=.14;clearTime=T;banner('The gate is yours',3.3);hint('Claim the seal at the heart of the chamber.',6);
   for(let v of list)if(!v.dead)v.dead=true;infoUpdate()
  }
  if(place==='well'){flags.flower=true;hero.hp=hero.max;beep('heal')}
 } 
}
function bladeContactPhase(p){
 if(p.combo===1&&p.bladePass?.swing===p.swing)return .32;
 if(p.finish)return inFulling() ? .422 : .405;
 return p.combo===1 ? .22 : p.combo===2 ? .18 : .216
}
function strike(p){
 const prog=1-p.attack/p.attackTime;
 if(inFulling()){keeperCut(list[0],p,prog);return}
 // The detector can catch a counter on frame one. Wait for the steel
 // to arrive before freezing a body hit. Shots retain their own window.
 // A rising finish has already left the floor by the first hit test.
 // Its point still has to swing around from behind the shoulders.
 const airWindow=airCutWindow(p);
 const bodyAt=airWindow?airWindow[0]:(p.ground||p.finish)&&!p.wet ? bladeContactPhase(p) : .15;
 if(prog<bodyAt){
   // A precise press at contact must work on its first fixed step.
   for(const e of list)if(!e.dead&&fencer(e)&&e.last!==p.swing&&canMeet(e,p)){
     e.last=p.swing;answerSteel(e,p);break
   }
   if(prog<.15)return
 }
 if(prog>(airWindow?airWindow[1]:.76))return;
 let ox=p.x,oy=p.y-p.h*.53,r=p.finish?212:p.combo===3?179:156;
 const within=(e,dx,dy)=>{
  let x=(e.x-ox)*p.face,y=e.y-oy;
  if(airWindow)return airCutWithin(p,e,dx,dy);
  if(p.wet){
    const u=(e.x-p.x)*p.face,v=e.y-p.y+p.h*.5,c=Math.cos(p.angle),s=Math.sin(p.angle);
    x=u*c+v*s;y=v*c-u*s;
    return x>-40-dx&&x<p.h*(p.finish?1.27:p.combo===3?1.12:.97)+dx&&abs(y)<p.h*.62+dy
  }
  return x>-49-dx&&x<r+dx&&abs(y)<101+dy
 };
 if(prog>=bodyAt)for(let e of list)if(!e.dead&&e.last!==p.swing&&within(e,e.w*.36,e.type==='addressee'?96:e.type==='boss'||e.type==='regent'||e.type==='warden'?57:24)){
    e.last=p.swing;if(meetCut(e,p))continue;
    const hp=e.hp;
    const falling=airWindow&&p.flightCut.kind==='fall'?Math.min(2,Math.floor(p.flightCut.fall/595)):0;
    damageFoe(e,falling+(p.combo===3?4:2)+(worn('saber')?1:0)+(flags.harp&&p.combo===3?2:0)+(p.finish?2:0));
    if(e.hp<hp){connectCut(p,e);if(airWindow)liftOnContact(p,e);else riseWithWing(p,e)}
    if(p.wet)waterKnock(p,p.finish||p.combo===3?1.25:1);
    p.power=Math.min(100,p.power+(p.combo===3?13:9));p.cool*=.72
 }
 if(p.wet&&prog>=bodyAt)strikeStone(p);
 for(let b of shots)if(!b.friend&&!(b.delay>0)&&!b.dead&&canTurn(b)&&within(b,5,3)&&(!sector()||postRoom()||p.intent&&prog<.6&&((b.x-p.x)*p.face>=-6||abs(b.vx)<60))){
    b.friend=true;b.life=1.6;
    let nearest=list.filter(e=>!e.dead).sort((a,z)=>dist(a.x-b.x,a.y-b.y)-dist(z.x-b.x,z.y-b.y))[0];
    let a=nearest?Math.atan2(nearest.y-b.y,nearest.x-b.x):Math.atan2(-b.vy,-b.vx);
    b.vx=620*Math.cos(a);b.vy=620*Math.sin(a);p.power=Math.min(100,p.power+9);beep('parry');p.inv=Math.max(.11,p.inv);ring(b.x,b.y,61,gold);burst(b.x,b.y,12,gold,155)
 }
}
function doToll(){
 const p=hero;
 if(!flags.bell){hint(sector()?'Claim a tuning fork to wake the Bell.':'The Bell suit is in the rooftop chest.',2.2);return}
 if(pulse||p.toll||p.hurt)return;
 if(p.power<99.99){hint('Bell recharging. Strike an enemy to fill the gauge.',2);return}
 p.power=0;p.toll=.63;p.dash=p.attack=p.fire=0;p.inv=1.4;beep('charge');
 pulse={x:p.x,y:p.y-82,t:0,pop:false,gate:place==='sluice'&&!flags.gate&&guardDown()&&dist(p.x-480,p.y-65-313)<270};
}
function updatePulse(dt){
 if(!pulse)return;
 const b=pulse;b.t+=dt;
 if(!b.pop&&b.t>.255){
   b.pop=true;shake=12;beep('bell');burst(b.x,b.y,60,cream,680);
   if(surface>0)impulse(b.x,-890);
   if(inStory()&&inFort()&&!arc.fort.charter)soundAlarm(b.x);
   if(b.gate){
    flags.gate=true;hero.hp=hero.max;coins+=25;beep('open');banner('Lock secured   +25 G',3);infoUpdate();
    hint('Pass through the arch on the right.',5);SFX.wet?.(false)
   }
 }
 if(b.pop){
   let r=(b.t-.255)*1310;
   for(let e of list)if(!e.dead&&!e.tolled&&(!sector()||abs(e.x-b.x)<815)&&dist(e.x-b.x,e.y-b.y)<r+32){
    e.tolled=true;damageFoe(e,e.type==='boss'||e.type==='regent'||e.type==='addressee'?10:15,true,'bell')
   }
   for(let shot of shots)if(!shot.friend&&dist(shot.x-b.x,shot.y-b.y)<r+50)shot.dead=true;
 }
 if(b.t>1.2){pulse=null;for(let e of list)e.tolled=false}
}
// Flight and light use this same classification. Earlier saves contain
// unmarked darts. They keep their original ability to be turned.
function boltKind(e){
 switch(e?.type){
  case 'moth':return 'crescent';
  case 'regent':return 'shard';
  case 'salt':return e.captain?'crescent':'harpoon';
  case 'ray':case 'boss':return 'roe';
  case 'addressee':return 'letter';
  default:return 'dart'
 }
}
function canTurn(b){
 return b.kind!=='spine'&&(b.kind!=='crescent'||!!flags.passage)
}
function bolt(e,x,y,a,speed,kind=boltKind(e)){
 shots.push({kind,x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:5,friend:false,dead:false});
 beep('bolt')
}
function setPhase(e,k,seconds){e.phase=k;e.age=0;e.span=seconds;e.cool=seconds}
function updateFoe(e,dt){
 if(e.type==='keeper'){keeperTick(e,dt);return}
 e.clock+=dt;e.age+=dt;e.stun-=dt;e.cool-=dt;
 if(e.dead)return;
 if(isChoir(e))return choirStep(e,dt);
 if(e.type==='kite')return kiteStep(e,dt);
 if(e.lift>0&&e.type==='moth')return carryWing(e,dt);
 if(e.drill)return schoolStep(e,dt);
 if(e.type==='salt')return saltAI(e,dt);
 if(e.type==='addressee')return addresseeAI(e,dt);
 if(place==='shaft')return postEnemy(e,dt);
 if(sector())return arcAI(e,dt);
 let boss=e.type==='boss',ray=e.type==='ray',rage=boss&&e.hp<e.max*.51,p=hero;
 const dx=p.x-e.x,dy=p.y-72-e.y,d=dist(dx,dy),f=dx<0?-1:1;
 let speed=boss?174:ray?111:135;
 if(e.ward>0){
   e.ward-=dt;e.x=lerp(e.x,480,dt*1.8);e.y=lerp(e.y,282,dt*1.8);
   if(e.ward<=0){for(let i=0;i<10;i++)bolt(e,e.x,e.y,i*.2*Math.PI+T,205)}
   return
 }
 if(e.phase==='idle'){
  if(abs(dx)>20)e.face=f;
  let target=ray?267:boss?198:106;
  e.vx=lerp(e.vx,clamp((abs(dx)-target)*1.12,-speed,speed)*f,.035);
  e.vy=lerp(e.vy,clamp(dy*.97+Math.sin(e.clock*3+e.id)*59,-speed,speed),.045);
  e.angle=clamp(e.vy*.0014,-.18,.18);
  if(e.cool<=0){
    e.pattern++;e.aim=Math.atan2(dy,dx);e.volley=ray||(boss&&e.pattern%2===0);e.vx*=.15;e.vy*=.15;
    setPhase(e,'wind',boss?(rage?.53:.79):ray?.81:.58);beep('enemy');
  }
 }else if(e.phase==='wind'){
   e.vx*=.93;e.vy*=.93;
   if(e.cool>.26){e.aim=Math.atan2(dy,dx);e.face=f}
   if(e.cool<=0){
    const a=e.aim;
    if(e.volley){
      let count=ray?1:rage?7:5;
      for(let i=0;i<count;i++)bolt(e,e.x+e.face*e.w*(ray?.25:.39),e.y,a+(i-(count-1)*.5)*.315,ray?245:rage?347:300);
      setPhase(e,'rest',boss?.87:1)
    }else{
      let s=boss?(rage?823:663):515;
      e.vx=Math.cos(a)*s;e.vy=Math.sin(a)*s;
      e.angle=clamp(Math.atan2(e.vy,abs(e.vx)),-.79,.79);setPhase(e,'rush',boss?.69:.47);
      if(boss)beep('roar')
    }
   }
 }else if(e.phase==='rush'){
   let bound=boss?115:56;
   if(Math.random()<dt*45)fx(e.x,e.y,-e.vx*.1,-50,.67,'bubble',cold,rnd(1,5));
   if(e.cool<=0||(e.x<=bound&&e.vx<0)||(e.x>=960-bound&&e.vx>0)||(e.y<95&&e.vy<0)||(e.y>464&&e.vy>0)){
    e.vx*=-.09;e.vy*=-.07;e.angle=0;setPhase(e,'rest',boss?rage?.71:1.04:.57);
    if(boss){shake=4;ring(e.x,e.y,96,cold);if(rage){for(let j=-1;j<=1;j++)bolt(e,e.x,e.y,Math.atan2(dy,dx)+j*.55,195)}}
   }
 }else{
   e.vx*=.96;e.vy*=.96;
   if(e.cool<=0)setPhase(e,'idle',boss?.59:.82)
 }
 e.x=clamp(e.x+e.vx*dt,boss?143:57,boss?817:903);
 e.y=clamp(e.y+e.vy*dt,place==='well'?112:92,place==='deep'?601:place==='well'?488:468);
 if(e.phase==='rush'&&abs(dx)<(boss?119:60)&&abs(dy)<(boss?88:54))damagePlayer(e.x,1,e)
}
function combat(dt){
 let p=hero;
 const old=p.power;p.power=Math.min(100,p.power+(which==='celia'?5:4.45)*dt);
 if(old<100&&p.power===100&&flags.bell){beep('pickup');note('Bell ready',1)}
 updatePulse(dt);
 if(onChoir())tickBeasts(dt);else for(let e of list)updateFoe(e,dt);
 for(let b of shots){
  if(b.dead)continue;
  if(b.delay>0){b.delay=Math.max(0,b.delay-dt);continue}
  const prevX=b.x,prevY=b.y;
  moveRound(b,dt);
  if(caughtByDeck(b.mine?b.px:prevX,b.mine?b.py:prevY,b.x,b.y)){
    b.dead=true;burst(b.x,b.y,5,cream,70);continue
  }
  b.life-=dt;
  if(b.friend){
   if(b.mine){bulletTick(b);continue}
   for(let e of list)if(!b.dead&&!e.dead&&!b.hit?.includes(e)&&dist(e.x-b.x,e.y-b.y)<e.w*.43){
     // Second Point is a melee technique. A reflected volley is a chance
     // to close on a staggered foe.
     damageFoe(e,b.counter?6:(b.kind==='crescent'?3:2)+(flags.harp?1:0),true,'parry');
     b.dead=true
   }
  }else if(!b.dead&&dist(p.x-b.x,(p.y-(p.sneak?42:76)-b.y)*.69)<32&&!p.inv){
   b.dead=true;damagePlayer(b.x,1,b)
  }
 }
 shots=shots.filter(b=>!b.dead&&b.life>0&&b.x>-10&&b.x<span()+10&&b.y>(inWood()?-2590:0)&&b.y<(onChoir()?5760:onDock()?2300:place==='shaft'?2780:680));
 if(sector())arcTick(dt);
 if(place==='sluice'&&!flags.gate&&!list.some(e=>!e.dead)){
   clearing+=dt;
   if(!flags.wave&&clearing>.72){
     clearing=0;flags.wave=true;banner('The second watch');enemy('pike',155,160,1.25);enemy('ray',787,212,2.5);enemy('pike',713,438,2.3)
   }else if(flags.wave&&!chargeGate){
     chargeGate=true;hero.power=100;hint('Move to the red jewel. Ring the Bell.',8);infoUpdate();
   }else if(chargeGate&&!pulse&&hero.power<100){hero.power=Math.min(100,hero.power+dt*58)}
 }
 for(let a of loot){
   a.age+=dt;let dx=p.x-a.x,dy=p.y-73-a.y,d=dist(dx,dy);
   if(a.age>.31){a.vx=dx*4.35;a.vy=dy*4.35}
   a.x+=a.vx*dt;a.y+=a.vy*dt;
   if(a.age>.36&&d<32){a.taken=true;beep('coin');coins+=a.value;if(a.value>1)float(a.x,a.y,'+'+(a.value+2)+' G',gold)}
 }
 loot=loot.filter(a=>!a.taken)
}
