// A climb is measured in bark passing through the hands. Each palm stays
// on one point of the stem while the other travels past it and closes.
// The same sequence plays backwards on the descent, including a reversal
// in the middle of a step. Positions here are art pixels along the stem.
const palmSpan=38; // Also the distance between haul sounds in rideVine.
function vineHands(distance){
 const q=distance/palmSpan;
 const t=q-Math.floor(q),rise=settle01((t-.12)/.76);
 const fixed=[(t-.5)*palmSpan,0];
 const reach=[fixed[0]+palmSpan*(1-2*rise),-6*Math.sin(Math.PI*rise)];
 return Math.floor(q)%2?[fixed,reach]:[reach,fixed]
}
function lianaPose(p,m,near,far,hand,other){
 const v=p.vine||p.vineExit;
 const age=v.age;
 const out=p.vine?0:clamp((T-v.at)/.15,0,1);
 const hold=1-settle01(out);
 const dir=p.vine?p.face:v.face;
 const d=dir*p.face,sil=which==='silvio';
 const angle=v.theta*dir,c=Math.cos(angle),s=Math.sin(angle);
 const speed=v.omega*v.len*dir;
 const drive=Math.tanh(speed/485);
 const load=drive*drive;
 const effort=v.pull;
 const step=Math.PI*v.phase/palmSpan;
 const knees=Math.sin(step-.54);
 const breathe=Math.sin(age*3.75);
 const strain=Math.sin(Math.PI*clamp(age/.164,0,1));
 const stretch=Math.sin(Math.PI*clamp((age-.096)/.236,0,1));
 const weight=hold*settle01((age+.014)/.108);
 const legs=hold*settle01((age+.02)/.152);
 const top=-148/m.k;
 // Spin the shoulder line about the high hand. Below it the chest and
 // the eyes level out progressively. The knees lead across the bottom.
 const high=settle01(angle/.92);
 const along=(sil?65:70)+5*load+5*strain-8*stretch+1.7*breathe-13*high
     -effort*(32+4*Math.cos(2*step));
 const away=(sil?51:47)+10*high+3*drive+effort;
 const lean=(sil?.085:.02)-angle*.78-.09*drive+.14*effort;
 const look=-.2-.41*angle-.15*high+.19*drive-.21*effort+.03*breathe;
 const x=(s*along-c*away-58*Math.sin(lean))*d;
 const y=top+c*along+s*away+58*Math.cos(lean);
 // On a backward launch keep the old heading until the shoulders turn.
 m.turn=lerp(d<0?1:0,m.turn,1-hold);
 m.yaw=m.view=m.turn*Math.PI;
 m.sideways=Math.cos(m.view);
 m.s={...m.s,steel:0};
 climbSpine(m,x,y,lean,look,weight);
 // Keep the trains lifted on the approach to the top of the arc.
 const swell=.29*s+.16*drive;
 m.s.curls=(m.s.curls??p.face)+dir*swell*weight;
 m.s.ribbon=(m.s.ribbon??.7*p.face)+dir*(swell-.18*c)*weight;
 // Lift the shoulders through the pull rather than stretching the arms.
 m.sy-=effort*weight*7;
 m.sx+=effort*weight*4*m.sideways;
 const reach=vineHands(v.phase);
 for(const i of [0,1]){
   const [offset,lift]=reach[i];
   const a=lerp(i?0:19+4*high,offset,effort)/m.k,b=lift*effort/m.k;
   placeLimb(m,i?other:hand,!!i,false,(a*s+b*c)*d,top+a*c-b*s,0,
     hold*(i?settle01((age+.01)/.066):settle01((age+.015)/.108)))
 }
 const push=drive*settle01((age+.03)/.21);
 for(const i of [0,1]){
   const side=i?-1:1;
   const leg=i?far:near;
   const lift=side*knees;
   const thigh=(i?.18:1.04)+.70*angle+(i?.47:.88)*push
       -.2*load-.3*strain+.16*stretch+(sil?.13:0)+.03*breathe;
   const shin=(i?-1.08:-.21)+.75*angle+(i?.19:.7)*push
       -.17*load-.23*strain+.07*breathe;
   const foot=i?.85:.26;
   const u=m.hx+d*(side*6+69*Math.sin(thigh)+65*Math.sin(shin));
   const w=m.hy+69*Math.cos(thigh)+65*Math.cos(shin);
   // Pinch the trailing stem between the feet for the pull. One heel
   // lifts against the vine as the other leg extends and takes the load.
   const heel=along+143+32*lift-9*high;
   const brace=side*8-21;
   const a=lerp(u,d*(s*heel+c*brace),effort);
   const b=lerp(w,top+c*heel-s*brace,effort);
   const tip=lerp(foot-.66*angle-.25*push,.18+.49*lift-angle,effort);
   placeLimb(m,leg,!!i,true,a,b,d*tip,legs)
 }
 // Let the free hand linger for one beat. Celia holds an open diagonal,
 // Silvio folds the elbow towards the red wool he remembers at the cuff.
 if(out>0){
   // At 120 Hz the palm opens over six steps. Leave twelve for the
   // recovery so the wrist can travel forward with a full-speed release.
   const q=settle01(Math.min(out*3,(1-out)*1.5));
   // In profile a hand rising behind the curls disappears. Follow the
   // arc in front of the face first, letting the fingers open into air.
   placeLimb(m,hand,false,false,m.sx+(sil?57:52),m.sy+(sil?-24:-68),0,q);
   placeLimb(m,other,true,false,2*m.core-m.sx+(sil?15:-76),m.sy+(sil?49:17),0,q*.91);
   if(sil)placeLimb(m,far,true,true,m.hx-53,m.hy+56,.84,q*.68)
 }
 // A short root leads straight into a mantle. Begin the bank reach
 // from these loaded arms, never from the generic airborne position.
 if(p.grip)wallPose(p,m,near,far,hand,other)
}
function drawLianaRider(p){
 if(!p.vine&&(!p.vineExit||T-p.vineExit.at>=.15||p.ground||p.dash||p.wall||p.wet))return false;
 return driveFigure(p,lianaPose)
}
