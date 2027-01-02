// The clock of a stroke, the point of a boot and the camera advance together.
// The game still runs exactly STEP seconds at a time. None of this state is
// serialized. The view can safely be visited more than once in a single tick.
let PX=1;
const snap=v=>Math.round(v*PX)/PX;
const frameClock=(()=>{
 // Reuse a dense list of scalar fields. New actors start where they appeared,
 // and removal or a change of room cannot assign an old pose to a new actor.
 const owner=[],keys=[],then=[],now=[],limit=[];
 let count=0,runner=null,room,walk,swing,blade,stride,ground,x,y,tx,ty,t,age,time;
 function cut(){runner=null}
 function keep(o,k,span){
   const n=o[k];
   if(!Number.isFinite(n))return;
   owner[count]=o;keys[count]=k;then[count]=n;limit[count++]=span
 }
 function point(o){
   if(o){keep(o,'x',48);keep(o,'y',48)}
 }
 function points(group){
   for(let i=0;i<group.length;i++)point(group[i])
 }
 function before(){
   if(mode!=='play'||!hero){cut();return}
   runner=hero;room=place;
   tx=trackX;ty=trackY;t=T;age=local;time=clock;
   ground=hero.ground;walk=hero.walk;x=hero.x;y=hero.y;
   swing=hero.swing;blade=hero.attack;stride=hero.stride;
   count=0;
   if(stride)for(const k in stride)keep(stride,k,Infinity);
   if(hero.vine)for(const k of ['theta','omega','age','len','climb','phase','pull'])keep(hero.vine,k,8);
   westPier.subframe(keep);nearView.subframe(keep);
   if(hero.grip){keep(hero.grip,'age',.02);keep(hero.grip,'pull',.02)}
   keep(hero,'releaseEdge',.02);keep(hero,'wallTime',.02);keep(hero,'kickFloat',.02);
   keep(hero,'pushOff',.02);keep(hero,'tuck',.02);
   keep(hero,'fire',.02);keep(hero,'aimRest',.02);
   keep(hero,'vy',128);keep(hero,'finPhase',.04);keep(hero,'angle',.3);
   points(list);points(shots);points(loot);points(dust);points(sparks);points(words);
   for(let i=0;i<list.length;i++){
     keep(list[i],'clock',.02);keep(list[i],'age',.02)
   }
   point(arc.wing);point(arc.fort?.coin);point(arc.liria?.cat);
   const h=arc.journey?.home;
   if(h){point(h);point(h.belen);keep(h,'walk',5);keep(h.belen,'walk',5);keep(h,'seat',.04)}
   if(place==='heights')keep(arc.journey.home.high,'y',4);
   if(onLine()){
     point(arc.journey.shift);keep(arc.journey.shift,'walk',5);keep(arc.journey.shift,'hand',.02);
     for(let k=0;k<3;k++)keep(lineLoad,k,6)
   }else if(inFulling()){
     keep(trestles[0],2,4);keep(trestles[1],2,4)
   }else if(inMill()){
     keep(clothesLift,2,4);keep(arc.journey,'axle',.02)
   }else if(onRoofs())keep(arc.journey,'fraction',.06);
   // Release any excess particles or actors left from a previous room.
   if(owner.length>count)owner.length=count
 }
 function paint(a){
   // Entry, respawn, loading and explicit camera cuts must show the destination.
   if(!runner||runner!==hero||mode!=='play'||place!==room||T<=t||
     abs(hero.x-x)>48||abs(hero.y-y)>48||abs(trackX-tx)>64||abs(trackY-ty)>64){
     paintPanel();return
   }
   const px=hero.x,py=hero.y,pw=hero.walk,pa=hero.attack;
   const cx=trackX,cy=trackY,camera=cam,sy=scrollYpx;
   const stamp=T,elapsed=local,wall=clock;
   // The interaction marker and mouse aim can change while painting.
   const target=focus,ux=sight.ux,uy=sight.uy;
   for(let i=0;i<count;i++){
     const o=owner[i],k=keys[i],v=now[i]=o[k];
     if(v!==then[i]&&Number.isFinite(v)&&abs(v-then[i])<=limit[i]&&
       (o!==stride||hero.stride===stride))o[k]=lerp(then[i],v,a)
   }
   hero.x=lerp(x,px,a);hero.y=lerp(y,py,a);
   if(ground===hero.ground)hero.walk=lerp(walk,pw,a);
   if(hero.swing===swing&&pa>0&&pa<blade)hero.attack=lerp(blade,pa,a);
   T=lerp(t,stamp,a);local=lerp(age,elapsed,a);clock=lerp(time,wall,a);
   trackX=lerp(tx,cx,a);trackY=lerp(ty,cy,a);
   // Compute the projected lead first, so separate rounding of camera and
   // boots cannot introduce a one-pixel tremor in steady following shots.
   cam=snap(hero.x)-snap(hero.x-trackX);
   if(onChoir()||onDock()||place==='heights'||onLine()||inWood()||onRoofs()||place==='shaft')scrollYpx=snap(hero.y)-snap(hero.y-trackY);
   try{paintPanel()}
   finally{
     for(let i=0;i<count;i++)owner[i][keys[i]]=now[i];
     hero.x=px;hero.y=py;hero.walk=pw;hero.attack=pa;
     trackX=cx;trackY=cy;cam=camera;scrollYpx=sy;
     T=stamp;local=elapsed;clock=wall;
     focus=target;sight.ux=ux;sight.uy=uy
   }
 }
 // A display can report 8.3, 8.4, 8.3 ms for a perfectly even 120 Hz.
 // Smooth only presentation, never the elapsed time sent to update(). Bound
 // the correction against the actual clock, and abandon it on missed frames.
 const samples=new Float64Array(60),sorted=new Float64Array(60);
 let slot=0,period=0,offset=0;
 function phase(remainder,dt){
   samples[slot++]=dt;
   if(slot===60){
     sorted.set(samples);sorted.sort();
     period=(sorted[29]+sorted[30])*.5;slot=0
   }
   offset+=period-dt;
   if(abs(period-dt)>.0005||abs(offset)>.0005)offset=0;
   return clamp((remainder+offset)/STEP,0,1)
 }
 return {cut,before,paint,phase}
})();

