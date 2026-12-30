// A sun rising over the water, repeated on the upper viaduct and on
// Celia's hair comb. The blades are hollow where they catch the light.
// Silvio wears a narrow clasp at the nape, with a single red thread.
function runnerCrest(m,sil,rear){
 const view=Math.sin(m.yaw),f=Math.cos(m.yaw)<0?-1:1;
 const side=abs(Math.cos(m.yaw));
 g.save();g.translate(m.neckX,m.neckY);g.scale(f,1);g.rotate(m.nod);
 if(sil){
   if(!rear){
     g.translate(-32*side-8,-17);
     g.rotate(-.17);line(-10,-13,0,12,'#170e2f',6);
     line(-10,-13,0,12,'#11779a',4);line(-8,-11,-6,-5,'#96ffff',3);
     line(-5,-1,-1,10,'#f5aa63',2);
     const bend=clamp(m.s.wind,0,1);
     line(-3,4,-14-12*bend,10-6*bend,'#9a192e',3);
     line(-1,4,-12-12*bend,10-6*bend,'#ff654b',1.5)
   }
 }else{
   const front=view>.415&&(m.spin||m.turn);
   const x=front?-7:0;
   if(front&&side<.63){
     g.save();g.scale(-1,1);auroraTooth(-14,-34,.86);g.restore()
   }
   auroraTooth(x-9,-33,rear?.84:1);
   if(!rear){
     g.translate(x-9,-33);
     line(-7,1,21,-10,'#4b202c',5);line(-5,0,20,-10,'#ffac50',3);line(6,-5,17,-10,'#fff8a2',1.4);
     rivet(0,0,7,'#51122e');rivet(0,-1,5,'#ffc558');rivet(0,-2,3,'#bb1c4f');
     rivet(-1,-4,1.7,'#fff8cf');
     line(-2,5,-3,17,'#51243b',3.4);line(-2,4,-3,15,'#f4983c',1.7);
     rivet(-3,17,2.6,'#fff0a0')
   }
 }
 g.restore()
}
function auroraTooth(x,y,k){
 g.save();g.translate(x,y);g.scale(k,k);
 const ray=(dx,dy,w)=>{
   const edge=[dx*.62,dy*.34];
   poly([[3,5],[-w,-6],[dx,dy],[edge[0]+3,edge[1]+3]],'#431831');
   poly([[1,2],[-w+2,-6],[dx+5,dy+5],[edge[0]+1,edge[1]+1]],'#c45828');
   poly([[0,0],[-w+2,-7],[dx+4,dy+4],[dx*.48,dy*.42]],'#ffb52d');
   line(-w+2,-6,dx+5,dy+5,'#fff098',1.8)
 };
 ray(-51,-17,18);ray(-40,-35,11);ray(-18,-48,5);
 line(-3,-4,-16,-38,'#fffbcb',1.4);
 g.restore()
}
