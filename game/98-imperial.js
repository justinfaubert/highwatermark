
// Gaspar tends the boy below the jetty. Two pulls from below, one reply.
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
 signalCage(632,h.six,false);
 if(h.six.strip==='in')star(1375,453,5+4*Math.sin(T*3),cream);
 g.restore()
}
function paintDogs(q){
 const count=arc.journey.home.six.cut;
 const k=settle01(clamp((clock-q.changed)/.43,0,1));
 g.save();
 // Turn the wheel around the spindle. Stay inside the original painting.
 g.translate(392,424);g.rotate((k-1)*.093);g.scale(1.11,1.11);
 g.drawImage(art.lockFaces,2,629,623,623,-392,-424,628,628);
 g.restore();
 if(count===2||count===3){
   const height=count===2?622-k*42:580-k*130;
   g.save();g.translate(313,height);g.rotate(-.08);
   g.shadowColor='#100418';g.shadowBlur=18;g.shadowOffsetY=19;
   g.fillStyle=ormolu(-70,140);g.fillRect(-283,-70,566,140);
   g.shadowBlur=g.shadowOffsetY=0;
   pix('PROOF LAMP   /   CALLE DEL AIRE',0,-58,2,'#321026','center',false);
   for(const x of [-248,248]){
     g.save();g.translate(x,-50);
     for(let j=0;j<12;j++){g.rotate(rad/12);line(0,6,0,12,'#431a20',2)}
     star(0,0,5,'#52140f');g.restore()
   }
   g.translate(0,13);stripPrint('#280d19');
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
   g.rotate(-.1);
   g.fillStyle='#271624b8';g.fillRect(-19,37,42,52);
   g.fillStyle=enamel(34,50,['#e8ad5f','#ffefb3','#daa465']);g.fillRect(-21,34,42,50);
   g.save();g.translate(0,60);g.rotate(-Math.PI/2);g.scale(.08,.13);
   stripPrint('#63342f');g.restore();gem(0,36,4,gold)
 }
 g.restore()
}

