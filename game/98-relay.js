// The switchboard lives in the original engraving's 1670 x 941 coordinates.
// Each instrument has its own jewel, insulated handle and moving needle.
function relayMeter(x,on,light,colour){
 const flicker=Math.sin(T*14+x)+.4*Math.sin(T*19);
 const disk=(r,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,rad);g.fill()};
 g.save();g.translate(x,438);
 const ivory=g.createLinearGradient(0,-47,0,53);
 ivory.addColorStop(0,on?'#a27245':'#473754');
 ivory.addColorStop(.25,on?'#ffecab':'#8a7780');
 ivory.addColorStop(.8,on?'#e9ab60':'#655873');
 ivory.addColorStop(1,'#422445');
 disk(51,'#180e22');disk(49,ivory);
 // Dappled mica behind the glass, the old brass steady pins and
 // the small enamel A printed below the scale.
 for(let i=0;i<88;i++){
   const u=(i*41)%91-45,v=(i*i*11)%89-44;
   if(u*u+v*v>2160)continue;
   g.fillStyle=i%2?'#59363124':'#fff4b53a';g.fillRect(u,v,3,2)
 }
 for(const d of [-1,1]){
   line(0,-15,d*5,-4,'#4d2226',1.8);
   line(3*d,-8,0,-8,'#4d2226',1.4);
   line(d*32,12,d*32,18,'#704321',6);line(d*32,12,d*32,15,'#f7c35e',4);
   line(d*20,25,d*15,25,'#752c2c75',1.5)
 }
 line(-22,20,21,20,'#67242188',1.4);
 // Arced enamel scale and a dark stop just above the pivot.
 g.translate(0,31);
 for(let k=0;k<=24;k++){
   const a=(k-12)*.041,dx=Math.sin(a),dy=-Math.cos(a),r=k%4?66:61;
   line(dx*r,dy*r,dx*71,dy*71,k>20?'#94212a':'#271426',k%4?1.3:2.3)
 }
 g.save();g.rotate(on?.244+flicker*.012:-.485);
 poly([[-5,0],[.5,-67],[5,0],[0,12]],'#73453499');
 poly([[-3,0],[-.8,-68],[2,0],[0,8]],'#1a0f20');
 line(-1,-24,-1,-57,'#9f2d32',1.2);g.restore();
 disk(12,'#120f24');disk(7,'#95512c');disk(5,'#fbb750');disk(3,'#542831');
 g.translate(0,-31);
 g.fillStyle='#fff8db44';g.beginPath();g.arc(0,0,46,3.75,5.43);g.fill();
 // A tiny cage rises on the left instrument. A festoon of three lamps
 // takes the load on the right. The symbols stay readable in a blackout.
 g.translate(0,-103);disk(23,'#130d25');disk(21,on?'#e9ac55':'#926047');disk(19,'#13243b');
 const ink=on?colour:'#e2cfa8';
 if(light){
   line(-14,-7,0,-2,ink,1.6);line(0,-2,14,-7,ink,1.6);
   for(let i=-1;i<=1;i++){
     const y=i?1:5;
     line(i*10,y-6,i*10,y,ink,2);
     g.fillStyle=ink;g.beginPath();g.ellipse(i*10,y,3,5,0,0,rad);g.fill()
   }
 }else{
   for(const d of [-1,1]){
     line(0,-12,d*6,-7,ink,2);
     line(d*9,-5,d*9,11,ink,2);line(d*9,-5,0,-5,ink,2);
     line(d*9,11,0,11,ink,2);line(d*4,-5,d*4,11,ink,1.6)
   }
 }
 if(on)shine(0,0,61+3*flicker,colour+'62');
 g.restore()
}
function relayKnife(x,on,colour){
 g.save();g.translate(x,573);
 // A recessed slot, two brass contacts and the ceramic pull. The brass
 // tongues point towards the contact where the handle has seated.
 g.fillStyle='#100d1c';g.fillRect(-14,-57,28,117);
 poly([[-14,59],[14,59],[10,68],[4,71],[-6,71],[-13,65]],'#100d1c');
 for(const d of [-1,1]){
   line(d*14,-52,d*14,51,'#362336',2);
   line(-12,d*48,12,d*48,'#66321f',7);line(-10,d*48-2,10,d*48-2,'#e9a140',2)
 }
 if(on){
   shine(0,-52,64,colour+'5a');g.rotate(Math.PI)
 }
 for(const [dx,w,c] of [[0,13,'#421a24'],[0,9,'#c26922'],[-2,4,'#ffdf6a'],[2,2,'#eea030']])line(dx,-48,dx,18,c,w);
 const glaze=g.createLinearGradient(-11,0,12,0);
 glaze.addColorStop(0,'#390617');glaze.addColorStop(.3,'#c81834');
 glaze.addColorStop(.47,'#a70c28');glaze.addColorStop(.86,'#4b0831');glaze.addColorStop(1,'#c32c33');
 poly([[-7,9],[-12,52],[-9,62],[0,69],[9,62],[12,52],[7,9]],'#310e26');
 poly([[-5,9],[-10,53],[-7,60],[0,65],[7,60],[10,53],[5,9]],glaze);
 line(-3,17,-5,55,'#ff3340',3);line(-3,33,-5,51,'#ffbb99',1.4);
 line(-4,59,2,61,'#ed3d27',2);line(-1,16,0,26,'#ff7d51',1);
 for(let i=0;i<4;i++)line(-6,14+i*3,6,14+i*3,'#4a0a2196',1.4);
 line(-9,11,9,11,'#ffa51d',4);line(-7,10,7,10,'#fff3a9',1.5);
 line(-13,0,13,0,'#5d2e19',14);line(-11,-3,11,-3,'#ffcb47',4);
 line(-6,-5,1,-5,'#fffac7',2);
 g.restore()
}
function relayShift(p){
 const lift=p==='lift'||p==='both',lights=p==='lights'||p==='both';
 for(const [x,on,fest,c] of [[1311,lift,false,'#56edff'],[1459,lights,true,'#ff9e47']]){
   relayMeter(x,on,fest,c);relayKnife(x,on,c);
   if(!on)continue;
   g.save();g.translate(x,829);g.scale(.61,1.24);
   shine(0,0,74,c+'45');g.restore();
   for(let i=0;i<9;i++){
     g.fillStyle=i%3?c+'44':c+'72';
     g.fillRect(x+(i*31)%27-17,786+i*8,9+i%3*6,2)
   }
 }
 // A moment of blue corona at the ceramic insulators under double load.
 if(p!=='both')return;
 const phase=(T+.7)%4.76;
 if(phase>.23)return;
 const side=Math.floor((T+.7)/4.76)%2?1:-1;
 g.save();g.translate(1381,0);g.scale(side,1);
 for(let i=0;i<8;i++){
   const wave=k=>Math.sin(k*37+T*102)*4.8;
   line(103+i*7,255+i*4+wave(i),110+i*7,259+i*4+wave(i+1),'#c8eaff',1.8)
 }
 shine(130,274,93,'#4181ff71');g.restore()
}
function relayBreeze(){
 // A ledger leaf lifts until it catches on the fold, then falls back.
 const air=Math.pow(Math.max(0,Math.sin(T*1.8)+.17*Math.sin(T*5)),5);
 const v=Math.min(1,air),x=1068-v*14,y=639-22*v;
 poly([[1042,642],[x,y],[x-2,661-v*21],[1037,661]],'#ffe9a4');
 for(let i=0;i<4;i++)line(1043-i,645+i*4,x-5,y+4+i*4,'#9d4f29a3',1);
 line(1042,642,x,y,'#fffaca',1.6);
 // A pinned wiring sketch above the desk, the lower edge free to curl.
 const sway=2.2*Math.sin(T*4)+v*6;
 g.save();g.translate(1014,545);g.rotate(.045+.003*sway);
 poly([[-30,3],[35,3],[36+sway,53],[1,57],[-29,55]],'#261028b9');
 poly([[-32,0],[32,0],[31+sway,51],[-32,53]],'#edbf7b');
 poly([[-32,51],[31+sway,47],[31+sway,51],[-32,53]],'#ffdf9c');
 for(const d of [-1,1]){
   line(0,10,16*d,10,'#682c2c',2);line(16*d,10,16*d,35,'#682c2c',1.5);
   line(9*d,29,22*d,29,'#672531',2);
   g.fillStyle=d>0?'#aa312f':'#07707b';g.fillRect(d*16-4,32,8,9)
 }
 for(let i=0;i<9;i++){
   const u=i*13%33-2;
   line(u,44,u+i%4,44,'#81351faf',1.1);
   line(-26-i%3,13+i*3,-21+i%2,13+i*3,'#762e2190',1.2)
 }
 line(5,6,22,6,'#95572d88',1);line(4,49,27,48,'#73382599',1);
 line(-30,1,-31,47,'#ffdd949e',1.6);
 line(0,-2,0,4,'#781628',5);line(-1,-1,-1,1,'#ffab60',2);
 g.restore();
 for(let i=0;i<18;i++){
   const f=(i*.759+T*.095)%1;
   if(f<.18||f>.88)continue;
   g.fillStyle=i%2?'#ffe9a2b5':'#ffe5b66b';
   g.fillRect(968+i*37%157+9*Math.sin(T*1.5+i),482+176*f,1.7,1.7)
 }
}
function relayBay(lights){
 // The ferry slips behind the domes nearest the rail.
 g.save();g.beginPath();g.rect(770,553,151,52);g.clip();
 distantSkiff(852,589,133,.109);g.restore();
 for(let i=0;i<39;i++){
   const wave=T*(1+i%3)+i*18;
   if(Math.sin(wave)<.35)continue;
   g.fillStyle=i%3?'#fbeea8a1':'#a6e2ff78';
   g.fillRect(771+i*139%143+3*Math.sin(wave),560+i*17%50,3+i%6,1.2)
 }
 for(const [x,y] of [[628,344],[679,330],[611,398],[758,371],[823,343]]){
   const glint=Math.sin(T*1.9+x);
   if(glint<.58)continue;
   g.fillStyle=glint>.9?'#f7f7fb':'#bbc9ef';
   g.fillRect(x,y,1.5,1.5);shine(x,y,4,'#b5d3ff4f')
 }
 // The living circuit can be traced from the waterfront up the hill.
 if(!lights)return;
 for(const [x,y,w,dy,n] of [[576,568,91,18,11],[653,599,99,-23,14],[754,569,82,-17,16]]){
   for(let i=0;i<n;i++){
     const u=i/n,px=x+w*u,py=y+dy*u+Math.sin(u*rad)*3;
     const col=['#70f4ee','#ff4c91','#ffd64c'][i%3];
     g.fillStyle=col;g.fillRect(px,py,2.8,3);
     shine(px,py,6+1.7*Math.sin(i+T*2),col+'66')
   }
 }
}

