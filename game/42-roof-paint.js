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
 g.drawImage(openingLight.get('tileRoofs'),a,b,w,v,0,0,Math.round(width),height);
 g.restore()
}
// The upper salt road is a viaduct. Its piers land on the shops below.
// A lower arcade carries the watch stairs and the pair of lift houses.
const wardFronts=[[19,439],[474,407],[900,404],[1322,436]];
// Lay a whole storey at a time. A short house loses the attic, a tall
// one repeats the gallery above the entrance. Never stretch a window.
function facade(i,x,y,w,h){
 if(x>leftEdge()+frameWidth()||x+w<leftEdge()||y>scrollYpx+H||y+h<scrollYpx)return;
 const [left,width]=wardFronts[i],k=w/width;
 if(i===1&&h>866*k){
   // The hoist has a continuous well. Extend just the chains.
   const head=Math.round(310*k),foot=Math.round(556*k);
   g.drawImage(art.arcades,left,10,width,310,x,y,w,head);
   g.drawImage(art.arcades,left,320,width,556,x,y+h-foot,w,foot);
   for(let v=head;v<h-foot;v+=46){
     const n=Math.min(46,h-foot-v);
     g.drawImage(art.arcades,left,300,width,n/k,x,y+v,w,n)
   }
   return
 }
 const storey=Math.min(h,Math.round(866*k));
 g.drawImage(art.arcades,left,876-storey/k,width,storey/k,x,y+h-storey,w,storey);
 for(let v=h-storey;v>0;){
   const n=Math.min(v,Math.round(301*k));
   g.drawImage(art.arcades,left,i===3?99:339-n/k,width,n/k,x,y+v-n,w,n+1);v-=n
 }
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
   for(let b=y+h-18;b<end;b+=208){
     const length=Math.min(209,end-b);
     g.drawImage(art.arcades,1337,150,52,length*52/33,u,b,33,length);
     g.fillStyle='#11103868';g.fillRect(u,b,33,length)
   }
   g.restore()
 }
 roofTile('stone',x-3,y,w+6,h)
}
// The iron links between the loft's wheel and basket, lifted from the
// arcades painting. Cut out the voids too so the sky shows through. Four
// repeats per strip keep lengths and hanging heights independent.
const galleryChain=(()=>{
 let spool;
 function make(){
   const c=document.createElement('canvas');c.width=22;c.height=144;
   const q=c.getContext('2d');
   const links=new Path2D('M9 0H13V1Q18 2 18 8T13 16V17Q18 18 18 26T13 34V36H9V34Q4 33 4 26T9 17V16Q4 15 4 8T9 1Z'+
     'M9 3V6H13V3Q15 5 15 9L14 12L13 10H9L8 13Q6 7 9 3Z'+
     'M9 20V23H13V20Q16 23 14 30L13 28H9L8 30Q6 24 9 20Z');
   for(let i=0;i<4;i++){
     q.save();q.translate(0,i*36);q.clip(links,'evenodd');
     q.drawImage(art.arcades,627,286,22,36,0,0,22,36);q.restore()
   }
   return c
 }
 return (x,y,u,v,shift=0)=>{
   if(Math.min(x,u)>leftEdge()+frameWidth()+9||Math.max(x,u)<leftEdge()-9||
      Math.min(y,v)>scrollYpx+H+9||Math.max(y,v)<scrollYpx-9)return;
   spool??=make();
   const d=Math.hypot(u-x,v-y);
   g.save();g.translate(x,y);g.rotate(-Math.atan2(u-x,v-y));
   g.imageSmoothingEnabled=true;
   for(let k=shift%72-72;k<d;k+=72){
     const start=Math.max(0,k),len=Math.min(d,k+72)-start;
     if(len>0)g.drawImage(spool,0,(start-k)*2,22,len*2,-5.5,start,11,len+.5)
   }
   g.restore()
 }
})();
function roofHouses(){
 const rows=roofPlan.platforms;
 // The wheel sits over the laundry. Its back wall is the open loggia
 // above the garden, built of the same lintels as the arcade.
 colonnade(0,283,393,552);
 const arcade=(x,y,w)=>{
   const d=Math.round(w*315/715);
   roofTile('arcade',x,y,w,d)
 };
 // Recessed timber bays over the street. The rear awning remains
 // visible through one broad opening at the height of the landing.
 g.drawImage(art.arcades,28,32,417,531,-5,552,369,470);
 roofTile('stone',-26,990,402);
 arcade(-3,552,368);
 // The three planks are stages hung from the wash crane, not columns
 // running straight through several unrelated shopfronts. Chains pass
 // over sheaves on a girder that bears on the wheel and the lift house.
 const rail=x=>118-(x-186)*.053;
 function truss(x,y,u,v,w){
   const d=Math.hypot(u-x,v-y);
   g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x));
   for(let b=0;b<d;b+=104){
     const n=Math.min(104,d-b);
     g.drawImage(openingLight.get('tileRoofs'),996,787,n*2,28,b,-w*.5,n+1,w)
   }
   g.restore()
 }
 for(const [x,y] of [[178,393],[1414,708]]){
   truss(x,y,x,rail(x),17);
   truss(x,rail(x)+116,x+(x<600?137:-137),rail(x)-2,14)
 }
 truss(-10,rail(-10),1520,rail(1520),14);
 for(const i of [10,9,8]){
   const [a,b,y]=rows[i];
   for(const x of [a+16,b-16]){
     const high=rail(x);
     galleryChain(x,high,x,y+2)
     g.save();g.beginPath();g.arc(x,high,16,0,rad);g.clip();
     g.drawImage(art.arcades,611,140,136,137,x-18,high-18,36,36);g.restore();
   }
 }
 // The cloth merchants' gallery, looking down from the laundry.
 facade(0,2020,433,241,435);
 facade(0,-5,1100,415,230);
 facade(1,1273,708,287,622);
 facade(1,2366,490,254,840);
 facade(3,2594,490,276,840);
 terraceRow();
 facade(3,1858,1016,258,314);
 facade(0,2254,874,215,456);
 facade(2,2009,740,263,590)
}
// The working hoist is cut from the same masonry just behind it.
// Restore the empty shaft first, then drop the chains from the moving
// wheel to the basket. Repaint the fixed axle in front of the spokes.
function drawTruck(j){
 if(leftEdge()>1560||leftEdge()+frameWidth()<1270||scrollYpx+H<760)return;
 const k=287/407,shift=(1078-truckY(j))/k;
 g.save();g.translate(1273,1330-876*k);g.scale(k,k);g.imageSmoothingEnabled=true;
 const stamp=(x,y,w,h,dx=x,dy=y)=>g.drawImage(art.arcades,474+x,y,w,h,dx,dy,w,h);
 const shade=g.createLinearGradient(0,361,0,639);
 shade.addColorStop(0,'#090621');shade.addColorStop(.88,'#20172b');shade.addColorStop(1,'#392536');
 g.fillStyle=shade;g.fillRect(129,361,151,278);
 for(const x of [133,267]){
   stamp(141,312,8,157,x,361);stamp(141,312,8,121,x,518)
 }
 g.save();g.translate(204,209);g.rotate(-shift/62);g.translate(-204,-209);
 g.beginPath();g.arc(204,209,62,0,rad);g.clip();stamp(141,146,126,126);g.restore();
 stamp(139,199,130,22);
 const top=523-shift;
 for(let y=255-shift%32;y<top;y+=32){
   const start=Math.max(y,257),len=Math.min(top,y+32)-start;
   if(len>0)for(const x of [153,235])stamp(x,302+start-y,21,len,x,start)
 }
 stamp(130,495,149,141,130,top-28);
 // A board on the rim gives the shoes somewhere to bear.
 g.drawImage(openingLight.get('tileRoofs'),985,787,315,30,127,top-2,154,15);
 g.restore()
}
function paintRoofRun(){
 const cam=leftEdge();
 for(let i=0;i<8;i++){
   const x=i*360;if(x<cam-370||x>cam+frameWidth())continue;
   roofTile('stone',x-3,1330,366,129,i%2===0)
 }
 const spans=roofPlan.platforms;
 // Entire shop on the first roof. For the other houses their cornices
 // are a piece of the wall. Only bracketed balconies project in front.
 g.drawImage(openingLight.get('tileRoofs'),32,60,700,62,-10,1095,423,38);
 for(let i=2;i<spans.length;i++){
   if(spans[i]===truckFloor)continue;
   const [x,r,y]=spans[i],w=r-x;
   if(x>cam+frameWidth()+20||r<cam-20||y>scrollYpx+H+27||y<scrollYpx-240)continue;
   if([2,3,5].includes(i))continue;
   if(i===14){
     // The walkable ledge is the actual sill, including the drip edge.
     g.drawImage(openingLight.get('terraceHouses'),613,591,313,26,x,y,w,17);
     continue
   }
   if([6,16,17].includes(i)){
     const blue=i===6||i===17;
     const n=Math.round((w+10)*62/700);
     g.drawImage(openingLight.get('tileRoofs'),blue?797:32,60,700,62,x-5,y-3,w+10,n)
   }else if(i===7){
     // Stone deck, with an uninterrupted bearing for the two towers.
     g.drawImage(openingLight.get('tileRoofs'),21,769,717,36,x,y-1,w+4,26)
   }else if([4,8,9,10,12,15,18,20].includes(i)){
     roofTile('timber',x-4,y,w+8)
   }else if(i===13||i===19){
     colonnade(x,r,y,i===13?1330:1016)
   }
   else roofTile('vine',x-6,y,w+14,70)
 }
}
// Smoke drifts away from a real pot in this street. Height is its
// age, so gusts work on an entire curl, with no new simulation state.
function roofChimneys(){
 const l=leftEdge(),r=l+frameWidth();
 const piece=(key,n,x,y,k)=>kitPiece(key,castCut[key][n],x,y,k);
 for(const [x,y,n,k] of [[296,1100,3,.31],[689,958,2,.36],[1078,831,4,.34],[1806,566,3,.30],[2187,433,2,.295]]){
   if(x+95<l||x-187>r||y-280>scrollYpx+H||y<scrollYpx)continue;
   const cut=castCut.roofKit[n],h=Math.round(k*cut[3]);
   const cx=x+k*cut[2]*(n===3?.28:n===4?.63:.5),cy=y-h+7;
   for(let i=0;i<90;i++){
     const t=(T*.41+i/90)%1,wind=seaBreeze(x,T-t*2.4);
     const drift=(60+104*wind)*t*t+t*8*Math.sin(t*10+T*2+x);
     const w=2+11*t*(1+Math.sin(t*18+T*2));
     g.fillStyle='rgba(243,200,190,'+(.087*(1-t))+')';
     g.fillRect(Math.round(cx-drift-w*.5),Math.round(cy-122*t),Math.round(w),4)
   }
   piece('roofKit',n,x,y-h+6,k)
 }
 piece('roofKit',6,505,871,.33);
 piece('roofKit',9,945,738,.33);
 piece('roofKit',5,1663,514,.4);

}
// A stairhouse is permanent. Only its portcullis moves.
function stairGate(x,y,j){
 const t=j.rung?settle01((T-j.litAt-.59)/.93):0;
 const k=.51;
 g.save();g.translate(x,y);g.scale(k,k);g.imageSmoothingEnabled=true;
 // Keep the top course level with the martins. The cap projects past
 // the wall. Its drain and both jambs continue down to the paving.
 g.drawImage(art.arcades,1314,338,450,545,-226,-545,450,545);
 g.drawImage(art.arcades,1314,10,450,78,-226,-605,450,78);
 if(t>0){
   g.save();
   g.beginPath();g.rect(-62,-244,123,226);g.rect(-58,-22,116,10);g.clip();
   const light=g.createLinearGradient(0,-215,0,5);
   light.addColorStop(0,'#1c0c21');light.addColorStop(.68,'#854224');light.addColorStop(1,'#feb455');
   g.fillStyle=light;g.fillRect(-63,-244,126,232);
   // The steps descend, turning behind the west wall.
   for(let i=8;i>=0;i--){
     const b=-26-11*i;
     g.fillStyle='#42283c';g.fillRect(-62,b,62+85-i*7,13);
     g.drawImage(openingLight.get('tileRoofs'),126,777,242,25,-67,b,146-i*8,11);
     g.fillStyle='rgba(96,29,20,'+(.22+.07*i)+')';g.fillRect(-67,b,146-i*8,11)
   }
   g.drawImage(art.arcades,1478,639,123,226,-62,-244-233*t,123,226);
   g.restore();
   shine(0,-110,t*155,'#ff9e224a');shine(0,-29,t*100,'#ffaf3b57')
 }
 g.restore()
}
function paintRoofs(){
 const cam=leftEdge();
 const j=arc.journey;
 // The six houses are painted into the plate. The furthest answer comes
 // from below the waterline, inside its own patch of broken reflection.
 const dx=Math.round(-cam*(1774-frameWidth())/(roofPlan.wide-frameWidth())),dy=Math.round(-scrollYpx*.23);
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(openingLight.get('tileSea'),dx,dy);
 const haze=g.createLinearGradient(0,126,0,719);
 haze.addColorStop(0,'#26285a16');haze.addColorStop(.55,'#28256366');haze.addColorStop(1,'#0a093da9');
 g.fillStyle=haze;g.fillRect(0,0,frameWidth(),H);
 g.translate(dx,dy);
 roofSwifts.bells(j);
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
 g.imageSmoothingEnabled=true;roofHouses();roofChimneys();g.restore();
 // The upper windows must stay legible during the bell lesson. Below
 // the ridge, cooler shadow separates playable edges from the houses.
 const veil=g.createLinearGradient(0,0,0,720),low=clamp(scrollYpx/505,0,1);
 veil.addColorStop(0,'rgba(23,22,75,'+(.09+.12*low)+')');
 veil.addColorStop(.54,'rgba(16,14,61,'+(.13+.11*low)+')');
 veil.addColorStop(1,'#13103993');
 g.fillStyle=veil;g.fillRect(0,0,frameWidth(),H);
 g.save();g.translate(-cam,-scrollYpx);
 g.imageSmoothingEnabled=true;paintRoofRun();drawTruck(j);
 // A pair of high pennants point out the westbound glide.
 if(scrollYpx<550){
   // Chalk dust from the two chimney pots blows along the same field
   // as a sail. This marks the high road back to the rain wheel.
   for(let i=0;i<35;i++){
     const u=(T*.23+i*.61803)%1,x=1345-u*936;
     const y=245+i*137%193+8*Math.sin(u*8+i);
     const slip=roofWindward(x,y);
     if(slip<=0)continue;
     g.fillStyle='rgba(255,213,151,'+(.0018*slip*Math.sin(u*Math.PI))+')';
     g.fillRect(x,y,2+(i%7)*slip/116,1+(i&1))
   }
   roofPennant(1165,278,1);roofPennant(619,518,.76)
 }
 terraceLife.paint();
 paintRoosts();g.restore()
}

