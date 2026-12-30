// Calle del Aire. The cage runs between the balconies. Build it here in
// world units so the ropes keep their pitch from the street to the attic.
function paintHighCar(y,live,loaded,moving){
 const ink='#0c0920',iron='#21334a',bronze='#8d4425',brass='#da8432',glint='#ffe596';
 const patina=g.createLinearGradient(0,-223,0,-210);
 patina.addColorStop(0,'#508984');patina.addColorStop(.34,'#136261');
 patina.addColorStop(.72,'#14404a');patina.addColorStop(1,'#0d2337');
 const drift=moving?Math.sin(T*3.2):0;
 const bar=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const pin=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,rad);g.fillStyle=c;g.fill()};
 function scroll(x,y,a,b,c,d,u,v){
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(a,b,c,d,u,v);
   for(const [col,size] of [[ink,5],[bronze,2.6],[brass,1]]){
     g.strokeStyle=col;g.lineWidth=size;g.stroke()
   }
 }
 function rivet(x,y){
   pin(x,y,2.6,ink);pin(x,y,1.9,brass);bar(x-1,y-1,1.6,1.3,glint)
 }
 function boss(x,y,w,h){
   bar(x-w/2-1,y-1,w+2,h+2,ink);
   bar(x-w/2,y,w,h,'#693026');bar(x-w/2,y,w,1.4,glint);
   bar(x-w*.38,y+1,w*.57,h-2,brass);bar(x-w*.31,y+1,w*.16,h-2,glint)
 }
 function roller(){
   // One revolution for each length of rope run over the wheel.
   bar(50,-247,6,19,ink);bar(51,-247,2,19,brass);
   pin(68,-237,17,ink);pin(68,-237,14.5,bronze);pin(68,-237,12.7,brass);pin(68,-237,11,iron);
   g.save();g.translate(68,-237);g.rotate(y/13.8);
   for(let i=0;i<6;i++){
     g.rotate(rad/6);bar(-2,-12,4,12,ink);bar(-1,-11,2,10,brass);bar(-1,-11,1,4,glint)
   }
   g.restore();pin(68,-237,6,ink);pin(68,-237,4.2,brass);
   poly([[58,-218],[63,-239],[73,-239],[79,-218]],ink);
   poly([[63,-221],[66,-238],[70,-238],[74,-221]],bronze);
   line(66,-237,63,-220,brass,1.5);rivet(68,-237)
 }
 function cornice(){
   // A pierced bronze crown. Leave the sky between its ribs.
   scroll(2,-241,24,-244,32,-220,55,-221);
   scroll(6,-232,27,-229,18,-215,14,-225);
   scroll(51,-220,49,-238,35,-228,42,-226);
   pin(14,-225,2,brass);pin(42,-226,1.7,glint);
   poly([[0,-217],[48,-222],[84,-226],[108,-222],[113,-209],[0,-209]],ink);
   poly([[0,-216],[46,-220],[82,-224],[105,-221],[110,-212],[0,-212]],patina);
   line(0,-216,85,-224,'#5faba2',1.3);
   for(let i=0;i<53;i++){
     const x=13+i*79%88;
     bar(x,-214-(i*x)%Math.max(2,Math.floor(x*.073)),1+i%3,1.2,i%3?'#1023318c':'#d7be7569')
   }
   for(let i=0;i<7;i++){
     const x=10+14*i;
     line(x,-215-x*.077,x+2,-212,ink,3);line(x,-215-x*.077,x+2,-212,brass,1)
   }
   bar(0,-210,111,9,ink);bar(0,-209,110,3,bronze);
   bar(0,-209,110,1.5,glint);bar(0,-204,109,1,brass);
   // The corner brackets keep a standing passenger clear of the lamp.
   scroll(100,-155,99,-193,55,-199,37,-203);
   scroll(98,-197,67,-196,91,-174,90,-186);
   scroll(97,-171,105,-191,90,-177,96,-176);
   pin(90,-186,2,glint);
   for(const [x,v] of [[29,-207],[54,-207],[84,-207],[101,-207]])rivet(x,v)
 }
 function side(){
   // Ribbed iron posts are on the far side. The front and flanks stay open.
   bar(96,-201,10,203,ink);bar(98,-201,6,200,'#0a5357');
   bar(98,-201,1.5,194,'#85afa1');bar(102,-201,1,200,'#133246');
   bar(105,-201,1,193,bronze);
   for(let j=0;j<32;j++){
     const t=16+(j*53)%178;
     bar(99+j%3,-t,2.2,1+j%4,j%3?'#09173380':'#e7c4749f')
   }
   for(const k of [-196,-188,-159,-66,-54,-26,-9])boss(101,k,k===-196||k===-9?19:13,5);
   // Narrow rail against the open water.
   bar(0,-60,99,6,ink);bar(0,-59,98,3,bronze);bar(1,-59,98,1.4,glint);
   bar(0,-7,100,4,ink);bar(0,-6,100,1,brass);
   for(let i=0;i<2;i++){
     g.save();g.translate(48*i,0);
     bar(-1,-54,3.5,47,ink);bar(0,-53,1,12,brass);
     scroll(22,-6,24,-24,1,-30,9,-45);
     scroll(9,-45,18,-60,30,-32,18,-38);
     scroll(24,-6,22,-25,47,-29,38,-45);
     scroll(38,-45,29,-59,17,-34,30,-38);
     pin(24,-25,2.5,brass);g.restore()
   }
 }
 function apron(){
   bar(-113,0,226,19,ink);bar(-112,1,224,16,bronze);
   bar(-110,3,220,12,ink);bar(-109,5,218,8,'#114654');
   for(let i=-5;i<=5;i++){
     const x=19*i;
     line(x-9,8,x+9,8,'#4b796b',2);
     poly([[x-7,9],[x,5],[x+7,9],[x,13]],ink);
     if(i%2)rivet(x,9)
   }
   bar(-113,0,226,2,glint);bar(-110,16,220,1,brass);
   for(let i=0;i<64;i++){
     const x=-109+i*79%214;
     bar(x,1+(i*7)%14,i%4+1,1.4,i%3?'#742d216e':'#f4bc5b70')
   }
   bar(-103,18,206,3,ink);
   for(const s of [-1,1]){
     g.save();g.scale(s,1);
     boss(103,6,13,8);rivet(104,10);
     poly([[10,17],[34,17],[27,23],[11,24]],ink);line(12,22,29,19,bronze,1);
     g.restore()
   }
   pin(0,11,12,ink);pin(0,11,10,bronze);pin(0,11,8,'#073446');
   for(let i=0;i<7;i++){
     const a=(i-3)*.41;
     line(0,16,Math.sin(a)*7,12-8*Math.cos(a),i%2?brass:glint,1.6)
   }
   rivet(0,17)
 }
 function lamp(){
   pin(0,-237,8,ink);pin(0,-237,6,bronze);pin(0,-237,4,'#ffd35f');
   pin(0,-237,2.5,'#12767b');bar(-1,-231,2,18,brass);
   boss(0,-213,21,10);g.save();g.translate(0,-202);g.rotate(drift*.057);
   line(0,0,0,9,ink,5);line(-1,0,-1,9,brass,1.5);
   poly([[-14,9],[0,2],[14,9],[8,26],[0,32],[-8,26]],ink);
   poly([[-10,11],[10,11],[6,24],[0,27],[-6,24]],live?'#ffb440':'#285165');
   poly([[-5,11],[4,11],[2,25],[-3,25]],live?'#fff8be':'#51737b');
   line(-5,10,-3,26,bronze,1.7);line(4,10,2,26,bronze,1.7);
   line(-12,9,12,9,brass,2);rivet(0,30);
   if(live){shine(0,18,67,'#ffaf3439');shine(0,17,21+1.5*Math.sin(T*5),'#ffbf42b9')}
   g.restore()
 }
 g.save();g.translate(807,Math.round(y));
 for(const sign of [-1,1]){
   g.save();g.scale(sign,1);
   bar(78,-y,8,y-237,ink);bar(79,-y,4,y-237,'#654952');
   bar(83,-y,1,y-237,'#b58450');
   for(let k=-241;k> -y;k-=8){
     if(k+y<scrollYpx-6||k+y>scrollYpx+725)continue;
     line(79,k,83,k-4,'#282036',2.2);bar(80,k+1,1.8,1.3,'#cb8a51')
   }
   roller();side();cornice();g.restore()
 }
 lamp();apron();
 if(loaded)highCarBier(drift);
 g.restore()
}

