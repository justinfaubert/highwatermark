// Actions that interrupt a travelling pose. The grip is relative to the
// masonry. Her head and hips yield under load while the two palms stay put.
const breakfall=(()=>{
  const {sin,cos,PI,max}=Math,E=settle01
  function wall(p,poses){
    const age=max(0,T-(p.gait?.wallAt??T))
    const shock=sin(PI*E((age+.018)/.196))
    const slide=sin(.047*p.y)
    const plane=inWood()?39:inFort()?34:33
    const pitch=.105+.12*shock+.025*slide
    const x=-6+4*shock,y=-76+5*shock+1.5*slide
    const sx=x+31*sin(pitch),sy=y-31*cos(pitch)
    const hand=poses.reach(sx-2,sy,plane-3,-123+3*slide,-1.38,.95)
    const far=poses.reach(sx+2,sy+1,plane-3,-91-slide*4,-1.45,.89)
    return {x,y,pitch,look:-.23+.21*shock+.09*slide,lag:-.9-.13*slide,
      near:hand,far,legs:[[plane-18,-50+3*slide-6*shock,-1.03],
        [plane-19,-16-2*slide,-.67]],knees:[[0,0,0],[0,0,0]],
      lift:.67,wind:.24,grip:1,cloth:1}
  }
  function reaction(p,m,poses){
    const boots=westPier.feet(m),r=westPier.stridePose(m,boots)
    const flight=westPier.arcPose(p.vy)
    const hit=!!p.hurt
    const age=hit?.21-p.hurt:.63-p.toll
    // Contraction, instant of report at 255 ms, settling.
    const press=hit?0:E(age/.19)*(1-E((age-.188)/.078))
    const release=hit?0:E((age-.177)/.081)*(1-E((age-.358)/.272))
    const recoil=hit?(.65+.35*E(age/.034))*(1-E((age-.034)/.176)):0
    const counter=p.vx*p.face>0
    const rock=counter?.31:-.34
    const pitch=(p.ground?r.pitch:flight[1])+rock*recoil+.32*press-.25*release
    const x=r.x/3.25+(counter?3:-4)*recoil,y=(p.ground?r.y:flight[0])/3.25+8*recoil+14*press-1.5*release
    const sx=x+31*sin(pitch),sy=y-31*cos(pitch)
    const legs=[],knees=[],arms=[]
    for(let i=0;i<2;i++){
      const a=i?r.far:r.near,side=i?1:-1
      const ax=sx+2*side,ay=sy
      let free=poses.swing(ax,ay,...a)
      free.push(m.run*.84)
      if(p.ground){
        let f=boots[i]
        legs.push([f.x/3.25+side*(1-m.advance)*(6*recoil+12*(press+release)),f.y/3.25,f.a])
        knees.push([0,0,0])
      }else{
        const open=i?flight[2]:flight[3]
        free=poses.swing(ax,ay,open-PI/2-.12,open-PI/2+.13,open)
        free.push(0)
        const u=flight[i?5:4]+side*(recoil*.26+press*.3),v=flight[i?7:6]
        const kx=x+35*cos(u),ky=y+35*sin(u)
        legs.push([kx+36*cos(v),ky+36*sin(v),v-1.43])
        knees.push([kx,ky,1])
      }
      const t=clamp(press+release,0,1)
      const clasp=poses.reach(ax,ay,ax+19+side*5,ay+(i?-11:4),-.64,.8)
      clasp.push(.92)
      const spread=poses.swing(ax,ay,-side*2.03,-side*2.53,side>0?-.94:3.97)
      spread.push(0)
      const flinch=poses.reach(ax,ay,ax+(i?36:24),ay+(i?19:9),-.32,.6)
      flinch.push(.64)
      arms.push(free.map((f,j)=>hit?lerp(f,flinch[j],recoil):lerp(f,lerp(clasp[j],spread[j],release),t)))
    }
    return {x,y,pitch,look:rock*recoil*.78+.44*press-.65*release,lag:-.57+recoil*.66+.98*release,
      lift:.5,wind:max(m.wind,release),grip:0,cloth:1,knees,legs,near:arms[0],far:arms[1]}
  }
  function draw(p,m,poses){
    const slide=!p.hurt&&!p.toll
    if(slide&&(p.ground||p.vy<0||p.dash||p.pushOff||!p.wall))return false
    const d=slide?-p.wall:p.face
    const frame=slide?wall(p,poses):reaction(p,m,poses)
    const img=poses.custom(frame,T)
    if(onDock())westPier.lamplight(img,{d},p.x,p.y)
    if(p.ground)westPier.shadow(p,{face:d},frame.legs.map(([x,y])=>({x:x*3.25,y:y*3.25})))
    g.save();g.translate(snap(p.x),snap(p.y));g.scale(d*p.h/147,p.h/147)
    g.drawImage(img.canvas,img.x,img.y)
    g.restore()
    if(onDock())westPier.bollards(p)
    return true
  }
  return {draw,wall,reaction}
})()
