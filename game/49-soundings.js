// A practice floor below the quay. Reuse the real weapon clock and contact
// test. The instructor can neither wound the player nor pay out any loot.
function captainFree(){
 return !!(arc.fort?.charter&&arc.fort.weighHouse.out[4]?.quiet)
}
function enterSchool(first){
 resetSight();SFX.scene('shore');SFX.wet(false);setMode('play');
 recruit('warden',578,475,0);
 Object.assign(list[0],{drill:true,shield:0,face:-1,practising:false,score:0,
   captain:!!flags.passage&&captainFree()&&!flags.counterstroke});
 if(first)banner('The Sounding House',1.6);

}
function schoolObjects(near){
 const e=list[0];
 near(103,462,'Pilot book','book',readPilot,true,94,112);
 if(flags.pilot)near(285,466,'Tap the glass','glass',tapGlass,true,78,116);
 if(!e.practising)
   near(531,481,e.captain?'The captain':'Fence','lesson',()=>lesson(e),true,156,93);
 near(863,481,flags.passage?'Orpheum':'Three pins','tunnel',()=>{
   if(flags.passage)arrive('atrium',290,581,1);
   else say([['The eastern gate','Three pins rest in the lock. A wire from each leads to the brass man’s sword.']])
 },true,82,105)
}
function tapGlass(){
 const e=list[0];
 if(T-(e.knock??-5)<3.6)return;
 e.answered=0;e.knock=T;beep('tink');ring(285,461,31,cold,.36)
}
function answerWindow(e){
 const elapsed=T-(e.knock??-5);
 if(elapsed<1.5||elapsed>3.6)return;
 const times=flags.nameLight?[1.5,1.78,2.12,2.64]:[1.5,1.78];
 const n=times.filter(t=>elapsed>=t).length;
 if(n===(e.answered||0))return;
 e.answered=n;beep('tink');
 if(n===times.length){
   flags.reply=true;recordNote(flags.nameLight?'knockBack':'window')
 }
}
function readPilot(){
 flags.pilot=true;recordNote('crossing');
 say([['Pilot book','A list of births in the city on the whale. The dates are given in miles from Santa Liria.'],
   [localHero(),which==='celia'?'Birdy, look. You can be born in the same bed as your sister, two thousand miles apart.':
   'My father’s handwriting. He’s put the distance in, down to the last yard. He’s left the name blank.'],
   ['In a child’s hand','There is a place on the glass where the putty has come out. You can knock.'],
   ['Margin note','Three quick taps of the saber. Let the first two find flesh. Lift the last stroke for a rising cut or turn it down to dive.'],
   ['Inside the cover','The brass man opens the road to the Orpheum. Face him at a sword’s length. Answer each light as it turns blue.']])
}
function lesson(e){
 const drill=wasTouch?'Tap Slash with Up, alone or with Down. Release it between cuts.':
   controller?'Tap X with Up, alone or with Down. You can aim with the right stick.':
   'Tap X with Up, alone or with Down. Or point high, level or low and right-click.';
 const intro=e.captain?[
  ['The captain','You tied the knot loose on my left wrist. I wondered if you’d noticed the scar.'],
  [localHero(),which==='celia'?'I wanted you to be able to eat.':'I wanted the rope back.'],
  ['The captain','Three in a row, then. Keep the point going after our blades touch. There’s a second man behind me.']
 ]:[['The brass man','Watch the little flame at my head, ribs or knee. Face me. Match the height when it flashes blue.']];
 if(!flags.passage||e.captain)intro.push(['On the hilt',drill]);
 const begin=()=>{
   e.practising=true;e.score=0;e.feedback='';setPhase(e,'idle',.68);hero.face=hero.x<e.x?1:-1;
   tipTime=toastTime=0
 };
 if(flags.passage&&!e.captain)begin();else say(intro,begin)
}
function schoolStep(e){
 answerWindow(e);
 if(!e.practising)return;
 if(e.phase==='wind'&&e.cool<=0){setPhase(e,'rush',.19);return}
 if(e.phase==='rush'&&e.age>=.067){schoolMiss(e,'Late');return}
 if(e.phase==='rest'&&e.cool<=0)setPhase(e,'idle',.19);
 if(e.phase!=='idle')return;
 e.face=hero.x<e.x?-1:1;
 if(!inMeasure(e,hero)||e.cool>0)return;
 e.lineHeight=(e.captain?[1,-1,0]:[0,-1,1])[e.score];
 e.feedback='';setPhase(e,'wind',e.captain?.51:.88);
 beep(['steelHigh','steelMid','steelLow'][e.lineHeight+1])
}
function schoolMiss(e,msg){
 if(e.captain)e.score=0;
 e.feedback=msg;beep('ricochet');
 burst(e.x+72*e.face,e.y+42*lineOf(e),7,gold,96);
 setPhase(e,'rest',.79)
}
function schoolAnswer(e){
 e.score++;e.feedback='Clean';setPhase(e,'rest',.63);
 const x=e.x+76*e.face,y=e.y+42*lineOf(e);
 burst(x,y,21,cold,205);ring(x,y,64,cream,.3);beep('parry');freeze=.054;
 if(e.score<3)return;
 freeze=0;
 e.practising=false;
 if(e.captain){
   flags.counterstroke=true;recordNote('counterstroke');
   say([['The captain','That’s him. You took a button off his coat.'],
    ['Second point','Your counter now sends a blade of water past the first opponent. The next sentry in line will feel it.']]);
   e.captain=false
 }else if(!flags.passage){
   flags.passage=true;recordNote('lesson');
   e.captain=captainFree();
   say([['The eastern gate','Three little clicks. Warm air comes up the passage. Someone is tuning the organ.'],
    ['Moon catch','You can turn violet crescents now. Look for the white pearl in a shot. Black spines still go through steel.'],
    ...(e.captain?[['The captain','I used to wind that fellow up for my father. Come here. Let’s see how you do against me.']]:[])])
 }else note('Three clean cuts',1.3)
}
function schoolHUD(){
 const e=list[0];
 if(!e.practising||mode!=='play')return;
 const pos=['High','Middle','Low'][lineOf(e)+1];
 const key=wasTouch?'Slash':'X';
 let text=e.feedback;
 if(!inMeasure(e,hero))text='Step closer';
 else if((e.x-hero.x)*hero.face<=0)text='Face the blade';
 else if(e.phase==='wind'||e.phase==='rush'){
   const input=['Up + '+key,key,'Down + '+key];
   text=pos+'   /   '+input[lineOf(e)+1]+'   /   '+(inTime(e)?'Now':'Wait')
 }
 const live=inTime(e);
 box(179,599,602,54,'#070f27ed',live?cold:'#997459');
 for(let i=0;i<3;i++)gem(208+i*23,626,8,i<e.score?cold:'#64577a');
 pix((text||'Ready').replaceAll('   /   ',' / '),516,616,3,live?cold:cream)
}
function schoolLights(){
 // Threads of rising air stop at the edges of the observation window.
 for(let i=0;i<46;i++){
   const x=241+(i*103)%485+Math.cos(i+T)*5,y=388-(i*179+T*(i%5+9))%280;
   if(y<80+Math.abs(480-x)*.46)continue;
   g.fillStyle=i%5?'#c6feff87':'#e1fffdc2';g.fillRect(Math.round(x),Math.round(y),i%2+1,2)
 }
 const e=list[0],t=T-(e.knock??-5);
 if(e.answered&&t<3.6){
   const k=1-(t-[1.5,1.78,2.12,2.64][e.answered-1])/.24;
   if(k>0){shine(340,177,39*k,'#ffe756e0');star(340,177,13*k,cream)}
 }
 if(flags.passage)shine(863,479,88+Math.sin(T)*8,'#ffd37675')
}
