// The ridge above the lift house. Someone repaired a bowl, then put it
// outside with a handful of straw. One chick, one parent on the day shift.
// All poses come from eavesDoves. Pivots are the toes or the wing root.
const terraceLife=(()=>{
 const X=1894,Y=566,lipX=-21,lipY=-19;
 const poses=[
   [44,87,292,232,226,308],[432,32,268,287,599,308],
   [778,119,355,200,973,308],[1167,140,324,179,1353,307],
   [51,340,292,347,201,578],[398,383,322,276,578,551],
   [765,434,359,214,969,542],[1174,452,351,239,1346,519],
   [11,754,372,238,197,975],[445,767,291,214,585,966],
   [827,722,270,269,944,970],[1196,695,275,295,1320,970]
 ];
 const climb=.74,lap=2.18,glide=.94;
 // All times are offsets into this visit. The roost record already follows
 // the player through a save and disappears on leaving the roofs.
 function nest(limit=local){
   const v=hero.roost?.nest;
   return v&&[v.out,v.back,v.home].every(t=>Number.isFinite(t)&&t>=0&&t<=limit)&&
          (!v.back||v.out&&v.back>=v.out+climb)?v:null
 }
 function tick(j,dt){
   if(!roostClock(roosts.roofs))return;
   const v=nest()||(hero.roost.nest={out:0,back:0,home:local});
   const d=abs(hero.x-X),height=hero.y-Y;
   const near=height<85&&height> -136;
   const hard=T-hero.impactAt<2*dt&&hero.impactSpeed>440&&!worn('cork');
   const running=abs(hero.vx)>210&&!hero.strolling&&!hero.sneak;
   const rush=near&&(d<52||d<(hero.dash?235:hard?206:running?(worn('felt')?100:161):0));
   const runner=j.met&&onDuty(j)&&tesaRoute(j);
   const steps=runner&&abs(runner.x-X)<146&&abs(runner.y-Y)<70;
   const bell=T-j.strokeAt>=.16&&T-j.strokeAt<.16+dt;
   if(!v.out){
     if(rush||steps||bell){
       v.out=local;
       if(d<485&&abs(height)<398)
         SFX.play('wings',{x:clamp((X-leftEdge())*2/frameWidth()-1,-1,1)})
     }
   }else if(v.back){
     if(local-v.back>=glide){v.home=local;v.out=v.back=0}
   }else{
     // Only turn in at the far end of the circuit. A runner underneath
     // costs another lap. Standing back or walking slowly lets her land.
     const t=local-v.out-climb-lap/2;
     if(t>=0&&t%lap<dt&&!steps&&!rush&&(!near||d>71))v.back=local
   }
 }
 function ink(i,x,y,k,angle=0,dir=1){
   const [l,t,w,h,c,f]=poses[i];
   g.save();g.translate(x,y);g.rotate(angle);g.scale(dir*k,k);
   g.drawImage(art.eavesDoves,l,t,w,h,l-c,t-f,w,h);g.restore()
 }
 function curve(a,b,c,d,u){
   const t=1-u;return t*t*t*a+3*t*t*u*b+3*t*u*u*c+u*u*u*d
 }
 function fly(v,age){
   let x,y,dir=1,bank,k=1;
   if(v.back){
     const t=clamp((local-v.back)/glide,0,1);
     x=curve(-195,-195,-9,lipX,t);
     y=curve(-145,-76,-170,lipY-13,t);
     bank=.24-.62*settle01((t-.68)/.32);
     k=lerp(.85,1,t)
   }else if(age<climb){
     const u=age/climb;
     x=curve(lipX,-11,85,85,u);
     y=curve(lipY-13,-76,-92,-145,u);
     bank=-.36*(1-u);k=1-.15*u
   }else{
     const theta=rad*(age-climb)/lap;
     x=-55+140*Math.cos(theta);
     y=-145-75*Math.sin(theta);
     dir=Math.sin(theta)>0?-1:1;
     k=.85-.14*Math.sin(theta);
     bank=-dir*.22*Math.cos(theta)
   }
   const beat=age*4.6+.22*Math.sin(age*4);
   const wing=[4,5,6,7,6,5][Math.floor(beat*6)%6];
   ink(wing,x,y+2*Math.sin(rad*beat),.156*k,bank,dir)
 }
 function paint(){
   if(!art.eavesDoves||X+138<leftEdge()||X-246>leftEdge()+frameWidth()||
      Y+8<scrollYpx||Y-273>scrollYpx+H)return;
   g.save();g.translate(X,Y);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   // The camera samples the interval just before this tick. A new turn
   // must still be at the far rim of the loop on that first rendered frame.
   const v=nest(local+STEP),age=v?.out?Math.max(0,local-v.out):0;
   // The young bird sleeps low in the bowl until the adult turns for home.
   const t=(local-(v?.home||0))%10.6,returning=v?.back?local-v.back:0;
   const landed=v?.home>.2&&local-v.home<1;
   const stir=v?.out?1-settle01(age/.31)+settle01((returning-.42)/.36):
     (landed?1:settle01(t/.36))*settle01((4.68-t)/.62);
   const beg=v?.out?returning>.77:landed||t>.66&&t<3.42;
   const draw=beg?11:stir>.44?10:9;
   const nudge=draw===11?.84*Math.sin(15*local):0;
   ink(8,0,0,.16);
   ink(draw,15,-12-1.1*stir+nudge,.081);
   // Put the same foreground lip back over the chick's feet.
   const [l,,w,,,base]=poses[8];
   g.drawImage(art.eavesDoves,l,878,w,112,(l-197)*.16,(878-base)*.16,w*.16,112*.16);
   if(v?.out)fly(v,age);
   else{
     // The bill meets the open gape twice. The hen looks up between feeds.
     const u=t<1.92?t:t-1.58;
     const pitch=t>3.4?0:settle01((u-.66)/.46)*settle01((1.84-u)/.37);
     const pose=pitch>.16?2:t<.48||t>1.85&&t<2.32||t>7.2&&t<8.47?1:0;
     const bow=pose===2?-.24+.62*pitch:.024*Math.sin(local*3.6);
     ink(pose,lipX,lipY,.163,bow)
   }
   g.restore()
 }
 return {tick,paint}
})();
