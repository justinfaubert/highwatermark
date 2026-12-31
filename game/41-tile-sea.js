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
 if(strike<3.1&&strike>.07){
   for(let k=0;k<9;k++){
     const t=strike-.058*k;
     if(t<0)continue;
     const x=2535-(124+k*14)*t-k*12,y=284-(86+k*6)*t+25*Math.sin(k*8.4+t*1.5);
     const lift=Math.sin(t*17+k*16)*5;
     for(let side of [-1,1])line(x,y,x+side*6,y+lift,'#ffedc9',2)
   }
 }
 if(onDuty(j)){
   const {x,y,dir,pose}=tesaRoute(j);
   if(j.lesson&&(!j.rung||strike<1.2||j.nextWatch-T<3)){
     const hand=ropeX-48,grip=strike<.28?ropeY-29:ropeY-132;
     line(ropeX,ropeY-139,hand,grip,ink,5);line(ropeX,ropeY-139,hand,grip,'#ffc377',2)
   }
   if(strike<1.2)drawRinger(x,y,1,'ring',strike);
   else drawRinger(x,y,j.lesson?1:dir,j.lesson&&(!j.rung||j.nextWatch-T<3)?'ready':pose,pose==='leap'?j.fraction:T)
 }
 if(leftEdge()<620&&scrollYpx>420)tileFitting('porter',461,1330,170);
 if(leftEdge()<306&&scrollYpx<552)drawLaundry();
 if(leftEdge()<995&&scrollYpx<424)drawRainWheel(162,393,j)
}
// The balcony beneath the wheel. Fixed pegs, loose hems, a pinned bill.
const laundry=[
 [20,-93,48,46,['#312046','#643761','#a76983','#ca91a0','#ecc5bb','#ffe8ce']],
 [84,-88,26,28,['#15224c','#33457a','#5073a7','#6897b9','#9cd9d7','#f6f5de']],
 [191,-85,56,58,['#161540','#1b2961','#34498d','#546cb8','#788bc6','#a9bee0']],
 [263,-90,19,31,['#43173b','#802353','#a8354d','#cd5153','#ed8460','#ffd28e']]
];
// Paint each piece once. Pleats, cuffs and embroidery move together as
// the wind takes the lower rows. Keep the rope and pegs still.
function wovenLinen(index){
 const [,,w,h,palette]=laundry[index],tile=document.createElement('canvas');
 tile.width=w;tile.height=h;
 const ctx=tile.getContext('2d');
 for(let x=0;x<w;x++){
   const u=x/w,fold=Math.sin(13*u+index)+.57*Math.sin(37*u);
   const hem=h-2+Math.round(1.4*fold),seam=index===0&&abs(x-w/2)<2;
   for(let y=0;y<hem;y++){
     const d=hem-y;
     if(seam&&y>h*.48)continue;
     const edge=x<2||x>=w-2||d<=2||seam&&y===Math.floor(h*.48);
     const border=d===6||d===8||index===2&&(x===5||x===w-6||d===12);
     const shade=3.1+1.19*fold+.53*Math.cos(y*.14+u*6)+.42*((y+x)%2);
     const k=edge?0:border?1:y<3?5:clamp(Math.floor(shade),1,5);
     ctx.fillStyle=palette[k];ctx.fillRect(x,y,1,1)
   }
 }
 if(index===2){
   const cx=w/2,cy=h*.43;
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4;
     lineOnCloth(cx+Math.cos(a)*4,cy+Math.sin(a)*4,cx+Math.cos(a)*(i%2?9:14),cy+Math.sin(a)*(i%2?9:14))
   }
   function lineOnCloth(x,y,a,b){
     ctx.strokeStyle='#e7b26a';ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
   }
 }
 return tile
}
let cleanWashing;
function drawLaundry(){
 cleanWashing??=laundry.map((_,i)=>wovenLinen(i));
 g.save();g.translate(0,552);g.imageSmoothingEnabled=false;
 line(299,0,299,-97,ink,8);line(297,0,297,-96,'#9e5a49',4);line(296,0,296,-96,'#ffbd65',1);
 for(const y of [-98,-92,-86,-10,-6])line(294,y,303,y,gold,2);
 line(-8,-95,156,-82,ink,5);line(156,-82,300,-92,ink,5);
 line(-8,-96,156,-83,'#dea967',2);line(156,-83,300,-93,'#dea967',2);
 for(const [i,[x,y,w,h]] of laundry.entries()){
   for(let j=0;j<h;j++){
     const v=j/h,u=Math.round(v*(7+5*Math.sin(3*T-v*2+x)+2*Math.sin(5*T-v*7)));
     g.drawImage(cleanWashing[i],0,j,w,1,x+u,y+j,w,1)
   }
   for(const a of [x+3,x+w-4]){
     line(a,y-5,a+1,y+6,ink,5);line(a,y-5,a+1,y+6,gold,3);line(a,y-5,a+1,y,cream,1)
   }
 }
 g.translate(138,-81);g.rotate(.05*Math.sin(T*4));
 g.fillStyle=ink;g.fillRect(-2,-2,32,36);
 g.fillStyle='#a66c50';g.fillRect(0,0,28,32);
 g.fillStyle='#f2cb92';g.fillRect(0,0,26,29);
 g.fillStyle='#f9e1ba';g.fillRect(1,1,22,26);
 for(let i=0;i<4;i++)line(5,6+4*i,i===3?13:21,6+4*i,'#8e5740',1);
 gem(19,23,4,'#ba2e42');line(13,-6,13,4,gold,3);g.restore()
}
const tileDetails={porter:[648,631,576,594],stair:[118,656,381,568],bell:[22,0,565,614]};
function tileFitting(kind,x,y,w){
 const [l,t,d,h]=tileDetails[kind],q=Math.round(w*h/d);
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(art.tileWork,l,t,d,h,Math.round(x-w/2),Math.round(y-q),w,q);g.restore()
}
function drawWatchBell(x,y,seconds,strike){
 // Clip the casting and rope out of the fixed arcade and hang the
 // casting from its actual axle. The rope lags behind the bronze.
 const swing=strike>2.5?0:Math.sin(9*strike)*Math.exp(-strike*1.72)*(arc.journey.beat===1?.27:-.38);
 g.save();g.imageSmoothingEnabled=true;
 g.translate(Math.round(x-134.5),y-268);g.scale(247/565,268/614);
 const stamp=()=>g.drawImage(art.tileWork,22,0,565,614,0,0,565,614);
 function cut(){
   g.moveTo(261,257);g.lineTo(355,257);g.lineTo(382,325);
   g.lineTo(457,442);g.lineTo(441,600);g.lineTo(188,600);g.lineTo(188,395);
   g.lineTo(235,313);g.closePath()
 }
 g.save();g.beginPath();g.rect(0,0,565,614);cut();g.clip('evenodd');stamp();g.restore();
 g.translate(308,249);g.rotate(swing);g.translate(-308,-249);
 g.save();g.beginPath();cut();g.clip();g.beginPath();g.rect(0,0,565,462);g.clip();stamp();g.restore();
 g.translate(308,460);g.rotate(-swing*1.57);g.translate(-308,-460);
 g.beginPath();g.rect(270,461,80,149);g.clip();stamp();g.restore();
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
 if(onRoofs()){
   stairGate(2786,490,arc.journey);
   if(flags.reed)galleryLatch(144,1248,-1);
   return
 }
 if(place==='liria'){
   lampString(arc.journey.home,0,699,264,586,84,14);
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
 windTitle();
 btn('Celia',145,526,192,66,!selected,()=>titleHero(0));
 btn('Silvio',355,526,192,66,!!selected,()=>titleHero(1));
 btn('Starts',48,604,94,36,false,()=>{route=0;infoUpdate();beep('move')},2);
 btn(wasTouch||controller?'Import':'Import I',158,604,117,36,false,importRun,2);
 btn(wasTouch?'Night':'Night '+(controller?'R3':'F1'),278,604,110,36,false,visitLine,2);
 btn(wasTouch?'Supper':'Supper '+(controller?'LB':'O'),406,604,128,36,false,visitKitchen,2);
 btn(wasTouch?'Walk':'Walk '+(controller?'X':'Q'),51,642,98,32,false,visitBlue,2);
 btn(wasTouch?'Windows':'Windows '+(controller?'RT':'U'),171,642,131,32,false,visitHigh,2);
 btn(wasTouch?'Arsenal':'Arsenal '+(controller?'LT':'H'),300,642,119,32,false,visitYard,2);
 btn(wasTouch?'Proof':'Proof '+(controller?'Y':'F2'),417,642,105,32,false,visitProof,2);
 btn(wasTouch?'Choir':'Choir '+(controller?'RS down':'Y'),569,642,176,32,false,visitChoir,2);
 scrollTitle('SIX KITCHENS ON THE WATCH BOOK   ·   SIX PENNIES FOR THE BELL   ·   WHO LIT THE SEVENTH WINDOW   ?      ')
}
