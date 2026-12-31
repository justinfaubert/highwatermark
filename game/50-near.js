// A second lens for small interiors. Walk and interact on the same
// plane. Keep it out of collision, the save and the platform camera.
const nearView=(()=>{
 let room,subject,open=false,weight=0,x=0,y=0;
 const available=()=>place==='assay'||place==='supper';
 function step(dt){
   if(!available()||room!==place||subject!==hero||local<2*STEP){
     room=place;subject=hero;open=false;weight=0;x=hero.x;y=hero.y;
     if(!available())return
   }
   if(hit('toll')&&!arc.journey.home.assay?.work)open=!open;
   weight=clamp(weight+(open?dt:-dt)*1.95,0,1);
   const table=place==='supper'&&arc.journey.home.seat;
   const target=table?lerp(hero.x,660,table):hero.x;
   x=lerp(x,target,1-Math.exp(-dt*(table?4:10)));
   y=lerp(y,hero.y,1-Math.exp(-dt*9))
 }
 function lens(){
   const w=frameWidth(),l=leftEdge();
   const f=available()&&room===place&&subject===hero?settle01(weight):0;
   const z=lerp(1,2.51,f);
   // Screen coordinates of the world origin, including limits of the set.
   return {z,dx:clamp(lerp(-l,w/2-2.51*x,f),w-z*1280,0),
     dy:clamp(f*(360-2.51*(y-84)),720-720*z,0)}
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
 return {step,apply,available,lens,touch}
})();
