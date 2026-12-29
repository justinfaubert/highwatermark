// Height is encoded by position, direction and sound as well as colour.
// All coordinates follow the same three lines used by the actual contact.
function paintSteel(e){
 if(e.dead||e.bound||!fencer(e)||e.perch)return;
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
 if(e.volley){
   if(e.type==='warden'&&wind){
     const q=1-e.cool/e.span,u=x+41*f,v=y-7;
     g.save();g.setLineDash([6,9]);line(u,v,u+450*Math.cos(e.aim),v+450*Math.sin(e.aim),e.cool<.24?'#ff7747cc':'#ffc5807a',2);g.restore();
     shine(u,v,24+q*12,'#ff5020a1');star(u,v,5+q*7,cream)
   }
   return
 }
 const h=lineOf(e),v=y+42*h,u=x+f*(waiting?56:76),live=inTime(e);
 const color=waiting?gold:live?cold:'#ff8849';
 g.save();
 if(!waiting){
   // The bronze point draws back into the blue spark at the parry beat.
   const length=swing?75:13+Math.max(0,e.cool-.16)*133;
   const tip=u+f*length;
   line(u-f*26,y,tip,v,ink,7);line(u-f*26,y,tip,v,color,4);
   line(u,v,tip,v,cream,2);shine(tip,v,live?35:18,live?'#64faffbd':'#ffa3419b');
   star(tip,v,live?10:5,cream)
 }
 if(!swing){
   for(let i=-1;i<2;i++){
     const mid=y+i*42;
     gem(u,mid,h===i?10:4,h===i?color:'#69536a');
     if(h===i){
       if(h)for(let side of [-1,1]){
         line(u+side*9,mid+h*10,u,mid+h*17,ink,6);
         line(u+side*9,mid+h*10,u,mid+h*17,color,3)
       }
       else line(u-9,mid,u+9,mid,cream,3)
     }
   }
 }
 g.restore()
}
