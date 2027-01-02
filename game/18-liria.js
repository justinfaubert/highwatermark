// Santa Liria shares the Long Arcade's route, ledger and inventory. The two
// entrances should yield the same game, including for pre-town arcade saves.
const inLiria=()=>place==='liria'||place==='loft'||place==='lowerBell'||place==='shore';
const liriaScene=()=>place==='shore'?'shore':'liria';
const localHero=()=>which==='celia'?'Celia':'Silvio';
function startTown(){
 if(mode!=='title')return;
 route=0;start(selected,true)
}
function enterLiria(first){
 const t=arc.liria??={cup:0,known:{},landings:{},due:0};
 t.dipping=false;delete t.paws;
 resetSight();hero.inv=0;
 SFX.scene(liriaScene());SFX.wet(false);setMode('play');
 if(first&&place!=='shore')banner(rooms[place].name);
 if(place==='liria'&&first)hint('Walk left to Nico and the ferry. '+(wasTouch?'Tap nearby people or objects.':controller?'Y to talk or inspect.':'Press E to talk or inspect.'),7);
 if(place==='lowerBell'&&first)hint('Alma by the stove. Sail Loft beside Inez. Ferry on the far right.',5);
 if(place==='shore'&&t.cup<2)hint(t.cup?'Take the cup to the last post on the left.':'A little white cup is carved into the last post.',5);
 if(place==='liria'&&flags.redTin==='home'&&!flags.bakeryKey)hint('Look for Lio at the bread stall, west of the ferry.',5);
 else if(place==='liria'&&flags.redTin==='carry')hint('Fort Serein is at the end of the breakwater. Go up under the last arch, by the blue stair.',5);
 else if(place==='liria'&&t.due)hint('Nico has '+t.due+' G for you at the quay.',4)
}
// All prompts and rewards derive from facts saved in arc.liria. Cup states
// are 0 in sea chest, 1 carried, 2 filled, 3 laid at supper, 4 guest.
function liriaTask(){
 if(place==='loft')return 'Nera sells soles. Baltasar takes partners. Left to the Lower Bell.';
 const t=arc.liria;
 if(t.due&&place==='liria')return 'Collect '+t.due+' G from Nico, east of the ferry.';
 if(!t.cup)return place==='lowerBell'?'Open the sea chest at the far left.':'Ride the ferry in the middle of town to the Lower Bell.';
 if(t.cup===1)return place==='shore'?'Lower the cup at the last post. Wait for the water to turn.':place==='lowerBell'?'Take the ferry on the right, then walk west to the sea.':'Walk west past the cobbler to the Outer Sea.';
 if(t.cup===2||t.cup===3&&arc.delivered){
   if(place!=='lowerBell')return 'Take the ferry to the table in the Lower Bell.';
   return t.cup===2?'Set a place at the bowls, between Alma and Inez.':'Serve supper at the bowls between Alma and Inez.'
 }
 if(t.cup===3)return place==='lowerBell'?'Take the right ferry. Go east through the shop to seek the clerk.':'Go east to the Orpheum. Take the low door and find the Service Shaft.';
 if(place==='shore')return 'The last post now leads to the Procession.';
 return 'West to the sea passage or east through the Gunsmith to the Viaduct.'
}
let liriaChoice=null;
function askLiria(title,text,options){
 liriaChoice={title,text,options:[...options,['Leave',()=>{}]],index:0};
 setMode('choice');beep('talk')
}
function pickLiria(i){
 if(mode!=='choice')return;
 const fn=liriaChoice.options[i][1];
 liriaChoice=null;setMode('play');beep('next');fn()
}
function chooseLiria(change){
 const m=liriaChoice,n=m.options.length;
 if(change){m.index=(m.index+n+change)%n;beep('move')}
 if(hit('pause'))pickLiria(n-1);else if(confirm())pickLiria(m.index)
}
function touchLiria(x,y){
 const {a,active}=interaction();
 const obj=a.filter(z=>abs(z.x-x)<(z.tag==='ferry'?119:64)&&abs(z.y-y)<108)
  .sort((u,v)=>abs(u.x-x)-abs(v.x-x))[0];
 if(obj&&abs(hero.x-obj.x)<obj.r&&abs(hero.y-65-obj.y)<obj.vr)doorway.run(()=>doorway.take(obj));
 else if(obj)hint('Move closer to '+obj.n+'.',1.8);
 else if(active)press.add('use')
}
function liriaObjects(near){
 const t=arc.liria;
 if(place==='loft')return loftObjects(near);
 const use=(x,label,id,fn,r=98,floor=584)=>near(x,floor-65,label,id,fn,true,r,91);
 if(place==='liria'){
   if(peanutMoment())return;
   if(t.cat?.at==='liria'&&t.cat.visits&&!['boat','ashore','leap'].includes(t.cat.act)&&!t.cat.called)use(770,'Call Peanut','whistle',()=>{t.cat.called=true;beep('cup')},68);
   use(202,'Last pair','shoes',()=>lostBoots(t),83);
   if(!t.cat||t.cat.at==='liria'&&!['run','leap','boat','ashore'].includes(t.cat.act)&&![202,444,540,748,960,1158,1325,1690].some(x=>abs(x-t.cat.x)<42))use(liriaCatX(),t.fed&&!t.stroked?'Pet Peanut':t.collar||t.stroked?'Play with Peanut':'Peanut','cat',()=>visitCat(t),87);
   if(t.fed)use(444,'Blue stair','soundDoor',()=>arrive('soundings',175,555,1),68);
   if(!t.picked)use(341,'Pick oranges','tree',()=>{t.picked=true;prize('Bitter oranges');hint('Alma has a recipe for these.',4)},116,254);
   if(flags.redTin==='home')use(540,'Lio','baker',talkBaker,88);
   use(960,'Lower Bell','ferry',()=>takeSkiff(t,true),134);
   // On foot it is the breakwater. The boat runs once the fort is taken, and
   // on the short visits that have no road.
   if(arc.fort?.charter||!inStory())use(1158,'Salt boat','fortPier',()=>fortBoat(t),84);
   use(1325,'Nico','nico',()=>nico(t),113);
   use(1690,t.rack?'The nets':'Search nets','nets',()=>inspectNets(t),109)
 }else if(place==='lowerBell'){
   use(82,t.cup?'Sea chest':'Open chest','cup',()=>openTrunk(t));
   if(t.cup===4)use(202,'Mara','mara',()=>table(t),85);
   const room=arc.journey?.home?.room;
   if(room?.signal)use(146,'Signal lamp','signalLamp',()=>answerLight(room),34);
   use(255,'Down to the water','ladder',()=>arrive('harbourCrossing',120,610,1),40);
   use(338,'Alma','alma',()=>alma(t));
   use(470,'The stove','stove',()=>stove(t),80);
   use(580,t.cup===2?'Set a place':t.cup===3&&arc.delivered?'Serve supper':'The table','bowls',()=>table(t),79);
   use(712,'Inez','inez',()=>inez(t),95);
   use(802,'Sail Loft','loft',()=>arrive('loft',67,566,1),44);
   use(893,'Santa Liria','return',()=>takeSkiff(t,false),107)
 }else{
   use(183,t.cup===4?'Sea passage':t.cup===1?t.dipping?'Lift cup':'Lower cup':'The last post','pier',()=>pier(t),125);
 }
}
function inspectNets(t){
 if(t.rack){say([['The drying rack',t.net?'A strip of red cloth marks your share of the catch.':'In the bottom net a crab has tied a knot that would take a man all morning.']]);return}
 t.rack=true;prize('Sprat + blue cord');
 say([['The drying rack','A twist of blue cord and a silver sprat, still twitching.'],['Nico','That one’s for Peanut. Don’t let him tell you I missed breakfast. You’re his third boat today.']])
}
function scratchPeanut(t){
 if(t.cat)t.cat.called=true;
 t.stroke=T;beep('heal');hero.hp=hero.max;
 const first=!t.stroked;t.stroked=true;
 const news=arc.fort?.charter&&arc.fort.weighHouse.out[4]?.quiet&&!flags.counterstroke&&flags.passage;
 const scratch=()=>beginPeanutMoment('hand');
 if(!first&&!news){scratch();return}
 say([['Peanut',news?'White salt on his whiskers. Down the blue stair, someone is knocking the sand out of a pair of military boots.':
   'All that fur and somewhere in it a motor. His left ear turns at each tap from under the step.']],scratch)
}
function visitCat(t){
 // Keep the collar and both quest actions in their original positions.
 if(t.fed&&!t.stroked){scratchPeanut(t);return}
 const collar=()=>say([['A brass collar','PEANUT.  He has eaten.  Do not believe him.  N.'],
   [localHero(),which==='celia'?'Then what’s that noise?':'It says the same thing on the back.']]);
 if(!t.rack&&!t.fed&&!t.collar){t.collar=true;collar();return}
 const choices=[];
 if(t.rack&&!t.fed)choices.push(['Give him the sprat',()=>{
   t.fishX=liriaCatX();t.meal=T;t.fed=true;prize('A bone shuttle');
   say([['Peanut','A silver fish disappears. A little bone shuttle drops from his ruff. Someone has carved an I in it.'],
     [localHero(),'Inez. The woman under the bell.'],
     ['The blue stair','He claws loose a tile beside the cobbler’s. Two blades ring below. Then his ears turn toward the ferry.']])
 }]);
 if(t.fed)choices.push(['Pet Peanut',()=>scratchPeanut(t)]);
 else choices.push(['Offer your knuckles',()=>beginPeanutMoment('hand')]);
 choices.push(['Toss the canvas fish',()=>beginPeanutMoment('fish')],
   ['Dangle a tassel',()=>beginPeanutMoment('silk')]);
 choices.push(['Read his collar',collar]);
 askLiria('Peanut',t.rack&&!t.fed?'He has one paw in your pocket and the other hooked through your belt.':
   t.cat&&!t.cat.visits?'He faces the ferry, looks back at you, faces the ferry again.':
   t.cup===4?'He has taken a particular shine to Mara’s boots. She has started keeping them on the shelf.':
   t.fed?'He places one immense paw on your wrist to prevent a misunderstanding about when you may stop.':
   'A canvas sprat hangs from the net. Someone has sewn it up again. With a different colour every time.',choices)
}
function lostBoots(t){
 if(inStory())recordNote('shoe');
 const text=t.cup===4?'The right boot is damp inside. There is half a heel of bread in the left.':
  t.cup>=2?'The leather is warm. Two footprints lead down to the sea. There are none coming back.':
  'A woman’s boots, resoled for the seventh time. There is no wear on them. The ticket says “Mara. Wednesday.”';
 say([['The cobbler’s window',text]])
}
// A share of the boat earns on a distinct cleared route. Retry, replay,
// withdrawing and returning through the shop do not mint a second catch.
function shareValue(){return (arc.fort?.charter==='boat'?18:9)+(arc.journey?.boundHooks?3:0)}
function landCatch(){
 const t=arc.liria;
 if(t?.freight!=null&&freightDone(t.freight))t.docked=true;
 if(!t||t.landings[place])return;
 t.landings[place]=true;
 if(t.net)t.due+=shareValue()
}
function nico(t){
 if(!t.known.nico){
   t.known.nico=true;
   say([['Nico',which==='celia'?'Mrs. Venn. You’ve still got the good boots. Aunt Alma’s got a job for you under the bell.':'Silvio? You came back taller. I was rather counting on staying taller than you.'],
    ['Nico','The ferry’s just left of here. Help yourself to anything in the drying rack to the right.'],
    ['Nico','Come back if you’ve twelve gold to put to sea. I need a net.']]);return
 }
 const options=[['Ask about Mara',()=>say([['Nico',t.cup===4?'Mother came in whistling. Do you know, all these years I’d remembered the tune wrong.':'My mother went down with the bell. Aunt Alma keeps making me take her boots in on Wednesdays.']])]];
 const boat=sailTrade.boat(arc.journey);
 if(boat)options.push(['Tell him about '+boat[0],()=>say([
   [localHero(),'We’ve settled on a name. '+boat[0]+'.'],
   ['Nico',boat[3]]
 ])]);
 if(arc.fort?.charter)options.push(['Ask about the fort',()=>fortReport('Nico')]);
 if(t.due)options.unshift(['Take your share   +'+t.due+' G',()=>{
   const amount=t.due;coins+=amount;t.due=0;prize('Catch   +'+amount+' G')
 }]);
 else if(!t.net)options.unshift(['Buy a net   12 G',()=>{
   if(coins<12){note('You need 12 G');beep('miss');return}
   coins-=12;t.net=true;
   for(const id of Object.keys(arc.cleared))t.landings[id]=true;
   prize('A share in the boat')
 }]);
 askLiria('Nico',t.due?'I’ve taken out the price of the ice. This is yours.':t.net?'No luck yet. Clear a new stretch of water or road so we can work it.':
   'You buy the net. I’ll fish. '+shareValue()+' gold for each new stretch you clear.'+(arc.journey?.boundHooks?' That includes three for the hooks.':''),options)
}
function inez(t){
 if(arc.journey?.linen==='carry'){returnLinen(arc.journey);return}
 t.known.inez=true;
 const j=arc.journey;
 if(j&&sailTrade.table(j,t,()=>inezShuttle(t)))return;
 inezShuttle(t)
}
function inezShuttle(t){
 if(flags.knot){say([['Inez',t.lace&&!flags.cork?'Nera works up in the Sail Loft. Just to my right. Show her what the apprentice found.':t.cup===4?'She’s still wearing the skirt I made her. I suppose I’ll have to let it out.':'The faster you swim, the tighter it binds. Kick twice in rhythm and feel what it gives back.']]);return}
 if(!t.fed){say([['Inez','A striped thief stole my shuttle. Last seen at the cobbler’s. I’d try a fish from the nets east of the ferry.'],
 ['Inez','Bring the shuttle and a bit of blue cord. I’ll tie you a racing knot.']]);return}
 askLiria('Inez','My good shuttle! Give me the blue cord. My daughters used to race the packet boats with this knot.',[
  ['Tie the racing knot',()=>{
    flags.knot=true;prize('Racing knot');
    say([['Inez','Kick again as the blue loop closes. The second stroke will carry you farther and feed your Bell.']])
  }]
 ])
}
function alma(t){
 const intro=!t.known.alma;t.known.alma=true;
 if(intro&&!t.cup){
   say([['Alma','I need a cup of seawater. That chipped one in the chest on the left. Any other and she’ll know.'],
    [localHero(),which==='celia'?'You’ve seawater coming up between the boards.':'I thought we’d stopped laying places for the dead.'],
    ['Alma','From the last post, west of town. Lift it when the tide turns. Bring it to the table here.']]);return
 }
 askLiria('Alma',[
   'Take the chipped cup from the sea chest. On the left.',
   'West of town. Dip the cup at the last post. Look at the water, love. It’ll tell you when.',
   'Don’t spill any. Put it on the table to the right of the stove.',
   arc.delivered?'She’s here. Quick, dish up at the table.':'Mara’s still on the list of the missing. The clerk has to let her go.',
   'She’s asking for seconds. I knew she would.'
 ][t.cup],[
   ...(arc.fort?.charter?[['Ask about salt',()=>fortReport('Alma')]]:[]),
   ...(tinAvailable()?[['Carry the red tin',offerTin]]:[]),
   ['Ask about the oranges',()=>say([['Alma','Bitter ones grow above the cobbler. Jump up the two awnings. Take some salt from the sea chest and try my stove.']])],
   ['Stay for a bowl',()=>{heal();hint('The spoon stands straight up in it.',3)}]
 ])
}
function openTrunk(t){
 if(!t.cup){
   t.cup=1;beep('open');prize('Chipped cup + salt');
   say([['The sea chest','A packet of salt and an enamel cup with one worn blue fish. A child has scratched MOTHER on the bottom.'],
    ['Alma','Please. Fill it at the last post, west of town, then put it on my table.']]);return
 }
 say([['The sea chest',t.cup===4?'A note in wet pencil. “Alma, I want my good boots.”':'Under the paper lining, seven cobbler’s receipts. All for the same pair of boots.']])
}
function stove(t){
 const j=arc.journey;
 if(j?.comb){
   askLiria('Alma','Saltwood honey. I’ll pay you for it. Or you can have the wax. A little rubbed into the soles will hold on a wet wall.',[
    ['Press the wax   /   Wall grip',()=>{j.comb=false;flags.beeswax=true;prize('Climbing wax');recordNote('wax') }],
    ['Sell the comb   +18 G',()=>{j.comb=false;coins+=18;prize('Honey  +18 G')}],
    ['Use the stove',()=>cookOranges(t)]
   ]);return
 }
 cookOranges(t)
}
function cookOranges(t){
 if(t.batch==='eaten'||t.batch==='sold'){say([['The stove','One small pot drying upside down. The whole market smells of oranges.']]);return}
 if(!t.batch){
   if(!t.cup||!t.picked){say([['Alma’s recipe','Salt from the chest. Bitter oranges from above the cobbler’s. Boil until a drop sets on a cold spoon.']]);return}
   askLiria('The stove','You have salt and bitter oranges. This much fruit will make one jar.',[
    ['Cook salt marmalade',()=>{t.batch='jar';prize('Salt marmalade');cookOranges(t)}]
   ]);return
 }
 askLiria('Salt marmalade','Alma holds out a slice of bread. A customer holds out a purse.',[
   ['Eat it   +1 max heart',()=>{t.batch='eaten';hero.hp=++hero.max;prize('One more heart')}],
   ['Sell it   +36 G',()=>{t.batch='sold';coins+=36;prize('Marmalade  +36 G')}]
 ])
}
function table(t){
 if(t.cup<2){
   say([['A place for four',t.cup?'A round salt stain exactly the width of the cup. Fill it west of town.':'Three bowls. A fourth spoon laid directly on the wood.']]);return
 }
 if(t.cup===2){
   t.cup=3;flags.cup=true;beep('cup');
   say([['Alma','That was my sister’s. She used to drink with the chip turned in. Said the rough bit kept her awake.'],
    ['Inez','Mara. Thirty years missing at sea. Look, there’s her breath on the rim.'],
    [localHero(),which==='celia'?'I wrote “missing” on the form myself.':'Who’s still keeping those records?'],
    ['Inez','Pour it in her bowl. Keep the cup. Mara could catch a current in it and pour it out miles from where she took it.'],
    ['Chipped cup','Underwater, away from doors, press Use while moving to catch a current. Use it again to pour. A dash catches a stronger flow.'],
    ['Alma',arc.delivered?'The clerk’s seal is broken. Go on, serve her before it cools.':'The clerk in the Service Shaft. He signs for them every year. Break his seal and bring the last prayer home.']],
    ()=>hint(liriaTask(),6));return
 }
 if(t.cup===3&&arc.delivered){
   t.cup=4;beep('cup');
   say([['The fourth spoon','It knocks twice against the bottom of the bowl.'],
    ['Mara','Alma. What on earth have you done to your hair?'],
    ['Alma','Gone grey.'],
    ['Mara','Oh.'],
    ['Mara','Show my boy the way I came. Step off the last post. You’ll come up under the Procession.'] ],
    ()=>{prize('Sea passage open');hint('The last post now leads straight to the Procession.',6)});return
 }
 say([t.cup===4?['Mara','I used to tell him the sea went all the way around. I was wrong. It’s two seas. They fit exactly.']:
  ['The fourth spoon','Someone has drawn a tiny house in the salt. The clerk still has the key.']])
}
function vesperRising(){return arc.liria.cup===2&&T-arc.liria.reveal<4.7}
function tideHeight(t){
 // Starts at ebb. The first turn comes in 1.4 seconds.
 return .5-.5*Math.cos((T-t.dipAt)*rad/2.8)
}
function pier(t){
 if(!t.cup){
  say([['The last post','A white cup under a red sun. Beneath it in a rough hand, “Lift it when the water holds still.”'],
       [localHero(),'Alma keeps those cups under the Lower Bell.']]);return
 }
 if(t.cup===4){
   askLiria('The last post','Where the reflection touches the pier, there is a second way into the sea.',[
    ['Swim into the sea passage',()=>arrive('seaCave',140,420,1)]
   ]);return
 }
 if(t.cup>1){
   if(vesperRising())return;
   say([['Vesper','The drowned live on the other side of his eyelid. In a window on the lash, someone tips a pan of water into the street.']]);return
 }
 if(!t.dipping){
   t.dipAt=T;t.dipping=true;t.misses=0;beep('cup');
   hint('Lift the cup when the water reaches the white nail.',5);return
 }
 if(!tideReady(t)){
   t.misses++;beep('swim');hint('Almost. Leave it down and try again at high water.',3);return
 }
 t.cup=2;t.reveal=T;t.dipping=false;tipTime=0;
 beep('vesper');ring(141,602,291,cream,1.27);burst(141,601,28,cold);
}
function tideReady(t){return tideHeight(t)>.84-Math.min(3,t.misses)*.1}
function liriaTick(dt){
 const t=arc.liria;peanutStep(t,dt);
 if(t.dipping&&(place!=='shore'||abs(hero.x-183)>125||abs(hero.y-584)>91))t.dipping=false;
 if(t.cup===2&&place==='shore'&&!t.heard&&T-t.reveal>4.7){
   t.heard=true;
   say([['The Outer Sea','In the black water below the pier, a second Santa Liria. The people in the streets look up.'],
     [localHero(),which==='celia'?'We were taught that Vesper holds the sea of the living apart from the sea of the dead.':'They told me Vesper kept the dead on the far side of the water.'],
     [localHero(),which==='celia'?'If he dies, where will all that water go?':'I can see a man at my window. He has my hand up against the glass.'] ],
     ()=>hint('Bring the cup to Alma’s table in the Lower Bell.',6))
 }
}
// The racing knot ties the rhythm of the kick to the water. No stat boost
// when held. The next timed stroke leaves a vortex for swimmers and shots.
function racingKick(p){
 const age=p.knotAt==null?1:T-p.knotAt;
 p.knotAt=T;
 if(!(age>=.315&&age<=.54))return;
 const u=p.finX,v=p.finY,px=p.x-u*59,py=p.y-p.h*.5-v*59;
 const speed=p.vx*u+p.vy*v;
 // No extra height on a breach or while climbing the lift jet.
 const push=surface>0&&p.y-surface<187?0:clamp(1090-speed,0,154);
 p.vx+=u*push;p.vy+=v*push;p.power=Math.min(100,p.power+8);
 whirl(px,py,u*855,v*855);ring(px,py,57,cold,.27);burst(px,py,10,gold,145);
 beep('cup')
}
function drawKnot(p){
 const age=p.knotAt==null?1:T-p.knotAt;
 if(!p.wet||!(age<.54))return;
 const [x,y]=swimPoint(p,-.36,0),r=10+24*clamp(1-age/.32,0,1);
 const lit=age>=.30;
 g.save();g.globalAlpha=clamp((.54-age)*12,0,1);
 g.strokeStyle=lit?cream:cold;g.lineWidth=2;
 g.beginPath();g.arc(x,y,r,0,rad);g.stroke();
 for(let i of [-1,1])star(x+i*r*Math.cos(age*10),y+i*r*Math.sin(age*10),lit?4:2,cold);
 g.restore()
}
