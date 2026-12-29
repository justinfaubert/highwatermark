// Guards know a location, not a player reference. Witnesses lose the trail
// behind a deck and meet again at the last place they heard or saw someone.
function saltRange(e){return e.darkUntil>T?91:e.captain?412:e.phase==='search'||e.phase==='hunt'||e.wary?370:325}
function canSee(e,x,feet,low=false,body=false){
 const reach=saltRange(e),dx=(x-e.x)*e.face,dy=feet-e.floor;
 if(dx< -9||dx>reach)return false;
 if(dy>80||dy< -92)return false;
 // Walking right up to a crate exposes someone hiding behind it.
 if(low&&inCover(x,feet)&&dx>(e.wary||e.phase==='hunt'?69:42))return false;
 if(body&&inCover(x,feet))return false;
 return true
}
// During a fight, high sentries can shoot through a gap between decks.
// Check the line against every deck. A solid pan shelters a player below it.
function saltVolley(e){return e.captain?[e.aim-.18,e.aim,e.aim+.18]:[e.aim]}
function watchAngle(e,p){
 if(e.darkUntil>T||e.floor>=rooms[place].floor||p.y<e.floor+97||p.sneak&&inCover(p.x,p.y))return false;
 const dx=p.x-e.x,dy=p.y-(p.sneak?41:72)-e.y;
 if(dx*e.face<0||abs(dx)>625)return false;
 for(const [l,r,y] of rooms[place].platforms){
   const fraction=(y-e.y)/dy;
   if(fraction>0&&fraction<1&&e.x+dx*fraction>=l&&e.x+dx*fraction<=r)return false
 }
 return true
}
function investigate(e,x,kind){
 e.aimX=clamp(x,e.l,e.r);e.kind=kind;e.linger=0;e.rethink=0;
 if(kind==='motion'||kind==='body'||kind==='shot'||kind==='struggle'||kind==='shout')e.wary=true;
 // Search long enough to reach the evidence, even out on the breakwater.
 e.react=kind==='coin'?.18:kind==='step'?.14:.07;
 setPhase(e,'search',abs(e.aimX-e.x)/108+2.4)
}
function soundAt(x,y,r,kind,source=null){
 const f=arc.fort;
 if(f.charter)return;
 if(f.surf&&kind!=='coin')r*=kind==='shot'?.52:.09;
 f.noise={x,y,r,kind,at:T};
 for(const e of list){
   if(e===source||e.dead||e.bound||!['search','patrol','return'].includes(e.phase))continue;
   const across=abs(y-e.floor)>95;
   if(dist(x-e.x,(y-e.floor)*1.55)>r*(across?.59:1))continue;
   if(kind==='coin'&&across)continue;
   if(e.phase==='search'&&e.kind==='body'&&!['shot','shout'].includes(kind))continue;
   if(e.phase==='search'&&e.kind==='motion'&&kind==='coin')continue;
   // A second coin in quick succession makes the watch look for a thrower.
   if(kind==='coin'){
     if(e.baitUntil>T){e.wary=true;investigate(e,x,'trick');continue}
     e.baitUntil=T+8
   }
   if(e.phase==='search'&&e.kind===kind&&abs(e.aimX-x)<48)continue;
   if(e.suspicion>.51&&kind!=='shot')continue;
   investigate(e,x,kind)
 }
}
function raised(e){
 if(!e.seen){arc.fort.spotted++;e.seen=true}
 e.aimX=clamp(hero.x,e.l,e.r);e.suspicion=1;e.linger=0;e.wary=true;
 e.face=Math.sign(hero.x-e.x)||e.face;
 soundAt(e.x,e.floor,490,'shout',e);
 if(!yard().cut&&!yard().alarm&&!e.called){
   setPhase(e,'call',e.captain?.78:1.04);beep('notice')
 }else setPhase(e,'hunt',2.75)
}
function soundAlarm(x){
 if(yard().alarm||yard().cut||arc.fort.charter)return;
 yard().alarm=true;
 postSalt(5);beep('alarm');banner('Reserve called',1.6);
 for(const guard of list)if(!guard.dead&&!guard.bound&&guard.phase!=='climb'){
   guard.called=true;guard.aimX=clamp(x,guard.l,guard.r);
   setPhase(guard,'hunt',3.3)
 }
}
function saltHit(e,n,method){
 if(e.bound)return;
 // A second distant muzzle flash during a call cannot keep a watch stunned.
 const front=(hero.x-e.x)*e.face>0;
 if(front&&method==='blast'&&e.phase==='wind'&&e.volley){
   ring(e.x+e.face*44,e.y,47,gold,.19);beep('ricochet');
   e.hp-=Math.min(n,3);
   if(e.hp<=0){recordWeaponKill(method);standDown(e,false)}
   return
 }
 const heavy=method==='blast'||method==='parry'||method==='bell';
 const committed=e.phase==='wind'||e.phase==='strike';
 const facing=(hero.x-e.x)*e.face>0;
 // A raised weapon catches a frontal light blow. A back hit does full damage.
 const guard=committed&&facing&&!heavy;
 if(guard&&method!=='saber'){n=Math.max(1,n-2);beep('lock');ring(e.x+e.face*51,e.y,27,gold,.18)}
 const interrupted=interruptPursuit(e,heavy,e.hp<=n);
 e.hp-=n;
 beep('hit');freeze=Math.max(freeze,.037);shake=Math.max(shake,3);
 burst(e.x,e.y,12,guard?gold:cream,164);float(e.x,e.y-45,String(n),guard?dim:gold);
 if(e.hp<=0){recordWeaponKill(method);standDown(e,false);return}
 if(interrupted)return;
 if(!e.seen||['patrol','search','return','free'].includes(e.phase))raised(e);
 if(e.phase==='call'){
   if(!heavy)return;
   // One interrupted signal per sentry. Another witness can still sound it.
   e.called=true;float(e.x,e.y-88,'Cut off',cold)
 }
 if(heavy){
   e.stun=.22;e.recoil=Math.sign(e.x-hero.x)*213;
   if(method==='blast'&&abs(hero.x-e.x)>230&&abs(hero.y-e.floor)<94){
     returnFire(e,.57)
   }else setPhase(e,'recover',.49)
 }else if(!committed&&e.phase!=='recover'){
   // Glancing hits never postpone an attack or extend recovery.
   e.stun=Math.max(e.stun,.063);e.recoil=Math.sign(e.x-hero.x)*55
 }
}
function standDown(e,quiet){
 e.dead=true;e.bound=false;e.hp=0;e.phase='down';e.age=0;e.walk=0;
 yard().out[e.id]={x:e.x,face:e.face,floor:e.floor,quiet};
 if(quiet)arc.fort.quiet++;
 if(!countLeft()){
   shots=[];hero.hp=Math.min(hero.max,hero.hp+1);
   beep('open');banner(garrison()?'Yard secured':'Claim the charter',1.6);hint(fortTask(),6)
 }
}
function saltWalk(e,x,speed,dt,stop=2){
 const delta=x-e.x;
 if(abs(delta)<=stop)return true;
 e.face=Math.sign(delta);e.walk=speed;
 const dx=e.face*Math.min(speed*dt,abs(delta));
 e.x=clamp(e.x+dx,e.l,e.r);
 e.pace=(e.pace+abs(dx)/102)%1;
 return false
}
// The rescue is local to a deck. Losing the body or the rescuer interrupts
// the action. Never add another list entry, even if two guards arrive together.
function availablePrisoner(e){
 const b=list[e.partner];
 return b?.dead&&yard().out[b.id]?.quiet&&abs(b.x-e.x)<84&&b.floor===e.floor&&!inCover(b.x,b.floor)?b:null
}
function untie(e,b){
 delete yard().out[b.id];arc.fort.quiet--;
 for(const g of list)delete g.seenBodies[b.id];
 Object.assign(b,{dead:false,bound:false,hp:Math.ceil(b.max*.6),stun:0,walk:0,recoil:0,
   suspicion:.18,face:-e.face,wary:true,called:true});
 investigate(b,b.x,'motion');
 float(b.x,b.y-80,'Freed',gold);beep('notice');
 if(!yard().cut&&!yard().alarm)setPhase(e,'call',1.18);
 else investigate(e,e.x,'motion')
}
function saltAI(e,dt){
 const p=hero,dx=p.x-e.x,dy=p.y-e.floor;
 if(e.broken>0)e.broken-=dt;
 if(!e.relief)e.walk=0;
 if(e.bound)return;
 // Down sheathes the attack on a low-fork dash for quiet crossings.
 if(!held('down'))dashCut(e,abs(dx),p.y-76-e.y);
 if(e.dead)return;
 if(saltPursuit(e,dt))return;
 if(e.recoil){e.x=clamp(e.x+e.recoil*dt,e.l,e.r);e.recoil*=.895}
 if(e.stun>0)return;
 if(e.react>0&&e.phase==='search'){e.react-=dt;return}
 const sees=canSee(e,p.x,p.y,p.sneak&&!p.bind);
 const crossfire=(e.seen||yard().alarm)&&watchAngle(e,p);
 // A struggling pair are visible even if only the captive is in view.
 const witness=p.bind&&canSee(e,list[p.bind.id].x,list[p.bind.id].floor);
 if(witness&&['patrol','search','return','free'].includes(e.phase)){raised(e);return}
 if(sees)e.aimX=clamp(p.x,e.l,e.r);
 if(e.phase==='free'){
   const b=availablePrisoner(e);
   if(sees)raised(e);
   else if(!b)investigate(e,e.x,'motion');
   else if(e.cool<=0)untie(e,b);
   return
 }
 if(['search','patrol','return'].includes(e.phase)){
   if(sees){
     const last=e.suspicion;
     e.suspicion+=dt*(p.bind?4:p.sneak?1.46:2.7)*(e.captain?1.29:e.wary?1.18:1)*(abs(dx)<100?1.62:1);
     if(last<.15&&e.suspicion>=.15)beep('notice');
     if(e.suspicion>=1){raised(e);return}
   }else e.suspicion=Math.max(0,e.suspicion-dt*.73);
   if(sees&&e.suspicion>.12)return;
   if(!sees&&e.suspicion>.1&&(e.phase!=='search'||!['motion','body'].includes(e.kind)))investigate(e,e.aimX,'motion');
   for(const b of list){
     if(!b.dead||b.home||e.seenBodies[b.id]||!canSee(e,b.x,b.floor,true,true))continue;
     e.seenBodies[b.id]=true;e.partner=b.id;investigate(e,b.x,'body');break
   }
 }
 switch(e.phase){
  case 'patrol':
   if(e.relief)break;
   if(e.linger>0){
     e.linger-=dt;if(e.linger<=0)e.face*=-1;
   }else if(saltWalk(e,e.face>0?e.b:e.a,e.captain?82:57,dt))e.linger=e.captain?.78:1.16;
   break;
  case 'return':
   if(saltWalk(e,clamp(e.x,e.a,e.b),76,dt)){
     if(e.checking){e.checking=false;reserveBeat(e,e.beat??e.id)}
     e.face=e.x>(e.a+e.b)/2?-1:1;setPhase(e,'patrol',0)
   }
   break;
  case 'search':
   if(saltWalk(e,e.aimX,108,dt,13)){
     if(e.kind==='body'&&availablePrisoner(e)){
       setPhase(e,'free',1.65);beep('lock');break
     }
     if(!e.linger)e.linger=e.age+(e.kind==='trick'?.12:e.kind==='body'?.56:e.kind==='coin'?1.24:.79);
     if(e.age>e.linger&&!e.rethink){
       e.face*=-1;e.rethink=1;
       if(e.kind==='body'&&!yard().cut&&!yard().alarm){
         setPhase(e,'call',1.36);beep('notice');break
       }
     }
     if(e.rethink&&e.age>e.linger+.87)e.cool=0
   }
   if(e.cool<=0)setPhase(e,'return',0);
   break;
  case 'call':
   if(yard().cut){setPhase(e,'hunt',2.3);break}
   if(e.cool<=0)soundAlarm(e.aimX);
   break;
  case 'hunt':{
   const near=abs(dx)<189&&abs(dy)<81;
   if(sees||crossfire||near&&abs(dx)<91){
     e.cool=2.8;e.face=Math.sign(dx)||e.face;
     if(crossfire||near||abs(dx)>241||p.x<e.l||p.x>e.r){
       e.volley=!near;e.aim=Math.atan2(p.y-(p.sneak?41:72)-e.y,dx);
       if(near)bladeWarning(e,e.captain?.43:.54);
       else{setPhase(e,'wind',crossfire?.62:e.captain?.45:.53);beep('enemy')}
       break
     }
   }
   if(saltWalk(e,e.aimX,e.captain?244:201,dt,16)&&e.age>.4){
     if(!sees&&e.age>.7){e.face*=-1;e.age=0}
   }
   if(e.cool<=0){e.suspicion=.23;investigate(e,e.aimX,'motion')}
   break
  }
  case 'wind':
   // Commit the last quarter second to a direction so a well-timed dodge wins.
   if(e.cool>.24&&(sees||crossfire)&&e.volley)e.aim=Math.atan2(p.y-(p.sneak?41:72)-e.y,dx);
   if(e.cool<=0){
     if(e.volley){
       for(const a of saltVolley(e)){
         bolt(e,e.x+42*Math.cos(a),e.y+42*Math.sin(a),a,e.captain?443:386,a===e.aim?boltKind(e):'harpoon')
       }
     }else beep('thrust');
     e.struck=false;setPhase(e,'strike',.24)
   }
   break;
  case 'strike':
   if(!e.volley){
     if(canMeet(e,p)){answerSteel(e,p);return}
     e.x=clamp(e.x+dt*e.face*306,e.l,e.r);
     if(!e.struck&&abs(dy)<75&&dx*e.face>-15&&dx*e.face<168){damagePlayer(e.x,e.captain?2:1,e);e.struck=true}
   }
   if(e.cool<=0)setPhase(e,'recover',e.captain?.4:.58);
   break;
  case 'recover':
   if(e.cool<=0)setPhase(e,'hunt',2.6);
   break
 }
}
