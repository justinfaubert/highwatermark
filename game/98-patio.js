// Belén's patio. Feet and doors use street coordinates. Details inside the
// picture use the source tiles, so the fish, candles and blooms stay pinned.
function paintPatio(h){
 const dusk=wardDusk(h);
 g.save();g.translate(-leftEdge(),0);g.imageSmoothingEnabled=true;
 g.drawImage(art.patio,0,0,1672,688,0,0,1280,603);
 g.drawImage(art.patio,0,688,1672,253,0,603,1280,117);
 g.save();g.scale(1280/1672,603/688);
 patioBay();
 const evening=g.createLinearGradient(0,0,0,688);
 evening.addColorStop(0,'rgba(10,6,53,'+(.05+.29*dusk)+')');
 evening.addColorStop(.52,'rgba(21,11,66,'+(.04+.16*dusk)+')');
 evening.addColorStop(1,'rgba(16,10,54,'+(.20+.18*dusk)+')');
 g.fillStyle=evening;g.fillRect(0,0,1672,688);
 shine(900,104,118,'#989aff27');
 for(const [x,y] of [[640,236],[824,268],[1026,268],[1172,227],[1363,296],[161,331],[1527,322]]){
   const wave=Math.sin(T*4+x)+.45*Math.cos(T*10.7+y);
   shine(x,y,88+36*dusk+6*wave,'#ff8f263c');
   shine(x,y,37+3*wave,'#ffba4863')
 }
 // The path catches light from the open gate, then from the kitchen.
 shine(168,610,164,'#ff963540');shine(1486,564,208,'#ff9b3629');
 const bench=g.createRadialGradient(1305,594,15,1305,594,176);
 bench.addColorStop(0,'#170b2c5a');bench.addColorStop(1,'#170b2c00');
 g.fillStyle=bench;g.fillRect(1129,418,352,270);
 patioFountain();
 patioRose(h.picked);
 g.restore();
 // Five arches let the tide shine through the cellar.
 for(let i=0;i<5;i++){
   const x=141+i*247;
   for(let k=0;k<9;k++){
     const a=T*3.6+i*7+k*21,f=Math.sin(a);
     g.fillStyle=f>.38?'#ffcb6bab':f<-.36?'#110e4a75':'#aaadff52';
     g.fillRect(Math.round(x+Math.cos(a)*13-6),687+3*k,9+k%3*4,1)
   }
 }
 const b=h.belen;
 if(b.at==='patio'){
   const talk=mode==='talk'&&lines[0]?.[0]==='Belén';
   drawBelen(b.x,584,talk?Math.sign(hero.x-b.x)||b.face:b.face,talk?'talk':b.action,b.walk)
 }
 g.restore()
}

function patioBay(){
 // The same pennant crosses the view from the roofs, the mill and here.
 g.save();g.beginPath();
 for(const [x,y] of [[567,404],[1176,404],[1148,420],[1115,456],[1072,446],[1056,465],[797,465],[740,461],[672,448],[636,446],[590,411]])g.lineTo(x,y);
 g.closePath();g.clip();g.imageSmoothingQuality='medium';
 distantSkiff(859,452,351,.193);
 g.restore();
 for(let i=0;i<74;i++){
   const k=T*(1.3+i%4)+29*i,x=623+(i*109)%474,y=415+(i*71)%38;
   if(Math.sin(k)<.36)continue;
   g.fillStyle=i%4?'#afcaff88':'#ffc26aaa';
   g.fillRect(Math.round(x+4*Math.cos(k)),y,4+i%8,1)
 }
 for(const [x,y] of [[749,44],[798,37],[822,66],[876,41],[912,11],[970,70],[995,112]]){
   const a=Math.sin(T*1.7+x);
   if(a>.66)shine(x,y,4+(a-.66)*22,'#bbcaff88')
 }
}
function patioFountain(){
 // The stream accelerates as it clears the fish's chin.
 for(let i=0;i<11;i++){
   const p=(T*1.5+i*.271)%1,x=418+13*(1-(1-p)**3)+4*Math.sin(28*i);
   const y=418+76*p*p;
   line(x,y,x+.8,y+2+7*p,i%3?'#ddffffc9':'#596df682',1.7)
 }
 for(let i=0;i<14;i++){
   const p=(T*(1.7+i%3*.4)+i*.42)%1;
   const x=430+(i%2?1:-1)*(5+p*(12+i)),y=498-4*p*(1-p)*(4+i);
   g.fillStyle=i%3?'#e1f7ffed':'#82d7ffed';
   g.fillRect(Math.round(x),Math.round(y),2.5,2.5)
 }
}

