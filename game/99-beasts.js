// Each animal holds a place in the ordinary enemy array. A shot crossing
// the tide, a blade and a saved pulse all refer to the very same swimmer.
const beastSize={
 psalter:[130,1],lamp:[202,7],shroud:[124,6],bonewright:[203,10],
 weaver:[270,9],choirmaster:[368,32],pike:[146,5],ray:[192,7]
};
const beastPhases={
 psalter:[],lamp:['wind','rush','dark'],shroud:['turn','seek','rush'],bonewright:['wind','rush'],
 weaver:['flee'],choirmaster:['inhale','exhale'],pike:['wind','rush'],ray:[]
};
function choirBestiary(){
 hero.living=null;
 list=choirBrood.map(({x,y,id:key,kind:type},id)=>{
   const [w,max]=beastSize[type],dead=!!choirSlain(key);
   if(type==='ray'&&y<1600)y=surface+82;
   return {id,key,type,w,max,hp:dead?0:max,dead,x,y,vx:0,vy:0,face:type==='ray'||type==='weaver'?1:-1,
     phase:dead?'dead':'idle',age:dead?4:0,span:1,cool:0,clock:0,stun:0,aim:0,angle:0,recoil:0,
     callAt:0,tx:x,ty:y,openUntil:0,beat:0}
 })
}
function validBeast(e){
 if(!Number.isInteger(e?.id))return false;
 const spot=choirBrood[e.id];
 if(!spot||spot.id!==e.key||spot.kind!==e.type)return false;
 const [w,max]=beastSize[e.type];
 return e.w===w&&e.max===max&&Number.isInteger(e.hp)&&e.hp>=0&&e.hp<=max&&
   e.dead===(e.hp===0)&&e.dead===(e.phase==='dead')&&abs(e.face)===1&&
   ['x','y','vx','vy','age','clock','span','stun','cool','aim','angle','recoil','tx','ty',
     'openUntil','beat','callAt'].every(k=>Number.isFinite(e[k]))&&e.age>=0&&e.span>0&&
   ['echoAt','hitAt','ventAt','plungeAt','replyAt','tollAt'].every(k=>e[k]==null||Number.isFinite(e[k]))&&
   e.x>=0&&e.x<=rooms.lowChoir.wide&&e.y>=0&&e.y<=rooms.lowChoir.height&&
   (['idle','rest','dead'].includes(e.phase)||beastPhases[e.type].includes(e.phase))
}
function validBrood(p,enemies){
 if(enemies.length!==choirBrood.length||enemies.some((e,i)=>e.id!==i))return false;
 if(p.waterEdge!=null&&![-1,0,1,3].includes(p.waterEdge)||
    ['waterSwing','boomedAt','freeAt','answeredAt'].some(k=>p[k]!=null&&!Number.isFinite(p[k])))return false;
 const q=p.living;
 if(q==null)return true;
 const e=enemies[q.id];
 return Number.isInteger(q.id)&&!!e&&!e.dead&&p.wet&&Number.isFinite(q.at)&&q.at>=0&&
   (e.type==='ray'&&q.offset===0||e.type==='psalter'&&Number.isFinite(q.offset)&&q.offset>=46&&q.offset<=120)
}

function beastCall(e,key,level=1){
 const dx=e.x-hero.x,d=dist(dx,e.y-hero.y+hero.h*.5);
 const deep=e.type==='choirmaster'&&choirBand(hero.y-hero.h*.5)===2;
 const vol=level*clamp((1120-d)/790,deep?.16:0,1);
 if(vol>.014)SFX.hydro?.(key,clamp(dx/618,-1,1),vol)
}
function psalterChime(e,level=1){
 e.tollAt=T;beastCall(e,'bell',level);
 ring(e.x,e.y,134,cold,.69)
}
// A Shroud goes to the sound, not to the diver. A hard kick then a quiet
// turn leaves it closing its sleeves round a patch of empty water.
function choirNoise(x,y,strength){soundBeasts(x,y,Math.min(.9,strength))}
function soundBeasts(x,y,power){
 const ping=power>=1;
 if(!ping&&choirShrimp(x,y))return;
 const radius=ping?(choirGlass()?1510:960):power*1150;
 for(const e of list){
   if(e.dead||abs(x-e.x)>radius||dist(x-e.x,y-e.y)>radius)continue;
   if(ping)e.echoAt=T;
   if(e.type==='lamp'&&ping){
     setPhase(e,'dark',4.2);e.vx*=.12;e.vy*=.12;
     beastCall(e,'lure',.28);ring(e.x,e.y,76,cold,.28);
     if(dist(x-e.x,y-e.y)<539)recordNote('choirLamp')
   }
   if(e.type==='shroud'&&e.phase!=='rush'&&e.phase!=='rest'){
     e.tx=x;e.ty=y;
     if(e.phase!=='turn'){
       setPhase(e,'turn',.42);beastCall(e,'shroud',.86)
     }
   }
   if(e.type==='bonewright'&&e.phase==='idle'&&e.cool<=0)cockClaw(e,x,y)
 }
}
function cockClaw(e,x,y){
 e.aim=Math.atan2(y-e.y,x-e.x);e.face=x<e.x?-1:1;
 setPhase(e,'wind',.86);beastCall(e,'claw')
}

