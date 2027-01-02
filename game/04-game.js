const lockTargets=[.32,.72,.46];
let lockDir=1;
function stock(){
 const items=[
   ['Pearl tonic',8,null,'Refill all hearts and Bell charge.'],
   ['Sunsteel edge',30,'saber','Temper your saber. All hits deal one extra damage.']
 ];
 if(sector())items.push(['Quick spring',120,'spring','Wind the pistol to full charge a third faster.'],
   ['Toll rights',85,'rights','The hotel pays you 6 G every time you defeat a guard with a saber.']);
 items.push(['Leave',0,null,'Return to the landing.']);
 return items
}
function purchase(i){
 let [label,cost,item]=stock()[i];
 if(!cost){setMode('play');noticeTime=0;return}
 if(i===0&&hero.hp>=hero.max&&hero.power>=100){note('Already restored');return}
 if(flags[item]){note(worn(item)?'Already equipped':'In your bag');return}
 if(coins<cost){note('Not enough gold');beep('miss');return}
 coins-=cost;
 if(i===0)heal();else{flags[item]=true;beep('shop');note(label+' equipped')}
}
function pin(){
 const gap=abs(lockP-lockTargets[lockIndex]);
 if(gap<.117+lockHelp*.043){
  lockIndex++;lockP=0;lockDir=1;lockMistake=0;lockHelp=0;beep('lock');
  if(lockIndex===3){beep('open');lockOpen()}
 }else{
  lockMistake=.38;lockHelp=Math.min(5,lockHelp+1);beep('miss');
 }
}
function actPause(i){
 if(i===4){resume();replayRoom();return}
 if(i===0)resume();
 if(i===1)soundToggle();
 if(i===2){resume();retry()}
 if(i===3){askFrom='pause';setMode('ask');menuIndex=0}
}
// Quit leads to a choice. The title can also be left, so a game opened
// fullscreen by Steam or play-linux never strands the player.
let askFrom='pause';
// Five-button pauses put the trip home fourth and Quit last, where Quit
// sits in every other pause. Actions keep their numbers; only the order moves.
const pauseSlot=i=>i===3?4:i===4?3:i;
function askExit(){askFrom='title';menuIndex=0;beep('move');setMode('ask')}
function exitGame(){
 beep('move');
 try{window.close()}catch{}
 // An app window closes. A browser tab refuses; say how to leave instead.
 setTimeout(()=>{
   if(window.closed)return;
   if(mode==='ask')setMode(askFrom==='title'?'title':'pause');
   registerNotice('Close the window to exit   /   Alt+F4',true)
 },350)
}
// Start confirms on the title, as on a console. Fullscreen stays on F11
// and the screen button, so a Steam launch never drops to the desktop.
function titleStart(){
 if(visitMenu.open||route!==4||!currentSlot())press.add('use');
 else continueRun()
}
function menuInputs(dt){
 if(mode==='title'){visitMenu.handle();return}
 if(mode==='inspect'){handleKeepsake(dt);return}
 let change=any('up','left')?-1:any('down','right')?1:0;
 if(mode==='journal'){
  if(hit('pause')||any('book','attack','use','jump'))setMode('pause');
  else if(hit('guide')||hit('toll'))toggleGuide();
  else if(change)turnPage(change)
 }else if(mode==='choice'){
  chooseLiria(change)
 }else if(mode==='talk'){
  if(hit('pause')||confirm())nextLine(hit('pause'))
 }else if(mode==='dead'){
  if(confirm())retry();else if(hit('pause'))resetTitle()
 }else if(mode==='end'){
  if(confirm()||hit('pause'))resetTitle()
 }else if(mode==='ask'){
  const n=askFrom==='title'?2:3;
  if(change)menuIndex=(menuIndex+change+n)%n;
  if(hit('pause')||confirm()&&!menuIndex){menuIndex=0;setMode(askFrom==='title'?'title':'pause')}
  else if(confirm())(menuIndex===n-1?exitGame:resetTitle)()
 }else if(mode==='shop'){
  if(change){shopIndex=(shopIndex+stock().length+change)%stock().length;beep('move');noticeTime=0}
  if(hit('pause'))purchase(stock().length-1);else if(confirm())purchase(shopIndex)
 }else if(mode==='wardrobe'){
  wardrobeControls()
 }else if(mode==='pause'){
  if(inStory()&&passageBook.handle(change))return;
  if(controller&&hit('shoot')){changeLens();return}
  if(any('gear','toll')){openWardrobe();return}
  if(inStory()&&any('book','attack')){openBook();return}
  if(inStory()&&hit('guide')){toggleGuide();return}
  if(hit('register')){saveRun();return}
  let n=sector()?5:4;if(change){menuIndex=n===5?pauseSlot((pauseSlot(menuIndex)+5+change)%5):(menuIndex+n+change)%n;beep('move')}
  if(hit('pause'))resume();else if(confirm())actPause(menuIndex)
 }else if(mode==='lock'){
  lockMistake-=dt;
  if(lockMistake<0){
    lockP+=lockDir*(.65+lockIndex*.1)*dt;
    if(lockP>=1||lockP<=0){lockDir*=-1;lockP=clamp(lockP,0,1)}
  }
  if(hit('pause'))setMode('play');else if(confirm())pin()
 }
}
function update(dt){
 frameClock.before();
 clock+=dt;noticeTime-=dt;
 if(mode==='tale'){taleStep(dt);press.clear();return}
 if(mode!=='play'){menuInputs(dt);press.clear();return}
 if(inSwim()&&swimKeys()){press.clear();return}
 if(hit('gear')){openWardrobe();press.clear();return}
 if(inStory()&&hit('book')){openBook();press.clear();return}
 if(hit('pause')){pauseGame();press.clear();return}
 fade=Math.max(0,fade-dt);shake=Math.max(0,shake-dt*25);elapsed+=dt;
 if(freeze>0){freeze-=dt;return}
 T+=dt;local+=dt;tipTime-=dt;toastTime-=dt;
 if(inStory()){
   checkWatch(dt);recordDiscoveries(dt);
   if(mode!=='play'){press.clear();return}
 }
 nearView.step(dt);
 if(inPainted()){
   const from=place;paintedStep(hero,dt);
   if(place!==from||mode!=='play'){press.clear();return}
 }
 else if(folkBook[place])folkStep(dt);
 if(onChoir()){tickChoir(dt);if(mode!=='play'){press.clear();return}}
 if(place==='assay'&&arc.journey.home.assay.work){
   tickAssay(dt);bodyStep(hero,dt);westPier.step(hero,dt);visualStep(dt);follow(dt);
   press.clear();return
 }
 if(inFort()){fortBefore(dt);reliefStep(dt)}
 if(hit('use')&&!(place==='supper'&&arc.journey.home.guest.work)&&!landfall.busy()&&!hero.vine&&!(inFort()&&hero.bind)){
   if(inFort()&&silentHold()){press.clear();return}
   let a=interaction().active;
   if(a){doorway.take(a);press.clear();return}
   else if(onChoir()&&hero.wet&&nearLivingHold(hero)){}
   else if(flags.cup&&hero.wet)useCurrentCup();
   else if(!washingRun.speaking())hint(objective(),3)
 }
 if(inLiria()){
   liriaTick(dt);
   if(mode!=='play'){press.clear();return}
 }
 waterStep(dt);let old=place;
 // At the breach the rising camera and the current have sole control.
 // Running ordinary surface physics too caused a second exit on each tick.
 if(!inSwim()||!tale.rise)goHero(dt);
 if(inSwim())swimWake(hero,dt);
 if(inWood())SFX.wood?.(hero.x,hero.y,T,windStrength(hero));
 if(old===place&&mode==='play'){bodyStep(hero,dt);if(inStory())bodyMemory.tick(hero,dt);westPier.step(hero,dt);harbourResponse.step(hero,dt);if(inFort())fortAfter(dt);combat(dt);visualStep(dt);if(sector())follow(dt)}
 focus=interaction().active;
 press.clear()
}
let lastTime=0,carry=0;
// One bad frame must never stop the game. A fault in a step or in the
// painting is written to the console (the desktop program keeps it in
// play-log.txt), the canvas state is cleaned up, and play goes on.
const faults={seen:new Map(),
 note(where,e){
   const line=where+' · '+place+' · '+mode+' · '+(hero?Math.round(hero.x)+','+Math.round(hero.y):'')+' · '+String(e?.stack||e).split('\n').slice(0,4).join(' | ');
   const key=where+String(e?.message),n=(this.seen.get(key)||0)+1;
   this.seen.set(key,n);
   if(n<=3)console.error('[hwm] '+line)
 }
};
function loop(ms){
 // A pointer, file import or the previous fixed step can change the room.
 // Never advance a hidden encounter, even for one catch-up step.
 if(STREAM&&stream.wait())return;
 let dt=lastTime?clamp((ms-lastTime)/1000,0,.08):.0167;lastTime=ms;
 try{
   detail.pace(dt);readPad();carry+=dt;
   if(doorway.show(dt)){carry=0;requestAnimationFrame(loop);return}
   while(carry>=STEP){
     carry-=STEP;doorway.run(()=>update(STEP));
     // The room changes inside update. Give the turn this very frame,
     // including its first pose, before any tick or paint at the other end.
     if(doorway.busy()){doorway.show(0);carry=0;requestAnimationFrame(loop);return}
     if(STREAM&&stream.wait())return
   }
 }catch(e){faults.note('step',e);press.clear();frameClock.cut()}
 try{render(frameClock.phase(carry,dt))}
 catch(e){faults.note('paint',e);g.reset?.();c.width=c.width}
 requestAnimationFrame(loop)
}
