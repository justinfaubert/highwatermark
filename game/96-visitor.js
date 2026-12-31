// Santa Liria · the lamp moth. Wing coordinates are measured in a 384-unit
// spread, nose north before rotation. Positive depth is towards the viewer.
// Every mark lives on a particular face of a particular wing.
function moonMoth(ctx,x,y,span,phase,spread,bank,heading,light){
  if(!(span>0))return
  const {sin,cos,abs,max,min,PI,floor}=Math
  const flight=max(0,min(1,spread)),roll=max(-1,min(1,bank))*.84
  const gold=max(0,min(1,light)), tau=2*PI
  const W=208,H=320,origin=112,scale=2
  const canvas=(a,b)=>{
    const c=document.createElement('canvas')
    c.width=a;c.height=b
    return c
  }
  function paper(hind,side){
    const c=canvas(W*scale,H*scale),p=c.getContext('2d',{willReadFrequently:true})
    p.scale(scale,scale);p.translate(0,origin)
    const lines=(cmd,w,col)=>{
      p.strokeStyle=col;p.lineWidth=w;p.stroke(cmd)
    }
    const ellipse=(u,v,a,b,angle,colour)=>{
      p.fillStyle=colour;p.beginPath();p.ellipse(u,v,a,b,angle,0,tau);p.fill()
    }
    const trail=hind?
      'M6 -5 Q47 -7 91 -28 Q129 -1 113 42 Q115 65 94 81 Q79 108 114 139 Q153 173 125 198 Q133 176 100 166 Q49 149 45 94 Q36 81 27 87 Q17 75 19 59 Q13 61 11 50 Q8 39 6 -5 Z':
      'M8 -9 C50 -75 130 -98 192 -88 Q174 -73 176 -49 Q158 -44 164 -25 Q147 -21 149 -4 Q129 -1 129 15 Q104 14 96 29 Q80 22 67 32 Q50 27 35 19 L7 6 Z'
    const path=new Path2D(trail)
    const ramp=(x0,y0,x1,y1,inks)=>{
      const gradient=p.createLinearGradient(x0,y0,x1,y1)
      inks.forEach((ink,i)=>gradient.addColorStop(i/(inks.length-1),ink))
      return gradient
    }
    const rad=(u,v,a,inks)=>{
      const gradient=p.createRadialGradient(u,v,0,u,v,a)
      inks.forEach((ink,i)=>gradient.addColorStop(i/(inks.length-1),ink))
      return gradient
    }
    let seed=side*11821+(hind?12135:321)
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
    p.lineJoin='round'
    lines(path,5,'#210c2d')
    p.fillStyle=hind?
      ramp(47,-10,116,175,['#512855','#ad6584','#ffd887','#fff5c0','#d87632','#752645','#420e36']):
      ramp(69,-87,104,32,['#c57864','#fde091','#fffdc9','#ffefb2','#ffb865','#943247'])
    p.fill(path)
    p.save();p.clip(path)
    // Scallops under the veins, lined in the broken ivory of the crest.
    const band=hind?
      'M108 -45 Q149 44 93 79 Q63 107 120 134 L162 201 L68 175 Q40 149 35 78 L15 88':
      'M181 -106 Q146 -99 151 -72 Q127 -58 136 -46 Q116 -40 122 -28 Q100 -28 99 -10 Q73 -5 78 5 Q57 10 37 5'
    const edge=new Path2D(band+(hind?' L4 100 L32 212 L188 213 L155 -44 Z':' L50 54 L200 37 L205 -116 Z'))
    p.fillStyle=hind?
      ramp(127,15,73,178,['#2a0939','#9a3663','#ffaf57','#491440','#240a39']):
      ramp(116,-85,147,-6,['#3d1439','#7c2e4f','#330e36','#541952','#a64f61'])
    p.fill(edge)
    const border=new Path2D(band)
    lines(border,4.6,'#c46837');lines(border,1.6,'#fff2a3')
    p.fillStyle=rad(8,2,77,['#370c2e','#712344','#bc635777','#97446100']);p.fillRect(0,-100,W,H)
    const routes=hind?[
      'M8 4 C42 -3 106 8 115 41','M12 5 Q57 20 99 80',
      'M13 7 Q37 29 51 87 C66 134 112 145 124 165 Q138 184 125 199',
      'M12 8 Q27 28 26 88','M45 66 Q66 95 84 94','M49 76 Q45 148 123 168'
    ]:[
      'M11 -5 C59 -53 136 -89 195 -90','M14 -6 Q95 -65 177 -49',
      'M17 -5 Q77 -35 166 -25','M14 0 Q74 -17 152 -4','M11 2 Q81 -3 131 15',
      'M15 1 Q67 9 97 30','M20 4 Q28 13 65 32','M120 -47 Q129 -63 174 -72'
    ]
    for(const cmd of routes){
      const vein=new Path2D(cmd)
      lines(vein,5.1,'#7b314244');lines(vein,2.2,'#8f422dbb')
      p.translate(-.4,-.8);lines(vein,1.1,'#fff9cc');p.translate(.4,.8)
    }
    // Radial piles of tiny scales. Use fixed wing-local coordinates so
    // neither animated light nor camera scale changes where the spots are.
    for(let i=0;i<1650;i++){
      let u=rnd()*188,v=rnd()*(hind?197:121)+(hind?-4:-91)
      let angle=Math.atan2(v,u)
      if(hind&&v>88)angle=1.22
      const w=.45+rnd()*1.2
      ellipse(u,v,w,w*.44,angle,rnd()<.55?'#fff7aa66':'#7f324244')
    }
    const spots=hind?[[38,66],[51,97],[69,119],[89,140],[110,151],[119,155]]:[[167,-65],[156,-42],[143,-21],[132,-5],[115,8],[92,15],[74,21]]
    for(let [u,v] of spots){
      const a=hind?1.02:-.22
      ellipse(u,v,5.5,2.8,a,'#181033')
      ellipse(u+.5,v-.7,4.4,1.9,a,'#fc9b36')
      ellipse(u-1,v-.8,2.1,1.3,a,'#fff9b5')
    }
    function eye(u,v,r,angle){
      p.save();p.translate(u,v);p.rotate(angle);p.scale(r,r)
      for(const [a,b,col] of [[1.37,1.18,'#64213e'],[1.31,1.12,'#fff5a0'],[1.21,1.05,'#9d4026'],[1.14,.96,'#180b32']])
        ellipse(0,0,a,b,0,col)
      ellipse(0,0,1.05,.86,0,rad(.1,.73,1.46,['#f4b186','#ba2d53','#360938','#190b27']))
      ellipse(.06,0,.79,.73,0,'#170b2d')
      ellipse(.11,-.04,.64,.64,0,rad(-.22,-.21,1,['#ffab50','#c20f37','#550832','#200e36']))
      ellipse(.27,-.16,.48,.47,0,'#210824')
      ellipse(-.14,-.27,.36,.02,0,'#ffd18f')
      ellipse(-.14,-.27,.02,.36,0,'#ffd18f')
      ellipse(-.14,-.27,.135,.12,0,'#fffddd')
      ellipse(-.41,.01,.065,.06,0,'#fffedd')
      for(let i=0;i<11;i++){
        let a=i*.51
        ellipse(cos(a)*.98,sin(a)*.8,.05,.033,a,'#ffd873')
      }
      p.restore()
    }
    if(hind)eye(75,51,15.5,.84)
    else eye(106,-47,19,-.38)
    lines(path,9.5,'#350e33');lines(path,5.4,'#d7813a');lines(path,2.5,'#ffe899')
    if(!hind){
      const lead=new Path2D('M9 -8 C52 -74 130 -95 192 -88')
      lines(lead,12,'#370c2e');lines(lead,5,'#ffa53a');lines(lead,2.5,'#fffac9')
      for(let i=0;i<17;i++)ellipse(23+i*2,-19+i*.65,8,.73,-.56+i*.028,i%2?'#ffc548':'#47123e')
    }
    // The port wing has lost a few scales on the outside edge.
    if(side===-1&&!hind){
      p.globalCompositeOperation='destination-out'
      ellipse(149,-15,6,9,-.3,'#000');ellipse(153,-22,4,10,.27,'#000')
    }
    p.restore()
    // Pre-filter in local coordinates. Sampling individual full-sized
    // scales at a distance would make them sparkle as the wing passes.
    const surface={}
    let source=c
    for(const density of [1,.5,.25]){
      const sheet=canvas(W*density,H*density)
      const draw=sheet.getContext('2d',{willReadFrequently:true})
      draw.drawImage(source,0,0,sheet.width,sheet.height)
      surface[density]=draw.getImageData(0,0,sheet.width,sheet.height).data
      source=sheet
    }
    return surface
  }
  // Silk and down, laid in short overlapping strokes. The guard hairs grow
  // out from the crest so the pale collar stays legible at gameplay size.
  function ruff(){
    const c=canvas(128,192),g=c.getContext('2d')
    g.scale(2,2);g.translate(32,60)
    const egg=(x,y,a,b,col)=>{
      g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()
    }
    egg(0,-5,24,29,'#250d36')
    egg(0,-5,21,29,'#9c4635')
    let seed=4812198
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
    const ink=['#210e37','#58133a','#862740','#b44627','#e58733','#ffb93a','#ffde77','#fff1a3','#fff9c4','#ffffee']
    g.lineCap='round'
    for(let i=0;i<1850;i++){
      const t=1-i/1850,across=rnd()*2-1
      const x=across*(18+3*Math.sin(t*PI))*(1-.6*(t-.6)**2)
      const y=-29+t*48-5*(1-across**2)
      const len=rnd()*7+4
      const warmth=7.5-5*abs(across+.13)**1.7-1.7*t+1.7*cos(t*11)-.7*across
      const l=max(0,min(9,floor(warmth+rnd()*3-1.25)))
      g.strokeStyle=ink[l];g.lineWidth=1+rnd()
      g.beginPath();g.moveTo(x,y)
      g.quadraticCurveTo(x+across*4,y+len*.57,x+across*len*.32+(rnd()-.45)*3,y+len)
      g.stroke()
    }
    egg(0,-6,8,9,'#ffef91');egg(0,-6,7,8,'#210e37')
    egg(0,-6,5,6,'#981143');egg(0,-5,4,4,'#f32438')
    egg(-1.4,-7,1.9,2.2,'#fffbcd')
    return c
  }
  function material(){
    const layers=[]
    for(const side of [-1,1])for(const hind of [true,false])
      layers.push({side,hind,px:paper(hind,side)})
    return {layers,sizes:{},ruff:ruff()}
  }
  const stock=moonMoth.stock||(moonMoth.stock=material())

  // A small orthographic depth buffer keeps folds and crossings independent
  // of Canvas painter order. Sample the same paint at every image scale.
  const N=span<86?128:span<205?256:512
  const density=N/512
  function surface(){
    const sheet=canvas(N,N),paint=sheet.getContext('2d')
    const img=paint.createImageData(N,N)
    return {sheet,paint,img,z:new Float32Array(N*N),rgba:new Uint32Array(img.data.buffer)}
  }
  const {sheet,paint,img,z,rgba}=stock.sizes[N]||(stock.sizes[N]=surface())
  rgba.fill(0);z.fill(-999)
  const dst=img.data,unit=N/484
  const tr=.78+.26*gold,tg=.84+.14*gold,tb=1.12-.32*gold
  function tri(a,b,c,src){
    const x0=max(0,floor(min(a.x,b.x,c.x))),x1=min(N-1,floor(max(a.x,b.x,c.x)))
    const y0=max(0,floor(min(a.y,b.y,c.y))),y1=min(N-1,floor(max(a.y,b.y,c.y)))
    const e=b.x-a.x,f=c.x-a.x,g=b.y-a.y,h=c.y-a.y,det=e*h-f*g
    if(abs(det)<.0001)return
    const dx=h/det,dy=-f/det,ex=-g/det,ey=e/det
    const ax=(x0+.5-a.x)*dx,ay=(x0+.5-a.x)*ex
    const du=b.u-a.u,dv=c.v-a.v,eu=c.u-a.u,ev=b.v-a.v
    for(let v=y0;v<=y1;v++){
      let m=ax+(v+.5-a.y)*dy,n=ay+(v+.5-a.y)*ey,j=v*N+x0
      for(let u=x0;u<=x1;u++,j++,m+=dx,n+=ex){
        if(m<-.00001||n<-.00001||m+n>1.00001)continue
        const depth=a.z+m*(b.z-a.z)+n*(c.z-a.z)
        if(depth<z[j])continue
        const i=(((a.u+m*du+n*eu)|0)+((a.v+m*ev+n*dv)|0)*W*density)*4
        if(src[i+3]<100)continue
        z[j]=depth
        const l=a.l+m*(b.l-a.l)+n*(c.l-a.l)
        const k=j*4
        dst[k]=src[i]*l*tr;dst[k+1]=src[i+1]*l*tg;dst[k+2]=src[i+2]*l*tb;dst[k+3]=255
      }
    }
  }
  const pitch=.24-.16*flight+.09*cos(phase)*flight,veins=[]
  for(const {hind,side,px} of stock.layers){
    const p=phase-(hind?.43:0)+.027*side
    const sweep=(hind?.48:1)*(.39*(1-flight)+flight*(.05+.119*cos(p)))
    const width=hind?148:202,top=hind?-36:-106,bottom=hind?206:42
    const cols=(N>=256?10:6),rows=hind?cols+2:cols-1
    const verts=[]
    function project(r,t){
      const dist=r/192
      const lag=p-dist*.46-t*.002
      const bend=hind?max(t/200,0)**2:0
      const twist=sweep+(.013+.147*flight)*bend*sin(lag-.24)
      const along=r*cos(twist)-t*sin(twist)
      const fore=t*cos(twist)+r*sin(twist)
      // Shared hinge, with a travelling bend from costa to tail. Coupling
      // the panels here keeps the leading wing above the trailing wing.
      const beat=phase+.027*side-along*.002-fore*.004
      const lift=.28+.31*(1-flight)+(.94*flight+.028)*sin(beat)+side*roll
      const height=(along-7)*sin(lift)+14*dist*(1-dist)*cos(beat)*flight+(1+21*flight)*bend*sin(beat-.7)+(hind?-5:7)
      const sideLight=.5+.5*cos(lift+.45*side)
      return {
        x:N*.5+unit*side*(7+(along-7)*cos(lift)),
        y:N*.5+unit*(fore*cos(pitch)+height*sin(pitch)),
        z:height*cos(pitch)-fore*sin(pitch),u:r*density,v:(t+origin)*density,
        l:.56+.43*sideLight+.08*dist+gold*.11*sideLight**8
      }
    }
    // At a grazing angle an entire patch can be thinner than a pixel.
    // The thicker vein still connects the streamer to the hindwing.
    if(hind && abs(roll)>.22){
      veins.push([[37,24],[54,44],[63,64],[67,86],[67,98],[70,110],[77,122],
        [87,133],[100,144],[115,154],[125,165],[130,174]].map(([r,t])=>project(r,t)))
    }
    for(let iy=0;iy<=rows;iy++){
      const t=top+(bottom-top)*iy/rows
      for(let ix=0;ix<=cols;ix++){
        verts.push(project(ix*width/cols,t))
        if(ix&&iy){
          const d=verts.length-1,a=d-cols-2
          tri(verts[a],verts[a+1],verts[d],px[density])
          tri(verts[a],verts[d-1],verts[d],px[density])
        }
      }
    }
  }
  paint.putImageData(img,0,0)
  ctx.save()
  ctx.translate(x,y);ctx.rotate(heading+PI/2);ctx.scale(span/384,span/384)
  const oval=(u,v,a,b,ang,col)=>{
    ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(u,v,a,b,ang,0,tau);ctx.fill()
  }
  const stroke=(w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}
  ctx.lineCap='round';ctx.lineJoin='round'
  const bone='rgb('+(202+53*gold)+',206,'+(181-74*gold)+')',down='rgb('+(221+34*gold)+',246,'+(255-56*gold)+')'
  const shell='#2a1034',amber='#c36936'
  // The planted stance opens from the tibia, feet reach before touchdown.
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1)
    for(let i=0;i<3;i++){
      const flex=sin(phase+i*.95+side*.5)*(.7+flight*2)
      const knee=30+flex-10*flight,leg=[-28,1,33][i]+flex
      const foot=52-18*flight+3*i+flex*flight,ankle=[-53,29,73][i]+flight*22
      ctx.beginPath();ctx.moveTo(7,-13+12*i);ctx.lineTo(knee,leg)
      ctx.quadraticCurveTo(knee+5,(leg+ankle)/2,foot,ankle)
      ctx.quadraticCurveTo(foot+7,ankle+1+i*3,foot+10,ankle-3+i*2)
      stroke(5.5,shell);stroke(2.6,amber);stroke(1,bone)
      oval(knee,leg,3.5,3,.1,shell);oval(knee,leg-1,2,1.5,0,bone)
    }
    ctx.restore()
  }
  for(const strand of veins){
    ctx.beginPath()
    for(const v of strand)ctx.lineTo((v.x-N*.5)/unit,(v.y-N*.5)/unit)
    stroke(1.6,amber)
  }
  ctx.imageSmoothingEnabled=true
  ctx.drawImage(sheet,-242,-242,484,484)
  ctx.scale(1-abs(roll)*.23,1)
  const tail=roll*15+sin(phase-.4)*(1.2+2*flight)
  const silk=ctx.createLinearGradient(-13,0,14,0)
  for(const [k,col] of [[0,amber],[.23,bone],[.33,down],[.5,bone],[.84,'#963644'],[1,'#452142']])
    silk.addColorStop(k,col)
  for(let i=8;i>=0;i--){
    const t=i/8,u=tail*t*t,v=14+i*9,w=9+7*sin(.6+3*t)
    oval(u,v,w+2,10,-.1*t,shell)
    oval(u,v,w,9,-.1*t,amber)
    oval(u,v-1,w*.87,9,-.1*t,silk)
    oval(u-4,v+2,w*.23,3,-.1*t,down)
    oval(u+4,v+5,1.6,2,0,'#3c0c2c')
    oval(u+4,v+4,.6,.55,0,down)
    for(let side of [-1,1]){
      oval(u+side*w*.8,v+3,1.15,3,-.38*side,bone)
      oval(u+side*w*.69,v+4,.7,2.5,-.28*side,'#982b37')
    }
  }
  const nod=sin(phase-.8)*1.2
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1)
    ctx.rotate(.035*sin(phase+side)+roll*.12*side)
    ctx.beginPath();ctx.moveTo(3,-41);ctx.bezierCurveTo(13,-85,77+nod,-113,74,-70)
    stroke(5.5,shell);stroke(2.7,amber);stroke(1.3,down)
    for(let i=1;i<15;i++){
      const t=.01+i*.048,s=1-t
      const u=3*s*s*s+39*s*s*t+3*(77+nod)*s*t*t+74*t*t*t
      const v=-41*s*s*s-255*s*s*t-339*s*t*t-70*t*t*t
      const l=sin((i+.7)*.197)*(11+1.2*sin(i*13.32))
      ctx.beginPath();ctx.moveTo(u,v);ctx.quadraticCurveTo(u+l*.16,v+l*(.09+t*.45),u+l*.54,v+l*(.22+t))
      stroke(3,shell);stroke(1.9,amber);stroke(.8,down)
    }
    oval(74,-70,2.8,4,.1,amber);oval(74,-72,1.7,2,.1,down)
    ctx.restore()
  }
  oval(0,-35,18,17,0,shell)
  oval(0,-35,13,14,0,silk)
  oval(1,-43,4,5,-.1,'#dc7727')
  oval(0,-44,3,4,-.1,down)
  for(const side of [-1,1]){
    oval(side*13,-39,7,9.5,side*.3,bone)
    oval(side*13,-39,6.6,9,side*.3,'#8a4037')
    oval(side*14,-39,6,7.8,side*.25,shell)
    oval(side*14,-41,4,5.8,side*.25,'#521136')
    oval(side*14,-40,3.9,4.8,side*.25,'#170e2e')
    oval(side*14-2,-43,1.15,1.6,.1,down)
    oval(side*14,-44,.76,.76,.1,bone)
    oval(side*14+1,-35,1.1,.84,0,'#bc5857')
  }
  ctx.drawImage(stock.ruff,-32,-60,64,96)
  ctx.restore()
}

