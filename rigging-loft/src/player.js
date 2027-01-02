'use strict';
(async ()=>{
 const $=s=>document.querySelector(s),canvas=$('canvas'),g=canvas.getContext('2d',{alpha:false});
 const keys=new Set(),clicks=new Map(),faces=new Set([...library.clips.Rwalk,...library.clips.Rstep]);
 const proof=location.hash==='#proof',noise=loftSound(),loft=makeLoft(library,noise.play);
 const {p,lines,circuit:c,gears}=loft,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const steel=makeSteel(loft,library,noise.play),fight=steel.s,foe=steel.foe;
 const knightPics=[],quick=new Set();
 const sprites=[],modes=[1,.712,1.72,2.92],beat=1/120;
 let ready=false,stop=false,muted=false,slow=false,mode=0,pace=1,best=[],laps=[],eligible=true;
 let plate,camX=0,camY=0,camZ=1,look=0,oldTime=0,debt=0,just=false,show=-1,pad=false,buttons=[],controls={};
 const lights=Array.from(document.querySelectorAll('.controls button, .combat button'));
 let lastMask=-1,shown,lane=false,route=0,released=true;
 let message='',until=-1,previous=0;
 const bouts=[3,6,7,9];
 const touch=loftTouch({active,action,playable:()=>ready&&!stop});
 const mobile=()=>touch.enabled&&!pad;
 const say=(text,duration=2.2)=>{message=text;until=loft.clock+duration};
 const overlay=(title,txt,btn=false)=>{
   $('#veil').hidden=!title;$('#veil strong').textContent=title;$('#info').textContent=txt;
   $('#resume').hidden=!btn;
 };
 function pause(value){
   if(!ready)return;
   if(!value)noise.unlock();
   stop=value;debt=oldTime=0;just=false;
   $('#pause').lastChild.nodeValue=stop?'Resume':'Pause';
   if(touch.enabled){
     touch.clear();quick.clear();just=false;
     $('#drills').hidden=!stop;
     menuLabels();
   }
   if(stop&&touch.enabled)overlay(fight.duel?'The Red Plume':'The Rigging Loft',fight.duel?
     'Move while guarding to fence. Tap Guard on the glint, then Cut. Pull down on the compass and Cut in the air to plunge. Measure opens the fourth bout.':
     'Touch near the compass centre to walk. Push outward to run. Slide Jump to Grip to catch a line, then slide back to kick free. Draw shows the running attack.',true);
   else if(stop)overlay(fight.duel?'The Red Plume':'The Rigging Loft',fight.duel?
    (pad?'X cuts. LT guards. B slips. A jumps. Down + X plunges. R3 starts another bout. LB + R3 opens Measure.':'X or left click cuts. Q or right click guards. C slips. Space jumps. Down + X plunges. Enter starts another bout. N opens Measure.')+
    '  Move while guarding to fence. Tap again as each cut lands. Meet steel with a fresh guard, then answer at once. A high chop breaks a held guard. Leap the sweep. Get above him and plunge onto his helm to rebound.':pad?
    'LB + Back shows a running draw. Tap X on each contact to link three strokes. A to leap. Hold RT or RB to catch, then use the stick to climb or swing. Tap A to kick free. B shows the route. Down + Back starts floor bounds. Up + Back shows a reversal. Y changes pace. L3 changes lens. R3 duels. LB + R3 opens Measure. Back restarts.':
    'H shows a running draw. Run with arrows or WASD. Tap X on each contact to link three strokes. Hold Shift to walk. Use Space to leap and hold E to catch a rope. Climb with Up and Down. Jump again to kick off. Down and Jump drops to the floor. L starts on the lower lane. Press again just before landing to bound. U shows the reversal. Tap jump again at a blue pier to kick off. G demonstrates the selected route. Enter duels. N opens Measure. T slows time. Period steps a frame.',true);
   else overlay('','');
 }
 function change(i){
   show=-1;
   if(pace!==i&&(c.lap>0||c.start>=0||p.mode!=='ground'||Math.abs(p.vx)>2))eligible=false;
   pace=i;loft.pace(i);
   document.querySelectorAll('[data-pace]').forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
   say(gears[i].name+'   ·   '+['The recorded cadence','A longer leap and a quicker turn','Faster feet and more authority in the air'][i]);
 }
 function reset(low=false,duel=false,round=0){
   show=-1;shown={};lane=low;loft.reset(low);steel.reset(duel,round);route=duel?3:low?1:0;quick.clear();previous=0;debt=oldTime=0;eligible=!slow;just=false;
   camera(0,true);until=-1;
   pause(false);showDevice();
   if(low&&!duel)say('Link two bounds, climb the east gallery and swing back. '+(mobile()?'Watch':pad?'B':'G')+' shows the rhythm.',3.4);
 }
 function menuLabels(){
   for(const [key,text] of Object.entries({pace:'Pace · '+gears[pace].name,view:['Gallery lens','Wide lens','Near lens','Detail lens'][mode],
     slow:slow?'¼ speed':'Full speed',sound:muted?'Muted':'Sound on'})){
     $('#drills [data-go='+key+']').textContent=text;
   }
 }
 function action(id){
   if(!ready)return;
   noise.unlock();
   if(id==='restart')reset();
   if(id==='duel')reset(true,true,fight.duel?(fight.round+(fight.win>0&&!fight.coached?1:0))%bouts.length:0);
   if(id==='measure')reset(true,true,3);
   if(['reverse','wall','plunge','flow'].includes(id)){
     reset(id!=='reverse',id==='plunge');
     route={reverse:2,wall:4,plunge:5,flow:8}[id];fight.coached=true;show=0;eligible=false;until=-1;
     if(id==='flow')camera(0,true);
   }
   if(id==='demo'){
     if(show>=0){show=-1;return}
     reset(lane,fight.duel,fight.round);
     if(fight.duel){route=bouts[fight.round];fight.coached=true}
     show=0;eligible=false;until=-1;
   }
   if(id==='lane')reset(true);
   if(id==='view'){mode=(mode+1)%modes.length;say(['Gallery','Whole height','Near','Detail'][mode],1)}
   if(id==='sound'){
     muted=!muted;noise.mute(muted);$('#sound').lastChild.nodeValue=muted?'Muted':'Sound';
     if(!muted)noise.unlock();
   }
   if(id==='pause')pause(!stop);
   if(id==='full'){
     if(document.fullscreenElement)document.exitFullscreen();
     else $('figure').requestFullscreen?.().catch(()=>say('Use the browser’s full-screen command.'));
   }
   if(id==='slow'){
     slow=!slow;eligible=false;
     say(slow?'Quarter speed   ·   T resumes real time':'Full speed   ·   Reset for a timed crossing');
   }
   if(id==='frame'){eligible=false;pause(true);step();step();paint();overlay('','')}
   if(id==='pace')change((pace+1)%3);
   if(stop&&touch.enabled)menuLabels();
 }
 const toggles={KeyG:'demo',KeyL:'lane',KeyR:'restart',KeyP:'pause',Escape:'pause',KeyF:'full',KeyM:'sound',
   KeyV:'view',Enter:'duel',KeyN:'measure',KeyH:'flow',KeyU:'reverse',KeyI:'wall',KeyO:'plunge',KeyT:'slow',Period:'frame'};
 const directions=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown',
                   'KeyX','KeyQ','KeyC','KeyE','KeyK','Space','KeyJ','ShiftLeft','ShiftRight'];
 function active(key){
   if(pad){pad=false;showDevice()}
   noise.unlock();
   if(['KeyX','KeyQ','KeyC'].includes(key))quick.add(key);
   if(key==='Space'||key==='KeyJ')just=true;
 }
 addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||!ready)return;
   const k=e.code, n=Number(k.slice(5))-1;
   if(toggles[k]||directions.includes(k)||k.startsWith('Digit')&&gears[n]){
     e.preventDefault();if(e.repeat)return;
     if(toggles[k])action(toggles[k]);
     else if(gears[n]&&k.startsWith('Digit'))change(n);
     else {active(k);keys.add(k)}
   }
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 function clear(){touch.clear();keys.clear();clicks.clear();quick.clear();just=false;controls={};debt=oldTime=0}
 addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{clear();if(document.hidden&&!proof)pause(true)});
 for(const b of document.querySelectorAll('[data-key]')){
   b.onpointerdown=e=>{
     b.setPointerCapture(e.pointerId);e.preventDefault();
     active(b.dataset.key);clicks.set(e.pointerId,b.dataset.key);
   };
   b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>clicks.delete(e.pointerId);
 }
 for(const [id,op] of Object.entries({duel:'duel',measure:'measure',flow:'flow',wall:'wall',plunge:'plunge',reverse:'reverse',lane:'lane',demo:'demo',restart:'restart',map:'view',sound:'sound',pause:'pause',resume:'pause',full:'full'}))
   $('#'+id).onclick=()=>action(op);
 for(const b of document.querySelectorAll('[data-pace]'))b.onclick=()=>change(+b.dataset.pace);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('mousedown',e=>{
   if(!ready||stop||e.button===1||touch.enabled&&e.sourceCapabilities?.firesTouchEvents)return;
   e.preventDefault();canvas.focus();
   const key=e.button===0?'KeyX':'KeyQ';active(key);clicks.set(-1-e.button,key);
 });
 addEventListener('mouseup',e=>clicks.delete(-1-e.button));
 function showDevice(){
   const labels=pad?['←','→','LB','A','RT','↑','↓']:['←','→','Shift','Space','E','↑','↓'];
   document.querySelectorAll('.controls kbd').forEach((el,i)=>el.textContent=labels[i]);
   $('#lane kbd').textContent=pad?'↓ Back':'L';$('#demo kbd').textContent=pad?(fight.duel?'↑ B':'B'):'G';$('#restart kbd').textContent=pad?'Back':'R';$('#map kbd').textContent=pad?'L3':'V';
   $('#measure kbd').textContent=pad?'LB + R3':'N';
   $('#flow kbd').textContent=pad?'LB + Back':'H';
   $('#wall kbd').textContent=pad?'← Back':'I';$('#plunge kbd').textContent=pad?'→ Back':'O';
   $('#duel kbd').textContent=pad?'R3':'Enter';$('#reverse kbd').textContent=pad?'↑ Back':'U';
   document.querySelectorAll('.combat kbd').forEach((e,i)=>e.textContent=(pad?['X','LT','B']:['X','Q','C'])[i]);
   $('#pause kbd').textContent=pad?'Start':'P';
 }
 function readPad(){
   const list=Array.from(navigator.getGamepads?.()||[]).filter(a=>a&&a.connected!==false);
   const live=a=>a.buttons.some(b=>b.pressed||b.value>.5)||a.axes.slice(0,2).some(n=>Math.abs(n)>.29);
   const d=list.find(live)||list[0];
   if(!d){
     released=true;
     if(pad){pad=false;showDevice()}
     controls={};buttons=[];return;
   }
   const b=d.buttons.map(btn=>btn.pressed||btn.value>.51);
   if(live(d)&&!pad){pad=true;showDevice();noise.unlock()}
   if(b[0]&&!buttons[0])just=true;
   controls={x:(+!!b[15]-!!b[14])||d.axes[0]||0,y:(+!!b[13]-!!b[12])||d.axes[1]||0,
             walk:b[4],jump:b[0],grip:b[5]||b[7],attack:b[2],guard:b[6],
             slip:fight.duel&&b[1]&&!(b[12]||d.axes[1]<-.5)};
   for(const [i,k] of [[2,'KeyX'],[6,'KeyQ'],[1,'KeyC']])
     if(b[i]&&!buttons[i]&&(i!==1||controls.slip))quick.add(k);
   for(const [i,k] of [[1,'demo'],[10,'view'],[11,'duel'],[3,'pace'],[8,'restart'],[9,'pause']])
     if(b[i]&&!buttons[i]&&!(i===1&&controls.slip))action(i===11&&b[4]?'measure':i===8&&b[4]?'flow':i===8&&controls.y>.5?'lane':i===8&&controls.y<-.5?'reverse':i===8&&controls.x<-.5?'wall':i===8&&controls.x>.5?'plunge':k);
   if(show>=0&&(b[8]&&!buttons[8]||b[1]&&!buttons[1]&&fight.duel))released=false;
   if(!live(d)||b[0]||b[2]||b[5]||b[7]||b[6])released=true;
   buttons=b;
 }
 const has=(...l)=>l.some(k=>keys.has(k)||touch.held(k)||clicks.size&&Array.from(clicks.values()).includes(k));
 function input(){
   const x=(+has('ArrowRight','KeyD')-has('ArrowLeft','KeyA'))||touch.x||controls.x||0;
   const y=(+has('ArrowDown','KeyS')-has('ArrowUp','KeyW'))||touch.y||controls.y||0;
   const jump=!!(just||has('Space','KeyJ')||controls.jump);
   just=false;
   const attack=!!(has('KeyX')||quick.has('KeyX')||controls.attack);
   const guard=!!(has('KeyQ')||quick.has('KeyQ')||controls.guard);
   const slip=!!(has('KeyC')||quick.has('KeyC')||controls.slip);
   quick.clear();
   return {x,y,jump,attack,guard,slip,grip:!!(has('KeyE','KeyK')||controls.grip),walk:!!(has('ShiftLeft','ShiftRight')||controls.walk)};
 }
 function step(command){
   let use=command||input();
   if(show>=0){
     const chord=pad&&!released;
     if(!chord&&(use.attack||use.guard||use.slip||Math.abs(use.x)>.24||Math.abs(use.y)>.42||use.grip||use.jump||use.walk)){
       show=-1;until=-1;
     }else{
       const tape=replay[pace+route*3],n=tape[show++];
       use={x:n%3-1,y:Math.floor(n/3)%3-1,grip:!!(Math.floor(n/9)%2),jump:!!(Math.floor(n/18)%2),attack:!!(Math.floor(n/36)%2),guard:!!(Math.floor(n/72)%2),slip:n>=144};
       if(show===tape.length){show=-1;say(route===8?'Try it yourself. Start on the tiles with '+(mobile()?'Floor':pad?'Down + Back':'L')+' and tap '+(mobile()?'Cut':'X')+' three times on the run.':route===4?'A second jump near a pier kicks you clear. Hold Up for height.':lane?'Your turn. Start on the lower lane with '+(mobile()?'Floor':pad?'Down + Back':'L')+'.':'Your turn. Reset to run from the west gallery.')}
     }
   }
   shown=use;
   const turned=c.turnAt,done=c.complete;
   steel.tick(use);
   if(fight.duel){camera(beat);return}
   if(!turned&&c.turnAt&&show<0)say('Turn left. Take the ropes home without touching the tiles.',2);
   camera(beat);
   if(c.wins>previous){
     previous=c.wins;
     if(eligible)best[pace]=Math.min(best[pace]||Infinity,c.last);
     if(!done&&c.complete){
       if(eligible)laps[pace]=Math.min(laps[pace]||Infinity,c.complete);
       say((eligible?'Home in ':'Practice lap   ·   ')+stamp(c.complete)+' s   ·   '+p.bestChain+' linked bounds',4);
     }else say((c.from?'East':'West')+' gallery   ·   '+stamp(c.last)+' s   ·   Turn and take her back.',3);
   }
 }
 function stamp(seconds){
   const ticks=Math.round(120*seconds);
   return (Math.round(ticks*5/6)/100).toFixed(2);
 }
 function hud(){
   const J=mobile()?'Jump':pad?'A':'Space',E=mobile()?'Grip':pad?'RT or RB':'E',X=mobile()?'Cut':'X';
   let hint='';
   const demo=show>=0;
   if($('#demo').getAttribute('aria-pressed')!==String(demo))$('#demo').setAttribute('aria-pressed',String(demo));
   if(shown){
     const mask=[shown.attack,shown.guard,shown.slip,shown.x<-.22,shown.x>.22,shown.walk||Math.abs(shown.x)>.22&&Math.abs(shown.x)<.65,
                 shown.jump,shown.grip,shown.y<-.48,shown.y>.48].reduce((m,k,i)=>m|(k?1<<i:0),0);
     if(mask!==lastMask){lights.forEach((b,i)=>b.classList.toggle('live',!!(mask&(1<<i))));lastMask=mask}
   }
   if(fight.duel){
     if(demo&&route===5)hint='Swing towards him. Hold Down and cut. Steer across his helm and keep Grip held.';
     else if(demo&&route===9)hint=show<115?'Watch her feet. A step back draws him in.':show<255?'Slip towards his point. Tap Cut as you pass.':'Guard on the glint. Two cuts, then let him go.';
     else if(demo)hint='Watch how late she guards. Cut on the ring. Move to take over.';
     else if(fight.win)hint=fight.win<0?(fight.tip||'Watch the blade.'):
       'Clean parries   '+fight.parries+'     ·     Strikes   '+fight.hits+'     ·     Rebounds   '+fight.rebound;
     else if(fight.endTip>fight.t)hint=fight.tip;
     else if(!fight.started&&mobile())hint='Move to begin. Hold Guard and move to fence. Tap Watch to see the bout.';
     else if(!fight.started)hint=(pad?'X cuts. Move with LT to fence. B slips.':'X cuts. Move with Q to fence. C slips.')+' '+(pad?'Up + B':'G')+' shows a clean bout.';
     else if(p.mode==='rope'||p.mode==='air')hint='Cut in the air, or hold Down and cut through his plume to rebound.';
     else if(fight.round===3)hint='If he takes a step back, let him come. Catch the thrust on the glint.';
     else if(fight.round===2)hint='Wait for the glint. He can turn a high feint into a sweep.';
     else if(fight.round===1)hint='He steps back after the second touch. Close the distance or get above him.';
     else hint='Tap guard as the point comes forward. Answer on the ring. Tap three cuts in rhythm.';
   }
   else if(show>=0&&route===8){
     if(p.mode==='rope')hint=p.line===0?'Kick off with '+J+' and cut on the way across.':'You have the second line. Keep holding '+E+' to swing or climb.';
     else if(p.last===0&&p.mode==='air')hint='Cut in flight, then reach for the next line. Keep '+E+' held.';
     else if(fight.action==='cut')hint=['Thrust   ·   Tap '+X+' again as the point lands.','Rising cut   ·   One last press as the blade comes up.','Overhead   ·   Keep running through the finish.'][fight.index];
     else if(p.x<380)hint='Keep running and press '+X+' to draw. Move to take over.';
     else hint='Jump towards the rope. Hold '+E+' to catch it.';
   }
   else if(show>=0&&route===4)hint='Jump towards the first blue pier. Press Left and jump again at the wall.';
   else if(show>=0&&route===2)hint='Kick against the swing. Turn back to meet the line again. Move to take over.';
   else if(show>=0&&lane&&!c.turnAt)hint='Watch her leading foot. Press again just before it lands. Move to take over.';
   else if(show>=0&&lane)hint='Turn on the high gallery. Bring her back on the ropes without touching the floor.';
   else if(demo)hint='Following Celia   ·   Any movement takes over. She lets go on the short gaps and kicks over the middle.';
   else if(fight.action==='cut'&&fight.index===1)hint='Cut again for the overhead, or jump on the rise with '+J+'.';
   else if(loft.clock<until)hint=message;
   else if(p.mode==='rope')hint='Left and right to swing. Up to climb. Tap '+J+' to launch, keep holding '+E+'.';
   else if(p.mode==='hang')hint='Up to pull over. Down to drop. Jump away to rebound.';
   else if(c.start>=0)hint='Hold '+E+' to take the next rope. Jump as the swing rises.';
   else if(lane&&c.lap<0&&c.from<0)hint='Start another lap with '+(mobile()?'Floor':pad?'Down + Back':'L')+' or carry on practising here.';
   else if(lane&&c.from<0)hint='Run right. Release '+J+' near the top. Press and hold again just before touchdown.';
   else if(c.from<0)hint='Jump under a rope and hold '+E+'. Or run back and catch the lip of a gallery.';
   else if(c.from===1||c.wins)hint='Cross back without touching the tiles. Try taking fewer ropes.';
   else if(mobile())hint='Use the compass to move. Slide from Jump to Grip. Tap Draw to see the running attack.';
   else hint='Run, jump with '+J+' and hold '+E+' to swing. '+(pad?'LB + Back':'H')+' shows the running draw.';
   if(touch.enabled)touch.status(hint,demo);
   if($('#hint').textContent!==hint)$('#hint').textContent=hint;
   const line=fight.duel?(fight.win?(fight.coached?'Practice':fight.win>0?'Victory':'Defeat'):(pad?'R3':'Enter')+' · Restart'):c.complete&&c.start<0?(laps[pace]?'Best lap  '+stamp(laps[pace])+' s':'Lap  '+stamp(c.complete)+' s'):
     c.lap>0&&!c.complete?'Bounds  '+p.bestChain+'   ·   '+stamp(loft.clock-c.lap)+' s':
     lane&&c.lap===0&&laps[pace]?'Best lap  '+stamp(laps[pace])+' s':slow?'¼ speed':c.start>=0?stamp(c.time)+' s':best[pace]?'Best  '+stamp(best[pace])+' s':c.from<0?'Lower lane':c.from?'East  →  West':'West  →  East';
   if($('#time').textContent!==line)$('#time').textContent=line;
 }
 function camera(dt,snap=false){
   const mix=rate=>snap?1:1-Math.exp(-dt*rate);
   const duel=fight.duel&&mode===0;
   // At the crest keep both the loaded rope and his feet in shot.
   // Leave headroom for the next beat when the rebound is still rising.
   const rise=loft.floor-p.y;
   // Keep the gather and the wrist visible, opening the frame in
   // anticipation of the line. A chosen lens always has priority.
   const follow=route===8&&show>=0&&mode===0&&!reduce.matches;
   const open=clamp((p.x-470)/265,0,1);
   const focus=follow?1+.78*(1-open*open*(3-2*open)):duel?clamp(Math.min(1.8-Math.max(0,Math.abs(foe.x-p.x)-240)*.00155-rise*.00148,
      720/(rise+349+Math.max(0,-p.vy)*.1)),.74,1.8):modes[mode];
   camZ+=(focus-camZ)*mix(duel&&focus<camZ?9:6);
   if(duel)camZ=Math.min(camZ,720/(rise+318));
   const w=1280/camZ,h=720/camZ,close=camZ>1.35;
   const vel=p.mode==='rope'?lines[p.line].w*(p.grip+90):p.vx;
   look+=(clamp(vel*.34,-168,168)-look)*mix(4.1);
   const tx=p.x+(duel?clamp((foe.x-p.x)*.45,-195,195):look/(camZ*camZ));
   const blend=clamp((camZ-1)/.72,0,1);
   const wide=clamp(p.y*.79-1,352,772);
   const ty=duel?clamp(788-(loft.floor-p.y)*.59,450,788):wide+(p.y-105-wide)*blend;
   camX+=(tx-camX)*mix(close?12:7);
   camY+=(ty-camY)*mix(close?12:4.7);
   camX=clamp(camX,p.x-w*.23,p.x+w*.23);
   camY=clamp(camY,p.y-95-h*.23,p.y-95+h*.23);
   camX=clamp(camX,w/2,loft.W-w/2);
   if(duel)camY=clamp(camY,loft.floor+33-h/2,p.y-249+h/2);
   camY=clamp(camY,h/2,1013.6-h/2);
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const umbra=document.createElement('canvas');
 umbra.width=240;umbra.height=32;
 const shadow=umbra.getContext('2d');shadow.translate(120,16);shadow.scale(120,16);
 const ink=shadow.createRadialGradient(0,0,0,0,0,1);
 ink.addColorStop(0,'#19071ff5');ink.addColorStop(.5,'#1f091cac');ink.addColorStop(1,'#2c0c2400');
 shadow.fillStyle=ink;shadow.fillRect(-1,-1,2,2);
 function shade(x,y,w,h,alpha){
   g.globalAlpha=alpha;g.drawImage(umbra,x-w,y-h,w*2,h*2);g.globalAlpha=1;
 }
 function paint(){
   const f=steel.picture(),a=library.art[f.id],ratio=190/732*(a.unit||1);
   const z=camZ*canvas.width/1280;
   const shake=(reduce.matches?0:fight.kick||0)*Math.max(0,1-(fight.watch-fight.stamp)/15);
   g.setTransform(z,0,0,z,Math.round(canvas.width/2-camX*z+shake*Math.sin(fight.watch*1.9)),Math.round(canvas.height/2-camY*z+shake*Math.cos(fight.watch)));
   g.imageSmoothingQuality='low';
   g.drawImage(plate,0,0,loft.W,1013.6);
   drawTide(g,loft.clock);
   for(const r of lines)if(Math.abs(r.x-camX)<640/camZ+r.len+65)
     drawRig(g,loft.knots(r),loft.clock,r.i);
   if(fight.duel){
     shade(foe.x,foe.y+1,92,8,.92);shade(foe.x,foe.y,54,4,.91);
     drawWarden(g,library.knight,knightPics,fight.bind||foe);
   }
   const edge=loft.ledges.find(l=>(p.x-l.x)*l.d>=0&&p.y<=l.y+1);
   const y=edge?edge.y:loft.floor,h=Math.max(0,y-p.y);
   shade(p.x,y+1,58+h*.072,6+h*.014,.74*Math.exp(-h/193));
   if(h<1&&p.mode!=='mantle'){
     if(a.marks)for(const [offset,width] of a.marks)
       shade(f.x+(faces.has(f.id)?-1:1)*offset*ratio,y,width*ratio*.8+6,3.2,.87);
     else shade(p.x,y,37,3.5,.64);
   }
   g.save();
   g.translate(f.x,f.y);if(f.rot)g.rotate(f.rot);
   if(faces.has(f.id))g.scale(-1,1);
   g.imageSmoothingQuality='medium';
   g.drawImage(sprites[f.id],-a.x*ratio,-a.y*ratio,a.w*ratio,a.h*ratio);
   g.restore();
   lightSteel(g,steel,p);
   duelPanel(g,steel,pad,show>=0,mobile());
   hud();
 }
 function resize(){
   const scale=clamp(Math.round(canvas.clientWidth*devicePixelRatio/16),80,240);
   if(canvas.width!==scale*16){canvas.width=scale*16;canvas.height=scale*9}
   if(ready)paint();
 }
 new ResizeObserver(resize).observe(canvas);
 function loop(tm){
   readPad();
   debt+=oldTime?clamp((tm-oldTime)*.001,0,.084)*(slow?.25:1):0;oldTime=tm;
   if(!stop){
     while(debt+1e-10>=beat){step();debt-=beat}
     paint();
   }else debt=0;
   requestAnimationFrame(loop);
 }
 async function decode(src){
   const image=new Image();image.src=src;
   await image.decode();return image;
 }
 const [back,grain]=await Promise.all([decode(library.hall),decode(library.grain)]);
 plate=nearPlate(back,grain);
 drawRig(g,loft.knots(lines[0]),0,0);
 await dressLoft({art:library.knight},knightPics,()=>{});
 await dressLoft(library,sprites,percent=>{
   $('#info').textContent='Preparing Celia’s movements   ·   '+percent+'%';
 });
 ready=true;overlay('','');camera(0,true);resize();paint();
 if(proof)window.trial={loft,steel,paint,advance:(n,command)=>{readPad();while(n--)step(command);paint()},action,change,
     draw:()=>{camera(0,true);paint()},count:sprites.length};
 else requestAnimationFrame(loop);
})().catch(error=>{
 console.error(error);document.querySelector('#info').textContent=String(error);
});
