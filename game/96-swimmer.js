// The Cormorant. One clock per swimmer, advanced only by simulation.
// Paint and fitting share the same projected stroke in Celia's swim sheet.
const pierPool = (() => {

  let paper,swimmer,wetInk,launch;
  function ease(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
  const turn=Math.PI*2;

  // Angles are measured from the long axis of the swimmer, clockwise in
  // the water. A catch draws the elbow outward before the hand comes
  // in under the ribs. The feet come under her after the pull, and press
  // straight back as the hands spear forward. The last columns are fore-
  // shortening (arms moving out of the screen) and the far elbow's lead.
  // t, upper arm, forearm, wrist, thigh, shin, torso, arm reach, fore reach, lag
  const glide=[
    [0,   -.025,-.04,-.03, .05,-.045,.11, 1,1,0],
    [.14, .015,-.05,-.11,-.115, .25, .095,1,1,0],
    [.25, .14, .045, .29,-.12, .18,.07, .92,.98,.07],
    [.34, .63, .79,1.03,-.02, .01,.04, .65,.83,.32],
    [.42,1.36, .54, .89,-.19, .24,.01, .65,.88,.51],
    [.5, 2.43, .29, .48,-.33, .48,-.047, .76,.95,.38],
    [.59,2.97, .71, .1,-.49, .79,-.075, .79,.90,.24],
    [.65,3.09, .98, .27,-.58, .89,-.08, .85,.9,.09],
    [.73,2.62, .37,-.13,-.54, .79,-.02, .81,.95,.36],
    [.81,1.53,-.05, .13,-.29, .42,.025,.71,.97,.39],
    [.91, .28,-.11,-.14,-.02, .045,.09,.94,1,.1],
    [1,  -.025,-.04,-.03, .05,-.045,.11,1,1,0]
  ]
  const surge=[
    [0, ...glide[0].slice(1)],
    [.080, .59,.65,.99, .04,0,.04,.70,.83,.23],
    [.146,1.65,1.68,1.76,-.07,.06,-.008,.77,.88,.32],
    [.225,2.74,2.72,2.69,-.10,.17,-.02,.87,.97,.24],
    [.29, 3.10,3.08,3.01,-.015,.02,.03,.91,1,.05],
    [.35, 3.11,2.13,1.96,-.06,.1,.01,.91,.9,.09],
    [.423,3.03,.91,.26,-.37,.49,-.026,.85,.91,.14],
    [.49, ...glide[7].slice(1)]
  ]
  // Interpolate angles and projected lengths across the four nearest
  // landmarks. Only the cruise joins its last key back to the first.
  function pose(keys,t){
    const n=keys.length-1;
    let i=0
    while(i<n-1&&t>keys[i+1][0])i++
    const a=keys[i],b=keys[i+1],before=keys[i===0?(keys===glide?n-1:0):i-1],after=keys[i===n-1?(keys===glide?1:n):i+2]
    const f=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))),r=1-f
    const g=[]
    for(let j=1;j<a.length;j++)g.push(a[j]+(b[j]-a[j])*f*f*(1+2*r)+.5*f*r*(r*(b[j]-before[j])-f*(after[j]-a[j])))
    return g
  }
  let artist
  function prepareStroke(sheet){
    const image=(w,h)=>{
      const c=document.createElement('canvas')
      c.width=w;c.height=h
      return c.getContext('2d')
    }
    const pool=image(408,256),arch=image(408,448)
    let ink=pool
    function cut(x,y,w,h,path,shade=0){
      const b=image(w,h)
      b.translate(-x,-y);b.clip(new Path2D(path))
      b.drawImage(sheet,x,y,w,h,x,y,w,h)
      if(shade){
        b.globalCompositeOperation='source-atop'
        b.fillStyle='rgba(45,10,42,'+shade+')'
        b.fillRect(x,y,w,h)
      }
      return (ax,ay,tx,ty,r=0,sx=1,sy=1)=>{
        ink.save();ink.translate(tx,ty);ink.rotate(r);ink.scale(sx,sy)
        ink.drawImage(b.canvas,x-ax,y-ay);ink.restore()
      }
    }
    // The intact neck, curls, pearl and shoulder root come from the
    // third painted view. Pick the turning hand by the wrist angle so
    // its value and shape stay readable as it passes over the torso.
    const core=cut(454,362,312,199,'M455 495L531 475 575 482 614 450 597 365 765 364 765 468 708 468 679 479 668 497 659 514 648 554 492 554Z')
    const ribbon=cut(230,202,316,163,'M230 202H545L542 315 537 351 524 357 489 359 493 347 504 321Q500 282 425 294L410 290 336 314 230 249Z')
    const sternPaint=[292,103,223,81,'M304 122Q323 118 351 119L397 117 439 125 483 118 505 123Q522 150 485 168L472 173 435 184 315 170Q281 146 304 122Z']
    const stern=cut(...sternPaint)
    const calfPaint=[79,91,261,82,'M79 91H225L278 99 321 118Q338 139 312 157L289 153 79 172Z']
    const calf=cut(...calfPaint)
    const longPaint=[607,90,203,61,'M609 118Q634 85 689 98L709 104Q756 104 783 96Q799 98 795 120L789 130 733 138 683 131 656 133Q631 134 615 132Z']
    const long=cut(...longPaint)
    const short=cut(519,835,160,60,'M532 870Q532 849 568 846L639 837Q679 843 675 876Q659 887 640 887L570 883Q542 884 532 870Z')
    const gauntlet=cut(769,85,129,61,'M776 111Q781 96 796 96L896 88 893 131 821 139 788 130Q776 128 776 111Z')
    const palm=cut(882,85,97,53,'M882 91H978V138H891Z')
    const open=cut(757,548,70,73,'M761 565L782 554 824 594 826 620 773 620Z')
    const closed=cut(638,711,89,41,'M640 735L661 719 687 716 723 717 723 752 638 752Z')
    const releaseHand=cut(405,1106,82,56,'M481 1112L483 1128Q469 1132 454 1150L444 1158Q434 1158 450 1141L422 1152Q398 1154 419 1143Q395 1143 419 1135Q401 1134 431 1124L449 1117Z')
    const relaxed=cut(402,1254,99,48,'M490 1264L494 1287 458 1295 427 1297Q402 1294 431 1288Q386 1288 420 1278Q400 1274 443 1265Z')
    const fingers=cut(794,1464,81,53,'M795 1474L813 1466 871 1488 867 1514 838 1514 828 1500 799 1493Z')
    const farArm=cut(768,491,86,67,'M768 502Q770 493 781 495L841 514Q848 544 835 543L813 537 778 527Q767 525 768 502Z',.18)
    const fingertip=cut(831,530,78,63,'M833 537L851 536 906 565 905 590 848 589 833 549Z',.22)
    const calf2=cut(...calfPaint,.38)
    const stern2=cut(...sternPaint,.36)
    const farUpper=cut(...longPaint,.22)
    // Paint at double game size before the underwater lighting pass.
    const shade=ink.createLinearGradient(0,0,0,256)
    shade.addColorStop(0,'#70f5f01f');shade.addColorStop(.49,'#05699a1c');shade.addColorStop(1,'#00287649')
    const k=146/680,{sin,cos,PI}=Math
    function join(x,y,r,far){
      const tone=ink.createRadialGradient(x+3,y-5,0,x,y,r)
      tone.addColorStop(0,far?'#ad5a39':'#efa06a')
      tone.addColorStop(.67,far?'#994937':'#d67541')
      tone.addColorStop(1,far?'#6b2f31':'#983833')
      ink.beginPath();ink.arc(x,y,r,0,2*PI)
      ink.lineWidth=2;ink.strokeStyle=far?'#351125':'#551321';ink.stroke()
      ink.fillStyle=tone;ink.fill()
    }
    // On the tuck the thigh comes toward the viewer, in front of the sash.
    // Register the hip and shoulder against the dry third flight painting.
    function leg(a,b,far,fold){
      const tx=463+50*fold,ty=140-(far?3:0)-7*fold
      const scale=far?.95-.25*ease((b-.17)/.73):1-.16*ease((b-.22)/.68)
      const t=160*scale,cx=tx-t*cos(a),cy=ty-t*sin(a)
      join(cx,cy,20,far)
      ;(far?calf2:calf)(308,139,cx,cy,b-.05,scale+.16*fold,.98+.13*fold)
      ;(far?stern2:stern)(464,141,tx,ty,a-.025,scale+.02*fold,1+.39*fold)
    }
    function arm(u,f,w,reach,fore,far,held=false){
      const x=656,y=470
      const ex=x+135*reach*cos(u),ey=y+135*reach*sin(u)
      const wx=ex+99*fore*cos(f),wy=ey+99*fore*sin(f)
      const fitted=soundingCuff.active()
      join(ex,ey,far?14:16,far)
      if(far){
        farUpper(650,114,x,y,u+.02,reach,.90)
        farArm(773,510,ex,ey,f-.32,1.38*fore,.94)
        fingertip(843,541,wx-5*cos(f),wy-5*sin(f),w-.74)
        if(fitted)soundingCuff.grip(ink,ex,ey,wx,wy,.5/k,true)
        return
      }
      if(u<1.65)long(650,114,x,y,u+.02,reach,1)
      else short(651,867,x,y,u-3.16,reach*1.17,1)
      // A held hand belongs to the weapon.
      if(!held){
        if(w>2.82)relaxed(491,1275,wx,wy,w-3.10)
        else if(w>2.3)releaseHand(482,1120,wx,wy,w-2.76)
        else if(w>.58)open(769,560,wx,wy,w-1.0)
        else if(u>2.08)closed(643,737,wx,wy,w+.17)
        else if(w>.16||u>.81)fingers(796,1481,wx,wy,w-.39)
        else palm(888,112,wx,wy,w)
      }
      gauntlet(788,113,ex,ey,f+.018,fore,1)
      if(fitted)soundingCuff.grip(ink,ex,ey,wx,wy,.5/k,false)
    }
    return function poseAt(v,t,clear=0,bank=0,lift=false,grip=null,held=false){
      const [a,b,w,q,h,p,r,f,lag]=v
      ink=lift?arch:pool
      ink.resetTransform();ink.clearRect(0,0,408,ink.canvas.height)
      if(lift)ink.translate(0,96)
      ink.translate(166,104);ink.scale(2*k,2*k);ink.translate(-429,-131)
      const pitch=fn=>{
        ink.save();ink.translate(476,139);ink.rotate(p);ink.translate(-469-17*clear,-517)
        fn();ink.restore()
      }
      const coat=layer=>{
        if(!wornMantle())return
        ink.save();ink.translate(476,139);ink.rotate(p+PI/2);ink.translate(0,17*clear);ink.scale(1.46,1.46)
        if(layer==='back'&&clear){
          ink.translate(-22,-107);ink.rotate(.58*clear);ink.scale(1+.30*clear,1-.15*clear);ink.translate(22,107)
        }
        mantle[layer](ink,{clock:t/6,swim:true,reach:.7,wet:1,angle:.83*bank})
        ink.restore()
      }
      coat('back')
      pitch(()=>arm(a-lag,b-lag*.78,w-lag*.63,r+.14*lag,f,true))
      leg(q+.04*cos(t),h+.105*sin(t-.84)+.06,true,clear)
      pitch(()=>core(0,0,0,0))
      if(!lift)leg(q,h,false,clear)
      ribbon(469,316,471+32*clear,145,.073*sin(t-1.3)+.028*h+1.42*clear,1-.17*clear,1-.09*clear)
      if(lift)leg(q,h,false,clear)
      pitch(()=>grip?arm(...grip,false,held):arm(a,b,w,r,f,false))
      coat('front')
      ink.resetTransform();ink.globalCompositeOperation='source-atop';ink.globalAlpha=1-clear
      if(lift)ink.translate(0,96)
      ink.fillStyle=shade;ink.fillRect(0,-96,408,448);ink.globalAlpha=1
      ink.globalCompositeOperation='source-over'
      return ink.canvas
    }
  }

  // Release bubbles at the same lip as the moving painting.
  function lip(p){
    const k=146/680
    return {x:k*(47+282*Math.cos(p)+77*Math.sin(p)),y:k*(8+282*Math.sin(p)-77*Math.cos(p))}
  }
  // Whole exposures for a free stroke. Grip poses still solve the hand
  // against the object in the water. Both share the swimmer's pitch,
  // leading side, light and breath. Distance is relative to the current.
  let plateInk
  function freeStroke(frame){
    const strip=art.kitSwim
    if(!strip?.naturalWidth||which!=='celia')return
    if(!plateInk){
      const c=document.createElement('canvas')
      c.width=408;c.height=256;plateInk=c.getContext('2d')
    }
    const i=Math.round(frame)%36
    plateInk.globalCompositeOperation='copy'
    plateInk.drawImage(strip,i%6*416,Math.floor(i/6)*256,408,256,0,0,408,256)
    plateInk.globalCompositeOperation='source-over'
    if(soundingCuff.active())soundingCuff.draw(plateInk,'swim',i,swimmer?.side||1,swimmer?.a||0)
    return plateInk.canvas
  }
  function whole(s,p){
    return !s.hand&&!s.grip&&!p.living&&!p.toll&&!p.hurt&&!p.attack&&
      !p.fire&&!p.charging&&s===swimmer&&art.kitSwim?.naturalWidth
  }
  function cycle(s,dt,w,bank,fast){
    // Drive, catch, recovery. Don't let a slow drift through the
    // scull threshold restart a kick, or spin the reel backwards.
    // Keep the scull on its own phase. Mixing circular frame numbers
    // at 35 -> 0 would send the arms backwards at half stick.
    const travel=w>(s.pulling?.12:.24)||fast||s.kick>.01
    if(travel&&!s.pulling)s.cycle=.14+.86*(s.frame??20)/36
    s.pulling=travel
    s.cycle=((s.cycle??.48)+dt*(.51+.71*w))%1
    const t=s.cycle
    let target=t<.14?0:36*(t-.14)/.86
    if(fast){target=0;s.cycle=0}
    else if(s.kick>.01){
      target=(.48-s.kick)*40
      s.cycle=.14+.86*target/36
    }else if(!travel)target=13+5*Math.sin(s.age*turn*.51)
    const fold=Math.max(ease(bank*1.5),1-ease(s.age/.14))
    target+=fold*(20-target)
    if(s.frame==null)s.frame=target
    const d=(target-s.frame+54)%36-18
    const limit=dt*(fast||bank>.3?150:80)
    s.frame=(s.frame+clamp(d,-limit,limit)+36)%36
  }
  function prepare(sheet){
    if(paper===sheet)return
    artist=prepareStroke(sheet)
    const table=document.createElement('canvas')
    table.width=408;table.height=256;wetInk=table.getContext('2d')
    paper=sheet
  }
  // The fitting has its own clock and does not enter, advance or interrupt
  // the live stroke. Both painters reuse a scratch canvas. Draw it at once.
  function glass(clock){
    if(!artist)return null
    const phase=clock*.84
    return artist(pose(glide,phase-Math.floor(phase)),phase*turn)
  }
  // Follow the six light shafts in dockFloor() in room space. Passing
  // through one can light the cuff before it finds the face. The current
  // inside a pressure column throws a second glint up from underneath.
  function wetLight(tile,p,s,a){
    if(!onDock())return tile
    const x=p.x,y=p.y-p.h*.5+s.bob;
    const l=leftEdge(),w=frameWidth(),z=l-l/(3840-w)*(2160-w);
    const fall=Math.min(1,Math.max(0,(y-1230)/890));
    const pipe=Math.abs(x-jetMouth(x));
    const b=wetInk,sn=Math.sin(a),cs=Math.cos(a);
    b.save();
    b.globalCompositeOperation='copy';b.drawImage(tile,0,0);
    b.globalCompositeOperation='source-atop';
    b.setTransform(2*cs*s.side,-2*sn*s.side,2*sn,2*cs,166,104);
    for(let k=0;k<6;k++){
      const px=z+195+373*k+45*Math.cos(.65*T+k)+16-245*fall-x;
      if(Math.abs(px)>214)continue;
      const beam=b.createLinearGradient(px-67,-18,px+67,18);
      beam.addColorStop(0,'#43cdf900');beam.addColorStop(.06,'#47e5ed2c');
      beam.addColorStop(.28,'#8dffff2f');beam.addColorStop(.31,'#bbfff851');
      beam.addColorStop(.36,'#7fffea2c');beam.addColorStop(.88,'#65d7f91f');
      beam.addColorStop(1,'#5ceeff00');
      b.globalAlpha=.9-.48*fall;b.fillStyle=beam;b.fillRect(-130,-130,260,260);
    }
    if(pipe<184&&y<1940){
      const wave=(y+T*198)%119-59;
      const surge=b.createLinearGradient(0,wave-42,10,wave+16);
      surge.addColorStop(0,'#22e6fe00');surge.addColorStop(.64,'#72f2f53d');
      surge.addColorStop(.7,'#c0ffff62');surge.addColorStop(1,'#7dffeb00');
      b.globalAlpha=ease((184-pipe)/125)*ease((1940-y)/116);
      b.fillStyle=surge;b.fillRect(-130,-130,260,260);
    }
    b.restore();
    return b.canvas
  }

  // Rest is a small scull over the same arc. When a pressure jet interrupts
  // the stroke, stay extended until the water releases her. Then sweep all
  // the way to the hip and collect the hands again. Filter bone angles at
  // the simulation rate, never the rendered pixels or the player's velocity.
  function action(s,dt,fast,bank,weight){
    const pull=pose(glide,s.phase)
    const scull=pose(glide,.53-.116*Math.cos(turn*s.phase))
    const compact=glide[6].slice(1)
    const returning=s.kick>0&&s.kick<.46
    let next=pull
    if(fast||s.glide>.7)next=glide[0].slice(1)
    else if(returning){
      next=pose(surge,.46-s.kick)
      s.phase=.69
    }else{
      const reach=ease((weight-.01)/.23)
      next=pull.map((v,j)=>scull[j]+reach*(v-scull[j]))
    }
    const fold=1-ease((s.age-.037)/.084)
    // On reversal fold both arms under the shoulder before changing
    // sides. Keep the swimming angle and controls on the VIII clock.
    const banked=[1.85,.2,.1,-.51,.67,.06,.76,.97,.03]
    const roll=ease(bank*2.5)
    if(roll>0)next=next.map((v,j)=>v+(banked[j]-v)*roll)
    if(fold>0)next=next.map((v,j)=>v+(compact[j]-v)*fold)
    if(!s.limbs)s.limbs=next
    else{
      const settle=1-Math.exp(-(fast?31:52)*dt)
      const limit=dt*25
      for(let j=0;j<next.length;j++)
        s.limbs[j]+=Math.max(-limit,Math.min(limit,(next[j]-s.limbs[j])*settle))
    }
    // Continuous phase for cloth and feet even when a sweep is interrupted.
    s.lag=(s.lag??0)+dt*turn*(.54+.86*weight)
    // A reference index for checking coverage against the eight poses.
    const [a,b]=s.limbs
    s.id=b>2.8?6:b>1.37?5:a>2.94?4:a>2.18?3:a>.97?7:a>.33?2:a>.05?1:0
  }

  // The rising water takes her out of breaststroke. Let a flex travel
  // from the rib cage through the knees to the pointed toes. A weak
  // column keeps the elbows open, a strong one narrows the whole line.
  function pressure(s,p,dt,bank){
    const x=Math.abs(p.x-jetMouth(p.x))
    const core=ease((178-x)/99)*ease((2010-p.y)/155)
    const drive=ease((-p.vy-420)/770)*core
    s.drive+=(drive-s.drive)*(1-Math.exp(-dt*(drive>s.drive?14:27)))
    s.pulse+=dt*turn*(1.78+s.drive*1.29)
    const k=s.drive*(1-bank)
    if(k<.001)return
    const wave=s.pulse
    const hip=Math.sin(wave),knee=Math.sin(wave-1.16),foot=Math.sin(wave-2.63)
    const stretch=ease((p.y-surfaceAt(p.x)-24)/288)
    const beat=k*stretch
    const reach=[.16*(1-k),-.17*(1-k),-.07,0,0,.08,.88+.12*k,.94+.06*k,.035]
    const v=s.limbs
    for(let i=0;i<v.length;i++)v[i]+=(reach[i]-v[i])*k*.52
    v[5]+=.057*hip*beat
    v[3]+=(.124*knee-.04)*beat
    v[4]+=(.165*foot+.083)*beat
    s.a+=(-1.546-s.a)*k*.72+.039*hip*beat
  }
  // A kick and a shot run on different clocks. Keep the uninterrupted
  // stroke as the return pose, including a reversal or an active pump.
  // The weapon lives in a 147px, facing-right frame centred on the same
  // point as barrel() and swimPoint(). Bob belongs to Celia, not the gun.
  const direction=(a,f=1)=>Math.atan2(Math.sin(a),f*Math.cos(a))
  function weapon(p,s,dt){
    if(p.hurt||p.toll||p.dash)return null
    const {sin,cos,atan2}=Math
    if(p.attack){
      if(!p.attackTime)return null
      const q=clamp(1-p.attack/p.attackTime,0,1)
      const t=clamp((q-.084)/.846,0,1)
      const reach=ease(t*3.25)*(1-ease((t-.54)/.46))
      const thrust=p.combo===3,sign=p.combo===2?-1:1
      // Same sweep and centre as the enamel wake in blade(). Shorten
      // the wrist arc, so the edge turns over before the elbow follows.
      const arc=sign*(-1.15+2.26*(1-(1-t)**2))
      const x=thrust?53+(p.finish?31:26)*reach:47+22*cos(arc)+10*Math.max(0,-sin(arc))
      const y=thrust?12-8*reach:10+15*sin(arc)
      const radius=(sign<0?151:144)*147/222
      const line=thrust?-.08*(1-reach):atan2(5+radius*sin(arc)-y,32+radius*cos(arc)-x)
      const a=p.angle
      return {blade:true,side:p.face,angle:a+line,tilt:a-.22+.08*reach,
        x:x*cos(a)-y*sin(a),y:x*sin(a)+y*cos(a),kick:reach,charge:0}
    }
    let aim=poseAim(p)
    if(!aim&&!p.charging&&!p.fire)return null
    // The second stick can swing round behind the kick. Lead the
    // turn with her eyes. A press always catches the actual shot line.
    if(aim&&!p.fire&&!p.charging&&dt){
      const prev=bearing(s),start=direction(prev.hand?.angle??prev.a,prev.side)
      const delta=direction(atan2(aim[1],aim[0])-start)
      const rate=dt*22
      if(Math.abs(delta)>rate){
        const next=start+Math.sign(delta)*rate
        aim=[cos(next),sin(next)]
      }
    }
    const side=aim?(Math.abs(aim[0])>.062?Math.sign(aim[0]):sight.hand||s.side):p.face
    const angle=aim?atan2(aim[1],aim[0]*side):p.angle
    const [x,y]=aim?barrel(p,aim):swimPoint(p,.74,.04)
    const recoil=clamp((.244-p.fire-(p.aimRest?0:.05))/.176,0,1)
    const kick=p.fire?sin(Math.PI*recoil)*(1-recoil)**2*(p.releasing?2.35:1.37):0
    const charge=p.charging?p.hold:p.releasing&&p.fire?ease(p.fire/.21):0
    const lean=(hipStance(p)?.31:.16)*ease(Math.abs(cos(angle))/.42)
    // Roll the grip around the firing port. The flash stays on the
    // painted lion's mouth even at the peak of the charged recoil.
    const r=angle-.104*kick
    return {side,angle:r,kick,charge,tilt:angle-lean+.055*charge-.054*kick,
      x:(x-p.x)*side*147/p.h-46*cos(r)-8*sin(r),
      y:(y-p.y)*147/p.h+73.5-46*sin(r)+8*cos(r)}
  }
  function rig(s,p,hand){
    // Invert the hip, then the shoulder transform in prepareStroke().
    // Solve the flexed elbow on the underside, foreshortening in depth.
    const {sin,cos,atan2}=Math
    const a=hand.tilt,side=hand.side
    const x=hand.x,y=hand.y-s.bob*147/p.h
    const limbs=s.limbs.slice()
    const fold=ease((1-side*s.heading)*.5)
    const drift=Math.sin(s.lag-.8)
    limbs[3]-=.18*fold+.08*hand.kick
    limbs[4]+=.21*fold+.17*hand.kick
    limbs[5]=limbs[5]*.47-.045*hand.kick+.036*hand.charge
    const pitch=limbs[5],k=680/146
    function reach(x,y,fore){
      const dx=(x*cos(a)+y*sin(a))*k-47,dy=(y*cos(a)-x*sin(a))*k-8
      const u=dx*cos(pitch)+dy*sin(pitch)-187,v=dy*cos(pitch)-dx*sin(pitch)+47
      const d=Math.max(1,Math.hypot(u,v)),upper=111+18*ease((d-154)/79)
      const shoulder=atan2(v,u)+Math.acos(clamp((d*d+upper*upper-fore*fore)/(2*upper*d),-1,1))
      const elbow=atan2(v-upper*sin(shoulder),u-upper*cos(shoulder))
      return [shoulder,elbow,0,upper/135,1]
    }
    // While the near hand is occupied, the far palm treads outward
    // under the ribs. On winding up it comes in to steady the gun.
    const scull=.47+.53*cos(s.lag)
    limbs[0]=2.86-.88*scull
    limbs[1]=.15+.62*scull
    limbs[2]=.06+.51*scull
    limbs[6]=.78+.11*drift;limbs[7]=.93;limbs[8]=0
    if(hand.charge){
      const r=hand.angle,t=ease(hand.charge*2.15)
      const support=reach(x+9*cos(r)-3*sin(r),y+9*sin(r)+3*cos(r),99)
      support[2]=r-a-pitch-.15
      for(const [j,i] of [0,1,2,6,7].entries())limbs[i]+=(support[j]-limbs[i])*t
    }
    const grip=reach(x,y,118)
    hand.wrist=a+pitch+grip[1]
    return {side,a,limbs,grip,hand,bob:s.bob,bank:s.bank,lag:s.lag}
  }
  function armedStroke(s,p,dt){
    const hand=weapon(p,s,dt)
    if(hand){
      s.armed=rig(s,p,hand)
      s.release=0;s.returnArc=null
      return
    }
    const last=s.armed
    if(!last)return
    s.release+=dt*(p.dash?9:5.75)
    if(s.release>=1){s.armed=null;return}
    // Carry the raised elbow back into the live stroke. Use the shorter
    // arc in world space, even if the left stick now points backwards.
    const t=ease(s.release)
    const start=direction(last.a,last.side),end=direction(s.a,s.side)
    const delta=direction(end-start)
    // Once a recovery has begun, crossing the opposite heading cannot
    // change which way round the turn goes.
    s.returnArc=s.returnArc===null?delta:s.returnArc+direction(delta-s.returnArc)
    const angle=start+t*s.returnArc
    const side=Math.cos(angle)<0?-1:1
    const limbs=s.limbs.map((v,i)=>last.limbs[i]+(v-last.limbs[i])*t)
    const grip=[0,1,2,6,7].map((i,j)=>last.grip[j]+(s.limbs[i]-last.grip[j])*t)
    s.recovery={side,a:direction(angle,side),limbs,grip,bob:s.bob,bank:s.bank,lag:s.lag}
  }
  function bearing(s){return s.armed?(s.release?s.recovery:s.armed):s}
  function bellOrBlow(s,p){
    if(!p.hurt&&!p.toll)return
    // Guard the ribs, knees coming up last. For Bell, open the palms
    // into the pressure wave when updatePulse releases it at .255 s.
    const age=p.hurt?.21-p.hurt:.63-p.toll
    const open=p.hurt?0:ease((age-.194)/.119)
    const weight=p.hurt?ease(age/.046)*ease(p.hurt/.16):ease(age/.16)*ease(p.toll/.18)
    const guard=[2.46,.39,-.21,-.65,.91,.09,.69,.87,.06]
    const out=[1.09,.60,.84,-.085,.21,-.09,.97,1,.68]
    for(let i=0;i<s.limbs.length;i++){
      const target=guard[i]+open*(out[i]-guard[i])
      s.limbs[i]+=(target-s.limbs[i])*weight
    }
    s.a+=((p.hurt?s.a-.27:-1.28)-s.a)*weight
  }

  // Keep the fittings off the reusable swim and mirror canvases. Gun,
  // knuckles and edge use the very same enamel art as the dry equipment.
  function fitting(g,w){
    function put(id,scale,angle){
      const {c,k,u,v}=pearlLayer(id,false)
      g.save();g.rotate(angle);g.scale(scale/k,scale/k)
      g.drawImage(c,-u,-v);g.restore()
    }
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'
    g.translate(w.x,w.y)
    g.save();g.rotate(w.angle)
    if(w.blade)put(worn('saltEdge')?'blade1':'blade0',bladeLength()*147/(282*612),0)
    else{
      g.translate(0,-2.68)
      put('gun',46/558,0)
      if(worn('spring')){
        g.strokeStyle='#ffe79d';g.lineWidth=1.08
        for(let j=0;j<4;j++){
          const x=13+j*2.3
          g.beginPath();g.moveTo(x,-11);g.lineTo(x-2.2,-4);g.stroke()
        }
      }
      if(worn('round')){
        g.fillStyle='#ffdc61';g.beginPath();g.arc(18,0,1.8,0,turn);g.fill()
      }
    }
    g.restore()
    put('fist',.039,w.wrist-.93)
  }

  function step(p,dt){
    if(!p.wet){
      // Carry the live limbs across the surface before clearing the pool.
      if(swimmer&&dt&&swimmer.room===place&&onDock()&&p.tuck===.41&&p.vy< -430){
        // The roll keeps the take-off facing even if the stick reverses
        // on the final stroke. Match the side chosen by footwork().
        launch={side:p.face,a:swimmer.a,bank:swimmer.bank,limbs:swimmer.limbs.slice(),lag:swimmer.lag,
          bob:swimmer.bob,at:T}
      }else if(!dt||!p.tuck||!onDock()||p.ground||p.vy>=0)launch=null
      swimmer=null
      return
    }
    launch=null
    if(swimmer&&swimmer.room!==place)swimmer=null
    // Measure effort against the same moving water as swimDrive. Drifting
    // in the brass outlet's return current costs no automatic sprint.
    const [waterX,waterY]=current(p.x,p.y-p.h*.5);
    const drift=place==='shaft'?.96:.6
    // Through the story current she can check her pace, but never
    // swim backwards through the book. Let her fins tread against it.
    const dx=inSwim()?storyFlow(p):p.vx-waterX*drift,dy=p.vy-waterY*drift;
    const speed=Math.hypot(dx,dy);
    const facing=p.face||1;
    const s=swimmer??={age:0,drive:0,pulse:0,room:place,pitch:-1.15,heading:facing,route:-1,glide:0,
      kick:0,v:0,phase:p.finPhase||0,previous:0,breath:0,pearls:[]};
    const follow=rate=>1-Math.exp(-rate*dt);
    const fast=p.dash>0||p.stroke>.12||speed>524;
    s.age+=dt;s.v+=(speed-s.v)*follow(13);
    s.glide+=((fast?1:0)-s.glide)*follow(fast?26:10);
    s.kick=fast?.48:Math.max(0,s.kick-dt);
    const cruiseWeight=ease((s.v-32)/230);
    s.phase=(s.phase+dt*(.54+.86*cruiseWeight))%1;
    // A crossing of headings rolls the body through vertical. The nose
    // stays on the same side of the screen as it exchanges drawing sides.
    const ceiling=(p.y-p.h*.5)-surfaceAt(p.x);
    const floor=(rooms[place].floor??Infinity)-(p.y-p.h*.5);
    // Choose the turn before swapping sides. If one shoulder faces the
    // stone, roll toward the handhold even on a descending cross-stroke.
    const quay=onDock()&&p.y<1490&&banks('arsenal').find(([x,y,d])=>y===1160&&
      (x-p.x)*d>=0&&(x-p.x)*d<125)
    if(facing*s.heading>=.999)s.route=p.vy>44&&!quay&&ceiling>91&&floor>135?1:-1;
    s.heading+=Math.min(dt*9.8,Math.max(-dt*9.8,facing-s.heading));
    const bank=ease(1-Math.abs(s.heading));
    const speedTilt=Math.atan2(dy,Math.max(41,Math.abs(dx)));
    const shore=ease((94-ceiling)/79);
    const buoyancy=(-.45-.29*shore)*(1-cruiseWeight);
    const target=Math.max(-1.53,Math.min(1.53,speedTilt*cruiseWeight+buoyancy));
    s.pitch+=(target-s.pitch)*follow(fast?23:13);
    const swell=Math.sin(turn*s.phase-.68);
    let tilt=s.pitch+(.045+.041*(1-cruiseWeight))*swell*(1-s.glide);
    const depth=ease((s.age-.028)/.196);
    tilt=-1.18+(tilt+1.18)*depth;
    if(ceiling<35&&p.vy>=0)tilt+=(Math.min(tilt,-.5)-tilt)*ease((35-ceiling)/50);
    if(floor<121)tilt=Math.min(tilt,Math.asin(Math.max(0,(floor-18)/110)));
    // On a living hold the wrist fixes the angle. The jet under a
    // passing ray must not point the swimmer away from its fin.
    if(onChoir()&&p.living)tilt=p.angle;
    cycle(s,dt,cruiseWeight,bank,fast)
    action(s,dt,fast,bank,cruiseWeight)
    s.bank=bank
    s.side=s.heading>=0?1:-1;
    s.a=tilt+(s.route*Math.PI*.5-tilt)*bank;
    // A stroke into a sheer wall ends upright. Blend out into open
    // water again as soon as the swimmer has room to extend.
    if(onDock())pressure(s,p,dt,bank)
    if(quay){
      const u=ease(quay[2]*s.heading)*ease((123-Math.abs(quay[0]-p.x))/77)*ease((1490-p.y)/120)
      s.a+=(-1.29-s.a)*u
      const ready=[.12,-.17,.05,-.1,.12,.04,.86,.88,0]
      for(let j=0;j<ready.length;j++)s.limbs[j]+=(ready[j]-s.limbs[j])*u
    }
    s.bob=Math.sin(s.age*2.3)*2*(1-cruiseWeight)+swell*1.65*(1-s.glide);
    bellOrBlow(s,p)
    armedStroke(s,p,dt)
    s.breath+=dt;
    if(s.breath>.98){s.breath=0;s.previous=0}
    for(const pearl of s.pearls){
      pearl.life-=dt;
      const [u,v]=current(pearl.x,pearl.y);
      pearl.x+=dt*(u+pearl.vx+9*Math.sin(13*pearl.life));
      pearl.y+=dt*(v-45-23*(1-pearl.life));pearl.vx*=Math.exp(-dt*6)
    }
    s.pearls=s.pearls.filter(a=>a.life>0&&a.y>surfaceAt(a.x));
    if(s.breath>.095+.065*s.previous&&s.previous<3&&ceiling>39&&artist){
      const m=bearing(s),c=whole(m,p)&&!glassGesture(p)?{x:56,y:-12}:lip(m.limbs[5]),sn=Math.sin(m.a),cs=Math.cos(m.a);
      const scale=p.h/147
      const x=p.x+scale*m.side*(cs*c.x-sn*c.y),y=p.y-p.h*.5+s.bob+scale*(sn*c.x+cs*c.y);
      if(y>surfaceAt(x)+3)s.pearls.push({x,y,vx:p.vx*.24,r:[1.12,2.23,1.5][s.previous],life:.82});
      s.previous++;
    }
  }
  function draw(g,p,folio){
    if(!p.wet||!folio.swim||(p.attack&&(p.dash||!p.attackTime)))return false;
    prepare(folio.swim);
    if(!swimmer||swimmer.room!==place)step(p,0);
    // The display clock can sample between two ticks. Refit a live
    // trigger or swing against that interpolated muzzle and spine,
    // without advancing a turn, the pulse, or the stroke itself.
    let s=bearing(swimmer)
    if(s.hand&&(p.attack||p.fire||p.charging)){
      const hand=weapon(p,swimmer,0)
      if(hand)s=rig(swimmer,p,hand)
    }
    const glass=p===hero&&worn('tideglass'),held=glass&&pearlGlassGrip(p,s);
    const tile=(!held&&whole(s,p)&&freeStroke(swimmer.frame))||artist(s.limbs,s.lag,0,s.bank,false,held?.grip||s.grip,!!s.hand);
    g.save();
    for(const o of swimmer.pearls){
      g.save();
      g.globalAlpha*=ease(o.life/.3);
      g.strokeStyle='#8cd8efaf';g.lineWidth=.85;
      g.beginPath();g.arc(o.x,o.y,o.r,0,turn);g.stroke();
      g.fillStyle='#d5ffffd0';g.fillRect(Math.round(o.x-.5),Math.round(o.y-o.r),1,1);
      g.restore()
    }
    const k=p.h/147
    g.translate(p.x,p.y-p.h*.5);g.scale(s.side*k,k);
    g.save();g.translate(0,s.bob/k);
    g.rotate(s.a);
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
    g.drawImage(wetLight(tile,p,s,s.a),-83,-52,204,128);
    if(glass)pinPearlGlass(held);
    g.restore();
    if(s.hand)fitting(g,s.hand);
    g.restore();
    return true
  }
  // The hands stay together on the last pressure stroke. At the surface
  // she draws the knees up around the same pivot as the dry roll. Carry
  // the angle and the cloth through the first quarter of that somersault.
  function breach(g,p){
    if(!launch||!artist||p.wet||!onDock()||!p.tuck||p.hurt||p.fire||p.charging||
       p.dash||p.attack||p.toll||p.ground||p.vine||p.grip||p.wall||T-launch.at>.16)return false
    const u=(.41-p.tuck)/.41
    if(u>=.30)return false
    const roll=turn*ease(u)
    const q=ease(u/.30),arms=ease((u-.025)/.23),knees=ease((u-.055)/.233)
    const angle=launch.a+(-Math.PI*.5-launch.a)*q+roll
    const tuck=[1.18,1.22,1.31,-2,.62,.64,.91,.91,0]
    const frame=launch.limbs.map((v,i)=>v+(tuck[i]-v)*(i===3||i===4?knees:i===5?q:arms))
    const tile=artist(frame,launch.lag+u*2.9,q,launch.bank*(1-q),true)
    g.save()
    g.translate(p.x,p.y-p.h*.5+launch.bob*(1-q)-4*q)
    g.scale(launch.side,1);g.rotate(angle)
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
    g.drawImage(tile,-83-20*q,-100-1.5*q,204,224)
    g.restore()
    return true
  }
  // Dash ghosts use their own recorded position, velocity and phase.
  // They must not step or reorient the living swimmer when drawn.
  function echo(g,p,folio){
    if(!p.wet||p.state!=='dash'||p.hero!=='celia'||!folio.swim)return false
    prepare(folio.swim)
    const k=p.h/147
    const tile=freeStroke(0)||artist(glide[0].slice(1),turn*p.finPhase)
    g.save();g.translate(p.x,p.y-p.h*.5);g.scale(k*p.face,k)
    g.rotate(Math.atan2(p.vy,Math.max(1,Math.abs(p.vx))))
    g.imageSmoothingEnabled=true
    g.drawImage(tile,-83,-52,204,128)
    g.restore()
    return true
  }
  // The camera and swimmer can be sampled between simulation ticks.
  // The same array must survive the next tick for the display clock.
  function sample(keep){
    if(!swimmer)return
    keep(swimmer,'bank',.19);keep(swimmer,'a',.48);keep(swimmer,'lag',.1);keep(swimmer,'bob',2)
    for(let j=0;j<swimmer.limbs.length;j++)keep(swimmer.limbs,j,.22)
  }
  return {step,draw,prepare,sample,glass,breach,echo}
})();
function pierSwimStep(p,dt){pierPool.step(p,dt)}
function pierSwim(g,p,folio){return pierPool.draw(g,p,folio)}
function pierSwimEcho(g,p,folio){return pierPool.echo(g,p,folio)}