// The lamp moth from The night ferry. Make a small bank of wing exposures
// once. Steering, wingbeat, alighting and the response to a footfall live on
// the same clock as the harbour. No mouse lure in this scene.
function pierVisitor(){
  const {PI,abs,atan2,min,max,cos,sin,hypot}=Math
  const cels=[],close=[]
  function prepare(){
    for(let i=0;i<20;i++){
      const c=document.createElement('canvas')
      c.width=c.height=80
      moonMoth(c.getContext('2d'),40,40,57,i*PI/8,i<16?1:.07+.12*(i-16),.18,-PI/2,.75)
      cels.push(c)
      const hero=document.createElement('canvas')
      hero.width=hero.height=244
      moonMoth(hero.getContext('2d'),122,122,180,i*PI/8,i<16?1:.07+.12*(i-16),.18,-PI/2,.83)
      close.push(hero)
    }
  }
  let b
  function reset(){
    b={pin:0,x:146,y:927,vx:-22,vy:-10,angle:0,phase:.4,seek:0,rest:0,flee:0}
  }
  function step(p,s,dt){
    const x=p.x+s.face*11,y=p.y-141
    // A pause in the wind. The raised end of her hairpin has caught the
    // lamp. Let go, take a step or take off and the visitor scatters.
    const invitation=s.sea>.96&&p.ground&&p.x<985
    b.seek=invitation?b.seek+dt:0
    if(b.rest&&!invitation){
      b.flee=1;b.vx=-75*s.face;b.vy=-116;b.rest=0
    }
    const approach=invitation&&b.seek>.4
    const recover=b.flee>.02
    const lamp=p.x<520?104:870
    let tx=lamp+50*sin(2.31*T)+18*cos(T*4.29),ty=930+25*cos(T*2.05)+14*sin(T*3.86)
    b.flee=max(0,b.flee-dt*.94)
    if(approach){
      tx=x;ty=y
    }else if(recover){
      tx=x-91*s.face;ty=y-143
    }else if(abs(p.x-b.x)<51&&abs(p.y-86-b.y)<81){
      ty-=90;tx+=60*p.face
    }
    const d=hypot(b.x-tx,b.y-ty)
    if(approach&&d<1.1&&hypot(b.vx,b.vy)<9)b.rest+=dt
    if(b.rest){
      b.x=tx;b.y=ty;b.vx=b.vy=0
    }else{
      const k=approach?6.9:4.32,friction=approach?1.9:1.34
      const ax=k*(k*(tx-b.x)-friction*b.vx),ay=k*(k*(ty-b.y)-friction*b.vy)
      const a=dt*min(1,1540/max(1,hypot(ax,ay)))
      b.vx+=a*ax;b.vy+=a*ay
      const drag=min(1,311/max(1,hypot(b.vx,b.vy)))
      b.vx*=drag;b.vy*=drag;b.x+=b.vx*dt;b.y+=b.vy*dt
    }
    // Start the insert on final approach, after we can identify the pin.
    const ready=approach&&d<22&&b.rest<3.65
    b.pin=max(0,min(1,b.pin+(ready?4.2:-3.8)*dt))
    b.phase+=dt*(42+8*cos(T*9)+b.flee*9)
    const to=b.rest?-.61*s.face:atan2(b.vx,143-b.vy)
    b.angle+=dt*11*atan2(sin(to-b.angle),cos(to-b.angle))
  }
  function exposure(){
    const fold=b.rest?b.rest<.18?3:Math.round(1.5+1.5*cos(4.05*b.rest)):0
    return b.rest?16+fold:Math.floor((b.phase*8/PI)%16)
  }
  function draw(ctx){
    if(!b||b.x<leftEdge()-14||b.x>leftEdge()+1294||b.y<scrollYpx-15||b.y>scrollYpx+735)return
    const i=exposure()
    ctx.save();ctx.translate(snap(b.x),snap(b.y));ctx.rotate(b.angle)
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
    ctx.drawImage(cels[i],-12,-12,24,24)
    ctx.restore()
  }
  function detail(g,p,s,sunset){
    if(!b.pin)return
    const dx=(b.x-p.x)*s.face-11,dy=b.y-p.y+141
    const age=b.rest
    linePortrait.detail(g,settle01(b.pin),ctx=>{
      // The pin and the moth share a physical attachment across both
      // scales. Move the camera, leaving that point still on the metal.
      ctx.translate(-25-12*sin(T*.79),-23-8*cos(T*.89));ctx.scale(1.039,1.039)
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(sunset,0,0,1536,1024)
      const gleam=.5+.5*sin(T*1.73)
      const beam=ctx.createRadialGradient(147,629,7,147,629,83)
      beam.addColorStop(0,'#fff4c2cc');beam.addColorStop(1,'#ff862000')
      ctx.save();ctx.globalAlpha=.14+.69*gleam;ctx.fillStyle=beam
      ctx.fillRect(67,550,160,160);ctx.restore()
      for(let j=0;j<33;j++){
        const x=1035+(j*91)%462,y=825+j*47%196
        ctx.fillStyle='rgba(254,150,119,'+max(0,.52*sin(T*3.6+j*4.2))+')'
        ctx.fillRect(x+sin(j+T)*9,y,6+j%16,3)
      }
      const a=settle01(age/.36)
      ctx.translate(1170+15*dx,241+15*dy)
      ctx.rotate(b.angle*s.face)
      ctx.fillStyle='#4d143d6b'
      ctx.beginPath();ctx.ellipse(3,18,24*a,10*a,0,0,PI*2);ctx.fill()
      ctx.drawImage(close[exposure()],-228,-228,456,456)
    })
  }
  return {prepare,reset,step,draw,detail}
}