// A phase change, a stroke or a death alters the field immediately.
// Cache only the references to swimmers. Nothing visual advances a timer.
const beastWaters=new WeakMap();
function choirWake(x,y){
 let wakes=beastWaters.get(list);
 if(!wakes){
   wakes=list.filter(e=>e.type==='ray'||e.type==='weaver'||e.type==='choirmaster');
   beastWaters.set(list,wakes)
 }
 let u=0,v=0;
 for(const e of wakes){
   const dx=x-e.x,dy=y-e.y;
   if(e.dead||abs(dx)>830||abs(dy)>585)continue;
   if(e.type==='choirmaster'){
     const r=Math.max(115,dist(dx,dy)),a=clamp((835-r)/288,0,1);
     if(e.phase==='inhale'){
       const pull=228*a*settle01(e.age/.51);
       u-=dx/r*pull;v-=dy/r*pull
     }else if(e.phase==='exhale'){
       // Jet from the siphon. The returning stream above the pipes
       // and under the skirt carries the swimmer around to the throat.
       const jet=settle01((118-abs(dy-32))/68);
       const back=settle01((152-abs(abs(dy)-217))/82);
       const k=a*settle01(e.age/.26);
       u+=Math.sign(dx)*k*(jet*648-back*430);v+=k*back*clamp(-dy,-156,156)
     }
     continue
   }
   const behind=-dx*e.face;
   if(behind<32||behind>555||abs(dy)>130)continue;
   const speed=Math.max(0,e.vx*e.face),mass=Math.min(1,speed/183);
   const k=mass*settle01((behind-32)/92)*settle01((555-behind)/214)*settle01((130-abs(dy))/77);
   u+=k*e.face*(e.type==='ray'?262:344);v+=k*(e.vy*.6-dy*1.5)
 }
 return [u,v]
}
const beastFlow=choirWake;
function choirRay(p){
 return list.some(e=>!e.dead&&e.type==='ray'&&abs(e.x-p.x)<111&&
   e.y<surface+178&&p.y-e.y>-137&&p.y-e.y<109)
}
function nearLivingHold(p){
 return list.find(e=>{
   if(e.dead||abs(e.x-p.x)>166)return false;
   const dy=p.y-p.h*.5-e.y;
   return e.type==='ray'?abs(dy)<98:e.type==='psalter'&&abs(e.x-p.x)<116&&dy>10&&dy<207
 })
}
function choirGrip(p,hor,ver,dt){
 if(!p.wet||p.hurt||p.toll||p.dash||!grabHeld()||hit('jump')||hit('dash')||hit('attack')||hit('toll')){
   if(p.living){p.living=null;p.stroke=0;p.freeAt=T}
   return false
 }
 const e=p.living?list[p.living.id]:T-(p.freeAt??-1)>.32&&nearLivingHold(p);
 if(!e||e.dead||p.attack||p.fire){p.living=null;return false}
 const ray=e.type==='ray';
 if(!p.living){
   p.living={id:e.id,at:T,offset:ray?0:clamp(p.y-p.h*.5-e.y-20,46,120)};
   p.queue=p.dodgeQueue=p.buffer=0;
   if(ray)beep('swim');else{psalterChime(e,.57);recordNote('choirToll')}
 }
 const grip=p.living,age=T-grip.at;
 if(!ray&&age>2.39){
   p.living=null;p.freeAt=T;p.stroke=0;
   psalterChime(e);damagePlayer(e.x);return false
 }
 if(!ray)grip.offset=clamp(grip.offset+ver*dt*112,46,120);
 const side=ray?e.face:p.face;
 // Measure the reach in each painted glide at the scale of play.
 const reach=livingCelia()?(ray?99:107):76;
 const dx=-side*(ray?reach+25:reach),dy=ray?24:grip.offset+33;
 const k=1-Math.exp(-dt*23);
 const oldX=p.x,oldY=p.y;
 p.x=clamp(lerp(p.x,e.x+dx,k)+dt*e.vx,33,span()-33);p.y=lerp(p.y,e.y+dy+p.h*.5,k)+dt*e.vy;
 p.vx=e.vx;p.vy=e.vy;p.angle=ray?-.24:-.28;p.face=side;p.stroke=.16;
 p.finX=side;p.finY=0;p.finPhase=((p.finPhase||0)+dt*.41)%1;
 choirBlocks(p,oldX,oldY);
 if(dist(e.x-p.x,e.y-p.y+p.h*.5)>240){p.living=null;p.freeAt=T;p.stroke=0}
 return true
}

