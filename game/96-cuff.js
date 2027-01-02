// The warden's split gauge. Each half has a glazed eye and a captive
// brass weight. The paintings supply registration, never a second body.
const soundingCuff=(()=>{
 const {sin,cos,atan2,PI}=Math;
 const active=()=>worn('tideCuff')||worn('saltSleeve');
 // A sudden stop carries the weight forward. In water it trails the flow.
 // Keep this motion out of saved state. Repainting must never advance it.
 let owner,room,last=0,angle=0,spin=0;
 function step(p,dt){
   if(!active()){owner=null;return}
   if(owner!==p||room!==place){
     owner=p;room=place;last=p.vx;angle=spin=0
   }
   if(!dt)return;
   const water=p.wet?current(p.x,p.y-p.h*.5):null;
   const aim=water?atan2((water[0]-p.vx)*.8,156+clamp(water[1]-p.vy,-121,240)):
      clamp(-p.vx*.0012,-.77,.77);
   spin-=clamp((p.vx-last)*.016,-6,6);
   spin+=dt*((aim-angle)*(water?87:172)-(water?16:10)*spin);
   angle=clamp(angle+dt*spin,-1.46,1.46);
   last=p.vx
 }
 // Local x goes towards the hand. The gold rims rise at the centre
 // like staves of a barrel. Use the high-contrast shell at figure size.
 function shell(c,x,y,a,r,far,drop,down,depth){
   c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
   if(worn('saltSleeve'))feltWork.wear(c,depth,far,angle);
   if(!worn('tideCuff')){c.restore();return}
   function band(x,w,top,bottom,tone){
     c.fillStyle=tone;c.beginPath();c.moveTo(x,top);
     c.lineTo(x+w,top);c.quadraticCurveTo(x+w+2,0,x+w,bottom);
     c.lineTo(x,bottom);c.quadraticCurveTo(x+2,0,x,top);c.fill()
   }
   band(-7,13,-7,7,'#371f36');
   band(-6,11,-6,6,far?'#0f384b':'#0b5865');
   for(const left of [-6,3]){
     band(left,2,-6,6,far?'#b77143':'#eea643');
     band(left,2,-5,-1,far?'#ffe390':'#fff2aa');
     band(left,2,3,6,'#a55130')
   }
   function face(r,color){
     c.fillStyle=color;c.beginPath();c.arc(.4,0,r,0,PI*2);c.fill()
   }
   face(5.5,'#452032');face(4.8,far?'#a05a3c':'#fbb254');
   face(3.7,far?'#13354c':'#0a636e');
   face(2.75,far?'#5aaab9':'#67eadc');
   if(!far){
     // A tilt in the crystal follows the independent weight.
     c.fillStyle='#fffad5';c.fillRect(-1.7+1.3*sin(angle),-2.5,2.3,2.4)
   }
   if(drop){
     // A short link at the lower edge of the eye, bounded by the rails.
     // The weighted pin tucks into its slot under load or beside a blade.
     c.rotate(down-a-PI/2);
     c.fillStyle='#4b2335';c.fillRect(-1.4,4,3,6.8);
     c.fillStyle='#ffbd60';c.fillRect(-.55,4,1.6,5);
     c.fillStyle='#381c30';c.fillRect(-2.2,8,4.5,4.7);
     c.fillStyle='#ffb94e';c.fillRect(-1.4,8.6,3,3);
     c.fillStyle='#fff7c1';c.fillRect(-1.4,8.6,1.8,1.6)
   }
   c.restore()
 }
 const loose=new Set(['walk','turn','home','tend','tea','room','rise','run','swim']);
 function draw(c,strip,i,side,pitch=0){
   const marks=cuffContacts[strip]?.[i];
   if(!marks?.length)return;
   const down=atan2(cos(angle),side*sin(angle))-pitch;
   for(let off=marks.length-3;off>=0;off-=3){
     const far=off>0;
     shell(c,marks[off],marks[off+1],marks[off+2]*PI/180,far?.88:1,far,!far&&loose.has(strip),down,feltWork.depth(strip,i,far))
   }
 }
 // Already-posed grips use their actual elbow–hand axis, even if a
 // weapon, cup or the current changed the aim between two exposures.
 function grip(c,ex,ey,x,y,r,far,free=false){
   const a=atan2(y-ey,x-ex);
   let down=0;
   if(!far&&free){
     // The live grip may already have rolled or reflected in a stroke.
     const m=c.getTransform(),u=sin(angle),v=cos(angle);
     down=atan2(m.c*u+m.d*v,m.a*u+m.b*v)
   }
   const inset=Math.min(9*r,.28*Math.hypot(x-ex,y-ey));
   const depth=clamp((Math.hypot(x-ex,y-ey)-inset)/r,6,20);
   shell(c,x-inset*cos(a),y-inset*sin(a),a,r*(far?.88:1),far,!far&&free,down,depth)
 }
 // A larger, working dial for the glass. It uses only the menu clock.
 function inspect(c,t){
   const gold='#f5ae51',light='#fff0aa',shade='#8b4036',dark='#30132c';
   const circle=(x,y,r,fill)=>{
     c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=fill;c.fill()
   };
   const enamel=c.createLinearGradient(-55,0,55,0);
   for(const [u,col] of [[0,'#111835'],[.14,'#0b4d62'],[.3,'#41b29f'],[.45,'#156075'],[.66,'#0d354c'],[.91,'#10142f'],[1,'#46527d']])enamel.addColorStop(u,col);
   const brass=c.createLinearGradient(-55,0,55,0);
   for(const [u,col] of [[0,shade],[.1,gold],[.22,light],[.31,'#f08632'],[.37,shade],[.58,'#f9bb51'],[.74,'#c16a32'],[.85,shade],[1,light]])brass.addColorStop(u,col);
   c.save();c.rotate(-.24);
   function rim(y,w,h,col){
     c.beginPath();c.ellipse(0,y,w,h,0,0,2*PI);c.fillStyle=col;c.fill()
   }
   c.fillStyle=dark;c.fillRect(-56,-34,112,65);rim(31,56,20,dark);
   c.fillStyle=brass;c.fillRect(-54,-34,108,64);rim(30,54,19,brass);
   for(const [y,tone] of [[25,shade],[23,light],[21,brass],[19,dark],[17,enamel]]){
     rim(y,53,19,tone)
   }
   c.fillStyle=enamel;c.fillRect(-53,-34,106,52);
   for(const [y,tone] of [[-17,dark],[-20,light],[-22,brass],[-30,shade],[-32,brass],[-34,light]])rim(y,54,18,tone);
   rim(-33,49,15,shade);rim(-31,48,14,dark);rim(-30,43,11,'#1b1127');
   for(const side of [-1,1]){
     for(let j=0;j<3;j++){
       const x=side*(37+j*6);
       line(x,-13-j*2,x,34-j*2,j%2?'#092438':brass,2);
       for(const v of [-4,23]){
         circle(x,v-j*2,2.6,dark);circle(x,v-j*2,1.6,light)
       }
     }
   }
   c.translate(0,10);
   for(const [r,col] of [[35,dark],[33,brass],[29,shade],[28,light],[26,'#05324a'],[23,'#106d74'],[19,'#0c485f']])circle(0,0,r,col);
   for(let j=0;j<32;j++){
     const a=PI*j/16,l=j%4?20:16;
     line(l*sin(a),l*cos(a),24*sin(a),24*cos(a),j%4?'#91d9d6':light,j%4?1:2)
   }
   c.save();c.rotate(.72*sin(3*t)+.15*sin(8*t));
   c.fillStyle=light;c.beginPath();c.moveTo(-3,7);c.lineTo(0,-21);c.lineTo(3,7);c.fill();
   circle(0,0,5,dark);circle(0,0,3,gold);c.restore();
   c.strokeStyle='#b7fdf4';c.lineWidth=2;c.beginPath();c.arc(-1,-1,24,-2.9,-1.79);c.stroke();
   circle(-12,-13,2.5,'#f9fff0');circle(-9,-16,1,'#f9fff0');
   c.translate(0,31);c.rotate(.24+.19*sin(3*t+.15));
   for(const j of [0,6,12]){circle(0,j,4,dark);circle(0,j,3,gold);circle(0,j,1.6,shade)}
   circle(0,20,7,dark);circle(0,20,6,brass);circle(-2,18,2.4,light);
   c.restore()
 }
 return {step,draw,grip,inspect,active}
})();
