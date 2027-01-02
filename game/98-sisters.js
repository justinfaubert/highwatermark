// The two-shot establishes Celia on the left, Birdy on the right.
// The stem changes hands once. A plate owns its light and its camera,
// the action clock owns the contact, including during a very early tap.
const roofPear=(()=>{
 let beat,age,side,focus,speed,extra,entry,startX,travel;
 const ease=(a,b,x)=>smooth01((x-a)/(b-a));
 const touch=.403,carry=.54,reverse=.932;
 function cut(next){beat=next;age=0}
 function begin(glove){
   extra=glove;side=1;focus=.5;speed=0;entry=0;travel=0;cut('pair');
   tale.act='pear';tale.t=0;tipTime=toastTime=0;setMode('tale')
 }
 function next(){
   tale.act=null;
   if(extra.length)say(extra);
   else setMode('play')
 }
 function take(){
   if(beat!=='choose')return;
   entry=age;startX=focus;travel=Math.max(0,(.5-age)*.6,abs(startX-side)*.23);
   cut('reach');arc.journey.pear=side?'tip':'stem'
 }
 function point(x){
   if(beat==='choose'){side=Number(x>frameWidth()/2);take()}
   else press.add('use')
 }
 function step(dt){
   age+=dt;tale.t+=dt;
   if(any('pause','dash')){extra=[];next();return}
   if(beat==='pair'){
     if(age>2.48||confirm()&&age>.38)cut('choose');
     return
   }
   if(beat==='choose'){
     if(hit('left'))side=0;
     if(hit('right'))side=1;
     // A little braking distance when she changes her mind halfway.
     speed+=((side-focus)*441-42*speed)*dt;
     focus+=speed*dt;
     if(confirm()&&age>.12)take();
     return
   }
   if(beat==='reach'){
     const u=age-travel;
     focus=lerp(startX,side,ease(0,travel+.22,age));
     if(u>=touch&&u-dt<touch)beep('breadBoard');
     if(u>=reverse){cut('look');beep('tearRind')}
     return
   }
   if(age>2.56||confirm()&&age>.39)next()
 }
 function shot(key,cx,cy,z,fn){
   const im=openingLight.get(key),{x,y,s}=taleLook(im,cx,cy,z);
   g.save();g.translate(x,y);g.scale(s,s);g.drawImage(im,0,0);
   fn(im);g.restore()
 }
 function harbour(t,left,top,w,h){
   for(let i=0;i<44;i++){
     const d=Math.sin(t*(1.7+i%4*.57)+i*4.8);
     if(d>.4){
       g.fillStyle='rgba(255,201,143,'+((d-.4)*.88)+')';
       g.fillRect(left+(i*73)%w,top+(i*17)%h,3+i%8,1.5)
     }
   }
 }
 function lamp(x,y,t){
   const r=g.createRadialGradient(x,y,5,x,y,460);
   r.addColorStop(0,'rgba(255,167,60,'+(.105+Math.sin(t*8.7)*.032+Math.sin(t*15)*.015)+')');
   r.addColorStop(1,'rgba(255,130,42,0)');
   g.globalCompositeOperation='lighter';g.fillStyle=r;g.fillRect(x-460,y-460,920,920);
   g.globalCompositeOperation='source-over'
 }
 // Each blink uses five full registered exposures. Only the two endpoints
 // are separate paintings. The middle three travel with the entire face,
 // the bite, the harbour and the loose hair, even through the camera push.
 function glance(t){
   const close=ease(.08,2.6,age);
   const start=side?.27:.135,again=side?1.78:1.51;
   const open=ease(start,start+.17,age)*(1-ease(again,again+.094,age)+ease(again+.15,again+.285,age));
   const f=Math.round(4*open);
   const key=side?'pearAnswer':'pearCelia',rest=side?'pearPause':'pearRest';
   const plate=openingLight.get(f===0?rest:key);
   const roll=f>0&&f<4&&openingLight.get(side?'pearLiftTesa':'pearLiftCelia');
   const {x,y,s}=side?taleLook(plate,lerp(907,1000,close),418,1.035+.107*close):
     taleLook(plate,lerp(755,676,close),405,1.025+.1*close);
   g.save();g.translate(x,y);g.scale(s,s);
   const {width:w,height:h}=plate;
   if(roll)g.drawImage(roll,((f-1)%2)*w,f===3?h:0,w,h,0,0,w,h);
   else g.drawImage(plate,0,0);
   if(side){harbour(t,497,263,213,40);lamp(1580,305,t)}
   else{harbour(t,865,499,224,36);lamp(90,594,t)}
   g.restore()
 }
 // The knife is a perch if the player waits. Hand movement spooks the
 // moth, including if the player catches it before it has settled.
 function moth(t,reach){
   if(!art.lampMoth)return;
   const air=1-ease(.1,1.64,t),fly=ease(.01,.77,reach),lift=Math.max(air,fly);
   const x=811+air*(-603+104*Math.sin(t*7))+245*fly;
   const y=216-air*(93+71*Math.sin(t*8.2))-336*fly+8*lift*Math.sin(t*29);
   const frame=lift>.02?Math.floor((t*5%1)*32):32+Math.floor((t*.38%1)*32);
   const [sx,sy,w,h,dx,dy]=mothCut[frame];
   g.save();g.translate(x,y);g.rotate(-.13+.31*lift*Math.sin(t*6));
   g.shadowColor='#14041fb0';g.shadowBlur=3+lift*9;g.shadowOffsetY=5+lift*8;
   g.drawImage(art.lampMoth,sx,sy,w,h,dx,dy,w,h);g.restore()
 }
 // Contours follow the cut fruit including the tip, stem and bruise.
 const stemBed=new Path2D('M349 205 Q385 201 481 204 L519 299 L476 304 Q445 239 391 235 L362 261 Q344 253 349 205Z');
 const halves=[
   new Path2D('M509 298 Q533 270 588 303 C689 367 642 343 728 388 Q827 424 824 514 C836 582 739 665 646 670 C529 679 395 617 429 473 L443 361 Q451 308 487 299 Q438 205 370 247 Q341 239 370 216 Q452 187 509 298Z'),
   new Path2D('M1148 368 Q1202 347 1217 425 C1252 533 1206 631 1076 659 Q1023 671 992 653 L979 666 L975 642 L951 647 L968 628 Q926 602 938 559 C887 462 1108 354 1148 368Z')
 ];
 // The thumb turns about its saddle before taking the fruit's weight.
 // The seam falls within the palm, under the crease of the thumb pad.
 const thumb=new Path2D('M72 548 H342 L365 798 L322 874 L322 944 H72Z');
 const palm=new Path2D('M0 0 H1102 V1427 H0 V1001 H313 V552 H0Z');
 function grasp(curl){
   const im=art.reachPear;
   if(!curl){g.drawImage(im,0,0);return}
   g.save();g.clip(palm);g.drawImage(im,0,0);g.restore();
   g.translate(315,873);g.rotate((side?.22:.154)*curl);g.translate(-315,-873);
   g.clip(thumb);g.shadowColor='transparent';g.drawImage(im,0,0)
 }
 // The hand and fruit travel as one rigid pair from the moment of lift.
 function insert(t){
   const u=beat==='reach'?age-travel:0;
   const time=beat==='reach'?entry+age:age,enter=ease(.02,.64,time);
   const land=ease(0,touch,u),curl=ease(touch,carry,u),lift=ease(carry,reverse+.1,u);
   const x=lerp(620,1074,focus),z=1+.036*enter+.05*land-.026*lift;
   shot('pearHands',lerp(836,x,.24*enter),508,z,im=>{
     harbour(t,706,87,173,52);lamp(100,295,t);moth(time,u);
     const y=lerp(479,516,focus);
     g.save();
     if(lift>0){
       // Keep the contact point over the original fruit. The camera sees
       // more of the face as the hand raises it towards the viewer.
       if(!side){
         // The stem clears the stone and the corner of the towel.
         g.save();g.clip(stemBed);
         g.drawImage(im,517,214,97,69,426,238,97,69);
         g.save();g.translate(0,408);g.scale(1,-1);
         g.drawImage(im,334,151,186,56,334,151,186,56);g.restore();
         g.drawImage(im,301,219,51,62,338,204,51,62);
         g.restore()
       }
       // Lamplight on the left casts the rising pear's shadow across
       // the fold, farther to the right and softer as it leaves the cloth.
       g.save();g.translate(8+lift*86,9+lift*42);
       g.fillStyle='#2f0a2533';g.shadowColor='#18051b';
       g.shadowBlur=8+lift*29;g.globalAlpha=ease(0,.28,lift);
       g.fill(halves[side]);g.restore();
       g.translate(x+lift*7,y+lift*12);g.rotate((side?-.075:.046)*lift);
       g.scale(1+.33*lift,1+.33*lift);g.translate(-x,-y);
       g.save();g.clip(halves[side]);g.drawImage(im,0,0);g.restore()
     }
     const handX=x+lerp(42,-34+7*focus,land)-curl*4;
     const handY=lerp(1016,662,enter)+(y-479)*.53-land*311+curl*9+Math.sin(t*3.5)*3*(1-land);
     g.translate(handX,handY);g.rotate(.05+focus*.09-.2*land+.079*curl);
     const k=.568-.016*land-.033*focus;
     g.scale(k,k);g.shadowColor='#260a2088';g.shadowOffsetX=19-13*land;g.shadowOffsetY=15-10*land;g.shadowBlur=19-14*land;
     g.translate(-311,-150);grasp(curl);g.restore()
   })
 }
 function paint(fw,t){
   g.save();
   if(beat==='pair'){
     shot('twoSisters',820,411,1.01+.073*ease(.03,2.61,age),()=>{
       harbour(t,645,552,195,25);lamp(80,676,t);
     });
     taleBlack(.84*(1-smooth01(age/.22)))
   }else if(beat==='look'){
     glance(t);taleBlack(ease(2.28,2.56,age))
   }else{
     insert(t);
     if(beat==='choose'&&age>4){
       g.save();g.globalAlpha=smooth01((age-4)/.43);
       g.fillStyle='#15091ee8';g.fillRect(fw/2-194,639,388,44);
       pix(wasTouch?'Touch a piece':controller?'<   A   Take   >':'<   E   Take   >',fw/2,661,2,cream);
       g.restore()
     }
   }
   g.restore()
 }
 return {begin,point,step,paint}
})();
