// Looking east. The inlet stays put as the road, the beeches behind it
// and the dark trees close to the lens pass at three different speeds.
function trunk(x,base,h,slim,flip=false){
 const a=slim?381:4,w=slim?273:403,s=h/1007;
 g.save();g.translate(Math.round(x),base);g.scale(flip?-s:s,s);
 // Follow the edge of the neighbouring crown in the source sheet.
 g.beginPath();
 const outline=slim?[[384,3],[706,3],[706,168],[664,185],[650,1008],[377,1008],[384,595],[422,504],[422,295],[383,201]]:
 [[4,3],[377,3],[375,272],[419,336],[417,500],[372,577],[374,1008],[4,1008]];
 for(const [u,v] of outline)g.lineTo(u-a-w/2,v-1008);
 g.closePath();g.clip();
 g.drawImage(art.grove,a,0,w+55,1009,-w/2,-1008,w+55,1009);g.restore()
}
function cedar(i,x,h){
 const [a,w]=[[0,366],[369,337],[708,365],[1075,348],[1425,348]][i];
 const dst=Math.round(w*h/887);
 g.drawImage(art.thicket,a,0,w,887,Math.round(x-dst/2),720-h,dst,h)
}
function forestGlow(){
 const v=g.createLinearGradient(0,0,0,H);
 v.addColorStop(0,'#010d2b36');v.addColorStop(.43,'#1728780e');
 v.addColorStop(.72,'#07133c66');v.addColorStop(1,'#010825ef');
 g.fillStyle=v;g.fillRect(0,0,frameWidth(),H)
}
function rushPast(){
 if(hero.runningIn)return Math.max(0,1-local/2.96)**2;
 const f=hero.roadFollow;
 return f?Math.max(0,1-f.at/2.96)**2*clamp(1-(local-f.at)/.19,0,1):0
}
function paintWood(){
 const left=leftEdge(),t=left/(5760-frameWidth());
 // Open the distant end of the bay only after the last bridge pier.
 const w=2100,dx=Math.round((frameWidth()-w)*t**1.53);
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(art.wood,dx,-132,w,w/2);
 g.save();g.translate(dx,-132);g.scale(w/1774,w/1774);
 distantSkiff(1496,538,141,.116);
 for(let k=0;k<69;k++){
   const x=1231+k*47%454,y=517+k*23%51;
   if(Math.sin(T*3+k*7)>.53){
    g.fillStyle=k%3?'#f8ca6385':'#cefbff90';g.fillRect(x,y,k%6+2,1)
   }
 }
 // Spray climbs in the face of the cataract.
 for(const [x,y,h] of [[356,353,157],[472,617,138],[595,447,62],[675,544,92]]){
   for(let k=0;k<14;k++){
     const q=(T*.89+k*.293)%1;
     g.fillStyle='#bcf8ff62';g.fillRect(x+(k*5%21)-8,y+q*q*h,1+Number(k%4===0),1+q*9)
   }
 }
 g.restore();
 const drift=rushPast();
 for(const [x,h] of [[-110,783],[201,938],[448,798],[818,865],[1253,936],[1380,721],[1743,986],[2381,822],[2620,940],[2920,1130],[3440,847]]){
   const u=x-.73*left+495*drift;
   if(u< -245||u>frameWidth()+245)continue;
   g.globalAlpha=.79;cedar((x+115)%5,u,h)
 }
 g.globalAlpha=1;forestGlow();g.restore()
}
function woodActors(){
 const left=leftEdge(),right=left+frameWidth();
 g.save();g.imageSmoothingEnabled=true;
 for(const [x,h,slim,flip] of [[33,935,0,1],[906,1190,1],[1310,1011,1,1],[1806,944,0],[2482,842,1],[3850,1067,1,1],[4253,956,0,1],[5710,896,1]]){
   if(x+277<left||x-277>right)continue;
   trunk(x,643,h,slim,flip)
 }
 // A dark bed under the living roots.
 g.fillStyle='#070920';g.fillRect(left,638,frameWidth(),100);
 for(let i=0;i<9;i++){
   const x=i*682-20;if(x+716<left||x>right)continue;
   g.save();g.translate(x+(i%2?716:0),628);if(i%2)g.scale(-1,1);
   g.drawImage(art.grove,676,197,858,172,0,-25,716,155);g.restore()
 }
 for(const [x,r,y,s] of woodRoad.slice(1)){
   if(x-48>right||r+48<left)continue;
   if(s==='stone'){
     g.drawImage(art.grove,653,713,881,296,x-6,y-32,r-x+12,259);
     continue
   }
   // These trailing roots are the faces a descending hand can feel.
   if(y<400)for(const u of [x,r])aerialRoot(u,y+41);
   const k=(r-x+64)/840;
   g.drawImage(art.grove,660,411,870,253,x-22,y-Math.round(111*k),r-x+64,Math.round(253*k))
 }
 // The step is below the crown of the first arch, on the lee of the pier.
 for(const x of [2921,2974]){
   line(x,574,x,611,'#29182b',9);line(x-2,576,x-2,602,'#af6254',2);
   line(x+2,579,x+13,595,'#672e28',4)
 }
 for(const [y,col,w] of [[578,ink,12],[576,'#a1613c',7],[573,'#ffd381',2]])line(2911,y,2995,y,col,w);
 for(const x of [2921,2974]){g.fillStyle='#441731';g.fillRect(x,575,4,3)}
 if(!arc.journey.cutComb&&right>4300&&left<4550){
   shine(4473,284,48,'#ff981aa5');
   for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
     const x=4463+10*j+5*i,y=299-i*8;
     gem(x,y,8,'#78392d');gem(x,y,6,'#ffac24');gem(x,y-1,3,'#ffe362')
   }
   for(let k=0;k<6;k++){
     const x=4473+38*Math.sin(k*23+T*1.64),y=268+21*Math.cos(T*3+k*15);
     g.fillStyle=ink;g.fillRect(x-4,y-2,8,5);
     g.fillStyle=gold;g.fillRect(x-1,y-2,3,4);
     g.fillStyle=cream;g.fillRect(x-2,y-5,4,2+Math.sin(T*44))
   }
 }
 paintRoosts();
 // The first paving stones and the same blue ceramic as the roof road.
 for(let x=5410;x<5760;x+=180){
   g.drawImage(art.grove,779,730,184,48,x,615,181,48)
 }
 for(let i=0;i<53;i++){
   const x=left+((i*293+6800-left*.86+Math.cos(T*.8+i)*41)%1480)-74,y=635-(i*113)%490+28*Math.sin(T*.9+i);
   const a=Math.sin(i*4+T*2);
   if(a>0&&x<4700){
     g.globalAlpha=a*.75;shine(x,y,10,'#cdff4998');g.fillStyle='#fffaa2';g.fillRect(x,y,2,2)
   }
 }
 g.restore()
}
function underbrush(){
 const left=leftEdge();
 g.save();g.imageSmoothingEnabled=true;
 // An ankle-deep ford. The ridge of each footfall moves out in both
 // directions, crossing the reflection of the step.
 if(left<3580&&left+frameWidth()>2600){
   const v=g.createLinearGradient(0,606,0,720);
   v.addColorStop(0,'#10c6ce72');v.addColorStop(.16,'#0a5788ce');v.addColorStop(1,'#04082b');
   g.beginPath();g.moveTo(2570,723);
   for(let x=2570;x<=3610;x+=4){
     const d=clamp((hero.fordAt==null?5:T-hero.fordAt),0,2);
     const r=Math.abs(x-(hero.fordX||0))-d*164;
     const wave=5*Math.exp(-r*r/290)*(1-.5*d);
     g.lineTo(x,607+Math.sin(T*3+.05*x)*1.2-wave+(Math.max(0,abs(x-3090)-405)**2)*.009)
   }
   g.lineTo(3610,723);g.fillStyle=v;g.fill();g.clip();
   for(let k=0;k<140;k++){
     const x=2645+k*131%900+8*Math.cos(k+T*1.5),y=609+((k*37)%99);
     g.fillStyle=k%2?'#65f1ff81':'#416ad396';g.fillRect(x,y,2+k%18,1+k%2)
   }
 }
 g.restore();
 const d=rushPast();
 // Let near trunks pass across the empty road, then clear the runner.
 if(d>.016){
   g.save();g.globalAlpha=clamp((d-.22)*4.3,0,1);
   for(let i=-5;i<3;i++){
     const x=321+430*i+1840*d-left;
     if(x< -280||x>frameWidth()+292)continue;
     cedar((i+5)%5,x,1420)
   }
   g.restore()
 }
 const v=g.createLinearGradient(0,655,0,720);
 v.addColorStop(0,'#04072200');v.addColorStop(1,'#010217ca');g.fillStyle=v;g.fillRect(left,655,frameWidth(),65)
}

