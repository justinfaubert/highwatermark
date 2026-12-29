// Air from the millrace catches the lower folds first. Each seam joins the
// same cloth surface as its neighbours. The upper corners stay pinned.
// Rosa's line and the apron both follow the actual axle, even after a stop.
function millLinen(x,y,w,h,seed,j,apron=false){
 const draft=seaBreeze(x);
 const t=T*1.45+j.axle*1.38+seed,wind=5*Math.sin(t)+3*Math.sin(t*.47)-10*draft;
 const point=(f,v)=>{
   const u=f-.5,sag=1-4*u*u;
   const curl=Math.sin(u*8+v*3-t);
   return [x+w*u+v*v*(wind*(.42+.58*draft)+curl*3)+u*v*(apron?14:5),
     y+h*v+sag*3+v*(Math.sin(f*16+v*2-t)*2.5-abs(wind)*draft*.2)]
 };
 const ribbon=(u,v,q,r,col)=>poly([point(u,v),point(q,v),point(q,r),point(u,r)],col);
 const base=apron?'#244e9f':seed===2?'#99517a':'#d8be96';
 ribbon(-.03,0,1.03,1.04,'#0d1238');
 ribbon(0,0,1,1,base);
 for(let i=0;i<8;i++){
   const u=i/8,bend=Math.sin(i*3+t)*.051;
   poly([point(u,0),point(u+.09,0),point(u+.1+.5*bend,.5),point(u+.08+bend,1),point(u-.01+bend,1),point(u+.5*bend,.5)],
    i%2?'#fff2ca39':'#150e398d')
 }
 for(let i=0;i<8;i++){
   const f=i/8,u=f+.125;
   ribbon(f,.87,u,.92,apron?'#4cb7e5':'#3c245858');
   line(...point(f,.95),...point(u,.95),'#f3d6a2b5',1)
 }
 if(apron){
   ribbon(.48,.42,.85,.69,'#143770');
   ribbon(.49,.43,.83,.48,'#a0c5f9');
   for(const v of [.74,.81,.96]){
     for(let i=0;i<9;i++){
       const f=(i+.23)/9;
       line(...point(f,v),...point(f+.05,v-.018),'#d9eeff',1)
     }
   }
   // The ties are still looped around the handrail.
   for(const d of [-1,1]){
     const u=x+d*w*.41;
     line(u,y+9,u+6*d,y-4,'#102650',6);
     line(u,y+9,u+6*d,y-4,'#9fcaff',2);
     line(u+6*d,y-4,u+9*d,y+4,'#3678be',4);
     g.fillStyle='#d9ecff';g.fillRect(u+5*d-1,y-4,3,2)
   }
 }else for(const d of [-1,1])line(x+d*(w/2-1),y-3,x+d*(w/2-2),y+4,'#dba562',2)
}
function washAir(j){
 if(leftEdge()<435)washLine(j);
 for(const [x,y]of [[294,145],[401,96],[433,303],[551,388],[973,374],[1158,201]]){
   const s=4*Math.sin(T*9+x)+3*Math.sin(T*14+y);
   shine(x,y,(x===1158?46:26)+s,'#ffa32b47')
 }
}
function washLine(j){
 stairRounds();
 // A second line behind Rosa. Posts pass behind the working basket.
 g.save();g.globalAlpha=.85;
 g.beginPath();g.moveTo(279,156);g.quadraticCurveTo(375,204,468,176);
 g.lineWidth=2;g.strokeStyle='#835555';g.stroke();
 millLinen(319,172,30,42,2,j);
 millLinen(354,182,21,32,4,j);
 g.restore();
 // Spill over the unmoving stone lips on the far wheel.
 for(let i=0;i<52;i++){
   const k=i%4,x=[155,312,342,360][k]+i*17%42;
   const v=(T*(1.2+k*.16)+i*.219)%1;
   const start=[92,213,278,346][k];
   g.fillStyle=i%5?'#58cefc35':'#8ce8ff73';
   g.fillRect(x,Math.floor(start+v*v*184),1+k%2,2+Math.floor(v*11))
 }
}
function driveWater(j){
 // The stone spout pours onto the descending left paddles. Each bucket
 // throws one fan of droplets when it next clears the race.
 if(j.brake)return;
 const beat=(j.axle*.59*12/rad)%1;
 for(let i=0;i<13;i++){
   const a=i/12,x=696+a*12,reach=61-12*a;
   g.beginPath();g.moveTo(x,362);
   g.quadraticCurveTo(x-26,361,x-reach,435);
   g.strokeStyle=i%3?'#57cafa4a':'#d5f7ff5f';g.lineWidth=2;g.stroke()
 }
 for(let i=0;i<42;i++){
   const v=(j.axle*1.72+i*.38191)%1;
   const x=696+(i*7%14)-v*(58-i%8),y=362+73*v*v;
   const a=Math.floor(x),b=Math.floor(y);
   line(a,b,a-3,b+7*v,i%4?'#5ac9f5b8':'#c3fcffea',1+i%2)
 }
 for(let i=0;i<23;i++){
   const t=(j.axle*2+i*.173)%1;
   const x=648+10*Math.sin(i*43)-t*(28+i%6*6);
   const y=430+t*(70*t-(18+i%7*6));
   g.fillStyle=i%3?'#a4f8ffe3':'#32bedeb9';
   g.fillRect(Math.floor(x),Math.floor(y),i%2+1,2)
 }
 for(let i=0;i<34;i++){
   const v=(beat+i*.021)%1;
   const x=842+v*(25+7*(i%5)),y=564-v*(68+i%6*19)+v*v*213;
   if(y>566)continue;
   g.fillStyle=i%3?'#a4f8ffc9':'#4dc3ff99';g.fillRect(Math.floor(x),Math.floor(y),2,2+i%3)
 }
 for(const side of [-1,1]){
   const x=746+side*99,lip=surfaceAt(x);
   shine(x,lip,31+6*Math.sin(beat*rad),'#65dbff52');
   for(let i=0;i<18;i++){
     const v=(beat+i*.173)%1;
     g.fillStyle=i%3?'#a1e6ffa8':'#ecffffbc';
     g.fillRect(Math.round(x+side*v*52),Math.round(lip+(i%6)-Math.sin(Math.PI*v)*(8+i%4)),3,2)
   }
 }
}
function millView(j){
 // Evening birds come in to roost just above the belfry.
 for(let i=0;i<7;i++){
   const t=T*.24+.12*i;
   const x=1580+Math.sin(t)*112,y=318+Math.cos(1.9*t)*10+i*2;
   const flap=1.1+Math.sin(12*T+i*4)*2,size=2.8+i%3;
   const tone=i%3?'#582252':'#ffd6aa';
   line(x-size,y-flap,x,y,tone,1.2);line(x,y,x+size,y-flap,tone,1.2)
 }
 // "The one with the blue shade." Once the apron is delivered the
 // workshop lamp comes on during the return from the loft. Keep it
 // shining when the player moves away from the window.
 if(j.linen!=='sent')return;
 const warm=clamp((local-.8)/1.7,0,1);
 if(!warm)return;
 g.save();g.globalAlpha=warm;
 shine(1592,383,16+2*Math.sin(T*4),'#1cbeffb8');
 g.fillStyle='#b3ffff';g.fillRect(1589,381,2,4);g.fillRect(1592,381,2,4);
 for(let i=0;i<8;i++){
   const d=Math.round(Math.sin(i+T*3)*3);
   g.fillStyle=i%2?'#5dcbffe0':'#acffffa6';
   g.fillRect(1588+d,395+i*4,6-i%3,1)
 }
 g.restore()
}

