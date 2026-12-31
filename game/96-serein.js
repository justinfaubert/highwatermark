// The soles and the guard's hearing still use Fort Serein's stride.
// The wrists follow the brass bands, including a stop halfway up a pull.
const quietFeet=(()=>{
  const {sin,cos,PI}=Math,E=settle01
  const U=3.25
  function low(p,m,poses){
    const s=p.stride
    const hold=p.bind,drag=p.drag!=null
    const t=((p.x-(s.softOrigin||0))/softSpan()%2+2)%2
    const weight=hold||drag?1:E(s.softDepth||0),move=hold?0:E(s.softMove||0)
    const land=E((s.softLoad||0)/.72)*(1-.29*move)
    const phase=PI*(t-.08),beat=cos(2*phase-.61*p.face)
    const feet=westPier.feet(m),r=westPier.stridePose(m,feet)
    const x=lerp(r.x/U,-8+move*(3-1.8*beat),weight)
    const y=lerp(r.y/U,-47+sin(T*2.34)*.85-move*(7-2.4*beat)+9*land-(hold?17:0),weight)
    const pitch=lerp(r.pitch,hold?.28:.54-.09*move+.35*land+.025*beat*move,weight)
    const look=-.055+.028*sin(2.34*T)+.18*land
    const legs=[],arms=[]
    for(let i=0;i<2;i++){
      const side=i?1:-1,boot=feet[i]
      const [,v,a,lock]=hushSole((t+i)%2,softSpan(),p.face,move,land,s.softRest??-p.face)
      // Pivot round the painted toe. The stealth guide uses a slightly
      // larger shoe, so transfer its clearance instead of the ankle.
      const ca=cos(a),sa=sin(a),clear=v+34*sa+22*ca
      const fx=lock*p.face+(49*(1-ca)+34*sa)/U
      const reach=hold||drag?side*24:fx
      const fy=hold||drag?-34/U:clear-(49*sa+34*ca)/U
      legs.push([lerp(boot.x/U,reach,weight),lerp(boot.y/U,fy,weight),lerp(boot.a,hold||drag?0:a,weight)])
      const swing=side*cos(phase-.37*p.face)*move*p.face
      const sx=x+31*sin(pitch)+side*3,sy=y-31*cos(pitch)
      const rest=poses.swing(sx,sy,...(i?r.far:r.near))
      let dx=20+side*6+swing*15,dy=23-side*9-8*swing
      if(hold){
        const close=E((hold.duration-hold.left)/.16)
        dx=lerp(23,38+side*3,close);dy=lerp(17,-5+side*7,close)
      }else if(drag){dx=side*21;dy=34}
      const wx=lerp(sx+dx,sx+(i?-38:8),land)
      const wy=lerp(sy+dy,i?sy-10:-9,land)
      const arm=poses.reach(sx,sy,wx,wy,hold?-.18:lerp(i?-.39:.63,i?3.13:.1,land),.86)
      arms.push([...arm.map((z,j)=>lerp(rest[j],z,weight)),hold||drag?1:.23])
    }
    return {x,y,pitch,look,knees:[[0,0,0],[0,0,0]],legs,near:arms[0],far:arms[1],
      lag:lerp(-.55+m.wind,1.19+.08*sin(4*T),weight),wind:.68,cloth:1,lift:land,grip:0}
  }
  function rail(p,poses){
    const c=p.climb,dir=c.face
    const stop=c.exit?E(c.exit.t):0
    const u=(rooms[place].floor-p.y)/railPitch
    const sway=sin(PI*u),lift=sin(PI*u*2)
    const x=-3+1.6*sway+stop*5,y=-69+2*lift-13*stop
    const pitch=.19+.06*sway-.16*stop
    const line=clamp((c.pole-p.x)*dir,12,42)
    const legs=[],arms=[]
    for(let i=0;i<2;i++){
      // A locked hand travels one full band with the pier. Its mate
      // moves through two bands, then closes before the first lets go.
      const t=((u+i)%2+2)%2
      const v=t-2*E(t-1)-.5
      const free=sin(PI*clamp(t-1,0,1))**2
      const wx=lerp(line-4-free*10,18-i*35,stop)
      const wy=lerp(-114+railPitch*v,-70,stop)
      const hand=poses.reach(x+31*sin(pitch)+(i?2:-2),y-31*cos(pitch),wx,wy,
        lerp(-.45,.86,stop),1)
      hand.push((1-.92*free)*(1-stop))
      arms.push(hand)
      // The opposite leg bears. Keep the ankle on the fixed band
      // until its own recovery and draw back to pass the other heel.
      const foot=(t+1.09)%2,roll=sin(PI*clamp(foot-1,0,1))**2
      const ankle=-34+railPitch*(foot-2*E(foot-1)-.5)
      legs.push([lerp(line-18-roll*14,i?9:-10,stop),
        lerp(ankle,-10.5,stop),(-.8+.32*roll)*(1-stop)])
    }
    return {x,y,pitch,look:-.32*clamp(-p.vy/135,-1,1),knees:[[0,0,0],[0,0,0]],legs,
      near:arms[0],far:arms[1],lag:-.58+sin(T*5)*.13,wind:.17,cloth:1,lift:.38,grip:1-stop}
  }
  function active(p){
    return p.climb||p.bind||(p.drag!=null&&p.ground)||
      canSoftStep(p)&&(p.sneak||p.stride?.softDepth>0)
  }
  function draw(p,m,poses){
    const frame=p.climb?rail(p,poses):low(p,m,poses)
    const d=p.climb?.face??p.face,img=poses.custom(frame,T)
    if(p.ground)westPier.shadow(p,{face:d},frame.legs.map(([x,y])=>({x:x*U,y:y*U})))
    g.save()
    if(p.sneak&&inFort()&&inCover(p.x,p.y))g.globalAlpha*=.68
    g.translate(snap(p.x),snap(p.y));g.scale(d*p.h/147,p.h/147)
    g.drawImage(img.canvas,img.x,img.y)
    g.restore()
    return true
  }
  return {active,draw}
})()