// Suspended rootlets catch the wind at their tips. The dark main stem
// stays on the collision edge even when the fine branches sweep back.
function aerialRoot(x,top){
 const phase=T*2.16+x,wind=seaBreeze(x);
 let tuftX,tuftY;
 for(const side of [1,-1]){
   const length=(side>0?627:563)-top;
   let a=x,b=top;
   // Hang small leafy sections of the woodland sheet from a flexible
   // stem. The nearer strand is still attached to the soil at the foot.
   for(let i=0;i<length;i+=18){
     const q=i/length,span=Math.min(length-i,18);
     const pull=side>0?Math.sin(q*Math.PI)*.24:q*q;
     const u=Math.round(x+side*4+3*Math.sin(i*.065+side)+pull*(9*Math.sin(phase-3*q)-18*wind));
     const y=top+i;
     line(a,b,u,y+span,'#031028',5);line(a,b,u,y+span,'#73572d',2);
     // Follow the tendrils on the slim trunk in grove.png.
     const j=Math.floor((i+29*side+288)%128/18),w=side>0?25:20;
     g.drawImage(art.grove,462,306+j*18,22,18,u-w/2,y,w,span+2);
     a=u;b=y+span
   }
   tuftX=a;tuftY=b
 }
 const t=(T*.37+x*.145)%1;
 if(t<.19)return;
 const y=Math.round(tuftY+Math.max(0,t-.85)**2*2950);
 g.fillStyle='#39cfc6';g.fillRect(tuftX,y,3,Math.round(t*6));
 g.fillStyle='#d4f8eb';g.fillRect(tuftX,y,2,2)
}