// The eight coloured lights move with the rose's brass hands. Their shafts
// pass through the gaps between spokes. Keep them behind the fighting plane.
function fullingGlass(angle){
 g.save();
 for(let k=0;k<8;k++){
   const a=angle+(k+1)*rad/8,dx=Math.cos(a),dy=Math.sin(a);
   shine(640-82*dy,115+82*dx,18,k%2?'#ffae3365':'#4cdfff68');
   const b=a+rad/16;
   if(Math.sin(b)<.16)continue;
   g.save();g.translate(640,115);g.rotate(b);
   g.globalAlpha=Math.sin(b)**1.65;
   const shaft=g.createLinearGradient(89,0,523,0);
   shaft.addColorStop(0,'#ffdc7c00');
   shaft.addColorStop(.28,k%2?'#7ce0ff19':'#ffcb5e24');
   shaft.addColorStop(1,'#ffc98700');
   poly([[89,-14],[523,-99],[523,49],[89,8]],shaft);
   poly([[89,-11],[523,-73],[523,-57],[89,-9]],shaft);
   poly([[89,14],[523,85],[523,92],[89,16]],shaft);
   g.restore()
 }
 // Wicks standing on both bronze candelabra. The most exposed flames
 // bow outwards when their trestle descends.
 for(const d of [-1,1]){
   const t=local+(d>0?4:0),h=pressHeight(t);
   const wind=clamp((h-pressHeight(t-.1))/22,0,1);
   for(const [u,y]of [[4,177],[20,165],[36,177],[46,187]]){
     const x=d<0?u:1280-u,phase=T*10+x;
     const s=2*Math.sin(phase)+1.6*Math.sin(phase*1.7);
     const tip=x+Math.sin(phase)+4*d*wind;
     shine(x,y,17+s,'#ff8c2449');
     poly([[x-2,y+1],[x-3,y-3],[tip,y-11+s],[x+2,y-3],[x+2,y+1]],'#ffa521c6');
     poly([[x-1,y],[tip,y-7+s*.5],[x+1,y]],'#fffcea')
   }
 }
 g.restore()
}
// Angular vibration after the stopping pawl catches. Fixed at both ends.
function fullingChain(x,y,t,side){
 const k=(t+1.05)%8,l=(t+5.11)%8;
 const a=Math.min(k,l),snap=a<.72?side*3*Math.sin(29*a)*(1-a/.72)**2:0;
 const depth=y-81;
 const sway=v=>x+snap*Math.sin((v-81)/depth*Math.PI);
 g.beginPath();
 for(let v=81;v<y;v+=29)g.lineTo(sway(v),v);
 g.lineTo(x,y+9);
 g.strokeStyle=ink;g.lineWidth=5;g.stroke();
 g.strokeStyle='#a96834';g.lineWidth=3;g.stroke();
 // Batch all the links in one path.
 g.beginPath();
 for(let v=(y%11)+86;v<y;v+=11){
   const u=sway(v);g.moveTo(u-1,v);g.lineTo(u+1,v-3)
 }
 g.strokeStyle='#f7bb61';g.lineWidth=1;g.stroke()
}
// Water under the trestles carries a pair of spreading waves from each
// landing. The clock of the press supplies the contact time across saves.
function fullingReflections(){
 g.save();
 for(let i=0;i<2;i++){
   const elapsed=(local+4*i+1.05)%8;
   if(elapsed>2.45)continue;
   const [l,r]=trestles[i];
   const strength=1-elapsed/2.45;
   for(let j=0;j<32;j++){
     const a=rad*(j+.5)/32,u=elapsed*176+18;
     const x=Math.round((l+r)/2+Math.cos(a)*u);
     const y=Math.round(685+elapsed*7+Math.sin(a)*u*.058);
     g.fillStyle=j%3?'#ffe49e':'#a6eeff';
     g.globalAlpha=strength*(.4+.27*Math.sin(T*12+j));
     g.fillRect(x,y,5+j%17,1.5);
     g.globalAlpha*=.52;g.fillRect(x,y+4,10,1)
   }
 }
 g.globalAlpha=1;
 // Glowing reflections break into moving pixels beneath each arch.
 for(const [i,x]of [90,255,420,593,778,1031,1191].entries()){
   for(let j=0;j<7;j++){
     const t=T*3.5+j*.59+i*11;
     const width=5+(9-j)*(.7+.5*Math.sin(t*1.3));
     const u=x+Math.sin(t)*6+Math.sin(t*2.31)*4;
     g.fillStyle=j%3?'#ffad437e':'#fff6a79c';
     g.fillRect(Math.round(u-width*.5),676+j*6,Math.floor(width),2)
   }
 }
 g.restore()
}