Object.assign(fieldNotes,{
 choirToll:['Bell rope','It rang in the bones of my wrist. The little bells at the end start going pink just before the burn.','I gave the lowest cord a pull. I can still feel the twist of it in my palm.'],
 choirLamp:['Curtains','I tapped the glass. In the dark I could count the teeth below the sill.','I was half expecting someone to open the window and wave me in.'],
 choirClaw:['The mason','The claw stays open a moment after he stops following me. There’s just time to get out of the way.'],
 choirHush:['The empty sleeve','I kicked hard and turned. She closed her arms round the place where I’d been.','I could have put my hand through her sleeve. Nothing in it but water.'],
 choirWake:['A loose thread','I followed the gold thread in her tail. I kept up for a whole arch without kicking.'],
 choirMaster:['The Choirmaster','When the pipes went quiet, I heard my own breath.','A row of mouths. Someone had stopped the smallest one with a cork.']
});

// The cut is committed when the hand moves. Turning during recovery does
// not retroactively change the drag. The third cut is a thrust.
function waterBlade(p){
 const speed=dist(p.vx,p.vy),u=p.face*Math.cos(p.angle),v=Math.sin(p.angle);
 const line=(u*p.vx+v*p.vy)/Math.max(1,speed);
 if(speed>168&&line<.48)return -1;
 if(speed>253&&line>.81)return p.combo===3?3:1;
 return 0
}
function hitBeast(e,n,method='saber'){
 if(e.dead)return;
 if(e.type==='psalter'){
   psalterChime(e);choirNoise(e.x,e.y,.68);return
 }
 const p=hero,master=e.type==='choirmaster';
 if(master&&e.phase!=='inhale'){
   ring(e.x+e.face*117,e.y,54,cold,.22);beep('ricochet');return
 }
 if(method==='saber'){
   if(p.wet)n=Math.max(1,n+(p.waterSwing===p.swing?p.waterEdge:waterBlade(p)));
   if(p.wet&&abs(p.vy)>620)e.plungeAt=T;
   if(e.openUntil>T){n+=3;e.openUntil=0;beep('thrust')}
 }
 if(master)n=Math.min(8,n);
 e.hp=Math.max(0,e.hp-n);e.hitAt=T;e.stun=.145;
 const side=Math.sign(e.x-p.x)||p.face;
 if(!master)e.recoil=side*(method==='saber'&&p.combo===3?822:333);
 if(e.type==='weaver'){
   e.face=side;e.vx=side*672;
   setPhase(e,'flee',1.4);beastCall(e,'weaver')
 }
 if(method==='saber'&&p.wet&&!master&&p.combo===3&&e.type!=='weaver'&&e.phase!=='rush'){
   setPhase(e,'rest',.71)
 }
 const point=master?e.x-118*side:e.x;
 burst(point,e.y,10,cold,205);beep('hit');freeze=Math.max(freeze,.032);shake=Math.max(shake,2);
 float(point,e.y-55,String(n),gold);
 if(e.hp)return;
 e.dead=true;setPhase(e,'dead',master?1.95:.68);
 if(p.living?.id===e.id)p.living=null;
 recordWeaponKill(method);caught++;
 choirKill(e.key,e.type,e.x,e.y);
 if(master){
   recordNote('choirMaster');beastCall(e,'exhale');shake=9;freeze=.104
 }
 ring(e.x,e.y,master?405:114,cold,master?1.33:.44);
 burst(e.x,e.y,master?76:24,cream,master?426:230)
}
function beastTouch(e,p){
 // A stroke can turn a lunge before it hurts, even while swimming
 // straight through it. Only the first contact spends that stroke.
 if(T-(p.strokeAt??-1)<.15&&p.answeredAt!==p.strokeAt){
   p.answeredAt=p.strokeAt;e.openUntil=T+.92;
   setPhase(e,'rest',1.07);e.vx*=-.21;e.vy*=-.21;
   p.inv=Math.max(.18,p.inv);p.cool=0;p.power=Math.min(100,p.power+14);
   ring(e.x,e.y,89,cold,.24);burst(e.x,e.y,16,cold,172);beep('parry');
   freeze=Math.max(freeze,.045);return
 }
 if(!p.inv&&!p.toll){
   damagePlayer(e.x,1,e);
   if(p.hurt&&e.type==='shroud'){p.vx*=.26;p.vy*=.29;p.hurt=.39}
 }
}
// A pressure front has a finite speed. Test both the swimmer and the
// breakable masonry at its advancing rim, even after the diver has moved.
function clawAttack(e,dx,dy,d,p){
 if(e.phase==='idle'){
   if(e.cool<=0&&d<355&&p.wet&&!choirShrimp(p.x,p.y-p.h*.5))cockClaw(e,p.x,p.y-p.h*.5)
 }else if(e.phase==='wind'&&e.cool<=0){
   setPhase(e,'rush',.54);e.spent=false;beastCall(e,'snap');
   const x=e.x+73*Math.cos(e.aim),y=e.y+73*Math.sin(e.aim);
   ring(x,y,139,cream,.21);burst(x,y,23,cold,372);
   if(d<532)shake=Math.max(5,shake)
 }else if(e.phase==='rush'){
   const k=clawRange(e),a=Math.cos(e.aim),b=Math.sin(e.aim);
   const x=e.x+a*k,y=e.y+b*k;
   const stop=choirStone.find(block=>x>=block[0]&&x<=block[2]&&y>=block[1]&&y<=block[3]&&solidChoir(block));
   if(stop===choirWall)breakChoirWall(x,y,e.x,e.y);
   const along=dx*a+dy*b,off=dy*a-dx*b;
   if(!stop&&!e.spent&&p.wet&&abs(along-k)<54&&abs(off)<32+.083*k){
     e.spent=true;
     if(!p.inv&&!p.toll){
       damagePlayer(e.x,1,e);
       if(p.hurt){p.hurt=.42;p.vx=a*550;p.vy=b*550}
     }
   }
   if(stop||e.cool<=0){
     if(stop)ring(x,y,69,cream,.24);
     if(d<714)recordNote('choirClaw');
     setPhase(e,'rest',2.03)
   }
 }
}
const clawRange=e=>58+1090*e.age;
function shroudHunt(e,p,d){
 if(e.phase==='turn'){
   if(e.age>.17)e.face=Math.sign(e.tx-e.x)||e.face;
   if(e.cool<=0)setPhase(e,'seek',3.72)
 }
 if(e.phase==='seek'){
   const x=e.tx-e.x,y=e.ty-e.y,k=Math.max(1,dist(x,y));
   e.vx=lerp(e.vx,x/k*315,.066);e.vy=lerp(e.vy,y/k*315,.066);
   if(k<63||e.cool<=0){
     setPhase(e,'rush',.54);e.vx*=.31;e.vy*=.31;e.spent=false;
     beastCall(e,'shroud',.52)
   }
 }else if(e.phase==='rush'){
   if(!e.spent&&e.age>.12&&p.wet&&d<101){
     e.spent=true;beastTouch(e,p)
   }
   if(e.cool<=0){
     if(!e.spent&&d<636)recordNote('choirHush');
     setPhase(e,'rest',1.15)
   }
 }
}
function choirLunge(e,p,dx,dy,d){
 const lamp=e.type==='lamp';
 if(e.phase==='idle'){
   if(d>56)e.face=Math.sign(dx)||e.face;
   if(p.wet&&e.cool<=0&&d<(lamp?241:410)){
      setPhase(e,'wind',lamp?.59:.66);
      e.aim=Math.atan2(dy,dx);
      if(lamp)beastCall(e,'lure');else beep('enemy')
   }
 }else if(e.phase==='wind'){
   if(e.cool>.29)e.aim=Math.atan2(dy,dx);
   e.face=Math.sign(Math.cos(e.aim))||e.face;
   e.vx=-e.face*31;e.vy=0;
   if(e.cool<=0){
     const speed=lamp?904:719;
     e.vx=speed*Math.cos(e.aim);e.vy=speed*Math.sin(e.aim);
     setPhase(e,'rush',lamp?.34:.52);e.spent=false;beep('rush')
   }
 }else if(e.phase==='rush'){
   if(p.wet&&d<(lamp?102:79)&&!e.spent){e.spent=true;beastTouch(e,p)}
   if(e.cool<=0){e.vx*=-.09;e.vy*=-.09;setPhase(e,'rest',1.19)}
 }
}
function masterBreath(e,p,dx,dy){
 const fast=e.hp<=e.max*.5;
 // The mantle is soft. The shell is solid. Slide along its curved face
 // instead of drawing the swimmer through the spiral on each inhalation.
 const gap=dist(dx/163,dy/142);
 if(p.wet&&gap<1){
   const a=Math.atan2(dy/142,dx/163);
   p.x=e.x+163*Math.cos(a);p.y=e.y+142*Math.sin(a)+p.h*.5;
   const nx=Math.cos(a)/163,ny=Math.sin(a)/142;
   const into=Math.min(0,p.vx*nx+p.vy*ny)/(nx*nx+ny*ny);
   p.vx-=into*nx;p.vy-=into*ny
 }
 if(e.phase==='idle'||e.cool<=0){
   if(e.phase==='inhale'){
     setPhase(e,'exhale',fast?1.97:2.46);e.spent=false;beastCall(e,'exhale')
   }else{
     e.face=Math.sign(dx)||e.face;setPhase(e,'inhale',fast?1.93:2.41);beastCall(e,'inhale')
   }
 }
 if(e.phase==='exhale'&&e.age>.19&&e.age<1.64&&p.wet&&!e.spent&&abs(dx)<484&&abs(dy-32)<79){
   e.spent=true;
   if(!p.inv&&!p.toll){
     damagePlayer(e.x,1,e);
     if(p.hurt){p.vx=Math.sign(dx||1)*903;p.vy=-49}
   }
 }
}
function tollColony(e,d){
 const taps=arc.journey?.home?.guest?.phrase?.taps;
 if(!taps||choirBand(e.y)!==2)return false;
 if(d>920){
   e.replyAt=null;e.beat=0;return true
 }
 if(e.replyAt==null&&d<545){
   // Only one answers at a time, even in the middle of a whole bank.
   if(list.some(b=>b.type==='psalter'&&b.replyAt!=null&&abs(b.x-e.x)<1650))return true;
   e.replyAt=T+.25
 }
 if(e.replyAt!=null&&e.beat<taps.length&&T-e.replyAt>=taps[e.beat]){
   psalterChime(e,.85);e.beat++
 }
 return true
}
function tickBeasts(dt){
 const p=hero,y=p.y-p.h*.5;
 if(p.attack&&p.wet&&p.waterSwing!==p.swing){
   // On the single crossing step the flight cut still owns the hand.
   // Keep its heading for the submerged part of that same swing.
   const plunge=airborneBlade(p)&&p.flightCut.kind==='fall'&&p.vy>524;
   if(plunge)p.angle=1.29;
   p.waterSwing=p.swing;p.waterEdge=plunge?3:waterBlade(p);
   if(p.waterEdge<0){p.lag+=.087;p.attack+=.072;p.attackTime+=.072}
   choirNoise(p.x,y,.38)
 }
 if(p.flash>.08&&T-(p.boomedAt??-1)>.15){p.boomedAt=T;choirNoise(p.x,y,.9)}
 for(const e of list){
   e.age+=dt;e.clock+=dt;e.cool-=dt;e.stun=Math.max(0,e.stun-dt);
   if(e.dead)continue;
   const {x:home,y:bed}=choirBrood[e.id],type=e.type;
   const dx=p.x-e.x,dy=y-e.y,master=type==='choirmaster';
   if(!master&&abs(dx)>1760&&e.phase==='idle'){
     if(e.replyAt!=null){e.replyAt=null;e.beat=0}
     continue
   }
   const d=dist(dx,dy),t=e.clock+e.id*3.81;
   if(master)masterBreath(e,p,dx,dy);
   const ray=type==='ray',weaver=type==='weaver',bell=type==='psalter';
   const phrase=bell&&tollColony(e,d);
   if(!master&&d<927&&T>=e.callAt&&e.phase==='idle'&&!phrase){
     e.callAt=T+5.6+(e.id%7)*.43;
     if(bell)psalterChime(e,.35);
     else if(['bonewright','lamp','shroud','weaver'].includes(type))beastCall(e,type==='bonewright'?'claw':type,.33)
   }
   if(['rest','dark','flee'].includes(e.phase)&&e.cool<=0)setPhase(e,'idle',.42);
   if(ray||weaver){
     // A ray carries the diver to the next arch, releasing before the
     // turn. A frightened Weaver can leave the lane, but keeps it running.
     const range=ray?1175:828;
     if(e.phase!=='flee'){
       const end=e.face<0?e.x<=96:e.x>=span()-96;
       if(end||(e.x-home)*e.face>range){
         if(p.living?.id===e.id){p.living=null;p.freeAt=T;p.stroke=0}
         e.face*=-1
       }
       e.vx=lerp(e.vx,e.face*(ray?331:264),.024)
     }
     const level=ray&&bed<1600?surface+82:bed;
     e.vy=clamp((level+(ray?33:65)*Math.sin(t*1.65)-e.y)*3,-180,180);
     if(weaver&&-dx*e.face>75&&abs(dx)<345&&abs(dy)<61&&p.wet)recordNote('choirWake')
   }else if(e.phase!=='rush'&&e.phase!=='seek'){
     const k=e.phase==='idle'?1.35:.83;
     const [u,v]=bell?choirFlow(e.x,e.y):[0,0];
     const speed=type==='pike'?93:bell?63:master?38:14;
     e.vx=clamp((home-e.x)*k+speed*Math.sin(t*.98)+u*.67,-278,278);
     e.vy=clamp((bed-e.y)*k+speed*Math.cos(t*1.32)+v*.47,-218,218)
   }
   if(type==='bonewright')clawAttack(e,dx,dy,d,p);
   if(type==='shroud')shroudHunt(e,p,d);
   if(type==='lamp'||type==='pike')choirLunge(e,p,dx,dy,d);
   const oldX=e.x,oldY=e.y;
   e.x=clamp(e.x+dt*(e.vx+e.recoil),94,span()-94);
   e.y=clamp(e.y+dt*e.vy,surface+52,rooms.lowChoir.height-120);
   // The fins and loose cloth can brush a wall. Keep the animal's
   // body out of solid stone using the same faces as the swimmer.
   const body={x:e.x,y:e.y,h:0,wet:true,vx:e.vx,vy:e.vy};
   choirBlocks(body,oldX,oldY);
   if(body.x!==e.x||body.y!==e.y){
     if((weaver||ray)&&body.x!==e.x){
       if(p.living?.id===e.id){p.living=null;p.freeAt=T;p.stroke=0}
       e.face=body.pushDir;e.vx=e.face*48
     }
     if(type==='pike'||type==='lamp'||type==='shroud')setPhase(e,'rest',.79);
     e.x=body.x;e.y=body.y
   }
   e.recoil*=Math.exp(-dt*9);
   if(!master&&!bell&&p.wet){
     if(abs(e.recoil)>36&&choirJet(e)!=null&&T-(e.ventAt??-1)>.86){
       e.ventAt=T;e.vy=-622;hitBeast(e,5,'vent')
     }
     const riding=p.vy< -635&&choirJet(p)!=null;
     if(!e.dead&&!p.attack&&d<98&&(riding||T-(p.diveAt??-2)<.83&&p.vy>667)&&T-(e.plungeAt??-2)>.84){
       e.plungeAt=T;hitBeast(e,4,'plunge')
     }
   }
 }
}

