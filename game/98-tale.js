// The opening. A father tells a small child why nobody swims past the bell,
// and the pictures say something else. You are the swimmer. She breaks the
// surface, the world turns over, and it is the title painting. Then an old
// man at his supper, a paw in his washbowl, and the same bowl from the other
// side, with Celia looking into it.
//
// Justin's decisions (December 2026): the swim that becomes the title, the
// old man feeding Peanut, and the dish in Celia's kitchen. The narration, the
// order of the pictures and the false story are a draft for him and Astra.
//
// The swim is a real room with the real swimmer in it. A current carries her,
// so every stroke still answers the stick. Everything behind her is painted
// by swimScene(), in layers that move at their own speeds.
const taleLines=[
 [700,7000,'“Before the sea had a bottom, it had a lid.”'],
 [8600,16100,'“Under it live the Drowned, who want back everything we have.”'],
 [17500,24600,'“So the Swimmer went down with a knife in her teeth.”'],
 [26200,31800,'“And Vesper shut his eye, and the city went dark.”'],
 [33600,40300,'“And that’s why we never swim past the bell.”']
];
const swimEnd=41000,swimWide=44500,swimTop=620,swimLane=880;
const tale={act:null,t:0,scroll:swimLane,rise:0,still:null,hero:0,rung:false,fish:0,got:0,paw:0,cast:null};
const inSwim=()=>place==='firstSwim';
paintedWaters.firstSwim={top:'rgba(60,140,190,.10)',deep:'rgba(8,30,70,0)',hi:'#fff2c8d0',lo:'#8fd8ffa0',edge:'rgba(8,16,44,.5)',depth:200};
paintedRoom('firstSwim',{name:'The Swimmer',wide:swimWide,height:1600,floor:1588,s:swimTop,plates:[],seams:false,water:'firstSwim',
 backdrop:'#04122e',eye:p=>p.y-tale.scroll,step:(p,dt)=>swimStep(p,dt),paint:()=>swimScene(),front:()=>swimFront()});

// ---- getting in and out --------------------------------------------------
function visitOldMan(){
 beginTale(0);tale.act='turn';setMode('tale');taleNext()
}
function clearSwim(i){
 beforeSupper.clear();whitebait.clear();taleTouch=false;
 Object.assign(tale,{hero:i,act:null,t:0,scroll:swimLane,rise:0,rung:false,fish:0,got:0,paw:0,
   sink:0,wait:0,cast:null,still:null,answer:null,kick:0,burst:0})
}
function restoreFirstSwim(i){
 clearSwim(i);
 tale.rung=hero.x>=34700;
 if(hero.x>=swimEnd){
   // Invert the saved camera lift. Older registers have no cinematic clock.
   const lift=clamp((swimLane-trackY)/(swimLane-swimTop+372),0,1);
   tale.rise=clamp(.5-Math.sin(Math.asin(1-2*lift)/3),STEP/2.5,1-STEP/2.5);
   tale.scroll=trackY
 }
 hero.face=1;hero.wet=true;hero.attack=hero.queue=hero.fire=hero.toll=0
}
function beginTale(i){
 selected=i;route=4;start(i);
 clearSwim(i);
 visited=[];arc.journey.notes=[];
 arrive('firstSwim',420,1230,1);
 hero.runningIn=false;hero.wet=true;hero.vx=160;toastTime=0;fade=.74;
 trackY=scrollYpx=swimLane;
 SFX.scene('undertow');SFX.wet(true);infoUpdate()
}
// Leaves the story at the first thing the player controls for good.
function endTale(){
 const full=tale.act==='liria'&&tale.t>=taleActs.liria;
 tale.act=null;tale.still=null;tale.cast=null;swimPics.clear();whitebait.clear();SFX.wet(false);
 visited=[];arc.cells={};arc.journey.notes=[];elapsed=0;
 if(tale.hero===0){wakeAtBertas(full);beforeSupper.carry(tale.answer)}
 else{setMode('play');arrive('wood',60,628);hero.runningIn=true;recordNote('wood')}
}
// Leave steering, kick and dash on the same controls as the open sea.
function swimKeys(){
 if(hit('pause')){endTale();return true}
 for(const k of ['gear','book','use','toll','shoot','attack'])press.delete(k);
 return false
}
// Linger at the inhabited windows, the eyelid and the mouth of the bell.
const swimPace=x=>1120-310*(1-smooth01(x/2900))-250*settle01(1-abs(x-9300)/2050)
 -460*settle01(1-abs(x-27500)/2900)-320*settle01(1-abs(x-34900)/2100)
 -260*smooth01((x-38800)/2200);