// Viewed down its length. Only a little of the pine and the two handles
// show at the foot. The spray moves less than the loose edge of linen.
function highCarBier(drift){
 const ink='#201125';
 g.save();g.translate(51,0);
 const linen=g.createLinearGradient(-30,-32,29,-37);
 for(const [t,color] of [[0,'#b6a195'],[.19,'#e2cba6'],[.28,'#bba199'],[.38,'#fff2c5'],
     [.56,'#e5d3b7'],[.69,'#baaa9f'],[.81,'#ebdec5'],[.9,'#fff4d1'],[1,'#c2a99b']]){
   linen.addColorStop(t,color)
 }
 g.fillStyle='#090824a3';g.beginPath();g.ellipse(0,-2,49,4,0,0,rad);g.fill();
 poly([[-41,-42],[-31,-71],[32,-71],[40,-43],[35,-5],[29,-1],[-31,-1],[-37,-6]],ink);
 poly([[-37,-39],[37,-39],[33,-6],[26,-3],[-29,-3],[-34,-6]],'#985128');
 poly([[-34,-35],[34,-35],[30,-8],[-32,-8]],'#c87b42');
 for(let i=0;i<7;i++){
   const y=-11-i*4;
   line(-32,y,-21+i%3,y,i%2?'#8c4934':'#eaa159',1.6);
   line(19,y,31,y,i%2?'#db9158':'#924927',1)
 }
 line(-37,-38,37,-38,ink,4);line(-36,-35,36,-35,'#ffbf66',1.6);
 for(const x of [-29,29]){
   line(x-5,-22,x+5,-22,ink,6);line(x-4,-23,x+4,-23,'#f3b359',2);
   line(x-4,-20,x+4,-20,'#5d3644',1.5)
 }
 const k=1.5*drift;
 // The mitred shoulder slopes away behind the lid. A thin stripe of
 // honey-coloured wood remains visible on either side of the cloth.
 poly([[-37,-41],[-43,-63],[-35,-77],[29,-77],[43,-62],[37,-41]],ink);
 poly([[-35,-40],[-40,-62],[-33,-75],[28,-75],[40,-62],[35,-40]],'#ab6237');
 poly([[-30,-69],[27,-69],[37,-62],[31,-45],[-31,-45],[-38,-62]],'#cc905a');
 for(const d of [-1,1]){
   line(32*d,-74,40*d,-62,'#ebaf62',2);
   line(40*d,-62,35*d,-42,'#f3b873',2.4);
   line(37*d,-61,33*d,-45,'#91533c',1);
   line(26*d,-71,34*d,-62,'#9d5741',1);
   line(28*d,-41,36*d,-41,'#ffcf7b',2.2);
   line(32*d,-31,29*d,-28,'#eaad65',1.4)
 }
 poly([[-28,-75],[28,-74],[32,-57],[27,-39],[24+k,-6],[9,-3],[-11,-7],[-21+k,-3],[-25,-39],[-29,-43]],'#67506a');
 poly([[-28,-75],[26,-76],[30,-57],[24,-40],[21+k,-8],[5,-5],[-12,-10],[-20+k,-6],[-23,-43],[-27,-43]],linen);
 poly([[-27,-73],[-18,-75],[25,-74],[29,-60],[23,-46],[9,-43],[-23,-45]],'#f9e7c2');
 poly([[-24,-66],[-13,-52],[-7,-47],[-21,-43]],'#b4a0a388');
 poly([[17,-70],[24,-47],[19,-39],[22,-48]],'#b5a0a073');
 poly([[-17,-51],[-10,-37],[-10+k,-9],[-18+k,-7]],'#aaa0ac88');
 poly([[-12,-47],[-6,-44],[-5+k,-9],[-10+k,-12]],'#fff7d696');
 poly([[9,-41],[16,-49],[15+k,-8],[11,-7]],'#fcf3d990');
 poly([[18,-44],[18+k,-9],[20+k,-8]],'#b4a2ae');
 for(let i=0;i<80;i++){
   const x=(i*23%39)-20,y=-14-i*11%43;
   g.fillStyle=i%2?'#705b502d':'#ffffe559';g.fillRect(x,y,1+i%3,1.2)
 }
 for(let i=0;i<3;i++){
   const color=['#997340','#f6df9c','#885444'][i];
   line(-19+k,-13+i,-11+k,-16+i,color,1);
   line(-11+k,-16+i,8+k,-11+i,color,1);line(8+k,-11+i,21+k,-14+i,color,1)
 }
 for(let i=-18;i<=20;i+=3){
   const v=-8+Math.sin(i*.18)*1.8;
   line(i+k,v-1,i+k*1.4,v+3,'#e5d1b4',1.2)
 }
 // White orange blossom, gathered in a little fan.
 g.translate(.56*drift,0);
 for(const [x,y] of [[-19,-75],[-12,-83],[-4,-79],[4,-74],[14,-78],[23,-70]]){
   line(-4,-56,x,y,'#365541',2);
   poly([[x,y],[x-9,y-3],[x-4,y+2],[x,y+5]],'#427657');
   line(x-8,y-2,x,y+2,'#8aaa54',1.3)
 }
 for(const [x,y] of [[-18,-75],[-10,-86],[-5,-73],[0,-80],[10,-77],[19,-71],[11,-68],[-14,-67]]){
   for(let i=0;i<5;i++){
     const a=i*rad/5;
     g.fillStyle=i<2?'#e4cfb5':'#fffee3';
     g.fillRect(x+Math.sin(a)*2.8-1.5,y+Math.cos(a)*2.7-1.5,3.4,3.4)
   }
   g.fillStyle='#dc8539';g.fillRect(x-1.3,y-1.3,2.6,2.6)
 }
 line(-7,-58,0,-55,'#c69037',2.4);
 g.restore()
}
