// The Addressee. A red wax seal blunts ordinary hits. Returning a letter
// opens the mouth for a short counterattack, even in the second movement.
function addresseeHit(e,n,parry,method){
 if(method==='parry'){
  arc.returns=(arc.returns||0)+1;
  // A whole fan can be cut in one stroke. Credit all the letters, but
  // break the seal just once per volley.
  if(e.clock-(e.returnedAt??-1)<.54)return 1;
  e.returnedAt=e.clock;e.openUntil=e.clock+1.95;
  ring(e.x,e.y+18,166,cold,.33);burst(e.x,e.y+18,23,cold,304);
  float(e.x,e.y-94,'Seal broken',cold);beep('open');
  return n+5
 }
 let exposed=e.clock<e.openUntil;
 if(method==='bell')return exposed?17:11;
 if(exposed)return n+(method==='shot'?0:1);
 if(method==='saber'||method==='dash')return Math.max(1,n-1);
 return Math.max(1,Math.floor(n*.72))
}
function addresseeKill(e){
 for(let b of shots)b.dead=true;
 ring(e.x,e.y,356,gold,.86);ring(e.x,e.y,220,cold,.58);
 burst(e.x,e.y,72,red,470);burst(e.x,e.y,47,cream,370);
 shake=13;freeze=.15;beep('roar')
}
// Smooth repositioning between attacks, with no contact damage. Only
// the indicated swoop hurts on contact, and follows exactly the shown arc.
function addresseeMove(e,x,y,seconds){
 e.fromX=e.x;e.fromY=e.y;e.toX=x;e.toY=y;setPhase(e,'idle',seconds)
}
function addresseePath(e,t){
 let dive=1-Math.pow(Math.max(0,1-t*2.7),2);
 return [lerp(e.fromX,e.toX,t),lerp(e.fromY,418,dive)+32*Math.sin(Math.PI*t)]
}
function addresseeFan(e,reply){
 const speed=e.second?417:345;
 for(let i=reply?-1.5:e.second?-3:-2;i<=(reply?1.5:e.second?3:2);i++){
  bolt(e,e.x,e.y+19,e.aim+i*.285,speed)
 }
 ring(e.x,e.y+19,83,red,.24)
}
function addresseeStamp(e,reply=false){
 const spacing=e.second?186:224;
 // Fix the first mark at the player’s feet. The echo targets the gaps.
 e.origin=reply?e.origin+spacing/2:hero.x;e.columns=[];e.reply=reply;
 for(let x=e.origin%spacing-spacing;x<W+48;x+=spacing)if(x>-48)e.columns.push(x);
 setPhase(e,'wind',reply?.74:e.second?.88:1.04);beep('enemy')
}
function addresseeAI(e,dt){
 const p=hero;
 if(!e.move){
  e.move='fan';e.openUntil=0;e.second=false;
  addresseeMove(e,735,273,Math.max(.6,e.cool))
 }
 if(!e.second&&e.hp<=e.max*.5){
  e.second=true;e.move='seal';e.pattern=0;
  for(let b of shots)if(!b.friend)b.dead=true;
  addresseeMove(e,480,243,1.24);ring(e.x,e.y,311,red,.65);
  shake=8;beep('roar');burst(e.x,e.y,39,gold,381);
  hint('The seals strike twice. Move into the spaces they leave.',3.6)
 }
 e.face=p.x<e.x?-1:1;
 const t=clamp(e.age/e.span,0,1),fast=e.second;
 if(e.phase==='idle'){
  const u=t*t*(3-2*t);
  e.x=lerp(e.fromX,e.toX,u);e.y=lerp(e.fromY,e.toY,u)-24*Math.sin(Math.PI*t);
  if(e.cool>0)return;
  if(e.move==='seal')return addresseeStamp(e);
  e.volley=e.move==='fan';
  if(e.volley)e.aim=Math.atan2(p.y-76-e.y-19,p.x-e.x);
  else{e.fromX=e.x;e.fromY=e.y;e.toX=e.x<480?845:115}
  setPhase(e,'wind',e.volley?(fast?.59:.76):(fast?.67:.89));beep('enemy')
 }else if(e.phase==='wind'){
  if(e.move==='fan'&&e.cool>.25)e.aim=Math.atan2(p.y-95-e.y,p.x-e.x);
  if(e.cool>0)return;
  e.swing=false;
  if(e.move==='fan'){
   addresseeFan(e,false);setPhase(e,'sing',fast?1.18:1.06)
  }else if(e.move==='seal'){
   for(let x of e.columns)burst(x,570,8,gold,172);
   shake=6;beep('blast');setPhase(e,'stamp',.46)
  }else{
   setPhase(e,'rush',fast?.72:.91);beep('roar')
  }
 }else if(e.phase==='rush'){
  [e.x,e.y]=addresseePath(e,t);
  if(!e.swing&&!p.inv&&abs(p.x-e.x)<95&&abs(p.y-76-e.y)<88){
   damagePlayer(e.x);e.swing=true
  }
  if(e.cool<=0){
   ring(e.x,e.y,123,red,.38);shake=4;beep('blast');
   setPhase(e,'rest',fast?.78:1.01)
  }
 }else if(e.phase==='stamp'){
  if(!p.inv&&e.age>.07&&e.age<.34){
   for(let x of e.columns)if(abs(p.x-x)<48){damagePlayer(x);break}
  }
  if(e.cool<=0){
   if(fast&&!e.reply)return addresseeStamp(e,true);
   setPhase(e,'rest',.48)
  }
 }else if(e.phase==='sing'){
  if(fast&&!e.swing&&e.age>=.39){e.swing=true;addresseeFan(e,true)}
  if(e.cool<=0)setPhase(e,'rest',.17)
 }else if(e.phase==='rest'&&e.cool<=0){
  const score=fast?['seal','fan','swoop','fan','swoop']:['fan','swoop','seal','fan','swoop'];
  e.move=score[++e.pattern%score.length];
  const side=e.move==='swoop'?e.x<480:p.x>480;
  const x=e.move==='seal'?480:side?190:770;
  addresseeMove(e,x,e.move==='swoop'?313:e.move==='seal'?250:288,fast?.62:.79)
 }
 if(arc.south&&p.dash>0&&abs(p.x-e.x)<96&&abs(p.y-76-e.y)<99&&T-(e.cut??-1)>.32){
  e.cut=T;damageFoe(e,4,true,'dash')
 }
}

