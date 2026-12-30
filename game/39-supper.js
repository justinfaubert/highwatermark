// The enamel lunch pail rides the cable from the upper winch to the blue sash.
function redPail(x,y){
 g.save();g.translate(Math.round(x),Math.round(y));
 for(const [col,w] of [[ink,7],['#fcb067',3]]){
   line(-12,-21,-12,-35,col,w);line(-12,-35,12,-35,col,w);line(12,-35,12,-21,col,w)
 }
 peg(-17,-27,34,27,ink);peg(-14,-23,28,21,'#850920');peg(-13,-23,23,18,'#e32c28');
 peg(-11,-23,3,18,'#ff8653');peg(-14,-14,28,2,'#ffce83');peg(-18,-26,36,4,'#ffe0a1');
 peg(-14,-5,28,2,'#fd844d');peg(-6,-29,12,3,'#eeb66c');gem(0,-13,5,cream);
 g.restore()
}
function reliefProps(){
 const f=arc.fort,x=watchTable();
 if(f.charter)return;
 const d=yard().duty;
 if(!d)return;
 if(pans()&&flags.redTin&&flags.redTin!=='home'){
   const y=351;
   for(const [col,w] of [[ink,5],['#f0b076',1]])line(348,y,x,460,col,w);
   peg(343,339,10,70,ink);peg(345,339,5,70,'#815144');peg(338,400,23,8,gold);
   for(let i=0;i<8;i++){
     const a=i*rad/8+(f.tinTime||0)*5;
     line(348,y,348+Math.cos(a)*13,y+Math.sin(a)*13,'#ffbd63',3)
   }
   gem(348,y,6,cream);
   const t=flags.redTin==='table'?1:flags.redTin==='carry'?0:clamp(f.tinTime/2.35,0,1);
   const cx=348+(x-348)*t,cy=y+109*t;
   line(cx,cy,cx,cy+10,ink,4);
   redPail(cx,cy+44)
 }
 if(d.leg===1){
   const h=519+Math.sin(T*6)*3;
   for(const a of [-1,1]){
     const v=x+22*a;
     line(v,h-7,v-8*a,h,gold,3);line(v,h+7,v-8*a,h,gold,3)
   }
 }
 if(pans()&&f.walkHome){
   const b=f.walkHome;
   drawSalt({x:b.x,y:610,face:-1},'walk',b.pace);
   redPail(b.x+25,569+3*Math.sin(b.pace*rad))
 }
}
function reliefCaption(){
 const d=yard().duty;
 if(!d||!d.words||!d.leg||mode!=='play'||arc.fort.charter||abs(hero.x-watchTable())>565)return;
 const w=d.words.length*12+30;
 const x=clamp(watchTable(),leftEdge()+w/2+12,leftEdge()+frameWidth()-12-w/2);
 const y=411;
 box(x-w/2,y,w,31,'#05112cf2','#efc583');pix(d.words,x,y+8,2,cream);
 const u=clamp(list[d.speaker].x,x-w/2+12,x+w/2-12);
 poly([[u-6,y+30],[u+6,y+30],[u,y+39]],gold)
}
function drawBakehouse(){
 const facing=hero.x>540?1:-1;
 const cook={x:540,y:584,face:facing};
 drawSalt(cook,'idle',.24);
 const lamp=saltLamp(cook,'idle');
 glowBread(lamp[0],lamp[1]);
 peg(479,526,124,58,ink);peg(482,529,118,54,'#692134');
 for(let i=0;i<9;i++){
   const u=482+i*13;
   peg(u,530,10,53,i%2?'#912335':'#e6a65c');peg(u,532,3,42,i%2?'#b84140':'#ffe693')
 }
 peg(474,523,133,7,ink);peg(476,524,129,3,gold);
 for(let row=0;row<=1;row++)for(let i=0;i<3-row;i++){
   const x=487+i*31+row*15,y=522-row*13;
   peg(x,y-12,31,13,'#492026');peg(x+3,y-15,25,14,'#743126');
   peg(x+2,y-11,27,9,'#ed813c');peg(x+4,y-13,22,6,'#ffce75');
   for(let j=0;j<3;j++)line(x+8+j*6,y-12,x+6+j*6,y-7,'#974022',2)
 }
 redPail(589,522)
}
function glowBread(x,y){
 shine(x,y,35,'#ffa75169')
}
