// Going in by a door. The turn away from the player was drawn for the Arsenal
// rail; every doorway uses it now. She turns to face the door, walks into the
// dark of it, and comes out of the next one facing us.
//
// This is a picture, not a rule. The room has already changed by the time it
// plays, so nothing here can alter a run, and any button ends it.
let unseen=false;
const doorway=(()=>{
 const tags=new Set(('door soundDoor shopdoor home shortcut high low loft bell stair underpass luna lift millway fulling '+
   'backStair returnRoad rosaStair relayDoor proofDoor exit lidoExit gate redGate yardDoor homeDoor redDoor highStair '+
   'arsenalStair lowStair eastStair washing blueDoor lidoDoor tunnel garden vault stairs').split(' '));
 const turn=.2,walk=.44,length=turn+walk;
 let plate=null,act=null,lead=null,live=false;
 const settled=p=>p.ground&&!p.wet&&!p.grip&&!p.climb&&!p.hurt&&!p.attack&&!p.dash&&!p.bind;
 function before(a){
   if(!live||STREAM||!tags.has(a.tag)||!livingCelia()||!settled(hero))return null;
   const q={from:place,face:hero.face,x:hero.x,y:hero.y,to:abs(a.x-hero.x)<96?a.x:hero.x,size:hero.h/147};
   // The room as it stood, without her in it.
   try{unseen=q;render(1)}finally{unseen=false}
   if(!q.matrix)return null;
   plate??=document.createElement('canvas');
   if(plate.width!==c.width||plate.height!==c.height){plate.width=c.width;plate.height=c.height}
   const ink=plate.getContext('2d');ink.globalCompositeOperation='copy';ink.drawImage(c,0,0);
   return q
 }
 function after(q){
   if(!q||place===q.from||mode!=='play'||inFort())return;
   act={...q,t:0};lead=null;press.clear()
 }
 function end(){act=null;press.clear();fade=Math.max(fade,.44);frameClock.cut();if(!hero.wet)lead={at:T,place}}
 // Returns true while it has the screen.
 function show(dt){
   if(!act)return false;
   act.t+=dt;
   if(act.t>=length||press.size||mode!=='play'){end();return false}
   const a=settle01(act.t/turn),k=clamp((act.t-turn*.7)/(length-turn*.7),0,1),go=settle01(k);
   g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(plate,0,0);
   const canvas=westPier.turned({phase:a,heading:1,step:k*1.6});
   const ink=canvas.getContext('2d');
   ink.save();ink.setTransform(1,0,0,1,0,0);ink.globalCompositeOperation='source-atop';
   ink.fillStyle='rgba(9,5,20,'+(.12+.83*settle01((k-.25)/.6))+')';ink.fillRect(0,0,176,176);ink.restore();
   g.setTransform(act.matrix);
   const size=act.size*lerp(1,.84,go);
   g.translate(Math.round(lerp(act.x,act.to,settle01(act.t/length*1.15))),Math.round(act.y-9*go));
   g.globalAlpha=1-settle01((k-.78)/.22);
   g.scale(act.face*size,size);g.imageSmoothingEnabled=false;g.drawImage(canvas,-88,-165);
   g.setTransform(1,0,0,1,0,0);
   g.globalAlpha=settle01((k-.68)/.32);g.fillStyle='#030410';g.fillRect(0,0,c.width,c.height);
   g.restore();return true
 }
 // Out of the far door: facing us for a breath, then round to the way she goes.
 function enter(m,p){
   if(!lead)return m;
   const t=T-lead.at;
   if(t<0||t>.5||place!==lead.place||!settled(p)||abs(p.vx)>14||any('left','right')||held('left')||held('right')){lead=null;return m}
   m.shift={phase:1-settle01((t-.16)/.32),heading:-1,watch:true,front:true,rest:true};
   m.sea=false;return m
 }
 return {before,after,show,enter,busy:()=>!!act,run(fn){live=true;try{fn()}finally{live=false}}}
})();
