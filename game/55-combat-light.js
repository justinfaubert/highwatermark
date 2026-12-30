// The ivory pearl always uses the same eligibility test as the blade.
function paintFlight(b){
 const {x,y,kind}=b;
 const a=Math.atan2(b.vy,b.vx),angle=b.delay>0?Math.PI*.5:a;
 const turned=b.friend,col=turned?cold:({
   crescent:'#cd84ff',roe:'#80ef8c',spine:'#ff3356',shard:'#ffb73f',
   letter:'#ffcc98',harpoon:'#ff7341'
 })[kind]||'#fa4a65';
 const beat=Math.sin(T*19+x*.008),rim=turned?'#e0ffff':'#fff4cb';
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
 if(b.delay>0){
   const end=rooms[place].floor-y;
   g.globalAlpha=clamp(.9-b.delay*.8,.19,.8);
   poly([[0,0],[end,-6],[end,6]],'#ff113625');
   line(0,0,end,0,'#ff113656',2);
   for(let i=0;i<9;i++){
     const u=end*((i+T*2)%9)/9;
     poly([[u,-4],[u+8,0],[u,4],[u+4,0]],col)
   }
   g.globalAlpha=1
 }
 shine(0,0,26+beat*4,col+'ad');
 if(kind!=='spine'&&kind!=='roe'){
   poly([[-54,0],[-5,-5],[5,0],[-5,5]],col+'86');
   line(-31,0,4,0,col,2)
 }
 g.save();
 if(b.counter){
   for(let f of [-1,1]){
     poly([[-32,0],[-11,8*f],[4,5*f],[18,19*f],[5,0]],cold);
     line(-20,0,7,4*f,rim,3)
   }
 }else if(kind==='spine'&&inWood()){
   // Saint Elmo sheds the same red-and-ivory rays that form his mane.
   for(const side of [-1,1]){
     g.save();g.scale(1,side);
     poly([[-30,10+beat*2],[-10,0],[16,0],[1,7],[-8,5]],ink);
     poly([[-25,8+beat*2],[-11,1],[12,0],[1,5],[-10,3]],col);
     line(-15,4,-9,2,'#ffc546',2);g.restore()
   }
   poly([[-13,0],[1,-3],[22,0],[1,3]],rim);
   line(-7,0,6,0,col,2)
 }else if(kind==='spine'){
   // A heavy, unbroken iron ball with a counter-rotating red eye.
   g.save();g.rotate(T*5);
   for(let j=0;j<6;j++){
     g.rotate(rad/6);
     poly([[-5,-7],[1,-17],[6,-6]],col);
     poly([[-4,-6],[1,-15],[5,-5]],ink)
   }
   g.fillStyle=ink;g.beginPath();g.arc(0,0,10,0,rad);g.fill();
   g.restore();
   poly([[-8,0],[0,-5],[8,0],[0,5]],col);
   line(-3,0,4,0,'#ffbe73',2)
 }else if(kind==='crescent'){
   g.rotate(.28*beat);
   for(let side of [-1,1]){
     g.save();g.scale(1,side);
     poly([[-11,-19],[5,-12],[11,0],[-2,0],[-3,-9]],ink);
     poly([[-9,-17],[4,-11],[9,1],[1,1],[-2,-9]],col);
     line(0,-9,4,0,rim,2);
     g.restore()
   }
   star(5,0,4,rim)
 }else if(kind==='roe'){
   for(let j=-1;j<=1;j++){
     let px=-3,py=j*4;
     for(let k=0;k<7;k++){
       const u=-8-k*5,v=j*(5+k)+Math.sin(k*.89+T*13+j)*4;
       line(px,py,u,v,j?col:'#e8ff99',3-k*.32);px=u;py=v
     }
   }
   for(let [r,c] of [[12,ink],[10,col],[7,'#12656a']]){
     g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,rad);g.fill()
   }
   star(3,-1,4,rim)
 }else if(kind==='letter'){
   g.rotate(-angle+.38*beat);
   g.fillStyle=ink;g.fillRect(-14,-10,28,20);
   g.fillStyle=rim;g.fillRect(-12,-8,24,16);
   poly([[-12,-7],[0,5],[12,-7]],'#a64b2e');
   poly([[-12,-8],[0,1],[12,-8]],col);
   g.fillStyle='#ca293b';g.fillRect(-3,-1,6,6)
 }else if(kind==='harpoon'){
   line(-32,0,9,0,ink,8);line(-31,0,7,0,col,4);
   for(let s of [-1,1]){
     poly([[18,0],[-7,12*s],[-4,4*s],[-15,7*s],[-12,0]],ink);
     poly([[14,0],[-4,9*s],[-2,3*s],[-12,5*s],[-9,0]],col)
   }
   line(-21,0,13,0,rim,2)
 }else if(kind==='shard'){
   g.rotate(T*5);gem(0,0,14,col);
   poly([[0,-11],[7,0],[0,9]],rim)
 }else{
   poly([[15,0],[-14,-9],[-9,0],[-14,9]],ink);
   poly([[11,0],[-10,-6],[-6,0],[-10,6]],col);
   line(-5,0,11,0,rim,2)
 }
 g.restore();
 if(!turned&&canTurn(b)){
   g.rotate(-angle);g.translate(0,kind==='crescent'?-22:kind==='shard'?-18:-15);
   g.fillStyle=ink;g.beginPath();g.arc(0,0,6,0,rad);g.fill();
   g.fillStyle='#fffff6';g.beginPath();g.arc(0,0,4,0,rad);g.fill();
   star(0,0,6+Math.round(beat),rim)
 }
 g.restore()
}

