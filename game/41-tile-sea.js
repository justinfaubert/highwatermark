// The clock face is a teachable part of the bell. No separate timing screen.
function ropeFork(j){
 const x=ropeX+130,y=ropeY-114,height=162;
 const length=height*(.115+Math.min(j.misses,3)*.041);
 const bead=y+height*(j.turn-.5);
 // The bead is wound back up the scale by the second hand.
 line(x,y-88,x,y+88,ink,9);line(x,y-85,x,y+85,'#8c6040',4);
 for(const side of [-1,1]){
   line(x-14,y+side*length,x+14,y+side*length,ink,8);
   line(x-14,y+side*length,x+14,y+side*length,gold,4);
   line(x+side*14,y-length,x+side*14,y+length,gold,3);
   gem(x+side*12,y+99,8,j.beat>=(side<0?1:2)?gold:'#524369')
 }
 glowBead(x,bead,inBalance(j))
}
function glowBead(x,y,on){
 shine(x,y,on?41:20,on?'#ffd765cc':'#d86b16af');
 gem(x,y,on?15:10,on?cream:gold);
 if(on)star(x,y,7,'white')
}
function roofActors(){
 const j=arc.journey,strike=T-j.strokeAt;
 drawWatchBell(ropeX,ropeY,T,strike);
 if(onDuty(j)){
   const {x,y,dir,pose}=tesaRoute(j);
   if(j.lesson&&(!j.rung||strike<1.2||j.nextWatch-T<3)){
     const hand=ropeX-48,grip=strike<.28?ropeY-29:ropeY-132;
     line(ropeX,ropeY-139,hand,grip,ink,5);line(ropeX,ropeY-139,hand,grip,'#ffc377',2)
   }
   if(strike<1.2)drawRinger(x,y,1,'ring',strike);
   else drawRinger(x,y,j.lesson?1:dir,j.lesson&&(!j.rung||j.nextWatch-T<3)?'ready':pose,pose==='leap'?j.fraction:T)
 }
 if(cam<620&&scrollYpx>420)tileFitting('porter',461,1330,170);
 if(cam<995&&scrollYpx<424)drawRainWheel(162,393,j)
}
const tileDetails={porter:[648,631,576,594],stair:[118,656,381,568],bell:[22,0,565,614]};
function tileFitting(kind,x,y,w){
 const [l,t,d,h]=tileDetails[kind],q=Math.round(w*h/d);
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(art.tileWork,l,t,d,h,Math.round(x-w/2),Math.round(y-q),w,q);g.restore()
}
function drawWatchBell(x,y,seconds,strike){
 tileFitting('bell',x-11,y,247);
 if(strike<1.2){
   shine(x,y-113,62*(1.2-strike),'#ffac3563');
   star(x+6,y-148,Math.round(7*(1.2-strike)),cream)
 }
}
function drawRainWheel(x,y,j){
 const center=y-95;
 // The line must still cross the sky after the wheel leaves the camera.
 line(x,center,x+868,center-332,ink,6);
 line(x,center-2,x+868,center-334,'#d69863',2);
 if(j.dial)for(let u=(T*66*j.flow)%108;u<824;u+=108){
   if(u>0)line(x+u,center-2-u*332/868,x+u+9,center-5-u*332/868,cream,2)
 }
 g.save();g.translate(x,center);
 g.rotate(j.dial?T*j.flow*.7:0);g.imageSmoothingEnabled=true;
 g.drawImage(art.tileWork,651,48,566,560,-94,-93,188,186);g.restore();
 if(j.dial)for(let i=0;i<32;i++){
   const a=(T*63+i*23)%72;
   g.fillStyle=i%3?cold:cream;g.fillRect(x+Math.sin(i*10)*43,center+a,2,5)
 }
}
function journeyFittings(objects){
 if(place==='liria'){
   if(!onDuty(arc.journey))drawRinger(614,412,hero.x>614?1:-1,arc.journey.told?'idle':'wave',T);
   if(arc.journey.sailReady){
     line(519,411,519,304,ink,6);
     poly([[523,309],[567,381],[524,390]],'#b73827');poly([[524,316],[556,373],[524,384]],cream)
   }
 }
 for(const z of objects){
   if(!['underpass','stair','roofCar'].includes(z.tag))continue;
   const x=z.x,y=z.y+65;
   if(onRoofs()||z.tag==='roofCar')tileFitting('stair',x,y,111);
   else{
     line(x-6,y-51,x+5,y-60,ink,6);line(x+5,y-60,x+16,y-51,ink,6);
     line(x-6,y-51,x+5,y-60,gold,3);line(x+5,y-60,x+16,y-51,gold,3)
   }
 }
}
function journeyTitle(){
 // Leave the old entrances on the far side of the selector.
 g.fillStyle='#030823b8';g.fillRect(0,400,W,277);
 copper(399,W,0);
 pix('First light',480,439,5,gold);
 pix('Santa Liria   /   Before the first bell',480,494,2,cold);
 btn('Celia',145,538,192,51,!selected,()=>start(0));
 btn('Silvio',355,538,192,51,!!selected,()=>start(1));
 btn('Other starts',145,607,192,40,false,()=>{route=0;infoUpdate();beep('move')},2);
 btn(wasTouch||controller?'Import':'Import   I',355,607,192,40,false,importRun,2);
 if(!currentSlot()){
   btn(wasTouch?'Begin':controller?'Begin   A':'Begin   Enter',708,538,394,51,true,()=>start(selected));
   pix(selected?'Silvio   /   The drowned':'Celia   /   The diver',708,616,2,cream)
 }
 scrollTitle('SIX KITCHENS ON THE WATCH BOOK   ·   SIX PENNIES FOR THE BELL   ·   WHO LIT THE SEVENTH WINDOW   ?      ')
}
