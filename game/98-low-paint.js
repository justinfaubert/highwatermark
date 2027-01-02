function marineDust(n,z,ink,seed){
 const w=frameWidth()+80,s=scrollYpx*z,h=808,l=leftEdge()*z;
 g.fillStyle=ink;
 for(let i=seed;i<n+seed;i++){
   const k=i*31.721,t=T*(3+i%6)*z;
   const x=((3551*Math.sin(k)+t+12*Math.cos(k+T*.4)-l)%w+w)%w;
   const y=((7139*Math.cos(k)+t-s)%h+h)%h;
   if(scrollYpx+y<surface+44)continue;
   g.fillRect(x-40,y-44,i%7?2:4,i%5?2:3)
 }
}
function lowRelic(id,x,foot,w,tilt=0){
 const pic=seaSource('choirRelics');
 g.save();g.translate(x,foot);if(tilt)g.rotate(tilt);
 g.drawImage(pic,512*(id%3),512*Math.floor(id/3),512,512,-w/2,-w,w,w);
 g.restore()
}
function throwLine(i){
 const [x,y,r]=choirLines[i],live=hero.vine?.id===i?hero.vine:null;
 const a=live?live.theta:idleStem(hero,i),s=Math.sin(a),c=Math.cos(a);
 const knot=live?Math.min(live.len+27,r):r;
 const u=x+knot*s,v=y+knot*c,bottom=v+r-knot;
 line(x-440,y-189,x,y,'#160e24',6);line(x,y,x+520,y-210,'#190f25',5);
 line(x,y-6,x+520,y-214,'#a25b43',2);clockWheel(x,y,16,-a);
 braided(x,y+8,u,v,6);if(live)braided(u,v,u,bottom,5);
 for(let j=0;j<5;j++)line(u-7,bottom-28+5*j,u+7,bottom-31+5*j,j%2?cold:cream,4);
 shine(u,bottom,34,'#ffb34373');gem(u,bottom,9,gold)
}
function soundEdge(x,y,r,b){
 const s=choirBook().ping;if(!s)return 0;
 const lag=dist(s.x-clamp(s.x,x,r),s.y-clamp(s.y,y,b));
 if(lag>(choirGlass()?1510:960))return 0;
 return clamp(1-abs(T-s.at-lag/1470)*2.2,0,1)
}
function deepTraces(left,top,w){
 const depth=top+H*.5;
 pipework(left,top,w);
 for(const block of choirStone)if(block[2]>left-96&&block[0]<left+w+96&&block[3]>top-120&&block[1]<top+H+120)boneCourse(block);
 for(const [x,y,sign] of whirlPools){
   if(abs(left+w/2-x)>w/2+390||abs(depth-y)>800)continue;
   for(let i=0;i<100;i++){
     const r=18+i*3.1,a=sign*(i*6.19-T*342/(r+95));
     const u=x+r*Math.cos(a),v=y+r*Math.sin(a);
     line(u,v,u+sign*10*Math.sin(a),v-sign*10*Math.cos(a),i%3?'#5bd6cf87':'#edffffad',2)
   }
 }
 for(const [x,y] of choirBeds)if(abs(x-left-w/2)<w*.5+255&&abs(y-depth)<632){
   lowRelic(5,x,y+117,227,.05*Math.sin(x+T*1.6));
   const a=choirCrackle(x,y);
   if(a)for(let i=0;i<23;i++)star(x+103*Math.sin(x+i*17.2),y-123*Math.cos(i+T*2.86),3,'#ffe597b0')
 }
 for(const j of choirJets)if(j>left-155&&j<left+w+155&&top<2400){
   const bed=choirJetBed.get(j);
   lowRelic(3,j,bed+135,250);
   for(let i=0;i<135;i++){
     const h=bed-surface,f=(T*(.32+(i%9)*.037)+i*.33)%1;
     const x=j+Math.cos(52.12*i+f*2)*(16+(i%13)*7),y=bed-f*h;
     line(x,y,x+3,y-6-i%13,i%7?'#b0f5eb69':'#fff6caab',i%5?2:4)
   }
 }
 for(const b of choirBells){
   const {x,y,id}=b;if(abs(left+w/2-x)>w/2+216||abs(depth-y)>690)continue;
   const anchor=Math.max(surface,y-830);
   if(anchor===surface){
     const lip=surfaceAt(x);
     braided(x,lip,x,y-182,5);clockWheel(x,lip-5,18,T*.23)
   }else{
     // Carry each suspension to a real socket on a ledge overhead.
     const foot=choirStone.find(([l,t,r,b])=>x>l&&x<r&&b<y-245&&b>y-900);
     if(foot)braided(x,foot[3],x,y-180,5);
     else{braided(x,anchor,x,y-182,5);lowRelic(3,x,anchor+17,93)}
   }
   shine(x,y,263,'#fd662a3b');
   lowRelic(id%2,x,y+142,354);
   if(!(id%2)){
     const k=choirBook();
     if(!id&&!k.pot||k.pot===3&&k.fed!==arc.journey.home.day)bellPlate(3,x,y+50,61);
     for(let j=0;j<4;j++){const a=(T*.48+j*.25)%1;shine(x+8*Math.sin(8*a),y+38-a*76,6+a*14,"#ffe2a32e")}
   }else if(id!==5||choirBook().cracked){
     // The porthole shutter rocks, letting the lamp shine through.
     const t=Math.sin(id+arc.journey.home.t*.32);shine(x-17,y-14,47+15*t,"#ffb33e75")
   }
   shine(x,y-16,90+13*Math.sin(T*4),'#fc923652');
   if(choirBook().lodged[id])star(x,y-167,8,cold)
 }

 if(top+H>5570){
   // Only the silt line crosses the great eye. Leave the face clear.
   for(let i=Math.floor(left/7);i*7<left+w+8;i++){
     const y=5656+6*Math.sin(i*.14)+4*Math.cos(i*.47);
     g.fillStyle='#070c22';g.fillRect(i*7,y,7,145);
     g.fillStyle=i%4?'#484566':'#75697d';g.fillRect(i*7,y,7,2+i%3)
   }
   for(let i=Math.floor(left/202);i*202<left+w+100;i++){
     const a=Math.sin(i*9.2);
     g.save();g.globalAlpha=.67;lowRelic(a>.72?3:5,i*202,5679+a*12,75+44*a,.24*a);g.restore()
   }
 }
}
function lowPick(o){
 const {x,y,type}=o;
 if(type===0){
   if(y<surface){line(x,y+49,x,y+16,'#426349',4);lowRelic(5,x,y+59,44)}
   for(let i=-3;i<=3;i++){
     const bend=6*Math.sin(T*1.83+i+x);
     const end=y-16+3*abs(i);
     line(x,y+22,x+5*i+bend,end,'#5f854e',3);
     star(x+5*i+bend,end,4,i%2?'#ffec95':'#ffbc49')
   }
 }else if(type===1){
   for(const d of [-1,1]){
     g.save();g.translate(x+7*d,y);g.rotate(.57*d);
     g.beginPath();g.ellipse(0,0,10,21,0,0,rad);g.fillStyle=enamel(-21,42,['#a1d1ea','#274494','#100e30']);g.fill();
     g.strokeStyle='#6799c5';g.lineWidth=2;g.stroke();line(-4,-13,-5,-5,cream,2);g.restore()
   }
 }else if(type===2){
   for(let i=-2;i<3;i++){
     g.save();g.translate(x+i*9,y);g.rotate(i*.29);
     gem(0,4+abs(i)*3,13,'#b1c3ff');g.restore()
   }
 }else{
   g.save();g.translate(x,y+42);
   poly([[-11,-20],[-17,-31],[17,-31],[9,-20],[24,1],[19,18],[0,23],[-19,18],[-24,1]],enamel(-31,55,['#f9c16d','#361832','#9c4026','#5b2021','#170d22']));
   line(-12,-19,17,-17,gold,4);facet(0,3,11);g.restore()
 }
 shine(x,y,36,'#f1b96953');star(x+14,y+(type===3?16:-19),3+Math.sin(T*4+x)*3,cream)
}
function paintLowSea(){
 const left=leftEdge(),w=frameWidth(),top=scrollYpx;
 g.save();g.imageSmoothingEnabled=true;
 distantChoir(left,top,w);marineDust(184,.39,'#bdfff950',22);
 g.translate(-left,-top);
 if(top<2240){
   g.save();g.beginPath();g.rect(left,0,w,2240);g.clip();
   for(const [x,r,y,k] of choirTops){
     if(x>left+w+80||r<left-80)continue;
     spireStone(x,y,r-x,k);
   }
   g.restore();
   for(let i=0;i<choirLines.length;i++)if(abs(choirLines[i][0]-left-w/2)<w/2+535)throwLine(i);
   if(abs(hero.x-9530)<1240)lowRelic(2,9530,638,468);
   // Tint only the masonry under the water, preserving the bright sky.
   g.fillStyle='#05274944';g.fillRect(left,surface,w,2240-surface)
 }
 if(top+H>surface)deepTraces(left,top,w);
 paintSaltComb(left,top,w);
 callLamps(left,top,w);lowFissure(left,top,w);
 tailracePaint(left,top,w);lineWork(left,top,w);
 shoals(left,top,w);paintUnder(left,top,w);
 for(const [x,y] of [...choirDoors,[116,1830]])if(abs(hero.x-x)<1280&&x!==9510){
   lowRelic(4,x,y+84,196);shine(x,y,76,'#ebac5345')
 }
 if(choirBook().stair)lowRelic(4,8990,3130,185);
 for(const o of choirGather)if(abs(o.x-hero.x)<1070&&abs(o.y-hero.y)<780&&readyCrop(o))lowPick(o);
 if(abs(hero.x-stillEye[0])<1100&&abs(hero.y-stillEye[1])<720){
   g.strokeStyle='#cabdf599';g.lineWidth=2;
   for(let i=0;i<3;i++){g.beginPath();g.ellipse(...stillEye,41+i*7,10+deepPulse()*6+i*3,0,0,rad);g.stroke()}
 }
 g.restore()
}
function choirFront(){
 const k=choirBook(),left=leftEdge(),w=frameWidth(),top=scrollYpx;
 if(surface+70>top&&surface-70<top+720){
   for(let x=left;x<left+w;x+=4){
     const y=surfaceAt(x),a=T*3+x*.031;
     g.fillStyle='#62cdfc3e';g.fillRect(x,y,4,13+Math.cos(a)*7);
     g.fillStyle=Math.sin(a)>.36?'#fffbd2':'#86dbf3';g.fillRect(x,y,4,3);
     if(Math.cos(a*1.55)>.48)g.fillRect(x,y+18+Math.sin(a)*9,4,2)
   }
 }
 const storm=settle01((left-24300)/9400);
 if(storm&&top<surface){
   g.save();g.globalAlpha=storm*.54;
   for(let i=0;i<104;i++){
     const y=((i*289+T*723)%809)-40,x=(i*107-T*128-left*.9)%(w+51);
     if(y+top>surface)continue;
     const u=left+(x+w+51)%(w+51);
     line(u,y+top,u+3,y+top-17,'#b0deeb85',1.8)
   }
   g.restore()
 }
 if(k.ping){
   const {x,y,at}=k.ping,r=(T-at)*1470;
   if(r>=0){
     g.save();g.globalAlpha=clamp(1-r/(choirGlass()?1510:960),0,1);
     for(const n of [1,.97,.9]){
       g.strokeStyle=n===1?'#d3feeb':'#95f4f886';g.lineWidth=n===1?3:1.5;
       g.beginPath();g.arc(x,y,r*n,0,rad);g.stroke()
     }
     g.restore()
   }
 }
 saltVoices(left,top,w);
 if(worn('reservoir')&&hero.wet){
   const x=hero.x-27*hero.face,y=hero.y-65;
   clockWheel(x,y,10,-T);shine(x,y,18,'#eaab6c5c')
 }
 g.save();g.translate(left,top);
 marineDust(99,1.2,'#bdefff7a',177);
 const d=settle01((top-2950)/620),b=settle01(1-k.breath);
 if(d||b){
   const a=hero.x-left,h=hero.y-top-65;
   const f=g.createRadialGradient(a,h,110,a,h,730-334*b);
   f.addColorStop(0,'#02071c00');f.addColorStop(1,'rgba(0,3,19,'+Math.min(.96,d*.47+.65*b)+')');
   g.fillStyle=f;g.fillRect(0,0,w,H)
 }
 g.restore()
}
function choirLinks(){
 if(onDock()){
   clockWheel(3725,1840,53,T*.2);shine(3725,1840,76,'#1687a88f');
   for(let j=0;j<3;j++)star(3690+j*33,1760+22*Math.sin(j+T),6,cream)
 }
 const k=arc.journey.choir;if(!k)return;
 if(place==='patio'&&k.rose)clockWheel(1008,533,32,T*.02);
 if(place==='shore'&&k.east)clockWheel(594,543,26,.1);
 if(place==='assay'){
   if(k.letter===2)shine(480,465,69,'#ffc29052');
   if(k.bag.some(Boolean)||k.letter===1)star(480,475,6,gold)
 }
 if(place==='supper'&&k.supper){
   for(let x of [955,972]){gem(x,477,7,cold);shine(x,477,15,'#2bacff4e')}
 }
}
function callLamps(left,top,w){
 const k=choirBook();
 for(const [i,x] of highLamps.entries()){
   if(abs(x-left-w/2)>w/2+116||top>380)continue;
   const on=k.stops&(1<<i),y=on?148:259;
   line(x,107,x,332,'#120f26',11);line(x-3,107,x-3,332,'#b48b69',3);
   braided(x,122,x-41,y+1,4);clockWheel(x,114,18,T*.14);
   pilotLamp(x-41,y+6,on,1.13);
   if(on){shine(x-41,y+7,93,'#ff9108c8');star(x-42,y+6,11,cream)}
   else star(x-42,y+9,5,cold)
 }
 if(k.wind&&left+w>=45700){
   braided(45965,0,45965,745,6);braided(46015,0,46015,745,6);
   for(let j=30;j<745;j+=34)line(45960,j,46020,j,'#f1c585',5)
 }
}
