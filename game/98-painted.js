// Painted places. Each room shows one or more of Astra's paintings and never
// pans them against the world, so painted ground is the ground. A room may
// join several paintings edge to edge, or stack them. Regions add their rooms
// with paintedRoom() and keep their own rules in step/paint hooks.
// See notes/world.md for where each region sits on the ruler.
//
// Scale. Celia is 147 px tall in every room of the game, and a town door is
// about 180 px. Astra's paintings were made at different scales: the stair
// paintings have doors twice her height, the harbour vistas have a bell tower
// smaller than a house. Each room sets k, the size its paintings are drawn
// at so that their doors, steps and windows fit her. Everything a region
// writes about its own room (ground, doors, props, views, water) is in
// painting pixels and is scaled once, here. Coordinates of another room are
// that room's own. enterPainted() converts painting pixels for a caller.
//
// Paintings that are really distant views (a harbour, a whole ship) are
// backdrops: drawn behind a foreground at Celia's scale and moved slower than
// the camera, as far things are. Close-up paintings are close views, shown
// picture-in-picture by the window or door they belong to.
// The town scale. Astra's stair, roof and cistern paintings have doors about
// twice Celia's height. At 720/887 a painting fills the frame exactly, its
// doors stand about one and a half times her height, a step is a shin and a
// window sill is at her waist, as in the plaza and on the Quay.
const townK=720/887;
const paintedPlan={};
const inPainted=(id=place)=>Object.hasOwn(paintedPlan,id);
const paintedHere=()=>paintedPlan[place];
const paintedK=(id=place)=>paintedPlan[id]?.k||1;
const stair=(x1,y1,x2,y2,rise)=>({stair:[x1,y1,x2,y2,rise]});
function paintedPoint(id,x,y){const k=paintedK(id);return [Math.round(x*k),Math.round(y*k)]}
function enterPainted(id,x,y,face=1){const [u,v]=paintedPoint(id,x,y);arrive(id,u,v,face)}
function paintedRoom(id,o){
 const k=o.k||1,S=v=>v==null?v:Math.round(v*k);
 const plates=(o.plates||[[o.art||id,0,0]]).map(([key,x=0,y=0,w=1774,h=887])=>({key,x:S(x),y:S(y),w:S(w),h:S(h)}));
 // A backdrop is placed in its own pixels: s is the size it is drawn at,
 // par how fast it follows the camera (1 moves with the room, 0 is the sky).
 const backdrops=(o.backdrops||[]).map(b=>({x:0,y:0,s:1,par:.5,...b}));
 const wide=o.wide!=null?S(o.wide):Math.max(...plates.map(p=>p.x+p.w));
 const height=o.height!=null?S(o.height):Math.max(...plates.map(p=>p.y+p.h));
 // Rooms without water keep the surface far below the floor. Sea rooms
 // are submerged throughout.
 const s=o.deep?-50:o.s!=null?S(o.s):height+900;
 const floor=o.floor!=null?S(o.floor):height-12;
 const ground=[];
 for(const q of o.ground||[]){
   if(q.stair){const [x1,y1,x2,y2,rise]=q.stair;ground.push(...stairSteps(S(x1),S(y1),S(x2),S(y2),rise))}
   else ground.push([S(q[0]),S(q[1]),S(q[2])])
 }
 const at=([x,y])=>[S(x),S(y)];
 paintedPlan[id]={...o,k,plates,backdrops,wide,height,s,floor,ground,
   doors:(o.doors||[]).map(d=>({...d,x:S(d.x),y:S(d.y),link:d.link&&[S(d.link[0]),S(d.link[1]),d.link[2]]})),
   props:(o.props||[]).map(q=>({...q,at:at(q.at),scale:(q.scale||1)*k})),
   views:(o.views||[]).map(v=>({...v,x:S(v.x),y:S(v.y)})),
   fronts:(o.fronts||[]).map(c=>({...c,poly:c.poly.map(([x,y])=>[x*k,y*k])})),
   zones:(o.zones||[]).map(z=>({...z,box:z.box.map(S)})),climbs:(o.climbs||[]).map(q=>({...q,x:S(q.x),y:S(q.y)})),
   // A street that covers the room leaves the bottom of the painting out of reach.
   net:!o.noFloor&&Array.from({length:40},(_,i)=>(i+.5)*wide/40).every(x=>ground.some(([a,b,y])=>x>=a-4&&x<=b+4&&y>floor-170&&y<floor)),risers:(o.risers||[]).map(r=>r.map(S)),
   edgeY:o.edgeY&&Object.fromEntries(Object.entries(o.edgeY).map(([side,y])=>[side,S(y)])),
   fallY:S(o.fallY),start:o.start&&{x:S(o.start.x),y:S(o.start.y)},
   entry:o.entry&&Object.fromEntries(Object.entries(o.entry).map(([side,p])=>[side,at(p)])),
   seamShift:o.seamShift&&Object.fromEntries(Object.entries(o.seamShift).map(([x,d])=>[S(+x),d]))};
 rooms[id]={name:o.name,wide,height,floor,s,ledges:[],
   platforms:[...(o.noFloor?[]:[[0,wide,floor]]),...ground]};
 arcRooms[id]=true
}
// A walk through several paintings is a chain of rooms, one painting each,
// joined at their ends: two paintings side by side never share a sky. The
// chain's ground, doors and props are written along the whole walk in
// painting pixels, and each room takes its own share.
function paintedChain(ids,o){
 const n=ids.length,W0=1774;
 ids.forEach((id,i)=>{
   const [key,px]=o.plates[i],inside=x=>x>=px&&x<px+W0,ground=[];
   for(const q of o.ground||[]){
     if(q.stair){const [x1,y1,x2,y2,r]=q.stair;if(Math.max(x1,x2)<=px||Math.min(x1,x2)>=px+W0)continue;ground.push(stair(x1-px,y1,x2-px,y2,r))}
     else{const a=Math.max(q[0],px),b=Math.min(q[1],px+W0);if(b>a)ground.push([a-px,b-px,q[2]])}
   }
   const doors=(o.doors||[]).filter(d=>inside(d.x)).map(d=>({...d,x:d.x-px,link:d.link&&[d.link[0]-px,d.link[1],d.link[2]]}));
   const props=(o.props||[]).filter(q=>inside(q.at[0]+q.cut[2]/2)).map(q=>({...q,at:[q.at[0]-px,q.at[1]]}));
   const views=(o.views||[]).filter(v=>inside(v.x)).map(v=>({...v,x:v.x-px}));
   const fronts=(o.fronts||[]).filter(c=>c.plate===key);
   const zones=(o.zones||[]).filter(z=>inside(z.box[0])).map(z=>({...z,box:[z.box[0]-px,z.box[1],z.box[2]-px,z.box[3]]}));
   const climbs=(o.climbs||[]).filter(q=>inside(q.x)).map(q=>({...q,x:q.x-px}));
   const [cx,row,cw=1]=o.chart;
   paintedRoom(id,{...o.common,...(o.rooms?.[i]||{}),name:o.names[i],label:i===0?o.label:undefined,
     plates:[[key,0]],ground,doors,props,views,fronts,zones,climbs,chart:[cx+i*cw,row,cw,1],
     west:i===0?o.west:{to:ids[i-1],y:'land'},
     east:i===n-1?o.east:{to:ids[i+1],y:'land'},
     entry:{...(i===0&&o.entry?.west?{west:o.entry.west}:{}),...(i===n-1&&o.entry?.east?{east:o.entry.east}:{})},
     start:o.common?.start&&{x:i?60:o.common.start.x,y:o.common.start.y}})
 })
}
// Where a walker from another room comes in by this room's west or east end.
function paintedEntry(id,side){
 const o=paintedPlan[id],e=o?.entry?.[side>0?'west':'east'];
 return e||[side>0?60:o.wide-60,o.floor]
}
function paintedCamera(dt=0){
 const o=paintedHere(),lead=clamp(hero.vx*.22,-135,135);
 // The story current has already carried the swimmer nearly a body
 // length by the time this camera catches up. Lead it by that distance.
 const focusX=hero.x-480+lead+(inSwim()?(136+swimPace(hero.x)/7.8)*(1-settle01(tale.rise)):0);
 trackX=clamp(dt?lerp(trackX,focusX,1-Math.exp(-7.8*dt)):focusX,0,Math.max(0,span()-W));cam=snap(trackX);
 const eye=o.eye?o.eye(hero):hero.wet?400:455;
 const want=hero.y-eye;
 trackY=clamp(dt?lerp(trackY,want,1-Math.exp(-dt*6)):want,0,Math.max(0,o.height-H));
 scrollYpx=snap(trackY)
}
function paintedCell(){
 const o=paintedHere(),[,,w=1,h=1,drop]=o.chart||[];
 const i=clamp(Math.floor(hero.x/(o.wide/w)),0,w-1);
 if(drop!=null)return place+i;
 const j=clamp(Math.floor(hero.y/(o.height/h)),0,h-1);
 return place+(j*w+i)
}
// Each painting is resampled once at its room's size and kept while the room
// is in use, so the camera only ever copies whole pixels.
const paintedCache=new Map();let paintedLast='';
function paintedImage(key,k=1){
 const img=openingLight.get(key),w0=img?.naturalWidth||img?.width;
 if(!img||!w0)return null;
 if(k===1)return img;
 const id=key+'@'+k,c=paintedCache.get(id);
 if(c&&c.src===img)return c.cv;
 const h0=img.naturalHeight||img.height,w=Math.round(w0*k),h=Math.round(h0*k);
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const cg=cv.getContext('2d');cg.imageSmoothingEnabled=true;cg.imageSmoothingQuality='high';
 // Halve first when shrinking a lot, so no source pixel is skipped.
 if(k<.5){
   const t=document.createElement('canvas');t.width=Math.round(w0/2);t.height=Math.round(h0/2);
   const tg=t.getContext('2d');tg.imageSmoothingEnabled=true;tg.imageSmoothingQuality='high';
   tg.drawImage(img,0,0,t.width,t.height);cg.drawImage(t,0,0,w,h)
 }else cg.drawImage(img,0,0,w,h);
 paintedCache.set(id,{src:img,cv});
 return cv
}
function paintedKeys(o){
 const keys=new Set();
 for(const p of o.plates)keys.add((typeof p.key==='function'?p.key():p.key)+'@'+o.k);
 for(const b of o.backdrops)keys.add((typeof b.key==='function'?b.key():b.key)+'@'+b.s);
 for(const x of o.alsoScaled||[])keys.add(x);
 return keys
}
// Plates and props behind the actors, in screen space.
function paintPainted(){
 const o=paintedHere(),l=leftEdge(),fw=frameWidth();
 if(paintedLast!==place){
   paintedLast=place;const keep=paintedKeys(o);
   for(const id of paintedCache.keys())if(!keep.has(id))paintedCache.delete(id)
 }
 g.fillStyle=o.backdrop||'#050b10';g.fillRect(0,0,fw,H);
 o.sky?.();
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(const b of o.backdrops){
   if(b.when&&!b.when())continue;
   const img=paintedImage(typeof b.key==='function'?b.key():b.key,b.s);if(!img)continue;
   const x=Math.round(b.x-l*b.par),y=Math.round(b.y-scrollYpx*(b.parY??b.par));
   if(x>fw||x+img.width<0||y>H||y+img.height<0)continue;
   if(b.alpha!=null){g.globalAlpha=typeof b.alpha==='function'?b.alpha():b.alpha;g.drawImage(img,x,y);g.globalAlpha=1}
   else g.drawImage(img,x,y)
 }
 o.behind?.();
 for(const p of o.plates){
   const img=paintedImage(typeof p.key==='function'?p.key():p.key,o.k);
   if(!img)continue;
   const x=p.x-l,y=p.y-scrollYpx;
   if(x>fw||x+p.w<0||y>H||y+p.h<0)continue;
   g.drawImage(img,x,y)
 }
 for(const q of o.props||[])if(!q.front)paintedProp(q);
 o.paint?.();
 lifePaint();
 folkPaint();
 g.imageSmoothingEnabled=smooth
}
// Water, occluders at the joints and anything else that stands in front.
// Called inside the world transform, so all of it is at world positions.
function paintedFront(){
 const o=paintedHere();if(!o)return;
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 paintedWater(o);
 for(const q of o.props||[])if(q.front)paintedProp(q,true);
 for(const c of o.fronts||[])paintedCut(o,c);
 o.front?.();
 paintedSeams(o);
 paintedClimbs();folkOver();
 g.imageSmoothingEnabled=smooth
}
// The game's own water: the travelling wave on the surface and a body that
// covers whoever is in it. Each painted sea or canal names its colour.
const paintedWaters={
 canal:{top:'rgba(46,104,92,.20)',deep:'rgba(8,38,42,.46)',hi:'#d4f2e2b4',lo:'#62b8a674',edge:'rgba(10,30,30,.40)',depth:120},
 harbour:{top:'rgba(40,92,122,.30)',deep:'rgba(6,28,52,.66)',hi:'#dcf6ffb8',lo:'#5fb6da76',edge:'rgba(8,24,44,.45)'},
 cistern:{top:'rgba(34,78,78,.20)',deep:'rgba(3,18,22,.50)',hi:'#c4ece4a8',lo:'#4f9e9874',edge:'rgba(4,16,18,.42)',depth:220},
 storm:{top:'rgba(34,66,94,.36)',deep:'rgba(5,18,38,.74)',hi:'#eaf7ffc4',lo:'#70aacb76',edge:'rgba(6,16,32,.5)'},
 mud:{top:'rgba(70,84,74,.34)',deep:'rgba(18,30,30,.70)',hi:'#e4efe0b8',lo:'#8fa79a70',edge:'rgba(16,22,20,.5)'},
 cave:{tint:'rgba(8,58,70,.10)'},
 deep:{tint:'rgba(2,8,26,.12)'}
};
function paintedWater(o){
 const w=typeof o.water==='string'?paintedWaters[o.water]:o.water;
 if(!w)return;
 const l=leftEdge(),fw=frameWidth(),top=scrollYpx;
 if(surface<0){
   if(w.tint){g.fillStyle=w.tint;g.fillRect(l,top,fw,H)}
   return
 }
 if(surface>top+H+30||surface<top-120)return;
 let x0=Math.floor((l-8)/4)*4,x1=l+fw+8;
 // A room with water in one painting only keeps it there.
 if(o.waterSpan){x0=Math.max(x0,Math.round(o.waterSpan[0]*o.k));x1=Math.min(x1,Math.round(o.waterSpan[1]*o.k));if(x1<=x0)return}
 const wave=x=>{const i=x/4;return surfaceAt(x)+1.5*Math.sin(i*.31+T*2.6)+Math.sin(i*.09-T*2)};
 g.save();
 g.beginPath();g.moveTo(x0,top+H+8);
 for(let x=x0;x<=x1;x+=4)g.lineTo(x,Math.round(wave(x)));
 g.lineTo(x1,top+H+8);g.closePath();
 const gr=g.createLinearGradient(0,surface,0,surface+Math.max(140,w.depth||320));
 gr.addColorStop(0,w.top);gr.addColorStop(1,w.deep);
 g.fillStyle=gr;g.fill();
 // Deep water fades to its own colour, so a diver loses the painting above.
 if(w.fog){
   const [a,b]=w.fog,fg=g.createLinearGradient(0,a,0,b);
   fg.addColorStop(0,w.fogColor+'00');fg.addColorStop(1,w.fogColor+'ff');
   g.fillStyle=fg;g.fillRect(x0,a,x1-x0,b-a);g.fillStyle=w.fogColor;g.fillRect(x0,b,x1-x0,Math.max(0,top+H+8-b))
 }
 // Light from the surface ripples down in bands.
 if(w.caustics){
   g.save();g.globalCompositeOperation='screen';
   for(let j=0;j<9;j++){
     const u=x0+((j*331+T*14*(j%2?1:-1))%(x1-x0+400)+(x1-x0+400))%(x1-x0+400)-200,len=60+j%4*30;
     const sway=Math.sin(T*.9+j*1.7)*16,gr2=g.createLinearGradient(0,surface,0,surface+len);
     gr2.addColorStop(0,'rgba(150,220,230,.16)');gr2.addColorStop(1,'rgba(150,220,230,0)');
     g.fillStyle=gr2;g.beginPath();g.moveTo(u,surface+3);g.lineTo(u+18,surface+3);g.lineTo(u+18+sway,surface+len);g.lineTo(u+sway-6,surface+len);g.fill()
   }
   g.restore()
 }
 // The line: a dark lip under bright wavelets, in whole pixels.
 for(let x=x0;x<=x1;x+=4){
   const i=Math.round(x/4),y=Math.round(wave(x)),h=heights[clamp(i,0,R)]||0;
   const shimmer=Math.sin(3*T+i*.28)+Math.cos(i*.55-T*2);
   g.fillStyle=w.edge;g.fillRect(x,y+2,4,2);
   g.fillStyle=shimmer>.25?w.hi:w.lo;g.fillRect(x,y,4,2);
   if(shimmer>1.15){g.fillStyle=w.lo;g.fillRect(x,Math.round(y+9+h*.57),5,2)}
   if(abs(h)>2){g.fillStyle=w.hi;g.fillRect(x,y-2,4,2)}
 }
 g.restore()
}
// Where two paintings meet, the skies do not: each runs from sunset on its
// left to storm on its right. A dark foreground element stands on each join,
// as a painter puts a column or a mast in the near ground: a pillar in town,
// a mast over open water, kelp in the sea and rock in the deep.
function paintedSeams(o){
 if(o.seams===false)return;
 const kind=o.seamKind||(o.deep?'kelp':'pillar'),l=leftEdge(),fw=frameWidth();
 const y0=scrollYpx-30,h=H+60;
 for(const p of o.plates){
   if(p.x<=0||p.y>0)continue;
   const x=p.x+(o.seamShift?.[p.x]||0);if(x<l-200||x>l+fw+200)continue;
   g.save();
   if(kind==='kelp'||kind==='rock'){
     for(let s=0;s<4;s++){
       g.fillStyle=kind==='rock'?(s%2?'rgba(3,5,10,.95)':'rgba(6,8,16,.93)'):(s%2?'rgba(3,13,15,.93)':'rgba(1,8,10,.96)');
       const bx=x-58+s*30,w=kind==='rock'?44:24+(s%2)*8;g.beginPath();
       const wob=y=>kind==='rock'?Math.sin(y*.004+s*2)*10:Math.sin(y*.011+T*.7+s*1.7)*15;
       g.moveTo(bx+wob(y0),y0);for(let y=y0;y<=y0+h;y+=20)g.lineTo(bx+wob(y),y);
       for(let y=y0+h;y>=y0;y-=20)g.lineTo(bx+wob(y)+w,y);g.fill()
     }
   }else if(kind==='post'){
     const gr=g.createLinearGradient(x-26,0,x+26,0);
     gr.addColorStop(0,'rgba(34,30,40,.96)');gr.addColorStop(.3,'rgba(10,9,14,.97)');gr.addColorStop(1,'rgba(6,6,10,.97)');
     g.fillStyle=gr;g.fillRect(x-26,y0,52,h);
     g.strokeStyle='rgba(8,8,12,.85)';g.lineWidth=3;g.beginPath();
     g.moveTo(x,scrollYpx+90);g.lineTo(x-230,scrollYpx+H+30);g.moveTo(x,scrollYpx+60);g.lineTo(x+260,scrollYpx+H+30);g.stroke();
     g.fillStyle='rgba(8,8,12,.95)';g.fillRect(x-90,scrollYpx+70,180,10)
   }else{
     const gr=g.createLinearGradient(x-56,0,x+56,0);
     gr.addColorStop(0,'rgba(40,36,44,.97)');gr.addColorStop(.12,'rgba(14,12,18,.98)');gr.addColorStop(.8,'rgba(8,8,12,.98)');gr.addColorStop(1,'rgba(20,18,26,.98)');
     g.fillStyle=gr;g.fillRect(x-56,y0,112,h);
     g.fillStyle='rgba(255,240,220,.035)';for(let y=Math.ceil(y0/58)*58;y<y0+h;y+=58)g.fillRect(x-56,y,112,3)
   }
   g.restore()
 }
}
// The floor at a room's open end nearest the walker: where the game draws
// its two chevrons and names the way on.
function paintedEdgeFloor(o,side){
 const x=side<0?28:o.wide-28,fixed=o.edgeY?.[side<0?'west':'east'];
 if(fixed!=null)return fixed;
 let y=null,best=1e9;
 for(const [a,b,v] of rooms[place].platforms)if(x>=a-40&&x<=b+40&&abs(v-hero.y)<best){best=abs(v-hero.y);y=v}
 return y==null||best>400||hero.wet?hero.y:y
}
// A front cut redraws part of a plate over the actors, so a balustrade or a
// stair's parapet passes in front of the hero. poly is in plate pixels; key
// knocks out pixels darker than that luminance (the holes in a pierced rail).
function paintedCut(o,c){
 const p=o.plates.find(q=>q.key===c.plate);const img=p&&paintedImage(c.plate,o.k);if(!img)return;
 if(!c.box){const xs=c.poly.map(v=>v[0]),ys=c.poly.map(v=>v[1]);
   const x=Math.floor(Math.min(...xs)),y=Math.floor(Math.min(...ys));
   c.box=[x,y,Math.ceil(Math.max(...xs))-x,Math.ceil(Math.max(...ys))-y]}
 const [bx,by,bw,bh]=c.box;
 if(c.key&&c.keyedFrom!==img){
   const k=document.createElement('canvas');k.width=bw;k.height=bh;const kg=k.getContext('2d');
   kg.drawImage(img,bx,by,bw,bh,0,0,bw,bh);
   try{const d=kg.getImageData(0,0,bw,bh),a=d.data;
     for(let i=0;i<a.length;i+=4)if(.3*a[i]+.59*a[i+1]+.11*a[i+2]<c.key)a[i+3]=0;
     kg.putImageData(d,0,0)}catch(e){}
   c.keyed=k;c.keyedFrom=img}
 if(p.x+bx>cam+frameWidth()+200||p.x+bx+bw<cam-200)return;
 g.save();g.beginPath();c.poly.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](p.x+x,p.y+y));g.closePath();g.clip();
 if(c.key)g.drawImage(c.keyed,p.x+bx,p.y+by);else g.drawImage(img,bx,by,bw,bh,p.x+bx,p.y+by,bw,bh);
 g.restore()
}
function paintedProp(q,world=false){
 if(q.when&&!q.when())return;
 const img=art[q.art];if(!img)return;
 const [sx,sy,sw,sh]=q.cut,[x,y]=q.at,k=q.scale||1;
 const u=world?x:x-leftEdge(),v=world?y:y-scrollYpx;
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=k<1;g.imageSmoothingQuality='high';
 if(world&&!q.flip){g.drawImage(img,sx,sy,sw,sh,Math.round(u),Math.round(v),Math.round(sw*k),Math.round(sh*k));g.imageSmoothingEnabled=smooth;return}
 if(!world&&(u>frameWidth()||u+sw*k<0||v>H||v+sh*k<0)){g.imageSmoothingEnabled=smooth;return}
 if(q.flip){g.save();g.translate(Math.round(u+sw*k),Math.round(v));g.scale(-1,1);g.drawImage(img,sx,sy,sw,sh,0,0,sw*k,sh*k);g.restore()}
 else g.drawImage(img,sx,sy,sw,sh,Math.round(u),Math.round(v),Math.round(sw*k),Math.round(sh*k));
 g.imageSmoothingEnabled=smooth
}
// Coming round a corner can turn the road back on itself: up a stair to the
// left, then out onto a wall that runs right. A stick still held the old way
// must not walk straight back out, so that way stays shut until it is let go.
let wayHeld=null;
const heldWay=dir=>held(dir<0?'left':'right');
function shutWay(dir){
 // Only when she stands at that very door. Running on through a chain of rooms
 // with the stick held is the ordinary case.
 const near=dir<0?hero.x<220:hero.x>span()-220;
 wayHeld=near&&heldWay(dir)?{place,dir}:null
}
const wayShut=dir=>wayHeld?.place===place&&wayHeld.dir===dir&&heldWay(dir);
function paintedSide(side){
 if(wayShut(side))return;
 const from=place;paintedExit(side);if(place!==from)shutWay(side)
}
function paintedExit(side){
 const o=paintedHere(),e=o[side<0?'west':'east'];
 if(!e){hint(o.wall||'There is no way on here.',2.2);return}
 if(e.say&&!e.to&&!e.go){hint(e.say,2.6);return}
 if(e.need&&!e.need()){hint(e.say||'Not this way yet.',2.6);return}
 if(e.go){e.go();return}
 const to=rooms[e.to];let x,y;
 if(e.y==='land'){
   // Along a chain: come in at the same height, on the nearest floor there.
   x=side>0?40:to.wide-40;let bd=1e9;y=hero.y;
   // A swimmer keeps her depth only where the next room has water at it.
   if(!hero.wet||(to.s??0)>hero.y-35)for(const [a,b,v] of to.platforms)if(x>=a-2&&x<=b+2&&abs(v-hero.y)<bd){bd=abs(v-hero.y);y=v}
 }
 else if(e.y==='keep'){x=e.x??(side>0?60:to.wide-60);y=clamp(hero.y,200,(to.height||H)-40)}
 else if(e.x==null&&e.y==null&&inPainted(e.to))[x,y]=paintedEntry(e.to,side);
 else{x=e.x??(side>0?60:to.wide-60);y=e.y??to.floor}
 arrive(e.to,x,y,side)
}
function paintedObjects(near){
 const o=paintedHere();
 // Each open end names where it goes, as Astra's rooms do at their edges.
 for(const side of [-1,1]){
   const e=o[side<0?'west':'east'];
   if(!e||!(e.to||e.go)||e.need&&!e.need())continue;
   const name=typeof e.label==='function'?e.label():e.label||(e.to&&rooms[e.to]?.name);if(!name)continue;
   near(side<0?40:o.wide-40,paintedEdgeFloor(o,side)-74,name,side<0?'west':'east',()=>goSide(side),hero.ground||hero.wet,70,o.edgeY?150:500)
 }
 for(const d of o.doors||[]){
   if(place==='berta'&&d.tag!=='door'&&washingRun.speaking())continue;
   if(d.when&&!d.when())continue;
   const ok=d.wet?hero.ground||hero.wet:hero.ground;
   // A link moves the hero within the room (a drainpipe, a ladder between decks).
   const go=d.link?()=>arrive(place,d.link[0],d.link[1],d.link[2]||hero.face):d.go;
   near(d.x,d.y,typeof d.n==='function'?d.n():d.n,d.tag||'door',go,ok,d.r||80,d.vr||110)
 }
 folkObjects(near);
 o.objects?.(near)
}
// Per-tick rules: currents, cages, tides, and the return from a fall.
const paintedSafe={x:0,y:0,place:''};
// Some ways on are painted going away from the viewer: a stair that turns
// behind a pillar, a passage. A zone at its far end is walked into; the next
// room follows without a prompt.
function paintedZone(p){
 const hor=Number(held('right'))-Number(held('left'));
 for(const z of paintedHere().zones){
   const [l,t,r,b]=z.box;
   if(p.x<l||p.x>r||p.y<t||p.y>b||z.when&&!z.when())continue;
   if(z.dir&&(hor!==z.dir||wayShut(z.dir)))continue;
   z.go();if(z.dir)shutWay(z.dir);return true
 }
 return false
}
// A painted step too tall to walk up, like the sunk doorstep of a chapel in a
// wall. It stops the shins, and walking into it takes it in one hop.
function paintedRisers(p,oldX){
 const o=paintedHere();
 if(p.wet||p.grip)return;
 for(const [x,top,bottom] of o.risers){
   if(p.y<=top+3||p.y>bottom+3)continue;
   const side=oldX<x?-1:1;
   if((p.x-x)*side>=12)continue;
   if((oldX-x)*side<11)continue;
   p.x=x+side*12;if(p.vx*side<0)p.vx=0;p.dash=0;
   const hor=Number(held('right'))-Number(held('left'));
   if((p.ground||p.grace>0)&&hor===-side&&p.vy>=0){
     p.vy=-Math.sqrt(6580*(p.y-top+14));p.ground=false;p.grace=0;p.launchAt=T;p.leadLeg=-side;beep('step')
   }
 }
}
// Which of the floors in reach takes the foot. A stair that starts from an
// open street is taken with Up and passed without it; once on it, the treads
// carry on by themselves in both directions.
function paintedFooting(p,old,prior,ver){
 if(p.vy<0)return [];
 let best=null,score=1e9;
 for(const q of rooms[place].platforms){
   const [l,r,y]=q;
   if(p.x<l-12||p.x>r+12||old>y+(prior?20:6)||p.y<y-(prior?17:0)||p.drop>0&&y<rooms[place].floor-20)continue;
   const s=!prior||ver<0?y:abs(y-old);
   if(s<score){score=s;best=q}
 }
 return best?[best]:[]
}
// Letting go of a floor needs something under it: another ledge, water, or
// ground that the painting really shows.
function paintedBelow(p){
 const o=paintedHere(),base=rooms[place].floor;
 if(o.s<base&&o.s>p.y)return true;
 return rooms[place].platforms.some(([l,r,y])=>p.x>=l&&p.x<=r&&y>p.y+20&&(y!==base||!o.net))
}
// The mark at the foot of a stair that leaves the street: the game's chevrons,
// pointing up the steps.
function paintedClimbs(){
 const o=paintedHere();
 if(!o.climbs?.length||mode!=='play'||unseen)return;
 for(const {x,y,dir,n} of o.climbs){
   const d=abs(hero.x-x);
   if(d>330||hero.wet)continue;
   const on=d<92&&abs(hero.y-y)<40;
   g.save();g.globalAlpha=clamp((330-d)/130,0,1);
   g.translate(x,y-(on?128:92));g.rotate(dir<0?-2.36:-.79);
   for(let i=0;i<2;i++){
     const k=16*i+Math.round(Math.sin(T*4)*4);
     for(const [size,color] of [[10,ink],[5,gold]]){line(k-10,-13,k+2,1,color,size);line(k+2,-1,k-10,13,color,size)}
   }
   g.restore();
   if(on){
     const label=n+'   Up',w=label.length*12+24;
     box(x-w/2,y-196,w,27);pix(label,x,y-189,2,cream)
   }
 }
}
function paintedStep(p,dt){
 if(wayHeld&&(wayHeld.place!==place||!heldWay(wayHeld.dir)))wayHeld=null;
 const o=paintedHere();
 if(o.zones.length&&paintedZone(p))return;
 // Under a street there is only the edge of the paper. Anyone found there, as
 // in a journey saved by an older build, is stood back on the street.
 if(o.net&&p.ground&&!p.wet&&p.y>=rooms[place].floor-1){
   const up=rooms[place].platforms.filter(([l,r,y])=>p.x>=l&&p.x<=r&&y<p.y-8).sort((a,b)=>b[2]-a[2])[0];
   if(up)p.y=up[2]
 }
 if(p.ground&&!p.wet){paintedSafe.x=p.x;paintedSafe.y=p.y;paintedSafe.place=place}
 o.step?.(p,dt);
 lifeStep(dt);folkStep(dt);
 if(o.fallY!=null&&p.y>o.fallY&&!p.wet){
   // A missed jump between roofs returns the runner to the last tile they
   // stood on, a little bruised, like the current at the Broken Mile.
   const back=paintedSafe.place===place?paintedSafe:o.start||{x:80,y:o.ground?.[0]?.[2]??400};
   p.x=back.x;p.y=back.y;p.vx=p.vy=0;
   if(p.inv<=0){p.hp=Math.max(1,p.hp-1);p.inv=1}
   fade=.3;beep('hurt')
 }
}
// A close view fades in at the corner while the hero stands by a window:
// the picture-in-picture the game uses for things seen through glass.
let viewFade=0,viewLast=null,viewPlace='';
const townViews={};
function townView(id,v){(townViews[id]??=[]).push(v)}
function paintedViews(){
 // Rooms that are not painted places can have close views too: townView().
 const views=paintedHere()?.views||townViews[place];if(!views){viewFade=0;return}
 // A close view belongs to its room: none carries through a door.
 if(viewPlace!==place){viewPlace=place;viewFade=0;viewLast=null}
 let best=null,bd=1e9;
 for(const v of views){
   if(v.when&&!v.when())continue;
   const d=Math.hypot(hero.x-v.x,(hero.y-v.y)*1.6);
   if(d<(v.r||170)&&d<bd){bd=d;best=v}
 }
 viewFade=clamp(viewFade+(best?.07:-.09),0,1);
 if(best)viewLast=best;
 const v=viewLast,img=v&&art[v.art];if(!img||viewFade<=0)return;
 const [sx,sy,sw,sh]=v.cut||[0,0,img.naturalWidth||img.width,img.naturalHeight||img.height],
   k=v.k||.72,w=Math.round(sw*k),h=Math.round(sh*k),x=W-w-30,y=104;
 const line=typeof v.say==='function'?v.say():v.say;
 g.save();g.translate(uiOrigin(),0);g.globalAlpha=viewFade;
 g.fillStyle='rgba(6,9,13,.8)';g.fillRect(x-9,y-9,w+18,h+(line?86:18));
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=k<1;g.imageSmoothingQuality='high';
 g.drawImage(img,sx,sy,sw,sh,x,y,w,h);g.imageSmoothingEnabled=smooth;
 v.over?.(x,y,w,h,k);
 if(line)line.split(/(?<=\.) /).slice(0,3).forEach((t,i)=>write(t,x+w/2,y+h+24+i*22,16,cream,'center',w+12));
 g.restore()
}
// Chart labels for regions that name themselves.
function paintedLabels(){
 return Object.entries(paintedPlan).filter(([,o])=>o.label).map(([id,o])=>[id,o.label])
}
// A painted stair becomes a run of flat treads no taller than the step
// the walker takes without jumping (about 16 px), from one landing to the next.
function stairSteps(x1,y1,x2,y2,rise=15){
 const n=Math.max(1,Math.ceil(abs(y2-y1)/rise)),out=[];
 for(let i=0;i<n;i++){
   const a=x1+(x2-x1)*i/n,b=x1+(x2-x1)*(i+1)/n,y=Math.round(y1+(y2-y1)*(i+.5)/n);
   out.push([Math.min(a,b)-2,Math.max(a,b)+2,y])
 }
 return out
}
// Ways into the painted places from Astra's rooms are drawn where they are:
// a grate in the paving, a stair down the quay wall, a ladder off a wharf,
// with a signpost in the style of her ARSENAL sign in the plaza. A region
// registers what it draws in a room with townMark(); each is painted behind
// the actors, in world space.
const townMarks={};
function townMark(id,fn){(townMarks[id]??=[]).push(fn)}
function paintTownMarks(){
 const marks=townMarks[place];if(!marks)return;
 const smooth=g.imageSmoothingEnabled;
 for(const f of marks)f();
 g.imageSmoothingEnabled=smooth
}
function signpost(x,y,text,lean=0){
 const w=Math.max(96,text.length*12+30);
 g.save();g.translate(x,y);
 for(const u of [-w/2+12,w/2-12]){
   line(u,-52,u,0,'#1e1431',9);
   line(u-1,-49,u-1,-4,ormolu(-52,52),5);
   gem(u,-53,6,gold)
 }
 g.rotate(lean+.014*Math.sin(T*3.6+x));
 cartouche(-w/2,-112,w,41,false,'#f7b153');
 pix(text,0,-99,2,cream);
 g.restore()
}
// A kit piece drawn in a town room at world position x,y (its top left).
function kitPiece(key,cut,x,y,k=1,flip=false){
 const img=art[key];if(!img)return;
 const [sx,sy,sw,sh]=cut;
 g.imageSmoothingEnabled=k<1;g.imageSmoothingQuality='high';
 if(flip){g.save();g.translate(Math.round(x+sw*k),Math.round(y));g.scale(-1,1);g.drawImage(img,sx,sy,sw,sh,0,0,Math.round(sw*k),Math.round(sh*k));g.restore()}
 else g.drawImage(img,sx,sy,sw,sh,Math.round(x),Math.round(y),Math.round(sw*k),Math.round(sh*k))
}
// A name plate on a wall face below the walk, where it hides no one.
function plaque(x,y,text){
 const w=Math.max(80,text.length*12+26);
 g.save();g.translate(Math.round(x),Math.round(y));
 cartouche(-w/2,-18,w,36,false,'#f7b153');pix(text,0,-6,2,cream);
 g.restore()
}
// The painted places were redrawn at Celia's scale (pass 33): the lamp room
// and cabin became close views, and every room changed size. A journey saved
// inside one under the old sizes resumes at that place's way in.
const paintedRetired={lightshipLamp:'lightship',lightshipCabin:'lightship'};
function paintedRestore(){
 if(paintedRetired[place])place=paintedRetired[place];
 if(!inPainted())return;
 const r=rooms[place],o=paintedPlan[place];
 if(hero.x>=0&&hero.x<=r.wide&&hero.y>=-200&&hero.y<=r.height+50)return;
 const [x,y]=o.start?[o.start.x,o.start.y]:paintedEntry(place,1);
 hero.x=x;hero.y=y;hero.vx=hero.vy=0
}
// The game's edge mark, for rooms that draw their own fittings.
function edgeChevrons(x,floorY,dir,col=gold){
 g.save();g.translate(x,floorY-62);g.scale(dir,1);
 for(let i=0;i<2;i++){
   const k=16*i+Math.round(Math.sin(T*4)*4);
   for(const [size,color] of [[10,ink],[5,col]]){line(k-10,-13,k+2,1,color,size);line(k+2,-1,k-10,13,color,size)}
 }
 g.restore()
}
