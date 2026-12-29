function millDoor(x,y,w){
 const h=w*1.51;
 g.drawImage(art.loom,733,24,488,711,x-w/2,y-h,w,h);
 shine(x,y-h*.615,w*(.29+.045*Math.sin(4*T+x)),'#ff9d3977')
}
function paintFulling(){
 const left=leftEdge();
 g.save();g.translate(-left,0);g.imageSmoothingEnabled=true;
 g.drawImage(art.fulling,0,0,1280,720);
 // Gold spindle, driven by the same axle that lifts the trestles.
 millDoor(64,fullFloor,126);
 if(arc.journey.backStair&&!arc.journey.rehearsal)millDoor(1216,fullFloor,126);
 else g.drawImage(art.loom,674,857,578,292,1143,500,133,67);
 g.save();g.translate(640,115);g.rotate(local*rad/32);
 for(let k=0;k<8;k++){
   g.rotate(rad/8);
   line(0,11,0,81,'#45222c',6);line(1,14,1,82,'#f7bc4a',2);
   gem(0,82,6,k%2?gold:cold)
 }
 gem(0,0,14,gold);g.restore();
 for(const [i,[a,b,y]] of trestles.entries()){
   const f=i?1:-1;
   for(const x of [a+26,b-26]){
     line(x,81,x,y+10,ink,5);line(x,81,x,y+9,'#a96834',3);
     for(let v=(y%11)+86;v<y;v+=11)line(x-1,v,x+1,v-3,'#f7bb61',1);
     g.save();g.translate(x,75);g.rotate(f*(y-368)/37);
     g.drawImage(art.loom,14,52,642,642,-39,-39,78,78);g.restore();
     line(x-9,y+9,x-9,565,'#211431',8);line(x-9,y+9,x-9,565,'#655044',2)
   }
   // A pair of hinged scissor beams carry the plank from below.
   for(let side of [-1,1]){
     const x=side>0?a+27:b-27,u=side<0?a+27:b-27;
     line(x,568,u,y+7,'#11122b',13);line(x,568,u,y+7,'#714531',8);
     line(x,566,u,y+5,'#dd9e49',2)
   }
   gem((a+b)/2,(568+y)/2+4,8,gold);
   g.drawImage(art.loom,8,909,650,143,a,y-4,b-a,46);
   line(a,y,b,y,ink,6);line(a,y,b,y,'#f2c66e',2);
   for(const x of [a+26,b-26])gem(x,y+12,6,y===fullFloor?gold:cold)
 }
 for(let i=0;i<48;i++){
   const t=(i*73+T*(5+i%4))%376,x=(i*103+32+Math.sin(t*.071+i)*11)%1280;
   g.fillStyle=i%3?'#f3aa5948':'#f6d89b85';g.fillRect(Math.round(x),Math.floor(464-t),2,2)
 }
 for(let i=0;i<35;i++){
   const x=i*37+Math.sin(T*1.7+i)*9;
   line(x,679+i*17%37,x+8+6*Math.sin(i+T*2),679+i*17%37,'#ffaf5965',1.5)
 }
 g.restore()
}
function neloFrame(e){
 const q=clamp(e.age/e.span,0,1);
 if(e.phase==='point'&&e.age<.31)return e.winner?15:e.lineHeight+13;
 if(e.phase==='parried'&&e.age<.074)return [8,9,14][1+e.lineHeight];
 if(T-e.catchAt<.092&&!canAnswerNelo(e))return 11;
 if(e.slip>0)return 23;
 if(e.turn>.01)return e.turn>.086?21:e.turn>.05?20:22;
 if(!e.ground)return e.vy<-241?29:30;
 if(e.landed>0)return 31;
 if(e.phase==='idle')return 0;
 if(e.phase==='salute')return exposure(q,[.23,0,.62,1,.8,2,1,3]);
 if(e.phase==='spring')return 28;
 if(e.phase==='parried')return q<.27?15:q<.68?23:27;
 if(e.phase==='rush')return q<.19?[24,25,26][1+e.lineHeight]:e.lineHeight+13;
 if(e.phase==='recover')return q<.23?[24,25,26][1+e.lineHeight]:q<.57?27:2;
 if(e.phase==='wind'&&q>.21)return 9+e.lineHeight;
 if(abs(e.vx)>57){
   const i=Math.floor(e.walk*8)&7;
   return abs(e.vx)>222?[4,17,5,19,6,17,7,16][i]:16+(i%4)
 }
 return Math.sin(e.clock*3.2)>.48?16:2
}
function paintNelo(e){
 const frame=neloFrame(e),k=frame<16?.648:.659;
 const y=e.y+75;
 if(e.ground){
   g.fillStyle='#0908249b';g.beginPath();g.ellipse(e.x,y-1,47,6,0,0,rad);g.fill()
 }
 const [x,h,u,v]=actionCell(frame<16?'nelo':'neloStep',frame%16,e.x,y,e.face,k);
 if(!e.duel)return;
 if(e.phase==='wind'||e.phase==='rush'&&e.age<.095){
   const q=e.phase==='wind'?1-e.cool/e.span:1;
   const blue=canAnswerNelo(e),col=blue?cold:'#ff9644';
   const r=5+q*6;
   shine(u,v,r*3.6,col+'bc');star(u,v,r,cream);
   // Closing gold leaves at the target height. An open blue eye is live.
   const a=e.x+e.face*100,b=e.y+e.lineHeight*42;
   for(const sign of [-1,1]){
     const t=b+sign*(10+(1-q)*23);
     poly([[a-10,t],[a,t-sign*6],[a+10,t],[a,t+sign*2]],col)
   }
   if(blue){shine(a,b,22,'#4ecbffbc');gem(a,b,6,cold)}
   if(e.phase==='rush')line(x,h,u,v,'#fff3b2',3)
 }else if(e.phase==='parried')shine(e.x,e.y,76,'#74f5ff74');
 const d=(T-e.flash)/.19;
 if(d>=0&&d<1){
   const col=e.bright?cold:gold;
   g.save();g.translate(e.sparkX,e.sparkY);g.globalAlpha=1-d;
   shine(0,0,55,col+'ca');g.rotate(.48+d*.65);
   for(let i=0;i<8;i++){
     g.rotate(rad/8);
     const reach=(i%2?24:51)*(1+d);
     poly([[0,-2],[reach,0],[0,3]],i%2?col:cream)
   }
   g.restore()
 }
}
// The chalk rail sits in the dark apron of the stage. The almond in
// the middle marks the opening for the next tap, including after a parry.
function boutScore(e){
 const y=633,x=480;
 poly([[144,y],[178,y-26],[782,y-26],[816,y],[782,y+26],[178,y+26]],'#e2b166');
 poly([[148,y],[180,y-24],[780,y-24],[812,y],[780,y+24],[180,y+24]],'#09132cee');
 for(const side of [-1,1]){
   const u=x+side*102,score=side===1?e.him:e.you,col=side===1?gold:cold;
   pix(side===1?'Nelo':localHero(),x+side*287,y-10,3,col,side===1?'right':'left');
   for(let i=0;i<3;i++){
     const v=u+side*i*27;
     if(score>i)shine(v,y,21,col+'85');
     gem(v,y,11,score>i?col:'#667597');
     if(score>i)star(v,y,6,cream)
   }
   gem(x+side*323,y,7,col)
 }
 const p=hero;
 const title=e.phase==='point'?e.reason:e.phase==='salute'?e.hard?'Late shift':'To three':
   e.phase==='parried'?'Open':e.slip>0?['High guard','Mid guard','Low guard'][1+e.read]:e.breaking?'Break':'';
 if(title)pix(title,x,y-7,2,e.phase==='point'&&!e.winner?gold:cold);
 else{
   const grace=worn('shuttle')&&p.ground?.59:.47;
   const n=p.connected===p.swing&&p.linkRoom===place&&T-p.last<=grace?p.links:0;
   for(let i=0;i<3;i++){
     const v=x+(i-1)*31;
     poly([[v-14,y+9],[v-5,y-9],[v+14,y-9],[v+5,y+9]],i<n?cream:'#344061');
     line(v-12,y+9,v+4,y+9,i<n?gold:'#596485',2)
   }
   if(n)line(x-44,y+16,x+44-88*(T-p.last)/grace,y+16,cold,2)
 }
}
function boutChoices(){
 const m=liriaChoice;
 box(56,45,848,140,'#060d23fa','#ad7841');
 pix(m.title,82,66,3,gold,'left');prose(m.text,82,115,790,23);

 m.options.forEach(([label],i)=>{
   const x=480,y=198+i*49;
   btn(label,x,y,462,41,m.index===i,()=>pickLiria(i),2)
 })
}
