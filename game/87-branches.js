// A great root across the footpath. The same tree carries the load
// on either side. The pale mushrooms give the bank a readable height.
function oldStump(){
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(art.grove,2,650,375,355,1695,316,417,322);
 g.drawImage(art.grove,399,561,229,442,1710,333,169,303);
 g.save();g.translate(2104,0);g.scale(-1,1);
 g.drawImage(art.grove,389,532,244,469,0,333,159,304);
 g.restore();g.restore()
}
// Foliage sampled from the tree that bears the runner. The red wool is
// tied at fixed intervals along a stem, so the gloves can pull past it.
function vineKnot(x,y,a,id,i){
 const t=T*4+id+i;
 g.save();g.translate(x,y);g.rotate(-a);
 const wind=Math.sin(t)*3;
 for(let k=0;k<2;k++){
   const w=(k?1:-1);
   g.save();g.scale(w,1);
   poly([[2,-7],[13,1],[25,3+wind*w],[19,7],[21,12+wind*w],[10,10],[0,3]],'#430d39');
   poly([[3,-5],[14,3],[22,4+wind*w],[17,6],[18,10+wind*w],[12,8],[3,1]],'#ec2f43');
   line(6,-2,15,4,'#ff8051',2);g.restore()
 }
 for(let k=0;k<3;k++){
   line(-8,3*k-4,8,3*k-7,'#530c35',5);
   line(-7,3*k-5,7,3*k-8,k===2?'#ff9837':'#ff3943',3)
 }
 line(-5,-4,1,-6,'#ffe1a1',2);g.restore()
}
function foundGlove(x,y){
 const marks=['....dd..dd...','...dhgddhgd..','...dgrhgrgd..','..dhrggrrggd.','..dhrgbbbrgd.',
  '..dggbwwbbgd.','dgdgbrwwwbgd.','dggbrrwwbgd..','.dgrbrrbgd...','..dgrgggd....','...dhhhhd....','...drgrrd....','....dddd.....'];
 const ink={d:'#250f2c',h:'#ff9145',r:'#a12d39',g:'#e64831',b:'#79354c',w:'#fff3ad'};
 shine(x,y,36,'#ffcc6885');
 for(let i=0;i<marks.length;i++)for(let j=0;j<marks[i].length;j++){
   const c=ink[marks[i][j]];if(c){g.fillStyle=c;g.fillRect(x-13+j*2,y+12-i*2,2,2)}
 }
 star(x+10,y+4,3+Math.sin(T*4)*2,cream)
}
function paintLianas(){
 const left=leftEdge(),right=left+frameWidth();
 g.save();g.imageSmoothingEnabled=false;
 for(let id=0;id<lianas.length;id++){
   const [x,y,reach,bank]=lianas[id];
   const n=reach+32;
   if(x+n+90<left||x-n-90>right)continue;
   const live=hero.vine?.id===id?hero.vine:null;
   const a=live?live.theta:idleStem(hero,id),ph=id*8+T*2.8;
   const caught=live?settle01(live.age/.088):0;
   const joint=live?Math.min(n,live.len+32):n;
   let lastX=x,lastY=y,angle=a;
   // Loop the rooted vines round the side of the bough. Above the
   // gorge the offscreen crown leans back towards its nearest island.
   if(bank){
     for(const [w,col] of [[15,'#060f2a'],[10,'#5a3848'],[6,'#a07030'],[2,'#ffdf76']]){
       line(x,y,x+bank*16,y-14,col,w);
       line(x+bank*14,y-14,x+bank*47,y-4,col,w)
     }
     g.drawImage(art.grove,343,38,36,57,x-14,y-20,30,47)
   }else{
     g.save();g.translate(x,y);g.scale(id%2?-1:1,1);
     g.scale(1,-1);
     g.drawImage(art.grove,655,403,875,254,-428,-89,656,213);
     g.drawImage(art.grove,379,0,326,201,-130,-61,259,171);
     g.restore();
     for(const side of [-1,1]){
       for(const [c,w] of [['#0a0e23',9],['#ab6926',5],['#95d635',2]])line(x,y+7,x+side*18,y-28,c,w)
     }
   }
   const path=[[x,y,a,0]];
   for(let i=0;i<n;){
     const step=Math.min(n-i,8);
     const d=i+step*.5;
     // A taut section follows the hands. The tail trails behind them,
     // then sags. Keep the loaded length exactly on the physics segment.
     if(d>joint)angle=lerp(a,.16*Math.sin(ph-d*.024)-.12*live.omega,settle01((d-joint)/95));
     else angle=a+(1-caught)*(.042*Math.cos(ph-d*.027)+.017*Math.sin(ph+d*.018));
     lastX+=Math.sin(angle)*step;lastY+=Math.cos(angle)*step;
     i+=step;path.push([lastX,lastY,angle,i])
   }
   g.lineCap='round';g.lineJoin='round';
   for(const [w,c,off] of [[13,'#040f24',0],[9,'#6a3d21',0],[6,'#ab8034',-1],[3,'#ffdc71',-2]]){
     g.beginPath();
     for(const [u,v,,d] of path)g.lineTo(Math.round(u+off+.74*Math.sin(d*.15)),Math.round(v));
     g.strokeStyle=c;g.lineWidth=w;g.stroke()
   }
   for(let i=1;i<path.length;i++){
     const [u,v,angle,d]=path[i];
     if(i%2===1){
       g.save();g.translate(Math.round(u),Math.round(v));g.rotate(-angle);
       const w=4+Math.sin(i*13.76+id)*1.36;
       line(-w-1,-4,w,3,'#311b21',4);line(-w-1,-5,w,2,'#88b825',2);
       line(-w,-5,-1,-3,'#cbdd56',2);
       g.fillStyle='#efb846';g.fillRect(-3,3,2,3);
       g.restore()
     }
     if(i%4===2){
       const dir=(i+id*4)%8===2?1:-1;
       g.save();g.translate(Math.round(u),Math.round(v));
       g.rotate(-angle);g.scale(dir,1);
       const curl=Math.sin(i*11.42+id*3.911);
       g.rotate(.4*curl+.11*Math.sin(ph-d*.03));
       const scale=.75+.19*curl;g.scale(scale,scale);
       if(curl>.37){
         // A smaller shoot trails the mature leaf.
         g.drawImage(art.grove,460,324,25,43,0,1,24,37)
       }
       // Leaf clusters, with a broken sun-facing edge.
       const w=i%3===0?25:18;
       poly([[1,2],[7,-5],[w-6,-6],[w+1,1],[w-2,14],[w-6,10],[w-8,13],[w-11,8],[6,7]],'#041627');
       poly([[2,1],[10,-4],[w-5,-3],[w,1],[w-3,10],[w-9,6],[5,4]],'#12854a');
       poly([[4,1],[10,-4],[w-5,-3],[w-1,2],[w-6,1],[w-6,5],[w-11,1]],i%3?'#84ce24':'#0fc89a');
       line(9,-3,w-5,-4,'#cdfc5c',2);
       line(5,2,w-6,1,'#508119',2);
       line(w-7,1,w-4,6,'#082c25',1);
       g.fillStyle='#cff34b';g.fillRect(w-5,-2,3,3);
       g.restore()
     }
   }
   for(const t of bank?[.41,.79]:[.38,.69,.94]){
     const [u,v,angle]=path.find(p=>p[3]>=n*t);
     vineKnot(Math.round(u),Math.round(v),angle,id,t*17)
   }
   if(id===5&&!arc.journey.notes.includes('glove')){
     const [u,v]=path.find(p=>p[3]>=96);foundGlove(Math.round(u),Math.round(v))
   }
   const drop=(T*.61+id*.35)%1;
   shine(lastX,lastY,20,'#c6f72150');
   if(drop>.64){
     g.fillStyle='#9cfaf1';g.fillRect(Math.round(lastX),Math.round(lastY+(drop-.63)**2*550),2,5)
   }
 }
 g.restore()
}
function forestPrompt(){
 const p=hero,j=arc.journey,grab=controller?'Y':wasTouch?'Use':'E',jump=controller?'A':wasTouch?'Jump':'Space';
 let text='';
 if(p.washBack||tipTime>0)return;
 if(p.vine){
   if(p.vine.id<4)text='Up   Climb onto bough     '+jump+'   Kick away';
   else if(!j.notes.includes('roots')||j.guide||p.vine.age>2.6)
     text=(controller||wasTouch?'Left / Right':'A / D')+'   Swing     '+(controller||wasTouch?'Up / Down':'W / S')+'   Climb     '+jump+'   Leap'
 }else if(p.grip&&!p.grip.pull&&p.grip.age>.28)text='Up   Climb     Down   Drop     '+jump+'   Kick away';
 else if(p.ground){
   if(p.y===628&&p.x>=886&&p.x<1125)text=grab+'   Grab vine     Up / Down   Climb';
   else if(p.y===628&&p.x>=1330&&p.x<1700)text='Jump toward the lip     '+grab+'   Take the red vine';
   else if(p.y===628&&p.x>3980&&p.x<4200&&!j.cutComb)text=grab+'   Grab vine     Up   Climb';
   else if(p.x>4570&&p.x<=4914||p.x>=5800&&p.x<=6172||p.x>7150&&p.x<7300&&p.face<0)
     text='Hold '+grab+' to catch each vine     '+jump+'   Leap on the upswing'
 }
 if(!text)return;
 const w=text.length*12+36;
 g.save();g.globalAlpha=.95;
 box(480-w/2,660,w,38,'#031625e8','#438d93');
 pix(text,480,672,2,cream);
 g.restore()
}
