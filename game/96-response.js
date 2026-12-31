// A heel strikes once, on the simulation clock. Repaint as often as needed
// between contacts. None of this stage business can wake an enemy, consume
// the run's random sequence or turn into an extra action in the save.
const harbourResponse=(()=>{
  const scuppers=[281,960,1632]
  const ripples=[],rings=[],bracken=[]
  let heard=-10,ear=1
  function reset(){
    ripples.length=rings.length=bracken.length=0
    heard=-10;ear=1
    if(place==='arsenal'){
      // Registration in yardarm, transformed by the two courses in dockStone.
      for(const [base,width] of [[-16,996],[2840,1016]]){
        const scale=width/1254
        for(const pin of [172,410,873,1153])
          rings.push({pin,scale,x:base+pin*scale,angle:0,v:0,drop:-10})
      }
    }
    if(place==='wood'){
      // Roots tucked into moss and soil, clear of the ford and stone piers.
      for(const [x,y,size] of [[118,628,.63],[346,628,1],[514,628,.68],[963,628,.74],
        [1094,628,1.2],[1285,506,.85],[1577,506,.74],[1942,628,.76],[2370,628,1.06],
        [3680,512,.92],[3914,512,.68],[4262,628,.96],[4907,628,1.15],[5162,628,.77],
        [10851,415,.94],[12522,628,.87],[12640,628,.65],
        [548,-275,.74],[3036,-155,.92],[4950,-103,.72],[5542,258,.81],[6460,324,.93],
        [6952,141,.62],[8364,331,.82],[9320,325,1.04],[9473,-952,.71]]){
        bracken.push({x,y,size,angle:0,v:0,brushed:false,shed:-10,dir:1})
      }
    }
  }

  // A rumble on the wet paving. Nico cups his ear a beat after a heavy
  // landing, then follows the runner a little beyond his usual sight line.
  function listen(pose,face){
    const age=T-heard
    if(age<.105||age>1.42)return [pose,face]
    return [age<.31||age>1.14?1:2,ear]
  }
  function sole(p){
    return p.impactAt!==T&&livingCelia()&&westPier.quiet(p)?westPier.toe(p):p.x
  }
  function quay(p){
    while(ripples.length&&T-ripples[0].at>.76)ripples.shift()
    const dx=p.x-1325
    if(T-heard<1.42&&abs(dx)>31&&abs(dx)<358)ear=Math.sign(dx)
    if(!p.ground||p.y!==584||p.treadAt!==T||p.wet)return
    const landing=p.impactAt===T
    const strength=clamp(landing?p.impactSpeed/840:abs(p.vx)/600,.12,1)
    // The same quiet gear that softens bootContact matters to his ear.
    const sound=strength*(worn('felt')?.61:1)*(landing&&worn('cork')?.37:1)
    if(T-heard>3.4&&!p.sneak&&!p.strolling&&
      (landing?sound>.46&&abs(dx)<302:sound>.52&&abs(dx)<132)){
      heard=T;ear=Math.sign(dx)||p.face
    }
    const x=sole(p)
    for(const hole of scuppers)if(abs(x-hole)<108){
      const depth=clamp((108-abs(x-hole))/55,.1,1)
      ripples.push({x,at:T,power:strength*depth,v:p.vx,hole})
    }
  }
  function spray(g,r){
    const age=Math.max(0,T-r.at),power=r.power,light=r.hole===960?'#aeecff':'#ffe696'
    // Interrupted arcs of lamplight, broken at the edge of the wet stone.
    for(let i=0;i<2;i++){
      const t=(age-i*.115)/.64
      if(t<0||t>1)continue
      const radius=(8+Math.sqrt(t)*(39+power*18))*(1-i*.12)
      g.globalAlpha=(1-t)*(.28+.58*power)
      for(const d of [-1,1]){
        const x=Math.round(r.x+d*radius)
        if(abs(x-r.hole)>116)continue
        const y=Math.round(585+t*5)
        g.fillStyle='#242650';g.fillRect(x-6,y,14,1)
        g.fillStyle=light;g.fillRect(x-3,y-1,7,1);g.fillRect(x-12*d-5,y+1,10,1)
        g.fillStyle='#fff7ed';g.fillRect(x-7*d-2,585,5,1)
      }
    }
    // Droplets come off the forward edge of the sole. A walk hardly breaks
    // the film. A landing throws two low fans in opposite directions.
    if(age>.43||power<.25)return
    for(let i=0;i<12*power;i++){
      const d=i%2?1:-1
      const x=Math.round(r.x+d*(5+age*(56+i*12))+r.v*age*.13)
      const t=age/(.082+power*(.106+i*13%9*.028))
      if(t>1)continue
      const y=Math.round(583-(11+i*11%16)*power*t*(1-t)*4)
      g.globalAlpha=(1-t*.48)*.89
      g.fillStyle='#654d97';g.fillRect(x-1,y,3,3)
      g.fillStyle=i%3?light:'#f2feff';g.fillRect(x,y-1,2,2)
    }
  }
  let glaze
  function sheen(g,p){
    // The live silhouette in a thin strip of glaze, below the contact shadow.
    // The one small copy reads a different part of the surface than it writes.
    const distance=Math.min(...scuppers.map(x=>abs(p.x-x)))
    if(p.y<541||distance>=155)return
    const m=g.getTransform(),x=Math.round(p.x)-68
    if(!glaze){
      const glass=document.createElement('canvas')
      glass.width=136;glass.height=18
      glaze=glass.getContext('2d',{alpha:false})
    }
    glaze.drawImage(g.canvas,x*m.a+m.e,537*m.d+m.f,136*m.a,47*m.d,0,0,136,18)
    g.save()
    g.beginPath()
    for(const [dy,w] of [[2,48],[5,64],[8,41],[10,54],[13,35],[16,46]]){
      g.rect(x+68-w,584+dy,w*2,dy<9?3:2)
    }
    g.clip()
    g.globalAlpha=.34*clamp((155-distance)/69,0,1)
    g.translate(x,603);g.scale(1,-1)
    g.drawImage(glaze.canvas,0,0)
    g.restore()
  }

  function dock(p,dt){
    const contact=p.treadAt===T&&p.y===1160&&!p.wet?sole(p):Infinity
    for(const r of rings){
      const d=r.x-contact
      if(abs(d)<155){
        const force=clamp((p.impactAt===T?p.impactSpeed:abs(p.vx)*.38)/815,0,1)*(1-abs(d)/155)
        r.v+=(Math.sign(p.vx)||Math.sign(d)||1)*force*6.4
        if(force>.28)r.drop=T
      }
      if(!r.v&&!r.angle)continue
      r.v-=(r.angle*160+r.v*6.3)*dt
      r.angle+=r.v*dt
      if(abs(r.angle)+.06*abs(r.v)<.009)r.angle=r.v=0
    }
  }
  function iron(g,r){
    // Cut the hoop free of its back plate. Keep the existing pin over it
    // and expose a neighbouring patch of the same stone joint as it swings.
    const age=T-r.drop
    if(!r.angle&&(age<0||age>1.03))return
    g.save()
    g.translate(r.x,1160+56*r.scale);g.scale(r.scale,r.scale)
    if(r.angle){
      g.imageSmoothingEnabled=true
      g.save();g.beginPath();g.arc(0,13,20,0,Math.PI*2);g.clip()
      g.drawImage(art.yardarm,334,605,42,43,-21,-7,42,43)
      g.restore()
      g.save();g.rotate(-r.angle)
      g.beginPath();g.arc(0,12,20,0,Math.PI*2);g.arc(0,12,10,0,Math.PI*2)
      g.clip('evenodd')
      g.drawImage(art.yardarm,r.pin-21,604,42,42,-21,-8,42,42)
      g.restore()
      g.drawImage(art.yardarm,r.pin-7,596,14,20,-7,-16,14,20)
    }
    if(age>0&&age<1.03)for(let k=0;k<3;k++){
      const t=age-k*.162-.054
      if(t<0||t>.69)continue
      const x=k*13-8,y=29+Math.round(506*t*t)
      const water=(surfaceAt(r.x+x*r.scale)-1160)/r.scale-56
      if(y>water)continue
      g.globalAlpha=clamp((water-y)/19,0,1)
      g.fillStyle='#306ba2';g.fillRect(x-1,y,4,6+t*7)
      g.fillStyle='#c3faff';g.fillRect(x,y,2,4)
    }
    g.restore()
  }

  function brush(p,dt){
    for(const f of bracken){
      const d=f.x-p.x,h=f.y-p.y
      const touch=abs(d)<39*f.size+9&&h>=-13&&h<42*f.size
      const thump=p.impactAt===T&&abs(d)<92&&abs(h)<12
      if(touch&&!f.brushed||thump){
        const dir=thump?(Math.sign(d)||p.face):(Math.sign(p.vx)||p.face)
        const force=clamp(thump?p.impactSpeed*(1-abs(d)/92)/700:abs(p.vx)/430,0,1)
        f.v+=dir*force*8
        if(force>.5&&T-f.shed>1.65){f.shed=T;f.dir=dir}
      }
      f.brushed=touch
      if(!f.v&&!f.angle)continue
      f.v-=(f.angle*114+f.v*7)*dt
      f.angle+=f.v*dt
      if(abs(f.angle)+.08*abs(f.v)<.004)f.angle=f.v=0
    }
  }
  // Trace one frond of the painted tree fern in grove (the edge of its
  // crown, against clear sky). Scale and turn each fan about its root.
  let pinnae
  function blade(g,side,size,angle){
    if(!pinnae){
      // Cache the cut once. Clipping the full grove separately for every
      // leaflet at every display sample can dominate a software renderer.
      pinnae=document.createElement('canvas')
      pinnae.width=81;pinnae.height=35
      const ink=pinnae.getContext('2d')
      ink.scale(1/3,1/3);ink.translate(-420,-87)
      ink.clip(new Path2D('M424 120 L449 95 464 94 476 101 491 93 503 102 499 93 523 98 531 88 546 91 559 98 580 97 602 109 627 129 643 147 652 180 642 167 631 148 631 157 613 136 615 148 595 131 597 148 574 124 578 142 559 120 559 141 542 120 543 141 524 123 523 142 508 125 508 143 490 131 493 143 469 137 470 145 442 132 Z'))
      ink.imageSmoothingEnabled=false
      ink.drawImage(art.grove,572,881,81,35,420,87,243,105)
    }
    g.save()
    g.scale(side*size,size);g.rotate(Math.min(-.2,angle))
    g.drawImage(pinnae,-5/3,-32/3)
    g.restore()
  }
  const fans=[]
  function spread(g,a,near){
    // Tall fronds pass behind a boot, low ones over its toe. Lay the
    // leading leaf flat against the ground before the others catch up.
    if(near){
      blade(g,1,.59,-.29+a*1.45)
      blade(g,-1,.55,-.42-a*1.3)
      blade(g,1,.38,-.76+a*1.21)
    }else{
      blade(g,-1,.89,-.68-a*1.45)
      blade(g,1,.77,-1.18+a*1.25)
      blade(g,-1,.68,-1.32-a*1.12)
      blade(g,1,.96,-.57+a*1.5)
    }
  }
  function fern(g,f,near){
    const sway=.034*Math.sin(3*T+f.x)+.017*Math.sin(T*4.7+f.x*.6)
    g.save();g.translate(f.x,f.y+3);g.scale(f.size,f.size)
    g.imageSmoothingEnabled=true
    if(f.angle)spread(g,f.angle+sway,near)
    else{
      // An undisturbed fan leans as a whole. Paint only two resting fans,
      // one on each side of the boots, and reuse them along the road.
      if(!fans[+near]){
        const fan=fans[+near]=document.createElement('canvas')
        fan.width=near?96:148;fan.height=near?42:78
        const ink=fan.getContext('2d')
        ink.translate(fan.width/2,fan.height-6)
        spread(ink,0,near)
      }
      g.rotate(sway)
      const fan=fans[+near]
      g.drawImage(fan,-fan.width/2,6-fan.height)
    }
    g.restore()
    if(!near)return
    const t=T-f.shed
    if(t<0||t>1.2)return
    // Two spent leaflets shake free and corkscrew back onto the moss.
    for(let i=0;i<2;i++){
      const u=Math.max(0,t-i*.073)
      const x=f.x+f.dir*((27+i*17)*f.size+49*u)+9*Math.sin(13*u)
      const y=Math.min(-2,(-34-8*i)*f.size-70*u+206*u*u)
      g.save();g.translate(x,f.y+y);g.rotate(y< -2?9*u+i:.21)
      g.scale(1,.75+.25*Math.cos(25*u))
      g.globalAlpha=clamp((1.2-t)*3,0,1)
      g.fillStyle='#803a1b';g.fillRect(-5,-1,10,3)
      g.fillStyle=i?'#dc9228':'#bac63b';g.fillRect(-3,-2,8,3)
      g.fillStyle='#ffde56';g.fillRect(1,-2,3,1)
      g.restore()
    }
  }
  function bed(g,near){
    const left=forestLeft()-100,right=left+forestWidth()+200
    const top=forestTop(),bottom=top+H/forestZoom()
    for(const f of bracken)if(f.x>left&&f.x<right&&f.y>=top&&f.y<bottom+105)fern(g,f,near)
  }
  function step(p,dt){
    if(place==='liria')quay(p)
    if(place==='wood')brush(p,dt)
    if(place==='arsenal')dock(p,dt)
  }
  function back(g,p){
    if(place==='wood')bed(g,false)
    if(place==='arsenal')for(const r of rings)iron(g,r)
  }
  function front(g,p){
    if(place==='wood')bed(g,true)
    if(place==='liria'){
      sheen(g,p)
      g.save();for(const r of ripples)spray(g,r);g.restore()
    }
  }
  return {reset,step,back,front,listen}
})()
