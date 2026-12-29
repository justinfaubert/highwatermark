// Santa Liria seen from the tiled upper ward. One distant plate, separate
// walkable buildings. Footfall always uses the same span as collision.
const roofTiles={
  fish:[22,57,714,313,66], arcade:[790,56,715,315,65],
  sun:[13,414,740,295,422], vine:[768,462,763,218,474],
  stone:[15,762,734,230,771], timber:[772,746,752,231,780]
};
function roofTile(type,x,y,width,h,flip=false){
 const [a,b,w,v,top]=roofTiles[type];
 const height=h||Math.round(v*width/w);
 g.save();
 g.translate(Math.round(x+width*Number(flip)),Math.round(y-(top-b)*height/v));
 if(flip)g.scale(-1,1);
 g.drawImage(art.tileRoofs,a,b,w,v,0,0,Math.round(width),height);
 g.restore()
}
// The upper salt road is a viaduct. Its piers land on the shops below.
// A lower arcade carries the watch stairs and the pair of lift houses.
const wardFronts=[[19,439],[474,407],[900,404],[1322,436]];
function facade(i,x,y,w,h,sy=10,sh=866){
 if(x>leftEdge()+c.width||x+w<leftEdge()||y>scrollYpx+H||y+h<scrollYpx)return;
 const [left,width]=wardFronts[i];
 g.drawImage(art.arcades,left,sy,width,sh,x,y,w,h)
}
function colonnade(x,r,y,foot){
 const w=r-x;
 const h=Math.round(w*.29);
 // The back piers go all the way down to the next roof or street.
 // Resolve each foot independently where the houses are staggered.
 for(const u of [x+10,r-43]){
   const below=roofPlan.platforms.filter(([a,b,f])=>f>y+h+5&&u+17>=a&&u+17<=b);
   const bed=Math.min(...below.map(p=>p[2]),1330);
   const end=foot<bed&&below.some(p=>p[2]===foot)?foot:bed;
   g.save();
   for(let b=y+h-18;b<end;b+=160){
     const length=Math.min(162,end-b+3);
     g.drawImage(art.arcades,1337,150,52,361,u,b,33,length);
     g.fillStyle='#11103868';g.fillRect(u,b,33,length)
   }
   g.restore()
 }
 roofTile('stone',x-3,y,w+6,h)
}
function roofHouses(){
 const rows=roofPlan.platforms;
 for(const [i,base] of [[11,552],[10,958],[9,831],[8,708]]){
   const [x,r,y]=rows[i];colonnade(x,r,y,base)
 }
 colonnade(0,365,552,1100);
 // The cloth merchants' gallery, looking down from the laundry.
 facade(0,2020,433,241,435);
 facade(1,1273,708,287,622);
 facade(1,2390,490,318,840);
 facade(3,2594,490,300,840);
 for(const [i,b] of [[2,2],[3,0],[5,2]]){
   const [x,r,y]=rows[i],height=1330-y;
   const stretch=Math.min(height,Math.round((r-x)*2.13));
   if(height>stretch)facade(b,x,y,r-x,height-stretch+6,55,352);
   facade(b,x,1330-stretch,r-x,stretch,876-866*stretch/((r-x)*2.13),866*stretch/((r-x)*2.13))
 }
 facade(3,1858,1016,258,314,337,539);
 facade(0,2254,874,215,456);
 facade(2,2009,740,263,590)
}
function paintRoofRun(){
 const cam=leftEdge();
 for(let i=0;i<8;i++){
   const x=i*360;if(x<cam-370||x>cam+c.width)continue;
   roofTile('stone',x-3,1330,366,129,i%2===0)
 }
 const spans=roofPlan.platforms;
 // Entire shop on the first roof. For the other houses their cornices
 // are a piece of the wall. Only bracketed balconies project in front.
 roofTile('fish',-16,1100,445,235);
 for(let i=2;i<spans.length;i++){
   const [x,r,y]=spans[i],w=r-x;
   if(x>cam+c.width+20||r<cam-20||y>scrollYpx+H+27||y<scrollYpx-240)continue;
   if([2,3,5,6,16,17].includes(i)){
     const blue=i===3||i===6||i===17;
     g.drawImage(art.tileRoofs,blue?797:32,60,700,62,x-5,y-4,w+10,33)
   }else if(i===7){
     g.drawImage(art.tileRoofs,796,59,708,101,x-8,y-5,w+17,76)
   }else if([4,9,12,15,18,20].includes(i)){
     roofTile('timber',x-4,y,w+8)
   }else if(i===13||i===19){
     colonnade(x,r,y,i===13?1330:1016)
   }else if(i===14)roofTile('vine',x,y,w)
   else roofTile('vine',x-6,y,w+14,70)
 }
}
// A stairhouse is permanent. Only its portcullis moves.
function stairGate(x,y,j){
 const u=clamp((T-j.litAt-.59)/.93,0,1);
 const lift=j.rung?u*u*(3-2*u):0;
 facade(3,x-97,y-274,194,276,238,638);
 g.drawImage(art.arcades,1322,11,436,98,x-97,y-303,194,41);
 if(!lift)return;
 g.save();g.beginPath();g.arc(x,y-101,28,Math.PI,Math.PI*2);g.lineTo(x+28,y-3);g.lineTo(x-28,y-3);g.closePath();g.clip();
 const light=g.createLinearGradient(0,y-93,0,y);
 light.addColorStop(0,'#2e1830');light.addColorStop(.73,'#ed8124');light.addColorStop(1,'#fff2aa');
 g.fillStyle=light;g.fillRect(x-32,y-3-98*lift,64,106);
 for(let i=0;i<6;i++){
   const h=y-3-i*9;if(h<y-98*lift)break;
   g.fillStyle='#6e4750';g.fillRect(x-29+i*4,h,60,6);
   g.fillStyle='#ffdf91';g.fillRect(x-29+i*4,h,60,2)
 }
 g.restore();shine(x,y-35,lift*69,'#ffac3266')
}
function paintRoofs(){
 const cam=leftEdge();
 const j=arc.journey;
 // The six houses are painted into the plate. The furthest answer comes
 // from below the waterline, inside its own patch of broken reflection.
 const dx=Math.round(-cam*(1774-c.width)/(roofPlan.wide-c.width)),dy=Math.round(-scrollYpx*.23);
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(art.tileSea,dx,dy);
 const haze=g.createLinearGradient(0,126,0,719);
 haze.addColorStop(0,'#26285a16');haze.addColorStop(.55,'#28256366');haze.addColorStop(1,'#0a093da9');
 g.fillStyle=haze;g.fillRect(0,0,c.width,H);
 g.translate(dx,dy);
 const age=j.rung?T-j.litAt:-1;
 for(const [i,x] of [1087,1124,1159,1195,1227,1258].entries()){
   const y=i===0||i>3?347:341;
   if(age<.17+i*.15){
     for(const side of [-1,1]){
       g.fillStyle='#211944';g.fillRect(x+side*6-3,y-5,6,11);
       g.fillStyle='#362255';g.fillRect(x+side*6-2,y-4,4,9)
     }
     continue
   }
   shine(x,y,30+Math.sin(T*3+i)*3,'#ff8211ba');
   for(const side of [-1,1]){
     g.fillStyle='#fe9236';g.fillRect(x+side*6-3,y-5,6,11);
     g.fillStyle='#fffbb3';g.fillRect(x+side*6-2,y-4,4,9)
   }
   for(let k=0;k<10;k++){
     g.fillStyle=k%2?'#f79f6c99':'#fc78316a';
     g.fillRect(x+5*Math.sin(T*2+k*6+i)-5,384+5*k,10,2)
   }
 }
 if(age>1.24){
   const x=1297,y=412;
   shine(x,y,45+Math.sin(T*3)*4,'#077fd990');
   for(let k=0;k<24;k++){
     const u=x+Math.round(Math.sin(T*2.4+k*.83)*6),w=3+Math.round(7*Math.cos(k*4+T));
     g.fillStyle=k%2?'#8ffaffaa':'#63bcffcd';
     g.fillRect(u-w,y-15+2*k,w*2,1)
   }
 }
 distantSkiff(1353,425,107,.148);
 for(let k=0;k<52;k++){
   const x=660+k*91%1102,y=382+(k*47)%78;
   if(Math.sin(k*5+T*2)>.25){g.fillStyle=k%3?'#c3b7ff87':'#ffdf8fbd';g.fillRect(x,y,2+k%5,1)}
 }
 g.restore();
 g.save();g.translate(-cam,-scrollYpx);
 g.imageSmoothingEnabled=true;roofHouses();g.restore();
 // The upper windows must stay legible during the bell lesson. Below
 // the ridge, cooler shadow separates playable edges from the houses.
 const veil=g.createLinearGradient(0,0,0,720),low=clamp(scrollYpx/505,0,1);
 veil.addColorStop(0,'rgba(23,22,75,'+(.09+.12*low)+')');
 veil.addColorStop(.54,'rgba(16,14,61,'+(.13+.11*low)+')');
 veil.addColorStop(1,'#13103993');
 g.fillStyle=veil;g.fillRect(0,0,c.width,H);
 g.save();g.translate(-cam,-scrollYpx);
 g.imageSmoothingEnabled=true;paintRoofRun();g.restore()
}