const storyFlow=p=>tale.rise?lerp(215,43,tale.rise):Math.max(64,215+p.vx*.62);
function swimWake(p,dt){
 // Alignment is resolved after the player's ordinary stroke and dash.
 p.face=1;
 if(!tale.rise){
   p.vx=clamp(p.vx,p.dash?-524:-233,p.stroke>.12||p.dash?670:339);
   p.angle=lerp(p.angle,Math.atan2(p.vy,storyFlow(p)),.52);
   if(p.stroke>tale.kick||p.dash>tale.burst)whitebait.startle(p);
   tale.kick=p.stroke;tale.burst=p.dash
 }
 whitebait.step(p,dt)
}
function swimStep(p,dt){
 if(tale.act)return;
 const x=p.x;
 p.hp=p.max;p.face=1;p.wet=true;p.inv=0;
 if(x<swimEnd){
   p.x+=swimPace(x)*dt;
   // The lane is the height of the frame. Up and Down are hers.
   const lo=swimLane+208,hi=swimLane+601;
   if(p.y<lo){p.y=lo;p.vy=Math.max(0,p.vy)}
   if(p.y>hi){p.y=hi;p.vy=Math.min(0,p.vy)}
   tale.scroll=swimLane;
   if(!tale.rung&&x>34700){tale.rung=true;beep('bell');shake=7;impulse(x,-60)}
   if(x>800&&Math.random()<dt*9)fx(p.x+rnd(-50,20),p.y-rnd(20,70),rnd(-260,-90),rnd(-70,-20),rnd(.5,1.2),'bubble','#bfe9ff',rnd(2,4))
 }else{
   // The current turns to light. Keep the hands and wake on the
   // same arc to the surface and give the wave one impulse.
   if(!tale.rise){p.stroke=p.dash=p.cool=p.buffer=p.dodgeQueue=0;whirl(p.x,p.y-64,180,-490)}
   const last=tale.rise;
   tale.rise=Math.min(1,tale.rise+dt/2.5);
   const u=smooth01(tale.rise);
   p.x+=lerp(860,120,u)*dt;p.vx=lerp(p.vx,90,dt*3);
   tale.scroll=lerp(swimLane,swimTop-372,u);
   p.y=lerp(p.y,tale.scroll+lerp(360,392,u),1-Math.exp(-dt*5));p.vy=-60-387*Math.sin(Math.PI*tale.rise);
   if(last<.91&&tale.rise>=.91){impulse(p.x,-270);beep('skim')}
   if(tale.rise>=1)turnWorld()
 }
}
function turnWorld(){
 const s=document.createElement('canvas');s.width=frameWidth();s.height=H;
 s.getContext('2d').drawImage(c,0,0,s.width,s.height);tale.horizon=surface-scrollYpx;
 tale.still=s;tale.act='turn';tale.t=0;
 beep('breach');setMode('tale');SFX.scene('title');SFX.wet(false)
}
// ---- the swim, painted ---------------------------------------------------
const swimPics=new Map();
// One picture, or a cut of one, at its size, its two ends melted away.
function swimPic(key,s=1,fadeW=0,cut=null,tint=null){
 const id=key+s+fadeW+cut+tint;let cv=swimPics.get(id);if(cv)return cv;
 const img=art[key];if(!img?.naturalWidth&&!img?.width)return null;
 const [sx,sy,sw,sh]=cut||[0,0,img.naturalWidth||img.width,img.naturalHeight||img.height];
 cv=document.createElement('canvas');cv.width=Math.round(sw*s);cv.height=Math.round(sh*s);
 const q=cv.getContext('2d');q.imageSmoothingEnabled=s<1;q.imageSmoothingQuality='high';
 q.drawImage(img,sx,sy,sw,sh,0,0,cv.width,cv.height);
 if(tint){q.globalCompositeOperation='source-atop';q.fillStyle=tint;q.fillRect(0,0,cv.width,cv.height)}
 if(fadeW){
   q.globalCompositeOperation='destination-in';
   const m=q.createLinearGradient(0,0,cv.width,0),f=fadeW/cv.width;
   m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(f,'#000');m.addColorStop(1-f,'#000');m.addColorStop(1,'rgba(0,0,0,0)');
   q.fillStyle=m;q.fillRect(0,0,cv.width,cv.height)
 }
 swimPics.set(id,cv);return cv
}
// The far paintings, in the order she passes them. at is where the swimmer is
// when the painting stands in the middle of the frame.
const swimPlates=[
 {key:'choirReef',at:300},{key:'choirVault2',at:3100},{key:'hadalConstellation',at:5900,over:eyeOpen},
 {key:'choirDrowned2',at:9000,over:litHouses},{key:'choirDrowned',at:11850},{key:'choirDrowned3',at:14700},
 {key:'choirKilns',at:17500},{key:'choirNave',at:20350},{key:'choirFoundry2',at:23200},
 {key:'hadalPort',at:30400},{key:'choirFoundry',at:33300},{key:'choirVault3',at:36200},{key:'choirReef',at:39300},{key:'choirReef',at:42300}
];
const swimFar=.42,swimWarm=(x,y,w,h,a=1)=>{
 const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,`rgba(255,176,74,${.95*a})`);q.addColorStop(1,`rgba(214,96,34,${.92*a})`);
 g.fillStyle=q;g.fillRect(x,y,w,h)
};
function windowShape(i,x,y,h,flip=false){
 const f=windowFrames[i];if(!f||!art.windowSilhouettes)return;
 const [sx,sy,sw,sh]=f,k=h/sh;g.save();g.translate(x,y);if(flip)g.scale(-1,1);
 g.imageSmoothingEnabled=true;g.drawImage(art.windowSilhouettes,sx,sy,sw,sh,-sw*k/2,-h,sw*k,h);g.restore()
}
// There is an eye in the dark of Astra's Constellation, painted so low that
// nobody has to see it. Here the story has lit it. It looks up at the lid of
// the sea, and then at whoever is swimming past.
function eyeOpen(x,y,s){
 const img=swimPic('vesperEye',1.25);if(!img)return;
 const u=smooth01((hero.x-4300)/1300)*(1-smooth01((hero.x-7600)/700));
 if(u<=0)return;
 g.globalAlpha=u*(.9+.1*Math.sin(T*1.3));g.drawImage(img,Math.round(x+900*s-130),Math.round(y-6));g.globalAlpha=1
}
// The drowned houses have somebody in. Supper is on, and a child waves.
// drownedPanes is the same painting round each window with the openings cut
// out, so the light and whoever is home stand behind the frames and shutters.
function litHouses(x,y,s){
 const panes=swimPic('drownedPanes',s);if(!panes)return;
 const flick=.9+.06*Math.sin(T*7)+.04*Math.sin(T*13.1),seen=g.globalAlpha;
 for(const [u,v,w,h,who,tall,low,flip] of [[652,130,128,180,0,176,34],[1016,198,94,134,3,112,14],[1286,112,108,180,5,166,8],[738,496,114,260,1,196,10],[1262,462,118,308,6,214,14,true],[1586,502,76,160,4,148,6]]){
   const a=x+u*s,b=y+v*s,ww=w*s,hh=h*s;
   swimWarm(a,b,ww,hh,flick);
   g.save();g.beginPath();g.rect(a,b,ww,hh);g.clip();
   windowShape(who,a+ww/2+(who===3?Math.sin(T*6)*3:0),b+hh+low*s,tall*s,flip);
   const e=g.createRadialGradient(a+ww/2,b+hh*.5,ww*.25,a+ww/2,b+hh*.5,hh*.74);
   e.addColorStop(0,'rgba(6,52,54,.08)');e.addColorStop(1,'rgba(4,44,50,.6)');g.fillStyle=e;g.fillRect(a,b,ww,hh);
   g.restore()
 }
 g.drawImage(panes,Math.round(x+640*s),Math.round(y+90*s));
 g.globalCompositeOperation='lighter';
 for(const [u,v,r] of [[714,230,150],[1062,262,130],[1340,210,150],[795,640,190],[1322,620,210],[1624,590,120]]){
   const a=x+u*s,b=y+v*s,q=r*s,gl=g.createRadialGradient(a,b,4,a,b,q);
   gl.addColorStop(0,'rgba(255,150,60,.2)');gl.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=gl;g.fillRect(a-q,b-q,q*2,q*2)
 }
 g.globalCompositeOperation='source-over';g.globalAlpha=seen
}
// Vesper closes his eye like a roof in bad weather. The lamps under the
// lashes stay lit.
function eyeShut(l){
 const img=swimPic('underLashes',.95,210);if(!img)return;
 const at=27700,x=Math.round((at-hero.x)*.3+640-730),y=-64;
 if(x>1280||x<-1500)return;
 g.save();g.beginPath();g.rect(0,0,1280,H);g.clip();
 g.drawImage(img,x,y);
 const shut=smooth01((hero.x-26900)/1150),s=.95,top=x+80*s;
 if(shut<1){
   g.save();g.beginPath();
   [[305,0],[290,60],[262,110],[238,160],[215,215],[170,262],[88,270],[130,300],[190,332],[300,372],[420,402],[560,424],[720,436],[860,430],[1000,418],[1150,396],[1290,366],[1375,340],[1385,200],[1400,60],[1410,0]]
     .forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](x+u*s,y+v*s));g.closePath();g.clip();
   g.fillStyle='#02030c';g.fillRect(x,y,1460,520);
   const eye=swimPic('vesperEye',1.55);
   if(eye){g.drawImage(eye,Math.round(x+40),Math.round(y-10));g.globalCompositeOperation='overlay';g.fillStyle='rgba(255,120,40,.42)';g.fillRect(x,y,1460,520);g.globalCompositeOperation='source-over'}
   const lid=swimPic('vesperLid',.95);if(lid)g.drawImage(lid,Math.round(top),Math.round(y-(1-shut)*452));
   g.restore()
 }
 g.restore()
}
const taleFloor=x=>smooth01((x-7600)/900)*(1-smooth01((x-24800)/900))+smooth01((x-31400)/900)*(1-smooth01((x-39200)/1400));
function swimStrip(cut,s,par,y,alpha,tint,flip=false){
 const img=swimPic('choirLintel',s,0,cut,tint);if(!img||alpha<=0)return;
 const w=img.width,o=((hero.x*par)%w+w)%w;
 g.globalAlpha=alpha;
 for(let x=-o;x<1280;x+=w-2)g.drawImage(img,Math.round(x),y);
 g.globalAlpha=1
}
// Something standing at a place in the story, in a layer of its own speed.
function swimThing(key,at,par,s,y,cut,{tint=null,alpha=1,flip=false}={}){
 const x=Math.round((at-hero.x)*par+600);
 const w=(cut?cut[2]:600)*s;if(x>1320+w||x<-w-40)return null;
 const img=swimPic(key,s,0,cut,tint);if(!img)return null;
 g.globalAlpha=alpha;
 if(flip){g.save();g.translate(x+w/2,y);g.scale(-1,1);g.drawImage(img,-w/2,0);g.restore()}
 else g.drawImage(img,Math.round(x-w/2),Math.round(y));
 g.globalAlpha=1;return [x,y]
}
function swimScene(){
 const fw=frameWidth(),l=leftEdge(),x=hero.x,off=(1280-fw)/2;
 g.save();g.translate(-off,0);g.imageSmoothingEnabled=false;
 // As the frame rises, the painted sea stays under the real surface.
 const lift=Math.max(0,surface-scrollYpx-26);
 // The water itself: green at the top of the story, black in the middle.
 const deep=smooth01((x-3200)/2600)*(1-smooth01((x-7400)/1400))+smooth01((x-24600)/1500)*(1-smooth01((x-30600)/2200));
 const q=g.createLinearGradient(0,0,0,H);
 q.addColorStop(0,deep>.5?'#050a26':'#0c4f66');q.addColorStop(1,'#020816');g.fillStyle=q;g.fillRect(0,0,1280,H);
 g.save();g.translate(0,lift);
 const s=720/887;
 for(const p of swimPlates){
   const px=Math.round((p.at-x)*swimFar+640-720);
   if(px>1280||px<-1440)continue;
   const img=swimPic(p.key,s,170);if(img)g.drawImage(img,px,0);
   p.over?.(px,0,s)
 }
 if(x>24200&&x<31200)eyeShut(l);
 // The middle distance. Bells with a table laid for two and a made bed.
 const arches=[7,271,1763,286],bridge=[6,13,1767,207],rock=[0,618,1774,237];
 const fl=taleFloor(x);
 swimStrip(bridge,.72,.62,500,fl*.9,'rgba(6,34,54,.52)');
 swimThing('choirRelics',10150,.7,.72,296,[13,2,479,494]);
 swimThing('choirRelics',13350,.7,.72,296,[527,2,476,494]);
 swimThing('choirQuays',11850,.74,.66,92,[8,98,749,374]);
 swimThing('choirRelics',15600,.7,.74,292,[1034,2,491,484]);
 swimThing('choirRelics',21900,.7,.7,330,[27,531,450,464]);
 // Washing, hung out at the bottom of the sea.
 for(const [at,y,f] of [[9500,210,2],[12600,190,4],[14350,250,3],[16400,200,5]]){
   const near=abs(at-x)<700?4:f>3?4:2,c0=laundryFrames[(f%2?1:0)+near];if(c0)swimThing('laundryKit',at,.82,.62,y+Math.sin(T*1.4+at)*5,c0)
 }
 // The Drowned come to the door to see who it is. One of them bows.
 if(attendantFrames[0])for(const [at,h] of [[18600,1],[21000,0],[24000,1]]){
   const near=abs(at-x-260)<520&&h,f=attendantFrames[near?1:0];swimThing('attendantSheet',at,.9,.5,500-f[3]*.5+8,f)
 }
 // Long hunters with lamps for eyes. They want nothing to do with hers.
 if(hunterFrames[0])for(const [at,y,v] of [[19400,180,1],[22400,360,1],[24600,250,1]]){
   const run=Math.max(0,x+560-at)*1.35,f=hunterFrames[run>0?5:0];swimThing('hunterSheet',at+run,.95,.62,y+Math.sin(T*3+at)*12,f)
 }
 // Pillars of the coast, hung from above.
 for(const [at,i] of [[8200,0],[13000,1],[16900,2],[20500,3],[23700,1],[32600,0],[35200,3],[37900,1]])
   swimThing('choirLands',at,1.12,.44,-30,[[20,25,288,1202],[331,25,286,1205],[605,25,332,1205],[949,26,290,1204]][i],{tint:'rgba(4,16,38,.34)'});
 swimStrip(arches,.66,1,546,fl,'rgba(4,20,40,.30)');
 // The bell, and she goes past it.
 swimThing('swimBell',34900,1.22,1.72,-70+Math.sin(Math.max(0,x-34700)*.006)*(tale.rung?10:0),[0,0,368,452],{tint:'rgba(2,14,30,.16)'});
 swimShoals();
 swimStrip(rock,.86,1.5,606,fl,'rgba(2,8,22,.62)');
 // What lies above the surface is the painting, the wrong way up.
 g.restore();
 if(tale.rise>0){
   const sy=surface-scrollYpx;
   if(sy>0){g.save();g.beginPath();g.rect(0,0,1280,sy);g.clip();titleWorld(Math.PI,640,sy,.884);g.restore()}
 }
 g.restore()
}
function swimShoals(){
 if(!art.shrimpSheet||!shoalFrames[0])return;
 for(const [at,y] of [[15200,170],[20100,466],[40000,184]]){
   const sx=(at-hero.x)*1.08+600;if(sx>1500||sx<-400)continue;
   const d=Math.hypot(sx-(hero.x-leftEdge()+(1280-frameWidth())/2),y-(hero.y-scrollYpx)),f=shoalFrames[d<190?1:d<330?2:0];
   swimThing('shrimpSheet',at+(d<190?(190-d)*1.5:0),1.08,.9,y-80,f)
 }
}
// In front of her: lamp light, dark weed close to the eye, and the page.
function swimFront(){
 const fw=frameWidth(),l=leftEdge(),x=hero.x,hx=hero.x-l,hy=hero.y-scrollYpx;
 g.save();g.translate(l,scrollYpx);g.imageSmoothingEnabled=false;
 const off=(1280-fw)/2;
 // Her lamp, held out ahead.
 const beam=Math.atan2(hero.vy,storyFlow(hero));
 const lx=hx+94*Math.cos(beam),ly=hy-hero.h*.5+94*Math.sin(beam)+Math.sin(T*3)*3,night=clamp(.62-tale.rise*.62,0,.62)*(1-smooth01((1400-x)/1400)*.6);
 swimNight??=Object.assign(document.createElement('canvas'),{width:320,height:180});
 const n=swimNight.getContext('2d');n.globalCompositeOperation='source-over';n.clearRect(0,0,320,180);
 n.fillStyle=`rgba(3,8,30,${night})`;n.fillRect(0,0,320,180);n.globalCompositeOperation='destination-out';
 const k=320/fw,hole=n.createRadialGradient(lx*k,ly*k,4,lx*k,ly*k,104+4*Math.sin(T*11));
 hole.addColorStop(0,'rgba(0,0,0,1)');hole.addColorStop(.35,'rgba(0,0,0,.72)');hole.addColorStop(1,'rgba(0,0,0,0)');
 n.fillStyle=hole;n.fillRect(0,0,320,180);
 g.imageSmoothingEnabled=true;g.drawImage(swimNight,0,0,fw,H);
 if(night>.05){
   g.globalCompositeOperation='lighter';const w=g.createRadialGradient(lx,ly,2,lx,ly,150);
   w.addColorStop(0,'rgba(255,190,96,.62)');w.addColorStop(.25,'rgba(255,140,56,.18)');w.addColorStop(1,'rgba(255,120,40,0)');
   g.fillStyle=w;g.fillRect(lx-150,ly-150,300,300);g.globalCompositeOperation='source-over';
   // Small things come to the lamp, as they do to any lamp.
   if(glassFrames[0]&&x>18200&&x<33000)for(let i=0;i<3;i++){
     const a=T*(.7+i*.22)+i*2.1,f=glassFrames[Math.floor(T*6+i)%2],c0=swimPic('glassShrimpSheet',.17,0,f);
     if(c0)g.drawImage(c0,Math.round(lx-30+Math.cos(a)*(74+i*13)),Math.round(ly-8+Math.sin(a*1.3)*44))
   }
 }
 g.imageSmoothingEnabled=false;
 whitebait.paint(hero,hx,hy-hero.h*.5);
 // Speed, in whole pixels.
 const v=swimPace(x)*(1-tale.rise);
 for(let i=0;i<54;i++){
   const d=.5+((i*37)%23)/12,u=1400-((x*d*.9+i*197)%1500),y=(i*89+Math.sin(T+i)*12)%H,len=Math.round(v*d*.010);
   g.fillStyle=i%4?'rgba(170,226,255,.22)':'rgba(255,236,190,.34)';g.fillRect(Math.round(u),Math.round(y),Math.max(3,len),i%5?1:2)
 }
 g.save();g.translate(-off,0);
 // A foreground leaf frames the kiln. Keep the other lanes clear.
 if(!tale.rise)swimThing('choirRelics',18500,1.36,.91,444,[1047,525,485,471],{tint:'rgba(1,5,16,.90)'});
 g.restore();
 talePage(fw);
 g.restore()
}
let swimNight=null;
// The line being read, on a dark band at the foot of the frame.
function talePage(fw){
 const x=hero.x,bar=54*smooth01(T*1.2);
 g.fillStyle='#01030e';g.fillRect(0,0,fw,bar-10);g.fillRect(0,H-bar-8,fw,bar+10);
 for(const [a,b,text] of taleLines){
   if(x<a||x>b)continue;
   g.globalAlpha=Math.min(smooth01((x-a)/420),smooth01((b-x)/420));
   write(text,fw/2,H-31,25,cream,'center',fw-80,'italic');g.globalAlpha=1
 }
 if(!wasTouch&&local<7){
   g.globalAlpha=smooth01((7-local)/2)*smooth01((local-.45)/.65)*.82;
   pix(controller?'A  Kick    B  Dash':'Space  Kick    Shift  Dash',22,15,2,dim,'left');
   pix(controller?'Start  Skip':'Esc  Skip',fw-22,15,2,dim,'right');g.globalAlpha=1
 }
}
// ---- the turn, the title, and what the child asks ------------------------
function titleWorld(angle,cx,cy,s){
 const img=art.title;if(!img)return;
 g.save();g.translate(cx,cy);g.rotate(angle);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(img,-724*s,-560*s,1448*s,1086*s);g.restore()
}
const taleActs={turn:9.2,kitchen:Infinity,supper:60,through:2.37,faces:2.76,liria:4.38};
function taleNext(){
 const order=tale.hero===0?['turn','kitchen','supper','through','faces','liria']:['turn'],i=order.indexOf(tale.act);
 if(i<0||i===order.length-1){endTale();return}
 tale.act=order[i+1];tale.t=0;
 if(tale.act==='kitchen')beforeSupper.begin();
 infoUpdate();
 if(tale.act==='supper'){tale.paw=tale.fish=tale.got=tale.sink=0;tale.wait=0;SFX.scene('otherKitchen')}
 if(tale.act==='through'){SFX.scene('silver');beep('bubble')}
 if(tale.act==='liria'){tale.answer=beforeSupper.reply();SFX.scene('berta')}
}
function taleStep(dt){
 // A long look at something. It ends by itself, or at a key.
 if(tale.act==='book'||tale.act==='penny'){watchBook.step(dt);return}
 if(tale.act==='window'){seaView.step(dt);return}
 if(tale.act==='packet'){littlePacket.tick(dt);return}
 if(tale.act==='pail'){waterLine.step(dt);return}
 if(tale.act==='ratchet'){freightDrum.step(dt);return}
 if(tale.act==='seam'){seamTable.step(dt);return}
 if(tale.act==='pins'){unpin.step(dt);return}
 if(tale.act==='linen'){cleanEnd.step(dt);return}
 if(tale.act==='pear'){roofPear.step(dt);return}
 if(tale.act==='lashes'){tale.t+=dt;if(tale.t>13.8||tale.t>1.2&&any('pause','use','jump','attack')){tale.act=null;setMode('play')}return}
 if(hit('pause')){endTale();return}
 const a=tale.act,go=any('jump','use','attack');
 const was=tale.t;tale.t+=dt;const t=tale.t,at=v=>was<v&&t>=v;
 if(a==='turn'){

   if(go&&t>3.2&&t<7.4)tale.t=7.4
 }else if(a==='kitchen')beforeSupper.step(dt,t,go);
 else if(a==='supper')taleSupper(dt,t,at);
 else if(a==='liria'){
   const r=tale.answer;
   if(r&&r.heard<r.rap.length)answerAtBertas(r);
   if(!r&&at(basinReveal.sound))beep('watchBell');
   if(go&&t>.72)taleNext()
 }
 else if((a==='through'||a==='faces')&&go&&t>.68)taleNext()
 if(tale.act===a&&tale.t>=taleActs[a])taleNext()
}
// He holds a sardine over the bowl. The paw has come up for it. Lower it.
function taleSupper(dt,t,at){
 if(at(2.6))beep('bubble');
 if(at(3.1))beep('yardWater');
 if(t<2.6)return;
 if(!tale.got){
   tale.paw=Math.min(1,tale.paw+dt*1.5);
   if(tale.paw<1)return;
   tale.wait+=dt;
   const down=held('down')||held('use')||held('jump')||held('attack')||taleTouch||tale.wait>14;
   tale.fish=clamp(tale.fish+(down?dt*.9:-dt*1.5),0,1);
   if(tale.fish>=1){tale.got=.001;beep('catch')}
 }else{
   tale.got+=dt;
   if(tale.got>.55){const s0=tale.sink;tale.sink=Math.min(1,tale.sink+dt*1.7);if(s0<.7&&tale.sink>=.7)beep('splash')}
   if(tale.got>1.69)taleNext()
 }
}
let taleTouch=false;
c.addEventListener('pointerdown',e=>{
 if(mode!=='tale')return;
 const sx=pointer(e)[0]+uiOrigin();
 if((tale.act==='ratchet'||tale.act==='pail')&&sx<179&&pointer(e)[1]<91){press.add('pause');return}
 if(tale.act==='window'){seaView.point(sx,pointer(e)[1],e.pointerId);return}
 if(tale.act==='kitchen'){beforeSupper.point(sx);return}
 if(tale.act==='packet'){littlePacket.point(sx,pointer(e)[1],e.pointerId);return}
 if(tale.act==='pear'){roofPear.point(sx);return}
 taleTouch=true;if(tale.act!=='supper')press.add('use')
});
addEventListener('blur',()=>{taleTouch=false});
addEventListener('pointercancel',()=>{taleTouch=false});
addEventListener('pointerup',()=>{taleTouch=false});
// A painting, looked at: (cx,cy) in its own pixels stands in the middle.
function taleLook(img,cx,cy,z){
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,fw=frameWidth();
 const s=Math.max(fw/w,H/h)*z,x=clamp(fw/2-cx*s,fw-w*s,0),y=clamp(H/2-cy*s,H-h*s,0);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 return {s,x,y}
}
function taleBlack(a){if(a>0){g.fillStyle=`rgba(1,2,10,${clamp(a,0,1)})`;g.fillRect(0,0,frameWidth(),H)}}
function paintTale(){
 const fw=frameWidth(),t=tale.t;
 g.fillStyle='#01030e';g.fillRect(0,0,fw,H);
 if(tale.act==='turn')talePaintTurn(fw,t);
 else if(tale.act==='kitchen')beforeSupper.paint(fw,t);
 else if(tale.act==='book'||tale.act==='penny')watchBook.paint(fw,t);
 else if(tale.act==='window')seaView.paint(fw);
 else if(tale.act==='packet')littlePacket.paint(fw);
 else if(tale.act==='pail')waterLine.paint(fw);
 else if(tale.act==='ratchet')freightDrum.paint(fw,t);
 else if(tale.act==='seam')seamTable.paint(fw,t);
 else if(tale.act==='pins')unpin.paint(fw,t);
 else if(tale.act==='linen')cleanEnd.paint(fw,t);
 else if(tale.act==='pear')roofPear.paint(fw,t);
 else if(tale.act==='supper')talePaintSupper(fw,t);
 else if(tale.act==='through')talePaintThrough(fw,t);
 else if(tale.act==='faces')talePaintFaces(fw,t);
 else if(tale.act==='liria')talePaintBowl(fw,t)
 else if(tale.act==='lashes')taleLashes(fw,t)
}
function talePaintTurn(fw,t){
 // She comes up on the wrong side. Then the world rights itself around the
 // waterline, and it is the picture on the box.
 const a=Math.PI*(1-smooth01((t-.5)/1.9)),out=smooth01((t-2.3)/1.5),bulge=Math.sin(clamp((t-.5)/1.9,0,1)*Math.PI);
 const horizon=lerp(tale.horizon??371,371,smooth01(t/.58));
 titleWorld(a,fw/2,horizon,lerp(.884+bulge*.49,.663,out));
 if(tale.still&&t<1.1){g.globalAlpha=1-smooth01((t-.25)/.85);g.save();g.beginPath();g.rect(0,horizon,fw,H-horizon);g.clip();g.drawImage(tale.still,0,0,fw,H);g.restore();g.globalAlpha=1}
 if(out>0){g.globalAlpha=out;g.save();g.translate(uiOrigin(),0);titleWings();g.restore();g.globalAlpha=1}
 const flash=Math.max(0,1-abs(t-.16)/.3);
 if(flash>0){const r=170*flash,f=g.createLinearGradient(0,371-r,0,371+r);f.addColorStop(0,'rgba(255,240,206,0)');f.addColorStop(.5,`rgba(255,250,226,${.96*flash})`);f.addColorStop(1,'rgba(160,226,255,0)');g.fillStyle=f;g.fillRect(0,371-r,fw,r*2)}
 for(let i=0;i<60;i++){
   const w=6+i*7%26,x=(i*211+t*60*(i%2?1:-1)+2000)%fw,y=371+Math.sin(i*2.3+t*3)*(5+flash*60);
   g.fillStyle=i%3?'rgba(214,246,255,.5)':'rgba(255,224,150,.66)';g.fillRect(Math.round(x),Math.round(y),w,2)
 }
 const q=g.createLinearGradient(0,560,0,H);q.addColorStop(0,'rgba(2,3,16,0)');q.addColorStop(.56,'#02030f');q.addColorStop(1,'#02030f');
 g.globalAlpha=smooth01((t-2.52)/.52);g.fillStyle=q;g.fillRect(0,560,fw,160);
 g.globalAlpha=smooth01((t-4)/.6)*(1-smooth01((t-8)/.9));write('“Did she come back?”',fw/2,640,25,'#cfe6ff','center',700,'italic');
 g.globalAlpha=smooth01((t-6)/.6)*(1-smooth01((t-8)/.9));write('“Go to sleep.”',fw/2,680,25,cream,'center',700,'italic');
 g.globalAlpha=1;taleBlack(smooth01((t-8.1)/1))
}
// Rings on the water of a painted bowl, in the painting's own pixels.
function bowlRings(cx,cy,rx,ry,t,n,s,strength=1){
 for(let i=0;i<n;i++){
   const u=(t*.42+i/n)%1,k=u*1;g.strokeStyle=`rgba(206,222,255,${(1-u)*.55*strength})`;g.lineWidth=Math.max(1,2.2*s);
   g.beginPath();g.ellipse(cx,cy,rx*k,ry*k,0,0,rad);g.stroke()
 }
}
function talePaintSupper(fw,t){
 const img=openingLight.get('bowlVesper');if(!img)return;
 const open=smooth01(t/3.16),leave=smooth01((tale.got-.42)/1.27);
 const z=lerp(lerp(1.5,1.01,open),1.26,leave),cx=lerp(lerp(420,768,open),400,smooth01(leave*1.6)),cy=lerp(lerp(820,560,open),790,smooth01(leave*1.6));
 const {s,x,y}=taleLook(img,cx,cy,z);
 g.drawImage(img,x,y,img.width*s,img.height*s);
 const X=u=>x+u*s,Y=v=>y+v*s;
 // Moonlight moves on the sea outside. The lamp breathes.
 for(let i=0;i<46;i++){
   const u=164+(i*53)%340,v=338+(i*29)%140;if(Math.sin(clock*2.2+i*1.7)<.45)continue;
   g.fillStyle='rgba(232,240,255,.72)';g.fillRect(Math.round(X(u)),Math.round(Y(v)),Math.ceil((4+i%9)*s),Math.ceil(2*s))
 }
 g.globalCompositeOperation='lighter';
 const warm=.13+.03*Math.sin(clock*9)+.02*Math.sin(clock*23),w=g.createRadialGradient(X(135),Y(430),4,X(135),Y(430),430*s);
 w.addColorStop(0,`rgba(255,170,70,${warm})`);w.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=w;g.fillRect(0,0,fw,H);
 g.globalCompositeOperation='source-over';
 // The paw, out of the water to the elbow.
 const up=smooth01(tale.paw)*(1-smooth01(tale.sink)),fish=art.supperFish,paw=art.supperPaw;
 const stir=clamp(t-2.3,0,1)*(1-smooth01((tale.got-3)/1));
 g.save();g.beginPath();g.ellipse(X(380),Y(768),300*s,60*s,0,0,rad);g.clip();
 if(stir>0)bowlRings(X(425),Y(790),230*s,46*s,t,4,s,stir);g.restore();
 const low=smooth01(tale.fish)*44,pat=tale.got?0:Math.sin(clock*4.1)*.05+(tale.fish>.3?Math.sin(clock*9)*.05:0);
 // Keep the tip of the tail pinched between finger and thumb until he
 // lets go. The paw takes the weight before the sardine falls free.
 if(!tale.got&&fish){
   g.save();g.translate(X(532),Y(294));
   g.rotate(.048*Math.sin(t*3.2)*(1-tale.fish));
   g.drawImage(fish,-26*s,0,53*s,171*s);g.restore()
 }
 if(up>0&&paw){
   g.save();g.beginPath();g.rect(0,0,fw,Y(806));g.clip();
   g.translate(X(428),Y(806+(1-up)*345-low*(1-smooth01(tale.got/.42))));g.rotate(pat);
   if(tale.got&&fish){g.save();g.translate(88*s,-330*s);g.rotate(.95);g.drawImage(fish,-26*s,-60*s,53*s,171*s);g.restore()}
   g.drawImage(paw,-109*s,-331*s,211*s,330*s);g.restore();
   for(let i=0;i<5;i++){const u=(clock*.9+i*.37)%1;if(up<.9)break;g.fillStyle='rgba(226,236,255,.85)';g.fillRect(Math.round(X(458+i*13%52)),Math.round(Y(600+i*26+u*u*120)),Math.ceil(3*s),Math.ceil(7*s))}
 }
 // The game's two chevrons, over the fish, pointing the way it should go.
 if(tale.paw>=1&&!tale.got&&tale.wait>1.1){
   g.save();g.globalAlpha=smooth01((tale.wait-1.1)/.6);g.translate(X(590),Y(390));g.rotate(Math.PI/2);
   for(let i=0;i<2;i++){const k=16*i+Math.round(Math.sin(clock*4)*4);for(const [size,color] of [[10,ink],[5,gold]]){line(k-10,-13,k+2,1,color,size);line(k+2,-1,k-10,13,color,size)}}
   g.restore();
   if(tale.wait>3.6){g.globalAlpha=smooth01((tale.wait-3.6)/.6);pix('Hold Down',X(592),Y(452),2,cream);g.globalAlpha=1}
 }
 taleBlack(1-smooth01(t/.62))
}
// A look through the water and the answering look. Use the rim and the
// painted highlights for the cut. Never splice two different heads or
// spin a rectangle cut out of the scenery. The film plane stays upright.
function basinPortrait(key,fw,u){
 const img=openingLight.get(key);if(!img)return;
 const cat=key==='basinCat',move=settle01(clamp(u,0,1));
 const z=cat?lerp(1.102,1.008,move):lerp(1.008,1.067,move);
 const {x,y,s}=taleLook(img,img.width*(cat?.504:.50),img.height*(cat?.46:.43),z);
 g.drawImage(img,x,y,img.width*s,img.height*s);
 // Pass light over the glaze, always clear of the eyes. The moving water
 // modulates the original bright values rather than drawing a second rim.
 g.save();g.globalCompositeOperation='screen';
 const cx=fw*(cat?.42+.52*move:.86-.63*move);
 const l=g.createRadialGradient(cx,H+35,0,cx,H+35,210);
 l.addColorStop(0,'rgba(115,164,229,.16)');l.addColorStop(1,'rgba(65,108,182,0)');
 g.fillStyle=l;g.fillRect(0,H-190,fw,190);g.restore()
}
function talePaintThrough(fw,t){
 basinPortrait('basinCat',fw,t/taleActs.through)
}
function talePaintFaces(fw,t){
 basinPortrait('basinMan',fw,t/taleActs.faces)
}
// The reverse angle makes the bowl part of an ordinary house again.
const basinReveal=(()=>{
 const first=1.48,sound=first+1.07;
 // Whole registered paintings, including hair, lids, shoulders and water.
 // A blink before the sound. With no knock she stays with the cat.
 function shot(t,heard){
   const u=t-first;
   if(u<.38)return 0;
   if(u<.67)return Math.round(4*settle01((u-.38)/.115)*settle01((.67-u)/.14));
   if(!heard)return 0;
   const f=Math.round(8*settle01((t-sound-.055)/.43));
   return f?4+f:0
 }
 function paint(fw,t){
   if(t<first)return false;
   const heard=!!tale.answer?.heard;
   const i=shot(t,heard),img=openingLight.get('basinAnswer'+Math.floor(i/6));
   if(!img?.width)return false;
   const u=settle01((t-first)/(taleActs.liria-first));
   const scale=1.006+.05*u;
   const x=fw/2-706*scale,y=360-(367-16*u)*scale;
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(img,i%3*1280,Math.floor(i%6/3)*720,1280,720,
      clamp(x,fw-1280*scale,0),clamp(y,720-720*scale,0),1280*scale,720*scale);
   // The same pulse that reaches the dish glances off its glaze here.
   const pulse=heard?settle01(1-(clock-tale.answer.glint)/.44):0;
   const gleam=g.createRadialGradient(fw*.49,787,0,fw*.49,787,310);
   gleam.addColorStop(0,'rgba(127,189,251,'+(.14+.23*pulse)+')');gleam.addColorStop(1,'rgba(78,122,238,0)');
   g.globalCompositeOperation='screen';g.fillStyle=gleam;g.fillRect(0,454,fw,266);g.restore();
   taleBlack(smooth01((t-4.14)/.24));return true
 }
 return {sound,paint,shot}
})();
function talePaintBowl(fw,t){
 if(basinReveal.paint(fw,t))return;
 const img=openingLight.get('bowlLiria');if(!img)return;
 const u=settle01(t/1.6);
 const {s,x,y}=taleLook(img,lerp(677,762,u),lerp(636,510,u),lerp(1.54,1.008,u));
 g.drawImage(img,x,y,img.width*s,img.height*s);
 g.save();g.beginPath();g.ellipse(x+732*s,y+748*s,338*s,80*s,0,0,rad);g.clip();
 bowlRings(x+715*s,y+742*s,300*s,70*s,t,3,s,.7-u*.45);g.restore();
 taleBlack(smooth01((t-4.14)/.24))
}
// Frames of the sheets the swim borrows.
const windowFrames=castCut.windowSilhouettes,laundryFrames=castCut.laundryKit,attendantFrames=castCut.attendantSheet,
 hunterFrames=castCut.hunterSheet,shoalFrames=castCut.shrimpSheet,glassFrames=castCut.glassShrimpSheet;