// Twin service landings. The small sun on each brake is split the same
// way as the sun on the slide at the upper station.
function signalCage(x,s,top){
 const dark='#0e0a20',edge=top?'#9d5631':'#673b22',bronze=top?'#b47735':'#92613c',light=top?'#ffe38b':'#ddab6b';
 const live=s.proof,lit=live?'#70f9ec':'#fc773a';
 g.save();g.translate(x,584);
 const metal=ormolu(-20,21);
 // Weather and local colour carry through from the landing.
 g.fillStyle='#07051c96';g.beginPath();g.ellipse(0,-2,75,5,0,0,rad);g.fill();
 g.fillStyle='#07051cbf';g.fillRect(-57,-207,114,203);
 g.fillStyle=enamel(-209,207,['#122641','#050719',live?'#18596a':'#341521','#08102a']);
 g.fillRect(-46,-205,92,195);
 const metalwork=top?'#674033':'#394951';
 // Split rear doors and a handrail inside a box a little deeper than
 // the street. Allow the shirt and cape silhouettes to read over it.
 for(const d of [-1,1]){
   g.save();g.scale(d,1);
   poly([[23,-161],[43,-180],[43,-18],[23,-34]],'#04071eb4');
   for(let u=0;u<3;u++){
     const x=42-u*8;
     line(x,-170,x,-14-u*7,metalwork,2);
     line(x-2,-170,x-2,-14-u*7,dark,3);
   }
   line(2,-169,2,-38,dark,3);line(3,-169,3,-37,metalwork,1);
   line(4,-36,23,-36,dark,4);line(23,-35,40,-15,dark,4);
   line(4,-38,23,-38,metalwork,1);line(22,-37,40,-15,metalwork,1);
   for(const y of [-63,-112]){
     line(1,y,23,y,dark,4);line(23,y,40,y+(y===-63?8:-2),dark,5);
     line(1,y-1,23,y-1,metalwork,1);line(23,y-2,40,y-2+(y===-63?8:-2),bronze,1)
   }
   for(const [i,y] of [[9,-82],[5,-133]])line(i,y,i+7,y-6,metalwork,1.2);
   g.restore()
 }
 for(let j=0;j<5;j++)line(-34-j,-33+j*4,34+j,-33+j*4,j%2?dark:metalwork,1.5);
 if(live){
   const a=clamp(local/.68,0,1);
   g.save();g.globalAlpha=.52+a*.44;
   line(-7,-149,7,-149,light,2);
   poly([[-7,-148],[7,-148],[31,-61],[-31,-61]],enamel(-149,88,['#ffc67050','#9d979b20','#13093400']));
   shine(0,-143,35,'#ff9b4082');
   g.restore()
 }
 for(const d of [-1,1]){
   g.save();g.scale(d,1);
   for(const [w,col] of [[8,dark],[5,edge],[1,light]])line(17,-164,17,-(top?298:648),col,w);
   for(let y=-207;y>-(top?294:605);y-=7)line(14,y,20,y-3,'#080d24',1.6);
   for(const [u,col] of [[56,dark],[52,edge],[49,light],[47,dark],[46,bronze],[43,dark]])line(u,-7,u,-211,col,3);
   for(let y=-202;y<-31;y+=46){
     line(49,y,51,y+12,'#ffe3a4',2);
     line(42,y,55,y,edge,7);line(42,y-2,55,y-2,light,1.3)
   }
   const gate=live?.35:1;
   for(let k=0;k<4;k++){
     const u=42-10*gate*(k+.6);
     line(u,-171,u,-13,dark,6);line(u,-171,u,-13,edge,3);line(u-1,-171,u-1,-13,bronze,1.1);
     for(let j=0;j<3;j++){
       const y=-23-j*44,v=10*gate;
       for(const b of [1,-1]){
         line(u-v*.5*b,y,u+v*.5*b,y-43,dark,3);
         line(u-v*.5*b,y,u+v*.5*b,y-43,bronze,1.2)
       }
     }
   }
   for(const [c,w] of [[dark,9],[bronze,5],[light,1.5]]){
     line(54,-212,0,-231,c,w);line(59,-203,0,-219,c,w)
   }
   poly([[48,-175],[16,-203],[51,-203]],dark);
   line(48,-179,18,-205,bronze,2);
   for(const v of [-201,-31])gem(48,v,5,bronze);
   for(let j=0;j<6;j++)line(43,-157+j*6,54,-157+j*6,j%3?bronze:dark,2);
   for(let k=0;k<16;k++){
     const px=k*3.2;
     line(px,-212+px*.34,px,-222+px*.34,edge,1.8);
     line(px+1,-218+px*.34,px+1,-222+px*.34,light,1)
   }
   for(let k=0;k<31;k++){
     const y=-44-k*4;line(47+(k%4),y,49+(k%4),y-1,k%5?'#0f102180':light,1.2)
   }
   g.restore()
 }
 for(const y of [-212,-176,-22,-10]){
   line(-57,y,57,y,dark,10);line(-56,y,56,y,edge,7);line(-55,y-2,55,y-2,light,1.4)
 }
 g.fillStyle=metal;g.fillRect(-62,-9,124,9);
 for(let k=-48;k<55;k+=9)line(k,-7,k-4,-3,dark,2);
 const lens=(r,col)=>{g.fillStyle=col;g.beginPath();g.arc(0,-194,r,0,rad);g.fill()};
 lens(29,dark);lens(26,ormolu(-222,56));lens(23,dark);
 for(let j=0;j<16;j++){
   const a=j*rad/16,u=Math.sin(a),v=Math.cos(a);
   line(u*12,v*12-194,u*20,v*20-194,j%2?edge:light,1.5)
 }
 lens(12,bronze);lens(10,dark);lens(8,lit);lens(4,light);star(-4,-198,2,cream);
 for(let k=0;k<112;k++){
   const u=(k*47%116)-58,v=[-211,-177,-23,-12][k%4]+k%7-3;
   line(u,v,u+1+(k%3),v,k%5?'#0808187a':'#ffdc7860',1.6)
 }
 if(!top){
   g.fillStyle='#28163640';g.fillRect(-57,-215,114,208);
   for(let i=0;i<22;i++){
     const u=i*21%118-59;
     line(u,-13,u+2,-13-i%6,'#39777798',1.7)
   }
 }
 if(live||top&&s.strip==='pocket')shine(0,-194,49+7*Math.sin(T*4),lit+'8e');
 if(top){
   g.fillStyle=dark;g.fillRect(-57,-127,33,45);
   g.fillStyle=ormolu(-122,35);g.fillRect(-54,-124,27,39);
   for(const dy of [-119,-115,-101,-96])line(-53,dy,-28,dy,dark,dy===-101?4:1);
   for(const dx of [-47,-35])gem(dx,-110,4,dx===-47?cold:lit)
 }
 g.restore()
}

