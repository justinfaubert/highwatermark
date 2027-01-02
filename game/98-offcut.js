// The grip, the folds and the body share one drawing. The same reefing
// state that arrests a fall chooses the exposure, including a missed catch.
function paintOffcut(p){
 const exposure=sailAir.exposure(p);
 if(exposure==null)return false;
 const img=which==='celia'?art.kitCeliaAir:art.kitSilvioAir;
 if(!img?.naturalWidth)return false;
 const i=clamp(Math.round(exposure*4),0,28),k=p.h/294;
 g.save();
 g.translate(p.x,p.y-p.h*.47);g.scale(-sailAir.facing(p)*k,k);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
 g.drawImage(img,i%6*416,Math.floor(i/6)*384,416,384,-128,-208,416,384);
 g.restore();return true
}

// At the open shutter. The breeze runs on the film clock while the
// street is paused. Hold the shutter wide to catch the full draught.
// The line of action carries across the cut, with room for the gust.
const unpin=(()=>{
 let at,lift,v,open,leaving,armed,first;
 function begin(){
   if(which!=='celia'||!art.offcutPin||!art.offcutWind)return;
   at=T;lift=v=open=leaving=0;armed=false;first=true;
   hero.vx=0;taleTouch=false;tale.act='pins';tale.t=0;
   tipTime=toastTime=0;setMode('tale')
 }
 function finish(){
   taleTouch=false;tale.act=null;setMode('play')
 }
 function step(dt){
   const was=tale.t,t=tale.t+=dt;
   if(any('pause','dash')){finish();return}
   if(leaving){
     if((leaving+=dt)>.30)finish();
     return
   }
   const hand=held('jump')||held('use')||taleTouch;
   if(!hand||any('jump','use')&&t>.2)armed=true;
   if(was<.49&&t>=.49)SFX.play('wetCuff',{side:-.5,strength:.43});
   if(was<1.06&&t>=1.06)SFX.play('pinBowl');
   if(t<1.03)return;
   const push=armed&&hand||held('up');
   open+=((push?1:0)-open)*(1-Math.exp(-dt*5));
   const wind=clamp((seaBreeze(830,at+t)-.22)/.7,0,1);
   const firstBreath=settle01((t-1.36)/.59)*(1-settle01((t-2.95)/.96));
   const aim=Math.max(.90*firstBreath,settle01((t-1.35)/.74)*(.79*wind+.09),open);
   v+=dt*((aim-lift)*59-v*11);
   lift=clamp(lift+v*dt,0,1);
   if(first&&lift>.46){first=false;SFX.play('homeRelease',{strength:.71})}
   if(t>1.4&&(hit('attack')||hit('down'))){leaving=dt;return}
   if(t>=8.6&&!push&&open<.15)leaving=dt
 }
 function paint(fw,t){
   const pin=t<1.03,w=1024,h=576;
   const i=pin?Math.round(8*settle01((t-.39)/.39)):Math.round(12*lift);
   const cols=pin?3:4,img=pin?art.offcutPin:art.offcutWind;
   g.save();
   // Keep the sight line above the earring in both aspect ratios.
   const z=pin?1+.034*settle01(t):1.22+.036*settle01((t-1)/6);
   const {x,y,s}=taleLook({width:w,height:h},pin?533:181+fw/(2*1.25*z),pin?246:252,z);
   g.drawImage(img,i%cols*w,Math.floor(i/cols)*h,w,h,x,y,w*s,h*s);
   taleBlack(Math.max(1-settle01(t/.21),settle01(leaving/.30)));
   if(t>3.8&&!leaving&&open<.3){
     g.globalAlpha=settle01((t-3.8)/.35)*(1-open/.3)*.88;
     const hint=wasTouch?'Hold to lean out':controller?'Hold A to lean out':'Hold E to lean out';
     lacquerStrip(fw/2-157,661,314,38,false);
     streetLabel(hint,fw/2-6*hint.length,654,2,cream)
   }
   g.restore()
 }
 return {begin,step,paint}
})();

// An action on the seam is a promise to spend this watch with Inez.
// Let the player take a look, test the tension or go back to the ferry
// without spending the time. Only a snug stitch advances the watch.
const seamTable=(()=>{
 let tension,ready,knotted,done;
 function begin(finish){
   tension=knotted=0;ready=false;done=finish;
   hero.vx=0;taleTouch=false;tale.act='seam';tale.t=0;
   tipTime=toastTime=0;setMode('tale')
 }
 function leave(){
   const fn=done;done=null;taleTouch=false;tale.act=null;setMode('play');
   if(knotted)fn()
 }
 function step(dt){
   tale.t+=dt;
   if(any('pause','dash')){leave();return}
   if(knotted){
     knotted+=dt;
     if(knotted>=1.26)leave();
     return
   }
   const hand=held('jump')||held('use')||taleTouch;
   if(!hand||any('jump','use')&&tale.t>.05)ready=true;
   const was=tension;
   tension=clamp(tension+dt*(ready&&hand?1.14:-1.88),0,1);
   if(tension>=.5&&was<.5)SFX.play('wetCuff',{side:.38,strength:.83});
   if(tension===1)knotted=dt
 }
 function paint(fw,t){
   const i=knotted?2:tension>=.5?1:0;
   g.save();
   // Three changes of lens, deliberately cut on the two changes of grip.
   const z=i===2?1.54+.16*settle01(knotted):i===1?1.19+.14*settle01(tension):1.004+.075*settle01(t/1.8);
   const {x,y,s}=taleLook({width:1024,height:576},[488,620,484][i],[304,218,308][i],z);
   g.drawImage(art.offcutSeam,i*1024,0,1024,576,x,y,1024*s,576*s);
   taleBlack(Math.max(.8*(1-settle01(t/.22)),settle01((knotted-.98)/.28)));
   if(t>.54&&tension<.5){
     g.globalAlpha=settle01((t-.54)/.32)*(1-settle01(2*tension));
     const hint=wasTouch?'Hold the cloth steady':controller?'Hold A to steady the cloth':'Hold E to steady the cloth';
     lacquerStrip(fw/2-191,653,382,42,false);
     streetLabel(hint,fw/2-6*hint.length,646,2,cream)
   }
   g.restore()
 }
 return {begin,step,paint}
})();