// Footfall anchors, in atlas coordinates. A step travels the same distance
// as the contact boot. The hands rise on the first four beats of the dance.
const amparoBoots=[191,546,901,1275,190,546,901,1270,187,549,906,1258];
const amparoSteps=[176,535,874,1231,191,539,899,1260,182,541,904,1262];
function drawAmparo(x,y,face,act,walk=0,kneelAge=1){
 let frame=8,life=false;
 const phase=T%5.6,clip=Math.floor((T%3.68)/.46);
 if(act==='walk')frame=Math.floor(abs(walk)/17)%8;
 else if(act==='talk')frame=clock%4.3<2.8?9:8;
 else if(act==='work')frame=phase<2.1||phase>4.75?10:11;
 else if(act==='kneel'){
   life=true;frame=kneelAge<.18?0:kneelAge<.45?1:Math.sin(T*4)>.4?3:2
 }else if(act==='dance'){
   life=true;frame=4+clip%8
 }
 const u=362*(frame%4),v=362*Math.floor(frame/4);
 const heel=(life?amparoSteps:amparoBoots)[frame],floor=life?[355,716,1080][frame>>2]:[359,721,1085][frame>>2];
 castShade(x,y,act==='kneel'?47:32);
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(face*.412,.412);
 g.imageSmoothingEnabled=true;
 g.drawImage(life?art.amparoLife:art.amparo,u,v,362,362,u-heel,v-floor,362,362);
 if(act==='work'&&phase>1.26&&phase<1.67){
   const glint=Math.sin((phase-1.26)*7.66);
   star(42,-239,9*glint,'#ffea96');shine(42,-239,15*glint,'#ffd469a5')
 }
 if(act==='kneel'&&frame===3&&Math.sin(T*4)>.96)shine(92,-30,23,'#c4efffc9');
 g.restore()
}
function paintRelay(h){
 const {power,amparo:a}=h.high,off=power==='off',dusk=wardDusk(h);
 g.save();g.translate(-leftEdge(),0);g.imageSmoothingEnabled=true;
 // Match both the chrome strip under the boots and the door bottom.
 g.save();g.scale(1280/1670,584/774);
 g.drawImage(art.relay,0,0,1670,774,0,0,1670,774);
 g.drawImage(art.relay,0,774,1670,167,0,774,1670,136*774/584);
 const edge=g.createRadialGradient(688,420,94,688,420,810);
 edge.addColorStop(0,'#04082a02');edge.addColorStop(.7,'rgba(5,8,43,'+(.22+dusk*.13)+')');
 edge.addColorStop(1,off?'#050b359e':'#0a0e443e');
 g.fillStyle=edge;g.fillRect(0,0,1670,960);
 relayBay(power==='lights'||power==='both');
 relayShift(power);
 const tremor=Math.sin(T*9.3)*3+Math.sin(T*6)*4;
 shine(1039,494,138+tremor,'#ff9d352c');shine(1039,490,52+tremor,'#ffbe415d');
 relayBreeze();
 g.restore();
 signalCage(263,h.six,true);
 if(a.at==='relay'){
   const speaking=mode==='talk'&&lines[0]?.[0]==='Amparo';
   drawAmparo(a.x,584,speaking?Math.sign(hero.x-a.x)||a.face:a.face,speaking?'talk':a.act,a.walk,a.kneelAge)
 }
 g.restore()
}
