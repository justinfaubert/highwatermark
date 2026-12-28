const lockTargets=[.32,.72,.46];
let lockDir=1;
const goods=[['Pearl tonic',8],['Sunsteel edge',30],['Leave',0]];
function purchase(i){
 if(i===2){setMode('play');noticeTime=0;return}
 if(i===0&&hero.hp>=hero.max&&hero.power>=100){note('Already restored');return}
 if(i===1&&flags.saber){note('Edge already fitted');return}
 let cost=goods[i][1];if(coins<cost){note('Not enough gold');beep('miss');return}
 coins-=cost;
 if(i===0)heal();else{flags.saber=true;beep('shop');note('Sunsteel fitted')}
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
 if(i===0)resume();
 if(i===1)soundToggle();
 if(i===2){resume();retry()}
 if(i===3){setMode('ask');menuIndex=0}
}
function menuInputs(dt){
 let change=any('up','left')?-1:any('down','right')?1:0;
 if(mode==='title'){
  if(change){selected=1-selected;beep('move')}
  if(confirm())start(selected)
 }else if(mode==='talk'){
  if(hit('pause')||confirm())nextLine(hit('pause'))
 }else if(mode==='dead'){
  if(confirm())retry();else if(hit('pause'))resetTitle()
 }else if(mode==='end'){
  if(confirm()||hit('pause'))resetTitle()
 }else if(mode==='ask'){
  if(change)menuIndex=1-menuIndex;
  if(hit('pause')||confirm()&&!menuIndex){menuIndex=0;setMode('pause')}else if(confirm())resetTitle()
 }else if(mode==='shop'){
  if(change){shopIndex=(shopIndex+3+change)%3;beep('move');noticeTime=0}
  if(hit('pause'))purchase(2);else if(confirm())purchase(shopIndex)
 }else if(mode==='pause'){
  if(change){menuIndex=(menuIndex+4+change)%4;beep('move')}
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
 clock+=dt;noticeTime-=dt;
 if(mode!=='play'){menuInputs(dt);press.clear();return}
 if(hit('pause')){pauseGame();press.clear();return}
 fade=Math.max(0,fade-dt);shake=Math.max(0,shake-dt*25);elapsed+=dt;
 if(freeze>0){freeze-=dt;return}
 T+=dt;local+=dt;tipTime-=dt;toastTime-=dt;
 if(hit('use')){
   let a=interaction().active;
   if(a){a.fn();press.clear();return}
   else hint(objective(),3)
 }
 waterStep(dt);let old=place;goHero(dt);
 if(old===place&&mode==='play'){combat(dt);visualStep(dt)}
 focus=interaction().active;
 press.clear()
}
let lastTime=0,carry=0;
function loop(ms){
 let dt=lastTime?clamp((ms-lastTime)/1000,0,.08):.0167;lastTime=ms;
 readPad();carry+=dt;
 while(carry>=STEP){update(STEP);carry-=STEP}
 render();requestAnimationFrame(loop)
}
