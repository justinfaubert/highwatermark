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
// One painting for the loaded stem, root holdfast, leaf fans and ties.
// Each source rectangle includes its own registration point at the fork.
const vineFans=[
 [242,162,332,290,279,419],[647,158,330,320,666,390],
 [285,619,272,290,300,831],[658,617,302,292,672,820]
];
function vineLeaves(x,y,a,seed,scale,wind){
 const [sx,sy,w,h,u,v]=vineFans[Math.floor(abs(seed*5.49))%4];
 const bend=Math.cos(seed*4.3+T*3.8)*.11+wind;
 const k=scale*36/w;
 g.save();g.translate(x,y);g.rotate(-a);
 g.scale((Math.sin(seed)>.02?1:-1)*k,k);
 g.rotate(.38+.35*Math.sin(seed*2)+bend);
 g.drawImage(art.saltBraid,sx,sy,w,h,sx-u,sy-v,w,h);g.restore()
}
function vineKnot(x,y,a,seed,wind){
 const t=T*4.6+seed,side=Math.sin(seed)>0?1:-1;
 const [sx,pivot]=side>0?[293,356]:[672,752];
 g.save();g.translate(x,y);g.rotate(-a);g.scale(side,1);
 // Shear from the tied end, never displace the registration at the grip.
 g.transform(1,.12*Math.sin(t)+.045*Math.sin(2.31*t)+side*wind,0,1,0,0);
 g.drawImage(art.saltBraid,sx,1062,317,353,(sx-pivot)*.125,-23,39.625,44.125);g.restore()
}
function drawStem(x,y,u,v,d,r){
 const span=Math.hypot(u-x,v-y);
 if(span<.1)return;
 g.save();g.translate(x,y);g.rotate(Math.atan2(x-u,v-y));
 // Select by distance along the loaded fibre. An overlap of a single
 // world pixel keeps the outside of a tight bend from showing daylight.
 g.drawImage(art.saltBraid,114,12+(d*4)%1420,48,span*4+4,-r,-.5,2*r,span+1);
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
 if(!art.saltBraid)return;
 g.save();g.imageSmoothingEnabled=true;g.lineCap='round';g.lineJoin='round';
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
   const roots=bank?[[[0,4],[3,-9],[17,-14],[32,-12],[49,-6]],[[0,8],[13,4],[28,6],[42,2],[54,-5]]]:
    [[[0,4],[7,-4],[17,-8],[31,-10],[49,-14]],[[0,6],[-4,-8],[-15,-11],[-28,-12]]];
   roots.forEach((root,j)=>{
     for(let i=1;i<root.length;i++)drawStem(...root[i-1],...root[i],i*14,j?3.75:5.2)
   });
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
   // Keep four-pixel physics samples for the hand, but only submit a
   // painted strip every twelve pixels along the gentler arcs.
   for(let i=0;i<path.length-1;i+=3){
     const [u,v,,d]=path[i],[tx,ty]=path[Math.min(i+3,path.length-1)];
     const r=(5.7-1.2*d/n)*(1-.48*settle01((d-reach-5)/26));
     drawStem(u,v,tx,ty,d,r)
   }
   const wind=held ? .12*held.omega*load : 0;
   const ties=bank?[.43,.81]:[.36,.68,.93];
   let node=18+id*31%49;
   for(let i=1;i<path.length;i++){
     const [u,v,angle,d]=path[i];
     const seed=d*.31+id*7;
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
