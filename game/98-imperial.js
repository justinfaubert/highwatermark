
// Gaspar is tied to a man below the jetty. Two pulls from below, one reply.
// The same phase drives the taut line, his grip and the capstan sound.
function lockTick(h,dt){
 if(onDock()&&flags.divingMain)reliefPulse(dt);
 if(onDock()&&abs(hero.x-563)<499){
   for(const k of [1.13,1.49,2.29]){
     if((T-k)%8.4<dt&&T>=k)SFX.play(k>2?'chair':'latch',{side:clamp((563-hero.x)/500,-.8,.8)})
   }
 }
 if(place==='sixth'&&T%6<dt)beep('latch')
}
function dockMen(){
 const s=arc.journey.home.six;
 if(leftEdge()<1030){
   const t=T%8.4,near=abs(hero.x-563)<133;
   const cel=(t>1.13&&t<2.28)?2:t>2.28&&t<2.72?0:near?2:t>3.7&&t<6?1:0;
   const pull=t>1.13&&t<1.36||t>1.49&&t<1.82||t>2.28&&t<2.59;
   const ax=cel?598:581,ay=cel?1099:1080;
   g.save();g.imageSmoothingEnabled=true;
   g.fillStyle='#0f042999';g.beginPath();g.ellipse(561,1159,50,6,0,0,rad);g.fill();
   for(const [size,color] of [[4,'#2f0f1f'],[1.6,'#f6ad5e']]){
     g.strokeStyle=color;g.lineWidth=size;
     g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(744,pull?1090:1164,852,1127);
     g.quadraticCurveTo(913,1127,990,1159);g.lineTo(1001,1444);g.stroke()
   }
   g.drawImage(art.haulyard,cel*512,0,512,508,481,997+Math.sin(T*3),165,166);
   if(s.strip==='witness')for(let i=0;i<11;i++){
     g.save();g.translate(650+16*i,1115+i%2*3);g.rotate(.07*Math.cos(T*5+i));
     g.fillStyle='#ffe0ab';g.fillRect(-6,-1,13,24);
     for(let j=0;j<4;j++)line(-4,5+j*3,4-j,5+j*3,'#844022',1);
     g.restore()
   }
   g.restore()
 }
 if(leftEdge()+frameWidth()>2830){
   pressureGrate();
   for(let i=0;i<2;i++)if(s.rakers&(1<<i)){
     const e=list.find(o=>o.raker===i+1),x=e?.x??(i?3578:3140);
     for(let j=0;j<25;j++){
       g.fillStyle=j%3?'#540d26c9':'#be3332';g.fillRect(x+Math.sin(j*89)*74,1159+j%7,4+j%9,j%3+1)
     }
     g.save();g.translate(x,1159);g.rotate(.13+i*.5);
     line(-64,5,56,-5,'#0a0a28',6);line(-59,4,54,-5,'#c8deee',2);line(-27,-4,-25,10,gold,4);g.restore()
   }
   g.save();g.translate(3654,1159);
   g.imageSmoothingEnabled=true;g.drawImage(art.foundry,-86,-158,170,170);shine(-3,-28,38+Math.cos(T*8)*3,'#ff773572');
   if(s.rakers===3){shine(-10,-120,67,'#ffd16374');star(-10,-120,8+3*Math.sin(T*6),cream)}
   g.restore()
 }
}
function paintSix(h){
 const x=leftEdge();
 g.save();g.translate(-x,0);g.imageSmoothingEnabled=true;
 g.drawImage(art.sixth,0,0,1868,642,0,0,1600,584);
 g.drawImage(art.sixth,0,642,1868,200,0,584,1600,136);
 for(const l of [395,1453])shine(l,l===395?438:430,79+7*Math.sin(11*T+l)+3*Math.cos(17*T),'#ff802748');
 for(let i=0;i<34;i++){
   const p=(i*.388+T*(1.38+i%3*.085))%1;
   const u=876+i%5*3+Math.sin(3*i)*9+(i%2)*219;
   line(u,487+p*70,u,491+p*70+p*8,i%3?'#64b9d564':'#ffe3b677',1.2);
   line(u-7*p,566+6*p,u+14*p,566+6*p,'#62cef572',1)
 }
 for(let j=0;j<75;j++){
   const x=(j*157+T*12)%1600,y=(j*371+T*(5+j%4))%550;
   g.fillStyle=j%4?'#ace9ef52':'#ffda9375';g.fillRect(x,y,1+j%2,1+j%3)
 }
 for(let i=0;i<33;i++){
   const y=642+i*2.28,z=3+Math.cos(T*2+i)*3;
   g.drawImage(art.sixth,9,732+i*3,1845,2,z,y,1594,1.7)
 }
 if(h.six.strip==='in')star(1375,453,5+4*Math.sin(T*3),cream);
 g.restore()
}
function paintDogs(q){
 const count=arc.journey.home.six.cut;
 const k=settle01(clamp((clock-q.changed)/.43,0,1));
 const flash=count===2;
 g.save();
 const s=1+(1-k)*.07;
 g.translate(313,313);g.scale(s,s);
 if(!flash)g.rotate((k-1)*.115);
 g.drawImage(art.lockFaces,flash?629:2,629,623,623,-314,-314,628,628);
 g.restore();
 if(count===3){
   g.save();g.translate(313,616-k*149);g.rotate(-.12);
   g.fillStyle=ormolu(-47,90);g.fillRect(-285,-47,570,90);
   for(let j=0;j<2;j++)for(let i=0;i<(j?27:18);i++){
     const x=i*20-264,y=-24+j*39;
     g.fillStyle='#1f0c29';g.fillRect(x,y,8,j?12:16);
     line(x,y,x+8,y,'#f9eeae',1)
   }
   g.restore()
 }
}
function lockChart(h){
 const b=h.six;
 for(const x of [263,704])for(let i=0;i<3;i++)line(x-10+i*10,385,x-10+i*10,243,'#56c4ea',3);
 line(143,311,818,311,'#335780',2);
 for(const [s,x,y] of [['Gaspar',151,244],['Hulk',480,208],['Foundry',809,244],['Pump',263,384],['Pump',704,384],[visited.includes('sixth')?'Lock VI':'?',841,437]]){
   cartouche(x-78,y-22,156,44,place==='sixth'&&x===841);
   pix(s,x,y-6,2,cream)
 }
 if(onDock())gem(110+hero.x*.19,146+hero.y*.13,10,gold);
 pix(b.strip==='pocket'?'Brass in hand':'West to the plaza',480,434,2,cold);
 write(lockTask(h),480,490,21,cream,'center',790)
}

