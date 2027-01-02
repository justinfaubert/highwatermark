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
 if(soundingCuff.active()){
   g.translate(-128,-208);
   soundingCuff.draw(g,which==='celia'?'airC':'airS',i,-sailAir.facing(p))
 }
 g.restore();return true
}

// At the open shutter. The breeze runs on the film clock while the
// street is paused. Hold the shutter wide to catch the full draught.
// The line of action carries across the cut, with room for the gust.
const unpin=(()=>{
 const cut=1.14,fade=.56,sweepTimes=[.24,.155,.22];
 let at,open,leaving,armed,first,lean,exposure,pose,travel;
 function begin(){
   if(which!=='celia'||!art.offcutPin||!art.offcutWind)return;
   at=T;open=leaving=lean=exposure=pose=travel=0;armed=false;first=true;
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
     leaving+=dt;
     if(leaving>fade){finish();return}
   }
   const hand=held('jump')||held('use')||taleTouch;
   if(!hand||any('jump','use')&&t>.2)armed=true;
   if(was<.46&&t>=.46)SFX.play('wetCuff',{side:-.5,strength:.43});
   if(was<cut+.04&&t>=cut+.04)SFX.play('pinBowl');
   if(t<cut)return;
   const push=!leaving&&(armed&&hand||held('up'));
   lean=push?lean+dt:0;
   open+=((push?1:0)-open)*(1-Math.exp(-dt*6));
   const wind=clamp((seaBreeze(830,at+t)-.22)/.7,0,1);
   // The first breath lifts the hair from her shoulder. Keep her eyes
   // open after she lifts her head. Further gusts affect the loose length.
   const firstBreath=settle01((t-1.35)/.62);
   const catchWind=1-settle01((lean-1.78)/.83);
   const breeze=settle01((t-2.25)/.61)*wind;
   const aim=leaving?0:firstBreath*(2+Math.max(.76*breeze,open*Math.max(breeze,catchWind)));
   // Only painted keys can hold. Once a fold starts across the shoulder,
   // finish the sweep even if a change of pressure reverses the next one.
   if(!travel&&Math.abs(aim-pose)>.60)travel=Math.sign(aim-pose);
   if(travel){
     const crossing=Math.min(pose,pose+travel);
     exposure+=dt*travel/sweepTimes[crossing];
     if(Math.abs(exposure-pose)>=1){
       pose+=travel;travel=0;exposure=pose
     }
   }
   if(!leaving&&first&&exposure>1.46){first=false;SFX.play('homeRelease',{strength:.71})}
   if(leaving)return;
   if(t>1.4&&(hit('attack')||hit('down'))){leaving=dt;return}
   if(t>=8.6&&!push&&open<.15)leaving=dt
 }
 function paint(fw,t){
   const pin=t<cut,w=1024,h=576,wide=fw>W;
   const cols=pin?3:4,img=pin?art.offcutPin:art.offcutWind;
   g.save();
   // Match on the gold bead between the two clean hand drawings.
   // Cut in to the lock when it gives. Keep the doubled fingers and
   // the last part of the pin outside the close lens at both widths.
   let i,z,cx,cy;
   if(t<.48){
     i=0;z=1+.062*settle01(t/.55);
     cx=333+fw*(wide?.205:.116)/(1.25*z);cy=246
   }else if(t<.74){
     const u=settle01((t-.48)/.28);
     i=4;z=1.76+.024*u;
     cx=164+fw*(wide?.20:.11)/(1.25*z)+30*u;cy=144
   }else if(pin){
     const u=settle01((t-.74)/(cut-.74));
     i=Math.min(8,5+Math.floor((t-.74)*30));
     z=1.72-.07*u;cx=wide?682:758;cy=284+21*u
   }else{
     i=Math.round(4*exposure);
     // Locate the loose curl against her cheek before opening onto the room.
     const reveal=settle01((t-1.84)/1.08);
     z=1.22+.55*(1-reveal)+.045*open+.022*settle01((t-3)/5.6);
     cx=181+fw/(2*1.25*z);cy=190+62*reveal-6*open
   }
   const {x,y,s}=taleLook({width:w,height:h},cx,cy,z);
   g.drawImage(img,i%cols*w,Math.floor(i/cols)*h,w,h,x,y,w*s,h*s);
   taleBlack(Math.max(1-settle01(t/.21),settle01(leaving/fade)));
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
