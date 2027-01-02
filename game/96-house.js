// At arm's length. Work in room units from the runner's soles. The two
// targets travel in space before we solve the elbows, so the wrist can
// stay on a moving object while the rest of the body changes height.
const houseFigure=(()=>{
 const {sin,cos,PI}=Math;
 const ease=(t,a,b)=>settle01((t-a)/(b-a));
 const span=(t,a,b,c,d)=>ease(t,a,b)*ease(t,d,c);
 const mix=(a,b,w)=>a.map((v,i)=>lerp(v,b[i],w));
 const idleLegs=()=>[[-7.69,-10.46,0],[2.77,-10.46,0]];
 const toe=(f,x,w,h=5)=>[lerp(f[0],x,w),f[1]-h*sin(PI*w),0];
 function ready(){
   const breath=sin(T*2.38+.48);
   return {x:-.6,y:-83.4+.2*breath,pitch:-.035,look:-.035+.02*breath,
     legs:idleLegs(),knees:[[0,0,0],[0,0,0]],lag:-.83+.06*sin(T*3.9),
     wind:0,cloth:1,lift:0,grip:0}
 }
 function sit(h,s){
   const q=h.guest,v=h.seat,r=q.rest,t=q.work?.time||0;
   const down=ease(v,.39,.88),lean=span(v,.22,.64,.65,.99);
   const late=ease(v,.78,1),bow=sin(PI*late);
   const sip=span(t,.48,1.23,1.58,2.24),take=span(t,0,.48,2.24,2.72);
   const taste=span(t,1.09,1.32,1.57,1.82);
   // Settle to listen, relax a foot, then pay attention again when the
   // woman across the table starts to doze. Quiet is an action too.
   const listen=span(r%13.6,1.4,2.7,5.1,6.6);
   const easy=span(r%13.6,6.3,7.2,11.8,13.36)*(1-take);
   const nod=span(r%9.4,3.32,3.52,3.6,4.03);
   const sleep=h.action==='sleep'&&h.at==='supper';
   const still=late*(1-take),eye=h.at==='supper'&&!sleep?-.072:.113;
   const beat=q.beat,beatAge=beat?beat.time-beat.taps.at(-1):50;
   const play=beat&&!beat.recall?ease(beat.time,0,knockDelay)*ease(beatAge,.62,.36):0;
   const rap=play*(1-ease(Math.abs(beatAge-knockDelay),0,.092));
   const hear=beat?ease(answerAt(beat),-.22,.14)*ease(answerAt(beat)-beat.taps.at(-1),.86,.35):0;
   const leanToCup=take*(1-sip);
   const settle=late*((.13*listen-.084*easy)*(1-take)+.017*sin(2.5*T)+.225*take+.172*play);
   s.x+=4.3*lean-2*down-1.64*easy*late+6.1*leanToCup;
   s.y+=30.7*down+1.23*bow;
   s.pitch+=.323*lean+.091*down+settle-.237*sip+.158*leanToCup;
   s.look+=.19*span(v,0,.26,.56,.94)+late*(eye+.018*sin(2*T))+
     still*(.107*nod+.145*easy)+.25*take-.20*sip-.115*taste+.109*rap-.119*hear;
   s.look+=.045*taste;
   s.lag+=.29*lean-.19*down+.063*bow;
   s.legs[1]=toe(s.legs[1],42,ease(v,.17,.66));
   s.legs[0]=toe(s.legs[0],17,ease(v,.46,.88));
   s.legs[1][0]+=3*easy*late;
   s.legs[0][0]-=7*easy*late;
   s.legs[0][1]-=3*easy*late;s.legs[0][2]=.20*easy*late;
   s.knees=[[30,-45+easy,down],[34,-46,down]];
   const grab=(h.seated||q.tidy)?span(v,0,.206,.446,.66):0;
   // While Paz is at the table the knuckles are already at its edge.
   // A rhythm comes from the wrist, not a reach from the lap on every note.
   const table=ease(r,.08,.72)*ease(h.t,101.8,102.6)*ease(h.t,128.8,127.9);
   const rest=[14+3*listen,-54+2*easy,.24,.04];
   const lip=kitchenSet.top-584;
   const edge=mix([21,-55,.28,.24],[49,lip-.5,.02,.33],table*(1-take));
   const wood=[-5-kitchenSet.slide*q.out,-89,2.69,.71];
   // Use the same enamel cup when it is sitting and in the hand.
   const x=s.x+43.4*sin(s.pitch)+(which==='silvio'?20.5:13.4);
   const y=s.y-43.4*cos(s.pitch)-(which==='silvio'?2:4.6);
   const arc=sin(PI*sip);
   s.cup=[lerp(kitchenSet.cupX,530+x,sip)-1.8*arc,lerp(kitchenSet.top-5,584+y,sip)-5*arc,-.11*sip-.46*taste,sip];
   const wrist=[s.cup[0]-530-14+7*sip,s.cup[1]-584+4+(which==='silvio'?6:8)*sip,-.23-1.06*sip,.91];
   const drumming=mix(edge,[49,lip-13+9*rap,-.13+.69*rap,.54],play);
   s.left=mix(mix(rest,wrist,take),wood,grab);
   s.l=Math.max(grab,ease(v,.41,.81));
   s.right=mix([49,lip-.5,.18,.08],drumming,ease(v,.72,1)*(1-listen*(1-table)*(1-take)*(1-play)));
   s.r=ease(v,.32,.78);
   // With the near hand on the chair, take the shell from the belt
   // with the far hand. The same path picks it up on standing.
   if(worn('tideglass')){
     const u=ease(v,.36,.88),f=sin(PI*u),reach=span(v,.03,.35,.88,1);
     const dx=lerp(s.x+5,61,u),dy=lerp(s.y-4,-76,u)-19*f;
     s.right=mix(s.right,[dx-6,dy-2,.22+.5*(1-u),.92],reach);
     s.r=Math.max(s.r,reach);
     s.glass=[dx,dy,.04*u+.36*f,u]
   }
   return s
 }
 function tend(s,t){
   const k=span(t,0,.62,1.22,1.86),step=span(t,0,.46,1.31,1.86);
   const toss=span(t,.56,.9,.93,1.29);
   s.x-=4*k-3*toss;s.y+=48*k;
   s.pitch+=.42*k+.12*toss;s.look+=.275*k+.064*toss;
   s.legs=[toe(s.legs[0],23,step),[lerp(2.77,-35,k),-10.46-9*k,.82*k]];
   s.knees=[[29,-35,k],[-3,-8,k]];
   s.lag+=.67*k+.11*sin(PI*k);
   s.left=mix([11,-53,.85,.86],[38,-44,.65,.01],toss);
   s.l=span(t,0,.54,1.14,1.81);
   s.right=[24,-45,.53,.01];s.r=k;
   return s
 }
 function reach(s,w){
   const t=w.time,rose=w.id==='flower',end=houseJobs[w.id].end;
   const reach=rose?span(t,.19,.7,.86,1.48):span(t,0,.51,.61,1.33);
   const lift=rose?span(t,0,.5,.87,1.48):span(t,0,.48,2.65,end);
   const nose=rose?0:span(t,.64,1.43,2.48,3.09);
   s.x+=2.5*reach;s.y+=.5*reach;
   s.pitch+=.26*reach+.065*nose;s.look+=.10*lift-.19*reach+.175*nose;
   s.lag+=.14*reach+.075*nose;
   const pose=rose?[29,-138-13*span(t,.04,.52,.53,.78),-.31,.85]:
     [26,-144,-.51,.81];
   const hand=mix([8,-76,.25,.8],pose,reach);
   s.left=mix(hand,[10,-120-.67*sin(3*t),-1.27,.9],nose);
   s.left[0]+=13*sin(PI*lift);
   s.l=lift;
   s.right=[6,-71,1.09,.03];s.r=reach;
   return s
 }
 function solve(s,far){
   const a=far?9.85:-9.54,b=far?-30.46:-31.08;
   const x=s.x+a*cos(s.pitch)-b*sin(s.pitch),y=s.y+a*sin(s.pitch)+b*cos(s.pitch);
   const arm=bearing,rest=s.step?.[far?'far':'near']||(far?[-.105,-.245,1.32]:[.149,-.091,1.48]);
   const neutral=arm.moving(x,y,...rest);
   const [u,v,angle,wrap]=far?s.right:s.left,weight=far?s.r:s.l;
   const wx=lerp(neutral[4],u,weight),wy=lerp(neutral[5],v,weight);
   const result=arm.arm(x,y,wx,wy,lerp(rest[2],angle,weight),.72);
   result[8]=wrap*weight;
   return result
 }
 const bearing=bearingTracks();
 function figure(h){
   const w=h.guest.work;
   if(w&&w.time<0)return;
   const s=ready();
   if(h.seat||h.seated)sit(h,s);
   else if(w?.id==='fire')tend(s,w.time);
   else if(w)reach(s,w);
   else return;
   // Carry the actual final step into the reach. The trailing boot may be
   // either one. Keep its depth until it plants and the chair takes weight.
   const elapsed=h.seated?h.seat/(h.guest.pulled?1.74:1.39):w?.time;
   if(elapsed<.22&&livingCelia()&&westPier.ready()){
     const a=ease(elapsed,0,.22),step=westPier.matchStep(hero,null,true);
     for(const key of ['x','y','pitch','wind'])s[key]=lerp(step[key],s[key],a);
     s.lag+=1.37*step.wind*(1-a);
     s.legs=s.legs.map((foot,i)=>mix(step.boots[i],foot,a));
     s.step={near:mix(step.near,[.149,-.091,1.48],a),far:mix(step.far,[-.105,-.245,1.32],a)}
   }
   s.near=solve(s,false);s.far=solve(s,true);
   return s
 }
 // Use the same three-quarter painting as the ordinary walk. Keep her
 // belt above a raised thigh, and take the near hand over the table edge.
 function artAt(ink,path,x,y){
   ink.save();ink.translate(-x,-y);ink.clip(path);
   ink.drawImage(westPier.folio().turn,0,0);ink.restore()
 }
 const bodice=new Path2D('M882 77L905 73L908 88 Q942 93 942 120L929 156Q926 176 935 193L925 210 909 233 901 228 875 202 875 178 868 137 853 100Z');
 const belt=new Path2D('M853 219L868 182Q877 176 901 190L916 196Q925 199 935 191L932 209 917 211 892 203 855 237Z');
 const head=new Path2D('M817 0H962V80L924 78L903 73L881 82L850 94H817Z');
 function atHome(p){
   const w=seaView.gesture();
   if(!w)return;
   const s=ready(),dx=abs(p.x-w.x),t=w.time;
   if(w.id==='pan'){
     // The near knee goes forward, the other under the hip. A hand
     // steadies her on the raised knee while she tucks in the cloth.
     tend(s,t*1.15);
     s.pitch+=.185*span(t,.18,.56,.89,1.42);
     const tuck=span(t,.43,.68,.69,1.01);
     s.left=[clamp(dx,12,46)+6*(1-tuck),-33+6*tuck,.93,.59];
     s.right=[29,-40,.48,.03];s.l=span(t,.14,.56,.82,1.31)
   }else{
     const take=span(t,0,.31,.58,1.08),pull=span(t,.28,.42,.49,.71);
     s.pitch+=.14*take;s.look-=.24*take;
     s.left=[Math.max(4,dx)-5,-114+pull*14,-.12,pull*.86];
     s.right=[5,-66,1.21,.03];s.l=take;s.r=take
   }
   s.near=solve(s,false);s.far=solve(s,true);return s
 }
 function draw(p){
   if(place!=='supper'&&place!=='berta')return false;
   const h=arc.journey.home,s=place==='berta'?atHome(p):figure(h);
   if(!s)return false;
   if(quayWear.enabled()&&quayWear.domestic(p,h))return true;
   if(!livingCelia())return driveFigure(p,(p,m,near,far,hand,other)=>{
     m.s={...m.s,steel:0};m.sideways=1;
     climbSpine(m,s.x/m.k,s.y/m.k,s.pitch,s.look,1);
     const set=(l,f,leg,x,y,r)=>placeLimb(m,l,f,leg,x/m.k,y/m.k,r,1);
     for(let i=0;i<2;i++){
       const l=i?far:near,[x,y,w]=s.knees[i];
       set(l,!!i,true,...s.legs[i]);
       l[2]=lerp(l[2],x/m.k,w);l[3]=lerp(l[3],y/m.k,w);
       set(i?other:hand,!!i,false,...(i?s.far:s.near).slice(4))
     }
   });
   s.shell=b=>artAt(b,bodice,897,214);
   s.waist=b=>artAt(b,belt,897,214);
   s.crown=b=>artAt(b,head,895,70);
   const scale=westPier.resolution();
   const img=westPier.poses().custom(s,T,scale),b=img.canvas.getContext('2d');
   b.save();b.scale(scale,scale);b.globalCompositeOperation='source-atop';
   const glow=b.createLinearGradient(0,22,0,190);
   glow.addColorStop(0,'#ffb6441e');glow.addColorStop(.54,'#df661408');glow.addColorStop(1,'#21125933');
   b.fillStyle=glow;b.fillRect(0,0,img.canvas.width,img.canvas.height);b.restore();
   const d=place==='berta'?p.face:1;
   westPier.shadow(p,{face:d},s.legs.map(([x,y])=>({x:x*3.25,y:y*3.25})));
   g.save();g.translate(snap(p.x),snap(p.y));g.scale(d,1);
   westPier.present(img.canvas,img.x,img.y,img.canvas.width/scale,img.canvas.height/scale);
   g.restore();
   return true
 }
 return {draw,figure}
})();
