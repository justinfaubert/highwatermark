// All coordinates in the painter's 3.25:1 scale. A flat palm bears at
// (wx,wy+10). The solver provides the positions of both joints, allowing
// the same skin to follow a column, an overhead catch or a free swing.
function paintBearingArm(ink,folio){
  const {atan2,hypot,max,min}=Math
  // Take the shoulder and enamelled cuff from the listening gesture.
  // Keep their distal ends round when a shortening arm turns away.
  function detail(sheet,x,y,w,h,line){
    const image=document.createElement('canvas')
    image.width=w;image.height=h
    const q=image.getContext('2d')
    q.translate(-x,-y)
    q.clip(new Path2D(line))
    q.drawImage(folio[sheet],0,0)
    return image
  }
  function plate(draw){
    const paper=document.createElement('canvas')
    paper.width=144;paper.height=56
    const q=paper.getContext('2d')
    q.translate(28,28);q.imageSmoothingQuality='high'
    draw(q)
    const dim=document.createElement('canvas')
    dim.width=paper.width;dim.height=paper.height
    const b=dim.getContext('2d')
    b.drawImage(paper,0,0);b.globalCompositeOperation='source-atop'
    b.fillStyle='rgba(44,9,38,.32)';b.fillRect(0,0,dim.width,dim.height)
    return [paper,dim]
  }
  function border(q,edge,fill,stroke){
    q.fillStyle=fill
    q.lineWidth=1.8;q.lineJoin='round'
    q.strokeStyle=stroke
    q.stroke(edge);q.fill(edge)
  }
  function joint(q,x,y,r){
    const a=q.createRadialGradient(x-2,y-3,0,x,y,r)
    a.addColorStop(0,'#ffbb7c');a.addColorStop(.4,'#e88950')
    a.addColorStop(.8,'#ce6538');a.addColorStop(1,'#732b27')
    q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fillStyle=a;q.fill()
  }
  const shoulder=plate(q=>{
    const upper=detail('ear',177,96,45,96,
      'M184 126Q182 115 190 103Q201 91 213 111L219 119L212 128L210 132L204 163L203 177Q200 191 187 186Q180 183 184 167L185 136Z')
    q.rotate(-atan2(63.5,-6.5))
    const arm=new Path2D('M-16 3C-17 -7 -12 -17 -3 -17C7 -18 16 -8 16 2Q16 9 10 15Q10 25 5 44L4 62Q4 74 -7 74Q-18 74 -17 62L-15 32Z')
    border(q,arm,'#9b422b','#3c1220')
    q.clip(arm)
    q.drawImage(upper,-22,-20)
  })
  const wrist=plate(q=>{
    const enamel=detail('ear',180,176,39,85,
      'M183 181Q193 176 202 179L206 192L209 196L210 204L209 208L214 244L216 250L216 256Q207 261 196 259L195 248L196 245L189 206L186 205L183 197L184 193Z')
    joint(q,0,0,9.7)
    q.rotate(-atan2(77,14))
    q.drawImage(enamel,-12.5,-3.5)
  })
  const plain=plate(q=>{
    const skin=detail('swing',632,659,73,46,
      'M641 662Q651 664 664 666L703 682L696 697L669 695L651 691L639 687Q630 679 641 662Z')
    joint(q,0,0,10.5)
    q.rotate(-atan2(15,55))
    q.drawImage(skin,-10,-16)
  })
  // Keep heel of hand and knuckles attached while the fingers close.
  // The whole painted hand is 72 units across including its rear contour.
  const hand='M128 880Q136 877 145 879L158 882Q169 882 181 885L201 893L200 897L195 898L180 898L175 899L156 897L139 899L128 893Z'
  const palm=plate(q=>{
    const skin=detail('swing',126,878,78,24,hand)
    q.scale(.79,.92)
    q.drawImage(skin,0,0,39,24,-15,-9,39,24)
  })
  const tips=plate(q=>{
    const skin=detail('swing',158,878,46,24,hand)
    q.scale(.79,.92)
    q.drawImage(skin,-4,-9)
  })
  // Seen across the hemp, the fingers fold away from the thumb.
  const clasp=plate(q=>{
    const skin=q.createLinearGradient(7,-15,7,15)
    skin.addColorStop(0,'#fff4c4');skin.addColorStop(.31,'#ffa567')
    skin.addColorStop(.77,'#cc5535');skin.addColorStop(1,'#6e2530')
    border(q,new Path2D('M-2 -7Q9 -16 28 -12L33 -7L31 9Q17 17 -2 8Z'),skin,'#54172a',2.2)
    for(let i=0;i<3;i++){
      const y=i*6-9
      q.fillStyle='#ffda8d';q.fillRect(22,y,7-i,2)
      q.fillStyle='#92342b';q.fillRect(24,y+4,9-i,2)
    }
    border(q,new Path2D('M6 -5Q20 -17 26 -9L16 -2 10 0Z'),skin,'#8b332a',1.2)
  })
  function segment(piece,side,x,y,alpha,length,base,collar){
    ink.save();ink.translate(x,y);ink.rotate(alpha)
    const im=piece[side]
    const end=min(collar,length*.31),z=(length-end)/(base-collar)
    // Keep the shoulder round and the cuff broad at both ends. Only the
    // shaft foreshortens with the plane of the arm.
    if(length>1){
      const a=side ? .945 : 1
      ink.scale(1,a)
      const shift=end-collar
      ink.drawImage(im,0,0,28+collar+1,56,-28+shift,-28,28+collar+1,56)
      ink.drawImage(im,28+collar,0,116-collar,56,end,-28,(116-collar)*z,56)
    }
    ink.restore()
  }
  return function arm(sx,sy,ex,ey,wx,wy,handAngle,grip,far,wrap){
    const side=far?1:0,k=max(0,min(1,grip))
    const ul=hypot(ex-sx,ey-sy),fl=hypot(wx-ex,wy-ey)
    segment(shoulder,side,sx,sy,atan2(ey-sy,ex-sx),ul,63.84,18)
    ink.save()
    ink.translate(wx,wy);ink.rotate(handAngle)
    const scale=far ? .948 : 1
    ink.scale(scale,scale)
    ink.drawImage(palm[side],-28,-28)
    if(wrap>.05)ink.drawImage(clasp[side],-28,-28)
    if(!(wrap>=.95)){
      ink.translate(16.59,0);ink.rotate(.32*(1-k)+.46*(wrap||0))
      ink.scale(1-.98*(wrap||0),1);ink.drawImage(tips[side],-28,-28)
    }
    ink.restore()
    segment(far?plain:wrist,side,ex,ey,atan2(wy-ey,wx-ex),fl,far?57:78.26,6)
  }
}