// A long-stemmed rose rises above the old blooms. The moth settles on a
// lower flower once the cutting is gone.
function patioRose(picked){
 const wind=2.8*Math.sin(T*1.8)+1.3*Math.sin(T*3.2),x=630+wind;
 g.save();
 const cane=(a,b,c,d)=>{
   line(a,b,c,d,'#130f24',5);line(a,b,c,d,'#679327',3);line(a-1,b,c-1,d,'#abc350',1)
 };
 cane(648,483,639,456);
 poly([[645,472],[624,467],[618,456],[638,460]],'#233514');
 poly([[645,472],[624,458],[637,462]],'#96ac27');
 line(643,470,625,459,'#b9ce52',1);
 if(!picked){
   cane(639,456,x,430);
   poly([[638,453],[646,440],[665,435],[658,447]],'#1d3916');
   poly([[638,453],[648,441],[662,437]],'#68992e');
   line(640,451,660,438,'#b9ce52',1);
   shine(x,422,48,'#ffcb6f40');
   // A flower off the same bush, enlarged just enough to pick out.
   g.save();g.translate(x,421);g.rotate(wind*.021);g.scale(1.32,1.32);
   g.beginPath();
   for(const p of [[-16,-2],[-9,-11],[4,-12],[15,-6],[18,4],[9,12],[-8,13],[-17,5]])g.lineTo(...p);
   g.closePath();g.clip();g.drawImage(art.patio,643,460,38,30,-19,-15,38,30);g.restore();
   if(Math.cos(T*2.1)>.94)star(x+13,413,5,'#fffde2')
 }else line(637,457,642,455,'#d6bc6b',2);
 // Two loops out over the water, then a pause with folded wings.
 const p=Math.min(1,(T%12)/9),a=rad*p,f=Math.sin(a*.5)**2;
 const mx=(picked?628:x)+98*Math.sin(a)-72*f;
 const my=(picked?480:402)-Math.sin(a*1.5)**2*61-66*f+f*6*Math.sin(T*8);
 g.translate(mx,my);g.rotate(Math.cos(a)*.28);
 const fold=.54+.42*Math.sin(T*(p<1?24:4));
 g.scale(fold,1);shine(0,-3,26,'#5be8ff55');
 for(const side of [-1,1]){
   g.save();g.scale(side,1);
   poly([[0,1],[6,-9],[16,-12],[15,-4],[11,-1],[13,4],[8,9],[8,13],[5,6],[0,4]],'#151031');
   poly([[1,0],[8,-8],[14,-10],[12,-5],[4,0]],'#65fafa');
   poly([[2,2],[10,0],[10,4],[7,6]],'#2196e6');
   g.fillStyle='#ffe497';g.fillRect(8,2,2,2);g.fillRect(9,-8,3,2);
   g.restore()
 }
 line(0,-5,0,5,'#321733',3);g.restore()
}

function drawBelen(x,y,face,action,walk=T*84){
 const cut=T%6.9,walking=action==='walk';
 const f=walking?Math.floor(abs(walk)/21)%4:action==='work'?cut<4.7?5:6:action==='talk'?7:4;
 const sx=Math.floor(f%4*443.5),sy=f<4?0:435;
 const ox=[230,650,1102,1542,229,644,1105,1530][f],oy=f<4?422:878;
 g.save();g.translate(x,y);
 g.fillStyle='#0f08227f';g.beginPath();g.ellipse(0,0,walking?39:31,5,0,0,rad);g.fill();
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.scale((face||1)*.346,.346*(walking?1:1+.005*Math.sin(T*3.2)));
 g.drawImage(art.belen,sx,sy,443,sy?452:434,sx-ox,sy-oy,443,sy?452:434);
 if(f===5){
   // The shears catch the light just before a petal drops.
   const t=cut%2.35;
   if(t<.26)star(63+t*23,-258-t*25,9*Math.sin(t*12),'#fff7d1');
   if(t>.24&&t<1.83){
     const p=(t-.24)/1.59;
     g.translate(95+21*Math.sin(p*11),-245*(1-p*p));g.rotate(9*p);
     poly([[-8,-3],[2,-6],[9,-1],[3,4],[-3,5]],'#f34280');line(-4,-3,3,-4,'#ffc3b4',3)
   }
 }
 g.restore()
}
