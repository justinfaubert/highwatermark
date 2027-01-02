// Pressure and release on the Arsenal. The line, tide, vents and NPCs
// keep ticking while Celia balances. Only her own movement is taken over.
const landfall=(()=>{
  const {sin,max,exp,sign,round}=Math, E=settle01
  const post=339,paving=1160,cap=1098
  // The room is declared later in the script. Keep its fixed handholds
  // separate from this little landing, which exists only with this art.
  const edges=()=>banks('arsenal')
  const crown=[post-25,post+25,cap]
  const present=()=>onDock()&&atlas&&livingCelia()
  let atlas,drum,action,fall,turnAtEdge,exit=-1,brass=-1,cool=0
  function load(folio,drawings){
    atlas=drawings
    const tile=document.createElement('canvas');tile.width=82;tile.height=83
    const q=tile.getContext('2d');q.imageSmoothingQuality='high'
    q.drawImage(folio.drum,85,91,1065,1078,0,0,82,83)
    drum=tile
  }
  function setCrown(visible){
    const surfaces=rooms.arsenal.platforms
    const i=surfaces.indexOf(crown)
    if(visible&&i<0)surfaces.push(crown)
    else if(!visible&&i>=0)surfaces.splice(i,1)
  }
  function reset(){
    action=fall=turnAtEdge=null;exit=brass=-1;cool=0
    setCrown(false)
  }
  // Preserve the input windows across a save, including a reversed vault
  // and the brief stroke before the hands close. Do not store any canvases,
  // gait samples or references to the live list of edges.
  function record(){
    if(!onDock()||!paintedCelia())return
    if(turnAtEdge)return {kind:'turn',at:turnAtEdge.at}
    const a=action
    if(!a)return
    const {kind,t,speed,born}=a
    if(kind==='vault'){
      const {d,from,rush,hit,held,committed}=a
      return {kind,t,speed,born,d,from,rush,hit,held,committed:!!committed}
    }
    const {locked,stuck,damp,wash,rise,reach,fromEdge}=a
    return {kind,t,speed,born,locked,stuck,damp,wash:!!wash,rise,reach,fromEdge}
  }
  function restore(saved){
    // A streamed resume may install the save before downloading the
    // actor. Do not depend on the paint cache here.
    if(!onDock()||!saved||!paintedCelia()||hero.hurt||hero.wet)return
    const p=hero,e=p.grip
    const within=(v,l,r)=>Number.isFinite(v)&&v>=l&&v<=r
    const {kind,t,speed,born}=saved
    if(kind==='turn'&&p.ground&&p.y===paving&&within(saved.at,T-.3,T)){
      const edge=edges().find(([x,y,d])=>y===paving&&d===p.face&&abs(x-p.x)<37)
      if(edge)turnAtEdge={at:saved.at,edge}
      return
    }
    if(p.ground||!within(t,0,1)||!within(speed,-2,2.2)||!within(born,0,T))return
    if(kind==='vault'&&!e&&abs(p.x-post)<=83&&within(p.y,paving-79,paving)){
      const {d,from,rush,hit,held,committed}=saved
      if(d!==p.face||!within(from,-80,-41)||!within(held,0,T+.01))return
      // A stale or foreign snapshot must never become a teleport.
      const x=post+d*(lerp(from,-48,E(t/.16))+130*E((t-.159)/.814))
      if(abs(x-p.x)>.01)return
      action={kind,t,speed,born,d,from,rush:!!rush,hit:!!hit,held,
        committed:!!committed,length:rush?.47:.744}
    }else if(kind==='lip'&&e&&e.y===paving&&abs(p.x-e.x)<83&&abs(p.y-paving)<220){
      const {locked,stuck,damp,wash,rise,reach,fromEdge}=saved
      if(!within(locked,0,T+.01)||abs(e.fromX-e.x)>83||abs(e.fromY-e.y)>220||
         (rise!=null&&(!within(rise,.07,.195)||!within(reach,0,1)))||
         (fromEdge!=null&&!within(fromEdge,-62,40)))return
      action={kind,t,speed,born,d:e.face,x:e.x,y:e.y,lower:!!e.lower,fromX:e.fromX,
        fromY:e.fromY,locked,stuck:!!stuck,damp:!!damp,wash:!!wash,rise,reach,fromEdge}
    }
  }
  // A worn brass return on each stone jetty. The horizontal bar is
  // under the fingers. The same world point drives both approaches.
  function handles(){
    for(const [x,y,d] of edges()){
      if(y!==paving||x<leftEdge()-72||x>leftEdge()+frameWidth()+72)continue
      g.save();g.translate(x,y);g.scale(d,1)
      const copper=g.createLinearGradient(-2,0,28,0)
      ;['#41172b','#ffbb41','#713721','#321326','#9b5127'].forEach((v,i)=>copper.addColorStop(i*.25,v))
      g.fillStyle='#130f29';g.fillRect(-12,0,53,7)
      g.beginPath();g.moveTo(-10,4);g.lineTo(22,33);g.lineTo(42,6);g.closePath();g.fill()
      g.fillStyle=copper;g.beginPath();g.moveTo(-7,5);g.lineTo(22,29);g.lineTo(39,6);g.fill()
      g.fillStyle='#261129';g.fillRect(-11,-3,50,9)
      g.fillStyle='#985229';g.fillRect(-9,-1,45,6)
      g.fillStyle='#ffd577';g.fillRect(-9,-1,45,2)
      g.drawImage(art.yardarm,610,598,36,34,14,8,15,15*34/36)
      for(const i of [-5,31]){
        g.fillStyle='#361223';g.fillRect(i,1,4,4);g.fillStyle='#ffcc63';g.fillRect(i,1,2,2)
      }
      g.restore()
    }
  }
  function capstan(){
    if(!present())return
    handles()
    if(!drum||leftEdge()>post+56)return
    const press=T-brass
    const k=press>0&&press<.6?exp(-press*10)*sin(press*38):0
    g.save()
    g.fillStyle='#120727ac';g.beginPath();g.ellipse(post-6,paving,48,4,0,0,6.29);g.fill()
    g.drawImage(drum,post-40,paving-78)
    // The loose end flicks down on the beat. Leave the lip immovable.
    if(abs(k)>.04){
      g.save();g.translate(post+30,paving-39);g.rotate(k*.38)
      g.drawImage(drum,71,38,11,22,1,-1,11,22)
      g.restore()
    }
    const glint=E(sin(T*2.2)*2-1)*.33+max(k,0)*.45
    if(glint>0)shine(post+22,cap-10,12, '#ffd651'+round(255*glint).toString(16).padStart(2,'0'))
    g.restore()
  }
  // While stepping or dashing past, a real obstacle still stops the body.
  // A normal jump can also land on the flat bronze crown.
  function stop(p,oldX,oldY){
    if(!present()||p.y<=cap+3||p.y>paving+5||oldY<=cap+1||abs(p.x-post)>52)return
    if(abs(oldX-post)<37&&p.vy>=0&&oldY<=cap+10)return
    // When she pushes off a stationary palm, keep the forward impulse
    // until the trailing boot is above the metal.
    if(p.vy<0&&p.swingCarry&&T-exit<.12)return
    const side=oldX<post?-1:1
    p.x=post+side*52;p.dash=p.vx=0
  }
  function start(p,d,kind){
    p.face=d;p.ground=false;p.pivot=null
    p.vx=p.vy=p.wall=p.wallTime=p.buffer=p.grace=p.tuck=p.kickFloat=p.kickLock=p.air=p.land=p.swingCarry=0
    fall=null;action={kind,d,t:0,born:T,speed:0}
    return action
  }
  function off(p,x,y,vx,vy,ground){
    action=null;exit=T;cool=.13
    p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.grip=null;p.ground=ground
    p.releaseEdge=.21;p.land=ground?.07:0
    p.grace=ground?.09:0;p.buffer=0
    if(!ground)p.launchAt=T
    if(ground){
      if(p.stride)p.stride.air=0
      bootContact(p,y)
    }
  }
  function beginVault(p,d){
    const v=abs(p.vx),a=start(p,d,'vault')
    a.rush=(v>180&&!held('town'))||roadStick()>.76
    a.length=a.rush ? .47 : .744
    a.speed=1/a.length
    a.from=d*(p.x-post)
    a.entry=westPier.matchStep(p)
    a.out=westPier.matchStep(p,a.rush?359:120)
    a.hit=false
    a.held=0
  }
  function vault(p,hor,ver,dt){
    const a=action,d=a.d,along=d*hor
    if(!a.out)a.out=westPier.matchStep(p,a.rush?359:120)
    const dash=hit('dash')&&p.cool<=0
    if(hit('jump')||dash){
      // Spring from where she is. Don't grant a second boost in midair.
      const push=a.t>.11&&a.t<.78
      const speed=dash?718:a.rush?456:340
      if(dash)p.cool=worn('scale')?.31:.439
      off(p,p.x,p.y,(hor||d)*speed,push?-1028:-849,false)
      p.swingCarry=.24;p.face=hor||d
      beep(push?'castOff':'jump')
      return
    }
    if(!along&&a.t<=.198&&!a.committed){
      a.held+=dt
      // Stop with the palm still on the drum. A hesitation can turn
      // into a push or a step backwards, never a freeze in the air.
      a.speed=clamp((.147-a.t)*16,-1.2,1.18)
    }else if(along<0&&a.t<.43&&!a.committed){
      a.speed=-1.95
    }else{
      if(a.t>=.43)a.committed=true
      const rate=1/(roadStick()>.76 ? .47 : a.length)
      a.speed=lerp(a.speed,rate,1-exp(-dt*25))
    }
    a.t+=a.speed*dt
    if(a.t<=0){
      off(p,post+d*a.from,paving,-d*63,0,true)
      return
    }
    if(a.t>=1){
      off(p,post+d*82,paving,hor*(a.rush?359:120),0,true)
      return
    }
    const u=a.t
    if(!a.hit&&u>.139){
      a.hit=true;brass=T;beep('palmBrass')
      if(a.rush)beep('haul')
    }
    // Keep the collision body close to the moving hips. A spring or
    // interruption inherits this position, even during the initial reach.
    const reach=lerp(a.from,-48,E(u/.16))
    p.x=post+d*(reach+130*E((u-.159)/.814))
    p.y=paving-78*E((u-.145)/.24)*E((.823-u)/.16)
  }
  function beginLip(p,e,lower=false){
    const wet=p.wet
    if(wet){p.wet=false;SFX.wet?.(false);splash(p.x,-180)}
    const distance=p.y-e.y
    const a=start(p,e.face,'lip')
    a.fromEdge=lower?(p.x-e.x)*e.face-4:null
    a.x=e.x;a.y=e.y;a.damp=wet;a.lower=lower
    a.stuck=lower;a.t=lower?1:clamp(.73-distance/170,0,.72)
    a.speed=lower?-1.26:-.3
    if(wet){
      // Finish the stroke with the same hand that takes the brass.
      a.rise=clamp((distance-128)/349,.07,.195)
      a.t=a.speed=0
      a.reach=1
    }
    a.fromX=p.x;a.fromY=p.y;a.locked=0
    p.grip=e
    if(!lower&&!wet)beep('palmStone')
  }
  function lip(p,hor,ver,dt){
    const a=action,d=a.d,h=hor*d
    const up=ver<0||(h>0&&ver===0)
    if(hit('jump')||hit('dash')||(!a.lower&&a.t<.095&&hit('down'))){
      const jump=hit('jump')
      off(p,a.x-d*37,a.y+max(0,134*(1-a.t)),0,80,false)
      if(jump){p.wallDir=-d;bankKick(p,hor,ver)}
      else if(hit('dash')){p.face=-d;p.dodgeQueue=.12}
      else {
        p.vx=-d*92
        fall={...a,at:T,drop:true}
      }
      return
    }
    if(a.reach>0){
      const q=E((T-a.born)/a.rise)
      a.reach=1-q
      p.x=lerp(a.fromX,a.x-28*d,q)
      p.y=lerp(a.fromY,a.y+134,q)
      if(!a.reach)beep('palmStone')
      return
    }
    if(a.lower&&up){a.lower=false;a.stuck=false}
    if(!a.lower&&h<0&&!ver&&a.t<.13&&!a.stuck){
      off(p,a.x-39*d,p.y,-d*141,80,false);return
    }
    const stick=roadStick(),pace=held('town')||stick&&stick<=.46?106:287
    if(a.t>.75&&!a.lower&&(!a.out||a.t<.905)){
      a.out=westPier.matchStep(p,h>0?pace:0)
    }
    if(!ver&&h>=0)a.stuck=false
    // The hand is a constraint, not a timer. Releasing midway lets her
    // balance for a beat before the unsupported knee begins to sink.
    const settle=!a.lower&&!up&&!ver
    a.locked=settle?a.locked+dt:0
    const strain=1-.26*exp(-((a.t-.49)**2)/.012)-.27*exp(-((a.t-.82)**2)/.004)
    const target=a.lower?-1.36:up?(stick>.76?2.09:1.42)*strain:ver>0?-1.23:
      a.locked>.39&&a.t<.81?-.66:0
    const lift=1-.32*E((a.t-.79)/.136)
    a.speed=lerp(a.speed,target*lift,1-exp(-dt*24))
    const before=a.t
    a.t=clamp(a.t+dt*a.speed,0,1)
    if(a.lower&&a.t===0){a.lower=false;a.speed=0}
    if(before>.53&&a.t<=.53||before<.53&&a.t>=.53)beep('haul')
    if(before<.797&&a.t>=.797)beep('palmStone')
    const u=E(a.t),q=a.rise?1:E((T-a.born)/.1)
    p.x=lerp(a.fromX,a.x+d*(-28+53*E((a.t-.53)/.47)),q)
    p.y=lerp(a.fromY,a.y+134*(1-u),q)
    // At high water the trailing boot can make a little ring in
    // the tide. The wave equation carries it away from the heel.
    if(a.y===paving&&a.t<.11){
      const x=a.x-a.d*46,dy=a.y+143-a.t*153-surfaceAt(x)
      if(dy>0){
        a.damp=true
        if(!a.wash){a.wash=true;impulse(x,44)
          for(let j=-2;j<=2;j++)fx(x+j*3,surfaceAt(x)-2,j*21,-54+abs(j)*7,.36,'spray',cold,1.3)
        }
      }else if(dy< -3)a.wash=false
    }
    p.grip.age=T-a.born;p.grip.pull=bankArc*a.t;p.grip.lower=a.lower
    if(a.t===1&&!a.lower&&ver<=0){
      off(p,a.x+d*29,a.y,h>0?d*pace:0,0,true)
      p.face=d
    }
  }
  const nearLip=(p,hor)=>edges().find(([x,y,d])=>
    y===paving&&d===hor&&(x-p.x)*d>=7&&(x-p.x)*d<45)
  function reach(p,hor,ver){
    if(!present()||action)return
    if(p.grip){
      if(p.grip.y!==paving)return
      beginLip(p,p.grip);return true
    }
    // Once she is swimming, allow a fresh stroke to meet the stone
    // even if the ordinary, longer wall-jump lock is still running.
    if(cool>0||!p.wet||ver>0||p.y>1357||p.vy>190||!hor||p.dash||p.hurt||p.attack||p.fire||p.toll||p.charging||p.vine)return
    const e=nearLip(p,hor)
    if(!e)return
    catchBank(p,e);beginLip(p,p.grip);return true
  }
  function move(p,hor,ver,dt){
    if(!onDock())return false
    if(!present()){
      // The wardrobe can be changed while paused. Let the ordinary grip
      // resume from its recorded pull or let a vault land under gravity.
      reset()
      return false
    }
    setCrown(true)
    cool=max(0,cool-dt)
    if(action&&(p.hurt||action.kind==='lip'&&!p.grip)){
      action=null;p.grip=null;return false
    }
    if(!action&&p.ground&&p.y===paving&&abs(p.x-post)<52){
      // An old save can put her feet in the bronze. Settle on the crown
      // or just beside it without moving her to a different side.
      if(abs(p.x-post)<37)p.y=cap
      else p.x=post+52*sign(p.x-post)
    }
    const fighting=any('attack','shoot','brace','toll')||held('aim')
    if(fall&&(p.wet||p.ground||p.dash||p.hurt||p.attack||p.fire||p.vy<0||T-fall.at>.22))fall=null
    // Just after releasing, the leading hand is still within reach.
    // Up + inland asks her to catch again before Up can spend a jump.
    // Check the saved release clock, not the cosmetic falling pose.
    if(!action&&p.releaseEdge&&!p.ground&&!p.wet&&!p.hurt&&!p.dash&&!p.vine&&
       !fighting&&!p.attack&&!p.fire&&!p.toll&&!p.charging&&!any('jump','dash')&&
       ver<0&&hor&&p.vy>=0&&p.y>paving+116&&p.y<=1357){
      const e=nearLip(p,hor)
      if(e){
        catchBank(p,e);beginLip(p,p.grip)
        return true
      }
    }
    if(turnAtEdge){
      const a=turnAtEdge
      // Let the usual footwork finish the change of facing. The player
      // can still jump or turn inland before committing to the drop.
      if(fighting||hit('jump')||hit('dash')||ver<0||hor===p.face||!p.ground||p.hurt){
        turnAtEdge=null;cool=.13;return false
      }
      if(T-a.at<.268)return true
      turnAtEdge=null
      catchBank(p,a.edge,true)
    }
    if(!action){
      if(p.grip){
        if(p.grip.y!==paving||p.hurt)return false
        beginLip(p,p.grip,!!p.grip.lower)
      }
      else if(p.ground&&p.y===paving&&!p.wet&&!p.hurt&&!p.dash&&
          !fighting&&westPier.quiet(p)&&!hit('jump')&&!hit('dash')&&!p.buffer&&!p.dodgeQueue&&cool<=0){
        const side=sign(post-p.x),gap=abs(post-p.x)
        const edge=ver>0&&edges().find(([x,y,d])=>y===paving&&(!hor||d===-hor)&&abs(x-p.x)<37)
        if(edge){
          if(p.face!==edge[2]){
            p.face=edge[2];p.vx=0;p.pivot=null
            turnAtEdge={at:T,edge}
            return true
          }
          catchBank(p,edge,true)
          beginLip(p,p.grip,true)
        }else if(side===hor&&gap<=80&&gap>=41)beginVault(p,hor)
      }
    }
    if(!action)return false
    if(action.kind==='vault')vault(p,hor,ver,dt)
    else lip(p,hor,ver,dt)
    return true
  }
  // A city sill, halyard landing or balcony uses the established jump
  // and input windows. Read its actual grip. The reverse descent starts at
  // full height and lands on the same brass-free silhouette as an ascent.
  function streetGrip(p){
    const e=p.grip
    if(!e||p.wet||p.hurt||!bankRoom(place))return null
    const lower=e.lower&&!e.pull
    const phase=lower?1-E(e.age/.255):bankPhase(e)
    // A low eave can have a sill or a second roof directly beneath it.
    // Start farther up the same leg fold so the trailing boot clears it.
    const bent=e.depth<134?.174+(134-e.depth)*.0074:0
    const t=lerp(bent,1,phase)
    return {kind:'lip',x:e.x,y:e.y,d:e.face,t,born:T-e.age,
      lower,stuck:lower,speed:e.pull?liftRate(e,t)/bankArc:lower?-1:0,
      fromEdge:lower?(e.fromX-e.x)*e.face-4:39}
  }
  function draw(p){
    if(!atlas||!livingCelia()||p.hurt)return false
    const dock=onDock()
    let a=(dock&&action)||streetGrip(p)
    if(!a){
      if(!dock||!fall||p.wet||p.ground||p.dash||p.hurt||p.attack||p.fire||p.vy<0)return false
      const q=E((T-fall.at)/.14)
      a={...fall,reach:lerp(fall.reach||0,1,q),fromX:p.x,fromY:p.y}
    }
    const t=a.t,v=a.kind==='vault'
    const pivotX=v?post:a.x+a.d*4,pivotY=v?cap:a.y
    if(!v&&quayWear.enabled())return quayWear.lip(p,a)
    const img=atlas.paint(a,t,T)
    if(dock)westPier.lamplight(img,a,pivotX,pivotY)
    g.save()
    if(v||t>.71){
      g.fillStyle='#180c3075';g.beginPath()
      g.ellipse(p.x,v?paving:a.y,32,2,0,0,Math.PI*2);g.fill()
    }
    g.translate(pivotX,pivotY);g.scale(a.d,1)
    g.fillStyle='#250e287d';g.beginPath()
    const size=v?E((t-.105)/.05)*E((.748-t)/.085):E((.882-t)/.064)
    g.ellipse(5,v?-8:0,13*size*img.frame.grip,1.9*size*img.frame.grip,0,0,Math.PI*2);g.fill()
    g.drawImage(img.canvas,img.x,img.y)
    if(!v&&a.wash) {
      const z=surfaceAt(pivotX-a.d*46)-pivotY
      g.fillStyle='#91f6f9bd';g.fillRect(-52,z,14,1)
      g.fillRect(-48,z+3,9,1)
    }
    g.restore()
    if(dock&&!v&&t>.58)westPier.bollards(p)
    return true
  }
  function sample(keep){
    if(!action)return
    keep(action,'t',.03)
    if(action.rise)keep(action,'reach',.25)
  }
  return {load,reset,record,restore,capstan,move,sample,over:()=>action?.kind==='vault',draw,stop,reach,
    busy:()=>!!action,stride:()=>exit===T,damp:()=>!!action?.damp,
    status:()=>action&&{kind:action.kind,t:action.t,key:action.kind}}
})();
