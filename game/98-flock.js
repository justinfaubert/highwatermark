// The two flights of the swifts. On the hill, the near rank comes round
// and doubles over the distant one. From the bell the same birds are small,
// and answer a stroke before the lights on the far shore come on.
//
// All poses can be sampled at an arbitrary instant of game time. A change
// of lens, pause, save or repeated render cannot change the flight.
const roofSwifts=(()=>{
 const {sin,cos,PI,round}=Math, tau=2*PI;
 let sheet,sky;
 const birds=Array.from({length:330},(_,i)=>({
   phase:tau*((i*.618034)%1),speed:4.2+(i*.43)%1.8,
   spread:sin(i*72.145)*.6+cos(i*31.709)*.4,
   lift:sin(i*11.273)*.52+cos(i*8.371)*.48,
   size:.86+.25*((i*.75487)%1)
 }));
 // Primaries trail the wrist on the upstroke. The foreshortened wing
 // comes forward as they bank, and a few beats end in a long glide.
 function plumage(){
   const tones=["#100a24","#281336","#744167","#c67e85","#f6bc96","#ffecd9"];
   const cv=document.createElement('canvas');cv.width=20*28;cv.height=26*7*tones.length;
   const pen=cv.getContext('2d');
   for(let row=0;row<7*tones.length;row++)for(let frame=0;frame<20;frame++){
     const a=frame*tau/20,tilt=(row%7-3)*.21;
     const beat=sin(a),sweep=cos(a),wrist=beat*3.2-1;
     const tip=beat*6.5-2.6*sweep;
     pen.save();pen.translate(28*frame+14,26*row+13);pen.rotate(tilt);
     pen.fillStyle=tones[Math.floor(row/7)];
     for(const d of [-1,1]){
       const reach=d*10*(1-.19*abs(beat)+.26*d*tilt);
       pen.beginPath();pen.moveTo(0,-.5);
       pen.quadraticCurveTo(reach*.41,wrist-4.1,reach,tip);
       pen.quadraticCurveTo(reach*.45,wrist+.6,0,2);pen.fill()
     }
     pen.beginPath();pen.ellipse(0,0,1.95,2.4,0,0,tau);pen.fill();
     pen.beginPath();pen.moveTo(-1,1);pen.lineTo(-2,3.3);
     pen.lineTo(0,2.3);pen.lineTo(2,3.3);pen.lineTo(1,1);pen.fill();
     if(row>=7){pen.fillStyle='#edaa80';pen.fillRect(-1,-1.8,2,1.2)}
     pen.restore()
   }
   return cv
 }
 function swift(b,x,y,span,roll,t,tone=0){
   const flap=Math.min(6,(t*b.speed+b.phase)%9);
   const stroke=Math.floor(flap*20)%20;
   const row=round(3+clamp(roll,-1,1)*3)+7*(tone||Number(b.lift>.46));
   const k=b.size*span/20;
   g.drawImage(sheet,stroke*28,row*26,28,26,snap(x-k*14),snap(y-k*13),k*28,k*26)
 }
 // An occluding sky layer over just the old ribbon of ink. Sample the
 // neighbouring sky at the same scale with two separable passes. Taking
 // the high colour then the low lets narrow silhouettes fall out, leaving
 // the sun, distant rain and broken edges of the cloud bank in register.
 // No pixel reads, so an external file:// plate works too.
 function hillSky(){
   const plate=paintedImage('roofsSwifts',townK);if(!plate)return;
   const w=706,h=224;
   let from=document.createElement('canvas'),to=document.createElement('canvas');
   for(const cv of [from,to]){cv.width=w;cv.height=h}
   from.getContext('2d').drawImage(plate,0,0);
   for(const op of ['lighten','darken'])for(const horizontal of [true,false]){
     const p=to.getContext('2d');p.globalCompositeOperation='copy';p.drawImage(from,0,0);
     p.globalCompositeOperation=op;
     for(let v=-3;v<=3;v++)if(v)p.drawImage(from,horizontal?v:0,horizontal?0:v);
     [from,to]=[to,from]
   }
   const p=to.getContext('2d');p.clearRect(0,0,w,h);
   p.globalCompositeOperation='source-over';
   // Soften the estimated colour along the direction of the clouds.
   for(let i=0;i<11;i++){
     p.globalAlpha=1/(i+1);
     p.drawImage(from,(i%2?1:-1)*Math.ceil(i/2)*2,0)
   }
   p.globalAlpha=1;
   const fg=from.getContext('2d');
   // Keep the plate's fine grain wherever the estimate is close.
   fg.globalCompositeOperation='copy';fg.drawImage(to,0,0);
   fg.globalCompositeOperation='difference';fg.drawImage(plate,0,0);
   fg.globalCompositeOperation='copy';fg.filter='grayscale(100%) brightness(710%) contrast(900%)';
   fg.drawImage(from,0,0);
   p.globalCompositeOperation='multiply';p.drawImage(from,0,0);
   p.globalCompositeOperation='lighten';p.drawImage(plate,0,0);
   fg.globalCompositeOperation='source-over';fg.filter='none';fg.clearRect(0,0,w,h);
   fg.beginPath();
   for(const [x,y] of [[0,37],[100,19],[222,41],[420,145],[514,115],[566,121],[658,165],
     [695,165],[695,198],[622,209],[532,167],[439,212],[300,210],[151,124],[0,117]])fg.lineTo(x,y);
   fg.clip();fg.drawImage(to,0,0);
   return from
 }
 function hill(){
   if(place!=='longRoofs3')return;
   sky??=hillSky();
   const t=T,l=leftEdge(),w=frameWidth();
   g.save();g.translate(-l,-scrollYpx);
   if(sky)g.drawImage(sky,0,0);
   g.imageSmoothingEnabled=true;sheet??=plumage();
   const arc=4.1+sin(t*.47)*.54;
   // The same building wind that rattles the tiles flattens the near
   // bank before the birds climb out again. It reaches the east first.
   const gustAge=gust.warn>0?.9-gust.warn:gust.blow>0?2.3-gust.blow:0;
   for(let i=0;i<birds.length;i++){
     const b=birds[i],q=i/birds.length;
     const turn=t*.59-q*arc+.045*sin(b.phase+t);
     const u=sin(turn),z=cos(turn),near=(1+z)*.5;
     const gustDip=sin(PI*clamp((gustAge-.36*(1-u))/1.58,0,1));
     const x=318+(337+26*b.spread)*u+18*sin(t*.45)-44*gustDip;
     if(x<l-10||x>l+w+10)continue;
     const wave=3.6*turn-t*.79;
     const axis=145-42*z+22*sin(wave)+10*sin(2*wave+1.9*t)+gustDip*(34*near-10);
     const y=axis+(19+33*near)*b.lift+4*sin(t*2+b.phase);
     const roll=.88*u+.33*sin(wave)+.2*b.spread;
     swift(b,x,y,5+7*near,roll,t)
   }
   g.restore()
 }
 function bells(j){
   const t=T,age=t-j.strokeAt;
   const lift=j.rung?0:28*sin(PI*clamp(age/1.22,0,1));
   const center=1176+95*sin(t*.37),level=211+19*sin(t*.59)-lift;
   const glance=settle01((age-.97)/.61);
   g.save();g.imageSmoothingEnabled=true;sheet??=plumage();
   for(let i=0;i<255;i++){
     const b=birds[i],q=i/255,theta=t*.63+tau*q+.06*b.spread;
     const u=sin(theta),z=cos(theta),wave=theta*3+t*.75;
     const pupil=i%4===0,r=27*Math.sqrt(q);
     const x=center+((pupil?118:266)+37*b.spread)*u;
     const y=level+24*z+27*sin(wave)+11*sin(2*wave)+b.lift*29;
     // The two banks separate above six windows. The inner rank turns
     // toward the answering lamp beneath the water, then lets go.
     const at=age-.15*(1-u)-.05*b.spread;
     const eye=j.rung?settle01(at/.98)*(1-settle01((at-1.73)/2.4)):0;
     const aimX=1176+(pupil?sin(b.phase+t*1.9)*r+14*glance:158*u+17*b.spread);
     const aimY=211+(pupil?cos(b.phase+t*1.9)*r+13*glance:54*z*abs(z)+10*b.lift);
     const h=lerp(y,aimY,eye);
     const rim=clamp(b.spread+.44*sin(b.phase+t*3)+(206-h)/44-.12,0,1);
     swift(b,lerp(x,aimX,eye),h,9.4+1.1*z,u+.25*sin(wave),t,pupil?0:round(5*rim))
   }
   g.restore()
 }
 return {hill,bells}
})();
