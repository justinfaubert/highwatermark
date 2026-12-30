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
 const x=left-(left/(3840-w))*(2048-w),rim=surface-70;
 g.save();g.beginPath();
 g.moveTo(left-5,2310);
 for(let u=left-5;u<left+w+12;u+=4)g.lineTo(u,surfaceAt(u));
 g.lineTo(left+w+10,2310);g.closePath();g.clip();
 g.drawImage(art.sounders,x,rim,2048,1080);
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
 g.drawImage(art.yardarm,67,737,234,500,x-118,1830,236,475);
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
 g.drawImage(art.yardarm,608,746,621,498,3140,1774,620,498);
 shine(3450,2020,186+8*Math.cos(T*3),'#ffad4545');
 for(let i=0;i<18;i++){
   const a=(i*.369+T*.34)%1;
   const x=3452+22*Math.sin(T+i*2)+13*Math.cos(i+T),y=1888-a*567;
   g.strokeStyle='#ffe69b91';g.lineWidth=1.4;
   g.beginPath();g.arc(x,y,1+i%4,0,rad);g.stroke()
 }
}
function mooredLion(){
 // Ship, yard and ropes have fixed registration at the contact points.
 // A darker continuation of the keel under the broken waterline.
 g.save();
 g.beginPath();g.moveTo(1335,1300);g.quadraticCurveTo(1440,1373,1600,1375);
 g.lineTo(2130,1375);g.quadraticCurveTo(2315,1375,2440,1300);g.closePath();g.clip();
 g.drawImage(art.yardarm,117,452,980,50,1330,1290,1115,92);
 const pitch=g.createLinearGradient(0,1300,0,1375);
 pitch.addColorStop(0,'#002b477f');pitch.addColorStop(.8,'#011f3abe');pitch.addColorStop(1,'#225573ca');
 g.fillStyle=pitch;g.fillRect(1330,1290,1115,92);
 g.restore();g.drawImage(art.yardarm,0,0,1254,510,1210,455,1410,864);
 for(const [x,y] of [[1349,801],[1280,846],[2333,939],[1360,1012]]){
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
function dockStone(){
 for(const [x,b] of [[-16,980],[2840,3856]]){
   g.drawImage(art.yardarm,0,514,1254,209,x,1121,b-x,210);
   for(const u of [x+120,b-110]){
     g.drawImage(art.yardarm,402,722,157,513,u-48,862,96,298);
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
 if(top<1377){
   if(left+w>=1207&&left<2633)mooredLion();
   dockStone()
 }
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
   g.drawImage(art.yardarm,67,737,234,500,-126,-19,252,470);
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
