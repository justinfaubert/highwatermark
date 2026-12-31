// Keep the same painted figure through a heel drop, the rebound off a
// crown, an air dodge and a ride up a wind harp. All four follow the
// existing movement clock. Hit stop holds the pose with the actual boot.
const highAir=(()=>{
  const {sin,cos,PI,abs}=Math
  const e=settle01
  function frame(p){
    const dive=p.bootDive,bounce=p.boundOff,dodge=p.airDodge
    const [hip,h,up,back,lead,trail,kick,reach,silk]=westPier.arcPose(p.vy)
    // Radians from horizontal. Keep each bone its own length as its
    // angle changes, even when the knee folds almost back on itself.
    // Centre, spine and eyes, silk, front and rear legs, near and far arms.
    const pose=[0,hip/3.25,h,h,silk,lead,kick,trail,reach,back-.14,back+.13,up+.12,up-.13]
    const move=(w,target)=>{
      for(let i=0;i<pose.length;i++)pose[i]=lerp(pose[i],target[i],w)
    }
    let wind=clamp(abs(p.vx)/370,0,1),lift=0
    if(dive||bounce){
      // Gather for the same eight ticks as heelStep(). The first frame
      // back off a kite is also the last contact frame of the descent.
      const t=Math.max(0,T-(dive||bounce).at)
      const load=dive?e(t/heelGather):1
      const gather=dive?sin(PI*load):0
      const rebound=bounce?e(t/.124):0
      const settle=bounce?1-e((t-.061)/.242):1
      const stamp=e((load-.22)/.78)
      const knee=bounce?sin(PI*e(t/.244)):0
      move(gather,[1,-70,.24,.45,.31, -.42,2.19,1.19,2.94, 2.82,2.06,-.43,-.92])
      move(stamp*settle,[
        -1,-82.36+10*rebound,-.119+.29*rebound,.44-.66*rebound,.84-.61*rebound,
        1.54-1.96*rebound,1.57+.72*rebound,1.06+.34*rebound,2.86-.28*rebound,
        3.49-.88*knee,3.76-.81*knee,-.35-.53*knee,-.91-.31*knee
      ])
      wind=lerp(wind,.93,stamp*settle)
      lift=.64*settle*stamp
    }else if(dodge){
      // Slip head first, tuck the forward knee and let the back toe
      // follow last, with the front arm already spotting the exit.
      const t=Math.max(0,T-dodge.at)
      const enter=e(t/.059),leave=e((t-.082)/.081)
      const w=enter*(1-leave)
      move(w,[10,-72,.96,.07,.97, .32,2.52,2.49,2.92,
        2.89,3.08,.31,-.09])
      pose[7]+=.23*sin(PI*e((t-.025)/.138))
      pose[4]+=.36*sin(PI*e((t-.032)/.131))
      wind=1;lift=.42*w
    }else{
      // A gust reaches her palm before the cloth, and the boot trails
      // both. The crown spill leans into the horizontal carry.
      const t=T*5,w=e(p.liftPose),bank=clamp(p.vx*p.face/685,-1,1)
      const wave=sin(t),lag=sin(t-1.2),toe=sin(t-2.45)
      move(w,[2+3*bank,-81+1.3*lag,-.086+.31*bank+.042*wave,-.37+.31*bank+.051*wave,
        -.67+.93*bank+.16*lag,.52+.12*lag,1.78+.15*toe,
        1.56+.19*bank+.1*lag,2.07+.07*toe,2.89+.14*lag,2.46+.14*toe,
        -.48+.11*wave,-1.06+.09*lag])
      wind=lerp(wind,.29+.69*abs(bank),w);lift=.42*w
    }
    const [x,y,pitch,look,lag,l1,l2,r1,r2,a,b,c,d]=pose
    const legs=[],knees=[]
    for(const [u,v] of [[l1,l2],[r1,r2]]){
      const kx=x+(legs.length?1:-1)+35*cos(u),ky=y+1+35*sin(u)
      knees.push([kx,ky,1])
      legs.push([kx+36*cos(v),ky+36*sin(v),v-1.43])
    }
    if(dive||bounce){
      // A flat sole, timed to contact. A high toe during the gather.
      const w=dive?e((T-dive.at)/heelGather):1-e((T-bounce.at)/.093)
      legs[0][2]*=1-w
    }
    function arm(offset,u,v){
      const sx=x+offset*cos(pitch)+31*sin(pitch),sy=y+offset*sin(pitch)-31*cos(pitch)
      const ex=sx+21*cos(u),ey=sy+21*sin(u)
      return [sx,sy,ex,ey,ex+23*cos(v),ey+23*sin(v),v-.13,.24]
    }
    return {x,y,pitch,look,lag,legs,knees,near:arm(-2,a,b),far:arm(2,c,d),
      wind,lift,grip:0,cloth:1}
  }
  function draw(p,poses){
    if(p.ground||p.wet||p.hurt||p.toll||p.vine||p.grip||p.attack)return false
    if(!p.bootDive&&!p.boundOff&&!p.airDodge&&!(p.liftPose>.004&&inWood()&&!p.dash&&!p.tuck))return false
    const img=poses.custom(frame(p),T)
    airStreaks(p)
    g.save();g.translate(snap(p.x),snap(p.y));g.scale(p.face*p.h/147,p.h/147)
    g.drawImage(img.canvas,img.x,img.y);g.restore()
    return true
  }
  return {draw,frame}
})()
