// What she carries back. The save holds the outing, never a pose, camera
// or timer for the player. Feet, input buffers and collisions stay with
// the ordinary motor. Only the neutral part of a stance is available.
const bodyMemory=(()=>{
 const {min,max,hypot,sin}=Math;
 const limits={outside:90,load:1,salt:40,bruise:60,returns:255};
 const valid=b=>b==null||typeof b==='object'&&
   Object.entries(limits).every(([k,n])=>Number.isFinite(b[k])&&b[k]>=0&&b[k]<=n)&&
   (b.hand===undefined||['cut','refused','bound','closed'].includes(b.hand))&&
   (b.linen===undefined||typeof b.linen==='boolean')&&
   Number.isInteger(b.returns)&&(b.bell===undefined||typeof b.bell==='boolean')&&['pending','cuff'].every(k=>typeof b[k]==='boolean');
 const empty=()=>({outside:0,load:0,salt:0,bruise:0,returns:0,pending:false,cuff:false,bell:false});
 const story=()=>inStory()&&which==='celia';
 const history=()=>arc.journey.body??=empty();
 let subject,owner,still,age,kind,tension,ache,frame,anchor,wet,ringing,release;
 function clear(){
   subject=hero;owner=arc.journey;still=age=frame=wet=0;release=null;ringing=false;kind='';anchor=hero.x
 }
 function rest(){
   if(!story())return;
   const b=history();
   if(untreated())b.hand='closed';
   delete b.linen;
   Object.assign(b,empty(),{returns:b.returns});
   clear()
 }
 function cross(from,to,retry){
   clear();
   if(!story())return;
   const b=history();
   if(retry){
     // A death before making it back leaves the chance for the next attempt.
     if(untreated())delete b.hand;
     rest();return
   }
   delete b.linen;
   if(to==='berta'&&untreated()&&hero.hp<hero.max)b.linen=true;
   // Starting the prologue, loading a Visit or opening a door preview
   // is not walking back into her room from the street.
   b.pending=to==='berta'&&from==='waterside'&&b.outside>0&&
     (!b.returns||b.outside>=20||b.load>.64||b.bruise>0||b.cuff||b.bell);
   if(to==='berta')b.outside=0
 }
 function untreated(){
   return story()&&['cut','refused'].includes(arc.journey.body?.hand)
 }
 function struck(){
   if(!story())return;
   const b=history();b.bruise=60;
   if(place==='viaduct'&&arc.journey.rung&&!b.hand)b.hand='cut'
 }
 const ramp=(t,start,duration)=>settle01((t-start)/duration);
 const pulse=(t,a,b,c,d)=>ramp(t,a,b-a)*(1-ramp(t,c,d-c));
 function idle(p){
   return p.ground&&!p.wet&&!p.dash&&abs(p.vx)<2&&westPier.quiet(p)&&
     !landfall.busy()&&!doorway.busy()&&!held('up')&&!held('down')&&
     !peanutMoment()&&!washingRun.speaking()&&!seaView.gesture()&&!arc.journey.home?.seat&&
     !arc.journey.home?.assay?.work
 }
 function tick(p,dt){
   if(!story()||inSwim())return;
   if(subject!==p||owner!==arc.journey)clear();
   const b=history(),home=place==='berta';
   if(!home)b.outside=min(limits.outside,b.outside+dt);
   if(p.wet){
     wet+=dt;b.salt=limits.salt;
     if(wet>.38)b.cuff=true
   }else{
     wet=0;b.salt=max(0,b.salt-dt);
     if(!b.salt)b.cuff=false
   }
   if(p.hp===p.max&&untreated())b.hand='closed';
   b.bruise=p.hp===p.max?0:max(0,b.bruise-dt);
   const work=clamp((hypot(p.vx,p.vy*.79)-175)/200,0,1);
   const strain=p.vine||p.climb||p.grip||p.dash||p.attack;
   b.load=clamp(b.load+dt*(strain?.29:work>.08?.145*work:home&&!b.pending?-.125:-.038),0,1);
   if(p.impactAt===T&&p.impactSpeed>530){
     const cost=clamp((p.impactSpeed-530)/1980,0,.21);
     b.load=min(1,b.load+cost*(worn('cork')?.52:1))
   }
   const available=idle(p);
   if(still>.11&&!available&&p.ground&&westPier.quiet(p)){
     // Let go of the previous shape over the first stride. No delay in
     // starting the stride itself. A leap or a cut takes over at once.
     const m=neutral();shape(m,p,b);release={at:T,face:p.face,m}
   }
   if(release&&(p.face!==release.face||!p.ground||T-release.at>.18||!westPier.quiet(p)))release=null;
   still=available?still+dt:0;
   if(!available){age=0;kind=''}
   if(!kind&&still>.46&&livingCelia()){
     if(home&&b.pending&&local>.59){
       kind='home';anchor=p.x;b.pending=false;b.returns=min(255,b.returns+1);
       tension=b.load;ache=injury(p,b);
       ringing=!!b.bell;b.bell=false
     }else if(b.cuff&&!b.pending&&still>.68&&(!home||frame<.03)&&!atRopeHere()){
       kind='cuff';b.cuff=false
     }
   }
   const before=age;
   if(kind)age+=dt;
   if(kind==='home'){
     if(before<1.05&&age>=1.05)SFX.play('homeRelease',{strength:.72+.28*tension});
     frame=pulse(age,0,1.28,2.95,4.62);
     if(age>=4.62){kind='';age=0}
   }else{
     // Give back the camera on the very first moving tick. The last
     // fraction coasts out, following her rather than an empty doorway.
     frame=max(0,frame-dt*2.35);
     if(kind==='cuff'){
       if(before<.58&&age>=.58)SFX.play('wetCuff',{strength:.94});
       if(before<.641&&age>=.641)castOff(p,b);
       if(age>1.47){kind='';age=0}
     }
   }
 }
 function atRopeHere(){return onRoofs()&&atRope()&&arc.journey.lesson}
 function injury(p,b){return clamp((1-p.hp/p.max)*.76+.49*min(1,b.bruise/32),0,1)}
 const current=()=>story()&&owner===arc.journey&&subject===hero;
 const neutral=()=>({clock:T,step:.67,advance:0,run:0,lean:0,look:0,wind:0,rise:0,dip:0});
 // The swing and its little shower of brine originate at the same
 // painted wrist. Use the game's own gravity and surface contacts.
 function castOff(p,b){
   const m=neutral();shape(m,p,b);
   const rig=westPier.stridePose(m,[{x:-25,y:-34},{x:9,y:-34}]);
   const [a,f]=rig.near,k=p.h/(147*3.25),c=Math.cos;
   const x=rig.x-31*c(rig.pitch)-rig.sy*sin(rig.pitch)-69*sin(a)-78*sin(f);
   const y=rig.y-31*sin(rig.pitch)+rig.sy*c(rig.pitch)+69*c(a)+78*c(f);
   for(const [vx,vy,r] of [[67,301,2],[97,168,3],[153,96,2],[184,142,1]]){
     const contact=(Math.sqrt(vy*vy-2240*y*k)-vy)/1120;
     fx(p.x+p.face*x*k,p.y+y*k,p.face*vx,vy,contact,'spray',r===3?cold:'#f6f4e9',r)
   }
 }
 function pose(m,p){
   if(!current()||p!==hero||m.rise||m.shift||m.sea||m.flight||m.catchArm||atRopeHere())return;
   if(release&&p.ground&&p.face===release.face&&westPier.quiet(p)){
     const w=1-ramp(T-release.at,0,.18),last=release.m;
     for(const k of ['dip','lean','look','wind','rise'])m[k]+=last[k]*w;
     m.bearing={};
     for(const k in last.bearing)m.bearing[k]=last.bearing[k]*w;
     return
   }
   if(still&&idle(p)&&m.advance<.05&&arc.journey.body)shape(m,p,arc.journey.body)
 }
 function shape(m,p,b){
   const q=ramp(still,.06,.33),t=age;
   // The diaphragm is quicker on the intake. Her arms lag her ribs.
   // Small numbers here are in the native 480-high painting.
   const easeArm=kind==='cuff'?1-.88*pulse(t,0,.34,.91,1.46):1;
   const laboured=q*b.load*easeArm,guard=q*injury(p,b)*easeArm;
   const air=sin(4.9*T+.57*sin(4.9*T)),arm=sin(4.9*T-.75);
   let lift=-laboured*(2.8+3.4*air)-guard*2.5;
   let near=-.28*laboured-.38*guard,elbow=-.24*laboured-.94*guard;
   let far=.12*laboured-.07*guard,other=-.11*guard;
   m.dip+=laboured*(5-2*arm)+3*guard;
   m.lean+=laboured*(.115-.032*air)+.08*guard;
   m.look+=laboured*(.094+.042*arm)+.05*guard;
   if(kind==='home'){
     // She listens with her shoulders still up. The ribs release first.
     // Her head follows; only then does she straighten her knees.
     const hold=pulse(t,0,.74,1.05,1.81),fall=pulse(t,1.04,1.89,2.52,3.85);
     const tail=pulse(t,1.16,2.19,2.44,3.61),late=pulse(t,1.28,2,2.33,3.42);
     const relief=1+tension*.24-ache*.16;
     lift+=-7.6*hold+5.6*fall*relief;
     m.dip+=10.8*fall*relief;
     m.lean+=-.055*hold+.092*fall*relief;
     m.look+=-.088*hold+.22*tail-.049*pulse(t,2.9,3.51,3.57,4.23);
     near+=-.115*hold+.134*late;elbow+=-.54*hold+.077*fall;
     far+=.087*hold-.21*tail;other+=-.25*hold-.055*late;
     m.wind+=.085*tail;
     if(ringing&&!worn('tideglass')){
       // Back from the double strike she tests the ear nearest the bell.
       // Use the intact painted ear, earring, hand and cheek at contact.
       m.rise=pulse(t,.11,.84,1.62,2.51);
       m.look-=.049*m.rise
     }
   }else if(kind==='cuff'){
     const glance=pulse(t,0,.36,.76,1.38),reach=pulse(t,.09,.52,.56,.75);
     const recoil=pulse(t,.65,.79,.82,1.19);
     m.look+=.268*glance;m.lean+=.042*glance;lift-=3*reach;
     near-=.47*glance+.09*reach-.22*recoil;
     elbow+=-1.33*reach+.093*recoil-.29*pulse(t,.79,.94,.96,1.27);
     far+=.14*reach
   }
   m.bearing={lift:clamp(lift,-9,8),near,elbow,far,other}
 }
 function focus(){
   if(!current()||place!=='berta')return 0;
   return frame*(1-settle01(abs(hero.x-anchor)/140))
 }
 return {valid,cross,rest,untreated,struck,tick,pose,focus,
   bell:()=>{if(story()){const b=history();b.load=min(1,b.load+.17);b.bell=true}},
   damp:()=>current()&&(arc.journey.body?.salt||0)>33,
   age:()=>current()?age:0,
   action:()=>current()?kind:''}
})();
