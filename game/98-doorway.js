// The simulation changes rooms once. Show the departure over the source
// plate and let the landing resolve while control is already live again.
let unseen=false;
const doorway=(()=>{
 const tags=new Set(('door soundDoor shopdoor home shortcut high low loft bell stair underpass luna lift millway fulling '+
   'bathStair freightGate backStair returnRoad rosaStair relayDoor proofDoor exit lidoExit gate redGate yardDoor homeDoor redDoor highStair '+
   'arsenalStair lowStair eastStair washing blueDoor lidoDoor tunnel garden vault stairs lodging lido').split(' '));
 const turn=.22,walk=.42,length=turn+walk;
 let plate=null,act=null,lead=null,live=false;
 const settled=p=>p.ground&&!p.wet&&!p.grip&&!p.climb&&!p.hurt&&!p.attack&&!p.dash&&!p.bind;

 // Register the sill to the painting, separately from the floor we walk on.
 // [centre, walking floor, bottom of door] in world pixels. In particular,
 // coming back from the quay puts Celia beside the writing chair in the
 // simulation. Her first visible footfall should still be in the doorway.
 const jambs={
   lidoGallery:[[114,604,535],[810,604,527]],backPassage:[[99,503,491],[1751,503,476]],
   berta:[[113,630,590]],
   waterside:[[140,787,785],[834,532,530]],
   azul:[[1176,632,608],[1472,632,610],[259,632,608]],
   patio:[[125,584,550]],lucero:[[1516,658,636]],
   alcove:[[111,584,583]],assay:[[80,554,525]]
 };
 function sill(x,y){
   const q=jambs[place]?.find(([u,v])=>abs(u-x)<85&&abs(v-y)<5);
   return q?{x:q[0],y:q[2]}:{x,y:y-8}
 }
 function before(a){
   if(!live||STREAM||!tags.has(a.tag)||!dressed()||!settled(hero))return null;
   const q={from:place,face:hero.face,x:hero.x,y:hero.y,size:hero.h/147,lens:freight.lens(),
     celia:livingCelia(),to:sill(abs(a.x-hero.x)<125?a.x:hero.x,hero.y)};
   if(place==='berta'||place==='waterside'){
     q.dawn=bertaDawn();
     q.open=opening()
   }
   // Capture the actual lens including the chosen display density.
   try{unseen=q;render(1)}finally{unseen=false}
   if(!q.matrix)return null;
   plate??=document.createElement('canvas');
   if(plate.width!==c.width||plate.height!==c.height){plate.width=c.width;plate.height=c.height}
   const ink=plate.getContext('2d');ink.globalCompositeOperation='copy';ink.drawImage(c,0,0);
   return q
 }
 function take(a){
   const q=before(a);
   a.fn();
   if(!q||place===q.from||mode!=='play'||inFort())return;
   act={...q,t:0};lead=null;press.clear()
 }
 function end(){
   act=null;press.clear();frameClock.cut();
   if(mode!=='play')return;
   fade=Math.max(fade,.52);
   if(!hero.wet&&hero.ground){
     const mark=sill(hero.x,hero.y);
     lead={at:T,place,who:hero,dx:mark.x-hero.x,dy:mark.y-hero.y,hinge:place==='berta'&&mark.x===113||place==='waterside'&&mark.x===140}
   }
 }
 // The same shallow step in depth regardless of lens, costume or backdrop.
 // The change of elevation belongs to the *floor*, never to body height.
 function perspective(x,y,{dx,dy,depth}){
   const size=1-.045*depth;
   g.translate(x+dx,y+dy);g.scale(size,size);g.translate(-x,-y)
 }
 // Solve the support foot relative to the traveller's moving centre.
 // One sole takes the middle of the rise while the other passes it.
 // Their artist grids differ, so return offsets in world units.
 function soles(k,dx,dy){
   const s=settle01(k),swing=Math.sin(rad*k);
   const step=(delta,side)=>({
     x:clamp(dx*delta,-5,5),
     y:clamp(dy*delta,-7,5)-7*Math.max(0,side*swing)
   });
   return [step(.5*(settle01(k/.44)+settle01((k-.73)/.27))-s,1),
     step(settle01((k-.27)/.63)-s,-1)]
 }
 // Silvio and Celia in other clothes keep the equipped figure throughout.
 // Use their own turn and quarter views and the boots from the pivot.
 function dressedTurn(p,phase,feet,back,duck){
   const q={...p,vx:0,vy:0,walk:0,ground:true,stride:{...emptyStride(),heading:p.face,bend:duck*.032,shift:duck*1.2}};
   return driveFigure(q,(_,m,near,far,hand,other)=>{
     const sign=back?-1:1;
     m.turn=phase*.5;
     m.yaw=m.view=sign*m.turn*Math.PI;
     m.sideways=Math.cos(m.view);
     crossStep(m,near,far,hand,other,which==='silvio');
     m.glance=sign*Math.sin(Math.PI*.5*clamp(phase+.14*Math.sin(phase*Math.PI),0,1));
     m.loose=true;
     for(const [leg,f] of [[near,feet[0]],[far,feet[1]]]){
       if(leg[9])leg[9]=sign;
       leg[2]+=f.x*.8;leg[4]+=f.x*1.76;
       leg[3]+=f.y*.9;leg[5]+=f.y*1.76;leg[6]+=.013*Math.max(0,-f.y)
     }
   })
 }
 function show(dt){
   if(!act)return false;
   act.t+=dt;
   if(act.t>=length||press.size||mode!=='play'){end();return false}
   const a=settle01(act.t/turn),k=clamp((act.t-turn)/walk,0,1),go=settle01(k);
   g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(plate,0,0);
   g.setTransform(act.matrix);
   const open=lerp(act.open||0,.92,settle01(act.t/.28));
   if(act.from==='berta')washingRun.door(open,true,act.dawn);
   if(act.from==='waterside'&&act.to.x===140)quayDoor(open,act.dawn);
   const x=snap(act.x),y=snap(act.y);
   const across=settle01(act.t/(turn+.22));
   perspective(x,y,{dx:(act.to.x-act.x)*across,dy:(act.to.y-act.y)*go,depth:go});
   if(act.lens!==1){g.translate(x,y);g.scale(act.lens,act.lens);g.translate(-x,-y)}
   const body={x,y,face:act.face,ground:true,h:act.size*147};
   const feet=soles(k,(act.to.x-act.x)*act.face*.45,act.to.y-act.y);
   // The quay door is only 135 units under the fanlight. Lower the hips
   // to clear the beam rather than resizing the figure to fit the hole.
   const duck=act.from==='waterside'&&act.to.x===140?12*settle01(k/.57):0;
   if(act.celia){
     const {canvas,boots}=westPier.turned({phase:a,heading:1,step:k,matrix:act.matrix,feet,duck});
     const ink=canvas.getContext('2d');
     ink.save();ink.setTransform(1,0,0,1,0,0);ink.globalCompositeOperation='source-atop';
     ink.fillStyle='rgba(9,5,20,'+(.05+.72*settle01((k-.29)/.62))+')';
     ink.fillRect(0,0,canvas.width,canvas.height);ink.restore();
     westPier.shadow(body,act,boots);
     g.translate(x,y);g.scale(act.face*act.size,act.size);
     westPier.present(canvas)
   }else{
     westPier.shadow(body,act);
     dressedTurn(body,a,feet,true,duck)
   }
   g.setTransform(1,0,0,1,0,0);
   g.globalAlpha=settle01((k-.61)/.39);g.fillStyle='#030410';g.fillRect(0,0,c.width,c.height);
   g.restore();return true
 }
 function landing(p){
   if(!lead||p!==hero)return null;
   const t=T-lead.at;
   if(t<0||t>.72||place!==lead.place||lead.who!==hero||!settled(p)){lead=null;return null}
   if(t>.5)return null;
   const step=clamp(t/.31,0,1);
   const depth=1-settle01(step);
   const dx=lead.dx*(1-settle01(t/.44));
   const moving=abs(p.vx)>14||any('left','right')||held('left')||held('right');
   if(moving)lead.moving=true;
   const duck=lead.hinge&&place==='waterside'?12*depth:0;
   return {dx:dx/freight.lens(),dy:lead.dy*depth/freight.lens(),depth,step,duck,feet:soles(step,-lead.dx*p.face,-lead.dy),phase:lead.moving?0:1-settle01((t-.2)/.28)}
 }
 // Out of the far door. Directional input takes back the gait immediately,
 // but the rest of the step still has to reach the foot of the threshold.
 function enter(m,p){
   const q=landing(p);
   if(!q)return m;
   if(q.depth||q.dx)m.threshold=q;
   if(q.duck)m.dip=(m.dip||0)+q.duck*3.25;
   if(q.phase){
     m.shift={phase:q.phase,heading:-1,watch:true,front:true,rest:true,walk:q.step<1?q.step:null,feet:q.feet};
     m.sea=false
   }
   return m
 }
 function other(p){
   const q=landing(p);
   if(!q||!q.phase&&!q.dx&&!q.depth)return false;
   g.save();perspective(p.x,p.y,q);
   westPier.shadow(p,p);
   const ok=q.phase?dressedTurn(p,q.phase,q.feet,false,q.duck):
     driveFigure(q.duck?{...p,stride:{...emptyStride(),heading:p.face,...p.stride,bend:q.duck*.032,shift:q.duck*1.2}}:p);
   g.restore();return ok
 }
 function opening(){
   if(!lead?.hinge||lead.who!==hero||lead.place!==place||T<lead.at)return 0;
   return .92*(1-settle01((T-lead.at-.28)/.44))
 }
 // The little fanlight is fixed. Reuse the painted leaf itself and the
 // stair behind the quay arches, darkened by the depth of the passage.
 function quayDoor(open,dawn){
   if(!open)return;
   const street=openingLight.get(dawn?'luceroDawn':'luceroWater');
   const stair=openingLight.get('stairsQuay');
   if(!stair||!street)return;
   g.save();g.beginPath();g.rect(104,649,72,135);g.clip();
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(stair,72,311,222,420,104,649,72,135);
   g.fillStyle='#08051e73';g.fillRect(104,649,72,135);
   g.translate(176,649);g.transform(1,.11*open,0,1,0,0);
   g.drawImage(street,104,649,72,135,-72*(1-open),0,72*(1-open),135);
   g.restore()
 }
 const arriving=()=>!!lead&&lead.who===hero&&lead.place===place&&T>=lead.at&&T-lead.at<.48&&settled(hero);
 return {take,show,enter,other,perspective,opening,quayDoor,arriving,busy:()=>!!act,
   run(fn){live=true;try{fn()}finally{live=false}}}
})();
