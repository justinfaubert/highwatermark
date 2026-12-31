// Source coordinates in three unscaled paintings. The elbow, wrist, palm
// and suspension ring are landmarks. Keep optical zoom out of the pose math.
const proofPlayers={
 celia:{src:'assayCelia',x:680,y:554,s:.0965,base:[430,1527],neck:[433,228],
   elbow:[641,475],wrist:[788,339],grip:[854,327],catch:.92,
   head:'M210 0H660V248L520 244L483 242Q419 253 377 228L210 269Z',
   eye:[518,142]},
 silvio:{src:'assaySilvio',x:673,y:557,s:.1015,base:[410,1526],neck:[361,192],
   elbow:[667,465],wrist:[837,344],grip:[900,334],catch:.9,
   head:'M212 0H600V252L423 229Q358 198 305 214L203 213Z',
   eye:[464,131]},
 grip:{src:'assayGrip',x:673,y:557,s:.1015,base:[410,1526],neck:[361,192],
   elbow:[634,478],wrist:[756,383],grip:[781,347],
   head:'M200 0H600V244L422 227Q357 210 290 208L183 202Z',eye:[465,133]},
 roque:{src:'roque',x:780.68,y:548.6,s:.109,base:[570,1528],neck:[580,235],
   elbow:[300,519],wrist:[164,516],grip:[47,547],catch:0,
   head:'M301 0H802V223L702 226L633 201Q588 221 568 271L490 292L336 289Z',
   arm:'M0 399H241L253 478Q298 458 325 511Q340 542 323 575L266 578L245 609H0Z',eye:[497,175]}
};
function proofJoint(pt,[x,y],r){
 const c=Math.cos(r),s=Math.sin(r),u=pt[0]-x,v=pt[1]-y;
 return [x+c*u-s*v,y+s*u+c*v]
}
function proofGrip(m,angle,tilt){
 const [u,v]=proofJoint(proofJoint(m.grip,m.wrist,tilt-angle),m.elbow,angle);
 return [m.x+(u-m.base[0])*m.s,m.y+(v-m.base[1])*m.s]
}
function proofMaster(){
 const a=proofPlayers[which],b=proofPlayers.roque;
 const [x,y]=proofGrip(a,a.catch,0),[u,v]=proofGrip(b,0,0);
 return {...b,x:b.x+x-u,y:b.y+y-v-13}
}
function proofPose(name,angle,nod,tilt=0){
 const master=name==='roque',m=master?proofMaster():proofPlayers[name],image=art[m.src];
 const turn=([x,y],r)=>{g.translate(x,y);g.rotate(r);g.translate(-x,-y)};
 function part(cuts,invert,x=0,y=0){
   const path=new Path2D();
   if(invert)path.rect(-20,-20,1064,1580);
   for(const cut of cuts)path.addPath(new Path2D(cut));
   g.save();g.translate(x,y);g.clip(path,'evenodd');g.translate(-x,-y);
   g.drawImage(image,0,0);g.restore()
 }
 g.save();g.translate(m.x,m.y);g.scale(m.s,m.s);g.translate(-m.base[0],-m.base[1]);
 // Extend the stationary paint just under each turning edge.
 if(!master){
   proofArm(m,image,angle,tilt);
   const arm=name==='celia'?'M586 277H1060V535H589L553 442L568 408L572 347Z':'M559 273H1060V540H553L539 470Z';
   const body=[m.head,arm];
   if(oldExposures)part(body,true,0,-3);
   else if(name==='celia')proofCelia(part,m,angle,body);
   else proofSilvio(part,m,angle,body)
 }
 g.save();turn(m.neck,nod);
 if(!master&&name!=='celia'&&!oldExposures&&flags.coast!==1){
   g.save();g.clip(new Path2D('M155 0H650V237H329Q291 215 254 207L155 213Z'));
   part([m.head],false,0,6);g.restore()
 }else part([m.head],false,0,6);
 const [ix,iy]=m.eye;
 const blink=(T+(master?.25:1.35))%(master?5.53:4.35);
 if(blink<.14){
   g.save();g.translate(ix,iy);g.scale(master?-1:1,Math.sin(blink*Math.PI/.14));
   g.fillStyle=master?'#ac502d':'#d56230';g.beginPath();g.ellipse(-2,-2,12,6,.31,0,rad);g.fill();
   g.strokeStyle='#311224';g.lineWidth=3;g.beginPath();g.moveTo(-16,-5);g.quadraticCurveTo(-3,7,11,4);g.stroke();g.restore()
 }
 if(master||name==='celia'){
   const f=Math.max(0,Math.sin(T*1.34+(master?0:1.3)))**22;
   if(f>.02){g.save();g.globalAlpha*=f;star(master?432:442,master?85:170,9,'#ffed9d');g.restore()}
 }
 g.restore();
 if(master){
   // Roll the cuff over the forearm. A small area of skin under the lip
   // of the sleeve prevents a split when the hand drops below the elbow.
   g.save();g.beginPath();g.ellipse(296,520,44,52,-.68,0,rad);g.clip();
   g.drawImage(image,224,489,58,67,244,454,107,137);g.restore();
   g.save();turn(m.elbow,angle);part([m.arm],false,0,0);g.restore();
   part([m.head,m.arm],true)
 }
 g.restore();
 return proofGrip(m,angle,master?angle:tilt)
}
function proofShell(x,y,h,swing=0){
 const k=h/488;
 g.save();g.translate(x,y);g.rotate(swing);g.scale(k,k);
 g.drawImage(art.bench,749,548,452,551,-226,-53,452,551);
 shine(-21,265,96,'#64eaff75');
 const a=.24+.76*(.5+.5*Math.sin(T*2.7))**6;
 g.globalAlpha*=a;star(-62,195,29,'#fbffef');g.restore()
}
function proofDialArt(x,y,d){
 const k=d/710;
 g.drawImage(art.bench,0,476,718,717,x-354*k,y-369*k,718*k,717*k)
}
function proofSign(){
 g.save();g.imageSmoothingEnabled=true;
 const angle=Math.sin(T*.93)*.04+.018;
 line(627,503,627,550,'#321829',4);line(625,505,625,551,'#f4b746',1);
 proofShell(627,541,44,angle);g.restore()
}
function proofCord(x,y,length,r){
 g.save();g.translate(x,y);g.rotate(.009*Math.sin(T*1.4));
 line(0,0,0,length-r,'#311628',r*.48);line(-r*.08,0,-r*.08,length-r,'#c88b32',r*.21);
 for(let i=2;i<length-r;i+=r*.42)line(-r*.2,i,r*.16,i-r*.1,'#ffe491',r*.087);
 for(const [c,w] of [['#30142a',.52],['#cf7b21',.32],['#ffd972',.11]]){
   g.beginPath();g.arc(0,length,r,0,rad);g.strokeStyle=c;g.lineWidth=r*w;g.stroke()
 }
 g.restore()
}
function proofSet(zoom=1){
 const k=1280/1672;
 g.save();g.scale(k,k);g.drawImage(art.assay,0,0);
 // The headland moves more slowly than the arch.
 g.save();g.clip(new Path2D('M250 675L250 466C250 180 663 164 663 467L663 675Z'));
 const delta=leftEdge()*.032-5+clamp((hero.x-329)*.069,-13,12);
 g.translate(456+delta,572);g.scale(1.12,1.12);g.translate(-456,-572);
 g.drawImage(art.assay,0,0);
 for(let i=0;i<94;i++){
   const x=268+i*71%389,t=i*2.7+T*2.19;
   g.fillStyle=i%3?'#ffeb9160':'#f4cdff90';
   g.fillRect(x+Math.sin(t)*8,595+(i*7%66)+Math.cos(t),2+9*(1+Math.sin(t)),1.6)
 }
 g.restore();
 const dusk=wardDusk(arc.journey.home);
 g.fillStyle='rgba(10,8,51,'+(.09+.22*dusk)+')';g.fillRect(0,0,1672,941);
 shine(962,440,190+7*Math.sin(T*2.64),'#ffae213e');
 shine(1147,227,60+12*Math.sin(T*.92),'#ffb62672');
 for(let i=0;i<19;i++){
   const t=(i*37+T*(20+i*.91))%121;
   g.fillStyle='#aefff5b0';g.fillRect(1407+i*23%40+3*Math.sin(i+t*.16),494-t,2+i%3,2+i%3)
 }
 g.restore();
 proofCord(329,45,390,11);
 // A pair of stays carries the register out from the jamb.
 for(const c of ['#21102d','#c98931']){
   const n=c==='#21102d'?9:4;
   line(501,375,388,375,c,n);line(490,318,396,375,c,n)
 }
 proofDialArt(390,383,56);
 const pos=arc.journey.home.assay.work;
 const theta=2.38+4.67*(pos?.needle||0);
 line(390,383,390+15*Math.cos(theta),383+15*Math.sin(theta),'#ffedb1',1.7);
 for(let i=0;i<26;i++){
   const a=i*4.7+T*.73;
   g.fillStyle='#ffeda667';g.fillRect(661+(i*137%151)+9*Math.cos(a),383+(i*79+T*11)%117,.75,.85)
 }
 if(zoom>1){
   const alpha=clamp((zoom-1)/6,0,1);
   g.fillStyle='rgba(13,6,39,'+alpha*.35+')';g.fillRect(0,0,1280,720)
 }
}
function proofPair(w){
 const m=proofPlayers[which],a=arc.journey.home.assay;
 const give=w?.id==='give',home=w?.id==='look',lift=settle01(w?.lift||0);
 // Offer / settle / pass back. Both hands have a short common tangent
 // through the contact. Only one copy of the brass is ever on the stage.
 const meet=settle01((w?.reach||0)/.94);
 const inspect=give&&w.first,s=w?.settle||0;
 const taken=inspect?settle01((s-.58)/.4):settle01((s-.08)/.84);
 const check=inspect?settle01((s-.03)/.19)*(1-settle01((s-.33)/.2)):0;
 const wait=1-meet,pocket=give&&!w.first;
 const float=Math.sin(T*2.19);
 const show=home?1:pocket?wait:taken;
 const touch=meet-taken;
 const offer=(give?0:wait)+taken*(pocket?1:0);
 const tilt=-.09*lift+.018*float*(1-touch);
 const r=m.catch*meet+(give?.2:1.39)*wait+.34*check+.027*float*(1-touch)-
   taken*(pocket?-.22:.76)-lift*.23;
 const angle=-.56*(1-touch)+offer*.53+.37*check+.014*Math.cos(T*1.43)*(1-touch);
 const [x,y]=proofPose('roque',angle,.041*Math.cos(T*1.6)-.075*touch);
 // The worktop conceals his boots. The other actor stands on the
 // audience side of the rail. No extra axis in the platform simulation.
 g.save();g.translate(716,464);g.drawImage(art.bench,0,0,1254,474,0,0,239,90.34);g.restore();
 if(w){
   g.fillStyle='#10071d78';g.beginPath();g.ellipse(680,554,26,3,0,0,rad);g.fill();
   const [px,py]=proofPose(which,r,.034*Math.sin(T*1.77)+.076*touch-.083*lift,tilt);
   if(give?w.done&&(!w.first||s<.56):!w.done)proofShell(x,y,13,.026*Math.sin(T*4.18)*(1-touch));
   else proofShell(px+13*Math.sin(tilt),py-13*Math.cos(tilt),13,tilt);
   if(show>.75&&lift>.48)shine(px,py-6,13*lift,'#36c9ff68')
 }else if(!a.loan)proofShell(x,y,13,.033*Math.sin(T*3.2))
}
function proofRoom(){
 g.save();g.translate(-leftEdge(),0);g.imageSmoothingEnabled=true;
 proofSet();proofPair(null);g.restore()
}
function proofForeground(){
 // The near piles and chain run over the bay between the floorboards.
 const offset=leftEdge()*.21+clamp((hero.x-600)*.044,-22,22);
 g.save();g.imageSmoothingEnabled=true;
 for(const x of [-47-offset,1275-offset*.25]){
   g.drawImage(art.assay,25,770,71,157,x,576,75,171);
   g.fillStyle='#0907269c';g.fillRect(x,576,75,171)
 }
 g.restore()
}
function proofNotice(w,text,sub){
 const width=frameWidth();
 const shade=g.createLinearGradient(0,587,0,719);
 shade.addColorStop(0,'#06042300');shade.addColorStop(.6,'#09051dcc');shade.addColorStop(1,'#05051df5');
 g.fillStyle=shade;g.fillRect(0,587,width,134);
 pix(text,width/2,645,2,gold);write(sub,width/2,686,20,cream,'center',width-80)
}
function proofClose(){
 const a=arc.journey.home.assay,w=a.work;
 if(!w||w.t<0)return false;
 const k=settle01(w.close),width=frameWidth(),key=wasTouch?'Use':controller?'Y':'E';
 if(w.id==='line'){
   if(k<.5)return false;
   proofLineScene(a,w,key);
   if(k<1){g.fillStyle='rgba(8,4,28,'+2*(1-k)+')';g.fillRect(0,0,width,720)}
   return true
 }
 // Track the eye line. Down pulls back to a planted, full-length two-shot.
 const far=settle01(w.zoom),lift=settle01(w.lift);
 const lens=nearView.lens();
 const size=lerp(lerp(width===960?6.08:6.62,width===960?8.45:9.61,lift),3.6,far);
 const z=lerp(lens.z,size,k);
 const x=lerp((width/2-lens.dx)/lens.z,lerp(729,700,lift),k),y=lerp((360-lens.dy)/lens.z,lerp(432+lift,478,far),k);
 g.save();g.imageSmoothingEnabled=true;
 g.translate(width/2,360);g.scale(z,z);g.translate(-x,-y);
 // Wall, figures and lens are at three different distances.
 g.save();g.translate(x,y);g.scale(1-.11*k,1-.11*k);g.translate(-x,-y);
 proofSet(z);g.restore();
 proofPair(w);g.restore();
 if(mode==='play'&&k>.83){
   const action=w.id==='give'?'pass it back':'take the glass';
   const next=w.id==='give'?(w.first?w.settle<.56?'Both pins home.  Keep her.':'12 G  /  Tideglass fitted':'6 G  /  Paid in full'):w.id==='look'?'A crescent in the rim':'Two pins  /  The line is under the arch to the left';
   g.save();g.globalAlpha=1-settle01((Math.max(lift,far)-.84)/.16);
   proofNotice(w,w.done?next:!w.armed?'Release '+key+' to begin':'Hold '+key+' to '+action,
     w.done?(w.id==='give'&&!w.first?'More work next watch.':'Up to catch the light')+'     ·     Down for a wider view     ·     '+key+' to leave':
     'Down for a wider view     ·     Move to step away');g.restore()
 }
 return true
}
function proofLineScene(a,w,key){
 const width=frameWidth(),cx=width-203,cy=320;
 if(which==='celia')assayPull.draw(g,width,w.pull,T,w.returning);
 else{
   g.save();g.imageSmoothingEnabled=true;
   const scale=Math.max(width/art.arsenal.width,720/art.arsenal.height);
   g.drawImage(art.arsenal,0,720-art.arsenal.height*scale,art.arsenal.width*scale,art.arsenal.height*scale);
   g.fillStyle='#0907298a';g.fillRect(0,0,width,720);
   const s=(width-368)/94;
   g.translate((width-368)/2,42);g.scale(s,s);g.translate(-678,-402);
   const angle=.014+w.pull*.91,tilt=angle*.34;
   const [x,y]=proofGrip(proofPlayers.grip,angle,tilt);
   proofCord(x+3,350,y-350,3.35);
   proofPose('grip',angle,.021+.104*w.pull+.018*Math.sin(T*2),tilt);
   g.restore()
 }
 g.save();g.imageSmoothingEnabled=true;
 proofDialArt(cx,cy,364);
 g.translate(cx,cy);
 const [l,r]=proofBand(a),theta=t=>(.76+1.48*t)*Math.PI;
 const inside=w.needle>=l&&w.needle<=r;
 for(let i=0;i<=40;i++){
   const k=i/40;
   g.save();g.rotate(theta(k));line(97-(i%5?0:9),0,104,0,'#f4ce8e',i%5?1.4:3);g.restore()
 }
 if(!w.done){
   g.beginPath();g.arc(0,0,97,theta(l),theta(r));
   g.strokeStyle=inside?'#fcffca':'#ffac35';g.lineWidth=11;g.stroke()
 }
 for(let i=0;i<2;i++){
   const x=26*i-13;
   g.fillStyle=i<a.marks?'#ffe791':'#0e1036';g.beginPath();g.arc(x,56,7,0,rad);g.fill();
   g.strokeStyle=gold;g.lineWidth=2;g.stroke()
 }
 g.save();g.rotate(theta(w.needle));
 g.fillStyle=inside?'#ffffde':'#ff745e';g.beginPath();g.moveTo(-21,0);g.lineTo(-4,-5);g.lineTo(108,0);g.lineTo(-4,5);g.fill();g.restore();
 g.beginPath();g.arc(0,0,8,0,rad);g.fillStyle=gold;g.fill();
 g.restore();
 pix(w.done?'SEALED':a.marks?'DEEP':'SHALLOW',cx,91,3,gold);
 pix(a.marks+' / 2',cx,542,2,cream);
 const verdict=w.done?'Both pins set':!w.armed?'Release '+key+' to begin':w.ready?inside?'Let go now':'Release in the gold':w.pull?'Let the line rise':w.flash<-.12?'Missed  /  Try again':'Hold '+key+' to pull';
 proofNotice(w,verdict,w.done?'Take it to Roque under the green lamp.     '+key+' to leave':'Let go while the needle is in the gold.     Move to leave.')
}
