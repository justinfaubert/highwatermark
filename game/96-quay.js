// Santa Liria • the red sash. Each exposure is a whole painting. The atlas
// stores a socket as well as a crop: sole, upper fist, or stone lip.
// The motor alone owns travel. Rendering may be repeated between two ticks.
const quayWear=(()=>{
 const {round,abs,sin,cos,PI,min,max}=Math;
 const ease=settle01,turnout=8;
 const enabled=()=>livingCelia()&&!wornMantle()&&!flags.oldSilk&&!!westPier.folio().quayturn?.width;
 const wrap=(x,n)=>((x%n)+n)%n;
 // The first camera cut places her already looking into the bowl.
 // Keep this performance outside save data. It cannot own the controls.
 let basin=null;
 function byBowl(p){basin={actor:p,book:arc.journey,age:0};}
 function step(s,p,dt){
   if(basin){
     if(p!==basin.actor||arc.journey!==basin.book||place!=='berta'||p.wet||!p.ground||p.dash||
        abs(p.x-745)>25||p.face<0||!enabled())basin=null;
     else{
       basin.age+=dt*(abs(p.vx)>5?6:1);
       if(basin.age>=1.58)basin=null
     }
   }
   if(!enabled()){s.quay=null;return}
   const a=s.quay??={phase:0,fleet:false,rest:.5,run:0,air:0};
   const v=abs(p.vx),dx=abs(p.x-s.lastX);
   // Register the incoming blow once. Stick input can already change
   // the velocity in the second half of the recoil.
   if(p.hurt&&!a.hitFace)a.hitFace=-Math.sign(p.vx)||p.face;
   if(!p.hurt)a.hitFace=0;
   // Two thresholds keep half-pressure on a stick from chattering
   // between performances. Change gait without changing the support leg.
   if(!p.ground){a.air+=dt;a.rest=0;return}
   if(a.air){a.phase=.12;a.air=0}
   if(!a.fleet&&v>238&&!p.strolling)a.fleet=true;
   else if(a.fleet&&(v<182||p.strolling))a.fleet=false;
   if(!p.dash&&dx>.022&&dx<12&&v>5){
     a.rest=0;
     a.period=(a.fleet?2*stepLength(p):116)*freight.lens();
     a.phase=a.fleet?wrap(1.84*p.walk,1):wrap(a.phase+dx/a.period,1);
     a.run=a.fleet?1:0
   }else{
     if(!a.rest)a.stop=a.phase;
     a.rest+=dt;
     const stop=a.stop??0;
     a.phase=lerp(stop,round(stop*2)/2,ease(a.rest/.119));
     if(a.rest>.085)a.run=0
   }
 }
 // One sheet per motion, no source rectangle crosses an atlas gutter.
 function ink(ctx,name,i,face,x=0,y=0,size=1){
   const strip=quayWardrobe[name];
   const frame=clamp(round(i),0,strip.length-1);
   const [a,b,w,h,ox,oy]=strip[frame];
   ctx.save();ctx.translate(x,y);ctx.scale(-face*size/2,size/2);
   ctx.drawImage(westPier.folio()['quay'+name],a,b,w,h,-ox,-oy,w,h);
   if(soundingCuff.active())soundingCuff.draw(ctx,name,frame,-face);
   ctx.restore()
 }
 const stages=new Map();
 function plate(name,i,d,n,bob=0){
   if(!stages.has(n)){
     const canvas=document.createElement('canvas');
     canvas.width=canvas.height=176*n;stages.set(n,canvas)
   }
   const c=stages.get(n),b=c.getContext('2d');
   b.clearRect(0,0,c.width,c.height);
   b.imageSmoothingEnabled=true;
   ink(b,name,i,d,n*88,n*(165+bob),n);
   return c
 }
 function glass(study){
   let face=fitting.face,name='turn',i;
   if(!study){
     const {u,at}=glassPhase(),a=at(u),aim=Math.asin(sin(a))/(PI*.5);
     face=cos(a)<0?-1:1;
     i=aim>=0?16-16*aim:16-20*aim
   }else{
     name=study===2?'run':'walk';
     i=wrap(clock*(study===2?381/192:128/116),1)*48
   }
   const master=plate(name,i,face,2),scale=study===2?1.87:study?2:2.31;
   g.save();g.translate(210,524);g.scale(scale,scale);g.imageSmoothingQuality='high';
   westPier.present(master);g.restore();
   return {master}
 }
 function door(phase,step,duck,matrix){
   const dy=(duck||0)-2.4*abs(sin(2*PI*step));
   return {canvas:plate('turn',lerp(turnout,36,phase),1,westPier.resolution(matrix),dy)}
 }
 function echo(p){
   ink(g,'jump',20,p.face,p.x,p.y,p.h/147);return true
 }
 function through(t,...keys){
   const k=clamp(t,0,1)*(keys.length-1),i=min(keys.length-2,Math.floor(k));
   return lerp(keys[i],keys[i+1],k-i)
 }
 // Anticipation ends at the gameplay contact, including the delayed
 // first hit of the running draw and the counter's longer high guard.
 function steel(p){
   const q=clamp(1-p.attack/p.attackTime,0,1),impact=bladeContactPhase(p);
   const before=min(1,q/impact),after=max(0,(q-impact)/(1-impact));
   if(airborneBlade(p)){
     const k=p.flightCut.kind;
     if(k==='fall')return ['air',q<.2?through(q/.2,0,4,12):q<.63?12:24];
     if(k==='lift')return ['air',q<.27?through(q/.27,16,20,8,4):through((q-.27)/.73,4,4,0)];
     if(k==='turn')return ['end',q<.38?through(q/.38,0,8,16,20,24):through((q-.38)/.62,24,28,32)];
     return ['air',q<.26?through(q/.26,0,4,8):through((q-.26)/.74,8,8,20,16)]
   }
   if(p.combo===1){
     const pass=p.bladePass?.swing===p.swing;
     if(pass&&before<.23)return ['run',p.bladePass.entry*48/39+before*5];
     if(q<impact)return ['cut',through(pass?(before-.23)/.77:before,0,4,8,12)];
     if(p.cut<0)return ['cut',through(after,12,28,32,32,28)];
     return ['cut',through(after,12,12,16,20,21,22)]
   }
   if(p.combo===2)return ['cut',q<impact?through(before,21,24,28):through(after,28,28,32,32,32)];
   return ['end',q<impact?through(before,0,4,8,12,16,20,24):through(after,24,24,27,28,30,32)]
 }
 function choose(p,s,m){
   const d=p.face,a=s.quay,rest=a?.rest??1;
   const k=wrap((a?.phase??0)-(rest?0:abs(p.x-s.lastX)/(a.period||116)),1);
   if(p.vine){
     const v=p.vine;
     const i=abs(v.climb)>25?16+12*wrap(v.len,92)/92:clamp(4+8*d*v.theta+1.34*d*v.omega,0,12);
     return ['rope',i,d]
   }
   const game=peanutMoment();
   if(game){
     const t=min(game.age,catGames[game.kind].end-game.age);
     if(game.kind==='silk')return ['pull',t<.25?4:0,game.d];
     const touch=game.kind==='hand'?.5+.5*sin(7*game.age):0;
     const i=t<.33?through(t/.33,0,4):lerp(12,game.kind==='fish'?13:18+touch*2,ease((t-.33)/.43));
     return ['room',i,game.d]
   }
   if(p.hurt){
     const recoil=through(1-p.hurt/.21,0,4,7,10,12,14,16,20,22,24,27,30,32);
     return ['reel',recoil,a?.hitFace||-Math.sign(p.vx)||d]
   }
   if(p.toll)return ['air',32,d];
   if(p.bind)return ['room',16,d];
   if(p.attack)return [...steel(p),d];
   if(guarding(p)){
     const caught=T-p.blockedAt;
     if(caught>=0&&caught<.17)return ['guard',p.blockLine>0?32:p.blockLine<0?20:24,d];
     if(rest<.08)return ['guard',12*wrap(p.guardFace===Math.sign(p.vx)?k:1-k,1),d];
     return ['guard',p.guard<.04?12:16,d]
   }
   if(p.strain===3&&T-p.blockedAt<.24)return ['air',28,d];
   if(p.bootDive||p.boundOff)return ['air',p.bootDive?24:16,d];
   const aim=pearlShot.point(p,s);
   if(aim){
     const {angle,recoil}=aim.shot;
     const i=angle< -1.12?0:angle<-.54?4:angle<-.22?8:angle>.94?24:angle>.31?20:
       recoil>.35?16:abs(p.vx)>145?32:12;
     return ['shot',aim.age>.07?28:i,aim.dir]
   }
   if(p.sneak)return ['room',rest>.08?24:28-4*cos(k*4*PI),d];
   if(p.dash||p.airDodge)return ['jump',20,d];
   if(!p.ground){
     if(p.wall)return ['rope',20,p.wallDir||d];
     if(p.tuck>0)return ['jump',16,m.face];
     const t=clamp((p.vy+710)/1460,0,1);
     const u=min(1,(a?.air??.2)/.125);
     return ['jump',min(through(t,4,8,10,13,17,21,24,28,32),4+28*u),d]
   }
   if(basin&&p===basin.actor&&place==='berta'&&basin.book===arc.journey){
     const t=basin.age;
     if(t<1.36)return ['rise',through(t/1.36,0,0,2,4,9,11,12,16,20,22,25,28,32),1];
     return ['turn',16-8*ease((t-1.36)/.22),1]
   }
   if(m.sea)return ['turn',36,m.face];
   if(m.shift){
     const h=m.shift,t=h.watch?h.phase:1-abs(2*h.phase-1);
     const face=!h.watch&&h.phase>.5?-m.face:m.face;
     const begin=h.rest&&h.watch?turnout:16;
     return ['turn',lerp(begin,h.front?0:36,t),face]
   }
   const land=s.age-(s.landed??-5);
   if(land<.18&&s.impact>.1&&(rest||land<.07))
     return ['jump',through(land/.18,36,40,43,44),d];
   if(rest<.12)return [a.run?'run':'walk',48*k,d];
   if(p.ready>.09&&!peaceful())return ['guard',0,d];
   if(m.rise>.01)return ['home',16*m.rise,d];
   if(onChoir()&&glassGesture(p)?.lift>.12)return ['home',through(glassGesture(p).lift,44,48,52),d];
   const act=bodyMemory.action(),t=bodyMemory.age();
   // The sore palm only borrows a quiet stance. No new recovery lag.
   if(bodyMemory.untreated()&&peaceful()&&act!=='cuff'){
     const beat=act==='home'?t:wrap(rest-.12,13);
     if(beat<.38)return ['turn',lerp(act==='home'||rest>=13?turnout:16,16,ease(beat/.38)),d];
     if(beat<3.66){
       const up=ease((beat-.38)/1.44),down=ease((beat-2.48)/1.18);
       return ['tend',32*up*(1-down),d]
     }
     if(beat<4.62)return ['turn',lerp(16,turnout,ease((beat-3.66)/.35)),d];
     return ['turn',turnout,d]
   }
   if(act==='cuff')return ['home',44+16*t/1.47,d];
   if(act==='home'){
     if(t<.38)return ['turn',turnout*(1-ease(t/.38)),d];
     if(t>4.29)return ['turn',turnout*ease((t-4.29)/.33),d];
     return ['home',t<1.05?0:32+through((t-1.05)/3.24,0,4,4,7,9,12),d]
   }
   if((inLiria()||place==='berta')&&rest>4.2&&!washingRun.speaking()){
     // At home a loose fold attracts a glance. Leave space between gestures.
     const idle=wrap(rest-4.2,14.3);
     if(idle<.48)return ['turn',turnout*(1-ease(idle/.48)),d];
     if(idle<2.53)return ['home',44+16*ease((idle-.48)/2.05),d];
     if(idle<3)return ['turn',turnout*ease((idle-2.53)/.47),d]
   }
   // After setting the last sandal, let the shoulders come round.
   return ['turn',lerp(16,turnout,ease((rest-.12)/.18)),m.face]
 }
 function draw(p,s,m,light){
   if(place==='waterside'&&hoist.on&&hoist.rider===p){
     // Catch the line, take the acceleration in the elbows and ease
     // the grip as the lift reaches speed. Pin the two fists to the
     // standing part of the rope while the wicker hides her sandals.
     const d=hoist.face,t=hoist.t;
     const load=ease((t-.14)/.24),ride=ease((hoist.v-365)/155);
     const i=round(8+4*load-4*ride+4*ease((364-hoist.y)/146));
     const grip=through((i-8)/4,32,26,21);
     g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
     ink(g,'pull',i,d,600-d*grip,snap(hoist.y),p.h/147);
     g.restore();return true
   }
   if(p.climb&&!p.wet){
     const {pole,face,age,exit}=p.climb;
     const w=ease(age/.09)*(exit?1-ease(exit.t):1);
     const u=wrap((610-p.y)/72,1);
     ink(g,'rope',16+12*u,face,lerp(p.x,pole,w),p.y,p.h/147);
     return true
   }
   if(p.wet||place==='lido'&&lidoTurn(arc.journey.home)||p.grip)return false;
   if(!p.attack&&!p.dash&&!p.vine&&!p.hurt&&!p.wall){
     doorway.enter(m,p);if(!m.threshold)bodyMemory.pose(m,p)
   }
   const [name,i,d]=choose(p,s,m),size=p.h/147;
   if(m.threshold){g.save();doorway.perspective(p.x,p.y,m.threshold)}
   const near=g.getTransform().d>PX+.01;
   const x=near?p.x:snap(p.x),y=near?p.y:snap(p.y);
   westPier.shadow(p,m,null,x,y);
   edge(p,name,i);
   g.save();g.translate(x,y);g.scale(size,size);
   if(p.tuck>0&&m.rot&&!p.attack&&!p.hurt){g.translate(0,-78);g.rotate(d*m.rot);g.translate(0,78)}
   const [, ,w,h,ox,oy]=quayWardrobe[name][round(i)];
   if(ox>175||w-ox>175||oy>330||h-oy>21){
     g.imageSmoothingEnabled=true;ink(g,name,i,d)
   }else{
     const c=plate(name,i,d,westPier.resolution(),m.threshold?.duck||0);
     light(c,p,d);westPier.present(c)
   }
   if(worn('tideglass')&&p.ground&&!p.attack&&!m.shift&&!m.sea){
     g.scale(d,1);const a=glassGesture(p);
     if(a)pinGlass(1,-77,1,16,-111,a.lift);else pinGlass(1,-77)
   }
   g.restore();
   if(m.threshold)g.restore();
   if(onDock())westPier.bollards(p);
   return true
 }
 // Palm centres in game units on the nine whole drawings. A stopped
 // player can leave the rope under tension indefinitely. The rope always
 // goes to the painting actually on screen, including the half-strokes.
 function braid(load,up,reach){
   const i=round(lerp(0,through(load,12-4*up,16,20,24,28),reach));
   const k=i/4;
   const x=through(k/8,49,45,32,21,21,19,13,16,18);
   const y=through(k/8,-109,-118,-131,-124,-112,-93,-79,-65,-62);
   return {i,x,y}
 }
 function bell(p,index){
   westPier.shadow(p,{face:-1});
   ink(g,'pull',index,-1,p.x,p.y,p.h/147);
   return true
 }
 // the cup positions are measured at the handle. Sample the
 // guest clock both ways so leaving early still returns it to the cloth.
 function tea(t){
   const u=ease((t-.48)/.75)*ease((2.24-t)/.66);
   const sip=ease((t-1.07)/.21)*ease((1.8-t)/.22);
   const y=through(u,-81,-84,-87,-93,-99);
   const x=through(u,69,48,31,23,18);
   const i=t<.48?12*ease(t/.48):t<1.58?12+16*u:t<2.24?44-16*u:44+12*ease((t-2.24)/.48);
   return {i,cup:[530+x,584+y,-.12*u-.46*sip,u]}
 }
 function domestic(p,h){
   if(place==='berta'){
     const a=seaView.gesture();
     if(!a)return false;
     const pan=a.id==='pan',t=a.time;
     const n=pan?through(ease(t/.54)*ease((1.55-t)/.56),0,4,12,16):
       through(ease(t/.31)*ease((1.03-t)/.36),0,4,4,0);
     const dir=p.face;
     const i=pan?n:4-n;
     const e=pan?min(t,1.55-t):min(t,1.03-t);
     const c=plate(e<.08?'turn':pan?'room':'pull',e<.08?16:i,dir,westPier.resolution());
     westPier.shadow(p,{face:dir});
     g.save();g.translate(p.x,p.y);westPier.present(c);g.restore();return true
   }
   if(!h.seat&&!h.seated)return false;
   const {work,beat,rest}=h.guest;
   if(work&&work.id!=='tea')return false;
   const k=ease((h.seat-.24)/.64);
   const dir=1;
   westPier.shadow(p,{face:dir});
   g.save();g.translate(p.x,p.y);g.imageSmoothingEnabled=true;
   if(h.seat<.87)ink(g,h.seat<.16?'turn':'room',h.seat<.16?16:k*8,dir);
   else{
     const glance=wrap(rest,10.5);
     let i=glance<2.5?56+8*ease(glance/2.5):0;
     if(beat){
       const dt=beat.time-(beat.taps.at(-1)??-2);
       i=8+4*ease(1-abs(dt-knockDelay)/.098)
     }
     if(work)i=tea(work.time).i;
     ink(g,'tea',i,dir)
   }
   g.restore();return true
 }
 // The ledge, rather than the camera or the soles, is the coordinate
 // origin while both hands are planted. A descent uses the same contacts.
 function lip(p,a){
   const {d,t,x,y}=a;
   const u=clamp(t,0,1),f=ease((u-.69)/.31);
   const start=a.reach||0;
   const x0=x+d*3,y0=y+80;
   g.save();g.imageSmoothingEnabled=true;
   if(start>.02||u<.24){
     const reach=1-ease(u/.24);
     const cx=lerp(x0,x-d*4,reach),cy=lerp(y+120,y+148,reach);
     ink(g,'rope',16+6*(1-reach),d,lerp(cx,p.x,start),lerp(cy,p.y,start))
   }else if(u<.71){
     ink(g,'rope',32+12*ease((u-.24)/.47),d,x0,y0)
   }else{
     const x1=x+d*lerp(-16,27,f);
     ink(g,'room',through(f,12,12,4,0),d,x1,y+(1-f)*59)
   }
   g.restore();
   if(onDock())westPier.bollards(p);
   return true
 }
 // The fight keeps its original collision sweeps. The flash belongs to
 // the shorter painted blade. Follow the new hilt and tip through contact
 // instead of hanging a second, invisible sword ahead of the runner.
 const sockets={
   cut:[[0,-70,0,-70],[38,-73,3,-68],[46,-66,78,-40],[61,-86,100,-90],[51,-62,82,-39],
        [50,-62,81,-39],[47,-32,68,-5],[42,-81,71,-90],[41,-124,55,-157]],
   end:[[31,-138,41,-170],[29,-137,28,-172],[19,-135,-12,-156],[-1,-133,-35,-123],
        [17,-122,42,-145],[42,-124,71,-146],[51,-81,87,-83],[51,-63,81,-40],[24,-94,40,-130]],
   air:[[18,-95,-22,-110],[52,-116,78,-140],[45,-57,71,-35],[2,-41,4,0],
        [18,-95,-22,-110],[48,-50,74,-24],[3,-36,5,0],[41,-92,33,-134],[-33,-58,-64,-39]]
 };
 function edge(p,name,i){
   const pts=sockets[name],trail=p.traces;
   if(!pts||!p.attack||!trail||p.traceSwing!==p.swing||trail.length<2)return;
   const k=clamp(i/4,0,8),n=min(7,Math.floor(k)),r=p.h/147;
   const tip=pts[n].map((v,j)=>{
     const t=lerp(v,pts[n+1][j],k-n);
     return j%2?p.y+r*t:p.x+p.face*r*t
   });
   const last=trail.at(-1);
   // Keep the actual arc shape and taper. Fit the last grip and point
   // to the blade without changing any of the motor's saved coordinates.
   const trace=trail.map(point=>point.map((v,j)=>j===4?v:tip[j]+(v-last[j])*.62));
   drawRibbon({...p,traces:trace},{q:1-p.attack/p.attackTime},tip)
 }
 return {byBowl,enabled,draw,step,door,glass,echo,ink,domestic,lip,braid,bell,tea}
})();
