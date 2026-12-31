// Five depths, four moving distances. The bed and the great eye belong
// to a single location. A traveller can use the eye as a bearing.
function lowHorizon(pic,width,scroll,y,opacity=1){
 if(opacity<=0)return;
 g.save();g.globalAlpha=opacity;
 for(let i=Math.floor(scroll/width);i*width<scroll+frameWidth();i++){
   g.save();g.translate(Math.round(i*width-scroll)+(i%2?width:0),Math.round(y));
   if(i%2)g.scale(-1,1);
   g.drawImage(pic,0,0,width,width/2);g.restore()
 }
 g.restore()
}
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
function distantChoir(left,top,width){
 const center=top+360,level=surface-top;
 g.fillStyle='#070e2a';g.fillRect(0,0,width,H);
 if(level>-90){
   const edge=clamp(level*.32+200,89,848);
   const storm=settle01((left-24300)/9400);
   lowHorizon(art.choirDusk,2060,left*.173+320,edge-890);
   if(storm&&art.choirEast)lowHorizon(art.choirEast,2060,left*.123-526,edge-816,storm);
   if(edge<level){
     // Carry the moving water below the horizon to the near lip.
     const air=level-edge;
     const far=storm>.65&&art.choirEast?art.choirEast:art.choirDusk;
     for(let i=0;i<air+82;i+=5){
       const u=i/(air+82);
       const x=(left*.16+179+Math.sin(T*1.62+i)*u*9)%368;
       g.drawImage(far,x,(far===art.choirEast?707:768)+Math.floor(111*u),1390,2,0,edge+i,width,6)
     }
   }
 }
 if(level>798)return;
 g.save();g.beginPath();g.moveTo(-8,H+3);
 for(let i=-8;i<=width+8;i+=4)g.lineTo(i,surfaceAt(i+left)-top);
 g.lineTo(width+8,H+3);g.clip();
 const depth=clamp((center-2040)/460,0,1),dark=settle01((center-2960)/790);
 const eye=settle01((center-4420)/520)*settle01((4170-abs(left+width/2-stillEye[0]))/1520);
 if(depth<1)lowHorizon(art.choirReef,2120,left*.218+140,clamp(level-31,-335,720));
 if(depth>0&&dark<1)lowHorizon(art.choirNave,2220,left*.24+175,clamp(-162+(2530-center)*.27,-384,0),depth);
 if(dark>0)lowHorizon(art.choirVault,2460,left*.188,clamp(-189+(4050-center)*.28,-490,0),dark);
 if(eye){
   const scale=1.11,bx=width/2-(left+width/2-stillEye[0])*.24-774*scale;
   const by=clamp(379-308*scale+(stillEye[1]-center)*.29,-251,0);
   g.save();g.globalAlpha=eye;g.drawImage(art.choirAbyss,bx,by,1774*scale,887*scale);
   const a=bx+774*scale,b=by+307*scale;
   // The point in that pit moves by less than the breadth of a pupil.
   const glint=settle01((deepPulse()-.44)*2.6);
   g.globalAlpha=glint*eye;star(a+clamp((hero.x-stillEye[0])*.03,-13,13),b,4,'#e5faff');
   g.restore()
 }
 const dimmer=clamp(.14+depth*.23+dark*.085-eye*.32,0,.56);
 g.fillStyle='rgba(3,10,32,'+dimmer+')';g.fillRect(0,0,width,H);
 if(center<3400)for(let i=0;i<9;i++){
   const x=((i*261-left*.27)%2260+2260)%2260-240;
   const dx=121+56*Math.sin(i+T*.3);
   poly([[x,0],[x+23+i%3*35,0],[x-dx+132,H],[x-dx,H]],i%3?'#4ae8e611':'#f3efff0c')
 }
 g.restore()
}
function lowRelic(id,x,foot,w,tilt=0){
 const pic=art.choirRelics;if(!pic)return;
 g.save();g.translate(x,foot);if(tilt)g.rotate(tilt);
 g.drawImage(pic,512*(id%3),512*Math.floor(id/3),512,512,-w/2,-w,w,w);
 g.restore()
}
function spireStone(x,y,w,k){
 const left=[23,336,644,952][k],width=[280,275,273,281][k];
 const s=w/width;
 g.save();g.translate(x,y);g.scale(s,s);
 if(k===2){
   g.drawImage(art.choirLands,612,136,320,155,-32,104,320,155);
 }
 g.drawImage(art.choirLands,left,26,width,1204,0,-6,width,1204);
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
function boneCourse(block){
 const [x,y,r,b]=block,w=r-x,h=b-y;
 if(!solidChoir(block))return;
 const f=soundEdge(x,y,r,b),odd=block===choirWall||block===choirGate;
 // The black core blocks passage. The uneven sill overhangs it by a
 // handful of pixels. Only a sounding draws the flat collision line.
 const img=art.choirLintel;
 const slot=odd?1:w<h||y>3900?2:0;
 const [sy,hh]=[[6,221],[263,307],[592,272]][slot];
 g.save();g.translate(x,y);
 if(w<h){g.translate(0,h);g.rotate(-Math.PI/2)}
 const d=Math.min(w,h),len=Math.max(w,h),times=Math.max(1,Math.round(len/(5.9*d)));
 g.fillStyle='#0a142bf2';g.fillRect(6,12,len-12,d-15);
 for(let i=0;i<times;i++){
   const sw=clamp(hh*len/(d*times),400,1774),tw=len/times;
   g.drawImage(img,(1774-sw)/2,sy,sw,hh,i*tw-7,-d*.11,tw+14,d*1.15)
 }
 if(f){
   g.globalAlpha=f;g.strokeStyle=odd?gold:cold;g.lineWidth=5;g.strokeRect(0,0,len,d)
 }
 g.restore();
 if(odd)for(let a=y+65;a<b;a+=122)clockWheel((r+x)/2,a,30,-a)
}
function deepTraces(left,top,w){
 const depth=top+H*.5;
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
 for(const block of choirStone)if(block[2]>left-12&&block[0]<left+w+12&&block[3]>top-12&&block[1]<top+H+12)boneCourse(block);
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
   g.drawImage(art.choirRelics,1223,715,130,116,x-21,y-20,42,38)
 }else if(type===2){
   for(let i=-2;i<3;i++){
     g.save();g.translate(x+i*9,y);g.rotate(i*.29);
     gem(0,4+abs(i)*3,13,'#b1c3ff');g.restore()
   }
 }else{
   g.drawImage(art.choirRelics,893,393,77,65,x-33,y+16,66,56)
 }
 shine(x,y,36,'#f1b96953');star(x+14,y+(type===3?16:-19),3+Math.sin(T*4+x)*3,cream)
}
function paintLowSea(){
 const left=leftEdge(),w=frameWidth(),top=scrollYpx;
 g.save();g.imageSmoothingEnabled=true;
 distantChoir(left,top,w);marineDust(184,.39,'#bdfff950',22);
 g.translate(-left,-top);
 if(top<2340){
   for(const [x,r,y,k] of choirTops){
     if(x>left+w+80||r<left-80)continue;
     spireStone(x,y,r-x,k);
   }
   for(let i=0;i<choirLines.length;i++)if(abs(choirLines[i][0]-left-w/2)<w/2+535)throwLine(i);
   if(abs(hero.x-9530)<1240)lowRelic(2,9530,638,468);
   // Tint only the masonry under the water, preserving the bright sky.
   g.fillStyle='#05274956';g.fillRect(left,surface,w,2350-surface)
 }
 if(top+H>surface)deepTraces(left,top,w);
 callLamps(left,top,w);
 lineWork(left,top,w);
 shoals(left,top,w);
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
   g.drawImage(art.choirLands,100,140,120,167,x-65,y-25,47,66);
   if(on){shine(x-41,y+7,93,'#ff9108c8');star(x-42,y+6,11,cream)}
   else star(x-42,y+9,5,cold)
 }
 if(k.wind&&left+w>=45700){
   braided(45965,0,45965,745,6);braided(46015,0,46015,745,6);
   for(let j=30;j<745;j+=34)line(45960,j,46020,j,'#f1c585',5)
 }
}
