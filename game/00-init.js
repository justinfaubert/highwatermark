const c=document.getElementById('game'),g=c.getContext('2d',{alpha:false}),info=document.getElementById('info'),art={},W=960,H=720;
const abs=Math.abs,rad=Math.PI*2,lerp=(a,b,p)=>a+(b-a)*p,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+(b-a)*Math.random(),dist=Math.hypot;
const cold='#8cf7ff',gold='#ffd275',cream='#fff4cb',red='#ff7077',ink='#080c24',dim='#acbada';
let mode='loading',clock=0,elapsed=0,T=0,selected=0,which='celia',muted=false,hero,flags,place='title',local=0,tip='',tipTime=0,toast='',toastTime=0,notice='',noticeTime=0,freeze=0,shake=0,fade=0,coins=20,caught=0,deathCount=0,shield=0,shopIndex=0,menuIndex=0,lockIndex=0,lockP=0,lockMistake=0,lockHelp=0,lines=[],afterDialog=null,choiceRects=[],focus=null,visited=[],list=[],shots=[],loot=[],dust=[],words=[],sparks=[],echo=[],waves=[],pulse=null,chargeGate=false,clearing=0,clearTime=0,usedGate=false,finalTime=0,controller=false,wasTouch=false;
const press=new Set(),keys=new Set(),pads=new Set(),taps=new Map();
const held=k=>pointerHeld(k)||keys.has(k)||pads.has(k)||[...taps.values()].includes(k),hit=k=>press.has(k),confirm=()=>hit('use')||hit('attack')||hit('jump'),any=(...s)=>s.some(hit);
function beep(k){SFX.play(k)}
function soundToggle(){muted=!muted;SFX.mute(muted);infoUpdate()}
function setMode(s){
 frameClock.cut();
 if(s!=='play')resetSight();
 if((peaceful()||inWood()||inFort()||inSchool()||inFulling())&&(s==='talk'||s==='choice'))tipTime=toastTime=0;
 if(s==='title'){register.key=null;visitMenu.reset()}
 if(s==='pause')register.until=0;
 mode=s;document.body.dataset.mode=s;document.body.classList.toggle('touch',s!=='title'&&s!=='end');infoUpdate()}