// All tracks are authored in side-view game pixels about the bearing point.
// Keys describe anatomy in the room, independent of canvas size and camera.
// A shape-preserving cubic never swings a toe through the floor at a flat key.
function bearingTracks(){
  const {sin,cos,hypot,sqrt,min,max,atan2,PI}=Math
  const e=(v,a,b)=>settle01((v-a)/(b-a))
  function spline(keys){
    const n=keys.length
    const tangent=keys.map((row,i)=>row.map((v,j)=>{
      if(!j||i===0||i===n-1)return 0
      const l=keys[i-1],r=keys[i+1],a=(v-l[j])/(row[0]-l[0]),b=(r[j]-v)/(r[0]-row[0])
      return a*b<=0?0:2*a*b/(a+b)
    }))
    return t=>{
      let i=0
      while(i<n-2&&keys[i+1][0]<t)i++
      const a=keys[i],b=keys[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),w=1-u
      return a.slice(1).map((v,j)=>lerp(v,b[j+1],u*u*(1+2*w))+
        h*u*w*(w*tangent[i][j+1]-u*tangent[i+1][j+1]))
    }
  }
  // The shoulder describes a shallow S. The hips follow underneath until
  // the supporting boot takes them over the edge. Gaze leads the ascent.
  //        shoulder x, y, rib pitch, skull pitch, free silk angle
  const pull=spline([
    [0,  -16,39, .28,-.32,-.69],
    [.09,-16.8,35,.25,-.30,-.52],
    [.19,-18,24,.17,-.26,-.31],
    [.30,-18,10,.13,-.22,-.19],
    [.41,-15,-4,.16,-.15,-.08],
    [.51,-8,-16,.25,-.07,-.14],
    [.61, 1,-28,.4,.055,-.29],
    [.68, 7,-37,.53,.145,-.4],
    [.735,12,-43,.64,.24,-.54],
    [.79,19,-46,.77,.30,-.57],
    [.85,26,-53,.73,.23,-.42],
    [.91,29,-71,.48,.1,-.34],
    [.965,27,-102,.13,.036,-.46],
    [1,23,-114,-.01,0,-.57]
  ])
  // Ankle positions and foot pitch, far boot first. The ball of the foot
  // tests the lip before the other leg can leave the wall.
  const stepUp=spline([
    [0,-41,138,.91, -53,132,1.04],
    [.11,-37,132,.91, -49,130,.97],
    [.23,-24,106,.64, -45,118,.94],
    [.31,-22,94,.36, -49,107,.93],
    [.39,-23,82,.28, -53,91,.91],
    [.49,-35,60,.47, -54,77,.93],
    [.57,-40,34,.79, -49,66,1.01],
    [.65,-33,5,.71, -38,58,1.1],
    [.71,-29,-19,.42, -33,49,1.06],
    [.777,6,-19,.08, -34,40,.96],
    [.816,17,-10.46,0, -42,18,.79],
    [.872,24,-10.46,0, -38,-6,.68],
    [.923,27.77,-10.46,0, -18,-16,.45],
    [.977,27.77,-10.46,0, 14,-13,.1],
    [1,27.77,-10.46,0,17.31,-10.46,0]
  ])
  // Centre of the pelvis, trunk, gaze and lag of the knot during a vault.
  const cross=spline([
    [0,-80,-15,0,0,.25],
    [.051,-71,-12,.18,.045,.1],
    [.103,-61,-6,.46,.18,-.06],
    [.148,-53,-3,.65,.19,-.14],
    [.202,-48,-9,.76,.15,-.19],
    [.279,-38,-26,.96,.105,-.08],
    [.363,-26,-40,1.16,.1,.045],
    [.439,-14,-44,1.24,.095,.155],
    [.514,0,-44,1.17,.06,.2],
    [.572,12,-41,1.09,.03,.22],
    [.631,24,-33,.76,.045,.22],
    [.704,38,-21,.33,.08,.28],
    [.78,51,-6,.21,.13,.31],
    [.815,57,0,.36,.18,.23],
    [.86,63,3,.52,.26,.13],
    [.91,70,-4,.4,.17,-.04],
    [.963,77,-12,.2,.045,.02],
    [1,82,-18,.04,0,.21]
  ])
  const stepOver=spline([
    [0,-57,51.5,0, -107,49,.27],
    [.105,-49,51.5,0,-95,48,.55],
    [.156,-49,51.5,0,-91,45,.73],
    [.206,-55,48,.25,-92,36,.93],
    [.27,-65,32,.79,-95,23,1.03],
    [.337,-70,7,.84,-88,5,1.11],
    [.402,-50,-19,.48,-73,-13,.95],
    [.46,-24,-24,.19,-50,-23,.61],
    [.51,1,-21,-.04,-26,-27,.56],
    [.565,34,-17,-.17,-9,-24,.61],
    [.625,60,-13,-.22,6,-23,.57],
    [.693,81,-1,-.18,27,-19,.44],
    [.754,89,26,-.135,43,12,.66],
    [.809,88,51.5,0,42,41,.65],
    [.863,88,51.5,0,39,46,.5],
    [.918,88,51.5,0,46,44,.45],
    [.97,89,51.5,0,54,45,.32],
    [1,92,51.5,0,62,48,.3]
  ])
  // Side-view foreshortening needs a pole of its own when an ankle
  // passes the pelvis. The leading knee turns out and reaches first.
  // x, y, influence. Enter and leave each path at zero weight.
  const highKnee=spline([
    [.14,-12,96,0],[.23,-10,80,1],[.36,-10,57,1],[.45,-10,42,1],
    [.535,-11,23,1],[.59,-12,0,1],[.645,-5,-17,1],[.716,10,-33,1],
    [.795,30,-40,1],[.85,40,-40,.5],[.89,48,-38,0]
  ])
  const dragKnee=spline([
    [.60,-16,40,0],[.69,-12,26,1],[.78,-11,12,1],[.84,-10,-1,1],
    [.89,-3,-12,1],[.92,11,-18,1],[.965,32,-36,.65],[.993,29,-45,0]
  ])
  const firstKnee=spline([
    [.18,-32,23,0],[.26,-38,14,1],[.31,-42,2,1],[.36,-37,-10,1],
    [.405,-21,-16,1],[.46,4,-22,1],[.51,27,-30,1],[.56,40,-38,1],
    [.62,55,-40,1],[.705,71,-34,.48],[.75,84,-12,0]
  ])
  const lastKnee=spline([
    [.47,-16,-10,0],[.555,22,-11,1],[.61,38,-9,1],
    [.66,52,-6,1],[.70,63,3,1],[.77,72,25,.65],[.83,74,39,0]
  ])
  // The free arm sweeps behind before leading the landing.
  const swing=spline([
    [0,-.26,-.55,1.12],
    [.14,.52,.32,1.96],
    [.285,1.51,1.05,2.64],
    [.4,2.03,1.6,3.13],
    [.53,1.02,.55,2.2],
    [.65,-.39,-1.34,.47],
    [.78,-.78,-1.74,.02],
    [.89,-.62,-1.19,.46],
    [1,-.29,-.52,1.12]
  ])
  const rising=spline([
    [0,-.2,-.39,1.15],[.83,-.2,-.39,1.15],
    [.88,.62,.22,1.89],[.935,.71,.44,2.05],[1,.095,-.15,1.63]
  ])
  function arm(x,y,wx,wy,angle,grip){
    const dx=wx-x,dy=wy-y,dist=hypot(dx,dy)||.01
    // Ease into a straight elbow so that passing through full extension
    // doesn't introduce an infinite angular velocity.
    const v=23.3**2-dist*dist*.25
    const radius=sqrt((v+hypot(v,12))*.5)
    const lateral=radius/dist
    return [x,y,x+dx*.5-dy*lateral,y+dy*.5+dx*lateral,wx,wy,angle,grip]
  }
  const moving=(x,y,a,b,h)=>{
    const ex=x-22*sin(a),ey=y+22*cos(a)
    return [x,y,ex,ey,ex-23*sin(b),ey+23*cos(b),h,0]
  }
  function mix(a,b,u){return a.map((v,i)=>lerp(v,b[i],u))}
  // Interpolate the target before solving, so a braced arm retains its
  // length during the release. Only change the wrist angle once it unloads.
  function bearing(x,y,grip,free,wx,wy){
    const [a,b,h]=free,f=moving(x,y,a,b,h)
    if(grip<=0)return f
    const closed=arm(x,y,lerp(f[4],wx,grip),lerp(f[5],wy,grip),h*(1-grip),grip)
    return mix(f,closed,e(grip,0,.21))
  }
  // Peanut's paws, the offered hand and the end of the ribbon all share
  // the invitation clock. Raise the hips *before* lifting the silk, then
  // let the trailing knee take her weight again before she stands.
  function kneel({kind,age:t}){
    const end=catGames[kind].end
    const down=(delay=0)=>e(t,delay,.61+delay)*e(end-t,delay,.61+delay)
    const w=down(),r=down(.045),b=down(-.055)
    const lift=kind==='silk'?e(t,1.80,2.27)*e(t,2.94,2.57):0
    const rub=kind==='hand'?e(t,.8,1.1)*e(t,2.96,2.63):0
    const x=lerp(-.6,-4,w),y=lerp(-83,-34-31*lift+.96*sin(4*t),w)
    const pitch=lerp(-.035,(kind==='hand'?.49:.36)+.045*sin(t*4)-.23*lift,b)
    const look=lerp(0,.51-.63*lift+.048*sin(t*6),down(-.09))
    const sx=x-2*cos(pitch)+31*sin(pitch),sy=y-2*sin(pitch)-31*cos(pitch)
    const [tx,ty]=kind==='hand'?[48+4*sin(8*t)*rub,-63-4*rub+1.7*cos(8*t)]:
      gesture(kind==='fish'?fishToss:tasselCast,t)
    const angle=kind==='hand'?.54+.11*sin(t*8)*rub:kind==='silk'?-.06-1.04*lift:.43
    const near=bearing(sx,sy,r,[.035,-.20,1.38],tx-6*cos(angle),ty-6*sin(angle))
    near[6]=lerp(1.38,angle,r);near[7]=kind==='silk'?.49*r:0
    const far=bearing(sx+5,sy+1,w,[-.21,-.5,1.13],25,-42-25*lift)
    far[6]=lerp(1.13,.7,w);far[7]=0
    // Heel first on the front stone. Elevate the rear heel about the toe.
    const front=e(t,0,.36)*e(end-t,0,.35)
    const legs=[[lerp(-7.7,24,front),-10.46-5*sin(PI*front),0],
      [lerp(2.8,-35,w),-10.46-9*w,.82*w]]
    return {x,y,pitch,look,lag:-.63+.12*r+.04*w*sin(3*t),near,far,legs,
      knees:[[29,-35-24*lift,w],[-3,-8-24*lift,w]],lift:0,wind:0,cloth:1,grip:0}
  }
  // Carry the line in the palms. A stride on bark or hemp is measured
  // by the length that passed between the hands, even on a reversal.
  function hanging({p,flight}){
    const v=p.vine||p.vineExit,dir=p.vine?p.face:v.face
    const ang=v.theta*dir,s=sin(ang),c=cos(ang),age=v.age
    const leave=p.vine?0:e(T-v.at,0,.15)
    const w=(1-leave)*e(age,-.012,.11)
    const pull=v.pull,cycle=PI*v.phase/palmSpan,beat=sin(cycle-.54)
    const push=Math.tanh(v.omega*v.len*dir/488)*e(age,0,.18)
    const load=sin(PI*clamp(age/.18,0,1))-sin(PI*clamp((age-.14)/.23,0,1))*.5
    const [hip,h,up,back,lead,trail,kick,reach,lag]=flight
    const along=34+3*load+3*push*push-12*pull+sin(age*3.6)-pull*2*cos(cycle*2)
    const away=23+3*push
    const pitch=lerp(h,-.78*ang-.085*push+.12*pull,w)
    const look=lerp(h,-.22-.43*ang+.08*push-.20*pull,w)
    const x=w*(s*along-c*away-31*sin(pitch))
    const y=lerp(hip/3.25,-148+c*along+s*away+31*cos(pitch),w)
    const palms=vineHands(v.phase)
    const arms=[],legs=[],knees=[]
    for(const i of [0,1]){
      const side=i?-1:1
      const [off,lift]=palms[i]
      const a=lerp(i?0:18,off,pull),b=lift*pull
      const sx=x+31*sin(pitch)-side*2,sy=y-31*cos(pitch)
      const palmX=a*s+b*c,palmY=-148+a*c-b*s
      const wrist=-.35-ang
      // Close the far hand first. On the way out open the leading hand
      // first, then let the near arm continue into the backward sweep.
      const grip=e(age,-.01,i?.072:.11)*(1-e(leave,i?0:.07,i?.79:.98))
      const open=i?up:back
      const free=moving(sx,sy,open-PI/2-.12,open-PI/2+.13,open)
      const held=arm(sx,sy,palmX-6*cos(wrist),palmY-6*sin(wrist),wrist,1)
      const closed=mix(free,held,grip)
      closed.push(e(grip,.39,1)*(1-pull*e(-lift,2,5)))
      arms.push(closed)
      const u=lerp(i?trail:lead,PI/2-((i?.17:1.03)+.71*ang+(i?.47:.79)*push-.16*load),w)
      const z=lerp(i?reach:kick,PI/2-((i?-1.04:-.18)+.78*ang+(i?.23:.65)*push-.16*load),w)
      const kx=x+35*cos(u),ky=y+35*sin(u)
      const heel=along+81+16*beat*side,brace=-10+6*side
      const curl=pull*w
      legs.push([lerp(kx+36*cos(z),s*heel+c*brace,curl),
        lerp(ky+36*sin(z),-148+c*heel-s*brace,curl),
        lerp(z-1.43,.16+.49*beat*side-ang,curl)])
      knees.push([kx,ky,1-curl])
    }
    return {x,y,pitch,look,lag:lerp(lag,-.51-.43*ang+.38*push,w),
      near:arms[0],far:arms[1],legs,knees,lift:.38,wind:Math.abs(push),cloth:1,grip:w}
  }
  function pose(a,t,time){
    if(a.kind==='line')return hanging(a)
    if(a.kind==='cat')return kneel(a.game)
    const vault=a.kind==='vault'
    const still=sin(time*3.2)
    const breathed=a.held?e(a.held,0,.4)*still:0
    const sway=(!vault&&t<.33)?(1-e(t,0,.33))*(sin(time*3.54)*1.8+
      (a.lower||a.stuck?0:sin(14*(time-a.born))*7*Math.exp(-5*(time-a.born)))):0
    let [x,y,pitch,look,lag]=vault?cross(t):pull(t)
    const gain=e(t,.70,1)
    if(!vault){
      // Shoulder drives hips during the hanging portion of the lift.
      x+=2*cos(pitch)-31*sin(pitch)+sway*.28
      y+=2*sin(pitch)+31*cos(pitch)
      if(a.fromEdge!=null)x+=e(t,.81,1)*(a.fromEdge-25)
    }else{
      x+=(a.from+80)*(1-e(t,0,.125))
      y+=breathed*.76
    }
    let feet=(vault?stepOver:stepUp)(t)
    if(!vault){
      for(const j of [0,3])feet[j]+=sway+(a.fromEdge==null?0:e(t,.81,1)*(a.fromEdge-25))
    }
    const entry=vault&&t<.155
    const gait=entry?a.entry:a.out
    const follow=gait?(entry?1-e(t,0,.157):e(t,vault?.853:.918,1)):0
    if(follow){
      const root=entry?a.from:vault?82:25
      x=lerp(x,root+gait.x,follow)
      y=lerp(y,(vault?62:0)+gait.y,follow)
      look=lerp(look,gait.pitch,follow)
      lag=lerp(lag,gait.lag,follow)
      pitch=lerp(pitch,gait.pitch,follow)
      for(let i=0;i<2;i++){
        const [u,v,w]=gait.boots[i]
        const j=i?0:3
        feet.splice(j,3,...mix(feet.slice(j,j+3),[root+u,(vault?62:0)+v,w],follow))
      }
    }
    const sx=x-2*cos(pitch)+31*sin(pitch),sy=y-2*sin(pitch)-31*cos(pitch)
    const fx=sx+3.6*cos(pitch),fy=sy+3.6*sin(pitch)
    let grip=vault?e(t,.012,.147)*(1-e(t,.375,.594)):1-e(t,.776,.924)
    let near,far
    if(vault){
      const reach=swing(t)
      far=moving(fx,fy,...reach)
      const windup=e(t,.392,.616)
      const follow=e(t,.875,1)
      near=bearing(sx,sy,grip,[.22+.93*windup-.86*follow,-.37+1.24*windup-.95*follow,1.42+1.2*windup-1.2*follow],1,-11.12)
    }else{
      const f=rising(t)
      near=bearing(sx,sy,grip,f,-3.3,-3.08)
      far=bearing(fx,fy,1-e(t,.812,.952),[-.38,-.86,1.14],3.8,-3.08)
    }
    if(!vault){
      // Both elbows fold toward the camera when her face clears the rung.
      for(const h of [near,far]){
        const limit=-8+e(t,.33,.48)*38
        h[2]-=(h[2]-limit+hypot(h[2]-limit,2))*.5*(1-e(t,.40,.45))
      }
    }
    if(follow){
      near=mix(near,moving(sx,sy,...gait.near),entry?1-e(t,0,.096):follow)
      far=mix(far,moving(fx,fy,...gait.far),follow)
    }
    const knees=vault?[lastKnee(t),firstKnee(t)]:[dragKnee(t),highKnee(t)]
    if(!vault&&a.fromEdge!=null)for(const k of knees)k[0]+=e(t,.81,1)*(a.fromEdge-25)
    const legs=[feet.slice(3),feet.slice(0,3)]
    if(a.reach>0){
      // Roll into the wall before the last pull. Open the palm late on
      // the way up. The fingers lead the hips out of the water.
      const f=a.reach
      const bx=(a.fromX-a.x)*a.d-4,by=a.fromY-a.y
      x=lerp(x,bx+1,f)
      if(a.drop)y+=by-134-f*(16+8*f)
      else y=lerp(y,by-84,f)
      pitch=lerp(pitch,.29,f);look=lerp(look,-.24,f)
      lag=lerp(lag,-.36,f)
      const sx=x-2*cos(pitch)+31*sin(pitch),sy=y-2*sin(pitch)-31*cos(pitch)
      for(const [i,h] of [near,far].entries()){
        const q=e(f,0,.32)
        const ux=sx+3.6*i,uy=sy+1.1*i
        const wx=lerp(h[4],ux+13+3*i,f),wy=lerp(h[5],uy-44,f)
        const reach=arm(ux,uy,wx,wy,-1.36*q,1-q)
        for(let j=0;j<8;j++)h[j]=reach[j]
        legs[i]=mix(legs[i],[x-19-i*5,y+69+i*2,1.04],f)
      }
      grip=near[7]
    }
    // Carry the same wind over the seam between action and stride.
    // A wet cape hangs closer to the spine until the next moving step.
    const cloth=gait?follow:e(t,.84,1)
    const wind=lerp(vault?.84:.34,gait?gait.wind:0,cloth)
    return {x,y,pitch,look,knees,wind,cloth,lag:lag+sin(time*4.6)*.056,legs,near,far,grip,
      lift:vault?e(t,.06,.355)*(1-e(t,.73,1)):1-gain}
  }
  return {pose,arm,moving}
}

