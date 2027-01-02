/* The loft. Distances in stage px, velocities per second. Only fixed steps
   advance a clock. A pose can follow a distance, a time or an angle. */
'use strict';
function makeLoft(lib,emit=()=>{},makeActor=createActor) {
  const dt=1/120, W=2172*1.4, floor=903, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const ease=(t)=>{t=clamp(t,0,1);return t*t*(3-2*t)};
  const approach=(x,to,by)=>x+clamp(to-x,-by,by);
  const side=d=>d<0?'L':'R';
  const ledges=[{x:602,y:636,d:-1},{x:2434,y:539,d:1}];
  // The piers are in the back plane. A deliberate second press takes
  // purchase on an edge. Ordinary travel can still pass in front of it.
  const walls=[{x:602,d:-1,top:636},{x:2434,d:1,top:539},
    {x:912,d:1,top:511},{x:1014,d:-1,top:511},
    {x:2012,d:1,top:511},{x:2108,d:-1,top:511}];
  const lines=[[615,493],[880,424],[1293,413],[1556,485]].map(([x,len],i)=>({
    i,x:x*1.4,y:207.8,len,angle:0,w:0,tail:0,tailW:0
  }));
  const gears=[
    {name:'Measured',speed:316,lift:958,gravity:2170,control:1260,brake:2480,pump:1480},
    {name:'Stride',speed:398,lift:1040,gravity:2460,control:1740,brake:3100,pump:1810},
    {name:'Flight',speed:474,lift:1090,gravity:2540,control:2140,brake:3700,pump:2050}
  ];
  let gear=gears[1],t=0,tickNo=0,actor,jumpWas=false;
  const p={}, circuit={};
  // Subtract in ticks so a half-centisecond finish always rounds the same
  // way, regardless of how long the player spent on the starting blocks.
  const elapsed=start=>(tickNo-Math.round(start*120))/120;
  const sound=(e,a=.72)=>emit(e,a,clamp((p.x-W/2)/2200,-.6,.6));
  function still(facing=side(p.dir)){
    actor=makeActor(lib,696,facing,190);
    p.mode='ground';p.gait='walk';p.age=0;p.vx=p.vy=0;p.brake=-1;
  }
  function reset(low=false){
    for(const k in p)delete p[k];
    Object.assign(p,{x:low?160:163,y:low?floor:636,dir:1,on:low?-1:0,coyote:0,buffer:0,
      cool:0,drop:0,last:-1,grip:0,impact:0,phase:0,turn:0});
    for(const r of lines)r.angle=r.w=r.tail=r.tailW=0;
    Object.assign(circuit,{start:-1,from:low?-1:0,time:0,finish:0,contacts:0,wins:0,last:0,broken:0,lap:low?0:-1,turnAt:0,complete:0});
    jumpWas=false;still();p.chain=p.bestChain=0;clearAir();
  }
  function trail(on){
    // A clean traverse starts on departure. Rest and turn on the platform
    // as long as you want. The stone floor is always a route back.
    if(on===-1){
      if(circuit.start>=0)circuit.broken=t;
      if(circuit.turnAt)circuit.lap=-1;
      circuit.start=-1;circuit.from=-1;circuit.contacts=0;circuit.time=0;
      return;
    }
    // A lap begins from the tiles, with at least two linked bounds before
    // the high gallery. Only the way home has to stay clear of the floor.
    if(circuit.lap>0&&on===1&&!circuit.turnAt){
      if(p.bestChain>=2)circuit.turnAt=t;
      else circuit.lap=-1;
    }
    if(circuit.start>=0&&circuit.from===1-on){
      if(circuit.lap>0&&on===0&&circuit.turnAt&&!circuit.complete)
        circuit.complete=elapsed(circuit.lap);
      circuit.last=elapsed(circuit.start);circuit.finish=t;circuit.wins++;
      sound('finish',.92);
    }
    circuit.start=-1;circuit.from=on;
  }
  function depart(){
    if(p.on!==-1&&circuit.start<0){
      circuit.start=t;circuit.from=p.on;circuit.contacts=0;
    }
    p.on=-1;
  }
  function runner(phase=35){
    p.gait='run';p.brake=-1;p.phase=phase;p.age=0;p.mode='ground';
  }
  // Enter the existing distance clock with the weight on the trailing
  // foot. The combat departure shares the real brake, ledge and takeoff.
  function pushOff(dir,speed,phase){
    if(p.mode!=='ground')return;
    p.dir=dir;p.vx=speed*dir;runner(phase);
  }
  function stride(dx){
    const old=p.phase;
    p.phase=(p.phase+Math.abs(dx)/lib.pitch)%39;
    for(const f of [3,23])if((f-old+39)%39>0&&(f-old+39)%39<=Math.abs(dx)/lib.pitch)
      sound('step',.48+Math.min(.45,Math.abs(p.vx)/1000));
  }
  function ground(h,v,walk,analog){
    if(p.buffer>0){
      if(v>0&&p.on>=0){
        depart();clearAir();p.drop=.31;p.buffer=0;p.mode='air';p.age=0;p.vy=85;p.cut=true;p.y+=2;
        return;
      }
      p.mode='spring';p.age=0;p.buffer=0;p.running=Math.abs(p.vx)>110;
      if(h)p.dir=h;
      return;
    }
    if((p.x<=53&&h===-1||p.x>=W-53&&h===1)&&p.dir===h&&p.gait==='walk'&&actor.mode==='stand'&&actor.facing===side(h))return;
    if(p.gait==='walk'){
      const target=h?side(h):v<0?'B':v>0?'F':actor.goal;
      if(h&&!walk&&actor.facing===target&&actor.mode!=='turn'){
        p.dir=h;p.age=0;
        if(actor.mode==='walk'&&Math.abs(p.vx)>58){
          runner((actor.phase/66*39+1)%39);
        }else {p.gait='launch';p.launch=0}
      }else{
        const before=actor.phase;
        actor.x=696;
        // Only accelerate the choice of heading when a sprint is requested.
        for(let i=0;i<(h&&!walk?4:1);i++){
          actor.tick(target,h&&walk?clamp(analog*1.65,.38,1):0);
          if(actor.mode!=='turn'&&actor.mode!=='stop'&&actor.mode!=='short')break;
        }
        if(actor.facing==='L'||actor.facing==='R')p.dir=actor.facing==='L'?-1:1;
        const dx=actor.x-696;
        p.x+=dx;p.vx=p.vx*.78+dx/dt*.22;
        if(before!==actor.phase&&(actor.phase===3||actor.phase===36))sound('step',.31);
        return;
      }
    }
    if(p.gait==='pivot'){
      if(h===p.dir){p.turn=1-p.turn;p.dir=-p.dir}
      p.turn+=dt*8.6;
      p.vx=approach(p.vx,0,gear.brake*dt*1.72);p.x+=p.vx*dt;
      if(p.turn>=1){p.dir=-p.dir;still()}
      return;
    }
    if(h&&h!==p.dir){
      p.turn=0;p.gait='pivot';sound('skid',Math.min(1,Math.abs(p.vx)/420));return;
    }
    if(p.gait==='launch'){
      if(!h||walk){
        if(p.launch<.65){still();return}
        p.launch-=dt*80;
        p.x+=p.vx*dt;p.vx=approach(p.vx,0,dt*gear.brake);
        if(p.launch<=0)still();
        return;
      }
      const old=p.launch,rate=gear.speed/315.368852459;
      // Carry the partial tick into the loop so the last launch sample
      // cannot collapse the velocity when playback lands just shy of twelve.
      const next=old+dt*60*rate,extra=Math.max(0,next-12);
      p.launch=Math.min(12,next);
      const dx=(sumAt(p.launch)-sumAt(old)+extra*lib.pitch)*p.dir;
      p.x+=dx;p.vx=dx/dt;
      if(p.launch===12)runner(35+extra);
      return;
    }
    const target=h*(walk?128:gear.speed*(.65+.35*analog));
    const brake=h&&!walk?Math.abs(p.vx)>Math.abs(target)?740:2170:gear.brake;
    p.vx=approach(p.vx,target,dt*brake);
    if(!h){
      if(p.brake<0){
        const err=ph=>Math.abs(((ph-p.phase+58.5)%39)-19.5);
        const match=lib.brakes.reduce((a,b)=>err(a)<err(b)?a:b);
        p.stopPose=lib.brakes.indexOf(match);
        p.brake=0;
      }
      p.brake+=dt;
    }else p.brake=-1;
    const dx=p.vx*dt;p.x+=dx;
    if(h)stride(dx);
    if(!h?p.vx===0:walk&&Math.abs(p.vx)<=132)still();
  }
  const start=[0];
  for(const dx of lib.start)start.push(start.at(-1)+dx);
  function sumAt(n){const i=n|0;return start[i]+(n-i)*(lib.start[i]||0)}
  function clearAir(){
    p.twist=null;p.plant=null;
    p.off=null;p.reach=p.aimY=0;p.lipAim=null;p.launchKind='fall';p.vertical=false;p.chain=0;
  }
  function leap(h,kind='fall'){
    const chain=p.chain;
    clearAir();
    p.launchKind=kind;p.vertical=kind==='spring'&&!h;
    if(kind==='bound'){
      p.chain=chain+1;
      p.bestChain=Math.max(p.bestChain,p.chain);
    }
    depart();p.mode='air';p.age=0;p.buffer=p.coyote=0;p.cut=false;
    p.vy=-gear.lift;
    if(h){
      p.dir=h;
      p.vx=h*Math.max(h*p.vx,gear.speed*.42);
    }
    if(p.chain){
      // Convert a fraction of the stopped descent into an upward impulse.
      // A hop earns less than a full fall. No uncapped speed accumulation.
      p.vy=-Math.hypot(gear.lift,Math.min(gear.lift,p.impact*1300)*.627);
      p.vx=h*Math.max(Math.abs(p.vx),gear.speed*(1.14+.08*p.impact));
    }
    sound('jump',p.chain?.98:.68);
  }
  function land(on){
    p.impact=clamp(p.vy/1300,0,1);p.on=on;p.y=on<0?floor:ledges[on].y;
    p.vy=0;p.mode='land';p.age=0;p.coyote=0;
    p.rolling=Math.abs(p.vx)>185;
    if(p.rolling)p.dir=Math.sign(p.vx);
    p.strike=p.x;
    p.duration=p.rolling?clamp(46/Math.abs(p.vx),.075,.142):.139+.084*p.impact;
    sound('land',.23+.76*p.impact);trail(on);
  }
  function recover(h,walk){
    const run=h&&h===p.dir&&!walk;
    // One fresh press at the last 83 ms of descent or the first 58 ms on
    // the stone. The ordinary jump buffer remains useful outside this window.
    if(p.buffer>0&&p.age>=.025){
      const timely=p.buffer+p.age>=.125-10*dt-1e-8 && p.age<=7*dt+.0001;
      const bound=run&&p.rolling&&timely&&p.impact>.36&&h*p.vx>=gear.speed*.78;
      leap(h,bound?'bound':run?'drive':'spring');return;
    }
    p.vx=approach(p.vx,run?h*gear.speed:0,dt*(run?1520:gear.brake));
    p.x+=p.vx*dt;
    if(p.age>=p.duration||h&&(!run||!p.rolling)&&p.age>.082){
      p.chain=0;
      if(run)runner(9);
      else if(Math.abs(p.vx)>45){
        // A hand taken off the stick just before touchdown must not stop
        // a fast landing dead. Hand remaining velocity to the ground brake.
        runner(9);p.dir=Math.sign(p.vx);
      }else still();
    }
  }
  function contact(h,v,grip){
    if(p.vy>=0){
      for(const [i,l] of ledges.entries()){
        const dx=(p.x-l.x)*l.d, dy=p.y-l.y;
        if(p.drop<=0&&dx>=-6&&dy>=0&&dy-p.vy*dt<=.001){land(i);return}
        if(v<=0&&p.drop<=0&&(h===l.d||grip&&!h)&&dx>=-61&&dx<=55&&dy>0&&dy<=196){
          // A shallow miss is a vault, a deep one is a true two-hand catch.
          p.mode='hang';p.vx=p.vy=0;p.age=0;p.dir=l.d;p.edge=i;
          p.x=l.x-l.d*36;p.y=l.y+184;p.at=clamp((189-dy)/108,0,1.45);clearAir();
          p.coyote=0;sound('ledge');return;
        }
      }
      if(p.y>=floor){land(-1);return}
    }
    p.reach=p.aimY=0;p.lipAim=null;
    // At the crest of a jump from underneath, get the hands up before
    // contact. Never drag the simulation to the edge or steer the jump.
    if(v<=0&&p.drop<=0&&p.vy<=0&&p.vy>-338){
      for(const l of ledges){
        if(h!==l.d&&!(grip&&!h))continue;
        const time=-p.vy/gear.gravity;
        const dx=(p.x+p.vx*time-l.x)*l.d,dy=p.y-p.vy*p.vy/(2*gear.gravity)-l.y;
        if(dx>=-64&&dx<=58&&dy>0&&dy<=197)
          p.lipAim={l,dy,u:ease(1-time/.137)};
      }
    }
    if(!grip)return;
    // Re-open a hand to reclaim the line. Holding forward and reaching
    // for the next one must never snag the line she just left.
    const fresh=tickNo>p.gripAt+1;
    p.gripAt=tickNo;
    if(fresh){
      p.openAt=tickNo-1;
      if(h!==p.departDir)p.regrip=tickNo;
    }
    for(const r of lines){
      const same=r.i===p.last;
      const freeTicks=tickNo-p.thrown;
      if(same){
        const turning=h===-p.departDir&&p.dir===h;
        const reaches=p.regrip>p.thrown&&tickNo-p.regrip<21;
        const blocked=p.cool>0||p.block&&p.vx*h>0&&p.departDir===h;
        if(freeTicks<20||blocked&&!turning&&!reaches)continue;
      }
      const ca=Math.cos(r.angle),sa=Math.sin(r.angle);
      const rx=p.x+p.dir*26-r.x, ry=p.y-181-r.y;
      const returning=same&&freeTicks*dt<=p.age+.0001;
      let len=clamp(rx*sa+ry*ca,92,r.len-45);
      if(returning){
        // A returning line can be tilted forty degrees or more. Project
        // the hand of the first loaded pose onto that moving line from
        // the incoming reach. Do not pull the athlete toward the catch.
        const [u,wristY]=lib.support[lib.clips[side(p.dir)+'swing'][0]];
        const a=.72*r.angle, cs=Math.cos(a),sn=Math.sin(a);
        const armX=u*cs+wristY*sn, armY=wristY*cs-u*sn;
        const x=p.x+p.dir*27-armX-r.x, y=p.y-95-armY-r.y;
        const along=x*sa+y*ca, ahead=sa*y-ca*x;
        len=clamp(along,92,r.len-45);
        if(Math.abs(along-len)>11||Math.abs(ahead)>11){
          const distance=Math.hypot(along-len,ahead);
          const closing=Math.abs(p.vx*ca-p.vy*sa-r.w*(len+89));
          // Unfold the reach after the turn has resolved. A returning
          // wrist rises or falls a little with the inclination of the line.
          if(p.twist!=null||distance>=62+closing*.137)p.openAt=tickNo;
          else{
            const extension=Math.min(1,(tickNo-p.openAt)*dt*9);
            p.reach=clamp(1-(distance-31)/(34+closing*.137),.01,extension);
            p.aimY=clamp((len-along)*ca-ahead*sa,-8,8)*ease((p.reach-.35)/.65);
          }
          continue;
        }
        // Within a palm's width, keep the knot she left.
        if(Math.abs(len-p.lastGrip)<7)len=p.lastGrip;
      }
      const closing=(p.vx-r.w*len*ca)*p.dir;
      if(!returning){
        const gap=(len*sa-rx)*p.dir, rise=ry-len*ca;
        if(closing>15&&gap>22&&gap<35+closing*.138&&Math.abs(rise)<112){
          p.reach=clamp(1-(gap-32)/(closing*.138),.01,1);
          // Ease the reach down to the knot at the end stop.
          p.aimY=clamp(-rise,-25,25)*ease((p.reach-.22)/.72);
        }
        if(Math.abs(gap)>34||Math.abs(rise)>46)continue;
      }
      p.mode='rope';p.line=r.i;p.grip=len;p.age=0;p.coyote=0;p.haul=0;p.pull=0;
      p.pump=0;p.reach=0;p.startX=p.x;p.startY=p.y;p.recatch=returning;
      // Capture the tangent. The loose line carries a little angular
      // momentum of its own into the returning hand.
      const tangent=(p.vx*ca-p.vy*sa)/(len+89)*.96;
      const lineMass=.048*(r.len/(len+89))**2;
      r.w=clamp(returning?(tangent+lineMass*r.w)/(1+lineMass):tangent,-3.9,3.9);
      const load=clamp((Math.abs(p.vx*sa+p.vy*ca)+Math.abs(closing)*.34)/980,0,1);
      clearAir();p.vx=p.vy=0;circuit.contacts|=1<<r.i;
      sound('catch',.24+.75*load);return;
    }
  }
  function takeWall(h,v){
    if(p.buffer<=0||p.coyote>0||p.age<.106||p.drop>0||p.y>floor-Math.max(80,p.vy*.125+21)||v>0||p.usedWall)return false;
    for(const w of walls){
      const gap=(w.x-p.x)*w.d;
      if(gap<25||gap>81||p.y<w.top+90||p.vx*w.d<88)continue;
      const carry=Math.abs(p.vx);
      clearAir();p.usedWall=true;p.buffer=p.coyote=0;
      p.plant={x:p.x,face:w.d,wall:w.x,speed:carry,up:v<0};
      p.mode='wall';p.age=0;p.vx=0;p.vy=0;p.dir=w.d;
      sound('wall',clamp(.3+carry/800,.4,1));return true;
    }
    return false;
  }
  function bank(h,v){
    const a=p.plant;
    a.up=v<0||a.up;
    p.x=a.x+(a.wall-59*a.face-a.x)*ease(p.age/.082);
    if(p.age<.092)return;
    p.dir=-a.face;
    const wide=h===p.dir;
    const speed=gear.speed*(a.up?.58:wide?1.19:.9)+Math.min(127,a.speed*.16);
    p.vx=p.dir*speed;p.vy=-gear.lift*(a.up?1.12:.93);
    p.mode='air';p.launchKind='bank';p.age=0;p.cut=true;p.buffer=0;
    p.twist=a.face;sound('jump',.86);
  }
  function air(h,v,held,grip){
    if(takeWall(h,v))return;
    if(p.buffer>0&&p.coyote>0){
      if(p.off){
        // Forgive letting the shoulder button go a fraction before the
        // jump. Give the same kick as on the line, even on a descending arc.
        const d=h||p.dir;
        p.vx=clamp(p.vx+d*142,-871,871);
        if(h&&h*p.vx>=0)p.vx=h*Math.max(gear.speed*.8,h*p.vx);
        p.vy=clamp(p.vy-678,-1080,-448);
        p.off.kick=true;p.vertical=false;p.buffer=p.coyote=0;sound('release',.99);
      }else leap(h,'drive');
    }
    const reversing=h&&p.vx*h<0;
    if(!held&&p.vy<0&&!p.cut){p.vy=Math.max(-492,p.vy*.49);p.cut=true}
    if(h&&h*p.vx<gear.speed)p.vx=approach(p.vx,h*gear.speed,gear.control*dt*(reversing?1.28:.94));
    else p.vx=approach(p.vx,h*gear.speed,dt*(h?110:534));
    if(Math.abs(p.vx)>=180)p.vertical=false;
    // Look through the turn a fraction before the feet reverse. If the
    // player changes their mind again, unwind the same painted arc.
    if(h&&p.dir!==h&&p.vx*h>-gear.speed*.26&&p.twist==null)p.twist=p.dir;
    if(h&&p.dir!==h&&p.vx*h>42){
      p.dir=h;
      if(p.off){p.off=null;p.coyote=0}
    }
    if(p.twist!=null){
      const to=h||p.dir;
      p.twist=approach(p.twist,to,dt*12.4);
      if(p.twist===p.dir&&to===p.dir)p.twist=null;
    }
    p.vy=Math.min(1550,p.vy+gear.gravity*(p.vy>95?1.18:Math.abs(p.vy)<95?.84:1)*dt);
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.y<278){p.y=278;p.vy=Math.max(0,p.vy)}
    contact(h,v,grip);
  }
  function lip(h,v){
    const l=ledges[p.edge];
    if(p.mode==='hang'){
      if(v>0||p.buffer>0&&h===-p.dir){
        p.mode='air';p.age=0;p.drop=.24;
        if(p.buffer>0&&v<=0){p.y=l.y+134;p.vx=h*gear.speed;leap(h)}
        else {p.vy=55;p.buffer=0;p.cut=true}
        return;
      }
      if(p.buffer>0||v<0||p.age>.12&&h===p.dir){
        p.mode='mantle';p.age=0;p.buffer=0;sound('pull');
      }
      return;
    }
    // Preserve the last weight transfer even with forward held. A queued
    // jump accelerates the rise, so it leaves on the first supported tick.
    const rise=p.at>3.83&&(p.buffer>0||h===l.d);
    p.at=Math.min(5,p.at+dt*(rise?10.1:p.at>=3?6.6:7.25)*(h===p.dir?1.15:1));
    p.x=l.x+l.d*(-36+ease(p.at/4)*94);p.y=l.y+184*(1-ease(p.at/3));
    if(p.at>=5||p.at>4.91&&(p.buffer>0||h===l.d)){
      p.x=l.x+l.d*57;p.y=l.y;p.on=p.edge;trail(p.on);still();
      if(h===p.dir){p.vx=h*143;runner(29)}
    }
  }
  function pendulum(r,h,occupied,change=0){
    const radius=occupied?p.grip+89:r.len*.685;
    const drive=occupied?gear.pump*h*Math.cos(r.angle):0;
    const drag=occupied?.38:1.64;
    r.w+=dt*((drive-1870*Math.sin(r.angle))/radius-r.w*drag);
    // Keep angular momentum through a pull. Include the athlete's
    // spread and the uniformly distributed rope in the inertia.
    if(change){
      const fixed=55*55+.048*r.len*r.len;
      r.w*=((radius-change)**2+fixed)/(radius*radius+fixed);
    }
    r.w=clamp(r.w,-Math.min(3.95,870/radius),Math.min(3.95,870/radius));
    r.angle+=dt*r.w;
    if(Math.abs(r.angle)>1.17){
      r.angle=Math.sign(r.angle)*1.17;
      if(r.angle*r.w>0)r.w*=-.22;
    }
    // A free tail lags a change in tension. The upper stretch remains taut.
    r.tailW+=dt*(41*(r.angle*.36-r.tail)-9*r.tailW-2.5*r.w);
    r.tail+=r.tailW*dt;
  }
  function rope(h,v,grip){
    const r=lines[p.line];
    const old=p.grip;
    const lift=ease((p.age-.125)/.075);
    p.grip=clamp(old+v*lift*154*dt,92,r.len-45);
    const delta=p.grip-old;
    if(delta!==0){
      const prev=p.haul;
      p.haul=(p.haul-delta/99+1)%1;
      if(Math.abs(p.haul-prev)>.5)sound('climb',delta<0?.65:.38);
    }else if(p.haul>.001){
      p.haul=approach(p.haul,p.haul>.5?1:0,dt*2.05)%1;
    }
    p.pull=approach(p.pull,delta||p.haul?1:0,dt*6);
    pendulum(r,h,true,delta);
    if(p.age>.18&&(r.angle-r.w*dt)*r.angle<=0&&Math.abs(r.w)>.38)
      sound('creak',clamp(Math.abs(r.w)*(p.grip+89)/790,.12,1));
    const sa=Math.sin(r.angle),ca=Math.cos(r.angle);
    const hoist=v&&p.age>.035||p.haul||p.pull>.1;
    p.pump=approach(p.pump,hoist?0:clamp((sa*.59+r.w*.133)*p.dir,-.89,.88),dt*(hoist?8:4.3));
    const blend=ease(p.age/.087);
    p.x=p.startX+(r.x+(p.grip+79)*sa-21*p.dir*ca-p.startX)*blend;
    p.y=p.startY+(r.y+(p.grip+79)*ca+108-p.startY)*blend;
    const kick=p.buffer>0;
    if(!grip||kick){
      const from=picture(),[mx,my]=lib.support[from.id];
      const cx=Math.cos(from.rot),sy=Math.sin(from.rot);
      const originX=from.x+mx*cx-my*sy,originY=from.y+mx*sy+my*cx;
      p.mode='air';p.age=0;p.coyote=kick?0:.085;
      p.last=p.line;p.block=true;p.departDir=h||p.dir;p.cool=.32;p.buffer=0;p.cut=true;
      p.thrown=p.gripAt=p.openAt=tickNo;p.lastGrip=p.grip;p.recatch=false;
      const facing=p.dir;
      const speed=(p.grip+89)*r.w;
      const direction=h||Math.sign(speed)||p.dir;
      p.vx=clamp(ca*speed+(kick?direction*142:0),-871,871);
      if(kick&&h&&h*p.vx>=0)p.vx=h*Math.max(gear.speed*.8,h*p.vx);
      p.vy=clamp(-sa*speed-(kick?678:0),-1080,kick?-448:650);
      const brace=kick&&h*speed<0;
      if(brace){
        // Bracing against the line turns some incoming travel into height.
        // For distance, let the swing come back under her before kicking.
        const load=Math.min(-speed*h,870);
        p.vx=h*gear.speed*(.8-.4*ease(load/820));
        p.vy=clamp(-sa*speed*.72-Math.hypot(678,load*.58),-1080,-448);
        // Short grabs up by the beam need a shallower push.
        p.vy=Math.max(p.vy,-Math.sqrt(2*gear.gravity*Math.max(1,p.y-304)));
        r.w=clamp(r.w-h*(Math.abs(p.vx)+load*.1)*.31/(p.grip+89),-3.95,3.95);
      }
      p.dir=Math.abs(p.vx)>35?Math.sign(p.vx):direction;
      p.y=Math.max(278,p.y-13);
      // Keep the painted centre moving along the tangent when the hand
      // stops being the pivot. Only a ground jump can be shortened by letting go.
      const next=lines[p.line+p.dir];
      const span=next?((next.x+Math.sin(next.angle)*Math.min(next.len-45,p.grip)-p.x)*p.dir-57)/
        Math.max(150,Math.abs(p.vx)-18):Infinity;
      p.vertical=!kick&&Math.abs(speed)<160;
      p.off={turn:facing!==p.dir,brace,drop:p.vertical,dx:originX-p.x,dy:originY-p.y,angle:from.rot,span:clamp(span,.175,.56),
        onward:!!next&&span>0&&span<.73,kick};
      sound('release',kick?.99:.21+.48*Math.abs(speed)/870);
    }
  }
  function knots(r){
    const held=p.mode==='rope'&&p.line===r.i;
    const joint=held?p.grip:r.len*.72;
    let x=r.x,y=r.y,pts=[{x,y}];
    for(const [length,free] of [[joint,false],[r.len-joint,true]]){
      const n=Math.ceil(length/14);
      for(let j=0;j<n;j++){
        const u=(j+.5)/n,ang=free?r.angle+(r.tail-r.angle)*ease(u):r.angle;
        x+=Math.sin(ang)*length/n;y+=Math.cos(ang)*length/n;pts.push({x,y});
      }
    }
    return pts;
  }
  function tick({x=0,y=0,jump=false,grip=false,walk=false,plant=0,advance=0,roll=0}={}){
    const a=Math.abs(x),h=a>.22?Math.sign(x):0,v=Math.abs(y)>.48?Math.sign(y):0;
    t=++tickNo/120;p.age+=dt;
    if(circuit.lap===0&&(h||jump))circuit.lap=t;
    if(a<.65&&h)walk=true;
    for(const k of ['buffer','cool','drop','coyote'])if(p[k]>0)p[k]-=dt;
    if(jump&&!jumpWas)p.buffer=.125;
    jumpWas=jump;
    if(circuit.start>=0)circuit.time=elapsed(circuit.start);
    for(const r of lines)if(p.mode!=='rope'||p.line!==r.i)pendulum(r,0,false);
    if(!grip&&p.cool<=0||p.mode==='ground'||p.mode==='land')p.block=false;
    switch(p.mode){
      case 'ground':
        if(plant){
          // The planted foot takes the new load. Use the same ledge,
          // buffer and boundary tests as an ordinary stride.
          if(p.gait!=='walk'||actor.mode!=='stand'||side(plant)!==actor.facing)still(side(plant));
          p.dir=plant;p.x+=advance;p.vx=roll;
        }else ground(h,v,walk,a);
        break;
      case 'land':recover(h,walk);break;
      case 'spring':
        p.x+=p.vx*dt;
        if(p.age>=.033)leap(h,p.running?'drive':'spring');
        break;
      case 'air':air(h,v,jump,grip);break;
      case 'hang':case 'mantle':lip(h,v);break;
      case 'wall':bank(h,v);break;
      case 'rope':
        rope(h,v,grip);
        if(p.mode==='air'&&p.off?.turn)p.twist=-p.dir;
        break;
    }
    if(p.mode==='rope'||p.mode==='ground'||p.mode==='land'||p.mode==='hang')p.usedWall=false;
    if((p.mode==='ground'||p.mode==='land')&&p.on!==-1){
      const l=ledges[p.on];
      if((p.x-l.x)*l.d<-9){
        depart();clearAir();p.mode='air';p.age=0;p.coyote=.1;p.vy=80;p.cut=true;
      }
    }
    if(p.x<53||p.x>W-53){
      p.x=clamp(p.x,53,W-53);
      if(p.vx*(p.x-W/2)>0)p.vx=0;
      if(p.mode==='ground'&&p.gait!=='pivot'&&p.gait!=='walk')still();
    }

  }
  function picture(){
    const s=side(p.dir);
    function pose(id,x=p.x,y=p.y,rot=0){return {id,x,y,rot}}
    function cel(seq,i,x,y,rot){
      const arr=lib.clips[s+seq];
      return pose(arr[clamp(Math.round(i),0,arr.length-1)],x,y,rot);
    }
    if(p.mode==='ground'){
      if(p.gait==='walk')return pose(actor.image);
      if(p.gait==='pivot'){
        const arc=lib.routes[s+'F'],out=lib.routes[side(-p.dir)+'F'];
        return pose(p.turn<.5?arc[Math.round(p.turn*24)]:out[Math.round((1-p.turn)*24)]);
      }
      if(p.gait==='launch')return cel('run',39+Math.min(10,Math.floor(p.launch)));
      if(p.brake>=0)return cel('brake',9*p.stopPose+clamp(Math.floor(p.brake*77),0,8));
      return cel('run',Math.round(p.phase)%39);
    }
    // Keep the mass under gravity through a change of exposure. When she's
    // holding something the hand takes over, and on the floor it's the sole.
    function balanced(seq,i,X=0,Y=-99,r=0){
      const f=cel(seq,i);
      const [cx,cy]=lib.support[f.id],cos=Math.cos(r),sin=Math.sin(r);
      return pose(f.id,p.x+X-cx*cos+cy*sin,p.y+Y-cx*sin-cy*cos,r);
    }
    if(p.mode==='wall'){
      const f=balanced('bank',8*ease(p.age/.082),0,-98);
      return f;
    }
    if(p.mode==='spring'){
      const n=p.age/.033;
      return p.running?cel('drive',n*4):cel('spring',n*8);
    }
    if(p.mode==='land'){
      const time=clamp(p.age/p.duration,0,1);
      if(p.rolling){
        // The sole travels under her by one foot and a half before it
        // leaves. Prefer distance, with a time limit if she slows to a halt.
        const pass=clamp(Math.abs(p.x-p.strike)/46,0,1);
        const k=12*(.6*time+.4*pass);
        const f=cel('stepIn',k);
        const toe=lib.support[f.id][3];
        f.x+=clamp(p.strike+p.dir*48-toe-p.x,-8,8)*(1-ease((time-.68)/.32));
        return f;
      }
      return p.vertical?cel('quiet',16*time):cel('brace',20*time);
    }
    if(p.mode==='air'){
      const vy=p.vy, t=p.age,off=p.off;
      const edge=ledges.find(l=>(p.x-l.x)*l.d>=-6&&l.y>=p.y);
      const gap=(edge?edge.y:floor)-p.y;
      const until=(distance)=> (Math.sqrt(vy*vy+2*gear.gravity*1.18*Math.max(0,distance))-vy)/(gear.gravity*1.18);
      const left=until(gap);
      const arrival=clamp(1-left/.13,0,1);
      if(p.twist!=null&&left>.068&&!p.lipAim&&p.reach<.56){
        // One set of drawings through front view. Replay backwards for
        // the opposite turn to keep the gold clasp on her anatomical left.
        const free=off?1-ease(t/.118):0;
        return balanced('wheel',(p.twist+1)*8,(off?.dx||0)*free,-99+((off?.dy||0)+99)*free,(off?.angle||0)*free);
      }
      if(p.lipAim&&!p.reach&&p.lipAim.l.d===p.dir){
        const {l,dy,u}=p.lipAim;
        const n=clamp((189-dy)/108,0,1.45);
        const handX=l.x-l.d*(31-15*Math.min(1,n));
        const handY=l.y+74-36*n;
        const x=(handX-p.x)*u, y=-99+(handY-p.y+99)*u;
        if(u>.87)return balanced('lift',Math.max(0,8*n-1),x,y);
        return balanced('reach',12*u,x,y);
      }
      if(off){
        // Hands open high while the feet still lead. Uncurl only when
        // approaching stone. For a transfer bring the knees up, then reach.
        const span=off.span,cast=off.onward?Math.min(.109,.32*span):.101;
        const free=1-ease(t/.139);
        const dx=off.dx*free,dy=-99+(off.dy+99)*free,turn=off.angle*free;
        if(off.drop&&!off.kick){
          // Leaving a quiet line, open the palms and let the feet fall
          // straight down. The last key shares the standing jump's toes.
          const weight=ease(t/.214);
          if(t<.214&&left>.085)
            return balanced('drop',12*weight,dx,dy,turn);
          if(p.vertical)return cel('plumb',32+8*arrival);
          if(p.reach>0)return balanced('reach',12*ease(p.reach),p.dir*(4+23*ease(p.reach)),-95+p.aimY);
          return balanced('settle',8*arrival,-4*p.dir*arrival,-99+6*arrival);
        }
        if(t<cast&&left>.09)
          return balanced('cast',8*t/cast,dx,dy,turn);
        if(off.onward&&t<span+.065&&(left>.075||p.reach)){
          const phase=clamp((t-cast)/(span-cast),0,1);
          const u=Math.max(phase,p.reach>0?.58+.42*p.reach:0);
          const extend=ease((u-.64)/.36);
          const x=dx+27*p.dir*extend;
          if(u<.76)return balanced('tuck',clamp(23*u/.76,0,23),x,dy+5*extend+p.aimY,turn);
          return balanced('reach',4+8*ease((u-.76)/.24),x,dy+5*extend+p.aimY,turn);
        }
        if(t<.53||!off.onward&&vy>0){
          const u=clamp((t-cast)/.207,0,1);
          const k=Math.max(16*u,20*arrival);
          return balanced('open',k,dx-4*p.dir*arrival,dy+6*arrival,turn);
        }
      }
      if(p.reach>0)return balanced('reach',12*ease(p.reach),p.dir*(4+23*ease(p.reach)),-95+p.aimY);
      if(p.vertical){
        const i=t<.106?16*t/.106:vy<0?16+8*ease(1+vy/(gear.lift*.7)):24+8*ease(vy/610)+8*arrival;
        return cel('plumb',i);
      }
      if(t<.138&&p.launchKind!=='fall'){
        const rise=ease(t/.126);
        if(p.launchKind==='bound'&&t<.05)return cel('skip',t*160);
        return balanced('drive',4+16*rise,0,-86-18*rise);
      }
      if(vy>0&&arrival>0)return balanced('settle',8*arrival,-4*p.dir*arrival,-99+6*arrival);
      const frame=vy<0?4+9*clamp((vy+gear.lift*.7)/(gear.lift*.7),0,1):13+7*clamp(vy/583,0,1);
      return balanced('flight',frame);
    }
    if(p.mode==='rope'){
      const r=lines[p.line],x=r.x+Math.sin(r.angle)*p.grip,y=r.y+Math.cos(r.angle)*p.grip;
      if(p.pull>.06){
        const i=24*p.haul;
        // Grip moves up one handspan during the recovery stroke.
        const dy=clamp((i<16?i/16:(24-i)/8),0,1)*50;
        return cel('haul',i,x+dy*Math.sin(r.angle),y+dy*Math.cos(r.angle),-r.angle*.78);
      }
      const k=clamp((p.age/.215)*19,0,24);
      return cel('swing',Math.min(k,clamp(12+11*p.pump,0,24)),x,y,-r.angle*.72);
    }
    const l=ledges[p.edge];
    const advance=6+ease((p.at-1.9)/1.4)*41+ease((p.at-3.5)/1.5)*10;
    if(p.at<=1)return cel('lift',8*p.at,l.x+l.d*advance,l.y);
    if(p.at<2){
      const k=16*(p.at-1);
      const f=cel('press',k,l.x+l.d*advance,l.y);
      // Small registration changes through the deliberately held palms.
      // Spread the residual over the four frames around the switch.
      const dy=lib.support[f.id][1],expected=38-64*(p.at-1);
      f.y+=clamp(expected-dy,-6,6);
      return f;
    }
    if(p.at>=4){
      const f=cel('rise',16*(p.at-4),l.x+l.d*advance,l.y);
      const offset=lib.support[f.id][0];
      f.x+=l.d*(-30*(1-ease((p.at-4)*1.32)))-offset;
      return f;
    }
    return cel('vault',8*(p.at-2),l.x+l.d*advance,l.y);
  }
  reset();
  return {p,circuit,lines,ledges,gears,reset,pushOff,tick,picture,knots,floor,W,
    get clock(){return t},get gear(){return gear},pace(i){gear=gears[i]||gear}};
}
if(typeof module!=='undefined')module.exports=makeLoft;
