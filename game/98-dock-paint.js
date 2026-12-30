// Sky, bell and drowned city move at different rates. The plane where the
// two meet is the same disturbed surface that determines a breach.
function dockSky(left,top,w){
 const pan=left/(3840-w),x=-pan*(1774-w),y=Math.min(-.425*top,474-top);
 const light=x+447;
 g.save();g.translate(x,y);
 g.drawImage(art.arsenal,0,0,1774,649,0,0,1774,649);
 // The horizon moves more slowly than the waterline. Vary the height of
 // the reflection, not the silhouette of the houses or the Lower Bell.
 const water=Math.max(180,surface+80-top-y-649);
 g.drawImage(art.arsenal,0,649,1774,238,0,649,1774,water);
 distantSkiff(951,649+water*.14,417,.215);
 shine(448,352,87+10*Math.sin(3*T),'#ffab3f50');
 for(let i=0;i<72;i++){
   const time=T*1.8+i;
   if(Math.cos(time)>.71)g.fillStyle='#ffe6ad91';
   else g.fillStyle='#99d2ff38';
   g.fillRect((i*379%1793)+3*Math.sin(time),651+(i*67%230)/238*water,3+i%12,1.8)
 }
 // A sweeping beam from the lighthouse. Hide it when facing inland.
 const beam=Math.sin(.77*T);
 if(beam>0&&light<w){
   g.save();g.globalAlpha=settle01(beam*3);
   const band=g.createLinearGradient(447,350,1130,350);
   band.addColorStop(0,'#ffee9366');band.addColorStop(1,'#ffcd9300');
   poly([[447,347],[1190,321-75*beam],[1190,340+59*beam],[447,360]],band);g.restore()
 }
 g.restore()
}
function dockFloor(left,w){
 const x=left-(left/(3840-w))*(2160-w),rim=surface-70;
 g.save();g.beginPath();
 g.moveTo(left-5,2310);
 for(let u=left-5;u<left+w+12;u+=4)g.lineTo(u,surfaceAt(u));
 g.lineTo(left+w+10,2310);g.closePath();g.clip();
 g.drawImage(art.sounders,x,rim,2160,1080);
 g.fillStyle='#02163733';g.fillRect(left,rim,w,1090);
 for(let k=0;k<6;k++){
   const u=x+195+k*373+45*Math.cos(.65*T+k);
   const col=g.createLinearGradient(u,1280,u-195,2120);
   col.addColorStop(0,'#70ffff3b');col.addColorStop(1,'#16a3ff00');
   poly([[u-30,1230],[u+63,1230],[u-152,2120],[u-305,2120]],col)
 }
 // The little shoal separates as the diver passes, even on the return.
 for(let i=0;i<58;i++){
   const group=Math.floor(i/14),d=group%2?1:-1;
   const sx=1920+d*((T*113+i*43%287+group*837)%4290-2145);
   if(sx<left-94||sx>left+w+94)continue;
   const sy=1486+group*138+42*Math.sin(T+i*.8)+24*Math.sin(i*4);
   const depth=sy-hero.y+68,away=settle01(1-dist(sx-hero.x,depth)/307);
   const fish=1.1+.26*Math.sin(i);
   g.save();g.translate(sx+d*away*60,sy+92*Math.tanh(depth/42)*away);
   g.scale(d*fish,fish);g.rotate(Math.cos(T*2+i)*.18);
   const tail=3+2.6*Math.sin(T*11+i);
   poly([[3,0],[-15,-tail],[-12,0],[-15,tail]],'#22b5be');
   poly([[-10,0],[-1,-4],[6,-3],[11,0],[0,4]],'#113973');
   line(-7,0,6,0,i%3?'#7be3c7':'#f6b359',1.9);
   g.fillStyle='#e3ffef';g.fillRect(5,-1.3,2,2);
   g.restore()
 }
 g.restore()
}
function pressurePipe(x){
 g.drawImage(art.yardarm,67,737,234,500,x-117,1830,234,500);
 const active=abs(hero.x-x)<145&&hero.wet&&hero.vy< -390;
 const flow=g.createLinearGradient(x-119,0,x+119,0);
 flow.addColorStop(0,'#00ffff00');flow.addColorStop(.37,active?'#18cdee94':'#1beee243');
 flow.addColorStop(.68,'#0ccde452');flow.addColorStop(1,'#21ff9700');
 g.fillStyle=flow;g.fillRect(x-119,surfaceAt(x),238,1870-surfaceAt(x));
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<116;i++){
   const a=(i*53%127)/127,phase=(T*(.57+.34*a)+i*.618)%1;
   const y=1871-phase*564;
   const u=x+(89-35*phase)*Math.cos(i*63.618+phase*3)+Math.sin(i+phase*8)*7;
   const r=1+i%3;
   const color=i%3?'#39ddf584':'#c4f8ff9a';
   if(i%4===0){
     g.strokeStyle=color;g.lineWidth=1.3;g.beginPath();g.arc(u,y,r*1.8,0,rad);g.stroke()
   }else line(u,y,u+Math.cos(i)*2,y+r*(active?13:5),color,r*.66)
 }
 shine(x,1865,126,'#65cdff8e');g.restore()
}
function dockHatch(){
 // A diver sees the leak in the seal before the wheel. The rim and
 // escape of warm light lead to it from the underside of the eastern pier.
 g.drawImage(art.yardarm,608,746,621,498,3140,1774,621,498);
 shine(3450,2020,186+8*Math.cos(T*3),'#ffad4545');
 for(let i=0;i<18;i++){
   const a=(i*.369+T*.34)%1;
   const x=3452+22*Math.sin(T+i*2)+13*Math.cos(i+T),y=1888-a*567;
   g.strokeStyle='#ffe69b91';g.lineWidth=1.4;
   g.beginPath();g.arc(x,y,1+i%4,0,rad);g.stroke()
 }
}
// The gallery, deck, cathead and yard land at 867, 1083, 984 and 596.
// Set the *whole* ship in the atlas's square pixels. Add rigging between
// the spar and the deck and a second gallery over the stern windows.
let lionRig;
function makeLionRig(){
 const shrouds=[[611,544],[627,573],[639,598],[650,621],[658,642],
   [719,746],[727,760],[735,778],[745,797]];
 const stays=new Path2D();
 for(const [x,b] of shrouds){stays.moveTo(x,14);stays.lineTo(b,339)}
 for(const [x,b,y] of [[296,238,174],[303,265,181],[562,435,328],
     [762,849,339],[967,884,336],[1024,908,341]]){
   stays.moveTo(x,14);stays.lineTo(b,y)
 }
 stays.moveTo(545,14);stays.bezierCurveTo(478,85,428,225,288,212);
 stays.moveTo(783,14);stays.bezierCurveTo(853,84,888,243,997,260);
 const steps=new Path2D();
 for(let k=1;k<16;k++)for(const [l,r] of [[0,4],[5,8]]){
   const u=k/16,y=14+325*u;
   const x=i=>lerp(shrouds[i][0],shrouds[i][1],u);
   steps.moveTo(x(l),y);steps.quadraticCurveTo((x(l)+x(r))/2,y+3,x(r),y)
 }
 return {steps,stays}
}
function lionShrouds(){
 const {steps,stays}=lionRig??=makeLionRig();
 g.save();
 for(const [ink,size,path] of [['#170d24',4.5,stays],['#170d24',3,steps],
     ['#6f413a',2.2,stays],['#824438',1,steps]]){
   g.strokeStyle=ink;g.lineWidth=size;g.stroke(path)
 }
 g.translate(-.5,-.5);g.setLineDash([2.3,3.1]);
 g.strokeStyle='#e5a45d';g.lineWidth=1;g.stroke(stays);
 g.lineWidth=.75;g.strokeStyle='#c0804a';g.stroke(steps);
 g.restore()
}
function lionHull(){
 g.save();g.translate(1210,672);g.scale(1.12,1.12);
 // Extend the planking into the water. Only the tarred hull narrows
 // under the surface. Portholes keep the same radius in both axes.
 const keel=new Path2D();
 keel.moveTo(121,486);keel.lineTo(1093,486);
 keel.quadraticCurveTo(1056,626,875,626);keel.lineTo(328,626);
 keel.quadraticCurveTo(141,620,121,486);
 g.save();g.clip(keel);
 for(let i=0;i<3;i++)g.drawImage(art.yardarm,120,457,968,45,120,497+i*44,968,45);
 g.restore();
 lionShrouds();
 // Mast splice below the sail. The cast collars sit over the joints.
 const part=(x,y,w,h,dy=0)=>g.drawImage(art.yardarm,x,y,w,h,x,y+dy,w,h);
 part(0,0,1254,166,-151);
 part(665,166,40,51,-152);
 part(665,166,40,51,-102);
 part(665,166,40,51,-52);
 part(660,216,50,24,-151);
 // Leave a single continuous hull and figurehead beneath the raised decks.
 g.save();g.beginPath();
 for(const [x,y] of [[47,292],[372,292],[372,319],[396,319],[396,296],[425,296],
    [425,321],[510,325],[510,299],[534,299],[534,330],[661,330],[661,163],
    [710,163],[710,331],[972,331],[972,310],[1020,310],[1020,276],[1254,276],
    [1254,503],[47,503]])g.lineTo(x,y);
 g.clip();part(0,163,1254,340);g.restore();
 const tar=g.createLinearGradient(0,480,0,627);
 tar.addColorStop(0,'#190d2300');tar.addColorStop(.45,'#130f27cf');
 tar.addColorStop(.66,'#062b4bce');tar.addColorStop(1,'#1678a4be');
 g.fillStyle=tar;g.fill(keel);
 // Cut the upper gallery along the gilt scrollwork.
 g.save();g.translate(0,-68);g.beginPath();g.moveTo(0,164);g.lineTo(247,164);
 g.lineTo(247,242);g.lineTo(300,242);g.lineTo(300,279);
 g.quadraticCurveTo(301,333,348,340);g.lineTo(348,391);g.lineTo(0,391);g.clip();
 part(0,164,348,227);g.restore();
 g.drawImage(art.yardarm,820,364,70,11,28,172,70,11);
 // The short landing behind the lion's head.
 g.drawImage(art.yardarm,350,82,184,20,1008,276,184,20);
 g.drawImage(art.yardarm,1099,76,50,33,1180,270,50,33);
 g.drawImage(art.yardarm,981,311,31,23,981,288,31,23);
 g.drawImage(art.yardarm,975,253,46,61,976,228,46,61);
 g.restore()
}
function mooredLion(){
 lionHull();
 for(const [x,y] of [[1349,833],[1280,855],[2333,967],[1360,962]]){
   shine(x,y,76+5*Math.sin(T*4+x),'#ff992a65')
 }
 for(let i=0;i<halyards.length;i++){
   const [x,y,r]=halyards[i],live=hero.vine?.id===i?hero.vine:null;
   const a=live?live.theta:idleStem(hero,i),s=Math.sin(a),c=Math.cos(a);
   const knot=live?.len??r;
   braided(x,y,x+knot*s,y+knot*c,6);
   clockWheel(x,y+10,18,-a);
   if(live)braided(x+knot*s,y+knot*c,x+knot*s+15*s,y+knot*c+r-knot,5);
   const u=x+knot*s+(live?15*s:0),v=y+knot*c+(r-knot);
   for(let t=0;t<26;t+=7)line(u-6,v-26+t,u+6,v-29+t,t===0?cream:gold,4);
   gem(u,v,9,gold);shine(u,v,36+5*Math.sin(T*4),'#ffac446f')
 }
}
function dockStone(left,w){
 for(const [x,b] of [[-16,980],[2840,3856]]){
   if(b<left||x>left+w)continue;
   const s=(b-x)/1254;
   // The stone lip stays at the boots. Repeat submerged courses down
   // to the underside that a diver can bump into.
   g.save();g.translate(x,1160);g.scale(s,s);
   g.save();g.beginPath();g.rect(26,111,1202,271);g.clip();
   for(let i=0;i<3;i++){
     const y=106+i*92;
     // Stagger the joints. Use the stones beside the scuppers so the
     // rings and grating appear only on the original course.
     for(let j=-1;j<8;j++){
       const u=34+j*169+(i%2)*97;
       g.drawImage(art.yardarm,(j+i)%2?906:204,596,170,94,u,y,170,94)
     }
   }
   g.restore();
   g.drawImage(art.yardarm,0,514,1254,212,0,-42,1254,212);
   const wash=g.createLinearGradient(0,122,0,382);
   wash.addColorStop(0,'#00182b00');wash.addColorStop(.17,'#0c0d30dc');
   wash.addColorStop(.43,'#03355ec7');wash.addColorStop(1,'#020f33db');
   g.fillStyle=wash;g.fillRect(26,122,1202,260);g.restore();
   for(const u of [x+120,b-110]){
     g.drawImage(art.yardarm,402,722,157,513,u-47,854,157*.6,513*.6);
     shine(u,931,128,'#ff9e2746');shine(u,931,70+4*Math.cos(T*5+u),'#ffcc435e')
   }
 }
}
function paintDock(){
 const left=leftEdge(),top=scrollYpx,w=frameWidth();
 g.save();g.imageSmoothingEnabled=true;
 if(top<surface+74)dockSky(left,top,w);
 g.translate(-left,-top);
 if(top+H>=surface-73){
   dockFloor(left,w);
   divingMain(left,w);
   if(left+w>3120)dockHatch();
   for(const x of dockJets)if(x+137>left&&x-137<left+w)pressurePipe(x)
 }
 if(top<1377&&left+w>=1207&&left<2633)mooredLion();
 if(top<1470&&top+H>=840)dockStone(left,w);
 g.restore()
}
function dockSpray(){
 if(scrollYpx>1375||scrollYpx+H<1065)return;
 renderWater();
 for(const x of dockJets){
   // A rapid breach leaves a column that breaks up and falls under
   // gravity, distinct from the smaller permanent plume at the mouth.
   const time=hero.reboundAt==null?1:T-hero.reboundAt;
   const burst=abs(hero.x-x)<375&&time<=.76?Math.sin(time/.76*Math.PI):0;
   for(let i=0;i<65;i++){
     const q=(T*(1.7+i%3*.17)+i*.3819)%1;
     const d=(i%2?-1:1),u=x+d*(13+q*(31+i%13*4)+13*Math.sin(i*2.94));
     const y=surfaceAt(u)-q*(1-q)*(76+i%9*11+925*burst);
     line(u,y,u+d*2,y+(q-.5)*19,i%2?'#c5ffffcf':'#4ccafa8c',2+i%2)
   }
 }
}
function divingMain(left,w){
 if(left<540){
   g.save();g.translate(439,1998);g.rotate(Math.PI/2);
   g.drawImage(art.yardarm,67,737,234,500,-117,-19,234,500);
   g.restore();
   g.fillStyle='#331832';g.fillRect(132,1980,87,32);
   line(132,1980,219,1980,gold,2);line(132,2012,219,2012,'#c7854d',2);
   pix('SCOUR',176,1990,2,gold);
   clockWheel(338,1998,86,flags.divingMain?T*1.6:0);
   shine(368,1998,102,'#ffba3a42');
   brassGleam(394,1947,.75,68)
 }
 // Gaspar's rope continues out of sight down the air line. Two tugs
 // from the pipe and a harder answer from the man above.
 if(left<1080){
   const t=T%8.4,load=Math.max(...[1.13,1.49,2.28].map(s=>settle01(1-abs(t-s-.115)/.14)));
   g.save();g.globalAlpha=.7;
   const sway=71-46*load+Math.cos(T)*13;
   for(const [size,color] of [[4,'#0a0e2e'],[1.5,'#bdcf9f']]){
     g.lineWidth=size;g.strokeStyle=color;
     g.beginPath();g.moveTo(1001,1444);
     g.quadraticCurveTo(989-sway,1756,713,1837);
     g.quadraticCurveTo(567,1891,388,1950);g.stroke()
   }
   for(let i=0;i<5;i++){
     const k=(i*.199+.52*T)%1;
     const x=356+29*Math.cos(i+T);
     g.lineWidth=1.5;g.strokeStyle='#89ffff97';
     g.beginPath();g.arc(x,1935-355*k,3+i%3,0,rad);g.stroke()
   }
   g.restore()
 }
 if(!flags.divingMain)return;
 // Two differently spaced schools of bubbles give away the return flow.
 for(const [y,velocity] of [[1998,966],[1550,-234]]){
   for(let i=0;i<86;i++){
     const n=(T*velocity+i*733)%2710;
     const x=430+(n<0?n+2710:n),v=y+Math.sin(T+i*3.5)*(i*7%87);
     if(x<left-12||x>left+w+12)continue;
     line(x,v,x-velocity*.014,v-1,i%5?'#55e2f475':'#c0fffbc8',1+i%3*.5)
   }
 }
}
