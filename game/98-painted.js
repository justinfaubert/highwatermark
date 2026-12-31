// Painted places. Each room shows one or more of Astra's paintings at 1:1
// and never pans them against the world, so painted ground is the ground.
// A room may join several paintings edge to edge, or stack them, with a
// prop from the matching kit standing over each joint. Regions add their
// rooms with paintedRoom() and keep their own rules in step/paint hooks.
// See notes/world.md for where each region sits on the ruler.
const paintedPlan={};
const inPainted=(id=place)=>Object.hasOwn(paintedPlan,id);
const paintedHere=()=>paintedPlan[place];
function paintedRoom(id,o){
 const plates=(o.plates||[[o.art||id,0,0]]).map(([key,x=0,y=0,w=1774,h=887])=>({key,x,y,w,h}));
 const wide=o.wide||Math.max(...plates.map(p=>p.x+p.w));
 const height=o.height||Math.max(...plates.map(p=>p.y+p.h));
 // Rooms without water keep the surface far below the floor. Sea rooms
 // are submerged throughout.
 const s=o.deep?-50:o.s??height+900;
 const floor=o.floor??height-12;
 const ground=o.ground||[];
 paintedPlan[id]={...o,plates,wide,height,s,floor};
 rooms[id]={name:o.name,wide,height,floor,s,ledges:[],
   platforms:[...(o.noFloor?[]:[[0,wide,floor]]),...ground]};
 arcRooms[id]=true
}
function paintedCamera(dt=0){
 const o=paintedHere(),lead=clamp(hero.vx*.22,-135,135);
 const focusX=hero.x-480+lead;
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
// Plates and props behind the actors, in screen space.
function paintPainted(){
 const o=paintedHere(),l=leftEdge(),fw=frameWidth();
 g.fillStyle=o.backdrop||'#050b10';g.fillRect(0,0,fw,H);
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(const p of o.plates){
   const img=art[typeof p.key==='function'?p.key():p.key];
   if(!img)continue;
   const x=p.x-l,y=p.y-scrollYpx;
   if(x>fw||x+p.w<0||y>H||y+p.h<0)continue;
   g.drawImage(img,x,y)
 }
 for(const q of o.props||[])if(!q.front)paintedProp(q);
 o.paint?.();
 g.imageSmoothingEnabled=smooth
}
// Occluders at the joints and anything else that stands in front. Called
// inside the world transform, so props are drawn at world positions.
function paintedFront(){
 const o=paintedHere();if(!o)return;
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(const q of o.props||[])if(q.front)paintedProp(q,true);
 for(const c of o.fronts||[])paintedCut(o,c);
 o.front?.();
 paintedSeams(o);
 g.imageSmoothingEnabled=smooth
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
// A front cut redraws part of a plate over the actors, so a balustrade or a
// stair's parapet passes in front of the hero. poly is in plate pixels; key
// knocks out pixels darker than that luminance (the holes in a pierced rail).
function paintedCut(o,c){
 const p=o.plates.find(q=>q.key===c.plate);const img=p&&art[c.plate];if(!img)return;
 if(!c.box){const xs=c.poly.map(v=>v[0]),ys=c.poly.map(v=>v[1]);
   c.box=[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]}
 const [bx,by,bw,bh]=c.box;
 if(c.key&&!c.keyed){
   const k=document.createElement('canvas');k.width=bw;k.height=bh;const kg=k.getContext('2d');
   kg.drawImage(img,bx,by,bw,bh,0,0,bw,bh);
   try{const d=kg.getImageData(0,0,bw,bh),a=d.data;
     for(let i=0;i<a.length;i+=4)if(.3*a[i]+.59*a[i+1]+.11*a[i+2]<c.key)a[i+3]=0;
     kg.putImageData(d,0,0)}catch(e){}
   c.keyed=k}
 if(p.x+bx>cam+frameWidth()+200||p.x+bx+bw<cam-200)return;
 g.save();g.beginPath();c.poly.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](p.x+x,p.y+y));g.closePath();g.clip();
 if(c.keyed)g.drawImage(c.keyed,p.x+bx,p.y+by);else g.drawImage(img,bx,by,bw,bh,p.x+bx,p.y+by,bw,bh);
 g.restore()
}
function paintedProp(q,world=false){
 if(q.when&&!q.when())return;
 const img=art[q.art];if(!img)return;
 const [sx,sy,sw,sh]=q.cut,[x,y]=q.at,k=q.scale||1;
 const u=world?x:x-leftEdge(),v=world?y:y-scrollYpx;
 if(world){g.drawImage(img,sx,sy,sw,sh,Math.round(u),Math.round(v),Math.round(sw*k),Math.round(sh*k));return}
 if(u>frameWidth()||u+sw*k<0||v>H||v+sh*k<0)return;
 if(q.flip){g.save();g.translate(Math.round(u+sw*k),Math.round(v));g.scale(-1,1);g.drawImage(img,sx,sy,sw,sh,0,0,sw*k,sh*k);g.restore()}
 else g.drawImage(img,sx,sy,sw,sh,Math.round(u),Math.round(v),Math.round(sw*k),Math.round(sh*k))
}
function paintedSide(side){
 const o=paintedHere(),e=o[side<0?'west':'east'];
 if(!e){hint(o.wall||'There is no way on here.',2.2);return}
 if(e.say&&!e.to){hint(e.say,2.6);return}
 if(e.need&&!e.need()){hint(e.say||'Not this way yet.',2.6);return}
 if(e.go){e.go();return}
 const to=rooms[e.to],y=e.y==='keep'?clamp(hero.y,200,(to.height||H)-40):e.y??to.floor;
 arrive(e.to,e.x??(side>0?60:to.wide-60),y,side)
}
function paintedObjects(near){
 const o=paintedHere();
 for(const d of o.doors||[]){
   if(d.when&&!d.when())continue;
   const ok=d.wet?hero.ground||hero.wet:hero.ground;
   // A link moves the hero within the room (a drainpipe, a ladder between decks).
   const go=d.link?()=>arrive(place,d.link[0],d.link[1],d.link[2]||hero.face):d.go;
   near(d.x,d.y,typeof d.n==='function'?d.n():d.n,d.tag||'door',go,ok,d.r||80,d.vr||110)
 }
 o.objects?.(near)
}
// Per-tick rules: currents, cages, tides, and the return from a fall.
const paintedSafe={x:0,y:0,place:''};
function paintedStep(p,dt){
 const o=paintedHere();
 if(p.ground&&!p.wet){paintedSafe.x=p.x;paintedSafe.y=p.y;paintedSafe.place=place}
 o.step?.(p,dt);
 if(o.fallY!=null&&p.y>o.fallY&&!p.wet){
   // A missed jump between roofs returns the runner to the last tile they
   // stood on, a little bruised, like the current at the Broken Mile.
   const back=paintedSafe.place===place?paintedSafe:o.start||{x:80,y:o.ground?.[0]?.[2]??400};
   p.x=back.x;p.y=back.y;p.vx=p.vy=0;
   if(p.inv<=0){p.hp=Math.max(1,p.hp-1);p.inv=1}
   fade=.3;beep('hurt')
 }
}
// Chart labels for regions that name themselves.
// A close view fades in at the corner while the hero stands by a window:
// the picture-in-picture the game uses for things seen through glass.
let viewFade=0,viewLast=null;
function paintedViews(){
 const o=paintedHere();if(!o?.views){viewFade=0;return}
 let best=null,bd=1e9;
 for(const v of o.views){
   if(v.when&&!v.when())continue;
   const d=Math.hypot(hero.x-v.x,(hero.y-v.y)*1.6);
   if(d<(v.r||170)&&d<bd){bd=d;best=v}
 }
 viewFade=clamp(viewFade+(best?.07:-.09),0,1);
 if(best)viewLast=best;
 const v=viewLast,img=v&&art[v.art];if(!img||viewFade<=0)return;
 const [sx,sy,sw,sh]=v.cut,k=v.k||.72,w=Math.round(sw*k),h=Math.round(sh*k),x=W-w-30,y=104;
 const line=typeof v.say==='function'?v.say():v.say;
 g.save();g.translate(uiOrigin(),0);g.globalAlpha=viewFade;
 g.fillStyle='rgba(6,9,13,.8)';g.fillRect(x-9,y-9,w+18,h+(line?86:18));
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 g.drawImage(img,sx,sy,sw,sh,x,y,w,h);g.imageSmoothingEnabled=smooth;
 if(line)line.split(/(?<=\.) /).slice(0,3).forEach((t,i)=>write(t,x+w/2,y+h+24+i*22,16,cream,'center',w+12));
 g.restore()
}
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