// Cache the six cutouts with two hard ink borders so the fine gold work
// remains visible both in the dark clouds and against the red horizon.
const addresseeFrames=[];
function addresseeFrame(i){
 if(addresseeFrames[i])return addresseeFrames[i];
 const make=()=>{const a=document.createElement('canvas');a.width=a.height=350;return a.getContext('2d')};
 const dst=make(),mask=make();
 const paint=ctx=>ctx.drawImage(art.addressee,i%3*512,Math.floor(i/3)*512,512,512,9,9,332,332);
 paint(mask);mask.globalCompositeOperation='source-in';
 for(let [r,color] of [[7,'#a20c29'],[5,'#12051f']]){
  mask.fillStyle=color;mask.fillRect(0,0,350,350);
  for(let j=0;j<12;j++){
   let a=j*rad/12;dst.drawImage(mask.canvas,Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r))
  }
 }
 paint(dst);return addresseeFrames[i]=dst.canvas
}
function addresseePillars(e){
 const wind=e.phase==='wind',t=clamp(e.age/e.span,0,1);
 g.save();
 for(let u of e.columns){
  const x=Math.round(u);
  if(wind){
   g.fillStyle='#40031390';g.fillRect(x-48,78,96,498);
   for(let s of [-1,1]){
    line(x+s*48,78,x+s*48,576,'#260215',4);
    line(x+s*48,78,x+s*48,576,'#ff7a53',2)
   }
   for(let j=0;j<5;j++){
    const y=Math.round(92+((j*99+382*t)%444));
    for(let d of [-1,1])line(x+d*15,y,x,y+11,t>.7?cream:red,4)
   }
   // The upper half of the mark stays visible above the player's head.
   for(let h of [401,572]){
    line(x-48,h,x+48,h,ink,11);line(x-48,h,x+48,h,'#ee3732',7);
    line(x-48*t,h,x+48*t,h,cream,3);
    gem(x,h,h===401?12:16,t>.72?cream:gold)
   }
  }else{
   const w=Math.min(1,t*6,(1-t)*4);
   for(let [r,c]of [[50,'#610d23'],[44,'#ee3732'],[35,'#ff892b'],[23,'#ffdf72'],[12,cream]]){
    g.fillStyle=c;let s=Math.round(r*w);g.fillRect(x-s,68,s*2,508)
   }
   for(let j=0;j<6;j++)star(x,76+((j*83+702*t)%487),Math.floor(28*w),cream)
  }
 }
 g.restore()
}
function drawAddressee(e){
 if(e.dead&&e.age>=1.25)return;
 const over=e.dead,wind=e.phase==='wind',rush=e.phase==='rush',broken=e.clock<e.openUntil;
 const casting=e.phase==='stamp'||e.phase==='sing'||rush;
 const t=clamp(e.age/(e.span||1),0,1);
 const frame=over?5:casting||broken?4:wind?3:[0,1,2,1][Math.floor(e.clock*5)%4];
 const x=Math.round(e.x),y=Math.round(e.y);
 g.save();
 if(!over&&e.move==='seal'&&(wind||e.phase==='stamp'))addresseePillars(e);
 if(!over&&wind&&e.move==='swoop'){
  for(let i=1;i<=24;i++){
   let [u,v]=addresseePath(e,i/24);
   gem(u,v,4+Math.round(4*t),i/24<t?cream:red)
  }
  for(let j of [1,2,3]){
   let [u,v]=addresseePath(e,.29+j*.183),s=Math.sign(e.toX-e.fromX);
   for(let d of [-1,1]){line(u-9*s,v+14*d,u+6*s,v,ink,10);line(u-9*s,v+14*d,u+6*s,v,gold,5)}
  }
 }
 if(over)g.globalAlpha=clamp((1.25-e.age)*1.35,0,1);
 if(rush)for(let j=3;j>=1;j--){
  let [u,v]=addresseePath(e,Math.max(0,t-.06*j));
  g.globalAlpha=.28-j*.065;g.drawImage(addresseeFrame(frame),Math.round(u)-175,Math.round(v)-175)
 }
 if(rush)g.globalAlpha=1;
 g.translate(x,y+Math.round(over?e.age*e.age*102:0));
 // A black sun turns behind the crown. In the second movement its outer
 // ring winds backwards. The blue arc counts down the counterattack.
 const r=e.second?134:119;
 g.beginPath();g.arc(0,0,r,0,rad);g.fillStyle='#120619d9';g.fill();
 g.lineWidth=5;g.strokeStyle='#a01330';g.stroke();
 g.lineWidth=1;g.strokeStyle='#fb8b58';g.stroke();
 for(let i=0;i<24;i++){
  const a=i*rad/24+(e.second?-.53:.24)*e.clock;
  let cs=Math.cos(a),sn=Math.sin(a);
  line(r*cs,r*sn,(r+9)*cs,(r+9)*sn,ink,5);
  if(i%3===0)gem((r+9)*cs,(r+9)*sn,7,broken?cold:gold)
 }
 if(broken&&!over){
  const a=rad*(e.openUntil-e.clock)/1.95;
  g.beginPath();g.arc(0,0,r+4,-rad/4,a-rad/4);g.lineWidth=4;g.strokeStyle=cold;g.stroke()
 }
 const cell=addresseeFrame(frame);
 g.drawImage(cell,-175,-175);
 if(e.stun>0&&!over){
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.6*e.stun/.145;g.drawImage(cell,-175,-175);g.restore()
 }
 if(wind&&e.move==='fan'){
  let dx=Math.cos(e.aim),dy=Math.sin(e.aim);
  for(let k=1;k<=8;k++)gem((30+k*34)*dx,19+(30+k*34)*dy,k<7?4:7,t>.7?cream:red)
 }
 if(!over&&(wind||broken)){
  shine(0,19,broken?66:29+t*42,broken?'#45eaffb0':'#ff3c2fcf');star(0,19,Math.round(5+(broken?4:t*12)),cream)
 }
 g.restore()
}
function addresseeHud(){
 const e=list.find(o=>o.type==='addressee'&&!o.dead);if(!e)return;
 const open=e.clock<e.openUntil;
 const hp=Math.ceil(410*e.hp/e.max);
 box(270,17,420,19);
 g.fillStyle=open?'#117fb2':'#ca3451';g.fillRect(275,22,hp,9);
 g.fillStyle=open?cold:'#ff9c6f';g.fillRect(275,22,hp,3);
 line(480,19,480,34,ink,3);
 g.fillStyle='#07071cdb';g.fillRect(267,40,426,26);
 gem(285,53,8,gold);gem(307,53,8,e.second?gold:'#684d63');
 pix('The Addressee',480,46,2,gold);
 if(open)pix('Open',681,46,2,cold,'right');
 else if(arc.returns)pix('Sent '+arc.returns,681,46,2,gold,'right')
}
