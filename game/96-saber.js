// Keep the sword in the same hand at every exposure. The combat clock
// already knows the locations of both ends of the blade. Fit the painted
// shoulders, wrist and footwork around those sockets, even in a hit stop.
const saltBlade=(()=>{
  const {atan2,sin,cos,sqrt,hypot,min,max,PI}=Math
  const U=3.25,K=147/282,e=settle01
  // The linked cut goes right round. Register the turn sheet at the waist
  // and the base of the skull. Exclude the arms and the hanging scarf so
  // the active limbs and silk can go on moving throughout the turn.
  let angles
  function views(sheet){
    function cut(x,y,path){
      const mask=new Path2D(path)
      return ink=>{
        ink.save();ink.translate(-x,-y);ink.clip(mask)
        ink.drawImage(sheet,0,0);ink.restore()
      }
    }
    const turns=[
      [566,215,566,80,
        'M498 0H640V81L592 76L579 73L559 82L523 92H498Z',
        'M556 81L580 72L583 88L605 101Q638 132 608 154L608 191L612 200L592 225L554 216L555 181L559 126L540 108Z'],
      [894,215,894,80,
        'M817 0H962V80L924 78L903 73L881 82L850 94H817Z',
        'M882 77L905 73L908 88L935 98L945 132L929 155L930 189L935 200L911 228L866 207L879 178L864 132L849 102Z'],
      [1236,215,1236,80,
        'M1155 0H1315V90L1267 85L1240 74L1210 83L1184 92H1155Z',
        'M1220 78L1253 78L1256 92L1284 101L1271 140L1262 168L1275 202L1236 238L1198 204L1210 166L1189 101L1216 92Z'],
      [245,720,245,586,
        'M186 507H311V585L266 576L253 587L220 590L210 584H186Z',
        'M230 582L256 578L266 591L294 600L281 636L271 668L287 705L244 735L211 705L221 670L200 602L222 591Z'],
      [574,720,576,586,
        'M509 507H648V579L595 580L576 584L551 594H509Z',
        'M560 586L590 581L598 591L612 602L596 645L594 668L605 705L563 736L544 706L556 668L537 602Z'],
      [894,720,899,584,
        'M828 507H950V577L918 574L890 580L857 599H829Z',
        'M890 579L912 573L917 590L945 609L941 635L928 660L921 681L934 702L887 731L865 705L881 669L862 611Z']
    ].map(([x,y,hx,hy,h,b])=>({shell:cut(x,y,b),crown:cut(hx,hy,h)}))
    return (angle,key)=>{
      const t=cos(angle),a=abs(t),back=sin(angle)<0
      if(a>.951&&t>0)return null
      const id=back?(a<.26?3:a<.68?4:5):(a<.26?2:a<.68?1:0)
      const draw=turns[id][key]
      return t>0?draw:ink=>{ink.save();ink.scale(-1,1);draw(ink);ink.restore()}
    }
  }
  function fist(x,y,hx,hy){
    // At full extension keep a small bend. As the hand folds in near
    // the collar, the elbow turns out of plane and stays below the grip.
    const dx=hx-x,dy=hy-y,d=hypot(dx,dy),z=21.6**2-(d-6)**2*.25
    const l=max(0,d*.5-3)/max(d,1),r=sqrt((z+hypot(z,15))*.5)
    const relief=1-e((d-10)/17)
    const tilt=atan2(dy+6*relief,dx+15*relief)
    const ex=x+dx*l-r*sin(tilt)
    const ey=y+dy*l+r*cos(tilt)
    const a=atan2(hy-ey,hx-ex)
    return [x,y,ex,ey,hx-5*cos(a),hy-5*sin(a),a,1,1]
  }
  function counterweight(x,y,b,turn,air,weight,carry){
    const {s,q}=b
    // Lead with the elbow, and let the fingers follow. In guard the
    // free hand folds in behind the hilt. Open on the travelling cut.
    const reach=clamp(s.extend,0,1.4),tight=s.brace
    let a=lerp(PI/2+carry[0],2.05+.68*reach-.71*tight+.05*sin(3*T),weight)
    let f=lerp(PI/2+carry[1],.93+1.05*reach-1.53*tight,weight)
    if(air){
      // The open hand sweeps behind through a different plane on each
      // air cut. Interpolate the joint angles so the arm never stretches
      // when it has to reverse from a high reach into a low swing.
      const w=e(q/.25)*(1-e((q-.58)/.42))
      const direction=atan2(air[7],air[6]*cos(turn))
      const bend=Math.acos(clamp(hypot(air[6],air[7])*K/44,.67,.995))
      const d=b.spin?PI+.22*sin(2*PI*q):direction<0?direction+2*PI:direction
      a=lerp(a,d-bend,w)
      f=lerp(f+reach*.31,d+bend,w)
    }
    const heading=cos(turn),ex=x+21*cos(a)*heading,ey=y+21*sin(a)
    const u=ex+22*cos(f)*heading,v=ey+22*sin(f)
    const angle=atan2(v-ey,u-ex)
    return [x,y,ex,ey,u,v,angle+.08*heading,.22*weight,.86*tight]
  }
  // During the last tenth of a second reach for the actual landing.
  // If the floor falls away, the leading leg is free to fold again.
  function contact(p){
    if(p.ground)return 1-e((T-(p.impactAt??-10))/.112)
    if(p.vy<=0)return 0
    let w=0
    for(const [l,r,y] of rooms[place].platforms){
      if(y<p.y||sector()&&p.drop>0&&y<rooms[place].floor-20)continue
      const t=(y-p.y)/p.vy,f=p.x+t*p.vx
      if(t>.118)continue
      w=max(w,e(1-t/.118)*e((f-l+13)/14)*e((r+13-f)/14))
    }
    return w
  }
  function footwork(p,b,m,weight,x,pair,rig){
    const {q,s}=b
    const air=airborneBlade(p)?gesture(airSteps[p.flightCut.kind],q):null
    const legs=[],knees=[]
    const sweep=max(0,s.extend)
    const land=contact(p)
    // On the first grounded frame the reaching boot is already here.
    const landing=(boot,i)=>{
      const target=i?[-25,-26,.93]:[11,-10.46,0]
      legs.push(boot.map((z,j)=>lerp(z,target[j],land)))
    }
    let y=lerp(rig.y/U,b.hy*K-3,weight*(1-.84*b.advance))
    y+=weight*b.advance*s.shift*.19
    if(s.brace) y=lerp(y,max(y,-73+1.3*sin(4*PI*m.step)*m.advance),e(s.brace))
    if(!p.ground){
      // Preserve the leap on entry and exit. Meet the raised knee before
      // driving the boot through the cut. No restart at the apex.
      const [hip,,,,lead,trail,kick,reach]=westPier.arcPose(p.vy)
      const w=air?e(q/.19)*(1-e((q-.62)/.38)):0
      y=lerp(hip/U,y,w)
      for(const i of [0,1]){
        const u=i?trail:lead,v=i?reach:kick
        const kx=x+35*cos(u),ky=y+35*sin(u)
        const foot=[kx+36*cos(v),ky+36*sin(v),v-1.43]
        landing(air?foot.map((f,j)=>lerp(f,air[3*i+j]*(j===2?1:K),w)):foot,i)
        knees.push([kx,ky,(1-w)*(1-land)])
      }
      return {y,legs,knees,air}
    }
    // The controller supplies a small forward impulse on a tapped cut.
    // Reach the front boot out before the body, then carry weight onto it
    // while the rear heel rises. Running keeps the gait's own foot clock.
    const set=weight*(1-b.advance)*(1-e(m.dip/33))
    const step=p.attack&&!air&&!inSchool()&&(p.intent||p.combo===3)?
      (p.finish?28:p.combo===3?11:p.combo===2?14:9)*147/p.h:0
    const move=step*e((q-.046)/.55)
    const plant=e((q-.04)/.205),collect=e((q-.51)/.225),close=e((q-.735)/.22)
    const reach=p.combo===3?17:p.combo===2?3:8
    const distance=step*plant-move+reach*plant*(1-close)
    const open=weight*(1-weight)
    const pivot=(.17*sweep+.08*e(q/.43)*(1-close))*set
    const ankles=[
      [-21-move*(1-collect)+15*(1-cos(pivot))+10.46*sin(pivot),
        -15*sin(pivot)-10.46*cos(pivot)-4*sin(PI*collect)*e(step/8),pivot],
      [21+distance,-10.46-6*sin(PI*plant)-3*sin(PI*close),-.11*sin(PI*plant)]
    ]
    for(const i of [0,1]){
      const f=pair[i]
      const foot=[f.x/U,f.y/U,f.a].map((v,j)=>lerp(v,ankles[i][j],set))
      if(i)foot[1]-=open*14*set
      // Under guard take short fencing steps. The feet never cross.
      // During contact subtract exactly the travelling distance, including
      // a backstep. Lift the other shoe only after its partner has landed.
      if(s.brace>.001){
        const u=(m.step*2+i*.5)%1,swing=clamp((u-.55)/.45,0,1)
        const stride=m.span*.5*m.advance*(1-2*e(s.back))
        const lift=sin(PI*swing)**2*m.advance
        const shuffle=[(i?21:-21)+stride*(.275-u+e(swing)),-10.46-5*lift,-.06*lift]
        const w=e(s.brace)*(1-e(m.dip/33))
        for(let j=0;j<3;j++)foot[j]=lerp(foot[j],shuffle[j],w)
      }
      landing(foot,i)
      const dx=legs[i][0]-x+(i?-1:1)
      y=max(y,legs[i][1]-sqrt(max(0,74*74-dx*dx))-1)
      knees.push([0,0,0])
    }
    return {y,legs,knees,air}
  }
  function frame(p,b,m,arm,folio){
    const {s,view}=b
    const weight=e(s.steel)
    const pair=westPier.feet(m),rig=westPier.stridePose(m,pair)
    const x=lerp(rig.x/U,b.hx*K,weight),feet=footwork(p,b,m,weight,x,pair,rig),y=feet.y
    const pitch=lerp(rig.pitch,b.pitch*.88-.025,weight*(1-.24*b.advance))
    const look=clamp(.17*pitch+(p.attack?.14*p.cut*sin(PI*b.q):-.035),-.26,.32)
    const lag=-.6+1.05*m.wind+.29*max(0,s.extend)+.096*sin(3.9*T+sin(2.24*T))
    const sx=x+31*sin(pitch),sy=y-31*cos(pitch)
    const span=-2*cos(view)-11*sin(view)
    const near=fist(sx+span,sy,arm[4]*K,arm[5]*K)
    const far=counterweight(sx-span,sy+1,b,view,feet.air,weight,rig.far)
    angles??=views(folio.turn)
    const shell=angles(view,'shell'),crown=angles(view-.32*sin(PI*b.spin),'crown')
    return {x,y,pitch,look,lag,near,far,legs:feet.legs,knees:feet.knees,shell,crown,
      lift:clamp((y+83)/26,0,1),wind:m.wind,grip:weight,cloth:1}
  }
  function draw(g,p,folio,poses,m){
    const b=bodyMass(p,p.stride||{...emptyStride(),heading:p.face})
    const h=armsFor(b,p,false),edge=edgePosition(p,b,h)
    const tip=edge.map((n,i)=>i%2?p.y+b.k*n:p.x+b.k*p.face*n)
    const pose=frame(p,b,m,h,folio),img=poses.custom(pose,T)
    const boots=pose.legs.map(([x,y])=>({x:x*U,y:y*U}))
    westPier.shadow(p,{face:p.face},boots)
    drawRibbon(p,b,tip)
    g.save();g.translate(snap(p.x),snap(p.y));g.scale(p.face*p.h/147,p.h/147)
    // The grip goes under her fingers. On the far half of the turn pass
    // the entire blade behind her, including the pommel and gilded guard.
    function weapon(front){
      g.save();g.scale(K,K)
      if(front){
        g.beginPath();g.rect(-320,-460,640,600)
        g.moveTo(h[4]+8,h[5]);g.arc(h[4],h[5],8,0,2*PI)
        g.clip('evenodd')
      }
      g.imageSmoothingEnabled=true
      pearlWeapon(p,b,h,T)
      g.restore()
    }
    const behind=b.sideways<0
    if(behind)weapon(false)
    g.drawImage(img.canvas,img.x,img.y)
    if(!behind)weapon(true)
    g.restore()
    if(worn('shuttle'))drawShuttle(p,tip[0],tip[1])
    if(onDock())westPier.bollards(p)
    return true
  }
  return {draw}
})()
