// A brass throat cages the light. Mount each quill on a moving wrist
// so the tips can lag the shoulder on the upstroke and fold for a stoop.
const paintLanternKite=(()=>{
 const atlas=[],night='#100d29',wine='#5c263c',bronze='#b34e26',
       brass='#fa982c',foil='#ffdb68',ivory='#fff8d3',ice='#c6ffff';
 function plumage(blue){
   const [shade,dark,mid,light,edge,tip]=blue?
    ['#182254','#123a88','#057bb3','#27ced7','#9fffee','#d4ffff']:
    ['#3b123f','#801747','#dc2046','#ff553a','#ffad52','#fff0a4'];
   // Small painted parts at one sample per world unit. Bake once per
   // plumage, leaving transforms to the compositor like the runners.
   let pen;
   function cel(x,y,w,h,draw){
     const tile=document.createElement('canvas');
     tile.width=w;tile.height=h;
     pen=tile.getContext('2d');
     pen.translate(-x,-y);pen.lineJoin='round';draw();
     // Break broad enamel facets into colour clusters on the pixel grid.
     const frame=pen.getImageData(0,0,w,h),d=frame.data;
     for(let j=0;j<h;j++)for(let i=0;i<w;i++){
       const at=(j*w+i)*4;
       d[at+3]=d[at+3]>107?255:0;
       const ev=((i+j*3)&3)===0?1.12:((i+j)&1) ? .92:1;
       for(let k=at;k<at+3;k++)d[k]=Math.round(d[k]*ev/12)*12
     }
     pen.putImageData(frame,0,0);
     return {tile,x,y}
   }
   function shape(c,b,...pts){
     pen.beginPath();
     for(let i=0;i<pts.length;i+=2)pen.lineTo(pts[i],pts[i+1]);
     pen.closePath();
     if(b){pen.lineWidth=b*.72;pen.strokeStyle=night;pen.stroke()}
     pen.fillStyle=c;pen.fill()
   }
   const fill=(c,...pts)=>shape(c,0,...pts);
   function glint(c,x,y,w=2,h=2){pen.fillStyle=c;pen.fillRect(x,y,w,h)}
   function stud(x,y,r,gem){
     for(const [offset,k,c] of [[0,1,night],[0,.84,bronze],[-1,.75,foil],[0,.58,night],[0,.42,gem],[-2,.2,ice]]){
       pen.beginPath();pen.arc(x,y+offset,k*r,0,Math.PI*2);
       pen.fillStyle=c;pen.fill()
     }
     glint(ivory,x-2,y-r+1,4)
   }
   const feather=cel(-5,-12,92,28,()=>{
     shape(shade,4, -2,-3,23,-8,44,-7,59,-5,72,-1,83,6,67,6,45,3,22,6,3,4);
     fill(dark,3,-4,25,-8,46,-6,67,-2,81,5,59,1,39,1,16,4);
     fill(mid,5,-4,29,-8,48,-6,66,-2,47,-3,53,-1,31,-3,15,1);
     fill(light,19,-6,39,-8,63,-3,41,-5,24,-4);
     fill(edge,36,-7,53,-6,66,-2,49,-5);
     fill(foil,61,-3,71,-1,82,6,69,2);fill(ivory,70,-1,81,5,73,2);
     fill(bronze,57,-3,64,3,67,5,63,0);
     fill(light,12,1,42,-3,60,0,42,-1);
     for(let i=0;i<4;i++){
       const x=17+i*8;
       fill(edge,x,-6,x+3,-7,x+7,-5,x+8,-5,x+5,-4);
       fill(shade,x+2,0,x+6,0,x+2,2,x-2,3);
       glint(tip,x,-4,2,1)
     }
     glint(tip,32,-7,6,1);glint(foil,48,-4);glint(brass,51,-3,3,1);
     if(blue){
       fill(bronze,49,-6,73,-1,83,6,65,5);
       fill(foil,50,-6,70,-1,82,6,71,4);
       fill(ivory,52,-6,71,-1,74,1,63,-2);
       fill(dark,55,-4,66,-1,67,2,61,0)
     }
   });
   const covert=cel(-4,-14,51,26,()=>{
     shape(shade,4, 0,-8,22,-10,36,-6,44,1,36,4,15,8,0,5);
     fill(dark,0,-8,20,-10,37,-5,43,1,22,4,17,2,7,6);
     fill(mid,0,-8,19,-10,30,-8,41,-2,31,-2,33,0,16,0,0,3);
     fill(light,4,-8,19,-10,37,-5,22,-6,25,-4,13,-5);
     fill(edge,8,-9,20,-10,31,-7,16,-8);
     fill(bronze,31,-7,44,1,34,3,38,0);
     fill(foil,31,-7,38,-5,44,0,39,-1);
     fill(light,8,-2,25,-4,17,-1,24,-2,14,1);
     glint(edge,26,-4,3,1);glint(ivory,34,-6,4);glint(tip,20,-4,5,1)
   });
   const talon=cel(-19,-5,37,31,()=>{
     shape(wine,4,-5,-2,6,-2,3,7,11,7,14,12,13,17,10,12,5,13,4,19,0,23,0,15,-4,12,-12,14,-15,19,-15,13,-10,9,-4,7);
     fill(brass,-4,-2,4,2,1,8,10,8,13,13,9,11,2,12,0,17,-2,10,-12,13,-8,9,-2,8);
     glint(foil,0,8,8);glint(ivory,7,9);glint(foil,-10,10,5)
   });
   const body=cel(-52,-30,95,67,()=>{
     shape(shade,6,-47,1,-24,-10,7,-23,32,-18,35,2,29,21,12,31,-2,26,-21,20,-38,15,-27,11,-43,9,-31,5);
     fill(dark,-44,1,-17,-12,13,-19,28,-10,27,14,20,25,1,22,-29,15,-12,7,-38,8,-21,2);
     fill(mid,-31,-3,-10,-12,5,-10,-6,11,-16,14,-11,9,-26,13,-17,4,-34,6,-20,-1);
     fill(light,-40,0,-25,-6,-5,-8,-24,-3,-30,1);
     fill(brass,-32,14,-18,10,-13,11,-24,14);
     for(let i=0;i<3;i++){
       const u=i*7;
       shape(i===0?bronze:brass,3,-24+u,0,-9+u,2,1+u,26,-10+u,21,-22+u,21,-13+u,15);
       fill(wine,-22+u,2,-11+u,8,-7+u,20,-18+u,20,-10+u,15)
     }
     // Fire chamber below the gorget.
     shape(bronze,5,-4,-10,27,-16,34,-5,30,15,12,33,0,24,-7,6);
     fill(foil,-4,-10,28,-13,30,-3,12,32,4,22,-5,5);
     fill(wine,0,-5,28,-9,25,13,12,28,-2,9);
     fill('#f25525',2,3,24,-1,24,13,12,24,3,15);
     fill(foil,2,3,24,0,22,12,12,21,4,12);
     fill(ivory,8,4,20,3,18,13,12,19,9,13);
     fill(bronze,3,2,10,3,9,13,12,24,6,15);
     fill(brass,6,5,9,3,8,11);glint(ivory,18,17,4);
     fill(foil,26,-4,33,0,29,16,20,22,26,11);
     fill(ivory,29,0,33,0,30,10);
     glint(foil,7,24,4);glint(ivory,12,27,2,4);glint(ivory,2,20,2,3)
   });
   const mantle=cel(-29,-21,50,42,()=>{
     shape(wine,4,-25,-7,-4,-18,11,-13,18,-2,12,9,0,17,-13,12,-22,13,-14,6,-24,4,-14,-2);
     fill(brass,-25,-7,-4,-17,10,-13,16,-4,6,8,-2,12,-21,12,-11,5,-20,3,-9,-3);
     fill(foil,-24,-7,-4,-17,10,-12,-3,-9,-6,-1,-16,1,-9,-6);
     fill(ivory,-17,-10,-3,-17,7,-13,-5,-13);
     stud(1,-1,12,blue?'#eb1b67':'#00c9d0');
     glint(foil,-9,9,5);glint(ivory,9,4);
     fill(blue?'#8d1340':'#07638b',-3,2,0,0,4,-2,5,0,1,3);
     glint(ice,-3,-4,3);glint(ivory,4,-10,3,2);glint(ivory,9,-2,2,4)
   });
   const head=cel(-44,-35,81,59,()=>{
     // Crest, crown and cheek. A dark bar runs from eye to jaw hinge.
     shape(dark,4,-39,-17,-18,-19,-6,-17,-17,-31,4,-19,17,-17,20,-5,11,11,-1,16,-21,10,-28,1,-16,2,-31,-8,-18,-7);
     fill(light,-38,-17,-17,-19,-3,-13,-16,-13);
     fill(mid,-26,-8,-11,-9,4,4,-10,6);
     fill(foil,-13,-27,4,-19,-15,-30);
     shape('#8d74a2',4,-24,-13,-4,-13,14,-12,20,-2,12,11,-1,18,-16,17,-8,11,-23,12,-13,6,-25,4,-15,-1);
     fill('#ffcf90',-21,-12,-5,-16,15,-10,18,-1,11,9,0,15,-9,15,-2,8,-19,11,-6,4,-19,3,-10,-3);
     fill(ivory,-15,-9,-4,-15,15,-10,13,-1,8,7,-1,12,1,6,-12,8,-5,2,-17,1,-11,-1,-18,-9);
     fill('#aa7185',-16,1,-4,0,-10,2,-5,2,-12,4);
     fill('#8d74a2',-12,8,0,3,-5,7,-1,7,-8,9);
     fill('#b4554c',3,9,8,5,6,9,0,12);
     glint('#ffe16e',-11,-4,5,2);glint('#f57a3f',-8,-5,5,1);
     shape(bronze,4,10,0,18,-7,29,-2,33,5,31,15,23,7,9,5,13,2);
     fill(brass,11,0,18,-6,29,-2,32,5,30,11,25,4,15,4);
     fill(foil,13,-1,17,-6,28,-3,31,3,25,1,16,2);
     fill(ivory,15,-3,19,-6,26,-3,22,-3,16,0);glint(wine,21,-1,3);
     fill(night,-12,-6,6,-8,15,-5,9,4,4,5,-6,2,0,0);
     fill(blue?'#f5292b':'#00d0e9',1,-4,11,-4,8,2,4,2);
     glint(night,6,-4,2,5);glint(ice,7,-3,3);
     shape(bronze,3,-25,-22,-4,-20,1,-25,9,-17,19,-21,17,-8,7,-3,-5,-9,-16,-11);
     fill(foil,-22,-21,-5,-18,1,-24,8,-16,18,-19,15,-10,7,-5,-6,-10,-14,-12);
     fill(wine,-11,-16,1,-14,10,-6,-9,-12);
     fill(ivory,-21,-21,-6,-19,4,-14,-12,-16);
     glint(ivory,-8,-17,2,4);glint(brass,-5,-16,2,4);
     if(blue){
       shape(mid,4,-15,-15,-40,-31,-15,-23,-8,-16);
       shape(foil,3,9,-17,14,-29,18,-22,27,-28,19,-12,13,-9);
       fill(bronze,15,-23,19,-17,24,-24,18,-11);
       glint(ivory,16,-19,3,3);
       fill(edge,-32,-27,-15,-23,-13,-20);
       glint(ivory,-22,-24,4)
     }
     stud(4,-15,6,blue?'#e54b77':'#1a96c7');
     glint(ivory,15,-18,2,5);
     glint(wine,24,4,3,1); glint('#ffe175',29,2,2,3);
     glint('#fff',1,-17);glint('#ffe397',10,-13,5);glint(ivory,8,-10,4,2);
     glint('#ffbb5e',1,5,3,1);glint('#fff',0,7,4,1)
   });
   return {blue,body,head,talon,feather,mantle,covert,light,edge,mid}
 }
 function stamp(c,x,y,a=0,k=1,h=1){
   g.save();g.translate(x,y);g.rotate(a);g.scale(k,h);
   g.drawImage(c.tile,c.x,c.y);g.restore()
 }
 function wing(s,back,phase,wind,dive,stun){
   // In local wing space +x runs aft, +y up.
   g.save();g.translate(back?8:-9,-6);g.scale(-1,-1);
   if(back)g.globalAlpha*=.96;
   const side=back?-1:1;
   const beat=q=>Math.sin(phase-q)*(1-wind)*(1-stun)+wind+stun*(.07+.22*side+.12*Math.sin(phase-q));
   const lift=beat(0),lift2=beat(.52),lift3=beat(1.08);
   const arch=1-dive;
   const elbowX=19+17*dive+6*side;
   const elbowY=(32*lift+10)*arch+13*dive-14*stun;
   const wristX=(side*23+6*lift2)*arch+43*dive;
   const wristY=(51*lift2+10)*arch+17*dive-19*stun;
   const quill=(part,x,y,u,v,h)=>{
     const dx=u-x,dy=v-y,len=part===s.feather?82:44;
     const k=h/Math.max(1,Math.sqrt(dx*dx+dy*dy));
     g.save();g.transform(dx/len,dy/len,-dy*k,dx*k,x,y);
     g.drawImage(part.tile,part.x,part.y);g.restore()
   };
   // The primaries open sequentially. The inner vanes travel a shorter arc.
   for(let i=7;i>=0;i--){
     const q=i/7,a=q*q;
     const x=wristX+q*(elbowX-wristX),y=wristY+q*(elbowY-wristY);
     const spread=Math.sin(q*Math.PI);
     const targetX=x+side*(back?23:29)*(1-q)+q*60+(back?12:28)*spread;
     const targetY=y+(45*lift3+14)*(1-q)-22*lift2*a+13*lift3*spread;
     quill(s.feather,x,y,arch*targetX+dive*(105-q*32),arch*targetY+dive*(32-q*29)-11*stun,1.13-.21*q)
   }
   for(let i=6;i>=0;i--){
     const q=i/6;
     const fan=Math.sin(q*Math.PI);
     const dx=wristX*(1-q)+elbowX*q+10*fan;
     const dy=wristY*(1-q)+elbowY*q;
     quill(s.covert,dx*.28,dy*.28,dx+(side*6*(1-q)+24*q+8*fan)*arch+24*dive,
       dy+(10*lift2*(1-q)-17*lift2*q)*arch+3*dive,1.28-.14*q)
   }
   g.restore()
 }
 function streamers(s,t,dive,stun){
   for(const k of [-1,1]){
     const top=[],bottom=[];
     for(let i=0;i<=15;i++){
       const q=i/15;
       const x=-27-(s.blue?109:92+18*k)*q;
       const y=6+q*(16+k*(s.blue?22:12)+30*stun-7*dive+(11-5*dive)*Math.sin(t-q*5+1.2*k));
       const h=1+(1-q)*4+5*Math.max(0,1-Math.abs(i-13)*.5);
       top.push([x,y-h]);bottom.push([x,y+h]);
       if(i===13)shine(x,y,13,s.light+'75')
     }
     g.lineJoin='round';g.strokeStyle=night;g.lineWidth=3;
     poly(top.concat(bottom.reverse()),s.mid);g.stroke();
     g.strokeStyle=k<0?s.edge:foil;g.lineWidth=1.7;
     g.beginPath();for(const [x,y] of top)g.lineTo(x,y);g.stroke();
     const [x,y]=top[13];line(x-6,y+6,x+5,y+6,ivory,2)
   }
 }
 return function paintLanternKite(e){
   const b=e.plume?1:0;
   const s=atlas[b]??=plumage(b);
   const t=T+(e.seed||0),phase=t*(b?13.1:12.2)+.28*Math.sin(t*2);
   // Start the stoop in the exact pose held at the end of the warning.
   const wind=clamp(e.wind||0,0,1),rush=clamp(e.swoop||0,0,1);
   const ease=v=>v*v*(3-2*v);
   const dive=ease(Math.min(1,rush*5.5,(1-rush)*4));
   const coil=rush>0&&rush<.2?1-dive:wind;
   const flash=clamp((e.flash||0)*10,0,1),stun=clamp((e.lift||0)*4,0,1);
   const recoil=.45*flash+.26*stun;
   const aim=Number.isFinite(e.aim)?Math.atan2(Math.sin(e.aim),e.face*Math.cos(e.aim)):0;
   const sight=clamp(aim,-1.2,1.2);
   const angle=.063*Math.sin(phase-.6)+dive*(.15+.67*sight)+coil*(.13*sight-.28)-recoil;
   g.save();g.translate(e.x,e.y);g.scale(e.face,1);
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
   g.rotate(angle);
   streamers(s,t*8,dive,stun);
   wing(s,true,phase-.1,coil,dive,stun);
   const claw=-.25+.18*Math.sin(phase-1)+.5*coil+.4*dive;
   stamp(s.talon,-5,19,claw-.31,.92,.94);stamp(s.talon,14,20,claw);
   stamp(s.body,0,0);
   shine(14,10,22+23*wind,'#ff971698');
   // The first flare at the throat is the moment the kite stops tracking.
   if(wind>=.53){
     const flare=Math.max(0,1-(wind-.53)*6);
     shine(14,10,47*flare+1,'#ff6725');
     star(14,10,10+21*flare,ivory)
   }
   wing(s,false,phase,coil,dive,stun);
   stamp(s.mantle,-7,-2,.07*Math.sin(phase));
   const neckY=-13+1.8*Math.sin(phase-.9);
   g.translate(23+5*dive,neckY);
   const nod=-angle*.85+stun*.25+sight*(.51*coil+.87*dive);
   g.rotate(nod);
   stamp(s.head,0,0);
   if(wind){
     shine(7,0,14+34*wind,'#ff482abd');star(7,0,12*wind,ivory);
     if(wind>=.53){
       g.translate(7,-1);
       g.rotate(aim-angle-nod);
       const span=15+(wind-.53)*128;
       line(0,0,span,0,'#ff392f',4);
       line(0,0,span,0,ivory,2);star(span,0,4,ivory)
     }
   }
   if(flash)shine(-12,11,88*flash,'#ffdec3');
   g.restore()
 }
})();
