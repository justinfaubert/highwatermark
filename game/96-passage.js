// Ordinary exploration shares a clock with the room. Keep animation
// history private so it never changes forces, choices or quest knowledge.
const vivoSheets=Object.keys(PICTURES).filter(k=>k.startsWith('vivo_'))
function livingCelia(){return which==='celia'&&!oldExposures&&paintedCelia()&&westPier.ready()}
function watchWater(p){
  const view=place==='berta'&&p.x>515&&p.x<716||onDock()&&p.x<984&&p.y===1160||
    place==='liria'&&p.y===584&&p.x>710&&p.x<1230&&!peanutMoment()
  return view&&livingCelia()&&p.ground&&abs(p.vx)<12&&
    !held('left')&&!held('right')&&westPier.quiet(p)
}
function townLight(p){
  if(place==='liria')return .07+.78*Math.exp(-((p.x<690?p.x-330:p.x<1320?p.x-876:p.x-1640)**2)/14300)
  return (inLiria()||inWard())?.26+.043*Math.sin(T*3+p.x*.03):0
}
// The only state here is performance state. The harbour owns collision,
// velocity, footsteps, currents, face, actions, events and the line clock.
const westPier=(()=>{
  let folio={},artist,poses,play,portrait=true
  const visitor=pierVisitor()
  const ease=settle01, {sin,abs,min,max,exp,PI}=Math
  function load(){
    if(artist)return
    for(const key of vivoSheets)folio[key.slice(5)]=art[key]
    mantle=cormorant(folio)
    linePortrait.load()
    poses=quayDrawings(folio)
    landfall.load(folio,poses)
    artist=westPierInk(folio)
    pierPool.prepare(folio.swim)
    visitor.prepare()
  }
  function reset(clear=true){
    if(!hero)return
    play={face:hero.face,advance:0,run:0,drive:0,step:.67,span:56,turn:hero.face,point:hero.face,
      front:true,lastX:hero.x,air:0,sea:0,impact:0,age:0,
      atRail:0,wetTime:0,marks:[],wind:0,lean:0,call:null,hasSeen:false,seq:-1}
    visitor.reset();if(clear)landfall.reset()
    pierSwimStep({wet:false},0)
  }
  function quiet(p){
    return !(p.grip||p.vine||p.wall||p.climb||p.bind||p.sneak||p.attack||p.fire||
      p.charging||p.toll||p.hurt||guarding(p)||poseAim(p))
  }
  // Reading the lamp and the review shortcut are separate. Never write
  // quest state or advance the rope clock on a preview.
  const knows=()=>!!arc.journey?.home?.six?.proof
  function signal(s,p,dt){
    const near=!landfall.busy()&&p.x>=208&&p.x<=938&&abs(p.y-1160)<7&&p.ground&&!p.dash
    const t=T%haulCycle,seq=Math.floor(T/haulCycle)
    if(p.x>1040||p.wet||p.x<105)s.hasSeen=false
    if(!s.call&&seq!==s.seq&&near&&quiet(p)&&s.sea===0&&t>.12&&t<1.05){
      const known=knows()
      s.call={start:T-t+(known?.79:1.36),known,large:!s.hasSeen,side:'right',alpha:0}
      s.seq=seq
    }
    const c=s.call
    if(!c)return
    if(!near||!quiet(p)||s.sea>.08)c.left=true
    c.alpha=clamp(c.alpha+dt*(c.left?-7:9),0,1)
    if(c.large&&portrait&&knows()===c.known&&c.alpha>=.91&&T-c.start>=.35)s.hasSeen=true
    if(T>c.start+2||!c.alpha&&c.left)s.call=null
  }
  function step(p,dt){
    if(!play)return
    if(!livingCelia()){play.away=true;return}
    if(play.away)reset(false)
    const s=play
    s.age+=dt
    quayWear.step(s,p,dt)
    for(const f of s.marks)f.age+=dt
    while(s.marks[0]?.age>5.2)s.marks.shift()
    pierSwimStep(p,dt)
    pearlShot.step(s,p,dt)
    // Still reserve Up at the rail, so a keyboard glance can't become
    // a jump while Birdy has the room. Let an earlier glance settle.
    const looking=held('up')&&!washingRun.speaking()&&!p.wet&&!p.dash&&!landfall.busy()&&watchWater(p)
    if(looking)s.atRail+=dt
    else if(!s.sea)s.atRail=0
    if(!s.sea)s.observing=1
    s.observing=clamp(s.observing+dt*(looking?24:-24),-1,1)
    if(looking||!s.sea){s.railX=p.x;s.railStep=null}
    if(!looking&&s.sea>.78&&p.face!==s.point){
      // At the rail either shoulder can lead the way out.
      s.cross=null;s.face=s.point=s.turn=p.face
    }
    const retreat=abs(p.vx)>21?6.4+ease((abs(p.vx)-112)/255)*2.8:3.3
    s.sea=clamp(s.sea+dt*(looking?2.85:-retreat),0,1)
    if(!looking&&s.sea<=.46&&s.railStep==null)s.railStep=p.x
    if(onDock()){visitor.step(p,s,dt);signal(s,p,dt)}
    const dx=landfall.stride()?p.vx*dt:p.x-s.lastX,v=abs(dx)/dt
    const previous=s.lastX
    s.lastX=p.x
    if(!p.ground||p.wet||p.face!==s.face||p.dash||landfall.busy())s.launch=null
    if(p.wet||bodyMemory.damp()){
      s.wetTime=3.6
    }else s.wetTime=max(0,s.wetTime-dt)
    if(landfall.busy()){
      s.travel=false;s.stop=null;s.sea=s.advance=s.drive=s.air=0;s.face=s.point=s.turn=p.face
      s.cross=s.call=null;s.step=.67;s.run=0;s.wind*=Math.exp(-dt*7)
      if(landfall.damp())s.wetTime=3.6
      return
    }
    if(!p.ground||p.wet){
      s.stop=null;s.travel=false
      s.air+=dt;s.drive=s.advance=0;s.run=0;s.impact=0;s.face=s.point=s.turn=p.face
      s.vy=p.vy;s.lean=0
      return
    }
    if(s.air){
      s.impact=ease(((s.vy||0)-240)/770)
      s.air=0;s.landed=s.age;s.step=.39
    }
    if(landfall.stride()&&v>10){
      s.advance=clamp(v/112,0,1);s.wind=.86;s.step=1.05;s.run=ease((v-142)/175);s.lean=0
    }
    const move=v>10&&!p.dash, speed=move?min(1,v/75):0
    const running=move?ease((v-142)/175):0
    if(s.point!==p.face){
      if(abs(s.turn)>.98||!s.cross){
        const b=artist.pairAt({...s,advance:ease(s.advance)})
        const rest=s.advance<.08
        const a=rest?[-26,5]:b.map(f=>clamp(f.x,-94,94)).sort((a,b)=>a-b)
        const gait={b,main:b[0].x<=b[1].x?0:1,step:s.step,
          run:s.run,drive:ease(s.drive),advance:ease(s.advance),lean:s.lean,wind:s.wind}
        s.cross={origin:s.lastX-dx,entry:s.face,rest,a,gait,heading:1,anchor:null}
        s.front=p.face<0
      }
      s.point=p.face
    }
    const cross=s.cross
    const rateTurn=7.44+running*6.42
    const spin=dt*rateTurn
    s.turn+=clamp(s.point-s.turn,-spin,spin)
    const turn=abs(s.turn)
    s.face=s.turn<0?-1:1
    if(cross){
      const phase=(1-s.turn*cross.entry)/2
      cross.heading+=clamp(-s.point*cross.entry-cross.heading,-25*dt,25*dt)
      cross.reach=clamp(v*1.12*3.25/rateTurn+7,28,107)
      // A fixed world point is chosen on contact. Do not drag the
      // supporting boot backward or advance animation on render frames.
      if(phase>=.422&&cross.anchor==null)
        cross.anchor=p.x-cross.entry*cross.reach/3.25
      if(phase<.41)cross.anchor=null
    }
    const advancing=move&&turn>.84
    const pressing=held('left')!==held('right')
    if(advancing&&!s.travel&&!s.advance&&turn>.98&&s.step===.67)s.launch=previous
    // Support the last step from the instant of braking. At running
    // speed waiting for zero velocity leaves both boots hanging in air.
    if(s.stop&&(pressing&&move||p.dash||turn<.98||s.age-s.stop.time>.30))s.stop=null
    const braking=!pressing&&v<270&&quiet(p)
    if(!s.stop&&s.travel&&(!move||braking)&&!p.dash&&turn>.98&&s.advance>.1){
      const departure=s.launch==null?null:abs(previous-s.launch)
      s.stop=artist.arrest({...s,departure,advance:ease(s.advance)},previous,s.age-dt)
    }
    s.travel=advancing
    if(s.launch!=null&&(!advancing||abs(p.x-s.launch)>32))s.launch=null
    // Release the shoulders with the stick, while the supporting boot
    // finishes the step on its independent clock.
    const pushing=advancing&&pressing
    s.drive=clamp(s.drive+dt*(pushing?8.5:-8.5),0,1)
    const target=advancing?speed:0
    const rate=dt*(target>s.advance?6.5:5.3)
    s.advance=clamp(s.advance+clamp(target-s.advance,-rate,rate),0,1)
    s.run+=clamp(running-s.run,-dt*7,dt*7)
    s.lean+=((advancing?.05:0)-s.lean)*(1-exp(-dt*13))
    // At either end of the stride choose a support before moving the other
    // boot. When the player stops, complete the swing toward the free stone.
    if(advancing){
      const stride=p.strolling?56:stepLength(p)
      s.span=56+(stride-56)*s.run
      const prev=Math.floor(s.step)
      s.step=(s.step+min(abs(dx),10)/(s.span*freight.lens()))%2
      if(Math.floor(s.step)!==prev&&quiet(p)&&!p.sneak&&v>44){
        if(!inFort()&&p.treadAt!==T)bootContact(p)
        if(s.wetTime>0){
          const toe=artist.foot(0,s.span,s.run)
          s.marks.push({x:p.x+p.face*(toe.plant/3.25+4),y:p.y,age:0,face:p.face})
        }
      }
    }else if(!s.advance||turn<.56)s.step=.67
    s.wind+=(s.advance*(.75+.25*s.run)-s.wind)*(1-exp(-dt*7))
  }
  function sample(s,p){
    const c=s.call,t=c?T-c.start:9
    const rise=c?ease(t/.51)*ease((1.58-t)/.61)*c.alpha:0
    const m={clock:T,drive:ease(s.drive),advance:ease(s.advance),step:s.step,run:s.run,span:s.span,
      lean:s.lean,wind:s.wind,face:s.face,rise,dip:0,
      look:.016*sin(T*2.1)-.06*ease((t+.37)/.26)*ease((.42-t)/.27)+.139*ease((t-.55)/.54)*ease((1.96-t)/.79),
      glance:t>.86&&t<1.23&&rise>.88&&!s.advance}
    if(s.stop)m.feet=artist.settleFeet(s.stop,p.x,s.age-s.stop.time,s.face)
    if(s.launch!=null)m.departure=abs(p.x-s.launch)
    // s.step is at the end of the simulation tick. Rewind by the
    // unpresented distance exactly once, including the 2 -> 0 wrap.
    // Interpolating the phase as well made a planted foot slide backwards
    // twice as far as the paving on a fractional display frame.
    if(s.travel&&p.ground&&!s.stop){
      m.step=(s.step-min(abs(p.x-s.lastX),10)/(s.span*freight.lens())+2)%2
    }
    if(s.sea>.02&&p.ground&&!p.dash){
      if(s.sea>.995){
        m.sea=true
        m.look=.07*sin(.87*T)+.08*ease((s.age-1.8)/.75)
      }else m.shift={phase:s.sea,heading:s.observing,watch:true,front:false,rest:true,
        rock:clamp((s.railX-p.x)*m.face*3.25,-99,46),
        stride:clamp(((s.railStep??p.x)-p.x)*m.face*3.25,-51,38)}
    }else if(p.dash&&!p.wet){
      // Offset the spread leap so that both the diving hand and the
      // trailing toe survive in the small ink canvas.
      const rush=sin(PI*clamp(p.dash/.163,0,1))
      m.flight=2;m.airY=-246-6*rush;m.airX=17;m.rot=.35+.19*rush
    }else if(!p.ground&&!p.wet){
      // The dock's gravity is variable. Let the apex follow the instant of
      // zero vertical velocity, even after a tap or a launch from the jet.
      m.leap={v:p.vy,speed:abs(p.vx)}
      if(p.tuck>0){
        m.face=p.tuck<.409&&p.gait?.rollFace||p.face
        m.leap=null;m.flight=3;m.airY=-251;m.rot=2*PI*ease(1-p.tuck/.41)
      }
    }else{
      const fall=s.age-(s.landed??-5)
      const low=(.19+.81*ease(fall/.077))*(1-ease((fall-.077)/.195))*s.impact
      m.dip=low*94;m.lean+=low*.50
      if(s.stop&&s.stop.load&&fall>.29&&quiet(p)){
        // The knee takes the last of the speed as the boot meets stone.
        // Let the chin lag that movement and the spine rise before the
        // silk comes to rest. No change to the controller's braking.
        const dt=s.age-s.stop.time
        const brace=s.stop.load*ease(dt/.091)*(1-ease((dt-.091)/.184))
        m.dip+=10*brace;m.lean+=.041*brace
        m.look-=.024*brace
      }
      if(fall<.29&&s.impact>0){
        // The arms close later than the legs. An immediate push into a
        // run leaves the supporting foot to the ordinary distance clock.
        const force=ease(s.impact/.49)
        const hush=(1-ease((fall-.017)/.206))*(1-m.advance)*force
        m.catchArm=1.91*hush
        m.wind+=.91*force*(1-ease((fall-.032)/.25))*(1-m.wind)
        if(m.advance===0&&!m.feet&&abs(p.vx)<10&&abs(s.turn)>.97){
          const toe=.52*force*(1-ease(fall/.053))
          m.feet=[0,1].map(i=>{
            const u=ease((fall-(i?.154:.071))/.133),a=i?.06*toe:toe
            const dx=(i?-52:73)*force
            const offset=1-u
            const lift=10*sin(PI*u)*force
            const target=i?9:-25
            return {x:target+dx*offset+49*(1-Math.cos(a))+34*sin(a),
              y:-49*sin(a)-34*Math.cos(a)-lift,a}
          })
        }
      }
      const cross=s.cross
      if(abs(s.turn)<.99&&cross){
        const phase=(1-s.turn*cross.entry)/2
        const d=cross.entry
        const plant=cross.anchor??(p.x-d*cross.reach/3.25)
        const motion=clamp((cross.origin-p.x)*d*3.25,-91,112)
        m.face=d
        m.shift={phase,heading:cross.heading,watch:false,front:s.front,rest:cross.rest,
          entry:cross.gait,motion,
          first:clamp(cross.a[0]+motion,-91,61),
          last:clamp(cross.a[1]+motion,-14,99),
          plant:clamp((plant-p.x)*d*3.25,-107,24)}
      }
    }
    return m
  }
  // Resolve the entire figure on a single grid, including its ink and
  // local illumination. A closer camera changes sampling, never scale.
  function resolution(matrix=g.getTransform()){
    return clamp(Math.ceil(Math.hypot(matrix.c,matrix.d)-.012),1,3)
  }
  function present(canvas,x=-88,y=-165,w=176,h=176){
    g.save()
    g.imageSmoothingEnabled=true
    g.drawImage(canvas,x,y,w,h)
    g.restore()
  }
  function lighting(canvas,p,dir){
    const l=place==='liria'?(p.x<690?[330,330]:[876,1640]):
      p.x<1920?[104,870]:[2960,3746]
    const dx=(abs(p.x-l[0])<abs(p.x-l[1])?l[0]:l[1])-p.x
    const sun=onDock()?exp(-(dx*dx)/16800)*ease((p.y-796)/320):townLight(p)
    const b=canvas.getContext('2d')
    b.save();b.scale(canvas.width/176,canvas.height/176);b.globalCompositeOperation='source-atop'
    let shade=b.createLinearGradient(88,13,88,164)
    shade.addColorStop(0,'#d693ff00');shade.addColorStop(.48,'#37135107')
    shade.addColorStop(1,play.wetTime?'#35296953':'#21105921')
    b.fillStyle=shade;b.fillRect(0,0,176,176)
    if(sun>.005){
      const glint=clamp(dx*dir*.56,-31,31)
      let light=b.createRadialGradient(88+glint,9,0,84,55,137)
      light.addColorStop(0,'#ffe48446');light.addColorStop(.5,'#ffa24923');light.addColorStop(1,'#ce423101')
      b.globalAlpha=sun;b.fillStyle=light;b.fillRect(0,0,176,176)
    }
    b.restore()
  }
  function shadow(p,m,boots,x=snap(p.x),y=snap(p.y)){
    if(!p.ground)return
    g.save()
    g.beginPath();g.ellipse(x,y,33,3.5,0,0,PI*2);g.fillStyle='#0d082362';g.fill()
    if(boots)for(const f of boots){
      let h=max(0,-34-f.y)
      g.fillStyle='rgba(23,7,31,'+(.67*exp(-h/25))+')'
      g.beginPath();g.ellipse(x+(f.x+15)*m.face/3.25,y+.38,10.8,1.87,0,0,PI*2);g.fill()
    }
    g.restore()
  }
  function bollards(p){
    if(p.x>1100||p.y<1110||p.y>1350)return
    const scale=996/1254
    // Redraw the near brass work from exactly the same pixels as dockStone.
    for(const x of [40,484,922])if(abs(p.x-x)<112){
      g.save();g.beginPath();g.rect(x-31,1125,62,38);g.clip()
      g.translate(-16,1160);g.scale(scale,scale)
      g.drawImage(art.yardarm,0,514,1254,212,0,-42,1254,212)
      g.restore()
    }
  }
  function draw(p){
    if(!livingCelia())return doorway.other(p)
    if(!play)return false
    if(onDock()||atHome()||onRoofs())for(const f of play.marks){
      g.save();g.translate(f.x,f.y);g.scale(f.face,1)
      g.globalAlpha=.79*ease((5.2-f.age)/3.4)
      g.fillStyle='#120f2e';g.fillRect(-8,-1,5,3);g.fillRect(0,-1,10,2)
      g.fillStyle=onDock()?'#57e5fb':'#caaff4';g.fillRect(3,0,4,1);g.fillRect(-5,0,1,1)
      g.restore()
    }
    if(play&&landfall.draw(p))return true
    if(quayWear.enabled()&&quayWear.draw(p,play,sample(play,p),lighting))return true
    if(p.vine||p.vineExit&&T-p.vineExit.at<.15&&!p.ground&&!p.dash&&!p.wall&&!p.wet&&!p.attack&&!p.hurt){
      const v=p.vine||p.vineExit
      const d=p.vine?p.face:v.face
      const img=poses.paint({kind:'line',p,flight:artist.arcPose(p.vy)},v.age,T)
      g.save();g.translate(p.x,p.y);g.scale(d,1)
      g.drawImage(img.canvas,img.x,img.y);g.restore()
      return true
    }
    const game=peanutMoment()
    if(game){
      const img=poses.paint({kind:'cat',game},game.age,T)
      g.save();g.translate(p.x,p.y);g.scale(game.d,1)
      g.drawImage(img.canvas,img.x,img.y);g.restore()
      return true
    }
    if(p.wet)return pierSwim(g,p,folio)
    const ready=p.stride?.steel>.04&&!p.dash&&supports(p)
    if(p.attack||guarding(p)||ready)return saltBlade.draw(g,p,folio,poses,sample(play,p))
    const shot=pearlShot.point(p,play)
    if(!shot){
      if((p.hurt||p.toll||p.wall)&&breakfall.draw(p,sample(play,p),poses))return true
      if(highAir.draw(p,poses,folio))return true
      if(quietFeet.active(p))return quietFeet.draw(p,sample(play,p),poses)
      if(!supports(p)&&!(p.wall&&!p.ground&&!p.grip&&!p.bind&&!p.climb&&!p.sneak))return false
      if(pierPool.breach(g,p))return true
    }
    const m=shot?sample(play,p):doorway.enter(sample(play,p),p)
    if(shot)pearlShot.prepare(p,m,shot)
    else if(!m.threshold)bodyMemory.pose(m,p)
    if(worn('tideglass')&&p.ground&&!m.shift&&!m.sea&&!m.flight&&!shot)m.glass=glassGesture(p)
    const view=g.getTransform()
    const {canvas,boots}=artist.paint(m,resolution(view))
    if(m.threshold){g.save();doorway.perspective(p.x,p.y,m.threshold)}
    // Rounding before a close camera transform quantises her motion in
    // steps of several screen pixels. Preserve sub-pixel travel here.
    const near=!m.threshold&&view.d>PX+.01
    const x=near?p.x:snap(p.x),y=near?p.y:snap(p.y)
    shadow(p,m,boots,x,y)
    lighting(canvas,p,m.face)
    const size=p.h/147
    g.save();g.translate(x,y);g.scale(m.face*size,size)
    present(canvas)
    if(worn('tideglass')&&p.ground&&!m.shift&&!m.sea&&!m.flight&&boots){
      const hip=artist.stridePose(m,boots)
      if(m.glass?.palm){
        const [u,v]=m.glass.palm
        pinGlass(hip.x/3.25+5,hip.y/3.25-5,1,u,v,m.glass.lift)
      }else pinGlass(hip.x/3.25+5,hip.y/3.25-5)
    }
    if(shot)pearlShot.weapon(shot)
    g.restore()
    if(m.threshold)g.restore()
    if(onDock())bollards(p)
    return true
  }
  function overlay(g){
    if(!livingCelia()||!play)return
    if(place==='liria'&&play.sea>.55&&play.atRail>.57){
      linePortrait.windows(g,play.atRail,ease((play.sea-.55)/.45),arc.liria.cup===4)
    }
    if(!onDock())return
    g.save();g.translate(-leftEdge(),-scrollYpx);visitor.draw(g);g.restore()
    const c=play.call
    if(portrait&&(!c||c.left))visitor.detail(g,hero,play,folio.turning)
    if(c&&c.large&&portrait){
      g.save();g.globalAlpha=c.alpha
      linePortrait.draw(g,T-c.start,c.known,c.side)
      g.restore()
    }
  }
  function subframe(keep){
    if(!play||!livingCelia())return
    for(const key of ['age','drive','advance','run','turn','sea','atRail','wind','lean'])
      keep(play,key,.18)
    if(play.gun)keep(play.gun,'age',.03)
    if(peanutMoment())keep(arc.liria.paws,'age',.02)
    landfall.sample(keep)
    pierPool.sample(keep)
  }
// This function lives beside the original walk in westPier. Read the
// actual planted foot at the start of a crossing, including a half step.
function matchStep(p,speed=null,keepSides=false){
  const entering=speed===null
  const run=entering?play.run:ease((speed-142)/175)
  const moving=entering?ease(play.advance):clamp(speed/112,0,1)
  const m=entering?sample(play,p):{advance:moving,run,step:1.05,lean:0,
    wind:moving?.86:0,span:56+(stepLength(p)-56)*run}
  const boots=m.feet||artist.pairAt(m)
  const {x,y,pitch,near,far}=artist.stridePose(m,boots)
  // The forward shoe plants, whichever foot happens to be in front.
  // Exchange depth once, while loading, rather than crossing both legs.
  if(!keepSides&&boots[0].x>boots[1].x)boots.reverse()
  return {x:x/3.25,y:y/3.25,pitch,wind:m.wind,lag:pitch-.60+1.14*m.wind,
    boots:boots.map(f=>[f.x/3.25,f.y/3.25,f.a]),
    near,far}
}

// Extend the pier's gold and violet light across the moving paint window.
// Apply cold light under the *current* water line, even during a pause.
function lamplight(img,a,ox,oy){
  const {x,y}=img.frame,wx=ox+a.d*x,wy=oy+y
  const b=img.canvas.getContext('2d'),cx=x-img.x,cy=y-img.y
  const lamps=wx<1920?[104,870]:[2960,3746]
  const dx=(abs(wx-lamps[0])<abs(wx-lamps[1])?lamps[0]:lamps[1])-wx
  const sun=exp(-(dx*dx)/16800)*ease((wy+82-796)/320)
  b.save()
  b.globalCompositeOperation='source-atop'
  const shade=b.createLinearGradient(0,cy-70,0,cy+81)
  shade.addColorStop(0,'#d693ff00')
  shade.addColorStop(.48,'#37135107')
  shade.addColorStop(1,a.damp||play.wetTime?'#35296953':'#21105921')
  b.fillStyle=shade
  b.fillRect(0,0,img.canvas.width,img.canvas.height)
  if(sun>.005){
    const glint=clamp(dx*a.d*.56,-31,31)
    const light=b.createRadialGradient(cx+glint,cy-74,0,cx-4,cy-28,137)
    light.addColorStop(0,'#ffe48446')
    light.addColorStop(.5,'#ffa24923')
    light.addColorStop(1,'#ce423101')
    b.globalAlpha=sun
    b.fillStyle=light
    b.fillRect(0,0,img.canvas.width,img.canvas.height)
  }
  if(a.kind==='lip'&&oy===1160&&y>0){
    const water=surfaceAt(wx)-oy-img.y
    const cold=b.createLinearGradient(0,water-8,0,water+47)
    cold.addColorStop(0,'#66e1ff00')
    cold.addColorStop(.16,'#a6fff7af')
    cold.addColorStop(.20,'#28c6ec40')
    cold.addColorStop(1,'#2838857c')
    b.globalAlpha=1
    b.fillStyle=cold
    b.fillRect(0,water-8,img.canvas.width,img.canvas.height)
  }
  b.restore()
}
  function supports(p){
    return quiet(p)&&!p.bootDive&&!p.boundOff&&!p.airDodge&&
      !peanutMoment()&&!(place==='supper'&&arc.journey.home.seat>0)&&
      !(place==='lido'&&lidoTurn(arc.journey.home))
  }
  function echo(p){
    if(!livingCelia()||!play)return false
    if(p.wet)return pierSwimEcho(g,p,folio)
    if(p.state!=='dash')return false
    if(quayWear.enabled())return quayWear.echo(p)
    const m={flight:2,airY:-251,airX:17,rot:.48,clock:T}
    const {canvas}=artist.paint(m)
    g.save();g.translate(p.x,p.y);g.scale(p.face*p.h/147,p.h/147)
    g.drawImage(canvas,-88,-165);g.restore()
    return true
  }
  // Her back, for a doorway. The boots go on stepping once she has turned.
  function turned({phase,heading,step,matrix,feet,duck}){
    if(quayWear.enabled())return quayWear.door(phase,step,duck,matrix)
    const m={clock:T,drive:0,advance:0,step:.67,run:0,span:56,lean:0,wind:.12,face:1,rise:0,dip:duck*3.25,look:0,
      shift:{phase,heading,watch:true,front:false,rest:true,rock:0,stride:0,feet,walk:phase>.98?step:null}}
    return artist.paint(m,resolution(matrix))
  }
  // The Chain House needs the feet of a past visitor. A separate sample
  // keeps her stride independent of the real player standing at the rope.
  function pastPose(p,step,advance,run,span,face){
    const s={step,advance,run,span,face,drive:advance,turn:face,wind:advance,
      lean:.05*advance,age:0,lastX:p.x,impact:0}
    return artist.paint(sample(s,p)).canvas
  }
  return {load,step,reset,draw,overlay,turned,quiet,supports,echo,subframe,matchStep,lamplight,bollards,shadow,
    present,resolution,pastPose,gait:()=>play&&[play.step,play.advance,play.run,play.span,play.face],
    arcPose:v=>artist.arcPose(v),stridePose:(m,b)=>artist.stridePose(m,b),
    toe:p=>p.x+p.face*(artist.foot(0,play.span,play.run).plant/3.25+4),
    ready:()=>!!artist,feet:m=>m.feet||artist.pairAt(m),glass:m=>m.quayStudy==null?artist.paint(m):quayWear.glass(m.quayStudy),poses:()=>poses,folio:()=>folio}
})()
