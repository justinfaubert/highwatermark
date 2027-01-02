// Santa Liria • the training ropes. Arc length is the material coordinate.
// A helical strand, flax nap and a worn iron annulus in the light of the
// west arch. The paint is sampled once. Only the spline moves each frame.
const drawRig=(()=>{
  const TAU=Math.PI*2,S=3,width=24,repeat=384;
  const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
  const ramp=(l,h,v)=>{const t=clamp((v-l)/(h-l));return t*t*(3-2*t)};
  const fract=x=>x-Math.floor(x), sq=x=>x*x;
  const palette=(s)=>s.split(' ').map(x=>[0,2,4].map(i=>parseInt(x.slice(i,i+2),16)));
  const hemp=palette('210f21 431b1c 6f331d 944827 b05d2d cd7635 e8994a f8b764 ffdb87 fff1ad fffbd7'),
        red=palette('240e22 470e1b 6c0b13 910e11 b20f0a d7220e ec3b15 ff6422 ff8c36 ffd17e fff6bf'),
        iron=palette('130d1d 211629 322438 403349 51475b 635b6d 817481 a29496 cab5ab ebd1ac fff3dc'),
        rim=palette('180c18 371821 5e2920 87371a ac521d cd7727 e59932 f8bc57 ffdb7a fff4ad fffff2');
  function paint(w,h,start,shader){
    const c=document.createElement('canvas');
    c.width=w*S;c.height=h*S;
    const g=c.getContext('2d'), im=g.createImageData(c.width,c.height),p=im.data;
    let i=0, state=3449;
    for(let v=0;v<c.height;v++)for(let u=0;u<c.width;u++,i+=4){
      state=(Math.imul(1664525,state)+1013904223)>>>0;
      const n=state/4294967296-.5;
      const hit=shader((u+.5)/S-w*.5,(v+.5)/S+start,n);
      if(!hit)continue;
      const [colors,light,alpha]=hit;
      const t=clamp(light,0,.999)*10, k=t|0,a=colors[k],b=colors[k+1];
      for(let j=0;j<3;j++)p[i+j]=a[j]+(b[j]-a[j])*(t-k);
      p[i+3]=255*clamp(alpha);
    }
    g.putImageData(im,0,0);
    return c;
  }
  function strand(x,s,n){
    const u=x/5.5;
    if(u>1.72||u< -1.2)return;
    // A three-strand lay, cut across by gold fibres spun in the opposite direction.
    const arc=Math.asin(clamp(u,-1,1));
    const z=s*(TAU/repeat),lay=z*31/TAU+arc*3/TAU+.017*Math.sin(3*z)+.014*Math.sin(10*z);
    const q=fract(lay),coil=Math.sin(q*Math.PI);
    const thread=Math.cos(9*arc-56*z+.59*Math.sin(7*arc+29*z));
    const fibre=Math.sin(15*arc-22*z+thread*.24+Math.sin(z*4+arc*3));
    const nap=.074*thread+.139*n+.035*Math.sin(3*z+arc)+fibre*.032;
    const d=Math.abs(x)-(5.09-.42*Math.cos(6.28*(s*31/repeat+Math.sign(x)*.72))+.05*thread+n*.26);
    const alpha=ramp(.92,.12,d);
    if(!alpha)return x>0?[iron,0,.17*ramp(4,0,d)]:null;
    const gloss=Math.exp(-sq((u+.62)/.37)), glint=Math.exp(-sq((q-.31)/.19));
    const diffuse=.38-.201*u+.089*coil+.10*gloss;
    const shine=glint*(.095+.25*gloss)+.081*Math.cos(q*Math.PI)+.11*ramp(-.69,-.94,u);
    const dark=ramp(.26,.69,q)*ramp(1,.91,q);
    const light=(diffuse+shine+nap)*ramp(-.18,.53,coil)*ramp(.48,-.5,d)+dark*.055;

    return [hemp,light,alpha];
  }
  function endpiece(variant){
    return paint(width,46,-46,(x,y,n)=>{
      // Split the stalk into tapered bunches beyond the whipping.
      const s=x*.13;
      if(y> -12.5+.47*Math.sin(s*3)){
        const t=clamp((y+13)/13);
        const v=x/(1+.38*Math.sin(Math.PI*.78*t)), k=clamp(Math.round(v/2.18),-2,2);
        const b=v-k*2.18+.31*Math.sin(k+y*.45)+.11*n;
        const r=1.22-.20*t+.18*n;
        const tip=.46+.94*(1+Math.sin(k*3.8))+.68*Math.cos(6*v);
        const edge=Math.max((Math.abs(b)-r)*1.8,y+tip+.47*sq(b));
        if(edge>.8)return;
        return [hemp,(.55-.27*b-.07*k+n*.23)*ramp(.02,.29,t)*ramp(.48,-.38,edge),ramp(.78,.16,edge)];
      }
      const phase=(y+44)/5.24+.07*Math.sin(y*.38+s*3)+.099*s*Math.sin(y*.59)-.122*(1-s*s);
      const turn=Math.floor(phase);
      if(turn<0||turn>5)return;
      const v=fract(phase)-.5;
      const r=(turn===0?6.92:7.52)+.33*Math.sin(2.7*turn);
      const d=Math.max(Math.abs(x)-r+2.85*v*v,Math.abs(v)*5.24-3.21);
      const gleam=Math.exp(-sq((s+.33)*3)-sq((v+.13)*7));
      const t=.47-.23*s+.13*Math.cos(v*5.4)+.05*Math.sin(x*1.68+phase*3)+.195*n+.41*gleam;
      return [turn===0||!variant?hemp:red,(t-.48*v)*ramp(.7,-1.4,d),ramp(.58,.08,d)];
    });
  }
  function tackle(){
    return paint(40,45,-40,(x,y,n)=>{
      const a=Math.abs(x);
      // Loft painting already supplies the plate. Centre this shackle
      // on its lower rivet, nine units below the centre of the timber.
      const strap=Math.hypot(a,Math.max(y+26,-35-y,0));
      if(strap<5.1){
        const bolt=Math.hypot(x,y+35);
        if(bolt<2.93){
          const gleam=1-Math.hypot(x+.87,y+36)/3;
          return [y< -35?rim:iron,gleam+.07*n+.18*ramp(2.42,2.84,bolt),1];
        }
        const light=.275+.12*n-.017*x+.23*ramp(2.4,4,strap)-.53*ramp(4,5,strap)+.09*Math.sin(y*.36);
        return [iron,light,1];
      }
      const dx=x,dy=y+12,r=Math.hypot(dx,dy),distance=Math.abs(r-11.63);
      if(distance>4.4)return;
      const angle=Math.atan2(dy,dx);
      const wear=Math.sin(25*angle)*.045+Math.sin(12*angle)*.039+n*.18;
      const streak=Math.exp(-sq((r-11.63+.95*Math.sin(angle+.56))/.68));
      const polished=dy>-.24*dx+wear*7+2;
      const l=(polished ? .532 : .31)-dx*.009-.079*distance+wear+streak*.24+.48*Math.pow(Math.cos(angle+2.5),30);
      return [polished?rim:iron,l*ramp(3.46,2.2,distance),ramp(4.18,3.44,distance)];
    });
  }
  function splice(){
    return paint(width,20,-8,(x,y,n)=>{
      const u=x/5.7,v=y<0?y/6:0;
      const d=Math.hypot(u,v);
      if(d>1.2)return;
      const t=fract(x*.21+y*.08+.18*Math.sin(y*.69));
      const l=.46-.28*u-.23*v+n*.19+.18*Math.sin(t*TAU);
      return [hemp,l*ramp(1,.76,d),ramp(1.13,.92,d)*ramp(11,4,y)];
    });
  }
  let bank;
  // Optional distances are for drawing a short length of lay across a
  // grip. In that pass leave the eye, seizings and loose end untouched.
  return function drawRig(g,points,time,variant=0,start,end){
    if(points.length<2)return;
    if(!bank)bank={braid:paint(width,repeat+8,-4,strand),tail:[endpiece(0),endpiece(1)],eye:tackle(),top:splice()};
    const partial=start!==undefined||end!==undefined;
    const root=points[0], n=points.length, arc=new Float64Array(n);
    for(let i=1;i<n;i++)arc[i]=arc[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);
    const length=arc[n-1];
    start=Math.max(0,start??0);
    end=Math.min(length,end??length);
    if(!(end>start))return;
    const pose=g.getTransform();
    g.save();
    g.imageSmoothingEnabled=true;
    g.imageSmoothingQuality='low';
    if(!partial)g.drawImage(bank.eye,root.x-20,root.y-40,40,45);
    function set(x,y,tx,ty){
      g.setTransform(
        pose.a*ty-pose.c*tx,pose.b*ty-pose.d*tx,pose.a*tx+pose.c*ty,pose.b*tx+pose.d*ty,
        pose.a*x+pose.c*y+pose.e,pose.b*x+pose.d*y+pose.f);
    }
    const tail=bank.tail[variant&1];
    let x=root.x,y=root.y,s=0;
    function span(px,py,to){
      const dx=px-x,dy=py-y,d=Math.hypot(dx,dy);
      if(d>.005&&to>s+.005&&to>start&&s<end){
        set(x,y,dx/d,dy/d);
        const a=Math.max(s-1.04,start), b=Math.min(to+1.04,end), k=d/(to-s);
        // The source braid repeats with matching guard rows. Knots never
        // restart it, although the angle of the supporting chord changes.
        const stop=partial?b:Math.min(b,length-11);
        for(let u=a;u<stop;){
          const q=u%repeat,h=Math.min(stop-u,repeat+1-q);
          g.drawImage(bank.braid,0,(q+4)*S,width*S,h*S,-width/2,(u-s)*k,width,h*k);
          u+=h;
        }
        if(!partial&&b>length-46){
          const top=Math.max(a,length-46);
          g.drawImage(tail,0,(top-length+46)*S,width*S,(b-top)*S,-width/2,(top-s)*k,width,(b-top)*k);
        }
      }
      x=px;y=py;s=to;
    }
    // Round a kink across a fraction of each adjacent link. A fifty-degree
    // change over 15 px then stays within one pixel of the contact point.
    for(let i=1;i<n;i++){
      const p=points[i];
      if(i<n-1){
        const l=arc[i]-arc[i-1],r=arc[i+1]-arc[i];
        if(l>.1&&r>.1){
          const a=points[i-1],b=points[i+1];
          const ux=(p.x-a.x)/l,uy=(p.y-a.y)/l,vx=(b.x-p.x)/r,vy=(b.y-p.y)/r;
          if(ux*vx+uy*vy<.965){
            const f=.28*Math.min(l,r,16);
            span(p.x-f*ux,p.y-f*uy,arc[i]-f);
            span(p.x+f*(vx-9*ux)/16,p.y+f*(vy-9*uy)/16,arc[i]-.5*f);
            span(p.x+.25*f*(vx-ux),p.y+.25*f*(vy-uy),arc[i]);
            span(p.x+f*(9*vx-ux)/16,p.y+f*(9*vy-uy)/16,arc[i]+.5*f);
            span(p.x+f*vx,p.y+f*vy,arc[i]+f);
            continue;
          }
        }
      }
      span(p.x,p.y,arc[i]);
    }
    if(!partial){
      const dx=points[1].x-root.x,dy=points[1].y-root.y,l=arc[1];
      if(l>.025){
        set(root.x,root.y,dx/l,dy/l);
        g.drawImage(bank.top,-width/2,-8,width,20);
      }
    }
    g.restore();
  };
})();
