// The hands, clasps and face are the same ones seen above the waterline.
// Work in a frame aligned to the dive. Turn it about the shot origin, so
// the wrist and muzzle meet the actual round even on a vertical back shot.
function paintNereidWake(o){
 // Echoes hold a frozen pose, with no access to the live aiming stick.
 if(!o.wet||!dressed(o.hero)||o.state!=='dash')return false;
 return paintNereidSwimmer({...hero,...o,stride:o.train||hero.stride,traces:null,attack:0},o)
}
function paintNereidSwimmer(p,frame){
 if(!dressed()||!p.wet)return false;
 const o=frame||heroPose(p);
 // A keyboard charge is still in hand when swimming away from a shot.
 if(p.charging&&o.state==='swim')o.state='aim';
 const free=o.state==='swim'||o.state==='idle';
 // Air load dies away on the first plunge. Ease into the dive, then pitch
 // into a tight turn around the chest when the swimmer changes direction.
 const enter=free?settle01(1-Math.sqrt(Math.max(0,p.stride?.air||0))):1;
 const turn=free?settle01(.5-.5*o.face*(p.stride?.heading??o.face)):0;
 const side=Math.cos(Math.PI*turn);
 const actor=o.face===p.face?p:{...p,face:o.face};
 g.save();g.translate(p.x,p.y-p.h*.5);
 g.rotate(o.angle*o.face*side*enter);
 g.translate(-snap(p.x),p.h*.5-snap(p.y));
 const painted=driveFigure(actor,(body,m,near,far,hand,other)=>{
   if(o.mirror)m.mirror=m.study=true;
   tideStroke(body,o,m,near,far,hand,other,turn,enter)
 });
 g.restore();
 return painted
}
function tideStroke(p,o,m,near,far,hand,other,turn,enter){
 const q=o.progress,state=o.state;
 const phase=o.finPhase*rad,breath=Math.sin(T*2.47);
 const swim=settle01((o.speed-20)/310),fast=settle01((o.speed-335)/565);
 const cut=state==='attack',gun=state==='aim'||state==='shoot';
 const hurt=state==='hurt'?Math.sin(Math.PI*(1-Math.pow(1-q,3))):0;
 const bell=state==='toll'?settle01(q/.15)*(1-settle01((q-.72)/.28)):0;
 const fold=bell*(1-settle01((q-.19)/.18));
 const toll=bell-fold;
 const kick=o.stroke>0?Math.sin(Math.PI*o.stroke/.32):0;
 const tuck=Math.sin(turn*Math.PI),brace=Math.max(tuck,hurt,fold);
 const reach=Math.max(kick,fast,state==='dash'?1:0)*(1-brace);
 // Two cuts follow the pressure arc. A thrust gets its reach from the
 // whole swimmer, with the feet coming together as the point goes out.
 const sweep=clamp((q-.084)/.846,0,1);
 const angle=(o.combo===2?-1:1)*(-1.15+2.26*(1-(1-sweep)**2));
 const thrust=cut&&o.combo===3?settle01((q-.11)/.23)*(1-settle01((q-.59)/.34)):0;
 const strike=cut?settle01(q/.1)*(1-settle01((q-.76)/.24)):0;
 const shot=state==='shoot'?clamp((q-(o.aim?0:.05/.244))/(o.aim?1:1-.05/.244),0,1):0;
 const recoil=Math.sin(Math.PI*Math.min(1,shot*1.7))*Math.exp(-1.9*shot)*(o.heavy?1.65:1);
 const flip=Math.cos(Math.PI*turn),flow=flip<0?-p.face:p.face;
 m.swim=true;m.loose=!cut&&!gun;
 m.turn=turn;m.view=m.yaw=Math.PI*turn;m.sideways=flip;m.spin=m.opening=0;
 m.s={...m.s,wind:swim,steel:cut?strike:0,
   curls:flow*(1.29+.16*swim+.11*Math.sin(phase-.8)),
   ribbon:flow*(1.23+.18*swim+.17*Math.sin(phase-1.64))};
 const pitch=lerp(gun?1.23:.96,1.31,swim)+reach*.17+Math.sin(phase)*.042
   +.12*toll-.22*brace-.064*recoil+(cut&&o.combo!==3?.12*angle:0);
 const drive=thrust*(o.finish?47:22);
 const x=-3+drive-8*recoil-12*hurt;
 const y=-134+(1-swim)*5*breath+3*Math.sin(phase-.91)+13*brace;
 m.pitch=lerp(m.pitch,pitch,enter);
 m.hx=lerp(m.hx,x*flip,enter);m.hy=lerp(m.hy,y,enter);
 m.nod=lerp(m.nod,.14+.035*swim-.045*reach+.03*breath-.19*recoil-.41*hurt,enter);
 const a=m.pitch*flip,sn=Math.sin(a),cs=Math.cos(a);
 m.core=m.hx+58*sn;m.chest=m.hy-58*cs;
 m.neckX=m.hx+84*sn;m.neckY=m.hy-84*cs;
 m.sx=m.core-6*flip-18*tuck+(gun?9:0);m.sy=m.chest+3;
 // Drive the kick from the hip. A bent knee unloads after the thigh,
 // then the ankle finishes the stroke. Point both toes on a long glide.
 // The shoulder can turn to sight a target long before the water lets
 // the fins turn. Resolve the delayed velocity across the swimmer.
 const slip=(920*m.s.kick*Math.cos(o.angle)-390*m.s.tug*Math.sin(o.angle)*m.s.heading*p.face)/350;
 const drift=.35*clamp(slip,-1,1)*(1-.8*reach)*swim;
 for(const leg of [near,far]){
   const sign=leg===near?1:-1;
   const wave=phase+(sign===1?0:Math.PI);
   const beat=(.16+.12*swim)*(1-.76*reach)*(1-.85*thrust);
   const bend=beat*Math.sin(wave);
   const lift=Math.max(0,Math.sin(wave-.74));
   const hip=lerp(2.4+.36*swim+bend+.08*sign,3.01+.055*sign,Math.max(reach,thrust))
      -.49*brace-.16*toll+drift*.68;
   const knee=hip+.46-.29*reach+(.34*lift+.18*sign)*(1-reach)+.73*brace-.26*thrust+drift*.32;
   const root=m.hx+sign*(3+9*tuck),height=m.hy+sign*3;
   const thigh=Math.PI*.5+(hip-Math.PI*.5)*flip;
   const shin=Math.PI*.5+(knee-Math.PI*.5)*flip;
   const kx=root+69*Math.cos(thigh),ky=height+69*Math.sin(thigh);
   const u=kx+65*Math.cos(shin),v=ky+65*Math.sin(shin);
   const foot=(knee-.44+.09*Math.sin(wave-1.14))*abs(flip);
   const out=[root,height,kx,ky,u,v,foot];
   for(let j=0;j<out.length;j++)leg[j]=lerp(leg[j],out[j],enter);
   leg[8]=flip
 }
 // A long catch, bent elbow on the pull, hand returning below the chin.
 // The off hand continues finding purchase through every weapon action.
 for(const arm of [hand,other]){
   const back=arm===other;
   const stroke=.5+.5*Math.sin(phase+(back?Math.PI:0)+.45);
   const pull=settle01(stroke);
   const swing=lerp(.94+.87*pull,.17+2.21*pull,swim);
   const flex=.32+.65*(1-swim)+.68*Math.sin(Math.PI*pull);
   const long=Math.max(reach,thrust);
   let b=lerp(swing+flex*.52,back?-.51:.27,long);
   let f=lerp(swing-flex*.48,back?-.18:-.055,long);
   if(back&&(cut||gun)){
     b=2.5+.31*stroke;f=1.69+.5*stroke
   }
   b=lerp(b,2.33,brace);f=lerp(f,.5,brace);
   b=lerp(b,back?-1.94:1.46,toll);f=lerp(f,back?-1.44:.82,toll);
   const x=back?2*m.core-m.sx:m.sx,y=m.sy+(back?-6:0);
   const kx=x+44*Math.cos(b)*flip,ky=y+44*Math.sin(b);
   const out=[x,y,kx,ky,kx+44*Math.cos(f)*flip,ky+44*Math.sin(f)];
   for(let j=0;j<out.length;j++)arm[j]=lerp(arm[j],out[j],enter)
 }
 if(cut){
   const stab=o.combo===3;
   const len=stab?26+60*thrust:59+7*Math.cos(angle);
   const aim=stab?.04:angle;
   const u=m.sx+len*Math.cos(aim)+22*Math.max(0,-Math.sin(aim)),v=m.sy+len*Math.sin(aim)+(stab?14:11);
   placeLimb(m,hand,false,false,u,v,0,strike);hand[6]=aim
 }else if(gun){
   // The blade and the pistol are distinct grips. Recoil rolls the wrist
   // under the shot whilst the muzzle stays in the pressure flash.
   const x=282*.74,y=-141+(o.aim?0:282*.04),r=-.13*recoil;
   const ux=x-87*Math.cos(r)-10*Math.sin(r),uy=y-87*Math.sin(r)+10*Math.cos(r);
   m.barrel={x,y,angle:r,ux,uy,low:0,recoil,length:87,sidearm:o.sidearm,charge:p.charging?p.hold:0};
   placeLimb(m,hand,false,false,ux,uy,0,1);
   const support=o.heavy&&p.fire?1-settle01((q-.43)/.57):p.charging?settle01(p.hold*2.6):0;
   if(support)placeLimb(m,other,true,false,ux+4,uy+8,0,support)
 }
}
