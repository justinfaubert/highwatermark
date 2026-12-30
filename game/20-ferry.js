// Santa Liria. Bake the planks and individual stitches once at game resolution.
// The painter's origin sits on the waterline directly below the centre thwart.
let liriaSkiff;
function paintLiriaSkiff(){
 const img=document.createElement('canvas');img.width=248;img.height=144;
 const b=img.getContext('2d'),edge='#120c29',brass='#d37d32',honey='#ffc85a',ivory='#fff7d1';
 b.translate(124,140);
 const dot=(x,y,c,w=1,h=1)=>{b.fillStyle=c;b.fillRect(Math.round(x),Math.round(y),w,h)};
 function spar(x,y,u,v,w,c){
  const n=Math.max(abs(u-x),abs(v-y));
  for(let i=0;i<=n;i++)dot(lerp(x,u,i/n),lerp(y,v,i/n),c,w,w)
 }
 // Stays, mast, stern lantern bracket and bow bell.
 for(const [x,y,u,v] of [[-98,-29,-22,-107],[-21,-107,57,-123],[60,-124,101,-27]]){
  spar(x,y,u,v,2,edge);spar(x,y,u,v,1,'#c4a47f')
 }
 for(const [x,y,h] of [[-23,-113,102],[-94,-67,45],[79,-64,48]]){
  dot(x,y,edge,6,h);dot(x+1,y,brass,3,h);dot(x+1,y,honey,1,h);
  for(let i=0;i<3;i++)dot(x-1,y+2*i,i===1?ivory:brass,8)
 }
 dot(-97,-70,edge,14,4);dot(-96,-69,honey,12);
 dot(-85,-67,edge,2,7);dot(-91,-60,edge,14,16);dot(-89,-58,'#ff7217',10,12);
 dot(-88,-57,honey,8,9);dot(-87,-56,ivory,6,7);dot(-84,-59,'#bf551d',1,14);
 dot(-92,-60,brass,16,2);dot(-90,-46,honey,12);dot(-86,-44,brass,4,3);
 dot(78,-64,edge,18,4);dot(79,-63,honey,16);dot(90,-61,honey,1,8);
 for(let y=0;y<11;y++){
  const w=y<3?2+y:y<8?4:6;
  dot(90-w-1,y-54,edge,2*w+3,3);dot(90-w,y-54,y===9?honey:brass,w*2+1);
  dot(91-w,y-54,honey,w);dot(92-w,y-54,ivory,1)
 }
 dot(89,-42,honey,3,2);
 // A lateen cut in narrow gores. Indigo hems and gold thread pick up the
 // pottery colours on the quay. The clew pulls in below the high end of the yard.
 const cloth=['#81568b','#b07692','#df9989','#ffb978','#ffcf90','#ffe0ae','#ffefc4',ivory];
 for(let x=-80;x<=56;x++){
  const t=(x+80)/136,head=Math.round(-35-t*84),foot=Math.round(-35+11*Math.sin(t*2.85));
  for(let y=head;y<=foot;y++){
   const f=(y-head)/(foot-head||1),seam=(x+80+7*Math.sin(Math.PI*f))%18;
   const side=56-x-8*Math.sin(f*Math.PI),hem=Math.min(foot-y,side);
   if(side<0)continue;
   const glow=Math.sin(f*3+.3)*2.8+2.6-t+Math.cos(seam*.3)*.7+((x+y)&1)*.61;
   const shade=Math.floor(glow-(seam<1?1.3:0)+(seam>=1&&seam<2?0.8:0));
   let colour=cloth[clamp(shade,0,7)];
   if(hem<1)colour=edge;
   else if(hem<2||hem>=7&&hem<8)colour=honey;
   else if(hem<7)colour=abs((x+y+200)%8-4)<1.5?'#7ca6c5':'#214075';
   if(y-head<3)colour=y===head?edge:'#b96851';
   dot(x,y,colour)
  }
 }
 spar(-85,-37,62,-128,4,edge);spar(-84,-36,63,-127,2,brass);spar(-84,-36,63,-127,1,ivory);
 for(let x=-78;x<60;x+=14){
  const y=-37-(x+85)*91/147;
  spar(x,y,x+4,y+6,2,'#5c3031');spar(x,y,x+4,y+6,1,honey)
 }
 // Banded mahogany, a strip of blue enamel under the rail and brass nail heads.
 const boards=[edge,brass,honey,'#ffeaaf','#7f3e38',edge,'#105069','#309591','#073053',edge,brass,'#883e31','#57263b','#41203a',edge,'#864037','#5d2b39','#2b1837',edge];
 for(let x=-110;x<=110;x++){
  const q=abs(x)/112,rail=Math.round(-17-17*q**3-(x>0?12*q**10:0));
  const keel=Math.round(abs(x)<93?3-35*q**7:lerp(-6,x>0?-39:-28,(abs(x)-93)/17));
  for(let y=rail;y<=keel;y++){
   const k=y-rail;
   let colour=boards[k]||edge;
   if(k===7&&(x+120)%13<3)colour=honey;
   if((k===11||k===15)&&Math.sin(x*.41+k)>.35)colour='#bd6041';
   if(k===3&&x%19===0||k===7&&x%13===0)colour=ivory;
   if(k===15&&x%12===0)colour=brass;
   dot(x,y,colour)
  }
 }
 for(const s of [-1,1]){
  const top=s===1?-46:-35;
  for(const [w,c] of [[7,edge],[5,brass],[2,honey]]){
   const d=Math.floor((7-w)/2);
   spar(s*110-3+d,top+d,s*93-3+d,-9+d,w,c)
  }
  dot(s*110-4,top-3,edge,9,8);dot(s*110-3,top-2,brass,7,6);
  dot(s*110-2,top-2,honey,4,4);dot(s*110-2,top-2,ivory,2,2)
  for(let k=1;k<=3;k++)dot(s*(110-4*k)-1,lerp(top,-9,k/4)+2,ivory,2)
 }
 return img
}
function drawLiriaFerry(x,waterY){
 if(x-leftEdge()< -162||x-leftEdge()>frameWidth()+162)return;
 if(!liriaSkiff)liriaSkiff=paintLiriaSkiff();
 const drift=Math.round(3*Math.sin(T*1.15)),bob=Math.round(1.8*Math.sin(T*2.1)+.6*Math.sin(T*3.7));
 g.save();g.translate(x,waterY);
 const bar=(u,v,w,h,c)=>{g.fillStyle=c;g.fillRect(u,v,w,h)};
 // Catch the lantern and the keel in the narrow strip of water behind the quay.
 for(let i=0;i<6;i++){
  const dx=Math.round(Math.sin(T*3+i*2.7)*5);
  bar(drift-92+dx,i,184,1,i%2?'#110931a8':'#191f728e');
  bar(drift-90+dx,i,i%2?11:17,1,i%2?'#ffd980':'#ed775389')
 }
 g.save();g.translate(drift,bob);
 g.imageSmoothingEnabled=false;g.drawImage(liriaSkiff,-124,-140);
 // The swallowtail ripples from the mast out to the two free ends.
 for(let i=0;i<38;i++){
  const y=Math.round(-112+i*.08+Math.sin(T*4-i*.23)*i*.08),h=i<28?11:6-Math.floor((i-28)/2);
  const bright=Math.sin(T*4-i*.23)>.1;
  bar(-23-i,y,1,h,bright?'#e62739':'#a81238');bar(-23-i,y,1,Math.min(6,h),bright?'#ff6230':'#e73424');
  bar(-23-i,y,1,1,bright?cream:gold);
  if(i>=28)bar(-23-i,y+11-h,1,h,'#c91d33')
 }
 shine(-84,-53,34+2*Math.sin(7*T),'#ff7816a3');shine(-84,-53,12,'#ffb628d8');
 shine(-81,-25,22,'#ff80264a');
 g.restore();
 for(const s of [-1,1]){
  const post=135*s;
  // Lines sag between the moving hull and the fixed bollards.
  const u=drift+s*102,v=bob-24;
  for(const [w,c] of [[4,ink],[2,'#da924e'],[1,cream]]){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(u,v);
   g.quadraticCurveTo(s*119,3+v*.25,post,-12);g.stroke()
  }
  bar(post-10,11,20,4,ink);bar(post-7,-22,14,35,ink);bar(post-5,-21,9,32,'#643043');
  bar(post-4,-19,3,30,'#ba6046');bar(post-10,-23,20,6,ink);
  bar(post-9,-22,18,3,'#d07740');bar(post-7,-22,12,1,cream);
  bar(post-6,-20,3,2,gold);bar(post+3,-20,5,2,'#754137');
  bar(post+2,-6,1,11,'#9d5e43');bar(post-3,-5,1,7,'#e8934b');
  bar(post-8,10,16,2,'#243453');bar(post-7,10,6,1,'#96c2d5');
  for(let j=0;j<3;j++){
   bar(post-8,-15+j*3,16,2,'#bc7445');bar(post-7,-15+j*3,7,1,gold);
   for(let k=0;k<4;k++)bar(post-6+3*k,-14+j*3,1,1,k<2?cream:gold)
  }
 }
 g.restore();
}
// Same stern lantern, red pennant and wake on the road, roof and mill.
// The ferry keeps its phase across a room transition.
function distantSkiff(x,y,reach,size){
 const phase=T*.145-.86,dir=Math.cos(phase)>0?1:-1;
 x+=Math.sin(phase)*reach;
 if(!liriaSkiff)liriaSkiff=paintLiriaSkiff();
 g.save();g.translate(x,y+.6*Math.sin(T*2.06));g.scale(dir*size,size);
 g.drawImage(liriaSkiff,-124,-140);
 poly([[-22,-113],[-73,-112+Math.cos(T*6)*5],[-22,-96]],'#ff353a');
 for(let i=0;i<9;i++){
   g.fillStyle=i%2?'#8fc5ffce':'#ecfdffb3';
   g.fillRect(-145+i*24-(T*36+i*21)%75,1+i*2,27+i*2,4)
 }
 shine(-87,-53,32,'#ffd345bf');g.restore()
}
