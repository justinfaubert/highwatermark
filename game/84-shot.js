// The sight belongs to the player. The grip solves back from the actual
// muzzle and the legs continue on their own phase underneath the shoulders.
function aimedFigure(p){
 if(oldExposures||peaceful()||p.wet||p.grip||p.bind||p.climb||p.sneak||p.attack||p.toll||p.dash||p.hurt)return false;
 const line=poseAim(p);
 if(!line&&!p.charging&&!p.fire)return false;
 const dir=line&&abs(line[0])>.062?Math.sign(line[0]):line?sight.hand:p.face;
 const s=p.stride||emptyStride();
 // Aim can cross the runner while the movement keys stay held. Keep the
 // contact clock and change only the projected side of the stance.
 const back=p.face===dir?s.back:1-s.back;
 const turn={...p,face:dir,stride:{...s,heading:dir,steel:0,brace:0,back}};
 return driveFigure(turn,(body,m,near,far,hand,other)=>{
   const shot=gunPosition(p,m,dir,line);
   m.barrel=shot;
   const {angle,recoil,ux,uy,low}=shot;
   // Sighted shots raise the shoulder. The free hand checks the barrel
   // at the breech. Hip shots leave that arm free for balance.
   const w=(1-s.air)*(1-m.advance);
   const pose=.8+.2*w;
   const lean=.1+.12*Math.sin(angle)-.16*recoil;
   climbSpine(m,m.hx-7*recoil,m.hy+5*w+7*recoil,lean-m.advance*.025,
     clamp(angle*.35,-.38,.38)-.08,pose);
   m.sx=m.core+5+7*Math.cos(angle);
   m.sy-=5-8*Math.sin(angle);
   if(w>.001){
     placeLimb(m,near,false,true,39,-22,0,w);
     placeLimb(m,far,true,true,-47,-22,0,w)
   }
   placeLimb(m,hand,false,false,ux,uy,0,1);
   const steady=(weaponMode()==='gun'&&!hipStance(p))?(1-low):0;
   const supportX=lerp(m.core-54,ux-7,steady);
   const supportY=lerp(m.sy+57-23*m.advance,uy+12,steady);
   placeLimb(m,other,true,false,supportX,supportY,0,1)
 })
}
function gunPosition(p,m,dir,aim){
 const hip=hipStance(p);
 const lower=aim&&!gunRaised(p)?settle01(1-p.aimRest/.186):0;
 const shot=clamp(1-p.fire/.244,0,1);
 const automatic=!aim;
 const delay=automatic?.05/.244:0;
 const t=clamp((shot-delay)/(1-delay),0,1);
 const recovery=p.fire?Math.sin(Math.min(1,t*1.61)*Math.PI)*Math.exp(-t*1.65):0;
 const recoil=(p.releasing?1.44:1)*recovery;
 // A keyboard shot is assisted after leaving the horizontal barrel.
 // A manual shot and a hip shot start on their own sight lines.
 const tx=aim?Math.atan2(aim[1],aim[0]*dir):0;
 const angle=lerp(tx,1.12,lower)-.145*recoil;
 const c=Math.cos(angle),s=Math.sin(angle);
 const reach=282*.6-13*recoil-36*lower;
 const x=reach*c,y=-282*(hip?.59:automatic?.805:.77)+reach*s;
 const length=87;
 return {x,y,angle,low:lower,recoil,length,ux:x-length*c-10*s,uy:y-length*s+10*c,
   charge:p.charging?p.hold:0,sidearm:weaponMode()==='gun'}
}
function paintBarrel(aim,sil){
 if(dressed()&&art.nereidArms)return pearlBarrel(aim);
 const {x,y,angle,recoil,charge,sidearm}=aim;
 const dark='#17132c',bronze='#983f29',brass='#eca04c',blue=sil?'#43dfdc':'#6d9bc7';
 const shine=charge>.96?'#ffec97':'#dbffff';
 g.save();g.translate(x,y);g.rotate(angle);
 // The hand closes around the grip at (-87,10). Twin barrels taper
 // towards the sight. The return spring and hammer move with the bolt.
 line(-87,25,-79,-2,dark,15);line(-87,24,-79,-2,bronze,10);
 line(-83,20,-77,2,brass,2);
 g.beginPath();g.arc(-70,5,10,0,Math.PI);g.strokeStyle=brass;g.lineWidth=3;g.stroke();
 const slide=8*recoil-4*charge;
 poly([[-101,-12],[-93,-20],[-77,-17],[-67,-13],[-52,-10],[-33,-7],
   [-1,-7],[0,6],[-55,7],[-68,12],[-91,6]],dark);
 poly([[-97,-10],[-93,-16],[-78,-13],[-57,-9],[-32,-4],[-36,4],[-74,6],[-93,1]],bronze);
 line(-68,-5,-2,-5,blue,3);line(-71,-6,-1,-6,shine,1.7);
 line(-56,1,-2,1,'#524677',3);line(-60,4,-2,4,brass,2);
 line(-4,-9,-4,7,dark,7);line(-4,-8,-4,6,brass,4);
 for(let j=0;j<4;j++)line(-65+j*6,4,-60+j*6,-6,j&1?brass:'#ffd47c',2);
 g.save();g.translate(-slide,0);
 line(-87,-10,-92,-20,dark,6);line(-88,-12,-92,-19,brass,3);
 line(-78,-10,-50,-8,brass,4);line(-76,-11,-50,-9,'#fff4c0',1.5);
 rivet(-77,-3,9,dark);rivet(-77,-3,7,brass);rivet(-77,-3,5,'#175262');
 rivet(-76,-4,2+2*charge,shine);g.restore();
 if(sidearm){
   for(const [colour,rows] of drawHero.shroud){
     g.fillStyle=colour;
     for(const [u,v,w] of rows)g.fillRect(u,v,w,2)
   }
   line(-31-slide,0,-25-slide,0,shine,2)
 }
 g.restore()
}
