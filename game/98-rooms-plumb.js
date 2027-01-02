// The Plumb Line. Astra's painting is one chamber with two right ways up. A
// single chain runs down through a sheet of water, and the far side hangs
// from it like a reflection that somebody lives in.
//
// You climb down. Near the water your weight goes odd and loose drops of it
// collect round the chain. One foot goes through and your legs are pulled the
// other way, you come round the links hand over hand, and you find that you
// are climbing up. Then the picture turns over, last. Whoever keeps holding
// Down all the way through arrives climbing upward, and never let go of Down.
// Nothing on the screen explains it.
//
// The crossing is Astra's idea and Justin's decision. The first visit's held
// gate, which turns out to have been held by you, comes from her plan for it.
// The disc, the bowl at the door and their wording are proposals.
//
// It is two rooms. The far one is the same painting turned over, so a point
// (x, y) on one side is (wide - x, high - y) on the other.
const plumbK=townK,plumbW=1440,plumbH=720;
const chainRooms={
 chainHouse:{x:718,water:361,top:150,other:'farSide'},
 farSide:{x:722,water:359,top:150,other:'chainHouse'}
};
// At 30 samples a second an eleven second crossing takes under 24 KiB.
// Keep only movement. No inventory, live actor references, or arbitrary
// objects from a save are ever handed to the figure painter.
const plumbRate=30,plumbLimit=11*plumbRate,plumbPeriod=Math.round(1/(plumbRate*STEP));
let plumb;
function resetPlumb(saved){
 plumb={turn:0,latch:false,letGo:-9,gate:0,gateOn:false,since:0,rec:[],ticks:0,haul:0,shown:false,
   ...saved};
}
resetPlumb();
function plumbRecord(){
 if(!plumb.shown&&!plumb.rec?.length&&!chainRooms[place]&&!flags.fare)return;
 const {shown,gateOn,gate,since,haul,turn,ticks,rec}=plumb;
 return {shown,gateOn,gate,since,haul,turn,ticks,rec:rec||[]}
}
function validPlumb(b,s){
 const inRange=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
 if(!b||typeof b!=='object'||Object.keys(b).length!==8||
    typeof b.shown!=='boolean'||typeof b.gateOn!=='boolean'||
    !inRange(b.gate,0,1)||!inRange(b.turn,0,1)||!inRange(b.since,0,2)||
    !Number.isInteger(b.ticks)||!inRange(b.ticks,0,plumbPeriod-1)||!inRange(b.haul,0,14)||
    b.haul&&(s.place!=='farSide'||s.flags.plumb!==1)||
    !Array.isArray(b.rec)||b.rec.length>plumbLimit)return false;
 return b.rec.every(r=>Array.isArray(r)&&r.length===13&&r.every(Number.isInteger)&&
    inRange(r[0],0,plumbW*8)&&inRange(r[1],-plumbH*8,plumbH*8)&&
    abs(r[2])<=4096&&abs(r[3])<=4096&&abs(r[4])===1&&inRange(r[5],0,2)&&
    inRange(r[6],0,250)&&inRange(r[7],0,2000)&&inRange(r[8],0,100)&&
    inRange(r[9],0,100)&&inRange(r[10],32,256)&&abs(r[11])<=100&&inRange(r[12],0,250))
}
function rememberCrossing(p){
 if(flags.fare)return;
 if(plumb.ticks){plumb.ticks--;return}
 plumb.ticks=plumbPeriod-1; // one sample every four 120 Hz steps
 const rec=plumb.rec??=[],s=p.stride;
 // x,y in eighths of a pixel, velocity, facing, contact, dash clock,
 // distance phase and weight of the walk, run, stride, turning and leap.
 const [step,advance,run,span,face]=livingCelia()&&westPier.gait()||
   [p.walk*3.68%2,s?.advance||0,s?.run||0,stepLength(p),s?.heading??p.face];
 const r=Math.round;
 const frame=[r(p.x*8),r(p.y*8),r(p.vx),r(p.vy),p.face,p.climb?2:p.ground?1:0,
   r(1000*p.dash),r(step*1000),r(advance*100),r(run*100),r(span),r(face*100),r((s?.pose||0)*100)];
 // Keep the hesitation but leave out long waits. The last stretch to
 // the niche must still play for someone who stopped to study the gate.
 const same=f=>f&&f[0]===frame[0]&&f[1]===frame[1]&&f[4]===frame[4]&&f[5]===frame[5];
 if(rec.length>=18&&same(rec.at(-1))&&same(rec.at(-18))&&rec.slice(-18).every(same))return;
 if(rec.length===plumbLimit)rec.shift();
 rec.push(frame)
}
const plumbFlip=()=>{
 if(!Object.hasOwn(art,'plumbFlip')&&art.plumbLine){
   const c0=document.createElement('canvas');c0.width=1774;c0.height=887;const q=c0.getContext('2d');
   q.translate(1774,887);q.rotate(Math.PI);q.drawImage(art.plumbLine,0,0);art.plumbFlip=c0
 }
 return 'plumbFlip'
};
const overThere=()=>place==='farSide';
paintedRoom('chainHouse',{name:'The Chain House',label:'Chain House',k:plumbK,plates:[['plumbLine',0]],noFloor:true,floor:880,chart:[-1,8],
 start:{x:300,y:312},
 ground:[[166,566,312],stair(250,222,408,306),[1340,1774,364]],
 doors:[
   {x:214,y:312,n:'Up to the last arch',tag:'door',r:70,go:()=>enterPainted('coveredStairs4',668,782,1)},
   {x:1565,y:364,n:'The niche',tag:'vow',r:52,when:()=>plumb.gate>.7&&!flags.fare,go:()=>takeFare()},
   {x:1478,y:364,n:'The coil of rope',tag:'pulley',r:44,when:()=>!!flags.fare||!plumb.gateOn,go:()=>say([[localHero(),flags.plumb>1?'I tied that knot.':flags.fare?'The rope goes straight down through the water. It’s dry.':'It goes over the wheel, and down through the water, and there isn’t a wet inch on it.']])}
 ],
 wall:'The arches go on, but the floor doesn’t.',
 step:(p,dt)=>{plumbWeight(p,dt);firstVisit(p,dt)},
 paint:()=>{fareNiche(false);plumbRope(false);if(plumb.gateOn&&!flags.fare)otherHand()},
 front:()=>plumbWater()
});
paintedRoom('farSide',{name:'The Other Side',label:'Other Side',k:plumbK,plates:[[plumbFlip,0]],noFloor:true,floor:880,chart:[-1,9],
 start:{x:380,y:287},
 ground:[[236,498,287],stair(240,287,44,428)],
 doors:[
   {x:262,y:287,n:()=>flags.plumb>1?'Your knot':'Take the rope',tag:'pulley',r:46,when:()=>!plumb.haul,go:()=>takeRope()},
   {x:358,y:287,n:'Look out',tag:'flats',r:42,go:()=>lookOverThere()},
   {x:452,y:287,n:'A bowl of water',tag:'vow',r:44,go:()=>say(which==='celia'?[['Celia','That’s my bed.'],['Celia','It wants making.']]:[['Silvio','That’s a bed. Somebody’s left a red blanket on it.'],['Silvio','I know that blanket.']])}
 ],
 views:[{x:452,y:287,r:62,art:'bertaRoom',cut:[900,300,771,600],k:.5,over:(x,y,w,h)=>{g.fillStyle='rgba(40,60,160,.28)';g.fillRect(x,y,w,h);for(let i=0;i<5;i++){const r=((T*.3+i/5)%1);g.strokeStyle=`rgba(214,228,255,${(1-r)*.4})`;g.lineWidth=2;g.beginPath();g.ellipse(x+w/2,y+h/2,r*w*.48,r*h*.4,0,0,rad);g.stroke()}}}],
 wall:'It goes on. So do the lights.',
 step:(p,dt)=>{plumbWeight(p,dt);if(plumb.haul>0)haulRope(p,dt);
   // The stair goes down into the water. Anyone washed up against it can use it.
   if(!p.ground&&!p.climb&&p.x<84&&p.y>330&&(held('right')||held('up')||held('jump'))){p.x=62;p.y=336;p.vx=p.vy=0;p.ground=true;beep('step')}},
 paint:()=>{plumbMirror();plumbRope(true);scallop(452*plumbK-leftEdge(),287*plumbK-scrollYpx,38)},
 front:()=>plumbWater()
});
// ---- weight ---------------------------------------------------------------
// Near the water things weigh less. Under it they fall up. Anyone who lets go
// of the chain ends up bobbing in the boundary, dry, within reach of it.
function plumbWeight(p,dt){
 const o=chainRooms[place];
 plumb.turn=Math.max(0,plumb.turn-dt/1.3);
 if(plumb.turn>0&&plumb.turn-dt/1.3<=0&&!plumb.named){plumb.named=true;banner(rooms[place].name,1.9)}
 if(p.climb||p.ground)return;
 const d=p.y-o.water;
 // A third of her weight is already somewhere else.
 p.vy-=640*dt;
 if(d>-90){
   const f=d<0?.3*(d+90)/90:.3+d/86;
   p.vy-=2080*Math.min(2.7,f)*dt;p.vy*=Math.exp(-dt*(d>0?1.9:.4));
   if(d>0&&!plumb.in){plumb.in=true;beep('skim')}
 }else plumb.in=false
}
// Which way up she is on the chain. 0 is the way she came, 1 is over.
const chainTurn=p=>p.climb&&!p.climb.low&&chainRooms[place]?smooth01((p.y-chainRooms[place].water-6)/136):0;
function chainRide(p,hor,ver,dt){
 const o=chainRooms[place];
 if(!o)return false;
 if(plumb.haul>0&&overThere())return true;
 if(p.hurt){if(p.climb)leaveChain(p);return false}
 if(!p.climb){
   if(T-plumb.letGo<.3||p.ground||abs(p.x-o.x)>40||p.y>o.water+150)return false;
   p.climb={pole:o.x,face:Math.sign(o.x-p.x)||p.face,grabX:p.x,age:0,flash:.12,low:p.y>o.water-4?1:0};
   p.face=p.climb.face;p.vx=p.vy=p.buffer=p.grace=p.glide=p.kickFloat=p.land=p.wall=p.wallTime=p.drop=p.air=p.dash=0;
   beep('chairChain')
 }
 const c0=p.climb,turned=chainTurn(p);
 if(!held('down'))plumb.latch=false;
 if(plumb.latch)ver=-1;
 if(hit('jump')&&turned<.08&&plumb.turn<.3){
   leaveChain(p);p.vx=hor*430;p.vy=-620;p.face=hor||p.face;p.launchAt=T;p.air=0;beep('jump');return false
 }
 c0.age+=dt;c0.flash=Math.max(0,c0.flash-dt);
 p.x=lerp(c0.grabX,c0.pole-20*c0.face,1-Math.max(0,1-c0.age/.1)**2);
 const before=(rooms[place].floor-p.y)/railPitch;
 const rate=ver*(ver<0?196:214)*(1-.17*Math.cos(before*rad));
 p.vy=ver?lerp(p.vy,rate,1-Math.exp(-dt*22)):lerp(p.vy,0,1-Math.exp(-dt*20));
 let y=p.y+p.vy*dt;
 // Caught from the water, she pulls herself up to it before anything else.
 if(c0.low){y=p.y+(o.water-30-p.y)*(1-Math.exp(-dt*13));p.vy=0;if(y<o.water-22)c0.low=0}
 // The ring at the waterline lets nobody through without the fare.
 if(!flags.fare&&y>o.water+3){
   y=o.water+3;p.vy=0;
   if(ver>0&&T-(plumb.stopAt??-9)>1.4){plumb.stopAt=T;beep('tink');
     if(!plumb.told){plumb.told=true;say([[localHero(),'The ring turns, and then it doesn’t.'],[localHero(),which==='celia'?'There’s a hollow in it. About the size of an earring.':'There’s a hollow in it. I’ve got something that size round my neck, and it isn’t coming off.']])}}
 }
 p.y=Math.max(o.top,y);if(p.y===o.top)p.vy=0;
 const after=(rooms[place].floor-p.y)/railPitch;
 if(Math.round(after)!==Math.round(before)){c0.flash=.1;beep('chairChain')}
 if(p.y>o.water+216)crossOver(p);
 return true
}
function leaveChain(p){plumb.letGo=T;p.climb=null;p.wallTime=p.wall=0}
// She is through. The far room takes her where she hangs, drawn upside down,
// so for a moment nothing on the screen has changed. Then the picture turns.
function crossOver(p){
 const o=chainRooms[place],l=leftEdge(),y=p.y,age=p.climb.age,was=p.vy,latch=held('down');
 arrive(o.other,chainRooms[o.other].x,plumbH+200-y,-p.face);
 const q=chainRooms[place];
 p.climb={pole:q.x,face:p.face,grabX:q.x-20*p.face,age:1+age,flash:0};p.x=q.x-20*p.face;
 p.ground=false;p.vx=0;p.vy=-was;fade=0;toastTime=0;plumb.named=false;plumb.latch=latch;plumb.turn=1;plumb.in=false;
 const edge=clamp(plumbW-frameWidth()-l,0,plumbW-frameWidth());trackX=clamp(edge+(frameWidth()-W)/2,0,span()-W);cam=snap(trackX);
 beep('breach');
 if(!flags.plumb){flags.plumb=1;recordNote('plumb')}
}
// The whole picture, about its middle, while it comes round.
function plumbView(){
 if(!plumb.turn||!chainRooms[place])return;
 const a=Math.PI*smooth01(plumb.turn),fw=frameWidth(),sn=Math.sin(a),cs=abs(Math.cos(a));
 // Close enough that no corner of the frame ever looks past the painting.
 const z=Math.max(1,(fw*sn+H*cs)/H,(fw*cs+H*sn)/fw);
 g.translate(fw/2,H/2);g.rotate(a);g.scale(z,z);g.translate(-fw/2,-H/2)
}
// Her own turn, about her hands.
function plumbHero(p){
 const a=chainTurn(p);if(!a)return;
 const px=p.climb.pole,py=p.y-100;
 g.translate(px,py);g.rotate(Math.PI*a*(p.climb.face||1));g.translate(-px,-py)
}
// ---- the first visit -------------------------------------------------------
// Somebody hauls on the rope as you come in, and the grille goes up. It stays
// up for as long as it takes you. What you do is remembered.
function firstVisit(p,dt){
 rememberCrossing(p);
 if(flags.fare){
   plumb.gateOn=flags.plumb>1||p.x>1480*plumbK&&p.y<400&&plumb.gateOn;
 }else if(!plumb.gateOn){
   plumb.since+=dt;
   if(plumb.since>1.5){plumb.gateOn=true;beep('haul')}
 }
 const was=plumb.gate;
 plumb.gate=clamp(plumb.gate+(plumb.gateOn?dt/1.5:-dt*3.4),0,1);
 if(was>0&&!plumb.gate){beep('latch');shake=3}
 if(was<1&&plumb.gate===1)beep('lock');
}
function takeFare(){
 flags.fare=true;
 prize('A gold sun');
 say(which==='celia'?[['Celia','It’s the pair to my earring.'],['Celia','I’ve never had a pair to my earring.']]:
   [['Silvio','It’s the same as mine. Same maker, same little crooked ray.'],['Silvio','Mine was my father’s.']])
}
// Seen down through the water on that first visit: someone hanging the wrong
// way up, leaning on a rope.
function otherHand(){
 const l=leftEdge();
 g.save();g.translate(-l,-scrollYpx);g.beginPath();g.rect(0,chainRooms.chainHouse.water+4,plumbW,400);g.clip();
 g.translate(plumbW,plumbH);g.rotate(Math.PI);
 g.filter='brightness(.62) saturate(.8) hue-rotate(-24deg)';g.globalAlpha=.9;
 paintHauler({...newPlayer(),h:hero.h,x:262*plumbK,y:287*plumbK,ground:true,face:-1},plumb.gate*2);
 g.filter='none';g.restore()
}
// Sample between fixed-step positions. Interpolate the stepping foot across
// a cycle boundary too. A stationary player at the rope must never supply
// the feet, aim, or posture of the person running through the grille.
function recalledStep(rec,time){
 const t=clamp((time-.75)*plumbRate,0,rec.length-1),i=Math.floor(t),u=t-i;
 const a=rec[i],b=rec[i+1]||a,f=u<.5?a:b;
 const read=k=>lerp(a[k],b[k],u);
 const step=((a[7]+u*((b[7]-a[7]+3000)%2000-1000)+2000)%2000)/1000;
 const face=f[4],onChain=f[5]===2,ground=f[5]===1;
 const advance=read(8)/100,run=read(9)/100,heading=f[11]/100;
 const stride={...emptyStride(),advance,run,heading,air:ground?0:1,pose:read(12)/100,wind:advance};
 return {...newPlayer(),x:read(0)/8,y:read(1)/8,vx:read(2),vy:read(3),face,h:hero.h,ground,
   climb:onChain?{pole:chainRooms.chainHouse.x,face}:null,dash:read(6)/1000,walk:step/3.68,
   stride,gait:{still:0,rest:0,start:0,brake:0},span:f[10]}
}
function drawGhost(p){
 g.save();
 if(livingCelia()){
   if(p.climb)quietFeet.draw(p,null,westPier.poses());
   else{
     const s=p.stride,face=Math.sign(s?.heading)||p.face;
     const canvas=westPier.pastPose(p,p.walk*3.68,s?.advance||0,s?.run||0,p.span||56,face);
     g.translate(snap(p.x),snap(p.y));g.scale(face*p.h/147,p.h/147);
     g.drawImage(canvas,-88,-165)
   }
 }else if(!driveFigure(p,p.climb||p.dash?pearlAccent:null))drawHero(g,art,heroPose(p));
 g.restore()
}
// The line runs UP out of the water. Four short pulls, then both hands
// hold the weight as the traveller goes by. The very same action is visible
// through the water on the first visit, before we learn whose hands they are.
const pullPhase=t=>clamp((t-.21)*2.5,0,4);
function paintHauler(p,t){
 const E=settle01,grip=E(t/.24),pull=pullPhase(t),beat=pull*rad;
 const lift=Math.sin(beat*.5)**2,brace=E((t-1.53)/.47);
 const load=(1-brace)*lift,look=grip*(.24-.09*load+.21*brace);
 const x=-1-4*grip-3*load,y=-83+grip*(11-8*load-6*brace)+.48*Math.sin(T*3.8);
 const pitch=-.035+grip*(.34-.24*load-.21*brace);
 const legs=[[-8-11*grip,-10.5,0],[3+10*grip,-10.5,0]];
 const hands=[0,1].map(i=>{
   const u=(pull+i)%2,free=Math.sin(Math.PI*Math.max(0,u-1))**2;
   const height=-82-36*(u<=1?E(u):1-E(u-1));
   return [lerp(i?7:-4,26-11*free,grip),lerp(-73,height+brace*(i?10:-12),grip),lerp(1.42,-.09,grip),grip*(1-free)]
 });
 if(!livingCelia())return driveFigure(p,(p,m,near,far,hand,other)=>{
   m.s={...m.s,steel:0};m.sideways=1;m.yaw=0;
   climbSpine(m,x/m.k,y/m.k,pitch,look,1);
   for(let i=0;i<2;i++){
     placeLimb(m,i?far:near,!!i,true,legs[i][0]/m.k,legs[i][1]/m.k,0,1);
     placeLimb(m,i?other:hand,!!i,false,hands[i][0]/m.k,hands[i][1]/m.k,0,1)
   }
 });
 const poses=westPier.poses(),arms=hands.map(([u,v,a,close],i)=>{
   const arm=poses.reach(x+31*Math.sin(pitch)+(i?3:-3),y-31*Math.cos(pitch),u,v,a,close);
   arm.push(close);return arm
 });
 const frame={x,y,legs,knees:[[0,0,0],[0,0,0]],pitch,look,near:arms[0],far:arms[1],
   lag:-.74+.24*load,wind:.14,cloth:1,lift:.15,grip};
 const img=poses.custom(frame,T);
 westPier.shadow(p,{face:-1},legs.map(([x,y])=>({x:x*3.25,y:y*3.25})));
 g.save();g.translate(snap(p.x),snap(p.y));g.scale(-p.h/147,p.h/147);
 g.drawImage(img.canvas,img.x,img.y);g.restore();
 return true
}
function takeRope(){
 if(flags.plumb>1){say([[localHero(),which==='celia'?'A bakers’ hitch. I learned it off Berta.':'It’ll hold. It did hold.']]);return}
 plumb.haul=.001;hero.vx=hero.vy=0;hero.face=-1;beep('haul')
}
// The other end of it. The rope is heavy, and then, down through the water,
// somebody comes in by the stair and runs for the gate.
function haulRope(p,dt){
 if(hit('jump')||hit('use')){
   plumb.haul=0;plumb.gate=0;press.delete('use');beep('latch');return
 }
 plumb.haul+=dt;p.vx=p.vy=0;p.x=lerp(p.x,262*plumbK,Math.min(1,26*dt));p.face=-1;
 for(const k of ['jump','dash','attack','use','left','right'])press.delete(k);
 plumb.gate=Math.min(1,plumb.gate+dt/1.5);
 const long=Math.max(2.1,(plumb.rec?.length||0)/plumbRate+1.2);
 if(plumb.haul<=1.8&&Math.floor(plumb.haul*2.5)!==Math.floor((plumb.haul-dt)*2.5))beep('haul');
 if(plumb.haul<long)return;
 // The answer is in the player's own movement. If an older save has no
 // recording, let the latch close without inventing somebody else's run.
 plumb.haul=0;flags.plumb=2;plumb.gateOn=true;beep('lock');recordNote('rope');
 plumb.rec=[]
}
// The near side, seen from the far one: the gate, and whoever is going for it.
function plumbMirror(){
 const l=leftEdge();
 g.save();g.translate(-l,-scrollYpx);g.beginPath();g.rect(0,chainRooms.farSide.water+3,plumbW,420);g.clip();
 g.translate(plumbW,plumbH);g.rotate(Math.PI);
 fareNiche(true);
 if(plumb.haul>0&&plumb.rec?.length){
   g.globalAlpha=.86;drawGhost(recalledStep(plumb.rec,plumb.haul));g.globalAlpha=1
 }
 g.restore()
}
// The arch at the end of the right-hand walk, its grille, and the little
// shelf behind it. Written in the near room's world pixels.
function fareNiche(world){
 const l=world?0:leftEdge(),t=world?0:scrollYpx,k=plumbK,x0=Math.round(1531*k)-l,x1=Math.round(1599*k)-l,y0=Math.round(112*k)-t,y1=Math.round(345*k)-t,w=x1-x0;
 g.save();g.beginPath();g.moveTo(x0,y1);g.lineTo(x0,y0+34);g.quadraticCurveTo(x0,y0,(x0+x1)/2,y0-2);g.quadraticCurveTo(x1,y0,x1,y0+34);g.lineTo(x1,y1);g.closePath();g.clip();
 const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'#160d12');q.addColorStop(1,'#3a2018');g.fillStyle=q;g.fillRect(x0,y0-4,w,y1-y0+8);
 // A shelf, a bowl, and what somebody left in it.
 const sy=y1-58;g.fillStyle='#8a5a38';g.fillRect(x0+6,sy,w-12,5);g.fillStyle='#d99a5c';g.fillRect(x0+6,sy,w-12,2);
 const gl=g.createRadialGradient((x0+x1)/2,sy-12,2,(x0+x1)/2,sy-12,46);gl.addColorStop(0,flags.fare?'rgba(255,190,90,.14)':'rgba(255,206,110,.62)');gl.addColorStop(1,'rgba(255,170,70,0)');g.fillStyle=gl;g.fillRect(x0,y0,w,y1-y0);
 scallop((x0+x1)/2,sy,38);
 if(!flags.fare)sunDisc((x0+x1)/2,sy-25+Math.sin(T*2)*1.5,8);
 // The grille, iron bars with a rail, drawn up into the crown of the arch.
 const up=Math.round(smooth01(plumb.gate)*(y1-y0-16)),j=plumb.gateOn&&plumb.gate===1&&!flags.fare?Math.round(Math.sin(T*23)):0;
 for(let i=0;i<5;i++){const x=x0+4+i*(w-10)/4;g.fillStyle='#1c1418';g.fillRect(Math.round(x),y0-up+j,5,y1-y0);g.fillStyle='#8c6a4a';g.fillRect(Math.round(x),y0-up+j,2,y1-y0)}
 for(const v of [.22,.55,.92]){const y=Math.round(y0-up+j+(y1-y0)*v);g.fillStyle='#1c1418';g.fillRect(x0,y,w,7);g.fillStyle='#b98a56';g.fillRect(x0,y,w,2)}
 g.restore()
}
// The sun on Celia's ear, Silvio's chain and Peanut's collar.
function sunDisc(x,y,r){
 g.save();g.translate(Math.round(x),Math.round(y));
 g.fillStyle='#5c2c08';g.beginPath();g.arc(0,0,r+1,0,rad);g.fill();g.fillStyle='#ffc44a';g.beginPath();g.arc(0,0,r,0,rad);g.fill();
 g.strokeStyle='#a85f12';g.lineWidth=1;for(let i=0;i<10;i++){const a=i/10*rad;g.beginPath();g.moveTo(Math.cos(a)*r*.45,Math.sin(a)*r*.45);g.lineTo(Math.cos(a)*r*.92,Math.sin(a)*r*.92);g.stroke()}
 g.fillStyle='#fff0b4';g.beginPath();g.arc(-r*.12,-r*.12,r*.36,0,rad);g.fill();g.restore()
}
// The rope comes off the painted coil, goes through the water, and up to the
// landing on the far side.
function plumbRope(far){
 const k=plumbK,x=Math.round((far?226:1548)*k)-leftEdge();
 const a=Math.round((far?135:402)*k)-scrollYpx,b=Math.round((far?486:752)*k)-scrollYpx;
 const tight=plumb.haul>0||plumb.gateOn;
 const pull=pullPhase(far?plumb.haul:plumb.gate*2);
 const shift=Math.floor(36*settle01(pull%1))*(far?1:-1);
 // The winding follows the loaded hand. A loose line drifts from the
 // middle, keeping the same fixed contact at the end in either room.
 for(let i=0;i<b-a;i++){
   const sway=tight?.57*Math.sin(T*13+i*.025):5*Math.sin(i*.023+T*.8);
   const u=Math.round(x+sway*Math.sin(i/(b-a)*Math.PI)),y=a+i;
   g.fillStyle='#37111a';g.fillRect(u-3,y,7,1);
   g.fillStyle='#a1491d';g.fillRect(u-2,y,5,1);
   g.fillStyle='#f9ac61';g.fillRect(u-2+((i+shift+36)%6>>1),y,2,1)
 }
 if(far){
   g.fillStyle='#48121a';g.fillRect(x-6,a-2,13,11);
   g.fillStyle='#bf6224';g.fillRect(x-5,a-1,11,7);
   g.fillStyle='#ffe397';g.fillRect(x-4,a,7,2)
 }
}
// The sheet of water between the two, and the loose drops that gather to it.
function plumbWater(){
 const o=chainRooms[place],l=leftEdge(),fw=frameWidth(),y=o.water,p=hero;
 const near=p.climb?smooth01((p.y-(y-170))/170):0;
 for(let x=Math.floor(l/6)*6;x<l+fw;x+=6){
   const s=Math.sin(T*2.1+x*.061)+Math.sin(T*1.3-x*.023);if(s<.7)continue;
   g.fillStyle=s>1.5?'rgba(255,240,196,.85)':'rgba(214,230,255,.5)';g.fillRect(x,Math.round(y+Math.sin(x*.05+T)*2),5,1+(s>1.6))
 }
 for(let i=0;i<30;i++){
   // Drops hang above it and below it, and come to her as she comes down.
   const side=i%2?1:-1,a=i*2.4+T*(.5+i%5*.11),r=lerp(250+i*17%260,26+i*7%70,near*.85);
   const x=o.x+Math.cos(a)*r,d=(10+i*13%46)*(1-near*.55)*(.7+.3*Math.sin(T*1.7+i)),z=2+i%3;
   g.fillStyle='rgba(28,44,96,.7)';g.fillRect(Math.round(x)-1,Math.round(y+side*d)-1,z+2,z+2);
   g.fillStyle=i%4?'#dcecff':'#ffe2a0';g.fillRect(Math.round(x),Math.round(y+side*d),z,z)
 }
 // The gold ring answers the fare.
 if(p.climb&&flags.fare&&abs(p.y-y)<70){
   g.globalCompositeOperation='lighter';const w=g.createRadialGradient(o.x,y,3,o.x,y,120);
   const e=1-abs(p.y-y)/70;w.addColorStop(0,`rgba(255,206,110,${.7*e})`);w.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=w;g.fillRect(o.x-120,y-120,240,240);g.globalCompositeOperation='source-over'
 }
 if(plumb.stopAt&&T-plumb.stopAt<.5)star(o.x,y,10*(1-(T-plumb.stopAt)*2),gold)
}
// ---- the door everybody walks past ------------------------------------------
// The green door by the last arch is shut, and always has been. Someone puts
// a bowl of water on its step at night, as they do all over town. Before she
// has seen Vesper it is a bowl of water. Afterwards she looks at what is in
// it, and the door in the water is open. Then so is the other one.
const doorKnown=()=>!!arc.liria?.heard||!!flags.fare;
{
 const o=paintedPlan.coveredStairs4,k=townK,dx=668*k,dy=782*k;
 o.doors.push({x:dx,y:dy,r:58,vr:150,tag:'door',n:()=>doorKnown()&&plumb.shown?'The green door':'A bowl of water',
   go:()=>{
     if(!doorKnown()){say([[localHero(),which==='celia'?'Somebody fills it every night. You step over it. You don’t ask.':'A bowl of clean water on a doorstep. I passed six of them coming down.']]);return}
     if(!plumb.shown){plumb.shown=true;beep('latch');say([[localHero(),'It’s open. In there, it’s open.']]);return}
     if(!flags.fare)Object.assign(plumb,{since:0,gateOn:false,gate:0,rec:[],ticks:0});
     enterPainted('chainHouse',300,312,1)
   }});
 o.views.push({x:dx,y:dy,r:74,art:'stairsQuay',cut:[520,250,300,430],k:.84,over:(x,y,w,h,z)=>bowlDoor(x,y,w,h,z)});
 const old=o.paint;
 o.paint=()=>{old?.();scallop(Math.round(706*k)-leftEdge(),Math.round(652*k)-scrollYpx,46);if(plumb.shown&&doorKnown())doorAjar()}
}
// What the water shows: the same door the other way up, and a line of light.
function bowlDoor(x,y,w,h,z){
 const img=art.stairsQuay;if(!img)return;
 const cx=x+w/2,cy=y+h/2,rx=w*.47,ry=h*.47;
 g.save();g.fillStyle='#04050f';g.fillRect(x,y,w,h);
 g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,rad);g.save();g.clip();
 for(let i=0;i<h;i+=3){const d=Math.sin(i*.07+T*2.4)*2.4;g.drawImage(img,520,250+430*(1-(i+3)/h),300,430*3/h,x+d,y+i,w,3)}
 g.fillStyle='rgba(24,40,120,.34)';g.fillRect(x,y,w,h);
 if(doorKnown()){
   // Upside down, so the step is at the top. Gold comes through the crack.
   const u=w/300,v=h/430,m=x+(666-520)*u,top=y+(680-642)*v,bot=y+(680-420)*v;
   g.globalCompositeOperation='lighter';
   const q=g.createLinearGradient(m-62,0,m+62,0);q.addColorStop(0,'rgba(255,150,50,0)');q.addColorStop(.5,'rgba(255,196,100,.95)');q.addColorStop(1,'rgba(255,150,50,0)');
   g.fillStyle=q;g.fillRect(m-62,top,124,bot-top);g.globalCompositeOperation='source-over';
   g.fillStyle='#ffe9b0';for(let i=top;i<bot;i+=3)g.fillRect(Math.round(m-5+Math.sin(i*.07+T*2.4)*2.4),i,10,3)
 }
 for(let i=0;i<4;i++){const r=((T*.35+i/4)%1);g.strokeStyle=`rgba(214,228,255,${(1-r)*.4})`;g.lineWidth=2;g.beginPath();g.ellipse(cx,cy,r*rx,r*ry,0,0,rad);g.stroke()}
 g.restore();
 for(const [r,c0,n] of [[3,'#d9d0e6',9],[-2,'#8f86ad',3],[9,'#2f49bd',3]]){g.strokeStyle=c0;g.lineWidth=n;g.beginPath();g.ellipse(cx,cy,rx+r,ry+r,0,0,rad);g.stroke()}
 g.restore()
}
function doorAjar(){
 const k=townK,l=leftEdge(),x=Math.round(666*k)-l,y=Math.round(428*k)-scrollYpx,h=Math.round(214*k);
 const q=g.createLinearGradient(x-26,0,x+26,0);q.addColorStop(0,'rgba(255,170,70,0)');q.addColorStop(.5,'rgba(255,214,130,.8)');q.addColorStop(1,'rgba(255,170,70,0)');
 g.fillStyle=q;g.fillRect(x-26,y,52,h);g.fillStyle='#fff0c0';g.fillRect(x-3,y,6,h)
}
// The view from the landing: a city under the lashes, and a window.
function lookOverThere(){tale.act='lashes';tale.t=0;setMode('tale');recordNote('lashes')}
function taleLashes(fw,t){
 const img=art.underLashes;if(!img)return;
 const u=smooth01((t-.6)/9.5),{s,x,y}=taleLook(img,lerp(560,1168,u),lerp(430,706,u),lerp(1.02,2.05,u));
 g.drawImage(img,x,y,img.naturalWidth*s,img.naturalHeight*s);
 // The lamp in the window moves, as if someone had got up and sat down.
 const X=v=>x+v*s,Y=v=>y+v*s;
 g.globalCompositeOperation='lighter';const w=g.createRadialGradient(X(1155),Y(715),4,X(1155),Y(715),190*s);
 w.addColorStop(0,`rgba(255,176,70,${.26+.05*Math.sin(clock*7)})`);w.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=w;g.fillRect(0,0,fw,H);g.globalCompositeOperation='source-over';
 if(t>6.4&&t<9.6){const v=smooth01((t-6.4)/3.2);g.save();g.beginPath();g.rect(X(1116),Y(640),84*s,142*s);g.clip();g.globalAlpha=.62*Math.sin(Math.PI*v);const f=castCut.windowSilhouettes[1];g.fillStyle='#1a0c06';g.beginPath();g.ellipse(X(lerp(1096,1214,v)),Y(708),13*s,16*s,0,0,rad);g.fill();g.fillRect(X(lerp(1096,1214,v))-20*s,Y(722),40*s,70*s);g.restore()}
 for(let i=0;i<40;i++){const a=(i*211+clock*14*(1+i%3))%1700-80;g.fillStyle='rgba(190,186,220,.10)';g.fillRect(X(a),Y(880+i*31%130),90*s,3*s)}
 taleBlack(1-smooth01(t/.8));taleBlack(smooth01((t-12.6)/1))
}
passageBook.addNode('chainHouse',[-1,8]);passageBook.addNode('farSide',[-1,9]);rooms.chainHouse.cell=rooms.chainHouse.wide;rooms.farSide.cell=rooms.farSide.wide;
passageBook.addEdges((edges,heard)=>{if(heard('chainHouse'))edges.push(['coveredStairs4','chainHouse']);if(heard('farSide'))edges.push(['chainHouse','farSide'])});
passageBook.addTurns('coveredStairs4',{chainHouse:'The green door by the arch, when it is open.'});
passageBook.addTurns('chainHouse',{coveredStairs4:'Back up the stair.',farSide:'Down the chain, and keep going.'});
passageBook.addTurns('farSide',{chainHouse:'Down the chain, and keep going.'});
