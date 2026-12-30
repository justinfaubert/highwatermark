// At the west pier the clock house occludes part of the bay. From the
// moving load you can see right down the old shipping channel to Santa Liria.
function lineHorizon(left,top,w){
 const travel=left/(3840-w);
 g.save();g.translate(-travel*(1810-w),-top*.26);g.scale(1810/1774,1810/1774);
 g.drawImage(art.loftway,0,0);
 const haze=g.createLinearGradient(0,354,0,875);
 haze.addColorStop(0,'#0605220a');haze.addColorStop(.5,'#16113955');haze.addColorStop(1,'#080416cc');
 g.fillStyle=haze;g.fillRect(0,0,1774,887);
 for(let i=1;i<65;i++){
   const x=235+(i*227)%1330,y=610+((i*37)%178),a=Math.sin(T*2+i*2.1);
   if(a>.1){
     g.fillStyle=i%5?'#d0c9f979':'#ffce84a0';g.fillRect(x+a*5,y,2+i%9,1)
   }
 }
 for(const x of [366,392,446,492,547,600,633,655]){
   g.fillStyle='#a2dcff93';
   for(let u=0;u<3;u++)g.fillRect(x,448+((T*102+x*37+u*47)%132),1,6+u*7)
 }
 distantSkiff(1150,664,216,.183);
 g.restore()
}
function braided(x,y,u,v,size=6){
 line(x,y,u,v,'#120f2a',size+3);line(x,y,u,v,'#8e4b3b',size);
 line(x-1,y-1,u-1,v-1,'#fecd7c',1.4)
}
function clockWheel(x,y,r,a){
 g.save();g.translate(x,y);g.rotate(a);
 g.drawImage(art.cable,14,522,446,446,-r,-r,r*2,r*2);g.restore()
}
function linePier(x,y,wide,h){
 const k=Math.ceil(wide/302);
 for(let i=0;i<k;i++)g.drawImage(art.hoursWorks,546,58,450,390,x+wide*i/k,y,wide/k+2,h)
}
function lineDeck(id,j){
 const [x,b,y]=lineDecks[id],width=b-x,m=Math.ceil(width/374);
 if(id===11){linePier(0,y,width,288);return}
 if(id===0||id===2){
   // Moor the piers in the tide stair. Leave arches for the lower walk.
   const foot=id===0?x:x+width-122;
   linePier(foot,y+145,122,324);
   linePier(foot,y+457,122,260);
   linePier(x,y+13,width,170)
 }else if(id===7){
   // The low walking beam carries both the clock and its reduction gear.
   for(let i=0;i<3;i++){
     const u=x+192+i*392;
     clockWheel(u,y+154,134,j.axle*.284);
     if(i<2)clockWheel(u+196,y+154,73,-j.axle*.522)
   }
   g.fillStyle='#0d0a2b77';g.fillRect(x,y,width,291)
 }
 if([5,6,7,8,9].includes(id)){
   // Staggered flights on wrought brackets set into the outer wall.
   for(const p of [x+26,b-26]){
     line(p,y+46,p,1176,'#0c0b27',26);
     line(p,y+46,p,1176,'#654064',16);
     line(p-5,y+46,p-5,1176,'#cc8156',3);
     for(let h=y+69;h<1176;h+=106)g.drawImage(art.cable,528,705,92,144,p-23,h,46,67)
   }
 }else if(id>0&&id!==2){
   const spread=Math.min(76,width*.16);
   for(const u of [x+spread,b-spread]){
     const rack=id===1?0:id===10?515:526;
     const hook=u+(u<x+width/2?1:-1)*spread*.82;
     braided(u,y-92,u,y,4);
     braided(u,y-91,hook,rack,3);
     gem(u,y-93,6,gold)
   }
 }
 for(let i=0;i<m;i++){
   const dx=x+i*width/m;
   g.drawImage(art.cable,481,677,548,201,dx,y,width/m+1,Math.min(122,width/m*.36))
 }
 line(x,y+1,b,y+1,'#fff0a6',2)
}
function skyHooks(j){
 const n=j.shift;
 braided(718,24,1900,16,9);
 for(const x of [718,1900]){braided(x,20,x,-30);clockWheel(x,21,24,j.axle*.2)}
 for(let i=0;i<lineHooks.length;i++){
   const [x,y,r]=lineHooks[i],[u,v,a]=hookAt(i,n);
   g.save();g.translate(x,y);g.rotate(-a);
   braided(0,0,0,r-90);
   g.drawImage(art.cable,137,6,219,479,-26,r-107,52,114);
   g.restore();
   clockWheel(x,y,33,-a);
   shine(u,v-18,35,hero.vine?.id===i?'#fff4ad94':'#ff933d55')
 }
}
function baleCar(j){
 const [l,r,y]=lineLoad,x=l+129;
 for(const u of [x-97,x+97])braided(u,y+5,x,114,4);
 braided(2298,67,3224,67,7);braided(2298,111,3224,111);
 for(const u of [2298,3224]){
   braided(u,-6,u,116,8);clockWheel(u,88,34,j.axle*(u===2298?1:-1))
 }
 clockWheel(x,88,36,j.shift.hand*Math.PI*.7);
 for(let i=0;i<2;i++)clockWheel(x+42*(i?1:-1),76,15,-j.shift.hand*Math.PI*1.18);
 g.drawImage(art.cable,489,146,525,294,l,y,258,144)
}
function nightClock(x,y,s){
 g.drawImage(art.cable,1100,19,414,438,x-75*s,y-155*s,147*s,155*s)
}
const lanternSpots=[[326,208],[765,189],[1210,209],[1654,190],[324,655],[758,540],[1268,654],[1488,682]];
function nightKeeper(n,floor=pressY){
 const talking=mode==='talk'&&abs(hero.x-n.x)<142;
 const f=talking?7:n.look>0?5:n.look<0?6:n.wait>0||abs(n.target-n.x)<1?4:Math.floor(n.walk/18)%4;
 const x=f%4*443.5,y=f<4?0:443.5,h=f<4?418:874;
 const [cx,cy]=lanternSpots[f];
 g.save();g.translate(n.x,floor);g.scale(n.face*.357,.357);
 g.drawImage(art.paz,x,y,443.5,443.5,-218,y-h,443.5,443.5);
 const dx=cx-x-218,dy=cy-h;
 shine(dx,dy,175,'#ffa12e75');shine(dx,dy,66+9*Math.cos(T*5),'#ffed7eb6');
 if(!n.look&&!n.cleared&&!n.card){
   const reach=hero.sneak?535:898,light=g.createLinearGradient(0,0,reach,0);
   light.addColorStop(0,n.notice>.25?'#ff91304a':'#ffb42b2c');light.addColorStop(1,'#ffcc4300');
   poly([[dx,dy-15],[reach,dy-54],[reach,0],[dx,0]],light)
 }
 g.restore()
}
function paintLine(){
 const left=leftEdge(),top=scrollYpx,w=frameWidth(),j=arc.journey,n=j.shift;
 g.save();g.imageSmoothingEnabled=true;
 lineHorizon(left,top,w);
 g.translate(-left,-top);
 const inFrame=(x,r=152)=>x>left-r&&x<left+w+r;
 if(left<1750)skyHooks(j);
 if(left+w>2180)baleCar(j);
 for(let i=lineDecks.length-1;i>=0;i--){
   const [x,b,y]=lineDecks[i];if(x<=left+w&&b>=left&&y+310>=top)lineDeck(i,j)
 }
 for(const [x,y] of [[109,510],[3716,500]])if(inFrame(x)){
   g.drawImage(art.cable,1060,499,436,483,x-116,y-256,232,257);
   shine(x,y-99,126,x===109||n.exit?'#f9b34b57':'#150c3846')
 }
 if(inFrame(520))nightClock(520,510,.64);
 if(inFrame(1980)){
   nightClock(1980,455,.68);
   millLinen(1967,392,23,45,8,j,true)
 }
 if(inFrame(3420)){
   g.drawImage(art.hoursWorks,1100,489,349,516,3328,241,175,259);
   if(!n.paid&&n.card)shine(3420,407,107,'#ffba4188')
 }
 if(inFrame(1680)){
   const u=j.brake?1656:1704;
   line(1680,860,u,784,ink,11);line(1680,860,u,784,gold,4);gem(u,784,10,j.brake?gold:cold)
 }
 if(inFrame(pressX,450)){
   const f=n.hand%4/4,lit=lineCover(n);
   nightClock(pressX,pressY,1.19);
   clockWheel(pressX-11,pressY-135,31,f*rad);
   const x=pressX-11,y=pressY-135;
   g.beginPath();g.arc(x,y,37,-rad*.25,-rad*.015);
   g.strokeStyle=lit?cream:cold;g.lineWidth=5;g.stroke();
   line(x,y,x+Math.sin(f*rad)*38,y-Math.cos(f*rad)*38,cream,3);
   if(lit||T-n.seal<.4)shine(x,y,96,'#ffe873bd');
   if(lit)for(let i=0;i<19;i++){
     const q=(n.hand%4+i*.021)%1;
     g.fillStyle=i%3?cream:gold;
     g.fillRect(x+(i%2?1:-1)*q*(50+i*3),y-q*(137+i*4)+q*q*125,2.6,3)
   }
 }
 paintLineStreet(j);
 g.restore()
}
function linePrompt(){
 const p=hero,n=arc.journey.shift;
 if(tipTime>0||p.grip)return;
 const jump=controller?'A':wasTouch?'Jump':'Space',grab=controller?(padGuide.grab?'LB / Y':'Y'):wasTouch?'Use':'E';
 let t='';
 if(p.vine)t='Swing left or right     '+jump+'   Leap     '+grab+'   Drop';
 else if(p.y<=540&&p.x>=606&&p.x<940)t='Leap from the edge     Hold '+grab+' for the hook';
 else if(p.y===455&&p.x>2090)t='Down + '+jump+'   Drop through     Hold Down   Land softly';
 else if(p.y===860&&p.x>1900&&p.x<2690&&(arc.journey.home.t>=0||p.x>2200))t=streetClock(arc.journey.home);
 else if(arc.journey.home.t<0&&p.y>572&&p.y<=860&&p.x>1270&&p.x<2730&&!n.card&&!n.cleared){
   t=n.seen?'Speak to Paz':lineCover(n)?'The rollers cover your steps':p.sneak?'Soft steps':'Hold Down to tread softly'
 }else if(p.y>=1110)t='East stair   /   Pay window';
 if(!t)return;
 const width=t.length*12+40;
 box(480-width/2,658,width,39,'#0c1029e9','#8a7090');pix(t,480,670,2,cream)
}
function lineChart(j){
 const n=j.shift,X=x=>104+x*.195,Y=y=>175+y*.216;
 for(let i=0;i<8;i++){
   const x=X(i%4*960),y=Y(Math.floor(i/4)*720);
   g.fillStyle=arc.cells['loftway'+i]?'#21264c':'#0e1432';
   g.fillRect(x,y,184,Math.floor(i/4)?123:151)
 }
 for(const [x,b,y] of lineDecks)line(X(x),Y(y),X(b),Y(y),gold,4);
 for(let i=0;i<2;i++){
   const [x,y]=lineHooks[i],[u,v]=hookAt(i,n);
   line(X(x),Y(y),X(u),Y(v),cream,2);gem(X(u),Y(v),5,gold)
 }
 const [x,b,y]=lineLoad;
 line(X(x),Y(y),X(b),Y(y),cold,5);
 for(const [x,y,name] of [[405,510,'Mill'],[1960,455,'Pact'],[2090,860,'Clock'],[3520,500,'Pay']]){
   pix(name,X(x),Y(y)-28,2,cream)
 }
 if(j.home.at==='loftway')gem(X(j.home.x),Y(860)-6,6,gold);
 pix('Lucero',X(2574),Y(860)-28,2,gold);gem(X(hero.x),Y(hero.y)-6,8,cold);
 write(lineTask(),480,489,22,cream,'center',796)
}
