// The glass picks out the silver side of a drifting scale. Read the
// swimmer's field at paint time, including eddies and the borrowed cup.
function tideglassScales(p,show){
 const cx=p.x,cy=p.y-p.h/2,dock=onDock();
 const floor=onChoir()||dock||place==='shaft'?rooms[place].floor:H;
 const mouth=dock?jetMouth(cx):onChoir()?choirJet(p):null;
 const lift=dock?settle01((jetFeed(p.y,mouth-cx)-.45)/.34):
   mouth==null?0:choirPressure(mouth-cx);
 function scale(x,y,u,v,gold,strength,tail){
   if(strength<.05||x<4*L+12||x>4*R-12||y>floor-(v<0?tail+4:12)||
      surface>=0&&y<surfaceAt(x)+(v>0?tail+4:12)||dock&&y<1478&&(x<1016||x>2804))return;
   show(x,y,u,v,gold,strength,tail)
 }
 // Drift along short traces fixed to the water. Hide weak ripples
 // and fade around the diver, so her kick won't obscure her silhouette.
 for(let i=Math.floor(cx/115)-3;i<=Math.floor(cx/115)+3;i++){
   for(let j=Math.floor(cy/85)-3;j<=Math.floor(cy/85)+3;j++){
     const k=i*19+j*37;
     const x=i*115+47+32*Math.sin(k),y=j*85+33+23*Math.cos(k);
     const range=dist(x-cx,y-cy);
     if(range>310)continue;
     const [u,v]=current(x,y),speed=dist(u,v);
     if(speed<48)continue;
     const phase=T*1.6+k*.382,age=phase-Math.floor(phase);
     const l=Math.min(148,.42*speed),t=l*(age-.5)/speed;
     const d=dist(x+u*t-cx,y+v*t-cy);
     const edge=settle01((310-Math.max(d,range))/132)*settle01((d-61)/45);
     const glint=settle01((speed-48)/80)*Math.sin(Math.PI*age);
     const blue=lift&&v<0&&abs(x+u*t-mouth)<104?1-lift:1;
     scale(x+u*t,y+v*t,u,v,false,edge*glint*blue,12+l*.14)
   }
 }
 // Paired flashes rise in the throat only while the pump can take
 // the swimmer. Swim up to engage, or dive to pass below.
 if(lift)for(let i=-2;i<=3;i++){
   const y=(Math.floor(cy/66+T*5)+i-T*5)*66;
   if(!dock&&y+26>choirJetBed.get(mouth))continue;
   const x=61+10*Math.sin(y*.014),f=lift*settle01((180-abs(y-cy))/96);
   for(const side of [-1,1])scale(mouth+side*x,y,-side*.14*Math.cos(y*.014),-1,true,f,24)
 }
}
function drawTideglass(p){
 tideglassScales(p,glassScale)
}
function glassScale(x,y,u,v,gold,f,tail,size=1){
   g.save();g.translate(x,y);g.rotate(Math.atan2(v,u));g.scale(size,size);
   g.globalAlpha*=f;
   line(-tail,0,0,0,gold?'#ffa54a88':'#2efcfea3',1.5);
   g.fillStyle=gold?'#ffe088':'#56ecff';
   for(let i=1;i<=3;i++)g.fillRect(-i*tail*.31-4,-1,2,2);
   poly([[8,0],[0,-6],[-8,-3],[-5,0],[-8,3],[0,6]],gold?'#692539':'#072955');
   poly([[6,0],[0,-4],[-5,-3],[-3,0],[-5,3],[0,4]],gold?'#ff861f':'#0ac1d7');
   poly([[5,0],[0,-4],[-5,-2],[-2,0]],gold?'#fff489':'#a6fffd');
   g.fillStyle=cream;g.fillRect(2,-1,4,2);
   g.restore()
}

// Water trembles in the jug when someone knocks on the table. The
// silver goes one way for knuckles and the other for a spoon. The
// existing rhythm is the only clock, including on the following night.
function jugLight(h){
 const b=h.guest.beat;
 if(!b||!h.seated||!worn('tideglass'))return;
 function ripple(age,reply){
   const t=age/.72;
   if(t<0||t>1)return;
   const a=reply?1-t:t;
   const x=600+123*a,y=524+8*Math.sin(t*Math.PI)+1.8*Math.sin(18*t);
   const f=settle01(t/.12)*settle01((1-t)/.21);
   shine(x,y,17,reply?'#ffba3439':'#64faff39');
   glassScale(x,y,reply?-1:1,.22*Math.cos(t*6),reply,f,16,.86);
   const hit=1-Math.min(1,Math.abs(a-.49)*5);
   if(hit)shine(660,491,20*hit,reply?'#ffaf3199':'#57e6ff8f')
 }
 b.taps.forEach((tap,i)=>{
   if(!b.recall)ripple(b.time-knockDelay-tap,false);
   if(i<b.next&&h.at==='supper'&&h.action==='sit')ripple(answerAt(b)-tap,true)
 })
}