// Same perforations in hand, on the service lamp and in the copy
// outside the diving party. Positive position travels left to right.
function stripPrint(ink){
 for(const [row,y] of [[proofCalls,-23],[proofReplies,23]])for(const i of row){
   const x=i*24-228;
   line(x,y-10,x,y+12,'#fff1c3',14);
   line(x,y-12,x,y+9,ink,13)
 }
}
function paintProof(q,s){
 const bronze='#a75526',brass='#eea748',glow='#ffe2a1',caseInk='#0e0a24';
 const read=q.read!=null,age=clock-q.read,b=q.beat;
 const slide=q.slide==null?q.i:lerp(q.from,q.i,settle01(clamp((clock-q.slide)/.13,0,1)));
 const dx=(slide-proofSeat)*24;
 const moved=abs(dx)<1,lit=read&&b>=23;
 const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,rad);g.fill()};
 const strip=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const caseMetal=enamel(0,627,['#051024','#934633','#5a221d','#0f172e','#793127','#191322']);
 strip(0,0,627,627,caseMetal);
 for(let j=0;j<940;j++){
   const x=j*77%627,y=j*j*41%627;
   strip(x,y,1+j%12,2,j%7?'#160e2852':'#ffb8605e')
 }
 for(const d of [0,1]){
   g.save();if(d){g.translate(627,627);g.rotate(Math.PI)}
   for(const [x,n,c] of [[13,21,caseInk],[13,14,bronze],[10,3,glow],[31,4,brass]]){
     line(x,0,x,627,c,n);line(0,x,627,x,c,n)
   }
   for(const x of [14,613])for(const y of [14,126,228]){
     circle(x,y,10,caseInk);circle(x,y,7,ormolu(y-7,14));line(x-4,y-4,x+4,y+4,caseInk,2)
   }
   g.restore()
 }
 // An amber answer lamp and a cold call lamp. The bezels have
 // different silhouettes so the sequence also works in greyscale.
 for(const [x,row,hue,face,name] of [[153,proofCalls,'#5ee6fc','#104170','CALL'],[474,proofReplies,'#ff9952','#6e1c27','ANSWER']]){
   const y=155,on=read&&row.includes(b),press=on?1-(age/proofStep-b):0;
   g.save();g.translate(x,y);
   for(const [r,c] of [[106,caseInk],[100,ormolu(-100,200)],[93,caseInk],[88,brass],[85,caseInk]]){
     circle(0,0,r,c)
   }
   for(let n=0;n<48;n++){
     g.rotate(rad/48);line(0,82,0,n%4?76:69,n%4?bronze:glow,n%4?2:4)
   }
   const glass=g.createRadialGradient(-12,-31,3,0,0,65);
   glass.addColorStop(0,on?'#ffffff':hue);glass.addColorStop(.2,on?'#fff6cb':face);
   glass.addColorStop(.67,on?hue:'#0b0a27');glass.addColorStop(1,on?face:hue);
   circle(0,0,64,glass);
   for(let k=0;k<7;k++)line(-37+k*12,-43,-37+k*12,43,'#f4e7a438',2);
   g.save();g.rotate(-.88+1.78*press);
   line(0,4,0,-56,caseInk,8);line(0,4,0,-56,glow,4);g.restore();
   circle(0,0,12,caseInk);circle(0,0,9,ormolu(-9,18));
   line(-51,30,51,30,caseInk,25);pix(name,0,23,2,cream);
   if(on)shine(0,0,151,hue+'ab');
   g.restore()
 }
 pix('VI',313,98,4,glow);
 // The triangular rays above and below the join spell out the adjustment.
 for(const sign of [-1,1]){
   g.save();g.translate(313+(sign===1?dx:0),225);g.scale(1,sign);
   g.beginPath();g.rect(-90,0,180,68);g.clip();
   for(let j=0;j<=10;j++){
     const a=(j*.1)*Math.PI,u=Math.cos(a),v=Math.sin(a);
     poly([[u*29-v*5,v*29+u*5],[u*(j%2?51:61),v*(j%2?51:61)],[u*29+v*5,v*29-u*5]],caseInk);
     line(u*28,v*28,u*(j%2?48:57),v*(j%2?48:57),moved?glow:brass,4)
   }
   circle(0,0,31,caseInk);circle(0,0,28,brass);circle(0,0,23,caseInk);
   circle(0,0,20,moved?'#fffeb5':sign===1?'#7ba697':'#bd7028');
   if(moved)shine(0,0,69,'#ffe77c8c');
   g.restore()
 }
 line(68,289,558,289,caseInk,11);
 line(69,288,557,288,ormolu(284,8),8);
 // Aperture and sliding brass. The foil retains the same marks after
 // the original is given away but has a visibly different surface.
 strip(0,300,627,136,caseInk);
 g.save();g.translate(313+dx,366);
 const copy=s.strip==='witness';
 strip(-286,-55,572,110,copy?enamel(-55,110,['#99663d','#f7dba1','#c29154','#fff0ce','#a26948']):ormolu(-55,110));
 for(let i=0;i<207;i++)strip((i*53)%530-279,(i*i*19)%106-53,3+i%12,1,copy?'#79372740':'#52211e48');
 line(-278,0,278,0,bronze,2);
 stripPrint(copy?'#663421':'#1d1127');
 g.restore();
 for(const x of [6,593]){
   strip(x,296,28,144,ormolu(296,144));
   for(let i=0;i<17;i++)line(x+2,300+i*8,x+26,300+i*8,caseInk,2)
 }
 if(read){
   const x=85+24*clamp(b+settle01(clamp((age/proofStep-b)*2-1,0,1)),0,20);
   line(x,288,x,448,'#110d25',5);
   for(const [row,y,hue] of [[proofCalls,343,cold],[proofReplies,389,'#ff8941']]){
     for(const tick of row)if(b>=tick){
       strip(79+24*tick,y-11,12,20,hue);
       if(b===tick)shine(x,y,53,hue+'df')
     }
     circle(x,y,14,caseInk);circle(x,y,11,brass);circle(x,y,8,row.includes(b)?cream:'#39233b')
   }
 }
 // A grained rack with a small sliding knob repeats the setting
 // below the strip, allowing backing up by single teeth.
 line(132,489,495,489,caseInk,33);line(132,489,495,489,bronze,19);
 for(let j=0;j<8;j++){
   const x=146+j*48;
   line(x,466,x,513,caseInk,8);line(x,466,x,513,brass,3)
 }
 circle(146+48*slide,489,26,caseInk);circle(146+48*slide,489,21,ormolu(468,42));
 gem(146+48*slide,489,13,moved?cold:'#ed3639');
 if(!read){pix('<',78,472,5,glow);pix('>',548,472,5,glow)}
 line(133,554,494,554,caseInk,50);
 pix(lit?'CAGE FREE':read?'LINE VI':moved?'IN REGISTER':'SLIDE',313,544,3,lit?cold:glow)
}
