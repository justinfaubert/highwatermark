let mantle
// Cormorant. Shoulder clasp, lined cape and the two unequal cuts of its hem.
// Local axes are those of the standing illustration, with the hip at (0,0).
// Turn the yoke with the shoulder. Leave the lower silk free to trail.
function cormorant(folio){
  const {sin,cos,abs,min,max,PI}=Math
  const cap=v=>min(1,max(0,v))
  const night='#180d2b'
  function gradient(ctx,x,y,u,v,stops){
    const col=ctx.createLinearGradient(x,y,u,v)
    stops.forEach((s,i)=>col.addColorStop(i/(stops.length-1),s))
    return col
  }
  function trace(ctx,d,fill,edge,w=2){
    const p=typeof d==='string'?new Path2D(d):d
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke(p)}
  }
  function stud(ctx,x,y,r,col){
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill()
  }
  // Borrow the gold of the original painted disc, down to the fleck
  // of white in its upper left quarter. Enamel the sun in dark glass.
  const bronze=document.createElement('canvas');bronze.width=bronze.height=38
  const pin=bronze.getContext('2d')
  pin.beginPath();pin.arc(19,19,19,0,PI*2);pin.clip()
  pin.drawImage(folio.turn,241,57,19,19,0,0,38,38)
  function clasp(c,x,y,r,t){
    stud(c,x,y,r+1.9,night)
    c.drawImage(bronze,x-r,y-r,r*2,r*2)
    stud(c,x,y,r*.52,'#54252e')
    stud(c,x,y-1,r*.4,'#01667e')
    stud(c,x-1.3,y-2.5,r*.23,'#71fdcf')
    stud(c,x-r*.43,y-r*.74,1.6+1.1*sin(t*4.1),'#fff7b2')
  }

  // A centre line and two selvedges. Each sample is a fixed length of
  // cloth. Move the normal when the wind lifts the fabric. One cut is
  // shorter, so the two points never wave in exact unison.
  function tail(c,m,far){
    const wet=cap(m.wet||0),swim=m.swim
    const turn=cap(abs(m.angle||0)),t=m.clock,pitch=m.pitch||0
    const speed=cap(m.wind||0),lift=cap(m.lift||0)
    const rise=max(-1,min(1,(m.flow||0)/760))
    const air=swim?.18:cap(.85*speed+.43*lift+.44*rise-.14*wet)
    const wave=t*(swim?4.3:3.72)+.31*sin(t*2.27)+.86*far
    const angle=swim?.18:.16+1.12*air+.16*rise-.23*far-.16*turn
    const pull=swim?1:.95-.13*lift-.11*turn
    const length=(swim?230:259-20*air)*pull*(far?.85:1)
    const dx=(far?-22:-12)-(swim?14:0)
    const sign=m.flip?-1:1
    const orient=turn*turn
    const shoulder=(m.angle>0?29:-30)*orient*sign
    let x=107*sin(pitch)+dx*cos(pitch)*(1-orient)+shoulder
    let y=-107*cos(pitch)+dx*sin(pitch)
    const path=[]
    for(let i=0;i<=20;i++){
      const a=i/20, q=sin(a*PI),b=a*a
      // A stitched yoke holds the first few inches off the arm.
      const billow=(swim?.32:.24+.24*speed)*(1-.36*wet)
      const free=angle+(.62+.32*far)*(1-a)**4+.27*q*q-.09*q
        +billow*(sin(wave-7*a)*a+.63*sin(12*a-wave*1.36)*b)
        +.26*sin(wave*.61-5*a)*a+.11*b-.15*far*q
      const fold=(m.angle>0?-.27:.29)+.11*sin(wave-5*a)*a-.18*far
      const d=free*(1-orient)+sign*fold*orient
      const width=(13+41*sin(a*1.94)+9*sin(10*a+wave*.66)*a)*(far?.75:1)*(swim?.65:1)
      const taper=1-.3*cap((a-.81)/.19)**2
      path.push({x,y,w:width*taper,nx:cos(d),ny:sin(d),a})
      x-=sin(d)*length/20;y+=cos(d)*length/20
    }
    // Make a strip between neighbouring folds. The lining turns outward
    // at the hem. Warm reflected light on the underside comes from the bay.
    function edge(p,side,offset=0){
      const h=p.w*(side+.065*sin(p.a*10-wave)*sin(p.a*PI))+offset
      const scallop=p.a**4*(12*side+8*sin(5*side+1.3+sin(wave)*.41))
      return [p.x+p.nx*h+p.ny*scallop,p.y+p.ny*h-p.nx*scallop]
    }
    function fold(l,r,color,border,w=2,start=0,end=20){
      const b=new Path2D()
      b.moveTo(...edge(path[start],l))
      for(let i=start+1;i<=end;i++)b.lineTo(...edge(path[i],l))
      for(let k=1;k<14;k++)b.lineTo(...edge(path[end],l+(r-l)*k/14))
      for(let i=end;i>=start;i--)b.lineTo(...edge(path[i],r))
      b.closePath();trace(c,b,color,border,w)
    }
    function vein(l,col,w,start=0,end=20){
      const b=new Path2D()
      b.moveTo(...edge(path[start],l))
      for(let i=start+1;i<=end;i++)b.lineTo(...edge(path[i],l))
      trace(c,b,null,col,w)
    }
    function hem(offset,w,color){
      const b=new Path2D()
      for(let i=0;i<=24;i++){
        const u=edge(path[20],i/12-1),q=path[20]
        b.lineTo(u[0]+offset*q.ny,u[1]-offset*q.nx)
      }
      trace(c,b,null,color,w)
    }
    const p=path[0],q=path[20]
    const silk=(...stops)=>gradient(c,p.x,p.y,q.x,q.y,stops)
    const teal=silk('#222246','#006574','#1c9290','#194163','#1eafa9','#295879')
    const fringe=silk('#793441','#ffd881','#a05e3b','#ffd689','#a64f42','#ffc14e')
    fold(-1,1,far?'#24153c':'#171b40',night,5)
    if(far){
      fold(-.36,.90,silk('#45173b','#a33746','#70233f','#ce5a48'))
      vein(.76,fringe,3.1)
      vein(0,'#48203b',4)
      hem(0,3.5,night);hem(3,1.9,'#ffb156')
      return
    }
    fold(-.89,.4,silk('#072237','#005262','#22234e','#09545f'))
    fold(-.62,-.17,teal)
    fold(.22,.85,silk('#45183b','#852744','#d9504b','#772845','#ef8256'))
    fold(.03,.43,'#0c2d43')
    vein(-.67,'#095864',3)
    vein(-.6,silk('#36948d','#77ffe0','#0c535c','#3ad5c1','#004952'),3.1)
    vein(-.45,'#72e7c199',1.6,2,15)
    vein(-.27,'#0c335593',3)
    vein(-.99,fringe,3.5)
    vein(.33,teal,5)
    vein(.4,fringe,2.7)
    vein(.88,fringe,3)
    for(let i=7;i<19;i+=2){
      const [x,y]=edge(path[i],-.82)
      stud(c,x,y,1.85,'#ffcd67')
    }
    vein(-.02,'#07152b',6,4,20)
    vein(.13,'#1c7793',4,6,20)
    vein(.21,'#0d3d54',4,10,20)
    vein(.50,'#e56250',2.6,7,17)
    vein(.79,'#ef8c65',3,12,20)
    hem(1,6,night);hem(3,3,fringe)
    const mark=path[16]
    c.save();c.translate(mark.x,mark.y)
    c.rotate(Math.atan2(mark.ny,mark.nx))
    trace(c,'M-8 -20Q4 -12 0 17Q12 -7 -8 -20Z','#ffe799',night,1.6)
    stud(c,1,-6,3,'#52ced4')
    c.restore()
  }

  function back(c,m){
    c.save();c.lineJoin='round'
    tail(c,m,1);tail(c,m,0)
    c.restore()
  }
  function front(c,m){
    const t=m.clock,turn=cap(abs(m.angle||0)),side=m.angle||0
    const away=side>0?turn:0
    c.save();c.lineJoin='round';c.lineCap='round'
    c.rotate(m.pitch||0)
    // The torso changes local facing halfway through a half turn.
    // Follow the pin in world space until the shoulder swings past it.
    if(m.flip)c.scale(-1,1)
    const profile=m.flip?2*turn*turn-1:1
    c.translate(m.swim?-29:m.flip?6-12*turn:-6,m.swim?-118:-103)
    const edge=gradient(c,-49,20,24,-22,['#87353e','#f4b254','#864037','#ffe9a3','#fe9758'])
    const silk=gradient(c,-34,-14,-5,25,['#291132','#41d0ba','#0b4d67','#22aeac','#19163c'])
    const stripe=gradient(c,-26,-22,3,27,['#204562','#96eed3','#22667b','#06465c'])
    // Across the back the fold spreads below the nape. The turn
    // exposes a short gold chain from the opposite side of the neck.
    if(turn>.05){
      c.save()
      c.scale(turn,1)
      if(away){
        trace(c,'M-56 -11Q-17 -28 18 -19L62 -10Q58 23 26 40L9 56Q-24 40 -56 -11Z',silk,night,3)
        trace(c,'M-42 7Q5 32 58 -5Q23 47 8 49Q-22 31 -42 7Z','#093748',edge,2.6)
        trace(c,'M-34 -6Q6 19 51 -8Q6 32 -34 -6Z',stripe)
        stud(c,11,35,5,'#ffb755')
        stud(c,11,35,3,'#0c7395')
      }else{
        trace(c,'M-37 -3Q-12 39 50 -4',null,night,5)
        trace(c,'M-37 -3Q-12 39 50 -4',null,edge,2.8)
        stud(c,49,-4,4,'#ffdc87')
      }
      c.restore()
    }
    c.translate((away?47:-39)*turn,-2*cap(m.reach||0))
    c.rotate(profile*(-.11+.048*sin(t*2.6)))
    c.scale(1-.22*turn,1-.12*cap(m.reach||0))
    c.save();c.scale(profile,1)
    // An interlocking fan, with the long feather nearest the hem.
    trace(c,'M21 -9Q0 -28 -28 -12Q-38 -5 -62 -2Q-49 15 -40 12L-49 38Q-27 35 -21 30L-25 45Q-7 40 5 23L20 16Z',silk,night,4)
    trace(c,'M13 -16Q-24 -24 -55 -4Q-20 -5 -13 1Q-2 -12 13 -16Z',stripe,edge,2)
    trace(c,'M-14 -6Q-37 1 -47 26Q-27 13 -14 -6Z','#0f344b',edge,2.4)
    trace(c,'M-9 -4Q-38 13 -35 31Q1 21 -9 -4Z',stripe,night,2.1)
    trace(c,'M20 -13Q-21 -16 -21 39Q13 23 20 -13Z',silk,edge,2.8)
    trace(c,'M-16 28Q0 15 3 -3',null,'#7ef9cd',2.3)
    c.restore()
    clasp(c,10*profile,-4,13,t)
    stud(c,9*profile,14,3.5,'#ffe791')
    c.restore()
  }
  return {back,front}
}
