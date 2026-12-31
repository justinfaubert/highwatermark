// Ground planes are aligned to the painted decks. The movement of the
// water, the ferry and the things people leave on the quay happens in play.
function bellWindows(t){
 // Each supper lamp is only three pixels across from the far quay.
 // One stays on through the night. The second waits for a guest.
 for(let i=0;i<(t.cup===4?2:1);i++){
   const x=1126+9*i,y=366
   const glow=.76+.16*Math.sin(T*4.5+i)+.08*Math.sin(T*11.7+4*i)
   shine(x,y,10*glow,'#ffa64d9c')
   g.fillStyle='#ffb341';g.fillRect(x-1,y-2,3,5)
   g.fillStyle='#fff8cc';g.fillRect(x,y-1,1,3)
   for(let j=0;j<11;j++){
     g.fillStyle=j%3?'#fb925c87':'#ffe7a89a'
     g.fillRect(x+Math.round(2*Math.sin(T*3+j))-1,385+j*3,1+(j%4),1)
   }
 }
}
function paintLiria(){
 const cam=leftEdge();
 const t=arc.liria;
 g.save();g.imageSmoothingEnabled=true;
 if(place==='loft'){paintLoft();g.restore();return}
 if(place==='shore'){g.translate(0,-scrollYpx);outerSea(t);shoreDeep();g.restore();return}
 if(place==='liria')g.drawImage(art.liria,-cam,-14,1920,770);
 else g.drawImage(art.lowerBell,0,0,W,750);
 g.imageSmoothingEnabled=false;
 const street=place==='liria';
 // Sea glitter and intermittent lantern flies, concentrated over water.
 for(let i=0;i<91;i++){
   const k=T*(.9+i%4)+i*32;
   if(Math.sin(k)<.35)continue;
   const x=street?681+(i*163%601)-cam:i*97%378;
   const y=street?392+(i*197%161):480+i*73%81;
   g.fillStyle=i%4?'#bfefff89':'#ffca7091';g.fillRect(Math.round(x+4*Math.sin(k)),y,3+i%8,1)
 }
 if(street){
   g.translate(-cam,0);bellWindows(t);quayLife(t);drawLiriaFerry(960,558);drawSaltMooring();
   if(t.net){
     for(let i=0;i<10;i++){
       let u=1620+i*14,v=440+Math.round(36*Math.sin(i*.35));
       line(u,v,u+12,v+Math.sin(T+i*.31)*3,'#57102e',7);
       line(u,v-2,u+12,v-2+Math.sin(T+i*.31)*3,'#ff5959',3)
     }
   }
   cobblerBox(t.picked);
 }else{
   kitchenLife(t);
   if(arc.journey?.home?.room.signal){
     const beat=T%4.6,flash=Math.min(abs(beat-.37),abs(beat-1.1))<.21;
     shine(144,246,flash?68:33,flash?'#fff298d5':'#ffa12487')
   }
   // A little cream sail over the actual entrance to the loft.
   line(803,453,803,495,ink,5);line(803,453,803,495,gold,2);
   const tip=824+Math.sin(T*3)*2;
   poly([[806,456],[tip,479],[806,483]],ink);
   poly([[807,461],[tip-4,478],[807,480]],cream);
   poly([[799,466],[799,482],[787,480]],gold);
   poly([[785,484],[826,484],[818,490],[791,490]],ink);
   line(790,486,820,486,gold,2);
   shine(475,568,69+Math.sin(T*11)*6,'#ff621445');
   for(let i=0;i<10;i++){
     let a=(i/10+T*.47)%1;g.globalAlpha=(1-a)*.4;
     g.fillStyle='#fffabb';g.fillRect(Math.floor(478+10*Math.sin(i+T*2)),Math.floor(500-a*72),i%3+2,6)
   }
   g.globalAlpha=1;
   if(t.cup>=3){
     g.fillStyle='#302047';g.fillRect(560,516,38,10);g.fillRect(566,525,26,5);
     g.fillStyle='#cef2f7';g.fillRect(562,518,34,6);g.fillRect(568,524,22,4);
     g.fillStyle='#3984a7';g.fillRect(564,517,29,3);
     for(let i=0;i<(t.cup===4?17:5);i++){
       const a=(i/17+T*.3)%1;
       g.globalAlpha=1-a;star(Math.round(585+12*Math.sin(T+i)),503-a*99,i%2+1,cold)
     }
   }
   if(t.batch==='jar'){
     g.fillStyle='#361637';g.fillRect(495,499,25,33);g.fillStyle='#f25f16';g.fillRect(497,505,21,24);
     g.fillStyle='#ffea9d';g.fillRect(494,499,26,5);g.fillRect(501,509,4,14)
   }
 }
 g.restore()
}
function liriaPeople(){
 const t=arc.liria;
 if(place==='loft')return loftPeople();
 function citizen(id,x,dir){
   g.fillStyle='#0d061ca3';g.beginPath();g.ellipse(x,583,31,5,0,0,rad);g.fill();
   const speaker=mode==='talk'?lines[0][0]:mode==='choice'?liriaChoice.title:'';
   const cat=t.cat?.at===place?t.cat:null;
   const watching=id==='inez'&&cat?.act==='thread'||id==='alma'&&cat?.act==='bowl'||id==='nico'&&cat?.act==='walk'&&abs(x-cat.x)<97;
   const face=watching&&!speaker?Math.sign(cat.x-x)||dir:abs(hero.x-x)<176?Math.sign(hero.x-x)||dir:dir;
   drawLirian(id,x,584,face,speaker.toLowerCase()===id,watching&&!speaker?cat:null)
 }
 if(place==='liria'){
   if(flags.redTin==='home')drawBakehouse();
   citizen('nico',1325,-1);peanutActor(t)
 }else if(place==='lowerBell'){
   citizen('alma',338,1);citizen('inez',712,-1);
   peanutActor(t);
   if(t.cup===4){
     // Mara and Alma are sisters. The tide keeps catching the hem.
     g.save();g.globalAlpha=.81+Math.sin(T*3)*.065;
     drawMara(202,583+Math.sin(T*2)*3,mode==='talk'&&lines[0][0]==='Mara');
     g.restore();shine(202,516,84,'#50cbff52');
     for(let i=0;i<26;i++){
       const x=173+(i*137)%51;g.fillStyle=i%2?'#8af6ffad':'#d4ffff79';g.fillRect(x,582-(T*45+i*77)%139,5+i%11,1)
     }
   }
 }
}
function drawCup(x,y,full){
 g.save();g.translate(Math.round(x),Math.round(y));
 for(const [w,col]of [[7,ink],[3,'#cee0f8']]){
   g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(11,-11,7,0,rad);g.stroke()
 }
 g.fillStyle=ink;g.fillRect(-13,-23,26,24);
 g.fillStyle='#6388c8';g.fillRect(-11,-21,22,20);
 g.fillStyle='#fbf0c1';g.fillRect(-10,-21,16,18);
 g.fillStyle='#084183';g.fillRect(-10,-14,20,4);
 g.fillStyle=full?cold:'#37264b';g.fillRect(-10,-21,20,4);g.fillStyle=ink;g.fillRect(-5,-23,4,6);
 g.restore()
}
// Bright pinpoints in the open sea painting, in screen coordinates.
const seaStars=[
 [22,22],[141,26],[280,41],[291,68],[451,70],[541,63],[649,61],[737,8],[818,28],[930,10],
 [23,88],[143,135],[275,94],[379,155],[469,92],[572,148],[659,127],[700,91],[802,104],[934,136],
 [48,221],[140,176],[259,159],[330,178],[389,229],[487,200],[608,221],[673,193],[780,159],[922,208]
];
function seaRipples(img){
 const w=img.width,h=img.height;
 for(let y=409;y<715;y+=4){
   const dx=Math.round((1+(y-409)*.016)*Math.sin(y*2.1+T*.95)*Math.sin(T*1.1+y*.35));
   if(dx)g.drawImage(img,0,y*h/H,w,3*h/H,dx,y,W,3)
 }
}
function outerSea(t){
 const reveal=t.cup<2?0:clamp((T-t.reveal)/3.1,0,1);
 const a=reveal*reveal*(3-2*reveal);
 // Keep the horizon still through the turn. Both seas share a swell.
 if(a<1){
   g.drawImage(art.openSea,0,0,W,H);
   for(const [x,y] of seaStars){
     const k=Math.sin(x+T*(1.1+y%7*.23))*Math.cos(y+T*.78);
     g.globalAlpha=Math.abs(k)*.76;
     g.fillStyle=k<0?'#03051b':'#f4faff';g.fillRect(x,y,1,1)
   }
   g.globalAlpha=.39;seaRipples(art.openSea);
   // Break the reflections under the lighthouse and the five boats.
   g.fillStyle='#ffce7a';
   for(const x of [39,55,120,156,405,864,915])for(let j=0;j<10;j++){
     const k=Math.sin(x+T*2.5-j*1.7)*Math.sin(T*.83+j*.4);
     if(k<=0)continue;
     g.globalAlpha=k*(.77-j*.069);
     const dx=Math.round((1+j*.32)*Math.sin(x+j*4+T*1.2));
     g.fillRect(x+dx-1,409+4*j+Math.floor(j*j*.45),2+(j>>2),1)
   }
   g.globalAlpha=1
 }
 if(a){
   g.globalAlpha=a;g.drawImage(art.vesper,0,0,W,H);
   eyelidWindows(t,a);
   g.globalAlpha=a*.39;seaRipples(art.vesper);
   shine(425,219,19*(1+.16*Math.cos(T*.83)),'#ffac537d')
 }
 g.globalAlpha=1;g.imageSmoothingEnabled=false;headland();
 // An upside-down second town, lit under the pier.
 if(a){
   g.save();g.translate(0,720);g.scale(1,-1);
   const town=art.liria;
   for(let i=0;i<106;i++){
     const p=i/106,dx=Math.round(Math.sin(i*1.3+T)*Math.cos(T*1.62-i*.3)*6);
     g.globalAlpha=a*.24*Math.sin(p*3.14)**1.5;
     g.drawImage(town,0,p*town.height,town.width,town.height/106,dx,i*3,W,3)
   }
   g.restore()
 }
 for(const x of [123,349,575,801]){
   g.fillStyle='#09091c';g.fillRect(x,584,29,136);
   g.fillStyle='#463951';g.fillRect(x,584,5,135);g.fillRect(x+18,584,2,125);
   line(x+14,658,x+89,589,'#0c0918',17);line(x+16,651,x+82,591,'#423349',3)
 }
 g.fillStyle='#07091a';g.fillRect(104,584,856,27);
 for(let i=0;i<20;i++){
   const x=106+i*45;
   g.fillStyle=i%2?'#443951':'#302940';g.fillRect(x,585,44,13);
   g.fillStyle='#a596a5';g.fillRect(x,584,43,3);g.fillStyle='#16152b';g.fillRect(x+12,589,27,3)
 }
 for(let i=0;i<5;i++){
   const x=107+220*i;
   g.fillStyle='#0b0818';g.fillRect(x,540,15,45);g.fillStyle='#917680';g.fillRect(x,540,3,45);
   g.fillStyle='#b6a1a4';g.fillRect(x-1,540,17,4);
   for(let j=0;j<3;j++){g.fillStyle='#88604c';g.fillRect(x-2,548+j*6,19,3)}
   for(let j=0;j<44;j++){
     let y=555+20*Math.sin(j/44*3.14);g.fillStyle='#141020';g.fillRect(x+15+j*5,Math.round(y),5,4)
   }
 }
 if(t.dipping){
   const level=tideHeight(t),y=684-77*level;
   g.fillStyle='#523637';g.fillRect(107,581,16,136);
   for(let i=0;i<7;i++)line(106,610+12*i,114,610+12*i,'#d0a489');
   line(104,612,151,612,cream,4);
   const col=tideReady(t)?cream:cold;
   for(let i=0;i<89;i++){
     g.globalAlpha=clamp((88-i)/46,0,1);
     const x=i*3,dy=Math.round(y+2*Math.sin(i*.21+T*5)+.0015*(x-100)**2);
     g.fillStyle=col;g.fillRect(x,dy,3,3);g.fillStyle='#2588a589';g.fillRect(x,dy+3,3,720-dy)
   }
   g.globalAlpha=1;line(111,551,68,y+5,'#b5c6cd',2);shine(69,y,54,tideReady(t)?'#ffd767ad':'#49c9ff6a');
   drawCup(67,y+12,true);
   if(tideReady(t))star(67,y-17,9,cream)
 }else if(t.cup===4)for(let i=0;i<19;i++)star(97+16*Math.sin(T+i),585-(T*60+i*49)%78,2,cold)
}
// The fruit box sits on a narrow iron balcony bolted into the shop.
// The broader landing spans the steps. Its outboard pier is load bearing.
function quayBalcony(x,y,w){
 const stair=y===412,half=w/2;
 g.save();g.translate(x,y);
 const d=(u,v,a,b,t)=>{g.fillStyle=t;g.fillRect(u,v,a,b)};
 const dark='#1a1035',shadow='#3e2d5b',lilac='#806b92',white='#fff4cd';
 if(stair){
   const h=584-y;
   // Dressed stone with a wet foot, not another climbable wall.
   d(61,7,24,h-7,dark);
   for(let j=14;j<h-5;j+=16){
     const l=j%32===14?0:1;
     d(62+l,j,21-l,15,'#67557e');d(66+l,j,15-l,14,'#9784ae');
     d(69,j,12,14,'#c0b4d1');d(73,j,7,13,'#d7c8dc');
     d(66+l,j,17-l,1,'#e7def0');d(80,j+2,2,9,'#fae6c9');
     d(63,j+13,4,2,shadow);d(72,j+11,4,1,'#ab98ba')
   }
   for(const [top,width] of [[12,35],[19,30],[h-23,27],[h-18,30],[h-10,34]]){
     const l=73-Math.floor(width/2);
     d(l,top,width,9,dark);d(l+1,top+1,width-2,6,lilac);
     d(l+6,top+1,width-8,4,'#b9a5c9');d(l+3,top+1,width-5,1,'#f3cbaf');
     d(l+1,top+7,width-1,1,shadow)
   }
   d(56,h-4,34,4,shadow);d(63,h-3,26,1,lilac)
 }
 function brace(u,dir,n){
   g.save();g.translate(u,10);g.scale(dir,1);
   d(-4,0,8,n+1,dark);d(-2,1,3,n-2,'#8d4a38');d(0,3,1,n-6,'#f4b251');
   for(const [size,t] of [[6,dark],[3,'#9d5331'],[1,'#ffc44c']]){
     g.strokeStyle=t;g.lineWidth=size;g.beginPath();
     g.moveTo(1,n-4);g.quadraticCurveTo(3,12,n+9,3);
     g.moveTo(4,4);g.bezierCurveTo(2,24,25,17,18,8);g.quadraticCurveTo(11,3,11,11);g.stroke()
   }
   for(const i of [6,n-4]){d(-2,i-2,5,5,dark);d(-1,i-1,3,3,'#cd7c42');d(-1,i-1,2,1,white)}
   g.restore()
 }
 if(stair){brace(-82,1,47);brace(68,-1,50)}
 else {brace(-69,1,30);brace(58,-1,32)}
 d(-half,0,w,16,dark);
 d(-half+2,2,w-4,12,'#732830');d(-half+1,1,w-2,2,'#ee8b44');
 d(-half+3,2,w-6,1,'#b64a33');d(-half+1,0,w-2,1,'#ffe592');
 for(let i=0,n=Math.round((w-4)/12);i<n;i++){
   const u=Math.round((i-(n-1)*.5)*(w-5)/n)-5;
   d(u-1,4,12,9,'#29205e');d(u,4,10,8,'#698ee2');
   d(u+1,4,8,7,'#f3dbcc');d(u+2,5,6,5,'#3050ac');d(u+3,6,4,3,'#1f2060');
   d(u+4,5,2,5,'#d7d4f1');d(u+3,7,4,1,white);
   if(i%4===2)d(u+6,9,4,2,lilac)
 }
 d(-half+3,13,w-6,1,'#fb9240');d(-half+5,16,w-10,2,'#150d3f83');
 g.restore()
}
