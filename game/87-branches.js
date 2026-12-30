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
// An arched leaf from the crown of the salt beech. Keep the amber
// midrib and the cool blue underside distinct even at a distance.
const vineLeaf=(()=>{
 const rows=[
  '      11111',
  '    117877611',
  '   16778656641',
  '  1678656556541',
  ' 156756545656541',
  ' 146434444456551',
  '14557787765444541',
  '11133445225565341',
  '  122353323446531',
  '   11233433533541',
  '     112233433241',
  '        111223231',
  '           112231',
  '             1121',
  '               11'
 ];
 return [
  ['','#041422','#063550','#096274','#128869','#629923','#b9cc24','#fbd94a','#fff9a0'],
  ['','#020f25','#092653','#0a4763','#076467','#038577','#13b989','#9ad530','#fff176']
 ].map(cols=>{
   const c=document.createElement('canvas'),ctx=c.getContext('2d');
   c.width=17;c.height=15;
   rows.forEach((row,y)=>{
     for(let x=0;x<row.length;x++)if(cols[row[x]]){
       ctx.fillStyle=cols[row[x]];ctx.fillRect(x,y,1,1)
     }
   });
   return c
 })
})();
function vineLeaves(x,y,a,seed,scale,wind){
 g.save();g.translate(x,y);g.rotate(-a);
 g.scale((Math.sin(seed)>.02?1:-1)*scale,scale);
 const bend=Math.cos(seed*4.3+T*3.8)*.1+wind;
 // The older blade bends under its own weight. The young one catches light.
 g.save();g.rotate(.41+.37*Math.sin(seed*2)+bend);
 g.drawImage(vineLeaf[1],0,-6,18,16);g.restore();
 g.scale(-1,1);g.rotate(-.17+.45*Math.cos(seed*7)-bend);
 g.drawImage(vineLeaf[0],0,-5,15,13);
 g.restore()
}
// Red wool tied to the bark, moving with the air and the angular speed
// of the branch. Keep the knots small enough to pass through a glove.
function vineKnot(x,y,a,seed,wind){
 const t=T*4.6+seed;
 const flap=3*Math.sin(t)+.9*Math.sin(2.31*t);
 g.save();g.translate(x,y);g.rotate(-a);
 const side=Math.sin(seed)>0?1:-1;
 g.scale(side,1);
 g.save();g.rotate(.4+.19*Math.cos(t*.54)+side*wind);
 poly([[0,-3],[9,1],[16,1],[24,flap-3],[21,flap+3],[24,flap+7],[12,9],[6,7],[1,4]],'#290f31');
 poly([[2,-1],[9,2],[17,2],[22,flap],[19,flap+3],[21,flap+6],[13,8],[6,6]],'#be1543');
 poly([[3,-1],[10,2],[17,2],[21,flap],[17,5],[10,7],[6,5]],'#ff393d');
 line(6,1,12,3,'#ffae6c',1.5);
 g.restore();
 g.save();g.rotate(.15*Math.cos(t*.87)+side*wind);
 poly([[-2,0],[-7,9],[-14,14],[-8,14],[-6,17],[-2,11],[1,4]],'#240f39');
 poly([[-2,1],[-6,9],[-11,13],[-7,12],[-6,15],[-2,9],[0,5]],'#e4253b');
 line(-3,5,-6,10,'#ff6754',1.6);g.restore();
 poly([[-6,-4],[4,-8],[7,-6],[6,0],[7,3],[-4,5],[-7,4],[-6,0]],'#3f0b27');
 poly([[-5,-3],[4,-7],[6,-6],[5,-3],[-5,0]],'#df1932');
 poly([[-5,1],[5,-2],[6,1],[-5,4]],'#fa3c2f');
 line(-4,-2,1,-5,'#ffd282',1.8);line(-4,2,0,1,'#ff8867',1.5);
 g.restore()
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
function paintLianas(left=leftEdge(),right=left+frameWidth()){
 g.save();g.imageSmoothingEnabled=false;g.lineCap='round';g.lineJoin='round';
 for(let id=0;id<lianas.length;id++){
   const [x,y,reach,bank]=lianas[id];
   const n=reach+32;
   const top=forestTop();
   if(x+n+90<left||x-n-90>right||y+n+90<top||y-100>top+H/forestZoom())continue;
   const live=hero.vine?.id===id?hero.vine:null;
   const wake=hero.lianaWake?.[id],ph=id*8+T*2.8;
   // The hands have 88 ms to close. Pull the unloaded stem in with them.
   const grip=live?settle01(live.age/.088):0;
   const a=live?lerp(idleStem(hero,id),live.theta,grip):idleStem(hero,id);
   // A tug takes longer to travel down a long tail. Let the last length
   // slip free in a wave, ending before another hand can take this stem.
   const release=wake&&T-wake.at<.34&&Number.isFinite(wake.len)?wake:null;
   const held=live||release;
   const joint=held?clamp(held.len+32,0,n):n;
   const elapsed=release?T-release.at:0;
   const load=live?grip:release?1-settle01(elapsed/.3):0;
   let lastX=x,lastY=y,angle=a;
   // Diverging roots clasp the lip or run up under a higher branch.
   g.save();g.translate(x,y+(bank?0:12));g.scale(bank||crowns.find(t=>abs((t.dir>0?t.x:t.x+t.w)-x)===36&&t.y===y)?.dir||1,1);
   for(const [w,col,off] of [[9,'#070e23',0],[6,'#633626',0],[3,'#ce903b',-1],[1.3,'#fff7a1',-2]]){
     g.beginPath();g.moveTo(off,5);
     if(bank)g.bezierCurveTo(-4+off,-18,30,-15+off,49,-6);
     else g.bezierCurveTo(5+off,-7,19,-10+off,49,-14);
     g.strokeStyle=col;g.lineWidth=w;g.stroke();
     g.beginPath();g.moveTo(off,9);
     if(bank)g.bezierCurveTo(13+off,0,25,11+off,54,-5);
     else g.bezierCurveTo(-5+off,-11,-21,-12+off,-28,-12);
     g.lineWidth=w*.58;g.stroke()
   }
   vineLeaves(bank?36:-18,bank?-10:-24,.1,id+6,1.05,0);
   vineLeaves(bank?19:15,bank?5:-20,-.25,id+3,.84,0);
   vineLeaves(bank?12:0,bank?-12:-3,.6,id+1,.73,0);
   g.restore();
   const path=[[x,y,a,0]];
   for(let i=0;i<n;){
     const step=Math.min(n-i,4);
     const d=i+step*.5;
     // A taut section follows the hands. The tail trails behind them,
     // then sags. Keep the loaded length exactly on the physics segment.
     angle=a+(1-load)*(.042*Math.cos(ph-d*.027)+.017*Math.sin(ph+d*.018));
     if(d>joint){
       const lag=.135*settle01((d-joint)/540);
       const tail=live?grip:1-settle01((elapsed-lag)/(.34-lag));
       angle=lerp(angle,.16*Math.sin(ph-d*.024)-.12*held.omega,tail*settle01((d-joint)/95))
     }
     lastX+=Math.sin(angle)*step;lastY+=Math.cos(angle)*step;
     i+=step;path.push([lastX,lastY,angle,i])
   }
   // Contours follow the local normal, so a swinging vine has the same
   // silhouette as a hanging one. A young shoot coils around the bark.
   // All surface detail is keyed to distance along the vine, never time.
   const bark=path.map(([u,v,a,d])=>{
     const phi=id*7+d*.104+.78*Math.sin(d*.059+id);
     const r=(4.25-1.14*d/n+.48*Math.sin(1.6*phi))*(1-.65*settle01((d-reach-12)/20));
     const c=Math.cos(a)*r,s=Math.sin(a)*r;
     const j=.2*Math.sin(d*.119-id);
     return [u+c*j,v-s*j,c,s,Math.sin(phi),Math.cos(phi),0,0]
   });
   function coat(col,start,end,coil=0){
     g.beginPath();
     for(let i=0;i<bark.length;i++){
       const [u,v,c,s,w,f]=bark[i];
       const off=start+w*coil;
       const b=coil&&f<0?off:end+w*coil;
       g.lineTo(u+c*off,v-s*off);
       // Store the returning edge. It narrows to nothing behind the stem.
       bark[i][6]=u+c*b;bark[i][7]=v-s*b
     }
     for(let i=bark.length-1;i>=0;i--)g.lineTo(bark[i][6],bark[i][7]);
     g.closePath();g.fillStyle=col;g.fill()
   }
   coat('#081128',-1.1,1.1);coat('#66321f',-.81,.68);
   coat('#bd7839',-.72,.14);coat('#ffe385',-.63,-.3);
   coat('#182031',-.65,.37,.88);coat('#348344',-.53,.14,.88);
   coat('#c3e745',-.51,-.18,.88);
   const wind=held ? .12*held.omega*load : 0;
   const ties=bank?[.43,.81]:[.36,.68,.93];
   let node=18+id*31%49;
   for(let i=1;i<path.length;i++){
     const [u,v,angle,d]=path[i];
     const seed=d*.31+id*7;
     if(i%3===id%3){
       const [mx,my,c,s,,f]=bark[i];
       g.fillStyle=f>0?'#ffe788':'#69382b';
       g.fillRect(mx-c*.52-1,my+s*.52,1.7,1.6)
     }
     if(d>=node){
       node=d+38+(17*i+id)%53;
       if(n-d>22&&ties.every(t=>abs(d-t*n)>14)){
         vineLeaves(u,v,angle,seed,.74+.29*Math.cos(seed*1.4),wind)
       }
     }
   }
   for(const t of ties){
     const [u,v,angle]=path.find(p=>p[3]>=n*t);
     vineKnot(u,v,angle,id*2.6+t*19,wind)
   }
   const [tx,ty,ta]=path[path.length-3];
   vineLeaves(tx,ty,ta,id,.56,wind);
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
 const p=hero,j=arc.journey,grab=controller?(padGuide.grab?'LB / Y':'Y'):wasTouch?'Use':'E',jump=controller?'A':wasTouch?'Jump':'Space';
 let text='';
 const cut=wasTouch?'Cut':'X',boot=controller?'Down + B':wasTouch?'Down + Dash':'S + Shift';
 if(p.washBack||tipTime>0)return;
 if(!p.vine&&!p.grip&&windStrength(p)>.1&&p.ground)text='Hold Up   Ride the leaves';
 else if(p.vine?.id===13&&p.vine.age<2.8)text=jump+'   Leap     '+cut+'   Cut as the kite comes near';
 else if(p.x>6510&&p.x<7650&&!p.vine&&!p.grip&&p.y>0&&p.y<500&&!p.attack&&!p.dash)text=boot+'   Strike the crown and rebound';
 else if(!p.ground&&!p.vine&&!p.grip&&p.y<0&&p.vy>845&&held('down'))
    text='Tap '+jump+' just before landing to rebound';
 else if(p.vine){
   if(p.vine.id>=9&&p.vine.age<2.2)text=jump+'   Leap     '+jump+' again at speed   Flip     Up   Climb';
   else if(p.vine.id<4)text='Up   Climb onto bough     '+jump+'   Kick away';
   else if(!j.notes.includes('roots')||j.guide||p.vine.age>2.6)
     text=(controller||wasTouch?'Left / Right':'A / D')+'   Swing     '+(controller||wasTouch?'Up / Down':'W / S')+'   Climb     '+jump+'   Leap'
 }else if(p.grip&&!p.grip.pull&&p.grip.age>.28)text='Up   Climb     Down   Drop     '+jump+'   Kick away';
 else if(p.ground){
   if(p.y===628&&p.x>=886&&p.x<1125)text=grab+'   Grab vine     Up / Down   Climb';
   else if(p.y===628&&p.x>=1330&&p.x<1700)text='Jump toward the lip     '+grab+'   Take the red vine';
   else if(p.y===628&&p.x>3980&&p.x<4200&&!j.cutComb)text=grab+'   Grab vine     Up   Climb';
   else if(p.x>4735&&p.x<5450&&p.y===628)text='High road    '+grab+'   Grab     Up   Climb to the viaduct';
   else if(p.x>5500&&p.x<6620&&p.y===628)text=jump+'   Jump     '+cut+'   Cut three times on contact';
   else if(p.x>9370&&p.x<=9714||p.x>=10460&&p.x<=10972||p.x>11950&&p.x<12100&&p.face<0)
     text='Hold '+grab+' to catch each vine     '+jump+'   Leap on the upswing'
 }
 if(!text)return;
 const w=text.length*12+36;
 g.save();g.globalAlpha=.95;
 box(480-w/2,660,w,38,'#031625e8','#438d93');
 pix(text,480,672,2,cream);
 g.restore()
}
