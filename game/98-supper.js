// Paz's kitchen. The two chairs are at the runner's depth. Register the
// woven seats to 524 and the four chair feet to 584 at either lens width.
function supperCloth(){
 // Also called in world space after the guest sits down.
 g.save();g.translate(0,460);g.scale(1280/1672,124/221);g.translate(0,-545);
 g.beginPath();
 for(const [x,y] of [[756,581],[969,581],[996,642],[982,653],[969,684],
   [952,662],[914,667],[864,675],[807,667],[781,661],[766,685],[755,673],[751,652],[738,642]])g.lineTo(x,y);
 g.closePath();g.clip();g.imageSmoothingEnabled=true;
 g.drawImage(art.supper,0,0);g.restore()
}
function supperBay(){
 // The same crossing the player sees from the Mill and the rented room.
 g.save();g.scale(1280/1672,460/545);
 for(const [x,y] of [[256,325],[247,286],[339,216],[383,268],[402,244],[396,301],[298,345]]){
   const k=Math.sin(T*(1+x%4*.4)+x);
   if(k>.53)shine(x,y,1+(k-.53)*19,'#aed9ff68')
 }
 for(let i=0;i<56;i++){
   const k=T*(2+i%3)+43*i;
   const x=i%3?166+i*83%296:318+13*Math.sin(k*.14);
   const y=500+i*31%42;
   if(Math.sin(k)<.17)continue;
   g.fillStyle=i%3?'#a4d6ff75':'#ffe5abcf';
   g.fillRect(x+Math.sin(k)*4,y,2+i%10,1.5)
 }
 g.beginPath();g.rect(156,481,322,64);g.clip();
 g.imageSmoothingQuality='medium';g.globalAlpha=.84;distantSkiff(317,534,182,.196);
 g.restore();
 // Bougainvillea petals tumble through the open shutters.
 for(let i=0;i<3;i++){
   const u=(T*.095+i*.317)%1;
   if(u>.49)continue;
   const w=u*2,side=i%2?1:-1;
   const x=(side===1?146:333)+side*(w*85+12*Math.sin(w*12+i));
   const y=(side===1?210:183)+368*w+12*Math.sin(w*15);
   g.save();g.translate(x,y);g.rotate(w*13+i);
   g.globalAlpha=Math.min(1,(1-w)*8);
   const r=1.8+Math.cos(w*31);
   poly([[-4,0],[-1,-r],[2,-r],[4,0],[0,r]],'#df235e');
   line(-2,-r,2,-r,'#ffaaa5',1);g.restore()
 }
}
function supperSteam(x,y,h,t){
 // Each wisp narrows as it leaves the mouth of the pot.
 g.save();
 for(let j=0;j<3;j++){
   const p=(t*.51+j*.34)%1;
   g.globalAlpha=Math.sin(p*Math.PI)*.48;
   g.strokeStyle='#fff5d1';g.lineWidth=1.8-p;
   const u=x+j*5-5+Math.sin(p*8+j*4)*3,v=y-p*h;
   g.beginPath();g.moveTo(u,v);
   g.bezierCurveTo(u-8,v-h*.2,u+6,v-h*.21,u+4,v-h*.38);g.stroke()
 }
 g.restore()
}
function supperLight(dusk){
 const draft=.48*Math.cos(11*T)+.32*Math.sin(T*8.3)+.2*Math.sin(17*T);
 const night=g.createRadialGradient(661,420,105,661,420,697);
 night.addColorStop(0,'#160b2708');night.addColorStop(.56,'#1109382f');night.addColorStop(1,'#07062498');
 g.fillStyle=night;g.fillRect(0,0,1280,720);
 g.save();
 g.globalAlpha=1-dusk;shine(256,354,231,'#ff643652');
 g.globalAlpha=dusk;g.fillStyle='#070b412d';g.fillRect(0,0,1280,720);
 shine(249,260,208,'#2050fd2e');g.restore();
 shine(657,316,172+draft*3,'#ffb43c30');
 shine(1006,541,172+draft*23,'#ff802a47');
 shine(1000,526,34+draft*6,'#ff892b65');
 // Pinpricks on the polished copper and hot coals on the grate.
 shine(1115,289,28+6*draft,'#ff9f5939');
 shine(986,432,34+5*draft,'#ff940f47');
 for(let i=0;i<14;i++){
   const k=(T*(.52+.14*(i%4))+i*.36)%1;
   const x=978+i*7%49+Math.sin(4*T+i)*3,y=550-k*43;
   g.fillStyle=k>.8?'#ff902351':k>.55?'#ff9b21d6':'#ffffae';
   g.fillRect(x,y,1.6,2)
 }
 for(let i=0;i<26;i++){
   const k=(T*(.09+i%3*.026)+i*.241)%1;
   const x=625+i*113%79+7*Math.sin(i+T),y=423-k*110;
   if(k<.09||k>.97)continue;
   g.fillStyle=i%2?'#fff2bc92':'#ffdaa968';g.fillRect(x,y,1.4,1.4)
 }
 supperSteam(1014,388,55,T*.71)
}
// Eight contact and passing cels. The second row has its own floor line.
// Draw by the distance travelled so both strides cover the same floor.
function supperWalk(h){
 const f=Math.floor(h.walk/17)%8,k=f%4,y=f<4?0:366;
 const x=k*362,pivot=[200,547,908,1268,198,545,901,1272][f];
 g.save();g.translate(h.x,584);g.scale(.43*h.face,.43);
 g.drawImage(art.supperStep,x,y,362,363,x-pivot,-359,362,363);g.restore()
}
function supperStir(h){
 // Three turns of the spoon. Blow on it, taste, then put it back.
 const u=(h.t-85)%7.5;
 const f=u<4.32?[0,1,2,1][Math.floor(u/.36)%4]:
   u<4.53?3:u<4.74?4:u<4.92?5:u<5.64?6:u<6.63?7:u<6.93?5:u<7.16?4:3;
 const x=f%4*443.5,y=f<4?0:444;
 const pivot=[217,658,1103,1541,217,658,1103,1541][f];
 g.save();g.translate(h.x,584);g.scale(.35,.35);
 g.drawImage(art.stir,x,y,443.5,442,x-pivot,f<4?-438:-434,443.5,442);
 g.restore();
 if(f===5||f===6)supperSteam(h.x+19,469,13,T*1.8)
}
function supperPaz(h,sit){
 // She bends her knees as she nears the chair and plants her slippers
 // on the stool. On rising she makes the same contacts in reverse.
 const settle=Math.min(h.t-102,142-h.t);
 const tea=(h.t-103)%11;
 let f=0;
 if(sit){
   if(settle<.12)f=1;
   else if(settle<.29)f=2;
   else if(settle<.53)f=3;
   else if(h.action==='sleep')f=settle<.94?10:11;
   else if(h.action==='talk'||mode==='talk'&&lines[0]?.[0]==='Paz'){
     f=clock%4.2<1.9?8:clock%4.2<3.5?3:9
   }else if(spoonLift(h)!=null)f=8;
   else if(h.guest.beat&&answerAt(h.guest.beat)>h.guest.beat.taps.at(-1)+.36)f=9;
   else if(h.guest.beat)f=3;
   else if(h.seated&&h.guest.work?.id==='tea'){
     const u=h.guest.work.time;
     f=u<.62?4:u<.87?5:u<1.19?7:u<1.91?6:u<2.22?7:u<2.5?5:4
   }else if(h.t>126)f=10;
   else if(h.seated&&mode==='talk')f=3;
   else f=tea<3?4:tea<3.26?5:tea<3.46?7:tea<4.55?6:tea<5.42?7:tea<5.65?5:4
 }
 const x=f%4*362,y=f<4?0:f<8?395:735;
 const bottom=f<4?388:f<8?730:1080;
 const ox=[190,539,870,1224,147,507,868,1222,145,506,854,1202][f];
 const oy=[374,375,375,303,639,639,639,639,982,982,982,982][f];
 const anchor=f<2?584:f===2?576:530;
 g.save();
 g.translate(h.x,anchor);g.scale((sit?-1:h.face)*.41,.41);
 const lift=f===8?spoonLift(h):null;
 if(lift===null)g.drawImage(art.afterwork,x,y,362,bottom-y,x-ox,y-oy,362,bottom-y);
 else{
   // Keep the sleeve elbow still, rotate the wrist and utensil together.
   g.translate(-ox,-oy);
   const part=new Path2D('M201 884L219 839L259 804H303V875L239 883Q219 921 201 891Z');
   g.save();g.beginPath();g.rect(0,y,362,bottom-y);
   const mask=new Path2D();mask.rect(0,y,362,bottom-y);mask.addPath(part);
   g.clip(mask,'evenodd');g.drawImage(art.afterwork,0,0);g.restore();
   g.translate(215,884);g.rotate(-.22*lift);g.translate(-215,-884);
   g.save();g.clip(part);g.drawImage(art.afterwork,0,0);g.restore();
   line(259,841,340,843,'#411626',8);line(259,840,340,842,'#ffb146',5);
   line(265,839,340,840,'#fff5cc',2);
   g.fillStyle='#663541';g.beginPath();g.ellipse(342,843,12,6,0,0,rad);g.fill();
   line(335,841,350,841,'#fff2ab',4)
 }
 g.restore();
 if(sit&&f>=2)supperCloth()
}
function supperGlass(rose,stem=false){
 // The chipped blue tumbler Belén remembers.
 g.save();g.translate(1084,460);
 if(rose){
   line(0,-6,-5,-38,'#183321',3);line(0,-8,-5,-39,'#8dae3a',1);
   poly([[-3,-26],[4,-33],[13,-33],[8,-27]],'#224125');
   line(-2,-26,11,-32,'#9bc040',1.5);
   poly([[-3,-22],[-17,-24],[-18,-31],[-8,-28]],'#355020');
   line(-4,-23,-16,-29,'#97b44e',1);
   // Keep the cut flower from the same rose bush, lit by the stove.
   shine(-6,-40,29,'#ffdf9260');
   g.save();g.translate(-6,-41);g.scale(.73,.73);g.beginPath();
   for(const p of [[-16,-2],[-9,-11],[4,-12],[15,-6],[18,4],[9,12],[-8,13],[-17,5]])g.lineTo(...p);
   g.closePath();g.clip();g.drawImage(art.patio,643,460,38,30,-19,-15,38,30);g.restore()
 }
 if(stem){g.restore();return}
 poly([[-11,-20],[11,-20],[9,0],[-8,0]],'#100d32');
 poly([[-9,-19],[9,-19],[7,-2],[-7,-2]],'#21369a');
 poly([[-8,-14],[8,-14],[6,-5],[-6,-5]],'#1975cc');
 line(-9,-19,10,-19,'#b5def8',1.5);line(-6,-16,-5,-8,'#d7f6ff',2);
 line(-5,-3,6,-3,'#85c6fc',1);line(6,-13,6,-9,'#fff9c4',1);
 g.restore()
}
function supperFood(h,sit){
 if(!sit)return;
 const dozing=h.action==='sleep';
 if(h.shared&&h.meal===h.day){
   g.drawImage(art.supperStep,378,798,321,202,638,467,50,18);
   if(!dozing)supperSteam(662,466,26,T*.82);
   // The houses and dog in Paz's little street of crumbs.
   for(const [x,y,w,r] of [[588,481,3,4],[594,481,4,6],[602,481,4,4],[723,481,4,7],[729,481,4,5]]){
     g.fillStyle='#86401d';g.fillRect(x,y-r,w,r);
     g.fillStyle='#ffbe59';g.fillRect(x,y-r,w-1,r-1);
     line(x-1,y-r,x+w-1,y-r-1,'#af5628',1)
   }
   g.fillStyle='#963e18';
   for(const [x,y,w,r] of [[736,476,7,3],[741,474,3,3],[737,479,1,2],[741,479,1,2],[744,475,2,1],[735,474,1,3]])g.fillRect(x,y,w,r);
   line(737,476,742,476,'#ffa44a',1)
 }
 if(spoonLift(h)!=null)return;
 const end=724+(dozing?2.3*Math.sin(T*2.23):0);
 line(714,471,end,456,'#612f1d',3);line(714,470,end,455,'#ffdd8f',1.5)
}
function supperCast(h){
 const home=h.at==='supper';
 const sit=home&&(h.action==='sit'||h.action==='sleep'||h.action==='talk'&&Math.abs(h.x-804)<24);
 const cooking=home&&h.action==='cook';
 const props=art.supperStep;
 function shadow(x,y,w){
   g.fillStyle='#18092499';g.beginPath();g.ellipse(x,y,w,5,0,0,Math.PI*2);g.fill()
 }
 supperGlass(h.vase);
 if(home&&h.x>402){
   shadow(419,584,35);
   g.drawImage(props,1121,791,284,247,384,524,72,62)
 }
 shadow(762,584,26);
 g.drawImage(props,779,820,232,186,737,557,51,28);
 shadow(941,584,44);
 // Looking into the pot requires drawing the far rim behind her hand.
 const trolley=()=>{
   g.save();g.translate(895,584);g.scale(-.31,.29);
   g.drawImage(props,38,730,310,339,38-340,730-1053,310,339);g.restore()
 };
 trolley();
 if(home){
   if(!sit)shadow(h.x,585,31);
   if(h.action==='walk')supperWalk(h);
   else if(cooking)supperStir(h);
   else supperPaz(h,sit);
   if(cooking){
     g.save();g.beginPath();g.rect(923,521,57,29);g.clip();trolley();g.restore();
     supperSteam(946,514,27,T)
   }
 }
 supperFood(h,sit)
}
function paintSupper(h){
 g.save();g.translate(-leftEdge(),0);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.drawImage(art.supper,0,0,1672,545,0,0,1280,460);
 g.drawImage(art.supper,0,545,1672,221,0,460,1280,124);
 g.drawImage(art.supper,0,766,1672,175,0,584,1280,136);
 supperDetail(h);supperLight(wardDusk(h));supperBay();
 // The lamp hits the cloth directly, even when the seats are empty.
 supperCloth();supperCast(h);
 g.restore()
}