// A thin enamel edge, a second pass in its wake and a plait of light
// around a completed thrust. Local coordinates follow the diver's spine.
function paintArc(r,q,sgn,col){
 const tip=-1.15+2.26*(1-Math.pow(1-q,2)),tail=Math.max(-1.25,tip-1.86);
 const xy=(a,l)=>[Math.cos(a)*l,sgn*Math.sin(a)*l];
 const band=(base,w,c,lag)=>{
   const points=[];
   for(let j=0;j<=18;j++){
     const k=j/18,a=tail+(tip-tail)*k-lag,l=base-(1-k)*15;
     points.push(xy(a,l))
   }
   for(let j=18;j>=0;j--){
     const k=j/18;
     points.push(xy(tail+(tip-tail)*k-lag,base-(1-k)*15-w*Math.sin(k*2.85)))
   }
   poly(points,c)
 };
 band(r,16,col+'c8',0);band(r+1,5,'#fffce6',0);
 band(r-23,3,col,.17);band(r+7,2,'#ffebaeb2',.21);
 const [x,y]=xy(tip,r);
 shine(x,y,27,col+'83');star(x,y,7,cream);
 for(let i=0;i<7;i++){
   const [u,v]=xy(tip-.3-i*.23,r-9+(i*17%13)*3+q*7);
   g.fillStyle=i%3?col:cream;g.fillRect(u,v,3,3)
 }
}
function blade(p){
 const q=1-p.attack/p.attackTime;
 if(q<.084||q>.93)return;
 const t=(q-.084)/.846,hot=p.finish;
 const col=worn('saltEdge')?'#e49cff':worn('saber')||p.combo===3?'#ffcf5e':'#56edff';
 g.save();
 if(p.wet){
   g.translate(...swimPoint(p,.22,.035));g.scale(p.face,1);g.rotate(p.angle);g.scale(p.h/222,p.h/222)
 }else {g.translate(p.x,p.y-p.h*.53);g.scale(p.face,1);g.rotate((p.cut||0)*.345)}
 g.globalAlpha=Math.min(1,(1-t)*3.65);
 if(p.combo===3){
   const r=73+(hot?138:106)*Math.min(1,t*3.25);
   const width=hot?18:9;
   if(hot&&p.cut)paintArc(182,t,p.cut,col);
   poly([[26,0],[r-43,-width],[r+9,0],[r-43,width]],col+'ba');
   poly([[25,0],[r-42,-5],[r+8,0],[r-42,5]],'#fffced');
   for(let side of [-1,1]){
     let u=40,v=0;
     for(let j=1;j<=24;j++){
       const x=40+(r-40)*j/24;
       const y=side*(hot?Math.sin(j*.37-t*9)*30*Math.sin(j*Math.PI/24):Math.sin(j*Math.PI/24)*14);
       line(u,v,x,y,hot&&side>0?cold:col,hot?3:2);u=x;v=y
     }
   }
   shine(r,0,hot?50:32,'#ffbe4dbd');star(r,0,hot?23:12,cream)
 }else{
   const second=p.combo===2;
   if(p.links===2)paintArc(119,t*.78,-1,'#ffd87f');
   paintArc(second?151:144,t,second?-1:1,col)
 }
 g.restore()
}

// The pistol keeps a cool silhouette. A charged slug wears a turning
// collar, the familiar fires folded wax wings, a fitted cartridge leaves
// a gold spine. The short streak follows the current-bent velocity.
function paintCarbine(b){
 if(!b.heavy&&!worn('round')){paintRound(b);return}
 g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(Math.atan2(b.vy,b.vx));
 const hot=b.stamped||b.heavy&&!b.small,col=hot?gold:cold;
 shine(0,0,hot?35:23,col+'a8');
 if(b.small){
   for(let side of [-1,1]){
     const wing=side*(10+5*Math.sin(T*24));
     poly([[-6,0],[-21,wing],[2,wing*.66],[9,0]],col);
     line(-7,0,2,wing*.66,cream,2)
   }
   if(b.stamped)gem(0,0,7,'#ef5e64')
 }else{
   const r=hot?94:48;
   poly([[-r,0],[-4,-7],[12,0],[-4,7]],col);
   line(-r*.71,0,10,0,cream,3);
   if(hot){
     for(let i=0;i<2;i++){
       g.beginPath();g.strokeStyle=i?cold:cream;g.lineWidth=3;
       g.ellipse(-11-i*17,0,5,9+Math.sin(T*28+i)*4,0,0,rad);g.stroke()
     }
   }
   if(worn('round')){
     line(-27,0,4,0,'#de8242',5);line(-20,0,6,0,'#ffe29c',2)
   }
   star(3,0,hot?10:6,cream)
 }
 g.restore()
}