// Trade winds over the high road. A split tail catches up after the
// cloth at the mast. Its length and lift share the same pulse as the wood.
function roofWindward(x,y){
 return settle01((1470-x)/150)*settle01((x-320)/110)*settle01((540-y)/130)*(181+seaBreeze(x)*31)
}
function roofPennant(x,y,k){
 if(x<leftEdge()-10||x>leftEdge()+frameWidth()+152)return;
 g.save();g.translate(x,y);g.scale(k,k);
 line(0,0,0,-103,'#130f31',7);line(-1,0,-1,-105,'#b16a34',4);
 line(-2,0,-2,-105,'#ffe393',1);
 for(const v of [-5,-10,-60,-95,-101])line(-5,v,5,v,'#e9ae53',3);
 // Round bronze mounting ball, distinct from a collectible.
 for(const [i,col] of ['#090b29','#a04036','#ec9c39','#fff2ae'].entries()){
   g.beginPath();g.arc(-i*.81,-109-i*.72,7-1.8*i,0,rad);g.fillStyle=col;g.fill()
 }
 // Air shed by the offcut wrinkles each pennant from hoist to tail.
 const wake=hero.reef?settle01(1-abs(hero.y-y+6)/222)*settle01(1-abs(hero.x-x+102)/125):0;
 const wind=seaBreeze(x),w=Math.round(82+46*wind+5*wake);
 const colors=['#6e2146','#a42b4b','#d5374c','#f3584d','#ff8a5f'];
 const hem=['#9a552f','#e79639','#ffc552','#ffdead','#fff7d0'];
 // The same blue selvedge on both flags and the scrap Birdy hemmed.
 const blue=['#352b69','#2f508c','#3271ae','#6595c0','#91c2d1'];
 const linen=['#976f87','#c69998','#edc8b0','#ffe2bd','#fffae3'];
 // Work in narrow columns for a crisp, stepped silhouette at game scale.
 for(let i=0;i<w;i+=2){
   const f=i/w,m=T*5.8-f*11+x*.04;
   const lift=f*(1.9+wind*6)*Math.sin(m)+f*f*4*Math.sin(m*.65)+wake*f*6*Math.sin(T*31-f*15);
   const a=Math.round(-94+f*f*(37-45*wind)+lift),h=31-Math.round(9*f);
   const notch=Math.max(0,Math.floor((f-.59)*h*1.2));
   const v=clamp(Math.floor(2.5+1.85*Math.cos(m)+.5*Math.sin(m*2)),0,4);
   const bar=(j,b,n,col)=>{g.fillStyle=col;g.fillRect(j,a+b,2,n)};
   const b=-4-i;
   const half=(h>>1)-notch;
   if(notch){
     bar(b,-1,half+2,'#301638');bar(b,h-half-1,half+2,'#301638');
     bar(b,0,half,colors[v]);bar(b,h-half,half,colors[v])
   }else{
     bar(b,-1,h+2,'#301638');bar(b,0,h,colors[v])
   }
   bar(b,0,2,hem[v]);bar(b,h-2,2,hem[v]);
   if(i<14)bar(b,1,h-2,i<2||i>=12?hem[v]:i<6||i>=10?blue[v]:linen[v]);
   // A stitched, eight-pointed wind rose at the hoist.
   const d=abs(i-24),mid=h>>1;
   if(d<=10){
     const n=d===0?10:d<4?4:d===6?2:1;
     bar(b,mid-n,2*n,hem[v]);
     if(d<7)for(const s of [-1,1])bar(b,mid+s*d-1,2,hem[v])
   }
   if(!(i%4)){
     bar(b,4,1,hem[v]);bar(b,h-5,1,colors[Math.max(0,v-1)])
   }
 }
 g.restore()
}

