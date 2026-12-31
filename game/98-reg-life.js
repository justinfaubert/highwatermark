// Life on the waterfront and the roofs: gulls that lift off when Celia runs
// at them and settle again once she has gone, seals that haul out on the mud
// and slide off when she comes close, a steam launch working the harbour.
// Each painted room lists its animals; they keep to that room and do not
// fight. Sizes follow Celia: a gull is a third of her height, a seal a little
// shorter than she is long.
const gullCut={perch:[63,90,385,332],crouch:[549,86,438,340],dive:[1098,61,364,390],up:[63,556,386,423],flap:[555,618,425,300]};
const sealCut={lie:[71,165,626,182],raise:[867,96,569,319],slip:[98,590,572,356],swim:[823,684,657,168]};
const ferryCut=[[75,49,873,243],[73,381,877,260],[74,720,876,265]];
const roomLife={};
// gulls: [x,y,face] perches in painting pixels; seals: [x,y,when] haul-outs.
function lifeFor(id,spec){roomLife[id]=spec}
function lifeState(o){
 if(!o.life||o.lifeAt!==place){
   const spec=roomLife[place]||{},k=o.k;
   o.life={
     gulls:(spec.gulls||[]).map(([x,y,f=1])=>({px:x*k,py:y*k,x:x*k,y:y*k,f,act:'perch',t:rnd(0,3),gone:0})),
     seals:(spec.seals||[]).map(([x,y,when])=>({px:x*k,py:y*k,x:x*k,y:y*k,when,act:'lie',t:0,gone:0})),
     launch:spec.launch?{...spec.launch,x:spec.launch.from,dir:-1,t:0}:null
   };
   o.lifeAt=place
 }
 return o.life
}
function lifeStep(dt){
 const o=paintedHere();if(!o||!roomLife[place])return;
 const L=lifeState(o),p=hero,fast=abs(p.vx)>230||p.land>.05||p.dash>0;
 for(const b of L.gulls){
   b.t+=dt;
   if(b.act==='perch'||b.act==='alert'){
     const d=Math.hypot(p.x-b.x,(p.y-60-b.y)*1.4);
     b.act=d<360?'alert':'perch';
     if(d<190||d<300&&fast){b.act='fly';b.vx=(p.x<b.x?1:-1)*rnd(260,380);b.vy=-rnd(240,330);b.f=Math.sign(b.vx);b.t=0}
   }else if(b.act==='fly'){
     b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=dt*40;
     if(b.y<scrollYpx-120||b.x<leftEdge()-200||b.x>leftEdge()+frameWidth()+200){b.act='gone';b.gone=0}
   }else if(b.act==='gone'){
     b.gone+=dt;
     // Back on the perch once nobody is near it and the perch is out of view.
     const seen=b.px>leftEdge()-60&&b.px<leftEdge()+frameWidth()+60;
     if(b.gone>6&&abs(p.x-b.px)>500&&!seen){b.x=b.px;b.y=b.py;b.act='perch'}
   }
 }
 for(const s of L.seals){
   if(s.when&&!s.when()){s.act='away';continue}
   if(s.act==='away'){s.act='lie';s.x=s.px;s.y=s.py}
   s.t+=dt;const d=abs(p.x-s.x);
   if(s.act==='lie'&&d<420)s.act='raise';
   else if(s.act==='raise'&&d>520)s.act='lie';
   else if(s.act==='raise'&&d<230){s.act='slip';s.t=0;s.dir=p.x<s.x?1:-1}
   else if(s.act==='slip'){s.x+=s.dir*150*dt;s.y+=60*dt;if(s.t>1.4){s.act='under';s.t=0}}
   else if(s.act==='under'&&s.t>9&&d>600){s.act='lie';s.x=s.px;s.y=s.py}
 }
 if(L.launch){
   const q=L.launch;q.t+=dt;q.x+=q.dir*q.speed*dt;
   if(q.x<q.to){q.dir=1}else if(q.x>q.from){q.dir=-1}
 }
}
// Drawn behind the actors, in screen space.
function lifePaint(){
 const o=paintedHere();if(!o||!roomLife[place])return;
 const L=lifeState(o),l=leftEdge(),top=scrollYpx,smooth=g.imageSmoothingEnabled;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 if(L.launch&&art.ferrySheet){
   const q=L.launch,c=ferryCut[Math.floor(q.t*2.2)%3],k=q.s,x=q.x-l*q.par,y=q.y-top*(q.parY??1);
   g.save();g.translate(Math.round(x),Math.round(y));if(q.dir>0)g.scale(-1,1);
   g.drawImage(art.ferrySheet,...c,-c[2]*k/2,-c[3]*k,c[2]*k,c[3]*k);g.restore()
 }
 for(const s of L.seals){
   if(!art.sealSheet||s.act==='under'||s.act==='away')continue;
   const c=sealCut[s.act==='slip'?'slip':s.act==='raise'?'raise':'lie'],k=.22;
   g.save();g.translate(Math.round(s.x-l),Math.round(s.y-top));if((s.dir||1)<0)g.scale(-1,1);
   if(s.act==='slip')g.globalAlpha=clamp(1.4-s.t,0,1);
   g.drawImage(art.sealSheet,...c,-c[2]*k/2,-c[3]*k,c[2]*k,c[3]*k);g.restore()
 }
 for(const b of L.gulls){
   if(!art.gullSheet||b.act==='gone')continue;
   const c=b.act==='fly'?(Math.floor(b.t*9)%2?gullCut.up:gullCut.flap):b.act==='alert'?gullCut.crouch:gullCut.perch,k=.115;
   g.save();g.translate(Math.round(b.x-l),Math.round(b.y-top));g.scale(-b.f,1);
   g.drawImage(art.gullSheet,...c,-c[2]*k/2,-c[3]*k,c[2]*k,c[3]*k);g.restore()
 }
 g.imageSmoothingEnabled=smooth
}
// Stone steps drawn at Celia's scale where a painting has none: each tread a
// slab with a lit nose and a shadowed riser, on the game's 2 px lattice.
function stoneSteps(x1,y1,x2,y2,c={top:'#d8bfa0',face:'#9c7f66',dark:'#3a2a22',edge:'#f2dcbc'},world=false){
 const l=world?0:leftEdge(),t=world?0:scrollYpx,n=Math.max(1,Math.round(abs(y2-y1)/15)),dir=Math.sign(x2-x1)||1;
 const tread=abs(x2-x1)/n;
 for(let i=n;i>=0;i--){
   const x=Math.round((x1+(x2-x1)*i/n)/2)*2-l,y=Math.round((y1+(y2-y1)*i/n)/2)*2-t;
   const w=Math.round(tread+46),left=dir>0?x-w+6:x-6;
   g.fillStyle=c.dark;g.fillRect(left-2,y-2,w+4,(y1>y2?y1:y2)-t-y+16);
   g.fillStyle=c.face;g.fillRect(left,y+4,w,12);
   g.fillStyle=c.top;g.fillRect(left,y,w,4);
   g.fillStyle=c.edge;g.fillRect(left,y,w,2)
 }
}
// The same steps, faced with the stone of the breakwater kit, so a stair
// that Astra did not paint still has her pixels on it. A tint pulls the
// warm stone into a night scene.
function blockSteps(x1,y1,x2,y2,base,{world=false,tint=null,rise=15}={}){
 const img=art.breakKit;if(!img){stoneSteps(x1,y1,x2,y2,undefined,world);return}
 const l=world?0:leftEdge(),t=world?0:scrollYpx,n=Math.max(1,Math.round(abs(y2-y1)/rise)),dir=Math.sign(x2-x1)||1;
 const tread=abs(x2-x1)/n,smooth=g.imageSmoothingEnabled;
 g.save();g.imageSmoothingEnabled=false;
 const parts=[];
 for(let i=0;i<=n;i++){
   const x=Math.round(x1+(x2-x1)*i/n),y=Math.round(y1+(y2-y1)*i/n);
   const w=Math.round(tread+10),left=dir>0?x-w+4:x-4;
   parts.push([left-l,y-t,w,base-y])
 }
 for(const [x,y,w,h] of parts){
   // Face: the kit block's upper course, tiled down to the base.
   for(let v=0;v<h;v+=58)g.drawImage(img,40,150,Math.min(w,290)*1,Math.min(58,h-v),x,y+v,w,Math.min(58,h-v));
   g.fillStyle='rgba(20,12,10,.55)';g.fillRect(x+w-3,y,3,h);
   g.fillStyle='#f0c070';g.fillRect(x,y,w,2);g.fillStyle='#b5762f';g.fillRect(x,y+2,w,2)
 }
 if(tint){
   g.globalCompositeOperation='multiply';g.fillStyle=tint;
   for(const [x,y,w,h] of parts)g.fillRect(x,y,w,h);
   g.globalCompositeOperation='source-over'
 }
 g.restore();g.imageSmoothingEnabled=smooth
}
