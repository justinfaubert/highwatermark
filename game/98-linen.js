// Birdy stops folding. The room owns her presence, never an animation
// timer. Only the decision belongs to the journey.
const cleanEnd=(()=>{
 const visiting=()=>place==='berta'&&inStory()&&which==='celia'&&!!arc.journey.body?.linen;
 let owner,reach=0,side=-1,wait=0,progress=0,sealed=0,ready=false,again=false;
 function roomStep(p,dt){
   if(!visiting())return;
   const b=arc.journey.body,x=p.x-662*bertaK;
   if(b!==owner){owner=b;reach=wait=0;side=x<0?-1:1}
   wait=Math.max(0,wait-dt);
   // Finish folding before turning to someone who came by the balcony.
   if(x*side<-46&&reach<1)side=-side;
   const near=abs(x),offer=side*x>=-46&&bodyMemory.untreated()&&!wait;
   const target=x*side<-46?0:offer&&near<164?(b.hand==='refused'?10:28):near<300&&!wait?7:0;
   reach+=clamp(target-reach,-32*dt,29*dt)
 }
 function room(l,y){
   if(!visiting()||!art.birdyOffer)return;
   const i=owner===arc.journey.body?Math.round(reach):0;
   g.save();g.translate(Math.round(662*bertaK-l),Math.round(y+1));g.scale(side,1);
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.fillStyle='#1d091880';g.beginPath();g.ellipse(0,0,28,4,0,0,rad);g.fill();
   g.drawImage(art.birdyOffer,i%6*224,Math.floor(i/6)*320,224,320,-55,-151,112,160);
   g.restore()
 }
 function begin(){
   if(!visiting())return;
   if(!bodyMemory.untreated()){
     if(arc.journey.body.hand==='bound')say([['Birdy','Make a fist.'],['Celia','I can.'],['Birdy','I know you can. I want to see you open it.']]);
     else say([['Birdy','Let me get the last of this folded.']]);
     return
   }
   hero.vx=0;
   again=arc.journey.body.hand==='refused';ready=false;progress=sealed=0;
   taleTouch=false;tale.act='linen';tale.t=0;tipTime=toastTime=0;setMode('tale')
 }
 function finish(){
   if(!sealed){arc.journey.body.hand='refused';wait=1.1}
   else {reach=0;wait=2}
   taleTouch=false;tale.act=null;setMode('play')
 }
 function step(dt){
   tale.t+=dt;
   if(any('pause','dash')){finish();return}
   if(sealed){
     const old=sealed;sealed+=dt;
     if(old<.81&&sealed>=.81)SFX.play('homeRelease',{strength:.64});
     if(sealed>=1.91)finish();
     return
   }
   // Walking up with Use held is not consent. Wait for a new action.
   const hand=held('jump')||held('use')||taleTouch;
   if(!hand||hit('jump')||hit('use'))ready=true;
   if(tale.t<.21||!ready)return;
   const prev=progress;
   progress=clamp(progress+dt*(hand?1.16:-1.94),0,1);
   if(prev<.54&&progress>=.54)SFX.play('wetCuff',{strength:.7});
   if(progress<1)return;
   sealed=dt;
   const b=arc.journey.body;b.hand='bound';b.bruise=0;
   hero.hp=Math.min(hero.max,hero.hp+2);
   recordNote(again?'cleanEnd':'twoStripes')
 }
 function paint(fw,t){
   g.save();
   const hold=settle01(progress),contact=progress>=.54&&sealed<1.36;
   const sheet=openingLight.get(contact?'birdyPress':'birdyLinen');
   if(sheet){
     // Her gaze leads the cut. On a second offer she waits with her
     // eyes already down. Release draws the hand back before contact.
     const look=sealed?1-settle01((sealed-1.33)/.24):
       again?1:Math.max(settle01(progress/.46),.96*settle01((t-.75)/.39)*(1-settle01((t-1.62)/.33)));
     const frame=Math.round(4*(contact?settle01((progress-.54)/.46)*(1-.62*settle01((sealed-.86)/.48)):look));
     const w=1280,h=720;
     const {x,y,s}=taleLook({width:w,height:h},contact?710:774,contact?352:306,
       contact?1.02+.061*settle01((progress-.54+sealed)/1.86):1.004+.052*settle01(t/3)+.036*hold);
     g.drawImage(sheet,frame%3*w,Math.floor(frame/3)*h,w,h,x,y,w*s,h*s)
   }
   taleBlack(Math.max(.64*(1-settle01(t/.19)),settle01((sealed-1.69)/.22)));
   if(t>1.55&&!progress&&!sealed){
     const hint=wasTouch?'Hold the cloth':controller?'Hold A   Give her your hand':'Hold E   Give her your hand';
     g.globalAlpha=settle01((t-1.55)/.32);
     g.fillStyle='#15091ee8';g.fillRect(fw/2-208,641,416,42);
     pix(hint,fw/2,663,2,cream)
   }
   g.restore()
 }
 return {visiting,roomStep,room,begin,step,paint}
})();