// Paint on an integer art grid, then let the browser compositor sample that
// grid once for the display. At native size there's nothing to resample.
// Copying a full 2x image into a second canvas every frame can force a GPU
// readback. It also costs a second surface in handheld browsers.
const detail=(()=>{
 let scale=0,dpr=0,width=0,dirty=true,requested=1;
 const native=new Float64Array(24);
 let cadence=0,trials=0,late=0,constrained=false;
 try{
   const n=Number(localStorage.getItem('hwm.scale'));
   if([1,2,3].includes(n))scale=n
 }catch{}
 const resize=()=>{dirty=true};
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(c);
 window.addEventListener('resize',resize);
 window.addEventListener('keydown',e=>{
   if(mode==='title'&&route===4||e.code!=='F2'||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
   e.preventDefault();scale=(scale+1)%4;
   constrained=false;cadence=late=trials=0;resize();
   try{localStorage.setItem('hwm.scale',String(scale))}catch{}
   const label='Detail   '+(scale?scale+'x':'Auto');
   if(mode==='play')note(label);else if(mode==='title'||mode==='pause')registerNotice(label,false)
 });
 // Measure at 1x before trying denser rendering. If the new grid cannot
 // keep pace with this display, fall back once. Isolated long frames, a
 // resize, or a single shader warm-up should not decide the player's setting.
 function pace(dt){
   if(scale||constrained||document.hidden||dt<=0)return;
   if(!cadence){
     native[trials++]=dt;
     if(trials===native.length){
       native.sort();cadence=native[11];trials=0
     }
     return
   }
   if(PX>1){
     if(dt>cadence*1.35)late++;
     if(++trials===36){
       if(late>=9)constrained=true;
       trials=late=0
     }
   }
 }
 function begin(capture){
   const ratio=window.devicePixelRatio||1,w=frameWidth();
   if(dirty||width!==w||dpr!==ratio){
     dirty=false;dpr=ratio;width=w;
     const pixels=Math.round(c.getBoundingClientRect().height*ratio);
     requested=scale||clamp(Math.ceil(pixels/H),1,2)
   }
   // Explicit captures retain the original 720-line API and exact art grid.
   PX=capture||!scale&&(constrained||!cadence)?1:requested;
   if(c.width!==width*PX||c.height!==H*PX){
     c.width=width*PX;c.height=H*PX
   }
   g.setTransform(PX,0,0,PX,0,0);g.imageSmoothingEnabled=false
 }
 return {begin,pace}
})();
function render(alpha=1){
 fitPanel(arguments.length===0);
 frameClock.paint(alpha)
}