// The shoal holds station in the race while the wheel drives it. With
// the sluice closed the same fish glide. Displace them gently ahead of
// the swimmer's chest. The running shaft and room time survive a reload.
function raceFish(j){
 // Fine air in the strong rising current shows where to kick for the far
 // landing. Keep it separate from the simulation's buoyant bubble objects.
 if(!j.brake)for(let i=0;i<36;i++){
   const t=(j.axle*.79+i*.38197)%1;
   const x=Math.round(665+207*t+i*17%57),y=Math.round(680-i*11%46-17*t-103*t**5);
   if(y<surfaceAt(x)+2)continue;
   g.fillStyle=i%3?'#78ebff62':'#c9faff9c';
   g.fillRect(x,y,1+i%2,Math.round(1+t**3*3))
 }
 for(let i=0;i<7;i++){
   const t=local*.27+j.axle*.46+i*.128;
   const x=783+Math.sin(t)*(222+i*9),y=631+23*Math.sin(t*2.4+i*2.1)+8*Math.cos(T*1.2+i);
   const dx=x-hero.x-hero.vx*.06,dy=y-hero.y+hero.h*.5;
   const range=Math.sqrt(dx*dx+dy*dy+900);
   const scatter=clamp((208-range)/175,0,1)**2;
   const direction=Math.cos(t);
   const width=clamp(5*direction,-1,1);
   const tail=Math.sin(t*18+local*3+i)*3.4;
   const u=clamp(x+scatter*dx*119/range,458,1116);
   const v=clamp(y+scatter*(dy*78/range+(i%2?22:-22)),Math.max(585,surfaceAt(u)+12),678);
   // Follow the slope of the same field sampled by swimming, wakes and
   // the cup. The fish turn up through the jet as it lifts their snouts.
   const [,currentY]=current(u,v),pitch=clamp(currentY*.00125,-.7,.7);
   const k=.6+i%4*.13;
   g.save();g.translate(Math.round(u),Math.round(v));g.rotate(width*pitch);g.scale(width*k,k);
   // Paired silver fins and the narrow line of light down the flank.
   poly([[-9,0],[-17,tail-5],[-15,tail],[-18,tail+5]],'#358aac');
   poly([[-12,0],[-5,-4],[1,-5],[9,-2],[13,0],[6,3],[-3,3]],'#0d405e');
   poly([[-6,-3],[1,-7],[0,-4],[9,-2],[1,0]],'#329dbc');
   poly([[-11,0],[4,-1],[11,0],[6,2],[0,2]],'#8dd5d9');
   g.fillStyle='#ffe3a7';g.fillRect(6,-2,2,1);g.restore()
 }
}