const practiceKey=document.querySelector('button[data-k=shoot]'),bellKey=document.querySelector('button[data-k=toll]');
function infoUpdate(){
 document.body.toggleAttribute('data-pad',controller&&!wasTouch);
 if(mode==='inspect'){
   info.textContent=wasTouch?'Touch the object or its brass controls':controller?'D-pad   Move   ·   A   Handle   ·   B   Back':'Arrows   Move   ·   E   Handle   ·   Esc   Back';
   return
 }
 const practice=inFulling()&&mode==='play';
 practiceKey.dataset.k=practice?'brace':'shoot';
 practiceKey.textContent=practice?'Guard':'Fire';
 bellKey.style.visibility=practice?'hidden':'';
 if(arc.journey?.rehearsal&&inFulling()&&['pause','journal'].includes(mode)){
   info.textContent='Rehearsal   ·   Your journey is kept separately';return
 }
 if(mode==='wardrobe'&&fitting.page===2){
  info.textContent=wasTouch?'Tap a piece, then choose a finish   ·   Tap your reflection to turn':controller?'D-pad   Select   ·   X   Turn   ·   LB   Motion   ·   A   Change   ·   B   Back':'Arrows   Select   ·   X   Turn   ·   Z   Motion   ·   E   Change   ·   I   Close';return
 }
 if(mode==='wardrobe'&&inFulling()){
  info.textContent=wasTouch?'Tap an item to inspect':controller?'D-pad Choose   ·   A Fit   ·   B Back   ·   Blades only':'Arrows   Choose   ·   E   Fit   ·   I   Close   ·   Blades only';return
 }
 if(mode==='play'&&inFulling()){
  info.textContent=wasTouch?'Tap Slash three times  ·  Match the blue point or dash past':controller?'X or RT    Cut    ·    LT    Guard    ·    Y    Talk    ·    B    Dash    ·    Left door to yield':'X or left mouse   Cut    ·    W / S   Height    ·    G or right mouse   Guard    ·    Shift   Dash    ·    E   Talk';return
 }
 if(mode==='wardrobe'){
  info.textContent=wasTouch?'Tap a row for details   ·   Tap your reflection to turn':controller?'D-pad   Select or turn page   ·   X   Inspect   ·   A   Action   ·   B   Back':'↑ ↓   Select   ·   ← →   Page   ·   X   Inspect   ·   E   Action   ·   I   Close';return
 }
 if(controller&&mode==='choice'){
   info.textContent='D-pad Choose   ·   A Confirm   ·   B Leave';return
 }
 if(mode==='title'){info.textContent=visitMenu.help();return}
 if(mode==='tale'){
   const kind=tale.act,back=controller?'Start   Skip':'Esc   Skip';
   if(kind==='packet'&&littlePacket.state().port)info.textContent=wasTouch?'×   Back':controller?'A   Back':'E   Back';
   else if(kind==='packet')info.textContent=wasTouch?'Hold either side to wind    ·    ×   Back':(controller?'Stick   Wind    ·    B   Back':'Left / Right   Wind    ·    Esc   Back');
   else if(kind==='window')info.textContent=wasTouch?'Touch an object    ·    ×   Back':controller?'D-pad   Select    ·    A   Use    ·    B   Back':'Arrows   Select    ·    E   Use    ·    Esc   Back';
   else if(kind==='kitchen')info.textContent=wasTouch?'Tap the sink, door or table':(controller?'Stick   Walk    ·    A   Use':'A / D   Walk    ·    E   Use')+'    ·    '+back;
   else if(kind==='penny')info.textContent=back;
   else if(kind==='book')info.textContent=wasTouch?'Hold the page':(controller?'Hold A':'Hold E')+'    ·    '+back;
   else if(kind==='linen')info.textContent=wasTouch?'Hold the cloth    ·    Back   Withdraw':controller?'Hold A   Give her your hand    ·    B   Withdraw':'Hold Space or E   Give her your hand    ·    Esc   Withdraw';
   else if(kind==='pear')info.textContent=wasTouch?'Touch a piece':(controller?'Stick   Choose    ·    A   Take':'Left / Right   Choose    ·    E   Take')+'    ·    '+back;
   else if(kind==='supper')info.textContent=wasTouch?'Hold to feed':(controller?'Hold Down':'Hold S or Down')+'    ·    '+back;
   else info.textContent=wasTouch?'Tap to advance':back;
   return
 }
 if(mode==='play'&&inSwim()){info.textContent=wasTouch?'Swim and kick':controller?'Stick  Swim   ·   A  Kick   ·   B  Dash   ·   Start  Skip':'Arrows  Swim   ·   Space  Kick   ·   Shift  Dash   ·   Esc  Skip';return}
 if(mode==='pause'&&inStory()&&passageBook.show){
   info.textContent=wasTouch?'Touch a room to trace its connections':controller?'D-pad    Trace a route    ·    R3    Local chart':'Arrow keys   Trace a route     ·     G   Local chart';return
 }
 if(mode==='pause'&&inStory()){
   info.textContent=wasTouch?'Tap an option':controller?'R3   World   ·   X   Journal   ·   View   Save   ·   Start   Back':'G   World    ·    J   Journal    ·    H   Guide    ·    R   Save    ·    O   Download    ·    Esc   Back';return
 }
 if(mode==='journal'){
  info.textContent=wasTouch?'Tap an option':controller?'X   Journal / Map    ·    Back   Save on map    ·    Start   Back':'J   Journal / Map     ·     H   Toggle guide     ·     R   Save on map     ·     O   Download on map     ·     Esc   Back';return
 }
 if(inSchool()&&mode==='play'){
   info.textContent=wasTouch?'Up or Down for height · Tap Slash on blue · Use to inspect':controller?'RS   Height    ·    X   Cut on blue    ·    Y   Inspect    ·    A   Jump':'A D   Move    ·    E   Inspect    ·    W / S   High / Low    ·    X   Cut on blue    ·    Aim and right-click';return
 }
 if(inFort()&&mode==='play'){
  info.textContent=wasTouch?'Up to climb · Down to sneak · Hold Use from behind · Tap coin to distract':controller?'Up Climb · Down Sneak · Hold Y Subdue · Back Throw coin · LT Guard · RS Aim · Start Plan':'W   Climb   ·   S   Sneak   ·   Hold E   Subdue   ·   R   Throw 1 G   ·   G   Guard   ·   Esc   Plan';return
 }
 if(onLine()&&mode==='play'){
  info.textContent=wasTouch?'Hold Use to swing   ·   Jump to leap   ·   Down to tread softly':controller?(padGuide.grab?'LB':'Y')+'   Hold for hooks   ·   A   Leap   ·   Y   Talk or inspect   ·   Down   Soft steps   ·   Start   Map':'E   Grab / Inspect   ·   Space   Leap   ·   S   Soft steps   ·   Esc   Map';return
 }
 if(onChoir()&&mode==='play'){
  info.textContent=wasTouch?'Bell to sound   ·   Grab   ·   Menu for chart':controller?'RB   Sound    ·    Y   Use    ·    '+(padGuide.grab?'LB':'Y')+'   Hold    ·    A   Kick    ·    B   Skim    ·    Start   Chart':'E   Take / Hold    ·    Space   Kick    ·    Shift   Skim    ·    V   Sound    ·    Tab   Chart    ·    Alt+P   Pixel style';return
 }
 if(inWood()&&mode==='play'){
  info.textContent=wasTouch?'Jump at a vine to catch it  ·  Jump  Leap  ·  Cut in air  ·  Down + Dash  Heel':controller?'Jump at a vine to catch it   ·   Stick   Climb or swing   ·   A   Leap   ·   X   Cut   ·   Down + B   Heel   ·   Start   Map':'Jump at a vine to catch it   ·   A D   Swing   ·   W S   Climb   ·   Space   Leap   ·   X   Cut   ·   S + Shift   Heel   ·   Esc   Map';return
 }
 if(mode==='play'&&paintedCelia()&&(onDock()||place==='liria')){
  const view=onDock()?'Look out from the pier':'Look out beside the ferry';
  info.textContent=wasTouch?'Hold ▲   '+view+'   ·   Tap to interact   ·   Menu for map':
    controller?'Hold ↑   '+view+'   ·   A   Jump   ·   Y   Use   ·   Start   Map':
      'Hold W   '+view+'   ·   Space   Jump   ·   T   Walk   ·   E   Use   ·   I   Gear';
  return
 }
 if(nearView.available()&&mode==='play'){
  info.textContent=wasTouch?'Move close and tap to interact  ·  Menu for map':controller?'Left stick   Move     ·     Y   Use     ·     RB   Near / Far     ·     Start   Map':'A D   Move     ·     T   Walk     ·     E   Use     ·     V   Near / Far     ·     I   Gear     ·     Esc   Map';return
 }
 if(peaceful()&&mode==='play'){
  info.textContent=wasTouch?'Move close and tap to interact  ·  Menu for map':controller?'Left stick Move   ·   Y Talk or inspect   ·   A Jump   ·   B Dash   ·   Start Map':'A D   Move   ·   Hold T   Walk   ·   E   Talk or inspect     ·     Space   Jump     ·     Shift   Dash     ·     I   Gear     ·     Esc   Town map';return
 }
 const triggers='LT Guard · RS Aim · RT Fire',hands='<b>LMB/Z</b> Fire &nbsp;<b>RMB/X</b> Cut';
 const keyhelp=mode==='choice'?'<b>↑ ↓</b> Choose &nbsp; <b>E</b> Confirm &nbsp; <b>Esc</b> Leave':mode==='play'?hands+' &nbsp;<b>G</b> Guard &nbsp;<b>I</b> Gear &nbsp;<b>Esc</b> Map':mode==='lock'?'<b>E</b> Set pin &nbsp; <b>Esc</b> Leave':mode==='end'?'<b>Enter</b> Return to title':mode==='talk'?'<b>E</b> Continue &nbsp; <b>Esc</b> Skip':mode==='dead'?'<b>Enter</b> Retry': '<b>↑ ↓</b> Select &nbsp; <b>Enter</b> Confirm &nbsp; <b>Esc</b> Back';
 info.innerHTML=wasTouch||matchMedia('(pointer:coarse)').matches ?(mode==='play'?(quietStory()?'Menu for the map and journal':objective()):'Tap an option or press Use') : controller?triggers+' · X Cut · A Jump · B Dash · Y Use · Start Map':keyhelp;
}
const mapping={KeyY:'choirVisit',F2:'proofVisit',KeyQ:'blueHour',F1:'visit',KeyN:'nelo',KeyI:'gear',KeyH:'guide',KeyG:'brace',KeyT:'town',KeyR:'register',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyZ:'shoot',KeyF:'shoot',KeyU:'shoot',Space:'jump',KeyX:'attack',KeyJ:'attack',KeyC:'dash',KeyK:'dash',ShiftLeft:'dash',ShiftRight:'dash',Enter:'use',KeyE:'use',KeyV:'toll',KeyL:'toll',Tab:'pause',Escape:'pause',KeyP:'pause',KeyM:'mute'};
// Desktop Steam layouts can send Enter for A. Remember what the key
// meant on the press, even if it opens a menu before being released.
let enterHeld;
function wake(){if(mode!=='loading') SFX.unlock()}
window.addEventListener('keydown',e=>{
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat){
   if(mode==='title'&&e.code==='KeyI'){e.preventDefault();importRun();return}
   if(mode==='pause'&&e.code==='KeyO'){e.preventDefault();exportRun();return}
   if(mode!=='tale'&&inStory()&&e.code==='KeyJ'&&['play','journal','pause'].includes(mode)){e.preventDefault();press.add('book');return}
 }
 if(e.code==='KeyQ'&&mode==='play'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&!sight.buttons){
   stowSight();note('Assisted aim',1);return
 }
 let k=e.code==='KeyO'&&mode==='title'&&route===4?'supperVisit':e.code==='KeyH'&&mode==='title'&&route===4?'yardVisit':e.code==='KeyU'&&mode==='title'&&route===4?'highVisit':mapping[e.code];
 if(e.code==='Enter'||e.code==='NumpadEnter'){
   if(!e.repeat)enterHeld=mode==='play'&&padGuide.enterJump?'jump':'use';
   k=enterHeld
 }
 if(!k||e.metaKey||e.ctrlKey||e.altKey)return;e.preventDefault();if(e.repeat)return;
 wake();if(wasTouch||controller&&!padRecent(900)){if(sight.device==='pad')stowSight();controller=wasTouch=false;infoUpdate()}if(k==='mute')return soundToggle();keys.add(k);press.add(k);
});
window.addEventListener('keyup',e=>{
 const k=e.code==='Enter'||e.code==='NumpadEnter'?enterHeld:mapping[e.code];if(k)keys.delete(k);if(e.code==='KeyU')keys.delete('highVisit');if(e.code==='KeyH')keys.delete('yardVisit')
});
function flush(){
 resetSight();keys.clear();press.clear();taps.clear();
 // A held pad button is sampled every frame. Forgetting it on the title
 // promotes the same A that confirmed Quit into a second, New Game edge.
 // readPad removes each latch on release, even after a streaming load.
 if(mode!=='title')pads.clear();
 for(const b of document.querySelectorAll('#touch button'))b.classList.remove('active')
}
function loseFocus(){flush();if(hero){hero.hold=0;hero.charging=false}if(mode==='play'||mode==='lock')pauseGame()}
window.addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
let lbGrab=null;
function readPad(){
 const p=playerPad();
 if(!p){lbGrab=null;return}
 // Bind the bumper on the edge so pausing a swing cannot toggle the
 // camera, and resuming with LB down cannot grab or interact.
 if(!p.buttons[4]?.pressed)lbGrab=null;
 else if(lbGrab===null)lbGrab=mode==='play'&&padGuide.grab;
 padSticks(p);
 const grip=mode==='play'&&!inSchool()?weaponMode():'pair';
 const trigger=(i,bit)=>p.buttons[i]?.pressed||p.buttons[i]?.value>((sight.triggers&bit)?.18:.32);
 sight.triggers=(trigger(7,1)?1:0)|(trigger(6,2)?2:0);
 sight.locked&=sight.triggers;
 const buttons=sight.triggers&~sight.locked;
 const primary=grip==='blade'?'attack':'shoot',secondary=mode==='play'&&!inSchool()?'brace':'attack';
 // Clicking the aim stick in play does nothing. In the menus it turns the chart.
 const m={brace:mode==='play'?-1:11,aim:-1,jump:0,shoot:lbGrab?-1:4,dash:1,attack:2,use:3,grab:-1,toll:5,register:8,pause:9,up:12,down:13,left:14,right:15};
 for(const k in m){
   const on=p.buttons[m[k]]?.pressed||k==='grab'&&lbGrab||k===primary&&(buttons&1)||k===secondary&&(buttons&2)||(k==='left'&&p.axes[0]<-.35)||(k==='right'&&p.axes[0]>.35)||(k==='up'&&p.axes[1]<-.35)||(k==='down'&&p.axes[1]>.35);
   if(on&&!pads.has(k)){
     pads.add(k);controllerInput();wake();
     if(mode==='title'&&['shoot','brace','toll','use'].includes(k))continue;
     if(mode==='title'&&k==='attack'&&!p.buttons[2]?.pressed)continue;
     if(k==='pause'&&mode==='title'){titleStart();continue}
     if(k==='dash'&&['pause','inspect','choice','shop','lock','ask','journal'].includes(mode))press.add('pause');
     else press.add(k)
   }else if(!on)pads.delete(k);
 }
}
function pointer(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*frameWidth()/r.width-uiOrigin(),(e.clientY-r.top)*H/r.height]}
for(const event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(event,e=>taps.delete(e.pointerId));
c.onpointerdown=e=>{
 e.preventDefault();if(mode==='loading')return;wake();
 // The screen still shows the old room. A tap can finish the turn,
 // but it cannot choose something in the room behind it.
 if(doorway.busy()){press.add('use');return}
 let [x,y]=pointer(e);
 if(e.pointerType==='touch'){stowSight();controller=false;wasTouch=true;infoUpdate()}
 for(let [l,t,w,h,fn] of choiceRects){if(x>=l&&x<=l+w&&y>=t&&y<=t+h){fn();return}}
 if(mode==='title')return;
 if(mode==='play'&&e.button===0&&(place==='assay'&&arc.journey.home.assay.work||
    onRoofs()&&arc.journey.lesson&&!arc.journey.rung&&interaction().active?.tag==='rope')){
   taps.set(e.pointerId,'use');press.add('use');if(e.isTrusted)c.setPointerCapture(e.pointerId);return
 }
 if(mode==='play'&&(peaceful()||inWood()&&e.button===0&&(hero.vine||!hero.grip&&vineReach(hero)||interaction().active))){
   if(e.button===0){
     if(inWood()&&hero.vine)press.add('jump');
     else if(inWood()&&!hero.grip&&vineReach(hero))press.add('use');
     else if(inWood())touchLiria((x+uiOrigin())/forestZoom()+forestLeft(),y/forestZoom()+forestTop());
     else if(nearView.available())nearView.touch(x+uiOrigin(),y);
     else touchLiria(x+uiOrigin()+leftEdge(),y+scrollYpx)
   }
   return
 }
 if(mode==='play'&&e.pointerType==='mouse'){
   if(e.button!==0&&e.button!==2)return;
   // A click emulated by a Steam trigger keeps the stick's aim.
   if(pointerLive()||sight.device!=='pad')mouseSight(e);
   mouseButtons(e.buttons&3||(e.button===0?1:2));
   if(e.isTrusted)c.setPointerCapture(e.pointerId);
   return
 }
 if(mode==='play'){if(focus)press.add('use');else if(surface>0&&abs(y+scrollYpx-surface)<50)splash(x+uiOrigin()+leftEdge(),420);else press.add('attack')}
 if(['talk','dead','lock','end'].includes(mode))press.add('use');
};
c.onpointermove=e=>{
 const swept=e.pointerType==='mouse'&&pointerSweep(e);
 if(mode==='play'&&!peaceful()&&e.pointerType==='mouse'){
   if(!swept&&!sight.buttons)return;
   mouseSight(e);
   if(sight.buttons)mouseButtons(e.buttons&3);
   return
 }
 const [x,y]=pointer(e);
 if(mode==='title'&&e.pointerType==='mouse')visitMenu.hover(x,y);
 const over=choiceRects.some(([l,t,w,h])=>x>=l&&x<=l+w&&y>=t&&y<=t+h);
 c.style.cursor=over||(mode!=='play'&&mode!=='title')?'pointer':'default'
};
function registerTouch(e){
 if(sight.device)stowSight();
 e.preventDefault();const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');let k=b?.dataset.k;if(taps.get(e.pointerId)===k)return;
 if(k){taps.set(e.pointerId,k);press.add(k)}else taps.delete(e.pointerId);
 for(const b of document.querySelectorAll('#touch button'))b.classList.toggle('active',held(b.dataset.k));
}
for(const b of document.querySelectorAll('#touch button')){
 b.onpointerdown=e=>{wake();b.setPointerCapture(e.pointerId);registerTouch(e)};
 b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))registerTouch(e)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{taps.delete(e.pointerId);for(const b of document.querySelectorAll('#touch button'))b.classList.toggle('active',held(b.dataset.k))}
}
const loaded=Object.entries(PICTURES).filter(([key])=>key!=='celiaModel');let ready=0;
function boot(){
 if(STREAM){stream.begin();return}
 Promise.all(loaded.map(([name,src])=>new Promise((resolve,reject)=>{
  let a=art[name]=new Image();a.onload=()=>{document.querySelector('#loading').textContent='MIRAMAR  ·  '+Math.round(++ready*100/loaded.length)+'%';resolve()};
  a.onerror=()=>reject(name);a.src=src;
 }))).then(()=>{westPier.load();document.querySelector('#loading').remove();setMode('title');SFX.scene('title');requestAnimationFrame(loop)})
 .catch(k=>{document.querySelector('#loading').textContent='Could not read '+k});
}