// The second man keeps his fire lane. He moves in once he has no one
// left to cover. A lunge commits even if the runner crosses his shoulder.
function rakerWatch(e,ax,dy,dt){
 e.x=clamp(e.x,2920,3780);
 if(abs(dy)>322||hero.x<2520){
   if(e.phase!=='idle')setPhase(e,'idle',.42);
   e.cool=.42;e.volley=false;e.vx=0;return true
 }
 if(e.phase!=='idle'||e.broken>0||e.stun>0||abs(e.recoil)>.5)return false;
 const other=list.find(b=>b!==e&&!b.dead);
 if(!other)return false;
 if(e.raker===2&&ax>193&&hero.x<other.x){
   e.face=-1;
   e.x+=dt*clamp(other.x+312-e.x,-124,146);
   const blocking=other.phase==='wind'||other.phase==='rush';
   if(ax<580&&e.cool<=0&&!blocking)returnFire(e,.66);
   return true
 }
 if(e.raker===1&&ax>212&&hero.x<e.x&&e.x>2940){
   e.face=-1;e.vx=192;e.x-=dt*192;return true
 }
 return false
}
// The west scour and the eastern relief valve are the same pressure circuit.
// A wet boot can ride a vent. The watch in iron soles has to absorb the blow.
const grateX=3310;
function reliefPulse(dt){
 if(abs(hero.x-grateX)>680||hero.y>1350||hero.y<520)return;
 const t=T%5.6;
 if(t>=4.08&&t<4.08+dt)beep('haul');
 if(t>=4.88&&t<4.88+dt){
   beep('breaker');shake=5;
   for(const e of list)if(!e.dead&&abs(e.x-grateX)<105){
     e.shield=0;e.broken=1.42;e.vx=0;e.volley=false;
     e.openUntil=T+.79;setPhase(e,'rest',.83);
     damageFoe(e,3,true,'water');
     ring(e.x,e.y,91,cold,.27)
   }
   if(hero.ground&&abs(hero.x-grateX)<93){
     hero.vy=-1140;hero.ground=false;hero.air=0;hero.launchAt=hero.reboundAt=T;hero.tuck=.32;
     hero.inv=Math.max(hero.inv,.22)
   }
 }
}
function pressureGrate(){
 const t=T%5.6,s=flags.divingMain?settle01(clamp((t-3.8)/1.08,0,1)):0;
 g.save();g.translate(grateX,1157);
 line(-99,0,99,0,'#090d24',11);
 for(let i=-9;i<=9;i++)line(i*10-2,4,i*10+3,-5,i%3?dim:gold,5);
 if(s&&hero.y<1350&&hero.y>520){
   const u=clamp((t-4.88)/.72,0,1);
   g.globalAlpha=s*(1-u);
   shine(0,0,145,'#3fe7ff91');
   for(let i=0;i<41;i++){
     const q=(T*(1+i%5*.32)+i*.789)%1,x=91*Math.sin(i*339);
     const y=-q*(s*42+441*Math.sin(Math.PI*u)**.58);
     line(x,y,x,y-1-u*148,i%2?'#73dfff':'#d6f9ff',1+i%3)
   }
 }
 g.restore()
}
function quaySign(h){
 g.save();g.translate(835,546);
 // Tall bollards are the same ones at the foot of these steps.
 for(const x of [-58,58]){
   line(x,-18,x,77,'#1e1431',9);
   line(x-1,-15,x-1,72,ormolu(-22,90),5);
   gem(x,-17,6,gold)
 }
 g.rotate(.018*Math.sin(T*4));
 cartouche(-70,-12,140,41,false,'#f7b153');
 pix('ARSENAL',0,1,2,cream);
 for(let i=0;i<3;i++)line(-15+10*i,41+i*5,-5+10*i,41+i*5,'#e7c492',3);
 if(h.six.strip==='witness'){
   g.rotate(-.1);g.drawImage(art.lockFaces,677,649,414,522,-23,33,40,51)
 }
 g.restore()
}
