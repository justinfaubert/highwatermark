// The boat in the watchmaker's window. In the street it fits between
// two mullions. Up close there are two capstans, a spring with backlash,
// and two wooden women who can end up on either shore.
const littlePacket=(()=>{
 const {sin,cos,abs,sign,exp,PI}=Math;
 const step=(t,a,b)=>settle01((t-a)/(b-a));
 const berth=d=>836+359*d,quay=d=>827+461*d;
 let x,v,angle,roll,heel,click,hand,drag,camera,at,aboard,first,port,land,blow,wind,rocked;
 let slip;
 function valid(p){
   return p==null||[-1,1].includes(p.side)&&typeof p.told==='boolean'&&
     typeof p.back==='boolean'&&typeof p.clean==='boolean'
 }
 function begin(){
   const p=arc.journey.packet;
   port=p?.back?0:p?.side||0;first=0;
   x=836;
   angle=roll=heel=v=hand=wind=click=0;drag=null;
   camera=x;at=land=blow=-10;slip=0;rocked=false;aboard=false;
   tale.act='packet';tale.t=0;tipTime=toastTime=0;setMode('tale')
 }
 function end(){
   tale.act=null;taleTouch=false;hand=0;drag=null;
   setMode('play')
 }
 function sound(id,d=x<836?-1:1,distance=.28){
   SFX.play(id,{side:d*.59,distance})
 }
 function point(sx,sy,id){
   if(sy<94&&sx>frameWidth()-120){end();return}
   drag=id;hand=sx<frameWidth()/2?-1:1
 }
 function up(e){if(e.pointerId===drag){drag=null;hand=0}}
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 addEventListener('blur',()=>{hand=0;drag=null});
 function dock(d,t){
   x=berth(d);
   if(abs(v)>160){
     // One shove only. Keeping the same capstan down never retries it.
     v*=-.51;wind=0;slip=d;blow=t;rocked=true;heel=-1.8*d;
     sound('knuckle',d,.08);return
   }
   wind=v=0;heel=-.69*d;sound('cupDown',d,.09);
   if(!first){first=d;at=t;aboard=true}
   else if(d!==first){
     land=t;port=d;aboard=false;
     const j=arc.journey;
     j.packet={side:d,told:!!j.packet?.told,back:false,clean:!rocked};infoUpdate()
   }
 }
 function tick(dt){
   const t=tale.t+=dt;
   if(any('pause','dash')||t>.22&&confirm()){end();return}
   const key=hand||Number(held('right'))-Number(held('left'));
   if(!key||key!==slip)slip=0;
   const before=x;
   if(port){
     // After the two figures meet, a sloping track returns the ship
     // to mid-channel. Only a hand on the outside can part them again.
     x=lerp(berth(port),836,step(t-land,.75,2.45))
   }else if(t-at>.84){
     const input=slip?0:key;
     const drag=1-exp(-dt*(input?13:8));
     wind+=((input*1030)-wind)*drag;
     v+=(wind-v*(input?2.35:3.62))*dt;
     x+=dt*v;
     const d=sign(x-836);
     if(abs(x-836)>=359&&v*d>0){
       if(d===first){x=berth(d);v=wind=0}
       else dock(d,t)
     }
   }
   const dx=x-before;
   angle+=dx*.0087;click+=abs(dx);
   if(click>47){
     click-=47;
     sound('packetTooth',clamp((x-836)/380,-1,1),.26)
   }
   if(t-at>=.72&&t-dt-at<.72)sound('spoon',first);
   if(t-land>=.68&&t-dt-land<.68)sound('spoonNote',port);
   if(t-land>=1.15&&t-dt-land<1.15)sound('latch',port,.64);
   // Spring return is independent of position. A hard stop rings the
   // hull and the light, including when the key is already up.
   heel+=dt*(-82*roll-6.4*heel+.008*wind);
   roll+=dt*heel;
   camera=lerp(camera,x,1-exp(-dt*4.9))
 }
 // Every surface comes from one of the two matched paintings. The original
 // lip of the waves hides the keel. The ship and the rider pivot together.
 const water=new Path2D('M68 562 Q95 526 128 548 Q171 573 215 545 Q262 569 297 545 Q328 530 342 546 Q391 577 425 545 Q478 574 509 544 Q536 528 557 548 Q597 571 637 545 Q682 568 720 544 Q747 531 771 547 Q810 569 849 545 Q898 569 933 544 Q961 533 977 546 Q1010 570 1053 545 Q1105 573 1145 544 Q1173 532 1189 547 Q1233 568 1273 545 Q1321 568 1355 544 Q1384 532 1400 547 Q1450 569 1490 545 Q1534 574 1588 540 L1606 536 V676 H68Z');
 function doll(side,u,y,k,direction,tilt=0){
   g.save();g.translate(u,y);g.rotate(tilt);g.scale(-side*direction*k,k);
   if(side<0)g.drawImage(art.crossKit,881,26,262,449,-118,-444,262,449);
   else g.drawImage(art.crossKit,1210,26,251,449,-141,-444,251,449);
   g.restore()
 }
 function lamp(x,y,r,s){
   if(s>0)shine(x,y,r,'#ffa72e'+Math.round(255*Math.min(.91,s)).toString(16).padStart(2,'0'))
 }
 function gear(){
   // Recess behind the escutcheon. Clip out the chain guides, rim
   // and the foreground shell so that nothing rotates over the frame.
   g.save();g.beginPath();
   g.moveTo(604,848);g.lineTo(653,754);g.lineTo(705,698);g.lineTo(757,684);
   g.lineTo(815,668);g.lineTo(900,674);g.lineTo(978,712);
   g.lineTo(1040,802);g.lineTo(1060,848);g.quadraticCurveTo(948,863,912,851);
   g.bezierCurveTo(886,777,784,758,753,848);g.lineTo(604,848);g.clip();
   const well=g.createRadialGradient(830,905,76,830,905,242);
   well.addColorStop(0,'#65290b');well.addColorStop(.65,'#411b09');well.addColorStop(1,'#1f0b0a');
   g.fillStyle=well;g.fillRect(594,660,485,208);
   g.translate(830,905);g.rotate(angle);
   g.drawImage(art.crossKit,1010,500,468,470,-242,-243,484,486);g.restore()
 }
 function paint(fw){
   const t=tale.t,lift=step(t-at,.11,.74),out=step(t-land,.09,.71);
   const back=openingLight.get('crossSea');
   const scale=fw===960?.72:fw/1672;
   const pan=clamp(fw/2-((camera-836)*.51+836)*scale,fw-1672*scale,0);
   g.save();g.translate(pan,(720-941*scale)/2);g.scale(scale,scale);
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(back,0,0);gear();
   const a=roll+.043*sin(2.58*t+angle),b=sin(3.1*t+angle)*3;
   const fall=step(t-blow,.09,.61);
   const y=569+b+4*sin(angle*4)+14*(1-fall);
   // Shore, crossing, reunion. The figures are toys fastened to a
   // hidden track. They keep their painted size through every transfer.
   const passenger=first||-port;
   const ride=aboard?lift:port?1-out:0;
   const meet=port?step(t-land,.15,.87):first?1-lift:0;
   for(const d of [-1,1]){
     const side=d===passenger?(port||first):d;
     const s=d===passenger?ride:0;
     let px=quay(side),py=469;
     if(d!==passenger)px+=side*meet*26;
     else if(port||first)px-=side*meet*28;
     const fx=x-66*cos(a)+61*sin(a),fy=y-66*sin(a)-61*cos(a);
     const tilt=d===passenger?s*a+.09*sin(s*PI)*d:0;
     const facing=d===passenger&&port&&out>.38?port:-side;
     doll(d,lerp(px,fx,s),lerp(py,fy,s)-71*sin(s*PI),.30,facing,tilt)
   }
   g.save();g.translate(x,y);g.rotate(a);g.scale(.305,.305);
   g.beginPath();g.moveTo(-470,-930);g.lineTo(157,-930);g.lineTo(157,-560);
   g.lineTo(496,-351);g.lineTo(496,88);g.lineTo(-470,88);g.closePath();g.clip();
   g.drawImage(art.crossKit,39,12,958,993,-469,-918,958,993);
   lamp(-331,-353,155,.45+sin(8.1*t)*.11);g.restore();
   g.save();g.clip(water);g.drawImage(back,0,0);g.restore();
   const burst=step(t-land,.62,.77)*(1-step(t-land,1.18,2.48));
   for(const d of [-1,1]){
     const f=.17+.095*sin(4*t+1.7*d)+.12*sin(9*t);
     lamp(d===-1?326:1314,380,88,f+(d===port?.52*burst:0));
     lamp(d===-1?204:1448,d===-1?250:291,132,.1+.65*(d===port?burst:0));
     if(d===sign(v)&&!port&&abs(v)<160&&abs(x-836)>233)lamp(d<0?380:1265,452,44,.81)
   }
   lamp(831,50,118,burst);
   g.restore();
   if(t-blow<1.62)lineOfType('Ease off before the pier.',fw);
   else if(!port&&!first&&t>2.1&&abs(v)<5&&abs(x-836)<12)lineOfType('Pick a sister up. Bring her across.',fw);
   else if(aboard&&abs(x-berth(first))<10&&t-at>1.61)lineOfType('Now take her across.',fw);
   if(wasTouch)pix('X',fw-39,24,3,cream);
   taleBlack(1-step(t,0,.28))
 }
 function lineOfType(text,fw){
   g.save();g.shadowColor='#100824';g.shadowBlur=6;
   pix(text,fw/2,655,3,cream);g.restore()
 }
 function speak(j){
   const p=j.packet;
   if(!p||p.told)return false;
   p.told=true;
   if(which==='silvio'){
     say([['Silvio','He carved the white lock in her hair.'],
       ['Birdy','He put that in last winter. He’s had us in the window since we were nine.']])
   }else{
     const home=p.side<0;
     say([['Birdy',p.clean?(home?'You brought me home.':'You came all the way out to my tower.'):'I heard you hit the wall.'],
       ['Celia','I used to leave us together. By morning you’d always be across the bay again.'],
       ['Birdy','I liked it when you came to get me.']])
   }
   return true
 }
 function watch(j){
   const p=j.packet;
   // On her way to the next watch she puts herself back at the tower.
   // The next person to open the case finds the empty ship waiting.
   if(p&&p.told&&!p.back&&(!onRoofs()||abs(hero.x-1035)>frameWidth()*.6))p.back=true
 }
 return {tick,paint,begin,point,valid,speak,watch,
   state:()=>({x,v,aboard,first,port,rocked,slip})}
})();
