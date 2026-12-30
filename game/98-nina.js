// Second floor, east. The lamp, shelf of shoes and gold stud are the
// same ones in Nina's portrait. Window coordinates are inside the jamb.
function paintNinaWindow(b){
 const empty=b.loss===2; // The room is empty during the ride down.
 const work=b.loss===4,breath=Math.sin(2.12*T)*.72;
 const car=settle01(1-abs(b.y-1152)/250);
 const visitor=settle01(1-dist(hero.x-1244,hero.y-1152)/284);
 // On hearing the car she straightens. Her hand stays on the edge of
 // the opening sash. Once she's back at the bench let her finish a
 // stitch, then steal a look at the car in the longer pause.
 const t=T%10.8,stitch=t%2.7;
 const pull=work&&t<8.1?ninaBeat(stitch,.44,.53,2.38,.89):0;
 const lean=ninaBeat(t,.6,1.4,7.2,1.8);
 const watch=Math.max(car,visitor)*(work?ninaBeat(t,8.12,.8,10.78,.64):1);
 // Eyes first, then shoulder, then the window. Using the car position
 // as the clock also plays the gesture in reverse if it passes her by.
 const glance=settle01(watch/.72);
 const open=empty?0:work?.8:Math.max(.56*lean,settle01((watch-.23)/.77));
 const sash=22-15*open;
 const x=43-7*open+(work?2*pull:0);
 const y=48+breath+(work?9-6*watch:2*lean-3*watch);
 g.save();g.translate(1219,1005);
 g.beginPath();g.rect(0,0,69,90);g.clip();
 g.fillStyle=enamel(0,90,['#5f2637','#ef9247','#ffde7b','#af4731']);g.fillRect(0,0,69,90);
 g.imageSmoothingQuality='medium';
 g.drawImage(art.nina,943,170,309,629,37,0,40,82);
 const wall=g.createLinearGradient(37,0,55,0);
 wall.addColorStop(0,'#a14942');wall.addColorStop(1,'#a1494200');
 g.fillStyle=wall;g.fillRect(36,0,19,83);
 line(36,0,36,82,'#572639',2);
 const light=Math.sin(T*6)+.4*Math.sin(T*15);
 shine(62,62,45+light*4,'#ff772c97');shine(62,62,8+light,'#fff1b5');
 if(!empty)ninaAtWindow(x,y,work,pull,lean,glance);
 // Worn walnut bench and the little pool of lamplight below the glass.
 g.fillStyle='#331527';g.fillRect(0,81,69,9);
 line(0,81,69,81,enamel(79,4,['#f09751','#742d28','#41192a']),4);
 shine(63,79,17,'#ff6b2849');
 if(work){
   const shoe=76-.7*pull;
   // One hand keeps the shoe still as the other draws thread up.
   line(x-14,y+5,18,shoe-1,'#331d32',8);
   line(15,shoe+1,22,shoe-5,'#ac533a',6);
   line(16,shoe+1,23,shoe,'#ffbc8c',2);
   // Curled toe, heel and the pale edge of the sole.
   g.save();g.translate(16,shoe);
   poly([[0,2],[1,-2],[10,-5],[15,-10],[22,-11],[21,3],[18,3],[17,-2],[9,2]],'#331224');
   poly([[1,0],[3,-3],[11,-5],[15,-9],[21,-10],[20,-5],[16,-5],[9,0]],'#d2233f');
   line(2,-2,10,-5,'#ff995e',1.6);line(0,1,10,1,'#f6b364',1);
   line(16,-9,21,-10,'#ff9557',1.4);g.restore();
   const bow=Math.sin(pull*Math.PI);
   const hx=30+12*pull-4*bow,hy=shoe-9-17*pull+2*watch;
   ninaSleeve(x+8,y+2,51+10*pull-2*bow,76-6*pull,hx,hy);
   // Needle emerges, thread loses its bow under load.
   g.beginPath();g.moveTo(29,shoe-9);g.quadraticCurveTo(lerp(29,hx,.5)-3*bow,lerp(shoe-9,hy,.5)+3*bow,hx,hy);
   g.lineWidth=1;g.strokeStyle='#ffd496';g.stroke();
   line(hx,hy,hx+4*pull,hy-5,'#fff1c5',1.2)
 }else if(!empty){
   ninaSleeve(x+8,y+3,x+8-open*5,74+breath-.9*lean,sash+6,55);
 }
 // Folding casement in front of her hand. The handle and fingertips
 // travel with the stile, so the grip survives any reversal of the lift.
 g.drawImage(art.heights,814,670,19,60,0,0,sash,90);
 const glass=g.createLinearGradient(0,0,sash,0);
 glass.addColorStop(0,'#5e282ae2');glass.addColorStop(.74,'#e9904045');glass.addColorStop(1,'#f7b955c5');
 g.fillStyle=glass;g.fillRect(0,0,sash,90);
 for(const j of [26,62]){
   line(0,j,sash,j+5*open,'#5b2430',3);line(0,j+2,sash,j+2+5*open,'#ffb047',1)
 }
 line(sash,0,sash,90,'#341529',6);
 line(sash+3,0,sash+3,90,'#e98a46',1.5);
 line(sash,46,sash,59,'#cf7042',2);
 if(!work&&!empty){
   for(let i=0;i<3;i++)line(sash-1+i*.4,50+2*i,sash+6,51+2*i,'#f9a05f',1.6);
   line(sash,50,sash+4,50,'#ffdf86',1)
 }
 // Shadow along the lintel. Keep the painted balcony rails in front.
 g.fillStyle=enamel(0,20,['#180c29b2','#25071400']);g.fillRect(0,0,69,20);
 g.fillStyle=empty?'#180d34cb':'#32194723';g.fillRect(0,0,69,90);
 g.restore();
 if(!empty){
   shine(1281,1069,31,'#ff932e32');
   if(open>0){
     g.save();g.globalAlpha=.4*open;
     poly([[1223+sash,1152],[1289,1152],[1316,1164],[1203+sash,1164]],enamel(1152,12,['#ffe1aa','#e9945100']));
     g.restore()
   }
 }
}
function ninaBeat(time,inAt,rise,end,fall){
 return settle01((time-inAt)/rise)*settle01((end-time)/fall)
}
function ninaAtWindow(x,y,work,pull,lean,watch){
 // Warm light from behind picks out her shoulders and pinned sleeve.
 g.save();g.translate(x,y);
 g.fillStyle='#211829';g.beginPath();g.moveTo(-14,52);
 g.quadraticCurveTo(-9,34,-17,23);g.quadraticCurveTo(-21,15,-13,6);
 g.quadraticCurveTo(-10,-1,-1,-3);g.quadraticCurveTo(19,-9,20,10);
 g.lineTo(15,54);g.fill();
 poly([[-9,-13],[3,-14],[8,-3],[-13,10],[-11,2]],'#683037');
 poly([[-10,-8],[-5,-6],[-12,6],[-15,9]],'#c66240');
 line(-12,12,8,-2,'#663746',2);
 line(10,14,13,40,'#523045',2);
 line(17,12,16,23,'#9a5045',1.5);
 g.restore();
 const tilt=work?.52-.46*watch-.13*pull:.08+.4*lean*(1-.46*watch)-.11*watch;
 ninaProfile(x-5,y-17+tilt*5,-tilt,ninaBeat(T%4.1,2,.075,2.19,.08));
}
function ninaSleeve(x,y,ex,ey,hx,hy){
 g.save();g.lineCap='round';
 line(x,y,ex,ey,'#21122c',15);
 line(x,y-2,ex,ey-5,'#4c2f47',11);
 line(x-1,y-2,ex,ey-6,'#35213b',6);
 line(x+6,y-2,ex+5,ey-6,'#b95241',1.5);
 line(x+5,y-5,x+6,y-2,'#ffae62',1.7);
 // The rolled sleeve ends above the elbow. Widen the forearm at its
 // base, then taper it into the wrist no matter which way she reaches.
 g.save();g.translate(ex,ey);g.rotate(Math.atan2(hy-ey,hx-ex));
 const d=dist(hx-ex,hy-ey);
 g.fillStyle='#33172c';g.beginPath();g.moveTo(-3,-5);
 g.quadraticCurveTo(d*.34,-7,d,-2);g.lineTo(d,3);
 g.quadraticCurveTo(d*.38,7,-2,5);g.fill();
 poly([[-3,-1],[1,-3],[d*.43,-3],[d,-2],[d,3],[d*.35,5],[0,4]],'#884237');
 poly([[0,3],[d*.38,3],[d,2],[d,3],[d*.36,5]],'#df7549');
 line(d*.5,4,d*.84,2.7,'#ffad61',1);
 g.restore();
 line(hx,hy,hx-2,hy-2,'#cb6342',7);
 line(hx-1,hy-5,hx-4,hy-3,'#ffb363',1.6);g.restore()
}
function ninaProfile(x,y,angle,blink){
 g.save();g.translate(x,y);g.rotate(angle);
 poly([[-11,-5],[-10,0],[-13,5],[-10,6],[-10,9],[-9,12],[-5,13],[1,10],[8,4],[5,-10]],'#793538');
 poly([[-11,-5],[-9,-10],[-5,-5],[-3,0],[-7,5],[-8,11],[-10,9],[-10,6],[-13,5],[-10,0]],'#c9613b');
 line(-10,.5,-13,5,'#ffbc67',1.4);
 line(-10,8,-7,8,'#4c192b',1.3);line(-10,9,-8,9,'#ed7b56',.9);
 line(-10,-2,-6,-2.8,'#311531',1.2);line(-10,0,-6,.4,'#240e21',1.6);
 line(-9,.6,-7,.6,'#ffcd83',1.35*(1-blink)+.01);
 // A loose coil at the temple and the small knot at the nape.
 for(const [u,v,r] of [[-7,-10,6],[-1,-11,7],[6,-10,7],[11,-6,6],[12,1,6],[13,6,5],[9,7,4],[7,-1,6],[1,-5,6],[-5,-7,3]]){
   g.fillStyle='#20132c';g.beginPath();g.arc(u,v,r,0,rad);g.fill();
   g.strokeStyle=u>9?'#f08145':'#86546a';g.lineWidth=1;
   g.beginPath();g.arc(u,v,r,-1.56+Math.sin(u),.14+.8*Math.sin(v));g.stroke();
   g.strokeStyle='#5d3654';
   g.beginPath();g.arc(u,v,r*.65,.23+Math.sin(v),2.1+Math.sin(v));g.stroke()
 }
 line(14,7,17,9,'#ffbb66',1);
 g.beginPath();g.arc(-8,-6,3,5,9.6);g.lineWidth=1.6;g.strokeStyle='#30172e';g.stroke();
 line(-3,-6,-1,1,'#20132c',2);
 line(2,1,4,5,'#d77449',3);
 line(3,5,4,7,'#ffce57',3);line(2,5,4,5,'#fff7c5',1.5);
 g.restore()
}
