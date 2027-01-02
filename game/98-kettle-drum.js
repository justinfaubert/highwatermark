// The freight clutch. Work is stored in the spring while the handle is
// down. Release inside a moving pair of jaws to advance the ratchet.
// One extra tooth is free on the kick. Match the recorded club transport,
// with a continuous visual count when audio is unavailable.
const freightDrum=(()=>{
 let n,test,goal,water,teeth,pull,armed,grip,latched,after,msg,result,phase,tip,flash;
 const beat=()=>SFX.clubTime()==null?(local+tale.t)*230/118.34:lidoBeat();
 const target=()=>[.52,.75,.44,.63,.81,.58][teeth%6];
 const tolerance=()=>[.14,.117,.11,.12,.103,.114][teeth%6];
 function begin(count,practice){
   if(!practice&&mainHeld())return;
   hero.vx=0;taleTouch=false;tale.act='ratchet';tale.t=0;
   n=count;test=practice;goal=n*3;water=arc.journey.home.lidoNight.freight.tank;
   pull=teeth=latched=after=tip=flash=0;
   grip=armed=false;msg='';result=false;phase=beat();
   tipTime=toastTime=0;setMode('tale')
 }
 function leave(){
   taleTouch=false;tale.act=null;setMode('play');
   if(!test)freight.finishLift(n,latched*17,result);
   else if(result)note('Empty drum   /   No water drawn')
 }
 function release(){
   const good=abs(pull-target())<=tolerance(),double=abs(phase-Math.round(phase))<=.169;
   grip=false;armed=false;
   latched++;water=Math.max(0,water-17);
   if(good){
     teeth=Math.min(goal,teeth+(double?2:1));
     msg=double?'Two teeth':'One tooth';
     SFX.play(double?'lock':'eveningStep');
     if(teeth>=goal){result=true;after=STEP;msg=test?'Spring set':'Freight away';beep('pickup')}
   }else{
     msg=pull>target()?'Past the catch':'Short pull';
     SFX.play('wetCuff',{strength:.7})
   }
   tip=1;flash=good?1:-1
 }
 function step(dt){
   tale.t+=dt;phase=beat();
   if(any('pause','dash')){leave();return}
   if(after){if((after+=dt)>.96)leave();return}
   tip=Math.max(0,tip-dt*1.65);flash*=Math.exp(-dt*7);
   const down=held('jump')||held('use')||taleTouch;
   if(!down)armed=true;
   if(!grip){
     pull=Math.max(0,pull-dt*3.7);
     if(armed&&down&&pull===0){grip=true;SFX.play('wetCuff',{strength:.42})}
   }
   if(grip){
     if(down)pull=Math.min(1,pull+dt*(.83+.62*pull-.06*n));
     if(!down||pull>=1)release()
   }
 }
 const angle=q=>rad*(-.615+.73*q);
 const point=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
 function ring(r,w,c,start=0,end=rad){
   g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.arc(0,0,r,start,end);g.stroke()
 }
 function stroke(a,r,b,w,c){line(...point(a,r),...point(a,b),c,w)}
 function paint(fw,t){
   g.save();
   const img=art.ratchetBed,w=img.naturalWidth*720/img.naturalHeight;
   g.imageSmoothingEnabled=true;g.drawImage(img,(fw-w)/2,0,w,720);
   const ready=abs(pull-target())<=tolerance(),d=abs(phase-Math.round(phase)),strike=d<=.169;
   const pulse=Math.max(0,1-d*3.8);
   g.translate(fw/2-2,330);
   const rim=g.createRadialGradient(0,4,18,0,0,274);
   rim.addColorStop(0,'#23455a');rim.addColorStop(.77,'#081d2d');rim.addColorStop(1,'#020917');
   g.fillStyle=rim;g.beginPath();g.arc(0,0,275,0,rad);g.fill();
   ring(269,2,'#886039');ring(261,1,'#5e523e');ring(211,2,'#594629',angle(0),angle(1));
   for(let j=0;j<=60;j++){
     const a=angle(j/60);stroke(a,j%5?245:232,252,j%5?1:3,j%5?'#9a8056':'#e2bc78')
   }
   const q=target(),w0=tolerance(),lo=angle(q-w0),hi=angle(q+w0);
   if(!result){
     ring(228,22,ready?'#fff390':'#b67024',lo,hi);
     ring(236,3,'#ffdb72',lo,hi);ring(218,3,'#f7bc55',lo,hi);
     for(const a of [lo,hi])stroke(a,204,254,4,gold);
     for(let j=1;j<7;j++)stroke(lerp(lo,hi,j/7),222,233,2,'#633b21')
   }
   const a=angle(pull);
   g.save();g.rotate(a);
   poly([[103,-8],[194,-8],[251,0],[194,8],[103,8]],'#090613');
   poly([[102,-5],[193,-5],[244,0],[193,5],[102,5]],ready?'#ffef9c':'#cf7454');
   line(106,-3,225,-1,cream,2);gem(198,0,10,'#ffc450');g.restore();
   // A mechanical metronome. The cuff adds the approaching weight
   // a fraction of a beat before the stroke, even at zero volume.
   const wornNow=worn('tideCuff');
   ring(111,8,'#422f25');ring(111,2,'#db995f');
   if(wornNow){
     const arc=.169*rad;
     ring(111,6,cold,-rad/4-arc,-rad/4+arc);
     gem(...point((phase-.25)*rad,111),9,'#aefff6')
   }
   ring(96,1,'#718198');
   shine(0,0,70+44*pulse,flash<-.12?'#d5252875':'#4dddf23d');
   pix(test?'Practice':'Freight',0,-57,2,dim);
   write(teeth+' / '+goal,0,-11,38,cream);
   pix(strike?'Drum':'Beat',0,30,2,strike?cold:dim);
   for(let j=-1;j<=1;j++)gem(j*18,62,4+4*pulse,strike?cold:'#32637b');
   for(let j=0;j<goal;j++){
     const x=(j-(goal-1)/2)*28;
     gem(x,146,9,j<teeth?gold:'#3a515e')
   }
   ring(228,10,'#472e22',angle(1)+.12,angle(0)+rad-.12);
   const level=water/100;
   if(level)ring(228,8,water<=34?'#ff8760':'#73dfd9',angle(1)+.12,lerp(angle(1)+.12,angle(0)+rad-.12,level));
   pix('Baths '+water+'%',0,180,2,water<=34?'#ff9762':cream);
   if(tip||result)write(msg,0,-153,25,flash<-.04?'#ff8868':cream);
   g.restore();
   if(wasTouch){lacquerStrip(95,48,142,52);pix('Back',95,42,2,cream)}
   const key=wasTouch?'Hold':controller?'Hold A':'Hold E';
   lacquerStrip(fw/2-401,669,802,72,false);
   write(result?msg:ready?'Release now':grip?'Release in the gold':pull?'Let it return':key+' to pull. Release inside the gold arc.',fw/2,655,23,ready?gold:cream);
   pix(result?test?'No water drawn':'Check the washstand':test?'Empty drum   /   match the beat for two':!water?'The bath tank is empty':water<=17?'Next pull runs the tank dry':'On the beat earns two teeth',fw/2,679,2,cold)
 }
 return {begin,step,paint}
})();
