// Loose points of fire close on the actual heading, leaving the route
// readable over both warm stone and water without painting a dotted ruler.
function drawWake(x,y,angle,r,q,spine=false){
 g.save();g.translate(x,y);g.rotate(angle);
 const flare=spine?'#fa3760':q>.71?'#ff764b':'#ffbf79';
 g.globalAlpha=.26+.68*q;
 poly([[12,-4],[r,0],[12,4]],flare+'68');
 for(let i=0;i<=9;i++){
   const k=(i+.88-(q*2.5)%1)/10;
   if(k<0)continue;
   const u=30+k*(r-30),v=(1-q)*18*(1-k)*Math.sin(i*3.8+q*5);
   const h=2+1.7*(1-k);
   poly([[u-9,v],[u,v-h],[u+5,v],[u,v+h]],flare);
   if(q>.71||i%3===0)line(u-4,v,u+3,v,cream,1)
 }
 g.restore()
}

// A single votive flame for the threatened line. The outer leaves close
// as the hand comes forward. Blue is the simulation's actual counter beat.
function paintSteel(e){
 if(e.dead||e.bound||!fencer(e))return;
 const wind=e.phase==='wind',swing=e.phase==='rush'||e.phase==='strike';
 const waiting=e.phase==='idle'&&e.shield>0||e.phase==='hunt'&&!e.drill;
 if(!wind&&!swing&&!waiting&&!(e.openUntil>T))return;
 const f=e.face,x=Math.round(e.x),y=Math.round(e.y);
 if(e.openUntil>T){
   const q=(e.openUntil-T)/.84;
   shine(x,y,45,'#55e8ff6e');
   for(let i=0;i<3;i++)star(x+Math.cos(i*2.09+T*5)*29,y-81+Math.sin(i*2.09+T*5)*5,Math.ceil(6*q),cold);
   return
 }
 if(e.volley||e.perch){
   if(e.type==='warden'&&wind){
     const q=clamp(1-e.cool/e.span,0,1),u=x+41*f,v=y-7;
     if(e.perch){
       const direction=Math.atan2(hero.y-76-y,hero.x-x);
       for(let i=-1;i<=1;i++)drawWake(x+28*f,y-10,direction+i*.22,379,q,i===0)
     }else{
       drawWake(u,v,e.aim,e.iron?550:450,q,e.iron);
       if(!e.iron&&(place==='crown'||e.replied))drawWake(u,v,e.aim-.16*f,420,q,true)
     }
     shine(u,v,24+q*12,'#ff5020a1');star(u,v,5+q*7,cream)
   }
   return
 }
 const h=lineOf(e),live=inTime(e),q=wind?clamp(1-e.cool/e.span,0,1):1;
 const col=waiting?gold:live?cold:'#ff8849',light=live?'#4defff':'#ff9c32';
 const pulse=Math.sin(T*17+e.id);
 g.save();g.translate(x,y);g.scale(f,1);
 const u=waiting?51:swing?86:67,v=42*h;
 if(!waiting){
   // A curved tongue of light travels from the guard into the point.
   const points=[];
   for(let i=0;i<=18;i++){
     const k=i/18,w=5*k;
     const a=29+(u-29)*k,b=-5+(v+5)*k-9*Math.sin(k*Math.PI);
     points.push([a,b+w]);points.unshift([a,b-w])
   }
   poly(points,col+'b9');
   if(swing)poly([[u-14,v],[u+20,v-5],[u+66,v+h*5],[u+20,v+5]],cream)
 }
 g.translate(u,v);
 // Spearhead points up, forward or down. Idle guard uses the same crest
 // at shield scale so that the forbidden height is visible between attacks.
 g.rotate(h*1.571);
 if(waiting)g.scale(.66,.66);
 shine(0,0,live?40:26,light+'9f');
 for(let side of [-1,1]){
   g.save();g.scale(1,side);
   const lift=waiting||live||swing?0:18*(1-q);
   g.translate(0,lift);
   poly([[-14,14],[-6,3],[10,5],[18,3],[10,10],[-4,9]],ink);
   poly([[-11,11],[-5,5],[5,6],[14,5],[9,8],[-3,7]],col);
   if(!waiting)star(-9,11,live?4:2,cream);
   g.restore()
 }
 const reach=(live?27:19)+2*pulse;
 poly([[-14,0],[-5,-8],[8,-6],[reach+3,0],[8,6],[-5,8]],ink);
 poly([[-11,0],[-4,-6],[8,-4],[reach,0],[8,4],[-4,6]],col);
 poly([[-6,0],[1,-3],[reach-4,0],[1,3]],cream);
 if(live){shine(0,0,20,'#63fdffae');star(0,0,13,'#ffffff')}
 g.restore()
}
