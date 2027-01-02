// A second lens for small interiors. Walk and interact on the same
// plane. Keep it out of collision, the save and the platform camera.
const nearView=(()=>{
 let room,subject,open=false,view={weight:0,x:0,y:0};
 const available=()=>place==='assay'||place==='supper'||place==='berta';
 function step(dt){
   if(!available()||room!==place||subject!==hero||local<2*STEP){
     room=place;subject=hero;open=false;view={weight:0,x:hero.x,y:hero.y};
     if(!available())return
   }
   if(washingRun.speaking())open=false;
   else if(hit('toll')&&!arc.journey.home?.assay?.work)open=!open;
   view.weight=clamp(view.weight+(open?dt:-dt)*1.95,0,1);
   const table=place==='supper'&&arc.journey.home.seat;
   const target=table?lerp(hero.x,660,table):hero.x;
   view.x=lerp(view.x,target,1-Math.exp(-dt*(table?4:10)));
   view.y=lerp(view.y,hero.y,1-Math.exp(-dt*9))
 }
 // If the runner is sampled halfway through a tick the follow camera
 // has to be there too. A whole tick of lead is nearly eight pixels at
 // the close lens. Each room gets a new view on arrival.
 function subframe(keep){
   if(available()){keep(view,'x',48);keep(view,'y',48);keep(view,'weight',.025)}
 }
 function lens(){
   const {x,y,weight}=view;
   const w=frameWidth(),l=leftEdge();
   const f=available()&&room===place&&subject===hero?settle01(weight):0;
   // In the room the ordinary lens makes a small move towards the
   // sisters. Walking out of the two-shot or using Near takes priority.
   const a=place==='berta'&&arc.journey?.berta?.call,t=a?.time;
   const beat=t>0&&t<4.6&&a.street<0&&!arc.journey.berta.dawn?
     settle01(clamp((t-.35)/1.26,0,1))*settle01(clamp((4.6-t)/1.95,0,1))*
     settle01(clamp(1-abs(hero.x-745)/190,0,1)):0;
   // Resolve the last close shot into the exact cat and bowl at her feet.
   // Movement or the manual lens takes priority over the camera.
   const arrive=a&&a.street<0&&t< -12&&local<2.9&&abs(hero.x-745)<70?
     (1-settle01(clamp((local-.31)/2.52,0,1)))*settle01(1-abs(hero.x-745)/70):0;
   const home=bodyMemory.focus();
   const push=1+.62*beat+1.18*arrive+1.72*home;
   const z=lerp(push,2.51,f);
   const base=lerp(lerp(-l,w/2-639*1.62,beat),w/2-780*2.18,arrive);
   const dx=lerp(lerp(base,w*.46-2.72*x,home),w/2-2.51*x,f);
   const dy=lerp((391-512*1.62)*beat+(367-563*2.18)*arrive+(363-2.72*(y-79))*home,360-2.51*(y-84),f);
   return {z,dx:clamp(dx,w-z*1280,0),dy:clamp(dy,720-720*z,0)}
 }
 function apply(){
   if(!available())return;
   const {z,dx,dy}=lens();
   if(z>1){g.translate(dx+leftEdge()*z,dy);g.scale(z,z)}
 }
 function touch(x,y){
   const {z,dx,dy}=lens();
   touchLiria((x-dx)/z,(y-dy)/z)
 }
 return {step,apply,available,lens,touch,subframe}
})();