// Build the performance in the original paint grid. The palm is a world
// coordinate. The moving window follows only whole pixels of the pier.
function quayDrawings(folio){
  const {sin,cos,max,min,sqrt,atan2,hypot,PI}=Math
  const U=3.25,W=232,H=208
  const loom=bearingTracks()
  function canvas(w,h,read=false){
    const c=document.createElement('canvas');c.width=w;c.height=h
    return c.getContext('2d',{willReadFrequently:read})
  }
  const ink=canvas(W*U,H*U),sheet=canvas(W,H,true),arm=paintBearingArm(ink,folio)
  function part(name,x,y,w,h,mask,ox,oy,dim=0){
    const q=canvas(w,h)
    q.translate(-x,-y)
    q.clip(new Path2D(mask))
    q.drawImage(folio[name],0,0)
    if(dim){
      q.globalCompositeOperation='source-atop'
      q.fillStyle='rgba(33,9,38,'+dim+')';q.fillRect(x,y,w,h)
    }
    return function(dx,dy,angle=0,z=1,v=z){
      ink.save();ink.translate(dx,dy);ink.rotate(angle);ink.scale(z,v)
      ink.drawImage(q.canvas,x-ox,y-oy);ink.restore()
    }
  }
  // Use precisely the profile the walker turns away from. The far edge of
  // the necklace and the jaw travel together. Never resize with the pose.
  const crown=part('walk',134,5,118,95,'M134 5H251V85L219 79 212 78 209 83 192 84 183 97 140 99Z',205,72)
  const shell=part('flight',537,578,112,186,
    'M568 586L596 579Q593 605 632 620L644 645 621 661 615 672 614 728 615 748 594 722Q570 721 547 755L550 708L575 689Q586 678 566 653L546 620 554 607Z',584,734)
  const tie=part('flight',474,682,150,82,
    'M542 716Q563 700 578 689Q602 682 616 731L605 717Q580 731 553 745L537 738Z',584,734)
  const train=part('flight',15,296,170,154,
    'M176 316Q139 293 114 341L16 366V448H75L121 394Q137 344 183 331Z',159,321)
  const legs=[0,.27].map(d=>({
    thigh:part('walk',174,199,95,145,
      'M206 212L218 206Q230 210 249 288L259 318Q262 336 247 340Q232 333 225 315L185 263 178 242Z',206,226,d),
    shin:part('turn',218,299,64,160,
      'M234 324Q246 313 260 318Q269 329 262 351L262 450H225L220 368Z',252,326,d),
    boot:part('turn',216,429,89,58,
      'M227 431H258L270 451L300 462V486H218Z',242,448,d)
  }))
  function ball(x,y,r,tone){
    ink.fillStyle=tone;ink.beginPath();ink.arc(x,y,r,0,2*PI);ink.fill()
  }
  function leg(s,i){
    const [x,y]=[s.x*U+(i?3.8:-3.8),s.y*U+3.5]
    const [ax,ay,pitch]=s.legs[i],dx=ax*U-x,dy=ay*U-y
    const D=hypot(dx,dy),d=max(D,1)
    // With the knee high it turns out of the picture plane. Shorten
    // both projected bones smoothly. Keep the boot the original size.
    const span=119.6-12*(1-settle01((D-30)/88))
    const h=span*span-d*d*.25
    const r=sqrt((h+hypot(h,190))*.5)
    const [px,py,amount]=s.knees[i]
    const kx=lerp(x+dx*.5+dy*r/d,px*U,amount),ky=lerp(y+dy*.5-dx*r/d,py*U,amount)
    const art=legs[i]
    const L=hypot(kx-x,ky-y),A=atan2(y-ky,x-kx)+PI*.5
    const B=atan2(ky-ay*U,kx-ax*U)+PI*.5
    // Cover the root where a swept leg reveals the skin beneath the sash.
    const joint=ink.createRadialGradient(x+7,y-5,0,x,y,27)
    joint.addColorStop(0,i?'#af5039':'#fcaa69');joint.addColorStop(.83,i?'#75332c':'#ca603c')
    joint.addColorStop(1,'#572032')
    ball(x,y,24,joint)
    art.shin(kx,ky,B-.085,1,hypot(kx-ax*U,ky-ay*U)/121)
    art.boot(ax*U,ay*U,pitch)
    art.thigh(x,y,A+.427,1,L/109)
  }
  function hand(p,far){
    arm(p[0]*U,p[1]*U,p[2]*U,p[3]*U,p[4]*U,p[5]*U,p[6],p[7],far,p[8])
  }
  function enamel(a,s,t,clock){
    const x=s.x*U,y=s.y*U,h=s.pitch
    const m={clock,pitch:h,reach:s.grip,lift:s.lift,angle:0,swim:false,wet:a.damp?1-s.cloth:0,
      flow:a.kind==='lip'?-120*a.speed*(1-s.cloth):0,wind:s.wind}
    function wear(layer){
      if(!wornMantle())return
      ink.save();ink.translate(x,y);mantle[layer](ink,m);ink.restore()
    }
    wear('back')
    hand(s.far,true)
    leg(s,1)
    ink.save();ink.translate(x,y);ink.rotate(h)
    // The shell and hanging cloth hide the rear hip.
    ball(0,-1,25,'#591834')
    if(s.shell)s.shell(ink)
    else shell(0,0,.046)
    ink.restore()
    leg(s,0)
    ink.save();ink.translate(x,y);ink.rotate(h)
    train(-9,-20,s.lag-h,1)
    if(s.waist)s.waist(ink)
    else if(!s.shell)tie(0,0,.046)
    const nod=s.look-h
    // Turn about the neck slightly forward of the earring.
    ink.translate(0,-141);ink.rotate(nod)
    if(s.crown)s.crown(ink)
    else crown(-4,-4)
    ink.restore()
    wear('front')
    hand(s.near,false)
  }
  const copy=new Uint8ClampedArray(W*H*4)
  function reduce(){
    sheet.clearRect(0,0,W,H)
    sheet.imageSmoothingEnabled=true;sheet.imageSmoothingQuality='high'
    sheet.drawImage(ink.canvas,0,0,W,H)
    const row=W*4,im=sheet.getImageData(0,0,W,H),d=im.data
    copy.set(d)
    for(let j=row+4;j<d.length-row-4;j+=4){
      const a=copy[j+3]
      if(a<=9){d[j+3]=0;continue}
      const rim=max(0,1-a/204)
      for(let k=0;k<3;k++){
        const i=j+k,z=copy[i],avg=(copy[i-4]+copy[i+4]+copy[i-row]+copy[i+row])*.25
        d[i]=lerp(z+.61*(z-avg)+.118*(z-100)+4,[21,7,31][k],rim*.95)
      }
      d[j+3]=min(255,1.55*a)
    }
    sheet.putImageData(im,0,0)
  }
  function paint(a,t,clock,s=loom.pose(a,t,clock)){
    const x=Math.round(s.x)-W/2,y=Math.round(s.y)-96
    ink.setTransform(1,0,0,1,0,0);ink.clearRect(0,0,W*U,H*U)
    ink.translate(-x*U,-y*U)
    enamel(a,s,t,clock)
    reduce()
    return {x,y,canvas:sheet.canvas,frame:s}
  }
  return {paint,pose:loom.pose,reach:loom.arm,swing:loom.moving,custom:(s,time)=>paint({kind:'free'},0,time,s)}
}
