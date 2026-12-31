const linePortrait=(function pierPortrait(face) {
  // Screen-space size on the 1280 × 720 pier. Keep the HUD, the lane and
  // the lip of the quay visible. Both corners show the *same* ear.
  const w=318, h=212, inset=24, top=101
  const frame = document.createElement('canvas')
  frame.width=w+24; frame.height=h+24
  const ink = frame.getContext('2d')
  const shot = document.createElement('canvas')
  shot.width=2*w; shot.height=2*h
  const plate=shot.getContext('2d',{alpha:false})
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  const aperture = (d,cut) => new Path2D(
    'M'+cut+' '+(-d)+'H'+(w-cut)+'L'+(w+d)+' '+cut+'V'+(h-cut)+
    'L'+(w-cut)+' '+(h+d)+'H'+cut+'L'+(-d)+' '+(h-cut)+'V'+cut+'Z'
  )
  const image = aperture(0,10)

  // The hairline inside the edge picks up the two arrivals, then one
  // slower gleam from the pull down to the diver. No words or button.
  function border(g,t) {
    const edge = g.createLinearGradient(0,0,w,h)
    for(const [k,c] of [[0,'#fff3ab'],[.19,'#c77a36'],[.47,'#70402e'],[.71,'#ffd888'],[1,'#995035']]) edge.addColorStop(k,c)
    g.fillStyle='#100922'
    g.fill(aperture(5,11))
    g.lineWidth=2
    g.strokeStyle=edge
    g.stroke(aperture(3,10))
    g.strokeStyle='#53313b'
    g.lineWidth=1
    g.stroke(aperture(.5,10))
    for(const x of [0,w])for(const y of [0,h]){
      g.save()
      g.translate(x,y)
      g.scale(x?-1:1,y?-1:1)
      g.fillStyle='#452139';g.fillRect(1,1,5,5)
      g.fillStyle='#c57731';g.fillRect(1,1,4,4)
      g.fillStyle='#fff4b6';g.fillRect(1,1,2,2)
      g.restore()
    }
    for (const [beat,span,dir] of [[1.13,.32,1],[1.49,.34,1],[2.29,.61,-1]]) {
      const u=(t-beat)/span
      if(u<0||u>1) continue
      const x=w*(dir===1?u:1-u)
      const shine=g.createLinearGradient(x-47,0,x+47,0)
      shine.addColorStop(0,'#ffe5a200')
      shine.addColorStop(.5,'#fffac3')
      shine.addColorStop(1,'#ffde8000')
      g.fillStyle=shine
      g.fillRect(11,h+2,w-22,2)
    }
  }

  function sample(elapsed,known) {
    // Her clock starts when the arm lifts. The line follows 98-haul.js.
    // The two are independent. Reading the proof changes only the former.
    const t=elapsed+(known ? .79 : 1.36)
    const hand=ease(elapsed/.51)*ease((1.58-elapsed)/.61)
    // Let her look down before her fingers leave the rim. Otherwise
    // the first visit can flash back to wide eyes just before she blinks.
    const alert=ease((elapsed+.29)/.20)*ease(((known ? 1.49 : 1.26)-elapsed)/.42)
    const intensity=(when,dur)=>ease((t-when)/.037)*ease((when+dur-t)/dur)
    const beat=.78*intensity(1.13,.23)+intensity(1.49,.29)+.63*intensity(2.29,.45)
    // The previous portrait used two widely separated knocks. Preserve
    // the eye and mouth drawings, but retime them to Gaspar's shorter call.
    const age=t<1.13 ? t-1.13 :
      t<1.49 ? (t-1.13)*(.66/.36) :
      .66+(t-1.49)*(known?1.96:1.31)
    return { t, age, hand, alert, beat, known }
  }

  let ready=false
  function load() {
    face.load()
    ready=true
  }

  function draw(g,elapsed,known=false,side='right') {
    if(!ready || !Number.isFinite(elapsed) || elapsed<=-.61 || elapsed>=1.94) return false
    const opacity=ease((elapsed+.61)/.27)*ease((1.94-elapsed)/.35)
    const pose=sample(elapsed,known)
    face.draw(plate,shot.width,shot.height,pose)
    return project(g,side,opacity,pose.t)
  }

  // Her eyes find the table lights under the Lower Bell. A second
  // chair occupied changes what she sees, never what she knows.
  function windows(g,t,alpha,two){
    const opacity=alpha*ease((t-.57)/.32)*ease((5.52-t)/.65)
    if(!ready||opacity<=0)return
    const blink=ease((t-1.73)/.064)*ease((1.96-t)/.125)
    const settle=ease((t-2.04)/.37)
    face.draw(plate,shot.width,shot.height,{t,watch:{
      closed:blink,gaze:settle>.36?(two?'remember':'low'):'wide',
      open:.22+.13*ease((t-.85)/.4)-.35*settle,lights:two?2:1
    }})
    return project(g,1130-leftEdge()>frameWidth()*.55?'left':'right',opacity,-1)
  }

  function detail(g,opacity,draw) {
    if(!ready||opacity<=0)return
    plate.save()
    plate.scale(shot.width/1536,shot.height/1024)
    draw(plate)
    plate.restore()
    project(g,'right',opacity,-1)
  }
  function project(g,side,opacity,t){
    // Finish everything on one small opaque plate before bringing it up
    // over the game. The blink must stay solid through a partial dissolve.
    ink.clearRect(0,0,frame.width,frame.height)
    ink.save()
    ink.translate(12,12)
    border(ink,t)
    ink.clip(image)
    ink.drawImage(shot,0,0,w,h)
    ink.restore()
    g.save()
    g.globalAlpha*=opacity
    g.globalCompositeOperation='source-over'
    g.shadowBlur=0
    g.shadowOffsetX=g.shadowOffsetY=0
    g.drawImage(frame,(side==='left'?inset:frameWidth()-w-inset)-12,top-12)
    g.restore()
    return true
  }
  return {load,draw,sample,detail,windows}
}
)((function portrait(sources) {
  // Every point here is in the unscaled 1536 by 1024 painting.
  const ink = {}, sat = x => Math.max(0,Math.min(1,x))
  const ramp = (x,a=0,b=1) => { const s=sat((x-a)/(b-a)); return s*s*(3-2*s) }
  const {sin,cos} = Math
  let loaded
  function load(){
    if(loaded)return
    loaded=true
    for(const [name,[x,y,key]] of Object.entries(sources)){
      const image=art[key]
      ink[name]=[image,x,y]
      if(name==='low'||name==='breath'){
        // Soften only the edge of the mask on her flat cheek. The
        // paint, the silhouette and the changing lip stay pixel sharp.
        const patch=document.createElement('canvas')
        patch.width=image.width;patch.height=image.height
        const g=patch.getContext('2d')
        g.translate(-x,-y)
        g.filter='blur(8px)'
        g.fill(jaw)
        g.filter='none'
        g.globalCompositeOperation='source-in'
        g.drawImage(image,x,y)
        ink[name+'Jaw']=[patch,x,y]
      }
    }
  }

  const aperture = new Path2D('M356 21 Q423 2 555 20 L644 60 L628 164 Q591 197 590 246 Q537 279 427 264 L376 232 Q352 160 356 21Z')
  const jaw = new Path2D('M283 418 Q505 416 572 507 Q704 638 776 627 L758 745 L591 765 L285 755 Z')
  const farLashes = new Path2D('M312 148 L373 151 Q392 196 345 229 L314 213Z')
  const finger = new Path2D('M984 612 Q987 596 1000 600 Q1056 614 1093 640 L1162 669 Q1171 672 1182 683 L1251 755 L1267 776 L1130 722 Q1063 691 1054 677 Q980 649 984 612 Z')
  const palm = new Path2D('M974 806 Q973 799 1003 773 Q1045 727 1128 699 Q1140 695 1155 701 Q1226 755 1293 785 Q1308 794 1311 815 L1320 854 L1368 1026 L1184 1026 Q1175 930 1139 865 L1112 878 Q1080 933 1053 923 Q1041 919 1067 888 Q1071 858 1093 848 L1147 809 L1135 800 L1079 828 Q1033 895 1003 875 Q997 870 1028 833 Q1047 796 1088 778 Q1077 776 1055 781 Q992 840 974 806 Z')

  // Cast shadows stop at her neckline. There is a bay behind the hand.
  const head = new Path2D('M840 280 L1536 300 L1536 548 L1480 600 Q1463 667 1408 658 Q1370 754 1199 692 Q1120 707 1097 688 Q1124 923 1422 1001 L1481 962 L1536 967 L1536 1024 L793 1024 Z')
  function clip(g,path,key){
    g.save()
    g.clip(path)
    g.drawImage(...ink[key])
    g.restore()
  }
  function gleam(g,x,y,r,amount,colour='#ffdd94'){
    if(amount<.01)return
    g.save()
    g.globalCompositeOperation='lighter'
    g.globalAlpha*=sat(amount)
    const l=g.createRadialGradient(x,y,0,x,y,r)
    l.addColorStop(0,colour)
    l.addColorStop(.22,colour+'65')
    l.addColorStop(1,colour+'00')
    g.fillStyle=l
    g.fillRect(x-r,y-r,2*r,2*r)
    g.restore()
  }

  function take({age,alert=0,beat=0,hand=0,known=false}){
    // The known signal is answered on the in-breath. First visit she
    // doesn't even open her mouth until after her eye finds the sound.
    const u=Number.isFinite(age)?age:null
    const blink=(start,end)=>Math.min(ramp(u,start,start+.046),ramp(u,end,end-.083))
    const closed=u===null?ramp(beat,.5,.95):Math.max(
      known?blink(-.58,-.395):blink(.012,.205),
      known ? .47*blink(.632,.815) : blink(.667,.836),
      known?blink(2.145,2.656):blink(2.29,2.708)
    )
    const recognize=known||hand>.72
    const coast=u!==null?u>2.29:alert<.24
    const gaze=coast||alert<.26?'low':recognize?'remember':'wide'
    const open=known?0:u!==null?Math.min(ramp(u,.135,.31),ramp(u,1.076,.861)):ramp(alert,.43,.88)*ramp(hand,.81,.62)
    return {closed,gaze,open}
  }

  function eye(g,{closed,gaze,open,lights},beat){
    // One exposure for the mouth and an independent one for the eye.
    if(open<.74)g.drawImage(...ink[open<.24?'lowJaw':'breathJaw'])
    if(closed>.82)return
    let key=gaze
    if(closed>.41)key='breath'
    else if(closed>.24 && gaze==='wide')key='low'
    clip(g,aperture,key)
    clip(g,farLashes,key)
    const down=key==='low',x=key==='wide'?467:down?462:473
    const y=key==='wide'?172:down?205:188
    if(key!=='breath'){
      gleam(g,x,y,11,.12+beat)
      for(let i=0;i<lights;i++)gleam(g,x-9+i*21,y+10,10,.87,'#ffda8a')
    }
  }

  function lamp(g,t,beat){
    const pulse=.48+.21*sin(t*4.1)
    for(const [i,[x,y]] of [[0,[179,774]],[1,[66,790]],[2,[318,729]],[3,[277,762]],[4,[1359,779]],[5,[1452,779]]]){
      gleam(g,x,y,37,pulse*(.51+.43*sin(3.4*t+i))+beat*.47,'#ff8b45')
    }
    for(let i=0;i<7;i++){
      const k=(t+i*.673)%1
      gleam(g,175+17*sin(i+t*3.4),805+k*43,17,.37*sin(k*Math.PI),'#ff9251')
      gleam(g,1427+13*sin(i+t*2.2),799+k*78,24,.29*sin(k*Math.PI),'#ff9251')
    }
  }

  function brass(g,t,beat,hand) {
    const caught=ramp(hand,.75,.91)
    const swing=(sin(t*3.45)+.25*sin(t*6.18)+beat*1.32)*(1-caught)
    // Disc pivots about its central stud. The skin under the rim
    // remains covered. A petal catches the moving horizon.
    g.save()
    g.translate(1005,501)
    g.rotate(.086*swing)
    g.beginPath()
    g.arc(0,0,124,0,Math.PI*2)
    g.clip()
    g.translate(-1005,-501)
    g.drawImage(...ink.bare)
    g.restore()
    gleam(g,939+23*swing,433-11*swing,59,.35+.25*cos(3*t)+.4*beat)
    gleam(g,997+9*swing,481-4*swing,33,.26+.17*cos(5*t)+.55*beat)
    gleam(g,1069,398,32,.20+.19*cos(4*t))
  }

  function reach(t,pressure,beat){
    // The tip descends along the very same arc if pressure is released.
    // Once the nail finds the rim the knuckle can still turn 7 degrees.
    // Lengths are in a virtual side camera at 1:1 on the contact plane.
    const q=sat((.902-pressure)/.902),load=ramp(pressure,.87,1)
    const z=q*(285-107*q),f=3100/(3100-z),s=1.165*f
    const x=995+f*(54*q+87*sin(Math.PI*q)*q)+(1-load)*8
    const y=606+f*(337*q*q+169*q)+(1-load)*8
    // Solve backwards. The initial arc is wrist-led. As the wrist
    // turns under, the fingertip slides 11 units along the bevel.
    const a=.11+.37*q-.122*load
    const kx=x+s*(153*cos(a)-91*sin(a)),ky=y+s*(153*sin(a)+91*cos(a))
    const flex=-.16*sin(Math.PI*q)-.064*(1-load)+load*(.016*sin(7*t)+.033*beat)
    return {kx,ky,a,wrist:a+flex,s,z,x,y}
  }
  function hands(g,t,p,beat){
    if(p<.015)return
    const {kx,ky,a,wrist,s,z,x,y}=reach(t,p,beat)
    function lay(shape,angle,penumbra){
      g.save()
      g.translate(kx,ky)
      g.rotate(angle)
      g.scale(s,s)
      g.translate(-1148,-697)
      if(penumbra)g.fill(shape)
      else clip(g,shape,'hand')
      g.restore()
    }
    // Shadows separate from the hand while it is in front of her.
    // The thin contact shadow reaches the stamped metal before the nail.
    g.save()
    g.clip(head)
    g.translate(3+.28*z,6+.14*z)
    g.globalAlpha*=.32*(1-sat(z/165))
    g.fillStyle='#290824'
    lay(finger,a,true)
    lay(palm,wrist,true)
    g.restore()
    lay(finger,a,false)
    lay(palm,wrist,false)
    gleam(g,x+13,y+5,22,.23+.12*cos(12*t))
  }
  function render(g,w,h,opts){
    const {t=0,beat=0,hand=0,alert=0}=opts
    const state=opts.watch||take(opts)
    g.save()
    g.beginPath()
    g.rect(0,0,w,h)
    g.clip()
    // Tiny camera reframe about the earlobe as attention shifts. One
    // rigid pose for everything in shot. Never move a jaw or nose to
    // make two expressions line up.
    const scale=Math.max(w/1536,h/1024)*1.055
    g.translate(w/2,h/2)
    g.scale(scale,scale)
    g.translate(-768,-512)
    g.translate(1005+6*sin(1.7*t)-6*alert,501+6*sin(2.15*t)-8*alert+4*beat)
    g.rotate(.003*sin(2.79*t)+.016*alert-.007*beat-.017*hand)
    g.translate(-1005,-501)
    g.drawImage(...ink.bare)
    lamp(g,t,beat)
    eye(g,state,beat)
    brass(g,t,beat,hand)
    hands(g,t,hand,beat)
    g.restore()
  }
  // A common fade belongs on the finished shot. Otherwise the closed
  // lashes would show through the open eye during the dissolve.
  let composite
  function draw(g,w,h,opts={}){
    if(!(w>0&&h>0&&g.globalAlpha>0))return
    if(g.globalAlpha===1&&g.globalCompositeOperation==='source-over'){
      render(g,w,h,opts)
      return
    }
    if(!composite){
      composite=document.createElement('canvas')
      composite.width=1152
      composite.height=768
    }
    const layer=composite.getContext('2d')
    render(layer,1152,768,opts)
    const scale=Math.max(w/1152,h/768)
    g.save()
    g.beginPath()
    g.rect(0,0,w,h)
    g.clip()
    g.drawImage(composite,(w-1152*scale)/2,(h-768*scale)/2,1152*scale,768*scale)
    g.restore()
  }
  return {load,draw,take,reach}
}
)({"bare": [0, 0, "vivo_bare"], "wide": [300, 0, "vivo_wide"], "low": [250, 0, "vivo_low"], "breath": [250, 0, "vivo_breath"], "remember": [270, 0, "vivo_remember"], "hand": [940, 570, "vivo_hand"]}))
