// An opt-in comparison on the opening road. All the timing, contacts
// and root movement still belong to the same game. There is no save flag.
// A failed fetch leaves the normal renderer in place, even in stream mode.
const modelStudy=(()=>{
 if(!PICTURES.celiaModel)return {draw:()=>false};
 let enabled=false,sheet=null,loading=false;
 function message(text){
   if(mode==='play')note(text);
   else if(mode==='title'||mode==='pause')registerNotice(text,false)
 }
 function activate(){
   enabled=!enabled;
   oldExposures=false;
   if(!enabled){message('Painted motion');return}
   if(sheet){message('Celia   /   Model');return}
   if(loading)return;
   loading=true;
   const im=new Image();
   im.onerror=()=>{
     loading=enabled=false;message('No model loaded')
   };
   im.onload=()=>{
     if(im.width!==4096||im.height!==7168){im.onerror();return}
     sheet=im;loading=false;
     if(enabled)message('Celia   /   Model')
   };
   im.src=PICTURES.celiaModel
 }
 window.addEventListener('keydown',e=>{
   if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.code==='Backquote')enabled=false;
   if(e.code!=='F8')return;
   e.preventDefault();activate()
 });
 function sample(p){
   if(!p.ground){
     // Use the apex, including a shortened jump. Gravity decides when
     // the landing interrupts this take.
     return 384+Math.round(127*clamp(.5*p.stride.pose,0,1))
   }
   if(p.gait.brake>0||abs(p.vx)<36){
     // Only a hard brake loads rev. Enter the quiet tail of the same
     // take after walking or landing, without the runner's recoil.
     const earned=p.gait.brake>0||p.stride.rev>.00001;
     const rest=p.gait.brake>0?.147-p.gait.brake:p.gait.still+(earned?.04:.34);
     return 256+Math.round(127*clamp(rest/.52,0,1))
   }
   return (p.strolling?0:128)+(Math.round(p.walk*3.68*64)%128)
 }
 function draw(p){
   if(!enabled||!sheet||which!=='celia'||!inWood()||p.h!==147||!p.gait||!p.stride||
     p.roost?.visit||p.stride.visitor>.01||p.tuck||p.pushOff||p.wall||p.reef||p.pivot||p.grip||
     p.gait.still>.92||p.land>.02||p.releaseEdge)return false;
   const n=sample(p),[sx,sy,x,y,u,v]=modelAnchors[n];
   g.save();g.translate(snap(p.x),snap(p.y));g.scale(p.face,1);
   g.drawImage(sheet,(n%16)*256,(n>>4)*224,256,224,-128,-206,256,224);
   const k=p.h/282;
   drawHero.roadGear(g,0,0,k,false,{bell:flags.bell,spurs:flags.spurs||flags.boots},
     [(sx-128)/k,(sy-206)/k,0,(x-128)/k,(y-206)/k,Math.atan2(x-u,v-y)],T);
   g.restore();return true
 }
 return {draw,sample}
})();
