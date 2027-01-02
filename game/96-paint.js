// Keep the master intact until the last reduction. The close lens
// can resolve detail the wide shot would discard. At 2x
// and 3x there is enough native contour to skip the 1x ink treatment
// and its CPU readback. Allocate each surface only if the lens uses it.
function celiaProof(master,w,h){
  const outputs=[],rimInk=[21,7,31],pixels=new Uint8ClampedArray(w*h*4)
  return (density=1)=>{
    let paper=outputs[density]
    if(!paper){
      const c=document.createElement('canvas')
      c.width=w*density;c.height=h*density
      paper=outputs[density]=c.getContext('2d',{willReadFrequently:density===1})
      paper.imageSmoothingQuality=density===1?'high':'low'
      paper.globalCompositeOperation='copy'
    }
    paper.drawImage(master.canvas,0,0,w*density,h*density)
    if(density>1)return paper.canvas
    // Keep the lit rim legible at small scales, particularly against water.
    const frame=paper.getImageData(0,0,w,h)
    const d=frame.data,row=w*4,edge=row+4
    pixels.set(d)
    for(let i=edge;i<d.length-edge;i+=4){
      const a=pixels[i+3]
      if(a<=9){d[i+3]=0;continue}
      const rim=Math.max(0,1-a/204)
      for(let k=0;k<3;k++){
        const j=i+k,x=pixels[j]
        const light=(pixels[j-4]+pixels[j+4]+pixels[j-row]+pixels[j+row])*.25
        d[j]=lerp(x+.61*(x-light)+.07*(x-100)+2,rimInk[k],rim*.95)
      }
      d[i+3]=Math.min(255,1.55*a)
    }
    paper.putImageData(frame,0,0)
    return paper.canvas
  }
}
// Draw in the illustrator's units. The body can change pose inside this
// rectangle, but the ground line and the size of the pixel never change.
function westPierInk(folio){
  const unit=3.25, W=572, H=572, origin=286, floor=536
  const surface=(w,h)=>{
    let c=document.createElement('canvas')
    c.width=w;c.height=h
    return c.getContext('2d',{willReadFrequently:w===176||w===572})
  }
  const plate=surface(W,H), reduce=celiaProof(plate,176,176)
  const ink=plate
  const {sin,cos,atan2,hypot,min,max,PI,abs}=Math
  const blend=(a,b,u)=>a+(b-a)*u
  const clamp01=u=>Math.min(1,Math.max(0,u))
  const ease=u=>(u=clamp01(u),u*u*(3-2*u))
  const signAngle=(dx,dy)=>atan2(-dx,dy)
  const path=d=>new Path2D(d)
  // A deliberate boundary in the drawing. Registration points are in the
  // original image, so there is no implicit scaling to an alpha rectangle.
  function inked(sheet,cell,x,y,w,h,edge,shadow=0){
    const c=surface(w,h)
    const sx=(cell%4)*384+x, sy=(cell>>2)*512+y
    c.save();c.translate(-x,-y)
    if(edge)c.clip(path(edge))
    c.drawImage(folio[sheet],sx,sy,w,h,x,y,w,h)
    if(shadow){
      c.globalCompositeOperation='source-atop'
      c.fillStyle='rgba(31,11,39,'+shadow+')'
      c.fillRect(x,y,w,h)
    }
    c.restore()
    return function(anchorX,anchorY,tx,ty,rot=0,lx=1,ly=lx){
      ink.save()
      ink.translate(tx,ty);ink.rotate(rot);ink.scale(lx,ly)
      ink.drawImage(c.canvas,x-anchorX,y-anchorY)
      ink.restore()
    }
  }
  // The third turn drawing supplies a single skull for the whole gait.
  // Register it on the gold disc. The ribs turn beneath it independently.
  const crown=inked('turn',0,817,0,145,94,'M817 0H962V80L924 78L903 73L881 82L850 94H817Z')
  const collar=inked('turn',0,850,65,104,184,'M882 77L905 73L908 88 Q942 93 942 120L929 156Q926 176 935 193L925 210 909 233 901 228 875 202 875 178 868 137 853 100Z')
  const waist=inked('turn',0,845,173,96,71,'M853 219L868 182Q877 176 901 190L916 196Q925 199 935 191L932 209 917 211 892 203 855 237Z')

  const loose=inked('flight',0,18,300,167,148,'M176 316Q139 293 114 341L16 366V448H75L121 394Q137 344 183 331Z')
  const touch=inked('ear',5,135,2,133,180,'M135 2H268L267 112 253 136 248 153 238 175 201 176 174 145 135 108Z')
  const turnedTouch=inked('ear',7,135,2,133,180,'M135 2H268L267 112 253 136 248 153 238 175 201 176 174 145 135 108Z')
  // A single lit edge around the outside of the knee. The greave never
  // changes length when the heel rolls up and the damp cuff hides the join.
  function pair(shadow){
    return {
      thigh:inked('walk',0,170,201,96,138,'M210 211Q218 209 224 220Q235 245 247 269L257 302Q265 328 252 333Q238 339 226 317L188 269Q175 244 186 231Z',shadow),
      shin:inked('turn',0,214,312,67,148,'M236 337Q251 311 267 334Q261 355 260 378L260 452 226 453Q229 419 219 377L228 344Z',shadow),
      boot:inked('turn',0,217,426,88,63,'M223 437L259 437 265 453 299 465V486H220Z',shadow)
    }
  }
  const legs=[pair(0),pair(.32)]
  const upper=inked('ear',2,172,82,61,112,'M180 112Q185 86 208 100L219 114 212 136 204 152 205 167 199 187Q183 193 181 175L185 130Z')
  const cuff=inked('ear',0,177,183,51,85,'M182 196Q197 190 210 193L218 258 196 260Z')
  const hand=inked('ear',0,189,249,39,61,'M195 256L215 254 225 274 222 305H197Z')
  const fan=inked('ear',2,245,130,64,48,'M252 155L284 130 308 140 305 158 260 167Z')
  const palm=inked('ear',5,192,66,43,54,'M201 81L203 72Q207 68 209 77L213 72Q218 70 218 79L222 78 225 86 225 96 229 108 210 114 199 99Z')
  const backHair=inked('turn',0,191,507,113,95,'M191 507H304V580L273 575L264 586L217 591H191Z')
  const backCoat=inked('turn',0,160,569,178,210,'M212 569L276 571 334 601V775H293L288 725 273 707 220 700 198 780H164L165 607Z')
  const turns=[
    [0,185,3,122,487,254,482],[1,493,1,155,488,571,483],
    [2,818,2,163,488,902,483],[3,1150,3,171,487,1237,483],
    [4,159,509,180,492,244,988],[5,502,508,158,491,573,988],
    [6,829,508,147,490,898,988],[7,1155,508,121,493,1231,987]
  ].map(([,x,y,w,h,x0,y0])=>[inked('turn',0,x,y,w,h),x0,y0])
  const air=[
    [11,149,286,347,157,362],[357,7,348,499,536,255],
    [687,0,404,453,925,246],[1128,6,390,311,1270,203],
    [9,514,352,343,204,738],[380,518,352,490,579,738],
    [742,530,367,488,944,775],[1120,686,369,324,1274,862]
  ].map(([x,y,w,h,hx,hy],i)=>{
    // Open diagonal fingers and pointed boots sometimes cross cell boundaries.
    const trim=[null,'M357 7H705V230L574 495L357 506Z','M735 0H1094V455H687L690 352 735 287Z']
    return [inked('flight',0,x,y,w,h,trim[i]),hx,hy]
  })
  function ellipse(x,y,w,h,col){
    ink.beginPath();ink.ellipse(x,y,w,h,0,0,2*PI);ink.fillStyle=col;ink.fill()
  }
  // Each step is half a cycle. The point on the stone is fixed until
  // toe-off. The returning ankle has the ground speed again at heel strike.
  // At speed the heel folds before the thigh comes through. The free leg
  // leads with the knee, unfurls just above the stones and is already
  // travelling back as the sole lands. Units are the painter's, per step.
  //      time    x     y    angle    dx     dy    angular velocity
  const returnBoot=[
    [.56,    0,    0,    0,     0,    0, 0], // solved from toe-off
    [.76, -136, -109, 1.12, -179, -301, 1.74],
    [.96, -157, -163, 1.32,    0, -180,    0],
    [1.14,-136, -179, 1.21,  224,    0,-.91],
    [1.42, -31, -149,  .9,  453,  156,-1.55],
    [1.65,  60, -104, .42,  292,  247,-2.35],
    [1.83,  89,  -56, .06,    0,  212,-1.26],
    [2,     55,  -34,   0, -312,    0, 0]
  ]
  function follow(p,q,u,d,i){
    const a=u*(1-u),v=u*u*(3-2*u)
    return blend(p[i],q[i],v)+a*d*((1-u)*p[i+3]-u*q[i+3])
  }
  // At launch speed, spend less time in contact. Travel while loaded is
  // invariant, including the roll around the last point on the toe.
  function runner(t,length){
    const gear=max(1,length/312),stance=.56/gear
    const plant=55-t*length
    if(t<=stance){
      const a=.75*ease((gear*t-.23)/.44)
      return {x:plant+49*(1-cos(a))+34*sin(a),y:-49*sin(a)-34*cos(a),a,down:true,plant,at:plant+49}
    }
    const u=(t-stance)/(2-stance),k=.56+1.44*u
    let i=1
    while(i<returnBoot.length-1&&k>returnBoot[i][0])i++
    let p=returnBoot[i-1],q=returnBoot[i]
    const d=q[0]-p[0],z=(k-p[0])/d
    // Both velocities agree across toe-off and heel strike. Compress the
    // recovery curve near each end for very long bounds.
    const scale=(2-stance)/1.44
    if(i===1){
      const a=.75*ease(.75),da=.75*6*.75*.25/.44
      const foot=runner(.56,312),v=gear*scale
      p=[.56,foot.x,foot.y,a,(-312-da*foot.y)*v,da*(34*sin(a)-49*cos(a))*v,da*v]
    }
    if(i===returnBoot.length-1)q=[2,55,-34,0,-length*scale,0,0]
    return {x:follow(p,q,z,d,1),y:follow(p,q,z,d,2),a:follow(p,q,z,d,3),down:false}
  }
  function foot(t,stride,run){
    const length=stride*unit
    if(run>=1)return runner(t,length)
    const span=56*unit,stance=1.135
    const u=clamp01((t-stance)/(2-stance)),z=PI*u
    const lift=sin(z)**2*(1.4-.82*u)*22
    const plant=.5*span*stance-6-t*span+2*span*ease(u)
    const push=ease((t-stance+.37)/.55)*(1-ease((u-.24)/.59))
    const a=.98*push-.19*(1-ease(t/.16)+ease((u-.68)/.25))
    const pivot=a>0?49:-8
    const x=plant+pivot*(1-cos(a))+34*sin(a),y=-lift-pivot*sin(a)-34*cos(a)
    if(!run)return {x,y,a,at:plant+pivot,down:u===0,plant}
    const r=runner(t,(length-span*(1-run))/run)
    return {x:blend(x,r.x,run),y:blend(y,r.y,run),a:blend(a,r.a,run),
      down:r.down,plant:r.down?blend(plant,r.plant,run):null}
  }
  function leg(i,l,rootX,rootY,rest){
    const {x,y,a}=l
    const dx=x-rootX,dy=y-rootY,L=hypot(dx,dy)
    // The forward solution of a two-link chain. Keep both lengths equal
    // at full extension, and allow a little compression in the hip socket.
    // Let the knee turn out of plane only once the boot has come down.
    const open=rest*ease((y+80)/46)
    const bend=Math.sqrt(max(0,120.8**2-L*L/4))*(1-.74*open), limit=max(1,L)
    const kx=rootX+dx*.5+bend*dy/limit, ky=rootY+dy*.5-bend*dx/limit
    const f=legs[i]
    const t=signAngle(kx-rootX,ky-rootY),s=signAngle(x-kx,y-ky)
    const calf=hypot(x-kx,y-ky)
    ink.save()
    ink.translate(kx,ky);ink.rotate(s)
    f.shin(253,328,0,0,-.092,1,calf/119)
    ink.restore()
    f.boot(242,447,x,y,a,1-.15*open,1)
    const len=hypot(kx-rootX,ky-rootY)
    ink.save();ink.translate(rootX,rootY);ink.rotate(t)
    // Fill the back of the thigh where the illustrator's silk covers it.
    let tone=ink.createLinearGradient(-29,0,22,0)
    tone.addColorStop(0,i?'#531e28':'#842929');tone.addColorStop(.65,i?'#ad5939':'#ea8149')
    tone.addColorStop(1,i?'#94472a':'#ffaf6a')
    ink.fillStyle=tone;ink.strokeStyle='#321126';ink.lineWidth=2.6
    const limb=path('M-21 -11Q-37 24 -21 74L-14 113Q-9 122 10 115L20 57Q33 7 14 -9Z')
    ink.stroke(limb);ink.fill(limb)
    f.thigh(205,222,0,0,.374,1.02,len/109)
    ink.restore()
  }
  // Upper arm swings from the shoulder. The hand can leave the swing at
  // any phase and close on a target riding the moving head.
  function arm(sx,sy,swing,rise,discX,discY,run){
    const a=-swing*.455+.07-.12*run, fore=a-.24-.28*max(0,swing)-.77*run
    const base=[sx-69*sin(a)-74*sin(fore),sy+69*cos(a)+74*cos(fore)]
    const u=rise, arc=sin(PI*u)
    const wx=blend(base[0],discX+12,u)+arc*62
    const wy=blend(base[1],discY+37,u)-9*arc
    // Keep the point of the elbow towards the trailing side.
    const dx=wx-sx,dy=wy-sy,L=hypot(dx,dy)||.01
    const A=68,B=76,l=(A*A-B*B+L*L)/(2*L)
    const radius=Math.sqrt(max(0,A*A-l*l))
    const fold=ease((u-.6)/.31)
    const ex=blend(sx+(dx*l-dy*radius)/L,sx+16,fold)
    const ey=blend(sy+(dy*l+dx*radius)/L,sy+55,fold)
    const uAngle=signAngle(ex-sx,ey-sy)-.10
    const fAngle=signAngle(wx-ex,wy-ey)
    upper(198,114,sx,sy,uAngle,1,hypot(ex-sx,ey-sy)/64)
    // Taper through the elbow with the same light as the upper arm.
    const crook=ink.createRadialGradient(ex+4,ey-5,0,ex,ey,13)
    crook.addColorStop(0,'#f1a067');crook.addColorStop(.78,'#c46036');crook.addColorStop(1,'#75283b')
    ellipse(ex,ey,10.2,10.4,crook)
    cuff(195,191,ex-8*sin(fAngle),ey+8*cos(fAngle),fAngle+.167,1,(hypot(wx-ex,wy-ey)-8)/65)
    if(u<.25)hand(205,257,wx,wy,fAngle+.10+.42*ease(u/.25))
    else if(u<.73)fan(256,160,wx,wy,fAngle+1.47-.28*arc)
    else palm(219,109,wx,wy,fAngle+2.91-.54*arc)
  }
  const restFoot=i=>i?9:-25
  // A boot rolls on the heel or the toe, never on the centre of the
  // ankle. Resolve the sole in the illustrator's units and invert it
  // when the heel settles. The support point stays on the paving.
  function sole(q){
    const c=cos(q.a),s=sin(q.a),pivot=q.a<0?-8:49
    return {x:q.x-pivot*(1-c)-34*s,y:q.y+pivot*s+34*c}
  }
  function ankle(q,x,y,a){
    const c=cos(a),s=sin(a),pivot=a<0?-8:49
    q.x=x+pivot*(1-c)+34*s
    q.y=y-pivot*s-34*c
    q.a=a
    return q
  }
  function pairAt(m){
    const {step,run,advance}=m
    const speed=m.span||blend(56,96,run)
    return [0,1].map(i=>{
      const q=foot((step+i)%2,speed,run)
      // On setting out the cuff over the planted heel stays put. It is the
      // trailing boot that comes up. A short tap must not run a step cycle.
      q.x=blend(restFoot(i),q.x,i?advance:Math.sqrt(advance))
      q.y=blend(-34,q.y,advance)
      q.a*=advance
      if(i===0&&m.departure!=null){
        const d=m.departure,off=ease((d-12)/15)
        if(off<1){
          const f=sole(q)
          ankle(q,blend(restFoot(i)-d*unit,f.x,off),f.y*off,q.a)
        }
      }
      return q
    })
  }
  function arrest(m,x,time){
    // If released between contacts, let the leading boot take the load.
    // During stance the lower contact wins, even high on the toe.
    const boots=pairAt(m).map(q=>({...sole(q),a:q.a}))
    const load=f=>Math.max(0,-f.y)-clamp01((f.x+70)/150)*7
    const support=load(boots[0])<=load(boots[1])?0:1
    return {x,time,boots,support,load:m.run*m.advance}
  }
  function settleFeet(stop,x,age,face){
    return stop.boots.map((q,i)=>{
      const holding=stop.support===i
      const land=holding?ease(age/.076):0
      const u=holding?ease((age-.154)/.14):ease(age/.154)
      const planted=q.y<-.5?blend(q.x,max(-44,min(64,q.x)),land):q.x
      const from=planted+(stop.x-x)*unit*face,to=restFoot(i)
      const swing=sin(PI*u)*min(18,abs(to-from)*.29)
      const settle=(1-u)*(1-land)
      return ankle({},blend(from,to,u),q.y*settle-swing,q.a*settle+swing*.007)
    })
  }
  // Hinges on the painted outlines. The numbers after a path register its
  // pose in the flight sheet. Every transformation here is rigid.
  const wing=inked('flight',0,934,0,154,157,'M941 127L969 100 1058 0H1088V37L970 151Z')
  const palmBack=inked('flight',0,392,589,189,99,'M392 640L527 610 554 603Q570 603 571 622L565 623 539 637 397 681Z')
  const sail=inked('flight',0,396,672,211,112,'M398 682H566L557 698 586 691 592 702 596 718 575 720 542 757 398 780Z')
  const shell=inked('flight',0,487,506,167,250,'M487 512H630V615Q638 619 638 640L629 656 625 681 614 691L617 753Q568 769 550 752L550 718Q588 699 562 657L562 616L538 619L540 607L489 604Z')
  const knee=(shadow)=>inked('flight',0,896,190,181,104,'M915 255L953 236Q984 201 1047 195Q1079 196 1069 222Q1056 238 1042 231L1039 222Q1015 228 1006 247Q993 262 963 279Q914 298 913 266Z',shadow)
  const shoe=(shadow)=>inked('flight',0,991,827,104,188,'M1003 881Q1007 839 1022 841Q1040 843 1040 875L1057 960 1089 984V1014H1028L998 886Z',shadow)
  const legPaint=[0,.26].map(d=>[knee(d),shoe(d)])
  function extension(i,x,y,a,b){
    const [femur,shin]=legPaint[i]
    const u=x+115*cos(a),v=y+115*sin(a)
    shin(1021,853,u,v,b-1.37)
    femur(935,254,x,y,a+.32)
  }
  // Velocity knots, pelvis height, rib pitch, shoulder sweeps, the two
  // thigh angles, two shin angles and the silk lag. Measured in radians
  // clockwise from the horizon. The knee always bends away from the toe.
  const arc=[
    [-1350,-255,.17,-.30,2.48, .06,1.25,2.42,2.46,.49],
    [-940,-259,.19,-.50,2.48, .63,1.93,1.72,2.19,.40],
    [-770,-254,.12,-.76,2.55, .02,2.10,2.06,2.22,.33],
    [-505,-247,.06,-.92,2.68,-.32,2.20,2.21,2.35,.22],
    [-302,-244,.03,-.78,2.78,-.41,2.13,2.26,2.40,.10],
    [-138,-238,-.01,-.43,2.88,-.25,2.01,2.49,2.53,.03],
    [  17,-231,-.04,.02,2.98, .23,1.36,2.83,2.80,-.07],
    [ 154,-231,-.02,.33,2.96, .61, .85,3.00,2.91,-.13],
    [ 338,-244, .04,.48,2.90, .86,1.02,2.49,2.61,-.22],
    [ 537,-254, .08,.42,2.83, .80,1.16,1.88,2.38,-.28],
    [ 754,-260, .11,.28,2.71, .75,1.14,1.43,2.34,-.31],
    [ 943,-264, .15,.41,2.59, .86,1.26,1.67,2.31,-.38],
    [1650,-262, .25,.78,2.41, .98,1.38,1.79,2.33,-.55]
  ]
  function joint(k,f,u){
    const b=arc[k],c=arc[k+1],a=arc[max(0,k-1)],d=arc[min(k+2,arc.length-1)]
    const l=(c[f]-a[f])*(c[0]-b[0])/(c[0]-a[0])
    const r=(d[f]-b[f])*(c[0]-b[0])/(d[0]-b[0])
    return blend(b[f],c[f],ease(u))+u*(1-u)*(l*(1-u)-r*u)
  }
  function arcPose(v){
    let k=0
    while(k<arc.length-2&&v>arc[k+1][0])k++
    const u=clamp01((v-arc[k][0])/(arc[k+1][0]-arc[k][0]))
    return arc[0].slice(1).map((_,f)=>joint(k,f+1,u))
  }
  function airLegs({v,speed}){
    const [y,pitch,up,back,lead,trail,kick,reach,lag]=arcPose(v)
    // At lower speeds the landing boot reaches down nearer to the hip.
    const slow=1-ease(speed/320)
    const close=ease((v-354)/453)*slow
    const gather=(1-ease((v+818)/344))*slow
    return {y:y-6*close-3*gather,pitch,up,back,lag:lag-.19*slow,
      far:[trail-.13*close-.14*gather,reach-.06*close+.075*gather],
      near:[lead+.17*close,kick+.21*close]}
  }
  function leap(m,clock){
    const {y,pitch,up,back,lag,far,near}=airLegs(m),speed=m.speed
    ink.save();ink.translate(0,y)
    wearAt({clock,pitch,wind:clamp01(speed/370),flow:m.v},0,0,()=>{
    extension(1,3,7,...far)
    ink.save();ink.rotate(pitch)
    wing(944,132,10,-110,up+.81-pitch)
    shell(579,735,0,0)
    ink.restore()
    extension(0,-2,8,...near)
    ink.save();ink.rotate(pitch)
    sail(582,710,6,-24,lag-pitch)
    palmBack(557,622,-20,-113,back-2.86-pitch)
    ink.restore()
    })
    ink.restore()
  }

  function wearAt(m,x,y,draw){
    if(!wornMantle())return draw()
    ink.save();ink.translate(x,y)
    if(m.flip)ink.scale(-1,1)
    mantle.back(ink,m)
    ink.restore()
    const boots=draw()
    ink.save();ink.translate(x,y)
    if(m.flip)ink.scale(-1,1)
    mantle.front(ink,m)
    ink.restore()
    return boots
  }
  const carriedArm=paintBearingArm(ink,folio)
  // One solve for the running painting and the first and last drawings of
  // a vault. Counter-rotation is expressed in the rib cage's own axes.
  function stridePose(m,boots){
    const {step,advance,run,lean}=m
    const pi=step*PI,breath=sin((m.clock||0)*2.38+.48)
    const swing=-cos(pi-.18)*advance-(m.catchArm||0)
    const beat=cos(pi*2-.64),load=cos(pi*2-1.39)
    const weight=advance*run
    let y=-271+advance*blend(4.2+4.2*beat,13.8+9.6*load,run)+(m.dip||0)+breath*.65
    const x=-2+sin(pi*2)*advance*1.8
    // Leave a soft knee under the load. Avoid the snap of a fully
    // extended joint, including the first step out of a fast landing.
    for(let i=0;i<2;i++){
      const f=boots[i],dx=f.x-x-(i?5:-4)
      y=max(y,f.y-Math.sqrt(max(0,(241-weight*3)**2-dx*dx)))
    }
    const pitch=lean-.035+.067*weight+advance*blend(.021*beat,.014*sin(pi*2-.65),run)+.032*(m.rise||0)
    const sy=-101-1.7*breath+1.3*weight+(m.bearing?.lift||0)
    const rest=1-advance
    function carry(far){
      const drive=(far?1:-1)*cos(pi+.22)*advance+(far?1:-1)*(m.catchArm||0)
      const a=blend(.07-(far?-swing:swing)*.42,.245-.685*drive,run)+rest*(far?-.14:.114)
      const b=blend(a-.28-.21*max(0,drive)+rest*(far?.14:.04),a-1.46-.28*drive+.075*sin(pi)*(far?-1:1),run)
      const bias=m.bearing
      const upper=bias?(far?bias.far:bias.near):0,lower=bias?(far?bias.other:bias.elbow):0
      return [a+pitch+upper,b+pitch+lower,b+pitch+lower+1.57+.065*run]
    }
    return {x,y,pitch,swing,breath,sy,near:carry(false),far:carry(true)}
  }
  // For an unoccupied arm keep the wrist, cuff and all five fingers of
  // each painting together. On a run the relaxed hand travels with the
  // forearm as it did in the original walk cycle. Grips and the sidearm
  // have a separate solve in paintBearingArm.
  const sleeves=[0,.24].map(shade=>inked('ear',0,179,94,44,100,
    'M182 118Q183 108 191 102Q201 95 214 107L219 115L213 128L210 132L205 160L204 176Q203 191 193 191Q180 190 184 168L185 134Z',shade))
  const cuffHand=inked('ear',0,181,168,44,136,
    'M183 182Q182 172 193 171Q202 171 204 182L207 194L210 204L209 209L216 245L218 251L217 259Q228 278 217 295L212 301L200 296L197 283L198 258L193 247L188 207L183 202L182 194Z')
  const farHand=inked('swing',0,632,658,116,49,
    'M641 661Q651 664 664 666L700 676L745 674L746 706L695 706L687 696L661 694L639 687Q630 679 641 661Z',.21)
  function carry(sx,sy,angles,far,pitch){
    const a=angles[0]-pitch,b=angles[1]-pitch
    const ex=sx-69*sin(a),ey=sy+69*cos(a)
    sleeves[+far](199,113,sx,sy,a-.09)
    if(far)farHand(643,675,ex,ey,b+1.31)
    else cuffHand(193,181,ex,ey,b+.174)
  }
  function walking(m){
    const {clock,step,advance,run,rise,dip,lean,look}=m
    const pi=step*PI
    const boots=m.feet||pairAt(m)
    const rig=stridePose(m,boots)
    const air=m.leap?airLegs(m.leap):null
    if(air){rig.y=air.y;rig.pitch=air.pitch;rig.x=0}
    rig.nod=look+.013*rig.breath+.012*sin(pi*2-.91)*advance-run*advance*(rig.pitch+.016)
    if(m.gun){
      rig.advance=advance;rig.run=run
      pearlShot.pose(rig,m.gun)
    }
    const {x:hipX,y:hipY,pitch,swing,breath,sy}=rig
    // Project the shoulders with the shell. The far arm opens with the
    // opposite knee. The hands finish their swing after the ribs unwind.
    const rest=1-advance,drive=m.drive??advance
    const twist=clamp(swing,-1,1)*drive
    const spread=1-drive*(.16+.065*run)-.114*twist
    const sx=-31*spread+3*twist,farX=32*spread-3*twist
    if(m.gun){rig.nearX=sx;rig.farX=farX}
    const coat={clock,wind:m.wind,reach:rise,lift:dip/86,pitch,angle:-.42+.15*drive+.1*twist}
    return wearAt(coat,hipX,hipY,()=>{
    if(air)extension(1,hipX+3,hipY+7,...air.far)
    else leg(1,boots[1],hipX+5+15*rest,hipY,rest)
    if(m.gun)pearlShot.arm(carriedArm,rig,true,m.gun)
    else{
      ink.save();ink.translate(hipX,hipY);ink.rotate(pitch)
      carry(farX,sy+2,rig.far,true,pitch)
      ink.restore()
    }
    if(air)extension(0,hipX-2,hipY+8,...air.near)
    else leg(0,boots[0],hipX-4-8*rest,hipY,rest)
    ink.save();ink.translate(hipX,hipY);ink.rotate(pitch)
    collar(897,214,0,-1.1*breath,0,spread,1+breath*.005-(m.bearing?.lift||0)/113)
    const hush=sin(clock*3.9+sin(clock*2.24))
    // Silk follows the gait with a delay. It continues to settle after the
    // body comes to rest. The broad painted fork has no joint at its tip.
    const silk=m.wind??(advance*.74+run*.2)
    loose(159,321,-10,-19,-.83+1.37*silk+.098*hush+.06*sin(2*pi-1.45)*advance,.975)
    waist(897,214,0,0,0,spread,1)
    const headX=-10*spread+.8*sin(pi)*advance,headY=sy-44+1.55*run
    const nod=rig.gaze??rig.nod
    if(rise>.943){
      // At full contact hand, ear, shoulder and face must be ONE drawing.
      // It hides the crease beneath the thumb, even on the passing step.
      ;(m.glance?turnedTouch:touch)(206,71,headX,headY,nod*.48)
    }else{
      crown(885,66,headX,headY,nod)
      if(rise)arm(sx,sy,swing,rise,headX,headY,run)
      else if(m.glass)takeGlass(carriedArm,m.glass,sx,sy,rig,pitch)
      else if(!m.gun)carry(sx,sy,rig.near,false,pitch)
    }
    ink.restore()
    if(m.gun)pearlShot.arm(carriedArm,rig,false,m.gun)
    return boots
    })
  }
// Registration for the existing eight painted views. The skull, costume and
// boot are rigid. A turn has three different headings at any one time.
// The pin moves with the gaze, then the ribcage follows, then the boots.
function readAngles(){
  const cut=(x,y,w,h,d,shade=0)=>inked('turn',0,x,y,w,h,d,shade)
  const looks=[
    // Ground x,y, neck x,y. A little neck hides under the jaw.
    [254,482,250,81,'M190 0H300V81L275 79L263 75L242 84L226 88H190Z',
      'M240 78L262 72L264 92L292 97L303 129V290H283L277 208L265 217L272 284H246L247 214L225 245L226 275L237 264L226 355L198 358L201 222L211 92Z'],
    [572,483,566,80,'M500 0H640V81L592 76L579 73L559 82L523 92H500Z',
      'M556 81L580 72L583 88L640 95V289H616L610 203L609 238L594 244L583 237L577 214L549 211L556 282L531 357L500 350L507 94Z'],
    [904,483,894,80,'M817 0H962V80L924 78L903 73L881 82L850 94H817Z',
      'M882 77L905 73L908 88L957 97L976 284L949 285L930 203L930 230L921 248L906 248L888 225L865 215L865 299L843 358L818 354L819 87L870 89Z'],
    [1236,483,1236,80,'M1155 0H1315V90L1267 85L1240 74L1210 83L1184 92H1155Z',
      'M1220 78L1253 78L1256 92L1305 93L1318 284H1293L1270 204L1276 233L1264 248L1240 249L1235 247L1216 242L1211 211L1201 249L1193 319L1182 358L1153 354L1156 95L1216 92Z'],
    [246,988,245,588,'M186 507H311V585L266 576L253 587L220 590L210 584H186Z',
      'M230 582L256 578L266 591L310 590L328 783H310L311 838L297 858L274 790L272 720L268 750L245 746L224 752L213 699L190 787L160 782L173 603L222 591Z'],
    [574,988,576,586,'M509 507H648V579L595 580L576 584L551 594H509Z',
      'M560 586L590 581L598 591L634 594L651 787L634 786L631 841L607 862L585 758L591 715L574 748L549 706L532 785L504 781L512 610Z'],
    [894,988,899,584,'M828 507H950V577L918 574L890 580L857 599H829Z',
      'M890 579L912 573L917 590L958 596L969 784L946 780L918 866L904 826L914 715L881 714L858 786L839 779L849 619Z'],
    [1226,987,1224,583,'M1155 507H1283V579L1250 576L1228 579L1195 595H1155Z',
      'M1219 583L1237 575L1244 590L1280 599L1285 786L1261 781L1240 863L1228 800L1237 714L1200 724L1194 610Z']
  ].map(([x,y,hx,hy,h,b],i)=>({
    x,y,hx,hy,head:cut(x-97,i>3?507:0,188,94,h),
    body:cut(x-97,i>3?570:68,188,300,b)
  }))
  // Matched front and back views. Greave tops overlap the bare shins.
  const shoe=[
    [242,482,cut(220,427,81,59,'M222 432H262L272 444L299 462V485H220Z')],
    [860,483,cut(843,431,48,56)],
    [1197,483,cut(1175,428,42,60)],
    [202,988,cut(182,934,39,58)],
    [528,985,cut(508,934,44,55)]
  ]
  const views=[
    [1260,323,1271,447,cut(1236,205,55,139,'M1236 246L1268 205L1288 244L1285 334L1271 342L1256 339L1250 328Z'),
      cut(1240,322,55,130)],
    [215,829,202,950,cut(190,698,57,150,'M212 700L244 744L234 843L208 846L192 822L193 723Z'),
      cut(180,826,52,131)]
  ]
  function placeBoot(front,slot,foot,hipX,hipY,angle){
    const x=foot.x,y=foot.y
    const [kx,ky,ax,ay,thigh,greave]=views[front?0:1]
    const side=slot===0?-1:1
    const theta=angle*PI/2
    const forward=sin(theta)*.65
    // A bent knee projects shorter as it turns through the plane.
    const dx=x-hipX,dy=y-hipY,length=hypot(dx,dy)||1
    const r=Math.sqrt(max(0,117**2-length**2/4))
    const across=clamp01(1-abs(angle))
    const f=r*(forward+side*.28*across)
    const kneeX=hipX+dx*.49+dy*f/length,kneeY=hipY+dy*.49-dx*f/length
    const upper=signAngle(kneeX-hipX,kneeY-hipY),lower=signAngle(x-kneeX,y-kneeY)
    const orient=side*(front?1:-1)
    const speed=hypot(kneeX-hipX,kneeY-hipY),height=hypot(x-kneeX,y-kneeY)
    const shoeIndex=abs(angle)>.61?0:front?(abs(angle)>.22?1:2):(abs(angle)>.24?4:3)
    const [heel,sole,shoeArt]=shoe[shoeIndex]
    ink.save();ink.translate(kneeX,kneeY);ink.rotate(upper);ink.scale(orient,1)
    thigh(kx,ky,0,0,front?.08:-.036,1,speed/108)
    ink.restore()
    ink.save();ink.translate(x,y);ink.rotate(lower);ink.scale(orient,1)
    greave(ax,ay,0,0,front?.088:-.12,1,height/119)
    ink.restore()
    const dir=angle<0?-1:1
    ink.save();ink.translate(x,y);ink.rotate(foot.a);ink.scale(dir,1)
    shoeArt(heel,sole,0,34)
    ink.restore()
  }
  function show(m){
    const t=m.shift
    // Physical and visual directions stay separate until the opposite
    // profile reaches the new stride. A reversal can be abandoned mid-turn.
    const p=t.phase,face=t.front,watch=t.watch,drive=t.heading
    const speed=sin(PI*p),weight=speed*speed
    const gaze=clamp01(p+drive*(watch?.19:.143)*speed)
    const body=clamp01(p+drive*(watch?.025:.034)*speed)
    const hips=clamp01(p-drive*(watch?.068:.057)*speed)
    function direction(progress){
      const az=watch?1-progress:1-2*progress
      const a=abs(az),sign=az<0?-1:1
      let i
      if(face)i=a<.248?3:a<.61||t.entry?.b?2:a<.92||t.rest&&progress<.26?1:0
      else i=a<.242?4:a<.62?5:a<.842?6:a<.925||!t.rest?7:a<.964?0:1
      return {i,sign:i===3||i===4?1:sign}
    }
    const torso=direction(body),crown=direction(gaze)
    const arc=watch?1-hips:1-2*hips
    const spread=8+11*cos(arc*PI/2)
    const lead=watch?ease((p-.08)/.36):ease((p-.026)/.407)
    const leave=watch?ease((p-.46)/.44):ease((p-.46)/.526)
    const L=watch?leave:lead,R=watch?lead:leave
    const leftTarget=watch?-43+(t.rock||0):t.plant
    const rightTarget=watch?34+(t.rock||0):26
    const y1=sin(PI*L),y2=sin(PI*R)
    const feet=[
      {x:blend(watch?-26+(t.stride||0):t.first,leftTarget,L),y:-34-y1*(watch?11:21),a:-.064*y1},
      {x:blend(watch?5:t.last,rightTarget,R),y:-34-y2*(watch?15:19),a:.065*y2}
    ]
    // Walking away, one boot after the other leaves the ground.
    if(t.walk!=null){
      for(let i=0;i<2;i++){
        const sole=t.feet[i]
        feet[i].x+=unit*sole.x
        feet[i].y+=unit*sole.y
      }
    }
    // Use the forward boot for the first step away from the rail.
    if(watch&&drive<0&&m.advance>.01&&p<.32){
      const q=ease(1-p/.32)
      const target=pairAt(m)
      const boots=feet.map((f,i)=>{
        const u=i?q:ease((.18-p)/.18)
        const to=target[i]
        return {x:blend(f.x,to.x,u),y:blend(f.y,to.y,u),a:blend(f.a,to.a,u)}
      })
      return walking({...m,feet:boots,run:m.run*q,advance:m.advance*q,drive:(m.drive??m.advance)*q,wind:m.wind*q})
    }
    // Collect an interrupted step, including a leg that is off the ground.
    // Hand the same soles back to the normal gait as the shoulders close.
    if(!watch&&t.entry&&(p<.183&&!t.rest||p>.835)){
      const out=p>.835,walk=out?m:t.entry
      const q=out?ease((p-.835)/.165):ease(1-p/.183)
      const current=out?pairAt(m):walk.b
      const forward=out?-1:1
      const src=out?(current[0].x>=current[1].x?0:1):walk.main
      const boots=current.map((f,i)=>{
        const a=feet[i===src?0:1]
        const x=out?f.x:f.x+t.motion
        const transfer=out&&i===src?ease((p-.9)/.1):q
        return {x:blend(forward*a.x,x,transfer),y:blend(a.y,f.y,transfer),a:blend(a.a*forward,f.a,transfer)}
      })
      ink.save();ink.scale(forward,1)
      walking({...m,feet:boots,step:walk.step,run:walk.run*q,lean:walk.lean*q,
        advance:walk.advance*q,drive:(walk.drive??walk.advance)*q,wind:walk.wind*(.38+.62*q),rise:m.rise*q})
      ink.restore()
      return [boots[src],boots[1-src]].map(f=>({...f,x:f.x*forward}))
    }
    // The crown tilts first. Pelvis follows between the loaded soles.
    const sway=(watch?-7:6)*sin(2*PI*p)

    const bias=(feet[0].x+feet[1].x)*.23
    const x=sway+bias*weight
    let y=-269+(t.feet?m.dip||0:0)+weight*(watch?3:8)+1.1*sin(PI*4*p)+1.2*sin(m.clock*2.38)-(t.walk!=null?5*abs(sin(t.walk*2*PI)):0)
    for(let i=0;i<2;i++){
      const dx=feet[i].x-x-(i===0?-spread:spread)
      y=max(y,feet[i].y-Math.sqrt(max(0,240**2-dx*dx)))
    }
    if(!watch&&t.entry){
      const flow=abs(1-p*2)
      const silk=(p<.5?t.entry.wind:m.wind)
      const reach=ease((flow-.1)/.57)*silk
      if(reach>.015){
        ink.save();ink.translate(x,y)
        ink.scale(p<.5?1:-1,1)
        loose(159,321,-10,-19,-.74+.65*reach,.975)
        ink.restore()
      }
    }
    // Match the two handoffs to the inherited step and its trailing silk.
    const leaving=watch&&drive<0&&m.advance>.01
    const start=leaving?.32:!watch&&t.entry&&!t.rest?.183:0
    const finish=!watch&&t.entry?.835:1
    const phase=watch?.5*(p-start)/(1-start)
      :p<.5?.5*(p-start)/(.5-start):.5+.5*(p-.5)/(finish-.5)
    const turn=sin(phase*PI)
    const wind=leaving?0:!watch&&t.entry?.38*blend(t.entry.wind,m.wind,phase):m.wind
    const coat={clock:m.clock,wind,angle:(face?-1:1)*turn,flip:phase>.5,
      pitch:(phase>.5?1:-1)*weight*(watch?.018:.045)}
    return wearAt(coat,x,y,()=>{
    const near=arc>0?(face?0:1):(face?1:0)
    const place=i=>{
      const turn=watch?1-(i===0?L:R):i===0?1-L*(1+leave):1-R-lead
      placeBoot(face,i,feet[i],x+(i?spread:-spread),y,turn)
    }
    place(1-near);place(near)
    const c=looks[torso.i],h=looks[crown.i]
    const pitch=weight*(watch?-.018:-.045)
    ink.save();ink.translate(x,y);ink.rotate(pitch)
    ink.save();ink.scale(torso.sign,1)
    c.body(c.x,c.y-267,0,0)
    ink.restore()
    const neckX=max(-6,min(6,c.hx-c.x))*torso.sign
    ink.save();ink.translate(neckX,c.hy-c.y+267)
    ink.rotate(-pitch*.6+weight*(watch?.036:-.048)+m.look*.4)
    ink.scale(crown.sign,1);h.head(h.hx,h.hy,0,0)
    ink.restore()
    ink.restore()
    return feet
    })
  }
  return show
}
const showTurn=readAngles()

  function paint(m,density=1){
    ink.setTransform(1,0,0,1,0,0);ink.clearRect(0,0,W,H)
    ink.save();ink.translate(origin,floor)
    let boots
    if(m.shift)boots=showTurn(m)
    else if(m.sea){
      // Fixed feet, one slow breath against the wind. Lift the chin when
      // the insect lands without moving the two pins off their mark.
      const pulse=1.43*sin(m.clock*2.15)
      wearAt({clock:m.clock,angle:1},0,-267-pulse,()=>{
      ink.save();ink.beginPath();ink.rect(-112,-295,224,312);ink.clip()
      turns[4][0](244,988,0,0);ink.restore()
      backCoat(244,988,0,-pulse)
      backHair(246,550,2,-438-pulse*.68,m.look)
      })
    }
    else if(m.pivot){
      const [draw,x,y]=turns[m.pivot.cel]
      draw(x,y,m.pivot.offset*unit,0)
    } else if(m.leap&&!m.gun)leap(m.leap,m.clock)
    else if(m.flight!=null){
      const [draw,x,y]=air[m.flight]
      ink.save();ink.translate(m.airX||0,m.airY);ink.rotate(m.rot||0)
      wearAt({clock:m.clock,pitch:m.flight===3?.305:-.06,wind:.96,lift:1},0,0,()=>draw(x,y,0,0,0))
      ink.restore()
    } else boots=walking(m)
    ink.restore()
    return {canvas:reduce(density),boots,master:ink.canvas}
  }
  return {paint,foot,pairAt,arrest,settleFeet,arcPose,stridePose}
}
