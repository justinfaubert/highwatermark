function roofActors(){
 const j=arc.journey,strike=T-j.strokeAt;
 watchRope.bell(j);
 if(onDuty(j)){
   const {x,y,dir,pose}=tesaRoute(j);
   if(j.lesson&&j.leg===ringerPath.length-1&&(!j.rung||strike<3||j.nextWatch-T<3)){
     watchRope.partner(j,x,y)
   }else followTesa(j,x,y,dir,pose)
 }
 if(j.after)edgeChevrons(2840,490,1);
 if(leftEdge()<620&&scrollYpx>420)tileFitting('porter',461,1330,170);
 if(leftEdge()<306&&scrollYpx<552)drawLaundry();
 if(leftEdge()<995&&scrollYpx<424)drawRainWheel(162,393,j)
}
// Pegs and attachments stay on the arch. Take each length of linen
// from the same yard, including the two fasteners on the Fontes notice.
// Let each fold lag the gust above it. Project the hanging length so a
// hem that blows sideways always lifts a little off the boards.
const drawLaundry=(()=>{
 const cloth=document.createElement('canvas');cloth.width=329;cloth.height=196;
 const q=cloth.getContext('2d');
 const hems=[[0,127,.126],[127,92,.171],[219,110,.196]];
 return ()=>{
   const k=.725,x=22,y=405,wind=seaBreeze(142);
   q.clearRect(0,0,329,196);
   q.drawImage(art.backKit,795,754,329,58,0,0,329,58);
   for(const [u,w,lift] of hems){
     let at=u,b=58;
     for(let j=58;j<196;j+=3){
       const f=(j-58)/138,phase=3.62*T+.005*u-3.75*f;
       const tilt=lift*(.3+.7*f)*(.43*Math.sin(phase)-wind-.22+.22*Math.sin(phase*2.4));
       const top=Math.round(b);
       at+=3*Math.sin(tilt);b+=3*Math.cos(tilt);
       q.drawImage(art.backKit,795+u,754+j,w,3,Math.round(at),top,w,Math.round(b)-top)
     }
   }
   g.save();g.imageSmoothingEnabled=true;g.translate(x,y);g.scale(k,k);
   g.drawImage(cloth,0,0);
   g.translate(162,47);g.rotate(-.05*wind+.032*Math.sin(T*4.1));
   g.drawImage(art.backKit,1312,796,66,66,-21,-3,42,42);
   g.restore()
 }
})();
const tileDetails={porter:[648,631,576,594],stair:[118,656,381,568],bell:[22,0,565,614]};
function tileFitting(kind,x,y,w){
 const [l,t,d,h]=tileDetails[kind],q=Math.round(w*h/d);
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(openingLight.get('tileWork'),l,t,d,h,Math.round(x-w/2),Math.round(y-q),w,q);g.restore()
}
function drawRainWheel(x,y,j){
 const center=y-95;
 // The line must still cross the sky after the wheel leaves the camera.
 galleryChain(x,center,x+868,center-332,j.dial?T*66*j.flow:0);
 g.save();g.translate(x,center);
 g.rotate(j.dial?T*j.flow*.7:0);g.imageSmoothingEnabled=true;
 g.drawImage(openingLight.get('tileWork'),651,48,566,560,-94,-93,188,186);g.restore();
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
   if(!foldingAtHome(arc.journey)&&!onDuty(arc.journey))drawRinger(614,412,hero.x>614?1:-1,arc.journey.told?'idle':'wave',T);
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
 windTitle();
 btn('Celia',145,526,192,66,!selected,()=>titleHero(0));
 btn('Silvio',355,526,192,66,!!selected,()=>titleHero(1));
 const label=route===4?'Visits':'< Visits';
 btn(label+(wasTouch?'':controller?'  /  X':'  /  V'),250,608,402,50,false,()=>route===4?visitMenu.show():visitMenu.back(),3);
 scrollTitle('SIX KITCHENS ON THE WATCH BOOK   ·   SIX PENNIES FOR THE BELL   ·   WHO LIT THE SEVENTH WINDOW   ?      ')
}
