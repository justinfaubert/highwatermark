// Her sister has a bell to ring. No input lock or teleport. The knock
// belongs to a different story and always gets the room to itself first.
const washingRun=(()=>{
 const ease=(t,start,end)=>settle01(clamp((t-start)/(end-start),0,1));
 const travelling=()=>which==='celia'&&!arc.journey.met;
 // Only time spent moving about the room counts. Reading a letter or
 // looking out at the bay never burns through the invitation.
 const grace=17;
 function speaking(){
   const a=place==='berta'&&arc.journey?.berta?.call;
   return !!a&&travelling()&&a.street<0&&a.time>=-.4&&a.time<4.6
 }
 function start(b){
   if(travelling())b.call={time:-grace,street:-1}
 }
 function exit(){
   const b=bertaBook();
   if(b.call&&travelling()&&b.call.street<0){
     b.call.time=7;b.call.street=0
   }
   enterPainted('waterside',140,787,1);
   if(b.call&&travelling())toastTime=0
 }
 function home(dt){
   const b=bertaBook(),a=b.call;
   if(!a||!travelling()||a.time>=7||a.street>=0)return;
   if(b.rap&&b.heard<b.rap.length||T-(b.wave??-30)<.56)return;
   if(a.time<0&&seaView.gesture())return;
   const t=a.time+=dt;
   // Her footsteps reach the landing before the latch turns.
   for(const k of [-1.46,-1.08,-.69,-.31])if(t-dt<k&&t>=k)
     SFX.play('eveningStep',{left:k===-1.08||k===-.31,side:-.86,distance:-k*.4+.22});
   if(t-dt<.42&&t>=.42&&hero.x>543&&hero.ground&&abs(hero.vx)<8&&
      !held('left')&&!held('right')&&!held('up'))hero.face=-1;
   function on(k,s,side=-.62){if(t-dt<k&&t>=k)SFX.play(s,{side,distance:.16})}
   on(0,'latch');on(.16,'chair');on(.37,'eveningStep');on(.55,'eveningStep');
   on(.74,'eveningStep');on(.90,'eveningStep');on(1.11,'breadBoard',-.31);
   on(1.96,'tearRind',-.2);on(2.65,'breadBoard',-.2);
   on(3.43,'eveningStep');on(3.6,'eveningStep');on(3.79,'eveningStep');on(3.97,'eveningStep');
   on(4.19,'eveningStep');on(4.57,'chair')
 }
 function street(dt){
   const a=arc.journey?.berta?.call;
   if(!a||!travelling()||a.street<0||a.street>5.8)return;
   const t=a.street+=dt;
   if(t<.89&&Math.floor(t*5.6)!==Math.floor((t-dt)*5.6))SFX.play('eveningStep',{side:.15});
   if(!a.lift&&(t>3.72||hoist.on||hero.x>415))a.lift=t;
   if(a.lift&&t-dt<a.lift+.26&&t>=a.lift+.26)SFX.play('chairDrag',{side:.25})
 }
 function shadow(x,y,d){
   g.fillStyle='#15082680';g.beginPath();g.ellipse(x,y,35*d,5*d,0,0,rad);g.fill()
 }
 function byBasket(){
   const a=arc.journey?.berta?.call;
   if(!a||!travelling()||a.street<0||a.street>5.8)return;
   const t=a.street,u=a.lift?t-a.lift:0,v=ease(u,0,.33),rise=Math.min(620,u*u*270);
   const x=lerp(208,491,Math.min(1,t/.87))+76*v-leftEdge();
   const y=787-scrollYpx;
   g.save();
   if(u<.32)shadow(x,y,1-v);
   // Leap for the return line, then ride the counterweight.
   if(u>0){
     drawRinger(x,y-95*v-rise,1,u<.19?'ring':'ready',u<.19?0:.4)
   }else drawRinger(x,y,t<.87?1:-1,t<.87?'run':'wave',t<.87?t*1.58:t-.87);
   g.restore()
 }
 // Registration is per exposure, including a distinct pivot for the catch.
 const poses=[
   [80,15,312,415,246,418],[520,5,280,425,685,418],
   [916,4,363,426,1094,418],[1335,2,340,428,1501,418],
   [40,442,367,436,233,862],[494,447,322,431,653,862],
   [902,449,308,429,1070,862],[1315,465,394,411,1474,862]
 ];
 function offer(x,y,t){
   const i=t<1.17?0:t<1.43?1:t<1.98?2:t<2.31?3:t<2.65?4:t<2.92?5:t<3.18?6:7;
   const [l,top,w,h,hip,floor]=poses[i],s=.336;
   g.save();g.translate(x,y);g.scale(s,s);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(art.tesaPear,l,top,w,h,l-hip,top-floor,w,h);
   if(i===3||i===4){
     const a=(t-1.98)/.67;
     g.translate(lerp(127,119,a),-339-221*4*a*(1-a)+4*a);g.rotate(a*rad);
     g.beginPath();g.moveTo(1,-16);g.lineTo(21,-30);g.lineTo(22,-22);g.lineTo(7,-15);
     g.bezierCurveTo(19,-5,24,12,12,16);g.bezierCurveTo(-7,21,-29,14,-12,-5);g.lineTo(-6,-15);g.closePath();g.clip();
     g.drawImage(art.tesaPear,1202,84,51,50,-24,-31,51,50)
   }
   g.restore()
 }
 // One hinge and one threshold for Birdy, the traveller and the return.
 function door(open,world=false,dawn=false){
   g.save();if(!world)g.translate(-leftEdge(),-scrollYpx);g.scale(bertaK,bertaK);
   g.save();g.beginPath();g.rect(81,537,128,232);g.clip();
   // Through the jamb, see the actual lamp and stairs up from the quay.
   // The entire prospect comes from one piece of the same painting.
   g.drawImage(openingLight.get(dawn?'luceroDawn':'luceroWater'),1322,460,128,232,81,537,128,232);
   g.fillStyle='#0c073442';g.fillRect(81,537,128,232);
   g.translate(81,537);g.transform(1,-.15*open,0,1,0,0);
   g.drawImage(openingLight.get(dawn?'bertaDawn':'bertaRoom'),81,537,128,232,0,0,128*(1-open),232);
   g.restore();
   const spill=g.createLinearGradient(146,769,180,875);
   spill.addColorStop(0,'rgba(255,179,91,'+open*.31+')');spill.addColorStop(1,'rgba(255,152,72,0)');
   g.fillStyle=spill;
   g.beginPath();g.moveTo(208-124*open,770);g.lineTo(208,770);g.lineTo(282,882);g.lineTo(142-124*open,882);g.fill();
   g.restore();
 }
 function room(b){
   const a=b?.call,t=a?.time,calling=a&&t>0&&travelling()&&!b.dawn;
   const open=calling?.92*ease(t,0,.32)-.63*ease(t,4.41,5.16)-.29*ease(t,5.16,6.63):0;
   if(unseen&&unseen.from==='berta')unseen.open=Math.max(open,unseen.open||0);
   else{
     const amount=Math.max(open,doorway.opening());
     if(amount)door(amount,false,b?.dawn)
   }
   if(!calling)return;
   if(t<.19||t>4.45||a.street>=0)return;
   const out=t>3.31,run=out?1-ease(t,3.31,4.43):ease(t,.19,1.12);
   const z=clamp((t-.19)/.28,0,1)*clamp((4.45-t)/.28,0,1);
   const x=lerp(115,522,run)-leftEdge(),y=lerp(581,621,z);
   g.save();g.globalAlpha=z;
   shadow(x,y,z);
   if(t>=1.025&&t<3.32)offer(x,y,t);
   else drawRinger(x,y,out?-1:1,'run',(out?1-run:run)*.99);
   g.restore()
 }
 function voice(){
   const a=arc.journey?.berta?.call;
   if(!a||!travelling()||mode!=='play'||unseen)return;
   let phrase='',alpha=0;
   if(place==='berta'&&a.time>1.25&&a.time<4.67){
     phrase='“Celia! I need you on the other rope.”';
     alpha=ease(a.time,1.25,1.54)*(1-ease(a.time,4,4.67))
   }
   if(place==='waterside'&&a.street>.86&&a.street<4&&!hoist.on){
     phrase='“Take the basket!”';
     alpha=ease(a.street,.86,1.07)*(1-ease(a.street,3.42,4))
   }
   if(phrase){
     g.save();g.globalAlpha=alpha;
     const x=frameWidth()/2;
     const shade=g.createRadialGradient(x,79,28,x,79,317);
     shade.addColorStop(0,'#0d0325c9');shade.addColorStop(1,'#06011600');
     g.translate(x,79);g.scale(1,.21);g.translate(-x,-79);
     g.fillStyle=shade;g.fillRect(x-318,-249,636,651);g.restore();
     g.save();g.globalAlpha=alpha;write(phrase,x,80,24,cream);g.restore()
   }
 }
 return {grace,speaking,start,exit,home,street,byBasket,room,door,voice}
})();