// A worker brings linen up the little stone stair, then carries the
// lantern down alone. Plant one boot on each tread while the other
// swings over it. The line of washing hangs in front of this passage.
function stairRounds(){
 const phase=T%17,up=phase<8;
 const t=(up?phase:phase-8)/(up?.54:.42);
 if(t>=8)return;
 const face=up?1:-1,x=up?308:412,y=up?169:117;
 const step=Math.floor(t),p=t-step;
 const rise=face*6.5;
 const px=x+face*13*t,py=y-rise*t-Math.sin(p*Math.PI)*1.4;
 const coat='#151334',fold='#3f2f54',rim='#db8651';
 g.save();
 g.globalAlpha=clamp(Math.min(t,8-t)*1.45,0,1);
 g.translate(Math.round(px),Math.round(py));g.scale(face,1);
 for(let leg=0;leg<2;leg++){
   const lifting=step%2===leg,stride=lifting?-Math.cos(p*Math.PI):0;
   const h=stride-p,u=13*h;
   const v=-rise*h+(lifting?-6:1.4)*Math.sin(Math.PI*p);
   const knee=3+u*.4;
   line(0,-15,knee,-9+.5*v,coat,4);
   line(knee,-9+.5*v,u,v,leg?fold:coat,3);
   line(u-1,v,u+4,v,coat,3);line(u+1,v-1,u+4,v-1,rim,1)
 }
 poly([[-6,-10],[-4,-24],[1,-30],[6,-26],[4,-19],[7,-11]],coat);
 poly([[-3,-13],[-1,-25],[4,-26],[2,-20],[4,-12]],fold);
 line(-4,-18,4,-18,'#b85836',2);
 if(up){
   // A wicker back pannier with the rolled white cloth showing.
   poly([[-14,-27],[-3,-27],[-4,-16],[-11,-17]],'#733f3a');
   for(let i=0;i<3;i++)line(-13+i,-26+i*4,-4,-26+i*4,'#b67543',1);
   poly([[-14,-28],[-12,-31],[-7,-30],[-4,-32],[-2,-28]],'#d9c1b1')
 }
 const swing=2*Math.sin(4*T),lamp=14+swing;
 line(3,-25,7,-19,fold,3);line(7,-19,13,-22,coat,3);
 g.fillStyle='#b57155';g.fillRect(11,-23,3,3);
 line(13,-21,lamp,-16,'#c79153',1);
 shine(lamp,-13,14,'#ff90118e');
 g.fillStyle='#ff9831';g.fillRect(lamp-2,-17,5,7);
 g.fillStyle='#fffab4';g.fillRect(lamp,-16,2,5);
 g.fillStyle=coat;g.fillRect(-1,-34,7,8);
 g.fillStyle='#b5795b';g.fillRect(4,-33,3,5);
 g.fillStyle='#ffd996';g.fillRect(6,-32,2,2);
 line(-4,-34,8,-34,'#69354a',2);line(-1,-36,5,-36,'#b06b58',2);
 g.restore()
}
