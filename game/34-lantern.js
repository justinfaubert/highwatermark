// The cup carries the same {u,v} sample across the Arcade and the fort.
// The speed of the original current sets the throw's reach and soak time.
function cupAction(){
 if(!flags.cup||!hero.sneak||hero.bind||hero.drag!=null)return '';
 if(arc.liria.sample)return 'Douse';
 if(arc.fort.surf&&pans()&&hero.y===610)return 'Fill';
 return ''
}
function throwWater(action){
 const f=arc.fort,p=hero,t=arc.liria;
 if(action==='Fill'){
   const u=1-abs(T%9.6-8.35)/1.25;
   t.sample={u:p.face*(240+184*u),v:-55};
   burst(p.x,p.y-19,12,cold,148);beep('cup');
   hint('Keep crouching. Toss again to snuff a lantern.',3);
   return
 }
 const {u,v}=t.sample,speed=dist(u,v),range=182+speed*.59;
 const free=aimVector(p);
 const dir=free&&abs(free[0])>.13?Math.sign(free[0]):p.face;
 const target=list.filter(e=>!e.dead&&e.floor===p.y&&(e.x-p.x)*dir>0)
    .sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0];
 const reach=clamp(sight.device==='mouse'&&free?abs(sight.x+leftEdge()-p.x):
   target?abs(target.x-p.x)+target.face*34*dir:range,65,range);
 const time=Math.sqrt(reach/1610);
 f.coin={water:true,x:p.x,y:p.y-72,vx:reach*dir/time,vy:-660*time,t:0,speed};
 t.sample=null;beep('splash')
}
function splashLamp(b){
 // No guided shot after release. A sentry can walk out of the arc.
 for(const e of list){
   if(e.dead||e.bound||e.phase==='strike'||e.phase==='wind')continue;
   const {state,p}=watchPose(e);
   const lamp=saltLamp({x:e.x,y:e.floor,face:e.face,captain:e.captain},state,p);
   if(!lamp||dist(b.x-lamp[0],b.y-lamp[1])>44)continue;
   e.darkUntil=T+2.1+b.speed*.009;
   if(['patrol','search','return'].includes(e.phase)&&e.kind!=='body'){
     investigate(e,e.x,'wick');e.linger=1.27
   }
   arc.fort.coin=null;beep('cup');float(e.x,e.y-65,'Doused',cold);
   burst(...lamp,21,cold,175);ring(...lamp,56,cold,.27);
   soundAt(...lamp,156,'drip',e);return true
 }
 return false
}
function waterTrail(b){
 for(let i=0;i<14;i++){
   const t=i*.004,x=b.x-b.vx*t,y=b.y-b.vy*t+t*t*660;
   peg(x,y+Math.sin(9*i+T*29)*4,i<5?5:3,i%3+2,i%2?cream:'#55ceff')
 }
 gem(b.x,b.y,7,cold)
}