// The clapper, shell spiral, eye and shoulder have a fixed world pivot.
// Cache at atlas resolution and resample once into the rotated frame.
// These masks also work from disk where pixel readback can be denied.
const beastPlates={
 psalter:['Veil',.48,
   [66,0,257,500,195,187],[414,0,222,500,545,187],
   [733,0,380,500,931,187],[1185,0,246,500,1311,187]],
 shroud:['Veil',.53,
   [78,515,213,509,195,691],[349,515,256,509,533,691],
   [605,515,390,509,897,691],[966,515,553,509,1292,691]],
 lamp:['Shoal',.44,
   [15,0,516,301,264,175],[612,0,521,301,850,165],[1191,0,568,301,1444,147]],
 bonewright:['Shoal',.42,
   [25,310,495,313,255,490],[610,306,512,320,845,481],[1203,306,561,320,1435,488]],
 weaver:['Shoal',.48,
   [4,630,578,202,316,756],[595,666,583,165,918,756],[1190,673,584,210,1508,756]],
 choirmaster:['Master',.68,
   [0,0,505,583,240,328],[624,0,630,619,867,328],
   [0,628,536,615,240,924],[625,628,496,626,867,954]]
};
const beastCuts=new WeakMap();
function beastPlate(type,i){
 const [file,k,...boxes]=beastPlates[type],img=art['choirBeasts'+file];
 if(!beastCuts.has(img))beastCuts.set(img,new Map());
 const map=beastCuts.get(img),box=boxes[i];
 if(map.has(box))return map.get(box);
 const [x,y,w,h,ox,oy]=box;
 const c=document.createElement('canvas'),pad=2;
 c.width=w+2*pad;c.height=h+2*pad;
 const a=c.getContext('2d');
 a.drawImage(img,x,y,w,h,pad,pad,w,h);
 if(file==='Shoal'){
   // This sheet carries a faint blue veil across the gutters.
   // Suppress it before the pale echo is cut, retaining delicate fins.
   a.globalCompositeOperation='destination-in';a.drawImage(c,0,0);
   a.drawImage(c,0,0);
   a.globalCompositeOperation='source-over';a.drawImage(c,0,0)
 }
 // Thread the gap between the outstretched fingers and the next
 // pose's trailing sleeve. The gap sits at row 790 of the source.
 if(type==='shroud'){
   const row=pad+790-y;
   if(i===2)a.clearRect(pad+960-x,row,c.width,c.height);
   if(i===3)a.clearRect(0,0,pad+1000-x,row)
 }
 const flash=document.createElement('canvas');
 flash.width=c.width;flash.height=c.height;
 const b=flash.getContext('2d');b.drawImage(c,0,0);
 b.globalCompositeOperation='source-in';b.fillStyle='#f6ffef';b.fillRect(0,0,c.width,c.height);
 const plate={c,flash,x:(x-ox-pad)*k,y:(y-oy-pad)*k,w:c.width*k,h:c.height*k};
 map.set(box,plate);return plate
}
function beastPose(e){
 const phase=e.phase,t=e.clock+e.id;
 switch(e.type){
   case 'psalter':
     if(hero.living?.id===e.id)return 0;
     return T-(e.tollAt??-1)<.31?2:[0,3,1,3,0,0][Math.floor(t*4)%6];
   case 'shroud':
     return phase==='rush'?3:phase==='seek'?2:phase==='turn'&&e.age>.13||phase==='rest'&&e.age<.94?1:0;
   case 'lamp':return phase==='rush'?2:phase==='idle'?0:1;
   case 'bonewright':return phase==='wind'?1:phase==='rush'?2:0;
   case 'weaver':return [0,1,2,1][Math.floor(t*(phase==='flee'?13:7))%4];
   case 'choirmaster':
     return e.dead?3:e.age<.22||e.cool<.2?0:phase==='inhale'?1:2
 }
}
function drawBraid(e){
 const colour=e.type==='ray'?'#a5eafa':'#95f5ce';
 const k=clamp(abs(e.vx)/229,0,1);
 g.save();g.translate(e.x,e.y);g.scale(e.face,1);
 for(let side of [-1,1]){
   for(let i=0;i<24;i++){
     const f=(i/24+(T*.72)%1)%1,x=75+331*f;
     const y=side*(12+35*f)*Math.cos(f*10-T*7)-e.vy*f*.14;
     g.globalAlpha=k*(1-f)*.64;line(-x,y,-x-7,y-side*1.6,colour,2)
   }
 }
 g.restore()
}
function paintClawWave(e){
 g.save();g.translate(e.x,e.y);g.rotate(e.aim);
 const q=e.age/e.span,k=clawRange(e),size=29+k*.086;
 if(e.age<.12){
   g.globalAlpha=1-e.age/.12;
   shine(73,0,164,'#f5ffffe3');star(73,0,85,cream)
 }
 for(let i=0;i<4;i++){
   g.globalAlpha=(1-q)*(1-i*.21);
   g.strokeStyle=i%2?cold:cream;g.lineWidth=i?3:7;
   g.beginPath();g.arc(k-size*2.2-i*12,0,size*2.2,-.47,.47);g.stroke()
 }
 g.restore()
}
function singField(e){
 const inhale=e.phase==='inhale',warn=inhale&&e.cool<.68;
 const k=settle01(e.age/.39)*settle01(e.cool/.21);
 for(let side of [-1,1]){
   g.save();g.translate(e.x,e.y+32);g.scale(side,1);
   for(let i=0;i<64;i++){
     const q=(e.age*.78+i*.618)%1,forward=inhale?1-q:q;
     const y=Math.sin(i*2.73)*(inhale?245*forward:95)*(1-.15*q);
     const x=80+509*forward,r=(inhale?-1:1)*(14+i%18);
     g.globalAlpha=k*Math.sin(q*Math.PI)*.65;
     line(x,y,x+r,inhale?y*.92:y,i%3?'#81e6cf':'#faffeb',i%4?2:4)
   }
   if(!inhale){
     for(let i=0;i<2;i++){
       const f=(e.age*1.43+i*.5)%1;
       for(let m of [-1,1]){
         g.globalAlpha=k*.48*(1-f);
         line(f*415+164,m*82,f*415+217,m*76,'#ccfff7',3);
         for(let j=0;j<14;j++){
           const x=119+((j/14+1-f)%1)*399,y=217*m-32+19*Math.sin(j*4.1+T);
           line(x,y,x-12,y-m*4,'#92cfdd',2)
         }
       }
     }
   }else if(warn){
     for(let m of [-1,1]){
       g.globalAlpha=1-e.cool/.68;
       line(100,m*79,477,m*79,'#e67e59',3);
       for(let j=0;j<7;j++)star(112+j*59,m*79,4,cream)
     }
   }
   g.restore()
 }
}
function drawBeast(e){
 const type=e.type,wind=e.phase==='wind',rush=e.phase==='rush',master=type==='choirmaster';
 if(e.dead&&e.age>=e.span)return;
 if(wind&&type!=='pike')drawWake(e.x,e.y,e.aim,type==='bonewright'?640:311,e.age/e.span);
 if((type==='ray'||type==='weaver')&&!e.dead)drawBraid(e);
 if(type==='ray'||type==='pike'){renderFoe(e);return}
 if(master&&!e.dead)singField(e);
 if(type==='bonewright'&&rush)paintClawWave(e);
 const i=beastPose(e),{x,y,w,h,c,flash}=beastPlate(type,i);
 const t=e.clock+e.id*3.81,hit=T-(e.hitAt??-1),echo=T-(e.echoAt??-3);
 g.save();
 g.translate(e.x,e.y);g.scale(e.face,1);
 if(e.dead){
   const r=e.age/e.span;
   g.globalAlpha=1-r*r;g.translate(0,r*r*163);g.rotate((master?.24:.86)*r)
 }else{
   const tilt=master?.025:type==='shroud'?.045:.082;
   const aim=type==='lamp'||type==='bonewright'?clamp(Math.atan2(Math.sin(e.aim),abs(Math.cos(e.aim))),-.59,.59):0;
   g.rotate(wind||rush?aim:tilt*Math.sin(t*(master?1.53:2.24)))
 }
 if(type==='lamp'&&!e.dead){
   const k=settle01((430-dist(e.x-hero.x,e.y-hero.y+hero.h*.5))/209);
   if(e.phase==='idle'){
     shine(95,-20,153,'#ff933c80');
     g.globalAlpha=.16+.84*k
   }else if(e.phase==='dark')g.globalAlpha=.52+.36*k;
 }
 if(!e.dead&&type==='shroud'&&e.phase==='idle')g.globalAlpha=.79;
 g.imageSmoothingEnabled=true;
 g.drawImage(c,x,y,w,h);
 if(hit<.13||echo<.51){
   g.save();g.globalAlpha*=Math.max(.69*(1-hit/.13),.23*(1-echo/.51));
   g.drawImage(flash,x,y,w,h);g.restore()
 }
 if(!e.dead){
   g.globalAlpha=1;
   if(type==='lamp'&&e.phase==='idle'){
     // Keep the lit window at full strength as the body recedes.
     // Sample the same masked pixels so the lure cannot slip on a tilt.
     g.save();g.beginPath();g.rect(73,-45,44,48);g.clip();
     g.drawImage(c,x,y,w,h);g.restore();
     shine(95,-20,43,'#ffad3ca0');star(94,-18,3,cream)
   }
   if(type==='psalter'){
     const heldBy=hero.living?.id===e.id?hero.living:null;
     const sting=heldBy?clamp((T-heldBy.at-.32)/1.88,0,1):0;
     shine(0,9,48+10*Math.cos(2*t),'#ffae3797');
     if(sting>0)for(let j=0;j<12;j++){
       if(j>sting*12)break;
       const x=7*Math.sin(11*T+j*.8),y=13+j*heldBy.offset/12;
       shine(x,y,17,'#f5253ac9');star(x,y,4,'#ff8571')
     }
   }
   if(type==='shroud'&&i>0){
     const u=i===1?22:27;
     shine(u,-53,rush?63:35,'#90ffe84f');
     if(rush)for(let k=0;k<4;k++)star(u-8+k*6,-53,3,cold)
   }
   if(type==='bonewright'&&wind){
     const q=e.age/e.span;
     shine(72,-14,15+q*52,'#ff9f358c');star(72,-14,6+q*13,cream)
   }
   if(master){
     if(i===1)shine(117,1,73,'#81e8d978');
     if(i===2)shine(172,17,95,'#92ffe6be');
     if(e.phase==='inhale'&&e.cool<.82)for(let j=-4;j<=4;j++){
       const n=abs(j);
       if(e.cool<.82-n*.12)star(52+j*17,-199+13*n,7,'#ffb087')
     }
   }
   if(e.openUntil>T)for(let j=0;j<3;j++)star((j-1)*16,-79+4*Math.sin(T*12+j),6,cold)
 }
 g.restore();
 if(!e.dead&&master&&dist(e.x-hero.x,e.y-hero.y+hero.h*.5)<592){
   // Eight little pipes, four points each. Keep them on the
   // same side of the glass as the shell, clear of its returning stream.
   const x=Math.round(clamp(e.x,leftEdge()+123,leftEdge()+frameWidth()-123));
   const y=Math.round(e.y+(e.y-scrollYpx<444?237:-239));
   const open=e.phase==='inhale';
   pix('The Choirmaster',x,y-27,2,cream);
   for(let j=0;j<8;j++){
     const a=x-92+j*23,f=clamp(e.hp-4*j,0,4);
     g.fillStyle=ink;g.fillRect(a,y-5,24,13);
     g.fillStyle='#483348';g.fillRect(a+2,y-3,20,8);
     g.fillStyle=open?'#2bba97':'#a94d45';g.fillRect(a+2,y-3,f*5,8);
     g.fillStyle=open?'#b8fcde':'#efae68';g.fillRect(a+2,y-3,f*5,3)
   }
   for(const d of [-1,1])gem(x+102*d,y,7,open?cold:gold)
 }
 if(!e.dead&&!master&&e.hp<e.max&&hit<2.56){
   const h=e.y-(type==='shroud'?108:type==='weaver'?59:91);
   for(let j=0;j<e.max;j++)gem(e.x+11*(j-(e.max-1)/2),h,5,j<e.hp?gold:'#493454')
 }
}
function drawBeasts(cam){
 for(const e of list){
   const ext=e.type==='choirmaster'||e.type==='bonewright'?710:384;
   if(e.x>=cam-ext&&e.x<=cam+frameWidth()+ext&&e.y>=scrollYpx-ext&&e.y<=scrollYpx+H+ext)drawBeast(e)
 }
}