// One bay, one scale, from the chimney to the street. Drop a storey
// under the gutter on the lower two houses. The loggia stands on the
// arcade; the balcony with the laundry belongs above the twin doors.
function terraceRow(){
 const img=openingLight.get('terraceHouses');
 const l=leftEdge(),r=l+frameWidth();
 function house(i,sx,sw,skip,foot){
   const [a,b,y]=roofPlan.platforms[i];
   if(b<l-4||a>r+4||y>scrollYpx+H||foot<scrollYpx)return;
   const k=(foot-y)/(990-44-skip);
   const x=(a+b-sw*k)/2;
   g.save();g.translate(x,y);g.scale(k,k);g.translate(-sx,-44);
   if(skip){
     g.drawImage(img,sx,38,sw,83,sx,38,sw,83);
     g.translate(0,-skip);
     g.drawImage(img,sx,119+skip,sw,874-skip,sx,119+skip,sw,874-skip)
   }else g.drawImage(img,sx,38,sw,955,sx,38,sw,955);
   if(i===3){
     // The lamp goes down after the watch calls. The little ship
     // and the figures still catch the light.
     const j=arc.journey,age=T-j.strokeAt;
     const boat=j.packet;
     if(boat&&!boat.back){
       // Behind the two panes. Keep the carved boat in the third.
       const u=boat.side<0?697:767;
       g.drawImage(art.crossKit,881,26,262,449,u,535,20,35);
       g.drawImage(art.crossKit,1210,26,251,449,u+17,535,20,35)
     }
     const shade=j.rung?settle01((age-1.7)/1.06):0;
     const flame=.071+.029*Math.sin(9*T)+.016*Math.sin(23*T);
     g.save();g.beginPath();
     for(const u of [686,757,828])g.rect(u,429,54,149);
     g.clip();
     if(shade){
       g.fillStyle='rgba(25,13,55,'+.80*shade+')';g.fillRect(650,420,170,171)
     }
     g.globalCompositeOperation='lighter';g.globalAlpha=flame*(1-shade);
     g.drawImage(img,681,422,204,169,681,422,204,169);
     g.restore();
     const pick=settle01(1-Math.abs(hero.x-1035)/258)*settle01(1-Math.abs(hero.y-1091)/420);
     shine(854,548,56,'#ffcc5e'+Math.round((.63+.3*Math.sin(4*T))*148*pick).toString(16).padStart(2,'0'))
   }
   if(i===5)shine(1133,540,68+Math.sin(T*6)*5,'#ffad394e');
   g.restore()
 }
 house(2,20,490,310,1330);
 house(3,521,494,202,1330);
 if(r>1648&&l<1933){
   colonnade(1650,1930,1123,1330);
   house(5,1025,496,0,1124)
 }
}
