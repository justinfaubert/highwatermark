// Two connected yards, one garrison. Attempts remember who was taken out,
// including their bodies. The loot and charter survive a new watch.
const inFort=()=>place==='saltPans'||place==='weighHouse';
const pans=()=>place==='saltPans';
const fortScene=()=>arc.fort?.charter?'liria':'serein';
const yard=()=>arc.fort[place];
const railX=()=>pans()?[382,1036,1338,1790]:[354,781,1139,1567];
const shelters=()=>pans()?[[299,610],[744,610],[1301,610],[1842,610],[633,390],[1430,401]]:
 [[191,610],[820,610],[1190,610],[1780,610],[424,401],[1490,401]];
const inCover=(x,y)=>shelters().some(([u,v])=>abs(x-u)<68&&abs(y-v)<12);
const duties={
 // Spawn, sole, facing, patrol left/right, reachable left/right, captain.
 saltPans:[[440,610,1,397,703,254,821],[945,390,-1,680,967,623,1007],
   [1013,610,1,906,1194,615,1418],[1543,401,1,1421,1698,1397,1754],[1654,610,-1,1470,1720,1270,1837]],
 weighHouse:[[643,610,-1,423,702,265,794],[530,401,1,466,668,407,735],
   [961,610,1,888,1201,635,1509],[1470,401,-1,1241,1494,1197,1514],[1666,610,-1,1400,1753,1180,1830,true]]
};
function watchState(){return {out:{},cut:false,alarm:false}}
function newWatch(){
 return {saltPans:watchState(),weighHouse:watchState(),spotted:0,quiet:0,coin:null,noise:null}
}
function fortLeft(id){
 const r=arc.fort[id];
 return duties[id].length+Number(r.alarm)-Object.keys(r.out).length
}
function garrison(){return fortLeft('saltPans')+fortLeft('weighHouse')}
function anyAlarm(){return arc.fort.saltPans.alarm||arc.fort.weighHouse.alarm}
function startFort(){
 if(mode!=='title')return;
 route=0;start(selected,'fort')
}
function postSalt(id){
 const row=duties[place][id]||[1790,610,-1,1160,1735,135,1816];
 const [x,floor,face,a,b,l,r,captain=false]=row;
 const body=yard().out[id];
 enemy('salt',x,floor-70,0);
 const e=list.at(-1);
 Object.assign(e,{id,floor,face,a,b,l,r,captain,hp:captain?44:18,max:captain?44:18,
   phase:'patrol',w:114,suspicion:0,pace:0,walk:0,linger:0,seenBodies:{},rethink:0,stun:0,
   recoil:0,seen:false,dead:!!body,call:0});
 if(body){e.x=body.x;e.face=body.face;e.home=!!body.home;restorePursuitBody(e,body)}
 return e
}
function enterFort(first,retry){
 const f=arc.fort??=newWatch();
 f.coin=f.noise=null;f.surf=false;f.lastStep=null;
 hero.inv=.65;hero.kickFloat=0;
 if(!f.charter)for(let i=0;i<duties[place].length+Number(yard().alarm);i++)postSalt(i);
 if(!f.charter)restoreWatch(retry);
 SFX.scene(fortScene());SFX.wet(false);setMode('play');
 if(first)banner(rooms[place].name,1.8);
 if(first&&pans()&&flags.redTin==='carry')hint('Send the tin at the winch beside the chest. Keep Lio and Paz on duty.',7);
 else if(flags.cup&&pans()&&!f.charter)hint('Crouch by the surf and toss to fill the cup. Toss low again to put out a lamp.',6);
 else if(first&&pans())hint(wasTouch?'Sneak with Down. Hold Use behind a guard. Tap the coin to distract.':
   controller?'Sneak with Down. Hold Y behind a guard. Back throws a coin.':
   'S to sneak. Hold E behind a guard. W climbs brass. Esc for the plan.',10);
 else if(first)hint('To bind the captain, cut the line above the scales or wait for surf.',6);
 else if(!f.charter)hint(fortTask(),4);
 if(f.charter)hint('The salt boat now sails from both ends of the fort.',4)
}
function resetWatch(){
 if(arc.fort.charter){arrive('liria',1158,584,-1);return}
 askLiria('Reset both yards',flags.redTin==='home'?'Lio stays at the bakery. The rest of the watch returns. Keep your equipment and opened chests.':'The whole garrison returns. Keep your equipment and opened chests. No spent coins are refunded.',[
  ['Reset watch',()=>{arc.fort=newWatch();list=[];
   if(flags.redTin==='home')arc.fort.saltPans.out[0]={home:true,x:80,floor:610,face:-1};
   else if(flags.redTin)flags.redTin='carry';
   arrive('saltPans',140,610,1,true);banner('Fresh watch')}]
 ])
}
function fortTask(){
 const f=arc.fort;
 if(f.charter)return 'The salt boat runs to Santa Liria. Check on Nico and Alma.';
 if(!garrison())return pans()?'Take the east gate. Claim the charter at the far end.':'Claim the salt charter on the lower right.';
 if(!fortLeft(place))return pans()?'The outer yard is clear. Walk east into the Weigh House.':'The salt pans still have a watch. Leave to the west.';
 if(yard().alarm)return 'The reserve has answered. Clear the watch or reset both yards.';
 return pans()?'Clear both yards or slip through. The upper bell calls the reserve.':'Use salt to balance the gem. The charter requires both yards clear.'
}
function fortBoat(t){
 const go=()=>arrive('saltPans',140,610);
 // A short visit has no breakwater to walk, so the boat still takes everyone.
 const short=!inStory();
 if(short&&!arc.fort?.charter&&!flags.bakeryKey){go();return}
 const options=[['Return to Fort Serein',go]];
 if(short&&flags.bakeryKey)options.push(['Baker’s stair',bakerStair]);
 if(arc.fort?.charter&&visited.includes('atrium'))options.unshift(['Salt boat to Orpheum',()=>arrive('atrium',1125,300,-1)]);
 if(arc.fort?.charter==='kitchen'&&t.batch!=='jar'&&hero.hp<hero.max)options.push(['Eat at the quay',heal]);
 askLiria('The salt boat',visited.includes('atrium')?'We’re taking the salt up to the theatre. Coming?':'Once you find the Orpheum, the boat can take you back.',options)
}
function fortObjects(near){
 const f=arc.fort;
 function spot(x,y,n,tag,fn,r=94){near(x,y-65,n,tag,fn,true,r,87)}
 if(!yard().cut&&!yard().alarm&&!f.charter)spot(pans()?1194:960,pans()?217:221,'Cut alarm','cord',()=>{
   yard().cut=true;beep('slash');banner('Line severed',1.35);
   hint('Calls cannot reach the reserve in this yard.',3.5)
 });
 if(f.charter){
   if(pans()){
     spot(510,610,'Inez','worker',()=>fortReport('Inez'));
     spot(850,390,'Nico','worker',()=>fortReport('Nico'))
   }else{
     spot(780,610,'Alma','worker',()=>fortReport('Alma'));
     spot(1470,610,'Nico','worker',()=>fortReport('Nico'))
   }
 }
 if(pans()){
   if(!f.charter&&flags.redTin==='carry'&&!yard().alarm&&!yard().out[0]&&!yard().out[2]){
     spot(348,409,'Send tin','winch',()=>sendTin(false),78);
     spot(watchTable(),610,'Set tin','serve',()=>sendTin(true),78)
   }
   if(!flags.felt)spot(226,409,'Pick lock','felt',()=>{
     lockIndex=lockP=lockHelp=lockMistake=0;lockDir=1;setMode('lock');beep('lock')
   });
   if(!f.sack&&!flags.pelican)spot(1247,610,'Take salt','sack',takeSalt,84)
 }else{
   if(!flags.pelican){
     if(!f.sack)spot(573,401,'Weigh salt','sack',takeSalt);
     spot(1348,401,f.sack?'Swap for gem':'Take gem','eye',takeEye,112)
   }
   spot(1790,610,f.charter?'Salt boat':garrison()?'Read charter':'Take fort','charter',charter,hero.ground?102:0)
 }
}
function openSaltChest(){
 flags.felt=true;beep('open');
 say([['Felt soles   +40 G','Layers of blue wool under the salt cutters’ boots. You can sneak faster and land a long fall without a sound.']],()=>{coins+=40;prize('Felt soles   +40 G')})
}
function takeSalt(){
 arc.fort.sack=true;prize('One measure of salt');
 hint('Swap it for the gem on the right pan of the scales.',5)
}
function takeEye(){
 const f=arc.fort;
 function take(){
   if(!f.sack&&!yard().cut&&!f.charter)soundAlarm(1348);
   f.swapped=f.sack;f.sack=false;flags.pelican=true;flags.returns=0;
   say([['Pelican Eye','An enamelled clasp. Return three enemy darts with the saber to mend a heart. Each return feeds the Bell.'],
     ['A scratched instruction','The scales can tell a grain of salt from a ruby. They cannot tell a man from his weight in salt.']])
 }
 if(!f.sack&&!yard().cut&&!yard().alarm&&!f.charter){
   askLiria('Tripwire','The chain runs to the alarm. Salt on the left pan weighs as much as this jewel.',[['Take it anyway',take]])
 }else take()
}
function pelicanReturn(){
 hero.power=Math.min(100,hero.power+11);
 flags.returns=(flags.returns+1)%3;ring(hero.x,hero.y-82,40,'#ff8173',.45);
 if(flags.returns===0&&hero.hp<hero.max){hero.hp++;float(hero.x,hero.y-148,'+1 HP',cream);beep('heal')}
}
function charter(){
 const f=arc.fort;
 if(f.charter){arrive('liria',1158,584,-1);return}
 if(garrison()){
   say([['The charter','Eleven boats impounded for carrying salt to Santa Liria without a licence. Seven of the captains have made their mark.'],
     ['The entry below','When the last watch has stood down, the bearer of this book shall set the price of salt.']],
     ()=>hint(garrison()+' still on watch across both yards.',4));return
 }
 const silent=!anyAlarm();
 const ghost=silent&&!f.spotted&&f.quiet+Number(!!f.saltPans.out[0]?.home)===10;
 const bounty=170+(silent?80:0)+(ghost?100:0);
 const award=way=>{
   if(flags.redTin&&flags.redTin!=='home')flags.redTin='missed';
   f.charter=way;delete f.saltPans.posted;delete f.weighHouse.posted;f.bounty=bounty;f.coin=f.noise=null;
   flags.mantle=silent;
   coins+=bounty;hero.hp=hero.max;hero.power=100;
   for(const id of ['saltPans','weighHouse'])arc.cleared[id]=true;
   list=[];shots=[];SFX.scene('liria');beep('win');
   const lines=[['Fort Serein   +'+bounty+' G',way==='boat'?
    'The fleet keeps the scales. Nico will pay eighteen gold a route to his partners. The kitchens still have to buy their salt.':
    'The market keeps the scales. The salt boats give up their extra share. Alma can pack a ration for every dangerous crossing.']];
   if(silent)lines.push(['The white mantle','The garrison never rang for help. Their captain’s mantle lets you kick off the outer walls of the Arcade.']);
   if(captainFree())lines.push(['A note on the scales','You left me my sword. I’ll be under the cobbler’s stair, down where the whale passes. Bring yours.']);
   else if(f.weighHouse.out[4]?.quiet===false){
     flags.saltEdge=true;recordNote('cutlass');
     lines.push(['Violet salt','The captain’s saber has a notch near the point. The third stroke of your chain can hook away a waiting shield.'])
   }
   if(ghost)lines.push(['A watch unbroken',f.saltPans.out[0]?.home?'Nine sentries wake bound. The tenth is pulling loaves from an oven. The unopened payroll added 100 G.':'Ten people wake with their hands bound. No one has a description to give. The unopened payroll added 100 G.']);
   lines.push(['Nico','I can put in at the Orpheum once you’ve found it. Look for the salt on the quay.']);
   say(lines,()=>{banner('Fort Serein   +'+bounty+' G');hint('Use the desk again to sail home.',5)})
 };
 askLiria('Who holds the scales?',bounty+' G in the treasury. Choose the fleet for double net dividends or Alma for a ration that heals the first wound in each hostile room.',[
   ['Fleet   /   18 G per route',()=>award('boat')],
   ['Kitchen   /   field ration',()=>award('kitchen')]
 ])
}
function fortReport(who){
 const f=arc.fort,boat=f.charter==='boat';
 if(who==='Inez'){
   say([['Inez',f.quiet===10?'Ten lengths of cord, all of them mine. I’ve come to get them back.':
     'The sailors want me to make a flag. I’ve cut up the last one for bandages.'],
     ['Inez','Under the old flag I found a petition. Two hundred families on the far shore have signed it.'],
     ['The petition','One night of every year, let the two seas touch. We will take our chances with the houses.'],
     ['Inez','Our street is the lowest. They must know that. Some of them used to live in it.']]);return
 }
 const lines=who==='Alma'?[
   ['Alma',boat?'Fish is cheap again. Shame it costs more to salt one than to buy it.':'I sent bread and salt with the fleet. You’ll find a little in your pack.'],
   ['Alma','There’s an old agreement in that book. A person can take the weight of the upper sea for a day and give Vesper a night’s sleep.'],
   [localHero(),'What does it cost?'],
   ['Alma','One face. My father did it the night I was born. He could find Mother in a crowd by the way she walked.']
 ]:[
   ['Nico',boat?'Eighteen a landing for a partner. I could buy the boat before I turn forty.':'Alma won’t take a penny for supper. We still have to mend our own nets.'],
   ['Nico','I’m taking the scales apart. Look at the underside of the right pan.'],
   ['The brass',f.swapped?'A print of your hand in the salt. Pressed against it from below, a second palm. A child’s.':
     'Six names and six heights, each a little taller than the last. Someone on the other side has been measuring a child against it.']
 ];
 say(lines)
}
