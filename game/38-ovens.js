// A red supper tin means the bakery needs its night baker home.
function tinAvailable(){
 const f=arc.fort;
 return !flags.redTin&&!f?.charter&&!f?.saltPans.alarm&&
   !f?.saltPans.out[0]&&!f?.saltPans.out[2]
}
function offerTin(){
 say([['Alma','Lio used to put his ear to the oven door. Said he could hear which loaf would split.'],
   ['Alma','His mother’s gone into labour and he’s on the night watch. Someone has to get that bread out.'],
   ['Alma','The red tin means come home. Paz will cover his beat. Use the little cable beside the salt chest.']],
   ()=>{flags.redTin='carry';prize('The red tin');hint('Up under the last arch and out along the breakwater. Winch beside the salt chest.',6)})
}
function sendTin(byHand){
 const f=arc.fort;
 if(!pans()||f.charter||flags.redTin!=='carry')return;
 flags.redTin=byHand?'table':'line';f.tinTime=0;beep('cup');
 hint('Stay out of sight. Lio and Paz meet at the blue crate.',5)
}
function talkBaker(){
 const f=arc.fort;
 const paz=f.saltPans.out[2];
 if(!flags.bakeryKey){
   say([['Lio','It’s a girl. I’m twenty-six years older than my sister. I’ve been an only child a very long time.'],
     [localHero(),'Did the bread split?'],
     ['Lio','Every last one. We’re calling her Rosa.'],
     ['Lio','Here. The bakers use a stair over the scales. It’s the chapel door on the breakwater. Mind the last step.']],
     ()=>{flags.bakeryKey=true;prize('Baker’s stair key')});
   return
 }
 say([['Lio',!paz?'Paz takes the heel. I keep telling her the middle costs exactly the same.':
   paz.quiet?(f.charter?'Paz came in with the marks of a rope on her wrists. I cut the bread for her.':'She’ll be late. I’ll stay till she gets here.'):
   'I keep the heel by the door until closing. It goes to the dog now.']])
}
function bakerStair(){
 arrive('weighHouse',969,221,-1);
 hint('The baker’s stair opens beside the alarm cord.',3.4)
}
function shiftGuide(){
 if(!fortLeft(place))return fortTask();
 if(!pans())return 'Upper sentries can follow you on the rope ladders.';
 const f=arc.fort;
 if(flags.redTin==='home')return flags.bakeryKey?'Lio’s key opens the chapel on the breakwater. The stair comes out over the scales.':'Lio has gone to the bakery below the awnings in Santa Liria.';
 if(yard().alarm)return 'A bell has called the reserve. Reset to try the quiet watch again.';
 if(yard().out[0]||yard().out[2])return 'A missing partner sends the other guard to check their beat.';
 if(flags.redTin==='carry')return 'Send the red tin from the winch beside the chest. Keep both guards on duty.';
 if(flags.redTin)return 'Keep Lio and Paz undisturbed at the blue crate until they finish talking.';
 return 'Ask Alma about the red tin in the Lower Bell to get Lio home.'
}
