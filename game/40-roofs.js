// Soffits, gutters and rooflines. Coordinates are the walkable top edges.
// Art, the notebook map and the reachability test all read these spans.
const roofPlan={
 name:'The Tile Sea',wide:2880,height:1440,floor:1330,s:1600,ledges:[],
 platforms:[
  [0,2880,1330],
  [0,416,1100],[480,778,958],[873,1196,831],[1274,1560,708],
  [1650,1930,566],[2010,2266,433],[2360,2880,490],
  [1148,1470,278],[776,978,420],[385,653,518],[0,283,393],
  [56,222,1248],[728,958,1180],[1000,1195,1010],
  [1518,1714,1166],[1850,2120,1016],[2250,2470,874],
  [2560,2880,719],[1914,2082,740],
  // A long sail and dash from the ridge passes under the rain wheel.
  // Catch either hero one ordinary jump below it, even at the west wall.
  [0,365,552]
 ]
};
rooms.roofs=roofPlan;
arcRooms.roofs=true;

const onRoofs=()=>place==='roofs';
const inStory=()=>route===4&&!!arc.journey;
const quietStory=()=>inStory()&&!arc.journey.guide;
const peaceful=()=>inWard()||inLiria()||onRoofs()||inMill()||onLine();
const roofCell=(x,y)=>'roofs'+(Math.floor(x/W)+3*Math.floor(y/H));
const ropeX=2590,ropeY=490;
const ringerPath=[
 // Leave the lip, land, run. Pace is limited by how far the other runner is behind.
 [374,1100],[576,958],[739,958],[975,831],[1150,831],[1372,708],
 [1508,708],[1760,566],[1884,566],[2107,433],[2221,433],[2440,490],[ropeX-82,ropeY]
];
function startJourney(){
 arc.journey={version:1,leg:0,fraction:0,met:false,rung:false,guide:false,notes:[],
  beat:0,turn:0,misses:0,strokeAt:-100,watch:0,nextWatch:0};
 flags.spurs=false;
 arrive('wood',60,628);
 hero.runningIn=true;recordNote('wood')
}
function validJourney(j){
 return !!j&&j.version===1&&Number.isInteger(j.leg)&&j.leg>=0&&j.leg<ringerPath.length&&
  ['met','rung','guide'].every(k=>typeof j[k]==='boolean')&&
  ['fraction','beat','turn','misses','strokeAt','watch','nextWatch'].every(k=>Number.isFinite(j[k]))&&
  (j.atWindow==null||Number.isFinite(j.atWindow))&&(j.axle==null||Number.isFinite(j.axle)&&j.axle>=0)&&(j.linen==null||['carry','sent'].includes(j.linen))&&
  j.fraction>=0&&j.fraction<=1&&j.turn>=0&&j.turn<1&&
  Array.isArray(j.notes)&&j.notes.length<=120&&j.notes.every(n=>Object.hasOwn(fieldNotes,n))
}
function enterRoofs(first){
 const j=arc.journey;
 resetSight();hero.inv=0;
 trackY=scrollYpx=clamp(hero.y-435,0,roofPlan.height-H);
 SFX.scene('liria');SFX.wet(false);setMode('play');
 if(first){banner('The Tile Sea',1.75);recordNote('first')}
 if(j.rung)j.leg=ringerPath.length-1
}
function roofCamera(dt){
 const aim=atRope()&&arc.journey.lesson?0:hero.y-433+clamp(hero.vy*.13,-97,104);
 trackY=clamp(lerp(trackY,aim,1-Math.exp(-dt*6.6)),hero.y-569,hero.y-218);
 trackY=clamp(trackY,0,roofPlan.height-H);scrollYpx=Math.round(trackY)
}
function tesaRoute(j){
 const [x,y]=ringerPath[j.leg],target=ringerPath[j.leg+1];
 if(!target)return {x,y,dir:-1,pose:'idle'};
 const [u,v]=target,leap=v!==y,p=j.fraction;
 // Keep her facing into a continuous run on the exact tick she lands.
 const moving=p>0||j.leg>0&&j.met&&x-hero.x<284;
 return {x:lerp(x,u,p),y:lerp(y,v,p)-(leap?480*p*(1-p):0),
  dir:moving?1:-1,pose:!moving?'wave':leap?'leap':'run',duration:(u-x)/(leap?348:298)}
}
function greetTesa(j){
 if(j.met)return;
 j.met=true;if(hero.ground)hero.vx=hero.vy=0;
 // Recognition costs one small exchange. Keep the bridge memory intact.
 const glove=j.notes.includes('glove')?(which==='celia'?
   [['Tesa','You found our bank.'],['Celia','There were nine.'],['Tesa','There were ten. You bought me a pear.']]:
   [['Silvio','I found the other glove.'],['Tesa','You were supposed to. You were the bank robber.']]):[];
 if(flags.reed)glove.push(...(which==='celia'?
   [['Tesa','All three. I heard you from the sink.'],['Celia','Did the glasses dance?'],['Tesa','I left yours upside down. It went right to the edge and stopped.']]:
   [['Tesa','That was you, making the windows hum?'],['Silvio','You could hear it?'],['Tesa','The cat took his paws off the sill one at a time.']]));
 if(j.step){
   say(which==='celia'?
    [['Tesa','You sneezed.'],
     ['Celia','What?'],
     ['Tesa','Under the bridge. Every time I crossed it all by myself.'],
     ['Celia','You knew?'],
     ['Tesa','The day you didn’t, I had to turn back.'],
     ['Tesa','Come on. I need you on the other end of the rope.']]:
    [['Silvio','Who put a step on the wrong side of the bridge?'],
     ['Tesa','Celia. I was learning to cross it on my own.'],
     ['Silvio','Did you?'],
     ['Tesa','Of course I did. Race you to the bell.']]);
   if(glove.length)lines.splice(-1,0,...glove);
   return
 }
 say(which==='celia'?
  [['Tesa','Quick, before the laundry goes up. I ran the whole way in the mayor’s drawers yesterday.'],
   ['Celia','You said I could sleep till the bell.'],
   ['Tesa','I know what I said. I need my big sister on the other end of the rope. Come on!']]:
  [['Tesa','Silvio! Take the tiles. The stairs are out and the baker’s got a dog now.'],
   ['Silvio','Does your sister know you’re wearing her spurs?'],
   ['Tesa','Has she written to you? Give us a hand with the bell up east and I’ll let you read what she wrote me.']])
 if(glove.length)lines.splice(-1,0,...glove);
}
function roofTick(j,dt){
 if(!j.met&&hero.x>233&&hero.ground)greetTesa(j);
 if(!j.met||mode!=='play')return;
 const runner=tesaRoute(j);
 if(runner.duration){
   if(j.fraction||runner.x-hero.x<284){
     j.fraction+=dt/runner.duration;
     if(j.fraction>=1){j.fraction=0;j.leg++;if(runner.pose==='leap'&&abs(runner.x-hero.x)<535)beep('step')}
   }
 }else if(j.lesson&&!j.rung){
   j.turn=(j.turn+dt/1.84)%1;
   if(j.misses>=2&&held('use')&&atRope()&&inBalance(j))pullRope(j)
 }
}
function atRope(){return abs(hero.x-ropeX)<162&&abs(hero.y-ropeY)<76}
function inBalance(j){return abs(j.turn-.5)<.115+Math.min(j.misses,3)*.041}
function pullRope(j){
 if(j.rung)return;
 if(!j.lesson){
   j.lesson=true;j.turn=0;hero.face=hero.x>ropeX?-1:1;
   say([['Tesa','Take the loose end. Twice, for the boats. You’ll feel a little lift just as the gold bead reaches the fork. Pull then.'],
    [localHero(),which==='celia'?'You’ve got the bell on backwards.':'There’s a bell in the hotel that answers this one.'],
    ['Tesa',which==='celia'?'Yes. I like to see the windows come on.':'That hotel hasn’t had a bell since we were six.']]);
   return
 }
 if(T-j.strokeAt<.78)return;
 if(!inBalance(j)){
   j.misses++;beep('miss');note(j.misses>1?'Hold to follow Tesa':j.turn<.5?'A little early':'A little late');return
 }
 j.strokeAt=T;j.beat++;j.misses=0;noticeTime=0;
 beep(j.beat===1?'ropeFirst':'ropeLast');ring(ropeX,ropeY-147,417,gold,1.09);burst(ropeX-36,ropeY-105,21,cream);
 if(j.beat===2){
   j.rung=true;j.litAt=T;j.watch=1;j.nextWatch=T+240;
   flags.spurs=true;recordNote('lights');hero.face=-1;
   arc.spawn={id:'roofs',x:2420,y:490,face:1}
 }
}
// During the 24 seconds around a change of watch Tesa works the roof.
// A local conversation stops the clock. Away from the ward only the
// appointment has to be simulated. The first visit stays together.
function onDuty(j){
 return !j.down||j.nextWatch-T<=16||j.watch>0&&j.strokeAt!==j.litAt&&T-j.strokeAt<8
}
function checkWatch(dt){
 const j=arc.journey;
 if(onRoofs())roofTick(j,dt);
 if(j.home)tickStreet(j,dt);
 if(onLine())lineTick(j,dt);
 if(inMill())washTick(j,dt);
 if(inFulling())trestleStep(dt);
 if(inWood()||onRoofs())windwardStep(dt);else if(hero.roost)delete hero.roost;
 // One world clock. The first watch is set by the two players at the rope.
 // Only the district around the harbour is in earshot.
 if(!j.rung)return;
 if(T>=j.nextWatch){
   j.watch=j.watch%8+1;j.nextWatch+=240;j.strokeAt=T;
   if(peaceful()||inWood()||inFort()||place==='belfry'||place==='emporium')beep('watchBell');
   if(inFort()&&!arc.fort.charter){
     // The bells bring an undisturbed handover forward. Guards in combat
     // never abandon a chase because a clock rang on the far side of town.
     const shift=reliefState();
     if(!shift.leg)shift.next=Math.min(shift.next,shift.time+1.8)
   }
   if(j.shared&&!j.sailReady)j.sailReady=true
 }
 if(onRoofs()&&!j.after&&T-j.strokeAt>1.67){
   j.after=true;
   say([['Tesa','You’ve woken up the whole row. Six kitchens. One, two… Oh.'],
     [localHero(),which==='celia'?'I make seven.':'The seventh one came on under the water.'],
     ['Tesa','In that case I’m owed an extra penny a morning.'],
     ['Tesa','Keep the spurs. Kick again in the air. The stair on the right goes down to the ferry. Save me a seat at Alma’s.']],()=>prize('Tide spurs'))
 }
}
function roofTask(){
 const j=arc.journey;
 if(!j.rung)return j.lesson?'Pull twice as the bead meets the gold fork.':'Follow Tesa east and climb to the watch bell.';
 if(!j.dial&&flags.cup)return 'Bring a current to the rain wheel on the highest western roof.';
 return 'The stair beside the bell descends to Santa Liria.'
}
function roofObjects(near){
 const j=arc.journey;
 const spot=(x,y,n,tag,fn,r=99)=>near(x,y-65,n,tag,fn,true,r,76);
 spot(57,1100,'Saltwood','forestPath',()=>arrive('wood',12710,628,-1),72);
 if(flags.reed)spot(134,1248,'Wind harps','highStair',()=>arrive('wood',12787,-1433,-1),81);
 if(!j.met)spot(374,1100,'Tesa','tesa',()=>greetTesa(j),145);
 if(!j.rung&&j.leg===ringerPath.length-1){
   spot(ropeX,ropeY,j.lesson?'Pull':'Take rope','rope',()=>pullRope(j),162)
 }
 if(j.after){
   if(onDuty(j))spot(2508,490,'Tesa','tesa',()=>say([['Tesa',j.down?'Six o’clock on my watch. The pilot likes to call it half past five so he can charge you for a night crossing.':'If you’re taking the long way round, the rain wheel’s on the westernmost roof. I’d give a week’s pay to see it turn.']]));
   spot(2786,490,'Quay','stair',()=>descend(j,1),103);
   // The ridge runs on east past the Quay stair's tower: the game's own edge marks.
   near(2840,490-74,'The Long Roofs','east',()=>goSide(1),hero.ground&&hero.y<620,70,500)
 }
 spot(2732,1330,j.after?'Quay':'Stair gate','underpass',()=>j.after?descend(j,2):
   say([['A chalk hand','Watch stairs shut till first bell. The roofs above the blue arcade are sound.']]),117);
 if(j.after)spot(1416,1330,'Small Hours','millway',()=>arrive('hours',151,514),112);
 spot(461,1330,'Pay window','window',()=>payWindow(j));
 spot(142,552,'Laundry','laundry',()=>say([
   ['Pinned to a line','The Fontes family take in washing. In a high wind we take in everybody’s. Ask here for missing linen.'],
   [localHero(),which==='celia'?'The mayor’s drawers. I know who put a boot through that lace.':
    arc.liria?.heard?'A pair of cuffs just like mine. Still wet. The man across the water was wearing these.':'I had a pair of cuffs like those. I used to write my address inside in case I forgot it.']
 ]),122);
 spot(162,393,j.dial?'Belfry':arc.liria?.sample?'Pour current':'Rain wheel','wheel',()=>rainWheel(j),113)
}
function descend(j,stair){
 j.down=true;j.stair=stair;
 recordNote('quay');arrive('liria',stair===1?748:1540,584,stair===1?1:-1)
}
function payWindow(j){
 if(j.paid){say([['The night porter',j.rung?'I heard it too. One knock from the cistern under my chair.':'I owe Tesa a penny if the seventh house answers.']]);return}
 j.paid=true;coins+=6;prize('Bell wages  +6 G');recordNote('wages');
 say([['The night porter','Six houses at a penny each. She says there’s a seventh. Well, where’s the door?'],
      [localHero(),which==='celia'?'He’s put the six pennies in six separate envelopes.':'Each envelope has a number. One to seven. The third is missing.']])
}
function rainWheel(j){
 if(j.dial){arrive('belfry',434,567,1);return}
 const t=arc.liria;
 if(!flags.cup||!t.sample){
  j.wheel=true;recordNote('wheel');
  say([['A dry millrace','On a cracked tile, a blue fish swims out of a white cup. The roof car hangs halfway to Belfry Walk.'],
    [localHero(),flags.cup?'I can catch a current underwater. Enough to start it, perhaps.':'Alma’s got a whole cupboard of those.']]);return
 }
 // A caught flow is spent once. Its direction survives in the turning wheel.
 j.flow=t.sample.u<0?-1:1;t.sample=null;j.dial=true;
 recordNote('line');beep('splash');burst(162,315,32,cold,190);prize('Roof car  /  Belfry Walk')
}
function tesaOnQuay(){
 const j=arc.journey,t=arc.liria;
 if(t.heard&&!j.told){
   j.told=true;recordNote('answer');
   say([[localHero(),which==='celia'?'I saw your seventh kitchen. They’re living on his eyelid.':'The people under the water. One of them was wearing my cuffs.'],
    ['Tesa','Was there a blue shade over the lamp?'],
    [localHero(),'Yes.'],
    ['Tesa','Hold this a second.'],
    ['The account book','She rules a seventh line in ink. Until today she’s put it in with a pencil.']]);return
 }
 if(j.sailReady&&!j.reef){
   say([['Tesa','Here. First offcut from our sail. Put it under your heel when you kick the air.'],
    [localHero(),which==='celia'?'You cut a hole in our sail?':'You tried this on yourself first, I hope.'],
    ['Tesa',(which==='celia'?'A very small one. ':'Peanut slept on it. ')+'Hold up after the second kick. It’ll catch the wind on the way down.']],
    ()=>{j.reef=true;recordNote('reef');prize('Scrap of sail')});return
 }
 if(j.paid&&!j.shared&&coins>=6){
  askLiria('Tesa','Did you get my pay? I’ve promised Inez a deposit on a sail. A little one. For the two of us.',[
   ['Give her the six pennies',()=>{
     coins-=6;j.shared=true;recordNote('sail');
     say([['Tesa','I’ll cut the pattern tonight. You pick the name. Something indecent. We’ll have to sail past the town hall.']])
   }]]);return
 }
 if(flags.reply&&!flags.nameLight){
   flags.nameLight=true;recordNote('tapped');
   say([[localHero(),'I knocked on the glass under the cobbler’s. Somebody on the whale flashed a lamp at me. Twice.'],
     ['Tesa','That’s Ada. She thinks you’re me.'],
     ['Tesa','Give her another knock. I owe her the rest of a joke.']]);return
 }
 say([['Tesa',j.dial?'You can hear the roof car right through the soles of your shoes.':j.reef?'I’ve mended that hole. Now I suppose we’ll need a boat.':j.shared?'Inez is cutting cloth. Come back after I ring the next watch.':
    'I can see straight into Alma’s pot from here. Catch that little ferry before she puts the fish in.']])
}
function journeyDoors(near){
 const j=arc.journey;
 if(place==='liria'){
   near(635,519,'Covered Stairs','luna',()=>enterPainted('coveredStairs4',1698,782,-1),true,57,75);
   near(748,519,'Tile Sea','stair',()=>arrive('roofs',2770,490,-1),true,89,80);
   near(1510,519,'Low stair','underpass',()=>arrive('roofs',2720,1330,-1),true,79,80);
   if(onDuty(j))near(614,347,'A chalk hand','tesaNote',()=>say([['On the blue tile','Up at the watch bell. Two minutes if you take the tiles, one if you owe me money.  T.']]),true,115,74);
   else near(614,347,'Tesa','tesa',tesaOnQuay,true,115,74)
 }
 if(place==='loft'&&j.shift?.exit)near(432,501,'Night Line','nightCage',()=>arrive('loftway',3670,500,-1),true,83,78);
 if(place==='loft'&&j.lift)near(861,501,'Small Hours','lift',()=>arrive('hours',1724,430,-1),true,94,92);
 if(place==='belfry'&&j.dial)near(434,493,'Roof car','roofCar',()=>arrive('roofs',180,393,1),true,88,92)
}
