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
// Cabinetmakers, cloth merchants, lamp galleries, the clock keeper.
// The darker masonry sits just behind the planes the player can stand on.
const towerFronts=[[90,322],[523,301],[930,335],[1377,294]];
const upperWard=[
 [0,393,279,1100,1],[424,518,221,958,0],[496,958,264,1330,3],
 [736,1180,211,1330,3],[805,420,179,1180,1],[910,831,237,1330,3],
 [1152,278,302,1072,2],[1285,708,257,1330,1],
 [1518,1166,176,1330,1],[1666,566,238,1330,0],
 [1854,1016,260,1330,1],[2012,433,251,1330,3],
 [2258,874,203,1330,0],[2508,490,327,1330,2],[2680,719,211,1330,0]
];
function roofHouses(){
 const cam=leftEdge();
 g.save();
 for(const [x,y,w,base,kind] of upperWard){
   if(x+w<cam-30||x>cam+c.width+32||y>scrollYpx+720||base<scrollYpx)continue;
   const [sx,sw]=towerFronts[kind],sy=kind===2?182:9;
   const height=base-y,sh=Math.min(876-sy,Math.round(height*sw/w));
   g.drawImage(art.towers,sx,sy,sw,sh,x,y+4,w,height);
 }
 g.restore()
}
function paintRoofRun(){
 const cam=leftEdge();
 // Long lower walk over the canal.
 for(let i=0;i<8;i++){
   const x=i*360;if(x<cam-365||x>cam+c.width)continue;
   roofTile('stone',x-3,1330,366,129,i%2===0)
 }
 const types=['','fish','vine','arcade','timber','sun','vine','arcade','vine','timber','vine','arcade','timber','stone','vine','timber','arcade','fish','timber','stone','timber'];
 const spans=roofPlan.platforms;
 for(let i=1;i<spans.length;i++){
   const [x,r,y]=spans[i],w=r-x;
   if(x>cam+c.width+20||r<cam-20||y>scrollYpx+H+27||y<scrollYpx-280)continue;
   const type=types[i],v=roofTiles[type];
   const h=Math.round(w*v[3]/v[2]);
   if(i===1)roofTile('arcade',x+18,y+h-23,w-36,76);
   roofTile(type,x-4,y,w+8,h,i%3===0&&type!=='arcade')
 }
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
     g.fillStyle='#1c1c53';g.fillRect(x-10,y-5,20,12);continue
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
   const x=1297,y=409;
   shine(x,y,43+Math.sin(T*4)*3,'#24bbffbf');
   for(let k=-9;k<=9;k++){
     const u=x+Math.round(Math.sin(T*3+k*.6)*1.2);
     g.fillStyle='#081435';g.fillRect(u-10,y+k,21,1);
     if(!k||abs(k)>7)continue;
     g.fillStyle=k<0?'#68edff':'#cdffff';
     g.fillRect(u-8,y+k,7,1);g.fillRect(u+1,y+k,7,1)
   }
 }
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
 veil.addColorStop(0,'rgba(23,22,75,'+(.06+.33*low)+')');
 veil.addColorStop(.54,'rgba(16,14,61,'+(.13+.47*low)+')');
 veil.addColorStop(1,'#13103993');
 g.fillStyle=veil;g.fillRect(0,0,c.width,H);
 g.save();g.translate(-cam,-scrollYpx);
 g.imageSmoothingEnabled=true;paintRoofRun();g.restore()
}
