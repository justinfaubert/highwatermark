// Animals lifted from the bay by the same winds that play the galleries.
// The shell braces when it draws in its arms. A heel can break that grip.
// The lionfish hangs back and fires a returnable pearl, then two oblique spines.
const choirNests=[['shell',8380,543],['shell',10470,-641],['lion',11645,-1144]];
const isChoir=e=>e.type==='shell'||e.type==='lion';
function nestChoir(){
 for(const [id,[type,x,y]] of choirNests.entries()){
   const shell=type==='shell',hp=shell?5:4;
   list.push({type,id,x,y,w:shell?147:151,hp,max:hp,face:-1,dead:false,phase:'idle',
     aim:0,age:0,cool:0,clock:0,span:1,stun:0,vx:0,vy:0,recoil:0})
 }
}
Object.assign(fieldNotes,{
 shell:['The ferryman','It shuts like a purse. You have to put your foot in the way.','A gold spiral for every voyage. This one has been to sea more often than I have.'],
 lion:['Saint Elmo','He fires a pearl to make you duck, then puts a needle on either side of it.','The little white face was looking straight at me when the light went on inside it.']
});
function shellGuard(e,how){
 if(how==='heel'||how==='parry'||how==='blast'){
   e.vx=e.vy=0;setPhase(e,'rest',1.19);return false
 }
 if(e.type==='shell'&&e.phase==='wind'&&e.age>.12){
   if(T-(e.rang??-1)>.11){
     e.rang=T;beep('ricochet');burst(e.x+e.face*39,e.y-17,6,cold,121);
     ring(e.x,e.y,64,gold,.17)
   }
   return true
 }
 return false
}
function choirStep(e,dt){
 if(e.hitAt===T)return;
 const [,x,y]=choirNests[e.id],shell=e.type==='shell';
 const p=hero,dx=p.x-e.x,dy=p.y-78-e.y;
 const awake=!p.washBack&&!p.vine&&!p.grip&&abs(p.x-x)<(shell?475:693)&&abs(p.y-78-y)<(shell?233:400);
 const age=e.age/e.span;
 if(e.phase==='rush'){
   if(shell){
     if(!e.spent&&!p.washBack&&!p.vine&&abs(dx)<85&&abs(dy)<75){
       e.spent=true;damagePlayer(e.x,1,e)
     }
   }else if(!e.spent&&e.age>.257){
     e.spent=true;
     for(const a of [-.315,.315])bolt(e,e.x+e.face*55,e.y,e.aim+a,432,'spine')
   }
   if(e.cool<=0){e.vx*=.2;e.vy*=.2;setPhase(e,'rest',shell?.94:1.21)}
 }else if(e.phase==='wind'){
   if(age<.56){
     e.aim=Math.atan2(dy+clamp(p.vy*.071,-54,54)*e.id,dx+clamp(p.vx*.095,-45,45));
     e.face=Math.sign(Math.cos(e.aim))||1
   }
   e.vx=-e.face*(shell?55:37);e.vy=-18*Math.cos(age*Math.PI);
   if(e.cool<=0){
     e.spent=false;setPhase(e,'rush',shell?.423:.44);
     if(shell){
       e.vx=1005*Math.cos(e.aim);e.vy=1005*Math.sin(e.aim);beep('rush')
     }else{
       bolt(e,e.x+54*e.face,e.y,e.aim,558,'roe');
       e.vx=-102*e.face;e.vy=-33
     }
   }
 }else{
   const a=e.clock*(shell?1.54:2.71)+17*e.id;
   const u=x+26*Math.sin(a*.49),v=y+Math.sin(a)*(shell?12:29);
   const s=e.phase==='rest'&&age<.56?.59:2.65;
   e.vx=lerp(e.vx,(u-e.x)*s,1-Math.exp(-dt*6));
   e.vy=lerp(e.vy,(v-e.y)*s,1-Math.exp(-dt*6));
   if(abs(dx)>64)e.face=Math.sign(dx);
   if(e.cool<=0&&e.phase==='rest')setPhase(e,'idle',.33);
   if(awake&&e.stun<=0&&e.phase==='idle'&&e.cool<=0&&abs(e.x-x)<174&&abs(e.y-y)<95){
     setPhase(e,'wind',shell?.681:.971);beep('enemy')
   }
 }
 e.x+=dt*(e.vx+e.recoil);e.y+=dt*e.vy;e.recoil*=Math.exp(-dt*13);
 e.y=Math.min(e.y,e.id===0?551:y+367);
 if(!shell&&e.id===2)e.x=clamp(e.x,x-184,x+199)
}
const galeArt=[
 // source rectangle, centre of shell/gill and visible eye sockets
 [[6,21,495,476,315,204,229,210],[598,20,413,417,827,204,742,210],[978,21,546,455,1339,204,1276,189]],
 [[36,529,450,462,211,783,108,778],[521,523,483,492,716,780,609,742],[1025,655,489,231,1207,774,1093,763]]
];
function paintChoir(e){
 if(e.dead&&e.age>.32)return;
 const shell=e.type==='shell',wind=e.phase==='wind',rush=e.phase==='rush';
 const a=clamp(e.age/e.span,0,1),i=rush?2:wind&&a>.14?1:0;
 const [u,v,w,h,c,y,eye,ey]=galeArt[shell?0:1][i];
 const phase=e.clock*(shell?4.1:6.42)+e.id,tilt=clamp(Math.atan2(e.vy,abs(e.vx)+270),-.53,.53);
 const s=(shell?.321:.364)*(1+.017*Math.cos(phase));
 g.save();
 if(wind&&a>.52){
   const sn=Math.sin(e.aim),cs=Math.cos(e.aim);
   for(const d of shell?[0]:[-.315,0,.315]){
     for(let k=0;k<6;k++){
       const r=105+k*(shell?40:32);
       g.globalAlpha=clamp((a-.52)*4,0,.8)*(1-k/7);
       const x=e.x+Math.cos(e.aim+d)*r,b=e.y+Math.sin(e.aim+d)*r;
       if(d===0)star(x,b,4,'#fff9bc');else line(x-4*cs,b-4*sn,x+4*cs,b+4*sn,'#ff8462',3)
     }
   }
   g.globalAlpha=1
 }
 g.translate(e.x,e.y);
 if(e.dead){const t=e.age/.32;g.globalAlpha=1-t*t;g.translate(0,t*t*116);g.rotate(2*t*e.face)}
 g.scale(-e.face,1);g.rotate(-tilt+.065*Math.sin(phase));
 g.imageSmoothingEnabled=true;g.scale(s,s);
 g.drawImage(art.gale,u,v,w,h,u-c,v-y,w,h);
 if(!e.dead){
   const flash=wind?settle01(a*2):rush?1:0;
   shine(eye-c,ey-y,38+71*flash,shell?'#ff284b8b':'#ffb63098');
   star(eye-c,ey-y,(wind?6:3)+flash*9,cream);
   if(!shell&&wind&&i===1)shine(564-c,796-y,42+a*120,'#ff9a37b5');
   if(e.stun>0)shine(-43,5,236,'#ffeba887')
 }
 g.restore();
 if(!e.dead&&e.hp<e.max)for(let j=0;j<e.max;j++)gem(e.x+12*(j-(e.max-1)/2),e.y-92,6,j<e.hp?gold:'#493454')
}
