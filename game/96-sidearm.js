// A shot borrows the upper body. The legs stay on the travelling clock.
// Resolve the hands from the same muzzle and release timer as the bullet.
const pearlShot=(()=>{
  const {cos,sin,atan2,hypot,max,min,PI}=Math
  const U=147*3.25/282, ease=settle01
  function available(p){
    return !peaceful()&&!p.wet&&!p.grip&&!p.vine&&!p.bind&&!p.climb&&
      !p.attack&&!p.toll&&!p.dash&&!p.hurt&&!p.bootDive&&!guarding(p)
  }
  function sighting(p){
    if(!available(p))return null
    const line=poseAim(p)
    if(!line&&!p.charging&&!p.fire)return null
    const dir=line&&abs(line[0])>.062?Math.sign(line[0]):line?sight.hand:p.face
    return {dir,shot:gunPosition(p,null,dir,line),hip:!!hipStance(p),age:0}
  }
  function step(s,p,dt){
    const now=sighting(p)
    if(now)s.gun=now
    else if(s.gun&&(!available(p)||(s.gun.age+=dt)>.176))s.gun=null
  }
  function point(p,s){
    if(!available(p))return null
    const active=sighting(p)
    if(active)return active
    if(!s.gun)return null
    // Return through a low guard. A subsequent action may cut this short.
    const {age,dir,shot}=s.gun
    const k=ease(age/.133)
    const angle=lerp(shot.angle,1.36,k),ux=lerp(shot.ux,28,k),uy=lerp(shot.uy,-129,k)
    return {age,dir,hip:true,shot:{...shot,angle,ux,uy,
      x:ux+87*cos(angle)+10*sin(angle),y:uy+87*sin(angle)-10*cos(angle),
      low:1,charge:0,recoil:0}}
  }
  // Fold the elbow behind the grip. On a vertical shot the upper arm
  // lifts just past the ear. The support hand yields before the wrist.
  function solve(sx,sy,wx,wy,hand,near){
    const x=wx-sx,y=wy-sy,r=max(.01,hypot(x,y))
    const a=min(r*.46,max(0,r*.5-413/r)),bend=Math.sqrt(max(0,68**2-a*a))
    // Around a high shot the elbow tucks toward the cheek, across the
    // line of the two hands. Avoid a sudden elbow flip at the zenith.
    const ex=sx+(x*a-y*bend)/r,ey=sy+(y*a+x*bend)/r
    return [sx,sy,ex,ey,wx,wy,hand,1,!near,1]
  }
  function arm(draw,rig,far,d){
    const {shot,hip,age}=d,{ux,uy,angle,recoil,charge}=shot
    const c=cos(angle),s=sin(angle)
    const l=1-ease((age-.073)/.103)
    const steady=(hip?0:shot.sidearm?1:.36+.64*charge)*(1-shot.low)
    const reach=far?4:-10,under=far?7:0
    const shoulder=far?rig.farX:rig.nearX,shY=rig.sy+(far?2:0)
    const {pitch:h}=rig
    const sx=rig.x+cos(h)*shoulder-sin(h)*shY
    const sy=rig.y+sin(h)*shoulder+cos(h)*shY
    let wx=ux*U+c*reach-s*under,wy=uy*U+s*reach+c*under
    const a=far?rig.far:rig.near,b=a[0],f=a[1]
    const ex=sx-69*sin(b),ey=sy+69*cos(b)
    const rest=[sx,sy,ex,ey,ex-74*sin(f),ey+74*cos(f),a[2]]
    const r=hypot(wx-sx,wy-sy)
    const raise=clamp((r-135)/max(1,r),0,.27)
    const braced=solve(lerp(sx,wx,raise),lerp(sy,wy,raise),wx,wy,angle+(far?-.14:.09),!far)
    if(far){
      // Balance an unsupported shot with a bent free arm. Do not reach
      // through the ribs on the way to the breech.
      const elbow=.85-.21*rig.swing
      const back=[sx,sy,sx-69*sin(elbow),sy+69*cos(elbow),
        sx-24+recoil*13,sy+107+10*rig.swing,1.09]
      for(let j=0;j<7;j++)braced[j]=lerp(back[j],braced[j],steady)
    }
    for(let j=0;j<7;j++)braced[j]=lerp(rest[j],braced[j],l)
    braced[9]=lerp(.84*rig.run,1,l)
    draw(...braced)
  }
  function pose(rig,d){
    const {shot,age}=d
    const {angle,recoil}=shot
    const weight=1-ease(age/.176)
    const u=sin(angle)
    const plant=d.air?0:1-rig.advance
    rig.y+=weight*(plant*10+recoil*6)
    rig.x-=weight*recoil*6
    rig.pitch=lerp(rig.pitch,.087+.106*u-.123*recoil+.043*plant,weight)
    rig.gaze=lerp(rig.nod,clamp(angle*.41,-.52,.44)-.03-rig.pitch,weight)
  }
  function weapon(d){
    if(d.age>.112)return
    const {shot}=d
    g.save();g.scale(147/282,147/282)
    // Keep the knuckles over the stock but leave the trigger guard and
    // barrel free, including the brass fittings selected in the outfit.
    g.beginPath();g.rect(-420,-510,840,800)
    g.moveTo(shot.ux+7,shot.uy);g.arc(shot.ux,shot.uy,7,0,PI*2)
    g.clip('evenodd')
    g.imageSmoothingEnabled=true
    pearlBarrel(shot)
    g.restore()
  }
  function prepare(p,m,d){
    m.sea=m.glance=false
    m.shift=null;m.face=d.dir;m.rise=0
    // In a retreat play the same stance interval backwards. World speed
    // at the sole is still zero. Air legs follow gravity through the apex.
    if(d.dir!==p.face){
      const stance=lerp(1.135,.56/max(1,m.span/96),m.run)
      m.step=(2+stance-m.step)%2
    }
    d.air=!p.ground
    if(d.air){
      m.leap={v:p.vy,speed:abs(p.vx)}
      m.wind=clamp(abs(p.vx)/370,0,1)
      m.flight=null
    }
    else if(!m.feet&&m.advance<1){
      const open=34*(1-ease(d.age/.176))*(1-m.advance)
      m.feet=westPier.feet(m)
      m.feet[0].x-=open*.7;m.feet[1].x+=open
    }
    m.gun=d
  }
  return {step,point,pose,prepare,arm,weapon}
})()
