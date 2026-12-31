// The great shear hulk. A vessel moored inside the wall on both sides of
// a drowned town. The yard is measured from the enamel band on the spar.
const onDock=()=>place==='arsenal';
const halyards=[[1474,596,396,0],[2474,596,398,0]];
const dockJets=[1160,2680];
const jetMouth=x=>dockJets[x<1920?0:1];
rooms.arsenal={name:'The Arsenal',wide:3840,height:2300,s:1300,floor:2220,ledges:[],
 platforms:[[0,980,1160],[2840,3840,1160],[1250,1532,867],[1532,2332,1083],[2332,2574,984],[1510,2438,596]]};
arcRooms.arsenal=true;
function dockCamera(dt=0){
 const focusX=hero.x-480+clamp(hero.vx*.22,-135,135);
 trackX=clamp(dt?lerp(trackX,focusX,1-Math.exp(-7.8*dt)):focusX,0,span()-W);cam=snap(trackX);
 // Let a launched swimmer see the yard crossing their trajectory before
 // choosing a direction. At rest on the dock keep the lip of the sea visible.
 const look=clamp(.142*hero.vy,-167,140);
 const eye=lerp(476,390,settle01((hero.y-1160)/300));
 const want=landfall.over()?684:hero.y-eye+look;
 const pan=dt?lerp(trackY,want,1-Math.exp(-dt*7.4)):want;
 trackY=clamp(clamp(pan,hero.y-602,hero.y-209),0,rooms.arsenal.height-H);
 scrollYpx=snap(trackY)
}
function dockPiles(p,oldX,oldY){
 // The stone jetties are solid. Swim below their footings to reach the
 // floodgates. Keep a narrow wet ledge outside for a two-handed recovery.
 const left=p.x<1920,lip=left?1010:2810;
 const outside=x=>left?x>=lip:x<=lip;
 if(outside(p.x)||p.y<=1160||p.y>=1470)return;
 if(outside(oldX)){
   p.x=lip;p.vx=p.dash=0
 }else if(oldY>=1470){
   p.y=1470;p.vy=p.dash=0
 }else if(oldY<=1160){
   // A returning diver can stop with the ribs over the lip but the
   // soles just past it. Seat the feet inside the platform's 12px
   // allowance, or vertical speed builds forever against the stone.
   // Preserve the usual clearance when running out to sea.
   if(abs(p.vx)<1||oldY<1160&&(left?p.vx<0:p.vx>0))
     p.x=left?Math.min(p.x,980+12):Math.max(p.x,2840-12);
   p.y=1160;p.drop=0
 }
}
function slideMast(p,hor,ver){
 if(p.ground||p.wet||p.grip||p.vine||p.attack||p.fire||p.toll||p.hurt||!hor||
    p.dash||p.kickLock||p.vy<0||ver>0||p.releaseEdge||p.y<630||p.y>1082)return;
 const gap=(1980-p.x)*hor;
 if(gap<24||gap>82)return;
 p.wall=p.wallDir=-hor;p.wallTime=.12;p.kickFloat=p.tuck=0;
 p.x=1980-hor*75;p.vx=0;p.vy=Math.min(114,p.vy)
}
function dockFlow(x,y){
 // Water pumped back up around the keel, and a weak counterflow into
 // the mouths below. The plume, the swimmer and the foam share this field.
 const dx=jetMouth(x)-x,stream=Math.exp(-dx*dx/12100);
 const throat=settle01((1955-y)/175);
 const edge=Math.sin((y-1260)*.008+T)*16;
 if(flags.divingMain){
   const gate=settle01((x-335)/340)*settle01((3260-x)/450);
   const jet=Math.exp(-((y-1998)**2)/15600),back=Math.exp(-((y-1550)**2)/11500);
   return [edge+dx*stream*(1.25-throat)+gate*(1750*jet-385*back),
     -stream*throat*331+gate*jet*clamp((1998-y)*3.5,-165,165)]
 }
 return [edge+dx*stream*(1.25-throat),-stream*throat*331+Math.sin(T+x*.013)*19]
}
function jetFeed(y,dx){
 return settle01((2010-y)/155)*settle01((178-abs(dx))/99)
}
function trimJet(p,dt,x,y){
 const dx=jetMouth(p.x)-p.x;
 const feed=jetFeed(p.y,dx);
 if(!feed)return;
 // A cross-stroke can pass right through. Dive against it to reach the
 // wreck. Swim into the column to make the whole lift in one motion.
 if(y>0){p.vy+=dt*feed*y*1840;return}
 const into=clamp(Math.max(-y,p.stroke&&p.finY<-.4?1:0),0,1);
 if(!into)return;
 p.vx=lerp(p.vx,dx*5+x*145,1-Math.exp(-dt*feed*into*19));
 const open=settle01((1880-p.y)/510);
 p.vy=lerp(p.vy,-850-open*920,1-Math.exp(-dt*feed*into*38))
}
function breachDock(p,hor){
 const x=jetMouth(p.x);
 if(abs(p.x-x)>162||p.vy>=-432)return;
 // The closer to the centre the swimmer exits, the more of the head
 // becomes lift. A lateral dolphin kick trades that height for distance.
 const core=settle01((166-abs(p.x-x))/100);
 const drive=clamp((-p.vy-424)/1190,0,1)*core;
 if(drive<.12)return;
 p.vy=Math.max(-2070,p.vy-370*drive);
 p.vx+=hor*237*drive;p.tuck=.41;p.reef=false;p.reboundAt=p.launchAt=T;
 p.swingCarry=.39;p.stroke=p.dash=0;p.air=0;
 ring(p.x,surface,131,cold,.35);beep('castOff');
 for(let k=0;k<37;k++){
   const v=rnd(-1,1);
   fx(p.x+v*35,surface,v*230,p.vy*rnd(.28,.73),rnd(.25,.87),'spray',k%4?cold:cream,rnd(2,6))
 }
}
// An optional bypass hidden below the diving party. The ratchet
// can be heard under water. No prompt or coins on the surface.
fieldNotes.divingMain=['The little mouths','Under Gaspar’s feet there’s a wheel marked SCOUR. Open it and the sand runs east along the bottom. The draught above runs west. Stand on the east grate when the pipes cough.'];
function dockFind(near){
 near(379,1998,flags.divingMain?'Shut the scour':'Open the scour','coil',()=>{
   flags.divingMain=!flags.divingMain;recordNote('divingMain');
   shake=4;beep('haul');beep('latch');ring(389,1998,105,cold,.43);
   if(flags.divingMain){
     // Clear the lip of the outlet. After this initial push it is just
     // another current. A kick out of the flow can catch either upwell.
     hero.vx=513;hero.vy=clamp((2069-hero.y)*3,-226,226);
     hero.face=1;hero.dash=0;
     for(let i=0;i<32;i++)fx(399,1998+rnd(-39,39),rnd(160,345),rnd(-5,5),1.8,'foam',cold,i%4+2)
   }
 },hero.wet,128,142)
}
