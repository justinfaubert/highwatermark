// Pressure line. The Still Point / Loom VI, published for the workshop.
// The two mended linen paintings remain the source of every moving pixel.
// assayRuns is lossless RGB data. Never quantize, colour-grade or resize it.
// The first 11 rows hold a 135 x 62 RGBA underpainting for the waistband.
// Rows after that hold the studio's forward address maps, packed with
// codec.send(). The reference maps for undo and paint inspection stay in the studio.
const assayPull=(()=>{
  const {PI,sin,cos}=Math
  const clamp=x=>Math.min(1,Math.max(0,x))
  const atlas=new WeakMap()
  const W=704,H=872
  const bounds=[0.02236192,0.04133928,0.0604684,0.08005184,0.10345404,0.12308031,0.14614724,0.16166137,0.18624136,0.21388832,0.22397488,0.24794715,0.27178196,0.29141702,0.31520133,0.33421459,0.3489076,0.36324941,0.37594728,0.41225998,0.42742897,0.4476425,0.4728191,0.49353637,0.51369921,0.54164654,0.56568667,0.5786072,0.60745061,0.62880576,0.64400657,0.66529897,0.67772649,0.71420319,0.73710892,0.7562148,0.77866558,0.78901249,0.81620674,0.83103823,0.85535628,0.86369696,0.88869697,0.89569697,0.92769698,0.95969699,0.98024633,0.992398]
  const freed=[0.02236192,0.04133928,0.0604684,0.08005184,0.10345404,0.12308031,0.14614724,0.16166137,0.18624136,0.21388832,0.22397488,0.24794715,0.27178196,0.29141702,0.31520133,0.33126279,0.3470285,0.35664313,0.36565945,0.39765945,0.41930391,0.42965946,0.46165947,0.48335489,0.51563297,0.52582619,0.55802705,0.58380321,0.60359897,0.62737216,0.64694827,0.67084732,0.69480311,0.71420319,0.73710892,0.7562148,0.77866558,0.78901249,0.81620674,0.83103823,0.85535628,0.86369696,0.88869697,0.89569697,0.92769698,0.95969699,0.98024633,0.992398]
  // Start row, encoded bytes, x and y of the brass, x/y/rotation at the neck.
  const exposures=[
    [11,206654,844.8,346,267.8472412,245.60972205,-0.13125823],
    [79,196238,844,350,267.89409395,246.39307759,-0.1197096],
    [143,193158,841.7,354,267.99943318,246.88296153,-0.11419167],
    [206,189707,839.2,358,268.11417011,247.2904391,-0.11009099],
    [268,184065,837.9,363,268.20254486,247.80469652,-0.10394475],
    [328,176428,835.6,367,268.28805498,248.39684718,-0.09669165],
    [386,169386,834.2,372,268.40910541,248.98508291,-0.08944328],
    [442,159866,831,375,268.55965974,249.53476198,-0.08269553],
    [495,146825,830.4,380,268.65816897,250.13017157,-0.07476914],
    [543,127393,826.7,387,268.67254647,250.63197433,-0.0672038],
    [585,122080,826.6,388,268.72903966,251.01438926,-0.06176661],
    [625,105714,825.1,393,268.91725178,251.58311401,-0.05518684],
    [660,90328,822.4,398,269.13028457,252.25906565,-0.04754642],
    [690,83916,821.1,402,269.28670082,252.86827138,-0.04043054],
    [718,66185,818.9,407,269.42917488,253.47270502,-0.03322078],
    [740,53788,817,411,269.58114989,254.01717433,-0.02672314],
    [758,45542,815.2,414,269.72612265,254.44327656,-0.02143065],
    [773,41643,813.4,417,269.85026297,254.74813096,-0.01750167],
    [787,35315,810.6,419,269.94770113,255.17009609,-0.0117459],
    [799,5341,810.1,427,270,256,0],
    [801,29260,808,431,269.81335804,256.78757222,0.00580706],
    [811,34412,804.5,434,269.7169069,257.33580879,0.00958994],
    [823,44835,799.6,439,269.65458273,257.89541984,0.01349128],
    [838,60900,796.3,443,269.58669406,258.53410726,0.01853086],
    [858,76629,791,448,269.47529319,259.17537494,0.02358664],
    [883,100135,786.9,453,269.31230836,259.82880678,0.02852269],
    [916,121009,781.4,457,269.18148117,260.42975676,0.03320065],
    [956,136059,779.7,460,269.11450884,261.07778163,0.03779518],
    [1001,152033,774.8,465,269.01506639,261.80001089,0.04288615],
    [1051,162505,770.4,469,268.85853722,262.46999934,0.04805081],
    [1104,171682,766.3,473,268.7447302,263.10722339,0.05281529],
    [1160,178563,763,476,268.70596256,263.61663605,0.05688115],
    [1219,182350,761.9,478,268.62560369,264.14033857,0.06097961],
    [1279,193319,754.6,485,268.31940577,265.09879022,0.06659027],
    [1342,197106,754.7,490,267.82217695,266.33852408,0.07252881],
    [1407,197855,754.6,494,267.32218268,267.55867515,0.07754611],
    [1472,201110,755.4,499,266.76323159,268.86334746,0.08322661],
    [1538,208096,755.7,503,266.16990802,270.10979874,0.08919364],
    [1606,213101,755.7,507,265.65596894,271.24382413,0.09456802],
    [1676,219625,757,512,265.09037386,272.56360109,0.10057459],
    [1748,223370,756.8,517,264.49962334,273.85210192,0.10643706],
    [1821,227059,757.2,521,263.99414454,274.98443579,0.11140218],
    [1895,229502,757.8,526,263.95488964,275.96186985,0.11633533],
    [1970,216321,762.9,530,264.86726165,276.47148974,0.12085853],
    [2041,200501,767.6,535,266.34439195,276.67880866,0.12472493],
    [2107,145054,774.3,541,267.89460522,276.87800486,0.12874493],
    [2155,118013,780,545,269.45999622,277.10361109,0.13303123],
    [2194,106547,784.9,550,270.97462611,277.32109034,0.13728448],
    [2229,80374,790.6,555,272.46773297,277.5163011,0.14148136],
    [2256,25739,803.7,431,269.90977986,256.76427403,0.00361009],
    [2265,45822,799,434,269.79812949,257.46436901,0.00846168],
    [2280,70266,791.8,438,269.69268863,258.19241505,0.01348743],
    [2303,98861,785.5,442,269.56133497,258.96752874,0.01881553],
    [2336,122514,779.8,446,269.44829817,259.80501516,0.02404121],
    [2376,138446,772.5,450,269.34165185,260.58570403,0.02893066],
    [2422,148498,767.3,453,269.22965212,261.26379257,0.03383666],
    [2471,161007,760.2,458,269.10586289,261.9238154,0.03814123],
    [2524,164626,759.2,462,268.95765406,262.50267708,0.04240834],
    [2578,167909,758,467,268.84430303,263.00755848,0.04716407],
    [2633,171759,757.3,471,268.76277845,263.49947752,0.05208973],
    [2689,178059,756.6,476,268.69142969,264.01320512,0.05711693],
    [2747,186102,755.1,481,268.58984189,264.52698131,0.06194467]
  ]
  // 49 full positions and 13 replacement exposures for the returning cuff.
  const plate=(n,up)=>up&&n>=20&&n<=32?n+29:n
  function exposure(value,up){
    const cuts=up?freed:bounds
    let n=0
    while(n<cuts.length&&value>=cuts[n])n++
    return plate(n,up)
  }
  // The head rides the measured neck arc independently of the cuff holds.
  // Preserve the head shape on reversals and the white forelock at any scale.
  function profile(value,up){
    const p=48*value,i=Math.min(47,Math.floor(p)),t=p-i,v=1-t
    const a=exposures[plate(i,up)],b=exposures[plate(i+1,up)]
    const prev=exposures[plate(i-1,up)],next=i<47&&exposures[plate(i+2,up)]
    return [4,5,6].map(j=>{
      const x=a[j],y=b[j],m=prev?(y-prev[j])*.5:y-x,k=next?(next[j]-x)*.5:y-x
      return x+(y-x)*t*t*(3-2*t)+t*v*(v*m-t*k)
    })
  }
  function canvas(w,h){
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    return c.getContext('2d',{willReadFrequently:true})
  }
  function headPlate(palette){
    const g=canvas(340,344),im=g.createImageData(340,344)
    const edge=[[222,281],[246,273],[265,272],[286,274],[303,279],[359,300],[458,354]]
    const c=im.data,s=new Uint8ClampedArray(palette.buffer)
    for(let x=118;x<458;x++){
      const y1=edge.find(([stop])=>x<stop)[1]
      const span=Math.max(0,Math.min(10,(x-221)*1.6,(304-x)*1.6))
      for(let y=10;y<y1;y++){
        const u=4*(y*W+x),d=4*((y-10)*340+x-118)
        const q=span?Math.min(1,(y1-y-.5)/span):1
        const r=s[u],g=s[u+1],b=s[u+2]
        // The old terrace palette caught a magenta sky in the hair.
        // Bring just those lit curls back into the blue-black of the pier.
        const k=clamp((b-g-2)/27)*clamp((233-g)/55)
        c[d]=r+k*(.53*g-.87*r)
        c[d+1]=g+k*(.094*b-.39*g)
        c[d+2]=b+k*(.49*g-.62*b)
        c[d+3]=s[u+3]*q*q*(3-2*q)
      }
    }
    g.putImageData(im,0,0)
    return g.canvas
  }
  function open(runs){
    const g=canvas(W,H),im=g.createImageData(W,H),pixels=new Uint32Array(im.data.buffer)
    const palette=new Uint32Array(W*H*2)
    for(const [k,source] of [art.assayBite,art.assayWeight].entries()){
      g.clearRect(0,0,W,H)
      g.drawImage(source,0,0)
      palette.set(new Uint32Array(g.getImageData(0,0,W,H).data.buffer),k*W*H)
    }
    const head=headPlate(palette)
    // Decode one strip only when we change drawing. A pause, eye motion
    // or a reflection off the brass consumes no additional body transfers.
    const width=runs.width,maxBytes=Math.max(...exposures.map(a=>a[1]))
    const strip=canvas(width,Math.ceil(maxBytes/(3*width))),bytes=new Uint8ClampedArray(maxBytes)
    function unpack(row,length){
      const rows=Math.ceil(length/(3*width))
      strip.drawImage(runs,0,row,width,rows,0,0,width,rows)
      const c=strip.getImageData(0,0,width,rows).data
      for(let a=0,j=0;j<length;a+=4,j+=3){
        bytes[j]=c[a];bytes[j+1]=c[a+1];bytes[j+2]=c[a+2]
      }
    }
    const lining=canvas(135,62)
    unpack(0,135*62*4)
    lining.putImageData(new ImageData(bytes.subarray(0,135*62*4),135,62),0,0)
    let last=-1
    function body(frame){
      if(frame===last)return g.canvas
      const [row,count]=exposures[frame],n=count/7
      unpack(row,count)
      pixels.fill(0)
      let d=0,a=0
      // Byte planes are relative destination, length and relative source.
      // Each span is one continuous run of source paint in its own layer.
      for(let i=0;i<n;i++){
        d+=bytes[i]|bytes[n+i]<<8|bytes[2*n+i]<<16
        a=(a+(bytes[4*n+i]|bytes[5*n+i]<<8|bytes[6*n+i]<<16))&0xffffff
        const end=d+bytes[3*n+i]+1
        while(d<end)pixels[d++]=palette[a++]
      }
      g.putImageData(im,0,0)
      last=frame
      return g.canvas
    }
    const sheet={body,head,lining:lining.canvas}
    atlas.set(runs,sheet)
    return sheet
  }
  // Ink accents follow measured material pins. The eye has its own
  // expression, independent of the hand exposure. Paint over the lower
  // lashes only when the lid is open. The bite original is the closed pose.
  function attend(g,track,m){
   const [x,y]=track.eye
   const [bx,by]=track.brow,[tx,ty]=track.temple
   const angle=Math.atan2(ty-by,tx-bx)-Math.atan2(15,43)
   const u=m.blink,open=clamp(m.eye*(1-clamp(Math.min(u/.090,(.157-u)/.045))))
   if(open<.065)return
   g.save();g.translate(x,y);g.rotate(angle)
   const fill=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))}
   const lid=-1-open*7.4
   // Outer canthus on the left. The upper lid covers the iris as
   // she squints. The lower lid keeps its attachment to the cheek.
   const shape='M -10 -6 Q -1 '+lid+' 13 4 Q 0 10 -10 -6 Z'
   g.globalAlpha*=clamp(open*2.7)
   fill('M-14 -12 Q -4 -1 15 4 Q 9 12 -5 6 Z','#d2683f')
   fill('M -11 -6 Q 1 12 13 4 Q -2 14 -11 -6','#892b23')
   const sclera=g.createLinearGradient(-3,-5,-4,7)
   sclera.addColorStop(0,'#813028');sclera.addColorStop(.7,'#ffe5b0');sclera.addColorStop(1,'#d8824c')
   fill(shape,sclera)
   g.save();g.clip(new Path2D(shape));g.translate(4.8,1.05+m.look*1.35)
   for(const [radius,colour,ox,oy] of [[5.6,'#230e16',0,0],[4.7,'#6a291c',0,.45],[3.5,'#e88632',0,1.15],[3.3,'#2a1017',.35,.05],[1.05,'#fff4ce',2,-.74],[.65,'#f99f52',-.8,3.45]]){
     g.fillStyle=colour;g.beginPath();g.arc(ox,oy,radius,0,2*PI);g.fill()
   }
   g.restore()
   fill('M-16 -12 Q-12 -8 -7 -8 Q-1 '+(lid-1.9)+' 15 4 L11 5 Q1 '+(lid+.8)+' -7 -1 Z','#220b19')
   fill('M-15 -8 L-4 -4 L-5 -1 Z','#2d0a18')
   fill('M-11 -11 Q -8 -6 -3 -7 L-5 -6 Z','#280610')
   fill('M-7 -11 Q-6 -7 -2 -7 L-4 -6 Z','#320919')
   fill('M-2 4 L0 5 L-1 6 Z','#fbb683')
   g.restore()
  }
  function glint(g,x,y,w,a){
   if(a<.02)return
   g.save();g.translate(x,y);g.globalAlpha*=clamp(a);g.globalCompositeOperation='lighter'
   const r=g.createRadialGradient(0,0,0,0,0,w)
   r.addColorStop(0,'#ffe694');r.addColorStop(.19,'#ffbe6866');r.addColorStop(1,'#ff7e2900')
   g.fillStyle=r;g.fillRect(-w,-w,w*2,w*2)
   g.fillStyle='#fff2af';g.beginPath()
   for(let i=0;i<8;i++){
     const t=i*PI/4+.14,k=(i&1)?.095:.72
     g.lineTo(w*k*cos(t),w*.77*k*sin(t))
   }
   g.fill();g.restore()
  }
  // The rope is drawn to the top of the actual brass in the chosen plate.
  // Waves travel up the line after the pawl catches. Never draw a second ring.
  function cord(ctx,x,y,s){
   const clock=s.clock,pulleyY=-175
   let a=854-x,b=pulleyY-y,len=Math.hypot(a,b)
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(a,-b))
   const pulse=(z)=>s.kick*15*sin(35*clock-z*.024)*sin(PI*clamp(z/len))
   const stroke=(x,y,r,t,w,c)=>{
     ctx.lineWidth=w;ctx.strokeStyle=c
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(r,t);ctx.stroke()
   }
   for(let j=0;j<len;j+=10){
     let w=pulse(j),v=pulse(j+10)
     stroke(w,-j+2,v,-j-12,14,'#170b26')
     stroke(w,-j,v,-j-12,10,'#8b433e')
     stroke(w-5,-j+2,v+4,-j-5,5,'#b15f3d')
     stroke(w-5,-j,v,-j-5,2.5,'#ffd478')
   }
   for(let [y,w,c] of [[-38,10,'#8c4234'],[-32,13,'#fac252'],[-25,11,'#c16b24'],[-19,9,'#652435'],[-12,11,'#c16523'],[-6,10,'#ffbf4a'],[0,8,'#a75924']]){
     ctx.fillStyle='#170923';ctx.fillRect(-w-2,y-2,w*2+4,10);ctx.fillStyle=c;ctx.fillRect(-w,y,w*2,5)
     ctx.fillStyle='#fff1a4';ctx.fillRect(-w+4,y,5,3)
   }
   ctx.restore()
   }
  function sky(g,width,bg,time,u){
    const k=Math.max(width/bg.width,734/bg.height)
    const w=bg.width*k,h=bg.height*k
    const x=(width-w)*(width===960?.344:.116),y=-(h-720)*(.44-.27*u)
    g.drawImage(bg,x,y,w,h)
    const shade=g.createLinearGradient(0,0,width,0)
    shade.addColorStop(0,'#100b314f')
    shade.addColorStop(.27,'#140b345c')
    shade.addColorStop(.5,'#15083090')
    shade.addColorStop(.74,'#0f0926d3')
    shade.addColorStop(1,'#090820ed')
    g.fillStyle=shade;g.fillRect(0,0,width,720)
    if(bg===art.arsenal){
      // Highlights break on the water below the lighthouse and sail.
      for(let j=0;j<48;j++){
        const phase=j*16.2+time*(1.63+j%7*.24)
        const v=.295*((j*29%47)/47)
        const a=x+w*(.256+(j%2?.24:0)+.13*v*sin(j*7.3)+.011*sin(phase))
        const b=y+h*(.75+v)
        g.fillStyle=j%2?'#de779336':'#ffb75759'
        g.fillRect(a,b,3+(5+4*cos(phase))*(.4+2*v),1.4)
      }
    }
  }
  function draw(ctx,width,pull,time,returning=false,background=art.arsenal){
    const value=clamp(pull),n=exposure(value,returning)
    const [,,x,y]=exposures[n], [hx,hy,theta]=profile(value,returning)
    const sheet=atlas.get(art.assayRuns)||open(art.assayRuns)
    const k=width===960?.845:.933
    const left=(width-370)*.5-605*k,top=width===960?26:11
    // Hold the hip against the work rail. At rest the wrist and linen
    // lift on the same breath, carrying the anchored brass with them.
    const breath=(1-value)*(.76*sin(time*1.91)+.28*sin(time*3.82+.71))
    const s={clock:time,kick:Math.max(0,1-Math.abs(value-.79)*5)*.32}
    ctx.save()
    ctx.imageSmoothingEnabled=true
    ctx.imageSmoothingQuality='medium'
    sky(ctx,width,background,time,value)
    ctx.translate(left,top);ctx.scale(k,k)
    cord(ctx,x,y+breath,s)
    const linen=oldExposures||pearlKit().every(i=>i===3)
    if(linen){
      ctx.drawImage(art.assaySkirt,0,0)
      ctx.drawImage(sheet.lining,399,578)
    }
    ctx.translate(0,breath)
    if(linen)ctx.drawImage(sheet.body(n),236,0)
    else proofPullClothes(sheet.body(n),x,y,hx,hy,theta,time)
    ctx.save()
    ctx.translate(236+hx,hy);ctx.rotate(theta+.005*breath)
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(sheet.head,-152,-246)
    const m={blink:(time+1.35)%4.35,eye:.91-.56*value,look:sin(time*1.59)*.5+value*.5}
    attend(ctx,{eye:[91.5,-51.5],brow:[76.5,-79.5],temple:[119.5,-64.5]},m)
    const angle=sin(time*.93+.34)+.42*value
    glint(ctx,angle*11-2,-37+5*angle,14,.64*(.42+.4*cos(time*3.5)))
    glint(ctx,-113,-164,8,.44*clamp(sin(time*1.51)))
    ctx.restore()
    glint(ctx,x-21+4*angle,y+11-3*angle,16,.25+.26*sin(time*3)+.48*s.kick)
    ctx.restore()
  }
  return {draw}
})()
