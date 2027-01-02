// The Red Plume. One clock in ticks, with both fencers suspended on contact.
// Inputs are still collected during the stop. No wall-clock cooldowns.
'use strict';
function makeSteel(loft,lib,emit=()=>{}){
  const blade=typeof module==='undefined'?wardenBlade:require('./warden.js');
  const {p,floor,W}=loft, clamp=(x,l,r)=>Math.min(r,Math.max(l,x));
  const s={},w={},fx=[];
  const pace={high:72,mid:51,low:62},power={mid:.5,low:.73,high:1};
  const feet=()=>p.mode==='ground'||p.mode==='land';
  const gap=()=>Math.abs(w.x-p.x),direction=()=>Math.sign(w.x-p.x)||p.dir;
  const sound=(name,power,x=p.x)=>emit(name,power,clamp((x-p.x)/560,-.83,.83));
  const strokes=[
    // wind-up, last contact, chain from, release, lunge in stage pixels
    [14,21,28,43,31],[20,29,36,54,36],[28,37,54,66,52]
  ];
  let mind;
  function reset(duel=false,round=0){
    mind=duel&&round===3?(typeof module==='undefined'?wardenWits:require('./wits.js'))():null;
    fx.length=0;
    for(const k in s)delete s[k];
    Object.assign(s,{duel,round,started:false,hp:3,guard:2,lock:0,t:0,watch:0,
      out:null,passing:0,volte:false,measure:0,stepSpeed:0,opening:false,armed:false,carry:0,wing:null,action:'',age:0,stun:0,freeze:0,attack:0,cover:0,evade:0,
      chain:0,link:0,inv:0,breath:0,riposte:0,rearm:0,cool:0,ready:0,
      push:0,stamp:0,flights:0,parries:0,slips:0,blocked:0,hits:0,
      rebound:0,ends:0,win:0,old:{},tip:'',endTip:0});
    Object.assign(w,{x:1730,y:floor,hp:7,dir:-1,phase:0,pose:'idle',
      count:0,yieldStep:0,feint:null,age:0,wait:0,shove:0,open:0,step:0,active:false,fast:false});
    if(duel){p.x=1265;loft.circuit.lap=-1}
  }
  function tell(t,d=128){s.tip=t;s.endTip=s.t+d}
  function action(k,d=p.dir){
    s.action=k;s.dir=d;s.age=0;s.spent=false;
    if(k!==''){
      s.ready=104;s.out=null;s.wing=null;
      if(k==='cut'||k==='cover')s.armed=true;
      else s.armed=false;
    }
  }
  function impact(kind,x,y,d,ticks,size=1){
    fx.push({kind,x,y,d,life:0,size,n:s.watch});
    s.freeze=ticks;
    s.kick=kind==='parry'?4.5:kind==='break'?5:kind==='hit'?2.7:kind==='hurt'?5:1.3;
    s.stamp=s.watch;
    sound(kind,size,x);
  }
  function set(k){
    w.pose=k;w.age=w.phase=w.yieldStep=0;w.active=false;
  }
  function command(k,fast=false,feint=null){
    set(k);w.dir=-direction();w.fast=fast;
    w.wind=pace[k]-(fast?11:0)-(w.hp<4?4:0);
    // In the last bout the same shoulder can show a false high line.
    // Only a committed blow gets the glint or the ratchet cue.
    w.count++;
    if(feint){w.feint=feint;w.wind=64;return}
    if(s.round===2&&!fast&&w.count%5===1){
      w.feint=k==='low'?'mid':'low';w.pose='high';w.wind=64;return;
    }
    w.feint=null;
    sound('windup',power[k],w.x);
  }
  function stepFoe(){
    w.x+=w.shove;w.shove*=.865;
    w.age++;
    const dist=gap(),toward=-direction(),alt=floor-p.y;
    if(s.win){
      if(s.win>0){
        if(w.pose!=='yield')set('yield');
        w.phase=Math.min(1,w.age/48);
      }else{
        if(w.pose!=='idle')set('idle');
        w.phase=(w.age%160)/160;
      }
      return;
    }
    if(!s.started){w.phase=(w.age%160)/160;return}
    if(w.yieldStep){
      if(!mind.retreat(w)){
        const [line,feint]=mind.reply();
        command(line,true,feint);
      }else if(!w.open&&!w.age)sound('step',.9,w.x);
      return;
    }
    if(w.open>0){
      w.open--;
      if(w.pose==='hurt')w.phase=Math.min(1,w.age/Math.max(30,w.open+w.age));
      else w.phase=Math.min(1,w.phase+.009);
      if(!w.open){set('brace');w.wait=17;w.dir=toward}
      return;
    }
    if(pace[w.pose]){
      if(w.feint&&w.age>=32){
        const cut=w.feint;
        command(cut,true);
        return;
      }
      const b=w.wind;
      w.phase=w.age<=b?w.age*.5/b:
        w.age<=b+10?.5+(w.age-b)*.01:.6+(w.age-b-10)*.4/44;
      // The point commits ahead of the body. No correction after the glint.
      if(w.age<b-24&&dist>184)w.x+=w.dir*Math.min(1.7,(dist-184)/8);
      if(w.age>=b-24&&w.age<=b+4){
        const target=w.pose==='mid'?171:w.pose==='low'?153:144;
        const rate=w.pose==='mid'?6:4.3;
        if((p.x-w.x)*w.dir>target)w.x+=w.dir*Math.min(rate,dist-target);
      }
      if(w.age===b-8)sound('cut',power[w.pose],w.x);
      if(w.age>=b+54){
        if(!w.fast&&(w.hp<=4||s.round>0)&&dist<196&&alt<135&&(s.round>0||w.pose!=='high')&&w.dir===toward){
          command(w.pose==='mid'?'low':'high',true);
        }else{set('brace');w.wait=w.hp>3?26:13}
      }
      return;
    }
    w.dir=toward;
    if(w.wait>0){w.wait--;w.phase=Math.min(1,w.age/14);return}
    if(alt>207&&dist<110){
      if(w.pose!=='brace')set('brace');
      w.phase=Math.min(1,w.age/16);return;
    }
    if(dist>202){
      if(w.pose!=='run')set('run');
      const move=(w.hp>3?218:263)/120;
      w.x+=toward*move;
      w.step+=move;
      w.phase=(w.step%135)/135;
      return;
    }
    if(mind){
      const [line,feint]=alt>86?['high']:mind.call();
      command(line,false,feint);
      return;
    }
    const type=alt>86?'high':s.guard===0?'mid':
      ['mid','low','high','low','mid','high'][(w.count+s.round*2)%6];
    command(type);
  }
  function hurt(){
    s.hp--;s.inv=86;s.stun=41;s.guard=2;s.breath=0;
    s.passing=s.link=s.riposte=s.attack=s.cover=s.evade=0;s.push=w.dir*9;
    action('hurt',-w.dir);
    impact('hurt',p.x-w.dir*14,p.y-91,w.dir,8,1);
    tell(w.pose==='low'?'Jump the low sweep, or meet it with a fresh guard.':
         w.pose==='high'?'The high cut breaks a held guard. Catch it late or step through.':
         'Wait for his point to move. A fresh guard turns the thrust.');
    if(!s.hp)s.win=-1;
  }
  function enemySteel(){
    const segment=blade(w);
    if(!segment||w.active||s.inv||s.win||w.open)return;
    // Intersect the entire painted cutting edge and its approach to the
    // hilt with her body. The pressing distance also covers a shield bind.
    const [,ay,bx,by]=segment,near=(p.x-w.x)*w.dir;
    const cross=w.pose==='low'?63:50;
    const onEdge=clamp((near-cross-(segment[0]-w.x)*w.dir)/((bx-segment[0])*w.dir),0,1);
    const height=ay+(by-ay)*onEdge;
    if(near<0||near>(bx-w.x)*w.dir+26||p.y<Math.min(ay,by)-4||p.y-173>Math.max(ay,by)+8)return;
    if(s.action==='slip'&&s.age>=4&&s.age<=27&&w.pose!=='low'){
      mind?.saw('slip');
      w.active=true;s.slips++;s.link=26;s.chain=1;s.passing=39;s.passDir=s.dir;
      tell('Under his guard. Cut as you pass him.',66);return;
    }
    w.active=true;
    if(s.action==='cover'&&s.dir===-w.dir){
      if(s.fresh&&s.age<16){
        mind?.saw('parry');
        s.measure=s.stepSpeed=0;s.parries++;s.riposte=46;s.guard=2;s.breath=0;s.rearm=0;
        s.bind={...w};
        impact('parry',p.x+cross*s.dir,height,-w.dir,9,1);
        w.shove=w.dir*-2;set('hurt');w.open=77;
        s.age=14;tell('His sword is wide. Thrust now.',53);return;
      }
      if(w.pose!=='high'&&s.guard>0){
        mind?.saw('block');
        s.guard--;s.breath=220;s.push=w.dir*5;s.lock=16;s.blocked++;
        impact('block',p.x+cross*s.dir,height,w.dir,4,.85);
        tell(s.guard?'One more block before your grip gives out.':'Guard spent. Step away or parry.',105);return;
      }
    }
    hurt();
  }
  function strike(){
    s.attack=0;
    const airborne=p.mode==='air'||p.mode==='rope';
    const dir=s.duel&&feet()&&(gap()<216||s.riposte)?direction():p.dir;
    if(airborne){
      action(s.down?'plunge':'air',s.h||p.dir);
      s.flights++;
      s.charged=Math.abs(p.vx)>386||p.mode==='rope'||!!p.off;
      s.link=0;
    }else{
      const speed=Math.max(0,p.vx*dir);
      const moving=p.gait==='run'&&speed>115;
      const naked=!s.armed||s.out?.folding;
      action('cut',dir);
      s.answer=s.riposte>0;s.riposte=0;
      // Only a clean evasion through the live blade can earn the turning
      // cut. A slip away or into a wall keeps its ordinary facing.
      s.volte=!!s.passing&&dir===-s.passDir&&s.duel&&gap()<215&&!s.answer;
      s.passing=0;
      s.index=s.volte?1:s.answer||!s.link?0:s.chain;
      s.motion=strokes[s.index];s.link=0;
      // Feet decide how we approach the draw. At the end of a step
      // they are already extended, so the hands lead the change.
      s.take=0;
      s.draw=naked&&!s.index&&!s.answer;
      if(s.draw){
        if(moving){
          const err=i=>Math.abs(((p.phase-i+58.5)%39)-19.5);
          s.take=[2,8,14,21,28,34].reduce((a,b)=>err(a)<err(b)?a:b);
        }
        sound('draw',1);
      }
      if(s.volte)s.carry=0;
      if(!s.index)s.carry=s.answer?0:Math.min(speed,loft.gear.speed);
      s.lunge=s.motion[4]+(s.answer?21:Math.min(speed/15,20));
      s.follow=s.carry>115&&s.h===dir;
      if(s.follow&&s.index===0)s.lunge-=15;
    }
  }
  function ourSteel(){
    const ground=s.action==='cut',down=s.action==='plunge',a=s.age;
    if(!ground&&!down&&s.action!=='air')return;
    const [start,end]=ground?s.motion:down?[16,90]:[10,29];
    if(a===start-6)sound('cut',ground?[.5,.73,1][s.index]:down?1:.73);
    if(s.spent||a<start||a>end||!s.duel||s.win)return;
    const dx=(w.x-p.x)*s.dir,alt=floor-p.y;
    let reach=ground?[134,112,121][s.index]:down?37:107;
    if(down&&a<24)reach=74;
    if(dx<(down?(a<24?7:-37):-12)||dx>reach+36||alt>(down?(a<24?155:186):ground?56:a<16?68:149))return;
    const behind=(p.x-w.x)*w.dir<0;
    const open=w.open>0||w.phase>.60&&pace[w.pose]||behind;
    const crown=!ground&&alt>=83&&p.vy>0;
    const heavy=ground&&s.index===2;
    const edge=clamp(dx-25,0,reach);
    const x=p.x+s.dir*edge;
    const y=floor-(crown?178:ground&&s.answer?121:ground&&s.index===1?(a<23?53:133):heavy?106:118);
    s.spent=true;
    if(!open&&!crown&&!heavy){
      impact('block',x,y,-s.dir,4,.82);s.push=-s.dir*2.2;
      if(!pace[w.pose]){set('brace');w.wait=6}
      tell('His shield is set. Draw him out or get above him.',83);return;
    }
    const breaks=heavy&&!open;
    const loss=breaks?1:ground?s.answer||heavy?2:1:crown&&s.charged?2:1;
    s.hits++;w.hp=Math.max(0,w.hp-loss);
    set('hurt');w.open=heavy?36:ground?49:59;
    // After the first bout he can step back out of a second cut.
    // A rising cut on its own, a slip or a strike from above still works.
    if(crown)mind?.saw('helm');
    if(mind&&ground&&s.index===1&&w.hp&&mind.yieldTo(w,s.dir,W)){
      tell('He gives a step. Wait for the glint or go over him.',95);
    }else if(s.round>0&&ground&&s.index===1){
      w.open=32;
      w.shove=s.dir*12;
    }else w.shove=s.dir*(heavy?10:3.4);
    impact(heavy||crown?'break':'hit',x,y,s.dir,heavy||crown?9:6,loss===2?1:.77);
    if(crown&&down){
      s.struck=picture();
      // Steel on the crown returns a fraction of the fall. Direct the
      // rebound. Reopening a hand can take the very next rope.
      p.vx=s.h*(loft.gear.speed+Math.min(385,p.vy*.395));
      p.vy=-Math.min(1150,897+p.vy*.27);
      p.off=null;p.age=0;p.cut=true;p.last=-1;p.cool=0;s.free=13;
      s.rebound++;s.link=26;s.chain=1;action('');s.flights=0;
      tell('Take the rope on the rebound.',80);
    }
    if(!w.hp){s.win=1;set('yield');sound('finish',.91)}
  }
  // The hand can be closing the guard while the locomotor is already
  // running. A rail, leap, change of mind or new attack takes precedence.
  function departBlade(index,dir){
    const quick=s.h===dir&&(!s.duel||s.win||direction()!==dir||gap()>142);
    if(quick){
      const v=Math.min(loft.gear.speed,Math.max(s.carry*.84,loft.gear.speed*.58));
      const lead=index===1?13:0;
      // The end of 'fold' is the actual 28th sample of the run. Back out
      // the expected distance, advancing the phase normally from here.
      const span=16+lead;
      const approach=Math.max(0,loft.gear.speed-v)/2170;
      const dist=loft.gear.speed*span/120-(loft.gear.speed-v)*approach*.5;
      loft.pushOff(dir,v,28-dist/lib.pitch);
      s.out={dir,index,start:s.t,span,lead,x:p.x,folding:true};
      s.armed=false;
      if(!lead)sound('sheathe',1);
    }else if(!s.h){
      s.out={dir,index,start:s.t,span:index===1?19:15,folding:false};
      s.armed=true;
    }else s.armed=false;
    s.carry=0;
  }
  function choose(u){
    const a=s.age;
    if(s.action==='hurt'&&!s.stun)action('');
    if(s.action==='cut'){
      const [,last,link,end]=s.motion;
      if(a===link&&s.index<2){s.chain=s.index+1;s.link=37}
      if(a>=end||a>=link&&(s.link&&s.attack||s.h||u.jump||p.buffer>0||s.evade||s.cover)||
         a>last+1&&s.index!==2&&(s.evade||s.cover)){
        action('');
        if(!s.cover&&!s.evade&&(u.jump||p.buffer>0)){
          // Trade the overhead for a jump. Spring and the rope still own
          // the flight. No scripted displacement and no extra air strike.
          if(s.index===1){
            s.wing={start:s.t,dir:s.dir,kind:'rise'};
            s.armed=false;
            if(s.h===s.dir)loft.pushOff(s.dir,Math.max(.72*loft.gear.speed,s.carry),13);
            sound('sheathe',.73);
          }else{
            departBlade(s.index,s.dir);
            s.wing={start:s.t,dir:s.dir,kind:'low'};
          }
        }else if(!s.cover&&!s.evade&&!s.attack)departBlade(s.index,s.dir);
      }
    }
    if(s.action==='slip'&&(a>=39||a>=26&&(s.attack||u.jump||s.cover)))action('');
    if(s.action==='cover'&&!s.lock&&(s.attack||s.evade||u.jump||!u.guard&&a>=16))action('');
    if(s.action==='air'&&a>=39||s.action==='plunge'&&a>=91)action('');
    if(s.action||s.stun)return;
    if(p.mode==='ground'&&!u.jump){
      const dir=s.duel&&gap()<270?direction():s.h||p.dir;
      if(s.evade&&!s.cool){
        s.passing=s.evade=0;s.cool=61;action('slip',s.h||dir);sound('dodge',.82);return;
      }
      if(s.attack)strike();
      else if(u.guard||s.cover){
        // Pick the facing once, before any back step. Releasing and
        // pressing again can turn to meet someone on the other side.
        s.opening=!s.armed;
        if(s.opening)sound('draw',.68);
        s.measure=s.stepSpeed=0;
        action('cover',s.duel&&!s.win?direction():p.dir);s.fresh=s.cover>0&&!s.rearm;
        if(s.fresh)s.rearm=34;
        s.cover=0;
      }
    }else if((p.mode==='rope'||p.mode==='air')&&s.attack&&s.flights<1)strike();
  }
  // In guard the feet never pass each other. The first half of a
  // 52-pixel step opens her stance and the second closes it. Travel is
  // signed, so reversing halfway through sends the lifted foot back.
  function fence(u){
    s.ready=104;
    const axis=s.h?s.h*clamp((Math.abs(u.x)-.16)/.7,.27,1):0;
    const bound=!!(s.lock||s.riposte&&s.riposte>39);
    const wanted=bound?0:axis*(axis*s.dir>0?140:123)/120;
    const v=s.stepSpeed=bound?0:s.stepSpeed+clamp(wanted-s.stepSpeed,-.22,.22);
    let shift=v;
    if(s.duel&&!s.win&&v*direction()>0)
      shift=direction()*Math.min(Math.abs(v),Math.max(0,gap()-127));
    return clamp(p.x+shift,53,W-53)-p.x;
  }
  function cadence(travel){
    const before=s.measure;
    const moved=travel*s.dir;
    if(!moved){
      // A short check can land either in a closed or an open stance.
      // Finishing the gesture cannot move her across an edge.
      const near=Math.round(before/26)*26;
      s.measure=before+clamp(near-before,-1.75,1.75);
    }else s.measure+=moved;
    if(Math.floor((before+.01)/26)!==Math.floor((s.measure+.01)/26)
        &&Math.abs(s.measure-before)>.1&&s.t-(s.beat||-20)>13){
      sound('step',.34);s.beat=s.t;
    }
    s.measure=(s.measure+52)%52;
  }
  function tick(u={}){
    const edge=k=>u[k]&&!s.old[k];
    s.watch++;
    for(let i=fx.length-1;i>=0;i--)if(++fx[i].life>48)fx.splice(i,1);
    if(edge('attack')){
      // One new press buys one link, never a held repeat. A clean tap on
      // the first impact must survive both hit stop and the long rise.
      s.attack=s.action==='cut'&&s.index<2?Math.max(20,s.motion[2]-s.age+1):20;
      s.down=u.y>.48;
    }
    if(edge('guard'))s.cover=10;
    if(edge('slip'))s.evade=13;
    if(edge('jump'))s.spring=true;
    s.old={...u};
    if(s.freeze){s.freeze--;return}
    s.bind=s.struck=null;
    if(s.spring){u={...u,jump:true};s.spring=false}
    s.h=Math.abs(u.x)>.22?Math.sign(u.x):0;
    if(!s.started&&(s.h||u.jump||u.attack||u.guard||u.slip||u.grip))s.started=true;
    s.t++;s.age++;
    if(s.win){
      s.ends++;stepFoe();
      if(s.win<0){
        loft.tick({});
        return;
      }
    }
    for(const key of ['passing','stun','lock','inv','ready','link','free','cool','rearm','riposte'])if(s[key])s[key]--;
    if(s.breath&&s.action!=='cover'&&!--s.breath)s.guard=2;
    if(feet()||p.mode==='rope'||p.mode==='wall')s.flights=0;
    if(s.out){
      const n=s.t-s.out.start;
      if(n>=s.out.span||p.mode!=='ground'||s.h&&s.out.dir!==s.h||s.out.folding&&!s.h)
        s.out=null;
      else if(s.out.lead&&n===s.out.lead)sound('sheathe',1);
    }
    choose(u);
    if(!s.action&&s.armed&&p.mode==='ground'&&!s.out){
      if(s.h||u.jump||Math.abs(u.y)>.48){
        if(s.h===p.dir&&!s.link&&!u.jump&&p.gait==='walk'&&(!s.duel||gap()>151||direction()!==p.dir))
          departBlade(0,p.dir);
        else if(!s.duel||gap()>122||s.h!==direction()||u.jump)s.armed=false;
      }else if(!s.ready&&!(s.duel&&!s.win&&gap()<440)){
        s.out={index:-1,dir:p.dir,start:s.t,span:24,folding:false};
        s.armed=false;sound('sheathe',.5);
      }
    }
    for(const key of ['attack','cover','evade'])if(s[key])s[key]--;
    const a=s.age,k=s.action;
    let use=u;
    const flight=k==='plunge'||k==='air';
    if(flight){
      use={...u,grip:false};
      if(p.mode==='air'&&k==='plunge'&&a===13){p.vy=Math.max(870,p.vy);p.cut=true}
      if(a>=18&&u.grip&&k==='air'){
        use=u;action('');
        s.wing={start:s.t,dir:s.dir,kind:'reach'};
        sound('sheathe',1);
      }
    }else if(k){
      let travel=0;
      if(k==='cut'){
        // Shift the body while the foot moves. The second stroke has
        // almost no stride until the heel lifts. The overhead steps BEFORE
        // contact, leaving the lead sole on its tile for the downswing.
        const at=[4,21,1][s.index],width=[13,14,16][s.index];
        const length=s.lunge*(s.index===1?.65:1);
        if(a>=at&&a<at+width)
          travel=length*Math.sin(Math.PI*(a-at+.5)/width)*Math.sin(Math.PI/(2*width));
        if(a===[14,32,16][s.index])sound('step',[.64,.42,.87][s.index]);
        if(s.follow){
          // Pay for the lunge with the speed we brought in. A released
          // stick brakes the next cut. The Warden still holds his ground.
          if(s.h!==s.dir){s.follow=false;s.carry=0}
          else{
            const lead=s.index===0?Math.max(0,1-a/15):0;
            const follow=s.index===1?clamp((a-24)/12,0,1):s.index===2?clamp((13-a)/13,0,1):0;
            travel+=s.carry*(lead+.54*follow)/120;
          }
        }
        if(s.duel&&!s.win&&(w.x-p.x)*s.dir>=0)travel=Math.min(travel,Math.max(0,gap()-132));
      }else if(k==='cover')travel=s.dir*fence(u);
      else if(k==='slip'){
        travel=a<=31?10.35*Math.sin(Math.PI*a/32):0;
        // Complete the pass low, before the point turns back. Nothing
        // carries her through a sweep, or gives a missed slip extra reach.
        if(s.passing&&s.dir===-w.dir&&a<=30&&a>=15){
          const left=120-(p.x-w.x)*s.dir;
          travel=Math.min(Math.max(0,left),travel+7.6);
        }
      }
      use={x:0,plant:s.dir,advance:travel*s.dir,
        roll:k==='cut'&&s.follow?s.dir*Math.min(loft.gear.speed,travel*120):0,jump:!!u.jump&&
        (k==='slip'&&a>=19||k==='cut'&&a>=s.motion[2]-11)};
    }
    if(s.duel&&!s.win)stepFoe();
    if(Math.abs(s.push)>.05){p.x+=s.push;s.push*=.85}
    const before=p.x-w.x;
    if(s.duel&&!s.win&&!k&&p.mode==='ground'&&p.on===-1&&gap()<121&&s.h===direction()&&!u.jump)
      use={...use,plant:s.h};
    if(s.free)use={...use,grip:false};
    loft.tick(use);
    if(k==='cover'&&feet())cadence(use.advance||0);
    if(s.wing&&(p.mode!=='spring'&&p.mode!=='air'||p.dir!==s.wing.dir||s.t-s.wing.start>=18||
       p.lipAim||p.reach>.06||p.twist!=null))s.wing=null;
    if(k&&k!=='hurt'&&(flight?p.mode!=='air':!feet())){
      if(flight&&feet()){s.chain=1;s.link=41}
      action('');
    }
    if(!feet()){s.passing=0;s.out=null;s.armed=false;s.carry=0}
    if(s.duel){
      w.x=clamp(w.x,84,W-84);
      // At ground level two bodies hold their distance. A committed slip
      // trades places with him, as can a jump over the shoulder.
      if(!s.win&&k!=='slip'&&feet()&&p.on<0&&gap()<120){
        const d=Math.sign(before)||w.dir;
        // Take up the gap over several ticks when landing beside or
        // sliding under him. Never teleport to a fixed combat spacing.
        const amount=clamp(120-before*d,0,6);
        const x=clamp(w.x+before+amount*d,53,W-53);
        const carry=x-(w.x+before+amount*d);
        p.x=x;
        w.x=clamp(w.x+carry,84,W-84);
      }
    }
    ourSteel();
    if(s.duel)enemySteel();
  }
  function picture(){
    if(s.struck)return s.struck;
    const a=s.age;
    function pose(seq,index,dir=s.dir,flying=false){
      const id=lib.clips[(dir<0?'L':'R')+seq][index];
      const [x,y,sole]=lib.support[id];
      if(flying){
        const u=p.off?clamp(1-a/13,0,1):0;
        return {id,x:p.x-x+(p.off?.dx||0)*u,y:p.y-y-95+((p.off?.dy||0)+95)*u};
      }
      // The third cut steps over its own shadow. Follow the toe into
      // the plant, then keep it against the tile as the sword rolls over.
      let height=0,shift=0;
      if(seq==='high'){
        height=13*Math.sin(Math.PI*clamp(a/15,0,1));
        if(index>=12)shift=([61,62,63,64,65,65,65,54,54,56,58,60,63,64,65,67,68,66,65,63,61][index-12]-61)*-1;
      }
      if(seq==='sweep'&&index<=16)
        shift=[0,1,3,5,7,6,4,3,2,2,2,3,4,4,4,4,4][index];
      if(seq==='fold'&&s.out&&!s.out.lead){
        const toe=[61,56,50,45,39,32,25,18,11,10,9,8,7][index];
        const load=clamp((12-index)/4,0,1);
        shift=clamp(61-toe-(p.x-s.out.x)*dir,-10,10)*load;
      }
      return {id,x:p.x+dir*shift,y:p.y-sole-height};
    }
    if(s.action==='hurt'&&feet())return pose('parry',s.win<0&&a>=19?12:8);
    if(s.action==='cover'){
      // The contact overrides the step for the actual bind. An uncommitted
      // feint never pulls her blade to a false target.
      if(s.bind?.pose==='low'||!w.feint&&w.pose==='low'&&w.phase>.43&&w.phase<.61)return pose('join',24);
      if(s.bind||s.lock)return pose('bind',8);
      if(s.riposte>39)return pose('bind',8);
      if(s.opening&&a===9)return pose('bind',4);
      if(s.opening&&a<9)
        return chooseFrame('present',[[0,0],[2,4],[4,8],[6,12],[8,16],[10,20]]);
      if(s.stepSpeed||s.measure!==0){
        const step=s.measure*32/52, i=Math.round(step);
        // Small whole-exposure registration derived from the sole
        // contacts in pack.py, then compensate for frame rounding.
        const mark=lib.fencing[s.dir<0?'L':'R'][i];
        const obj=pose('march',i);
        obj.x+=s.dir*(mark+(i-step)*52/32);
        return obj;
      }
      if(!s.opening&&a<9)return pose('bind',Math.max(0,4-Math.floor(a/2)));
      return pose('march',0);
    }
    if(s.action==='slip')return pose('slip',a<4?0:a<7?1:a<10?3:a<14?4:a<28?8:12);
    if(s.action==='air'||s.action==='plunge'){
      const down=s.action==='plunge';
      if(!down&&a>=32)return pose('castOff',8,s.dir,true);
      const i=a<4?0:a<7?4:a<10?8: a<16?Math.min(12,8+a-9):
        a<21?16+(a-16):down&&a>=23?24:20;
      return pose('cutAir',i,s.dir,true);
    }
    // Exposure numbers, not controller time. The changing gaps put
    // anticipation on the hilt, speed through contact and weight on the foot.
    function chooseFrame(seq,beats,time=a,dir=s.dir){
      for(let j=1;j<beats.length;j++){
        const [end,i]=beats[j];
        if(time>end)continue;
        const [start,k]=beats[j-1];
        return pose(seq,Math.round(k+(i-k)*clamp((time-start)/(end-start),0,1)),dir);
      }
      return pose(seq,beats.at(-1)[1],dir);
    }
    if(s.action==='cut'){
      if(s.index===0){
        // A parry already put the hand high. Roll the point forward
        // above his shield, then lower it into the normal rising cut.
        if(s.answer)return chooseFrame('returnPoint',[[0,0],[3,4],[5,8],
          [7,12],[9,16],[14,20],[20,20],[23,24],[27,28]]);
        if(s.draw&&a<14){
          if(!s.take){
            if(a>=12)return pose('join',12);
            return chooseFrame('standingDraw',[[0,0],[5,5],[7,8],[9,12],[12,16]]);
          }
          const entry=s.take===2||s.take===21?8:s.take===14||s.take===34?4:0;
          if(a<4)return pose('take'+s.take,a);
          return chooseFrame('runningDraw',[[4,entry],[7,8],[9,12],[11,12],[14,16]]);
        }
        if(a<14)return pose('join',a<2?0:a<4?4:a<6?5:a<8?8:a<10?9:a<12?12:15);
        return chooseFrame('runningDraw',[[14,16],[20,16],[27,20]]);
      }
      if(s.volte&&s.index===1)
        return chooseFrame('volte',[[0,0],[4,4],[10,8],[15,12],[20,12],[24,16],[29,20],[35,24]]);
      if(s.index===1)return chooseFrame('sweep',[[0,0],[7,4],[14,8],[17,8],[20,12],[23,16],[28,20],[35,24]]);
      return chooseFrame('high',[[0,0],[5,4],[11,8],[15,12],[19,16],[21,16],[24,20],[26,24],[28,28],[36,28],[44,32]]);
    }
    if(s.wing){
      const n=s.t-s.wing.start;
      if(s.wing.kind==='rise'){
        if(n<4)return pose('sweep',24);
        const i=n<10?Math.min(4,n-4):8;
        return pose('castOff',i,s.dir,true);
      }
      if(s.wing.kind==='reach'&&n<7)return pose('castOff',8,s.dir,true);
      if(s.wing.kind==='low'&&n<9){
        if(n<4)return pose('fold',n);
        return pose('fold',n,s.dir,true);
      }
    }
    if(p.mode==='ground'&&s.out){
      const {index,dir,start,lead,folding}=s.out,n=s.t-start;
      if(index===-1)return chooseFrame('standingDraw',[[0,20],[4,16],[9,12],[14,8],[20,0]],n,dir);
      if(index===1&&(!folding||n<lead)){
        if(!folding&&n>=12)return pose('foil',0,dir);
        return chooseFrame('retrace',[[0,0],[5,8],[8,12],[12,16]],n,dir);
      }
      if(!folding)return chooseFrame('guarded',[[0,0],[7,4],[10,8],[14,12]],n,dir);
      if(p.gait==='run'&&p.brake<0)
        return chooseFrame('fold',[[0,index===1?3:0],[5,4],[9,8],[16,12]],n-lead,dir);
    }
    if(p.mode==='ground'&&s.armed&&Math.abs(p.vx)<5&&p.gait==='walk')
      return pose(s.riposte?'parry':'foil',0,s.duel&&gap()<486?direction():p.dir);
    return loft.picture();
  }
  reset();
  return {s,foe:w,fx,tick,picture,reset};
}
if(typeof module!=='undefined')module.exports=makeSteel;
