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
 const v=g.createLinearGradient(0,0,0,H);g.globalAlpha=1-.88*settle01(-scrollYpx/1270);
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
 const left=forestLeft(),t=clamp(left/(span()-forestWidth()),0,1);
 // Open the distant end of the bay only after the last bridge pier.
 const w=2390,dx=Math.round((frameWidth()-w)*t**1.52);
 const rise=-scrollYpx,dy=Math.round(-169+rise*.405);
 const skyY=Math.round(Math.min(0,dy-525));
 g.save();g.imageSmoothingEnabled=true;
 g.fillStyle='#060d4c';g.fillRect(0,0,frameWidth(),H);
 const skyWidth=Math.max(1610,1.36*frameWidth());
 g.drawImage(art.zenith,Math.round((frameWidth()-skyWidth)*(.64+.31*t)),skyY,skyWidth,skyWidth/2);
 g.drawImage(highArt().grove,dx,dy,w,w/2);
 g.save();g.translate(dx,dy);g.scale(w/1774,w/1774);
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
 paintSwifts(rise);
 const drift=rushPast();
 for(const [x,h] of [[-110,783],[201,938],[448,798],[818,865],[1253,936],[1380,721],[1743,986],[2381,822],[2620,940],[2920,1130],[3440,847]]){
   const u=x-.73*left+495*drift;
   if(u< -245||u>frameWidth()+245)continue;
   g.save();g.translate(0,Math.round(rise*.53));g.globalAlpha=.61;cedar((x+115)%5,u,h);g.restore()
 }
 g.globalAlpha=1;forestGlow();maritimeLight(rise);g.restore()
}
function woodActors(){
 const left=forestLeft(),right=left+forestWidth();
 g.save();g.imageSmoothingEnabled=true;
 drawGorgeBack();
 highForest(left,right);
 paintWindHarps(left,right);
 g.save();g.globalAlpha=.79;
 for(const [x,h,slim,flip] of [[33,935,0,1],[1806,944,0],[2482,842,1],[3850,1067,1,1],[10756,1204,1],[12210,984,0],[12850,896,1]]){
   if(x+277<left||x-277>right)continue;
   trunk(x,643,h,slim,flip)
 }
 g.restore();
 // A dark bed under the living roots.
 g.save();g.beginPath();g.rect(-80,500,9780,230);g.rect(12450,500,570,230);g.clip();
 g.fillStyle='#070920';g.fillRect(left,638,forestWidth(),100);
 for(let i=0;i<19;i++){
   const x=i*682-20;if(x+716<left||x>right)continue;
   g.save();g.translate(x+(i%2?716:0),628);if(i%2)g.scale(-1,1);
   g.drawImage(art.grove,676,197,858,172,0,-25,716,155);g.restore()
 }
 g.restore();
 if(left<2160&&right>1600)oldStump();
 for(const [x,r,y,s] of woodRoad.slice(1,10)){
   if(s==='soil')continue;
   if(x-48>right||r+48<left)continue;
   if(s==='stone'){
     g.drawImage(art.grove,653,713,881,296,x-6,y-32,r-x+12,259);
     continue
   }
   // These trailing roots are the faces a descending hand can feel.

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
 paintCrowns(left,right);
 driftingSeeds(left,right);paintGusts(left,right);paintLianas(left,right);paintRoosts();
 // The first paving stones and the same blue ceramic as the roof road.
 for(let x=12610;x<12960;x+=180){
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
 const left=forestLeft();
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
     if(x< -280||x>forestWidth()+292)continue;
     cedar((i+5)%5,x,1420)
   }
   g.restore()
 }
 const v=g.createLinearGradient(0,655,0,720);
 v.addColorStop(0,'#04072200');v.addColorStop(1,'#010217ca');g.fillStyle=v;g.fillRect(left,655,forestWidth(),65)
}
