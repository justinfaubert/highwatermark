// Soffits, gutters and rooflines. Coordinates are the walkable top edges.
// Art, the notebook map and the reachability test all read these spans.
const truckFloor=[1365,1467,1078];
const roofPlan={
 name:'The Tile Sea',wide:2880,height:1440,floor:1330,s:1600,ledges:[],
 platforms:[
  [0,2880,1330],
  [0,416,1100],[480,778,958],[873,1196,831],[1274,1560,708],
  [1650,1930,566],[2010,2266,433],[2360,2880,490],
  [1148,1470,278],[776,978,420],[385,653,518],[0,283,393],
  [56,222,1248],[728,958,1180],[932,1138,1091],
  [1518,1714,1166],[1850,2120,1016],[2250,2470,874],
  [2560,2880,719],[1914,2082,740],
  // A long sail and dash from the ridge passes under the rain wheel.
  // Catch either hero one ordinary jump below it, even at the west wall.
  [0,365,552],truckFloor
 ]
};
rooms.roofs=roofPlan;
arcRooms.roofs=true;

const onRoofs=()=>place==='roofs';
const inStory=()=>route===4&&!!arc.journey;
const quietStory=()=>inStory()&&!arc.journey.guide;
const atHome=()=>place==='berta'||place==='waterside';
const peaceful=()=>place==='firstSwim'||atHome()||inWard()||inLiria()||onRoofs()||inMill()||onLine();
const roofCell=(x,y)=>'roofs'+(Math.floor(x/W)+3*Math.floor(y/H));
const ropeX=2590,ropeY=490;
const ringerPath=[
 // Leave the lip, land, run. Pace is limited by how far the other runner is behind.
 [374,1100],[576,958],[739,958],[975,831],[1150,831],[1372,708],
 [1508,708],[1760,566],[1884,566],[2107,433],[2221,433],[2440,490],[ropeX-82,ropeY]
];
function startJourney(){
 arc.journey={version:1,leg:0,fraction:0,met:false,rung:false,guide:false,notes:[],marks:[],
  beat:0,turn:0,misses:0,strokeAt:-100,watch:0,nextWatch:0};
 flags.spurs=false;
 arrive('wood',60,628);
 hero.runningIn=true;recordNote('wood')
}
function validJourney(j){
 return !!j&&sailTrade.valid(j)&&littlePacket.valid(j.packet)&&bodyMemory.valid(j.body)&&j.version===1&&Number.isInteger(j.leg)&&j.leg>=0&&j.leg<ringerPath.length&&
  (j.waitTime==null||Number.isFinite(j.waitTime)&&j.waitTime>=0&&j.waitTime<=60)&&
  (j.truck==null||Number.isFinite(j.truck)&&j.truck>=0&&j.truck<=1)&&
  (j.pear==null||['stem','tip'].includes(j.pear))&&
  ['met','rung','guide'].every(k=>typeof j[k]==='boolean')&&
  ['fraction','beat','turn','misses','strokeAt','watch','nextWatch'].every(k=>Number.isFinite(j[k]))&&
  (j.atWindow==null||Number.isFinite(j.atWindow))&&(j.axle==null||Number.isFinite(j.axle)&&j.axle>=0)&&(j.linen==null||['carry','sent'].includes(j.linen))&&
  j.fraction>=0&&j.fraction<=1&&j.turn>=0&&j.turn<1&&
  (j.marks==null||Array.isArray(j.marks)&&j.marks.length<=markSites.size&&new Set(j.marks).size===j.marks.length&&j.marks.every(id=>markSites.has(id)))&&
  // The journal has grown past 120 entries. A complete log must still load.
  Array.isArray(j.notes)&&j.notes.length<=Object.keys(fieldNotes).length&&
  new Set(j.notes).size===j.notes.length&&j.notes.every(n=>Object.hasOwn(fieldNotes,n))
}
function enterRoofs(first){
 const j=arc.journey;
 truckFloor[2]=truckY(j);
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
 // A short step onto the lip, then a ballistic centre, then a
 // compressed stride on the far side. No slide during either plant.
 const air=clamp((p-.127)/.707,0,1);
 const along=leap?.042*settle01(p/.127)+.907*air+.051*settle01((p-.834)/.166):p;
 return {x:lerp(x,u,along),y:leap?lerp(y,v,air)-480*air*(1-air):y,
  dir:moving?1:-1,pose:!moving?'wave':leap?'leap':'run',duration:leap?.745+(u-x-213)/660:(u-x)/298}
}
function greetTesa(j){
 if(j.met)return;
 j.met=true;if(hero.ground)hero.vx=hero.vy=0;
 // Recognition costs one small exchange. Keep the bridge memory intact.
 const glove=j.notes.includes('glove')&&!(j.washed&&!j.step&&which==='celia'&&!j.pear)?(which==='celia'?
   [['Birdy','You found our bank.'],['Celia','There were nine.'],['Birdy','There were ten. You bought me a pear.']]:
   [['Silvio','I found the other glove.'],['Birdy','You were supposed to. You were the bank robber.']]):[];
 if(flags.reed)glove.push(...(which==='celia'?
   [['Birdy','All three. I heard you from the sink.'],['Celia','Did the glasses dance?'],['Birdy','I left yours upside down. It went right to the edge and stopped.']]:
   [['Birdy','That was you, making the windows hum?'],['Silvio','You could hear it?'],['Birdy','The cat took his paws off the sill one at a time.']]));
 if(j.step){
   say(which==='celia'?
    [['Birdy','You sneezed.'],
     ['Celia','What?'],
     ['Birdy','Under the bridge. Every time I crossed it all by myself.'],
     ['Celia','You knew?'],
     ['Birdy','The day you didn’t, I had to turn back.'],
     ['Birdy','Come on. I need you on the other end of the rope.']]:
    [['Silvio','Who put a step on the wrong side of the bridge?'],
     ['Birdy','Celia. I was learning to cross it on my own.'],
     ['Silvio','Did you?'],
     ['Birdy','Of course I did. Race you to the bell.']]);
   if(glove.length)lines.splice(-1,0,...glove);
   return
 }
 if(j.washed&&which==='celia'&&!j.pear){
   roofPear.begin(glove);return
 }
 if(j.washed){say([['Birdy','You came up in the washing.'],['Celia','You said I could sleep till the bell.'],
   ['Birdy','I know what I said. I need my big sister on the other end of the rope. Come on!']]);if(glove.length)lines.splice(-1,0,...glove);return}
 say(which==='celia'?
  [['Birdy','Quick, before the laundry goes up. I ran the whole way in the mayor’s drawers yesterday.'],
   ['Celia','You said I could sleep till the bell.'],
   ['Birdy','I know what I said. I need my big sister on the other end of the rope. Come on!']]:
  [['Birdy','Silvio! Take the tiles. The stairs are out and the baker’s got a dog now.'],
   ['Silvio','Does your sister know you’re wearing her spurs?'],
   ['Birdy','Has she written to you? Give us a hand with the bell up east and I’ll let you read what she wrote me.']])
 if(glove.length)lines.splice(-1,0,...glove);
}
// The cloth merchants send loaded baskets up. An empty one coasts
// back down. Step off anywhere, or drop through the slats at the top.
function truckY(j){return Math.round(1078-185*settle01(j.truck||0))}
function truckStep(j,dt){
 const h=truckY(j),p=hero,prior=j.truck||0;
 const on=p.ground&&p.y===h&&p.x>=truckFloor[0]-12&&p.x<=truckFloor[1]+12;
 if(prior||on){
   j.truck=clamp(prior+(on?dt/1.33:-dt/2.15),0,1);
   if(on){
     if(!prior)beep('watchStrain');
     if(prior<1&&j.truck===1)beep('latch');
     p.y=truckY(j)
   }
 }
 truckFloor[2]=truckY(j)
}
function roofTick(j,dt){
 truckStep(j,dt);
 SFX.roof?.(roofWindward(hero.x,hero.y),hero.y);
 terraceLife.tick(j,dt);
 if(!j.met&&hero.x>233&&hero.ground)greetTesa(j);
 if(!j.met||mode!=='play')return;
 const runner=tesaRoute(j);
 if(runner.duration){
   if(j.fraction||runner.x-hero.x<284){
     j.waitTime=0;j.fraction+=dt/runner.duration;
     if(j.fraction>=1){j.fraction=0;j.leg++;if(runner.pose==='leap'&&abs(runner.x-hero.x)<535)beep('step')}
   }else j.waitTime=Math.min(60,(j.waitTime||0)+dt)
 }else if(j.lesson&&!j.rung){
   watchRope.tick(j,dt)
 }
}
function atRope(){return abs(hero.x-ropeX)<162&&abs(hero.y-ropeY)<76}
function pullRope(j){
 if(j.rung)return;
 if(!j.lesson){
   j.lesson=true;j.turn=0;hero.vx=0;
   say([['Birdy','I can get her going. I can’t bring her over.'],
    [localHero(),which==='celia'?'Still watching the windows?':'How many?'],
    ['Birdy','Twice for the boats. Pull when I bend my knees. Let go when the fish flashes.']],
    ()=>watchRope.take(j));
   return
 }
 watchRope.pull(j)
}
function soundWatch(j){
 bodyMemory.bell();j.strokeAt=T;j.beat++;j.misses=0;noticeTime=0;
 beep(j.beat===1?'ropeFirst':'ropeLast');
 shake=j.beat===1?1.8:3;
 if(j.beat===2){
   j.rung=true;j.litAt=T;j.watch=1;j.nextWatch=T+240;
   beep('watchGrille');flags.spurs=true;recordNote('lights');recordNote('pattern');hero.face=-1;
   arc.spawn={id:'roofs',x:2420,y:490,face:1}
 }
}
// During the 24 seconds around a change of watch Birdy works the roof.
// A local conversation stops the clock. Away from the ward only the
// appointment has to be simulated. The first visit stays together.
function foldingAtHome(j){
 return which==='celia'&&j.rung&&(bodyMemory.untreated()||cleanEnd.visiting())
}
function onDuty(j){
 if(foldingAtHome(j))return false;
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
   littlePacket.watch(j);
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
 if(onRoofs()&&!j.after&&T-j.strokeAt>2.1){
   j.after=true;
   sailTrade.bell(j)
 }
}
function roofTask(){
 const j=arc.journey;
 if(!j.rung)return j.lesson?'Hold as Birdy bends. Release when the brass fish flashes. Twice.':'Follow Birdy east and climb to the watch bell.';
 if(j.reef&&!j.dial&&!flags.cup)return 'Ride the wind west from the ridge. Let go above the rain wheel.';
 if(!j.dial&&flags.cup)return 'Bring a current to the rain wheel on the highest western roof.';
 return 'The stair beside the bell descends to Santa Liria.'
}
function roofObjects(near){
 const j=arc.journey;
 const spot=(x,y,n,tag,fn,r=99)=>near(x,y-65,n,tag,fn,true,r,76);
 spot(57,1100,'Saltwood','forestPath',()=>arrive('wood',12710,628,-1),72);
 if(flags.reed)spot(134,1248,'Wind harps','highStair',()=>arrive('wood',12787,-1433,-1),81);
 if(!j.met)spot(374,1100,'Birdy','tesa',()=>greetTesa(j),145);

 if(!j.rung&&j.leg===ringerPath.length-1){
   spot(ropeX,ropeY,j.lesson?'Pull':'Take rope','rope',()=>pullRope(j),162)
 }
 if(j.after){
   if(onDuty(j))spot(2508,490,'Birdy','tesa',()=>which==='celia'&&!j.pear?roofPear.begin([]):littlePacket.speak(j)||say([['Birdy',j.down?'Six o’clock on my watch. The pilot likes to call it half past five so he can charge you for a night crossing.':'If you’re taking the long way round, the rain wheel’s on the westernmost roof. I’d give a week’s pay to see it turn.']]));
   spot(2786,490,'Quay','stair',()=>descend(j,1),103);
   // The ridge runs on east past the Quay stair's tower: the game's own edge marks.
   near(2840,490-74,'The Long Roofs','east',()=>goSide(1),hero.ground&&hero.y<620,70,500)
 }
 spot(2732,1330,j.after?'Quay':'Stair gate','underpass',()=>j.after?descend(j,2):
   say([['A chalk hand','Watch stairs shut till first bell. The roofs above the blue arcade are sound.']]),117);
 if(j.after)spot(1416,1330,'Small Hours','millway',()=>arrive('hours',151,514),112);
 spot(64,1100,which==='celia'?'Home with the washing':'The washing basket','pulley',()=>enterPainted('waterside',640,787,1),60);
 if(hero.ground&&hero.y===1091)spot(1035,1091,'The little packet','toyShip',littlePacket.begin,102);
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
 if(j.told&&!j.porterPaid&&j.paid){watchBook.begin(true);return}
 if(j.told&&j.porterPaid){say([['The night porter','The seventh penny? She told me to leave it by the grate. Says it belongs to the people below.']]);return}
 if(j.paid){
   say([['The night porter',j.rung?'I heard it too. One knock in the cistern under my chair, just as you let go of the rope.':'You’ve had her six. Go on, she can’t ring that thing on her own.']]);return
 }
 // This envelope pays for yesterday. One visit before today's bell
 // or afterwards is the same transaction, including on an older save.
 j.paid=true;coins+=6;prize('Bell wages  +6 G');recordNote('wages');
 const pay=['The night porter','Birdy’s wages for last night. Six houses, a penny each. Count them before you go.'];
 if(j.told){say([pay,['The night porter','Wait. What’s this seventh one she’s put in the book?']],()=>watchBook.begin(true));return}
 say([pay,
   [localHero(),which==='celia'?'You counted six last night. She counted seven.':'She says one of the houses pays late.'],
   ['The night porter',j.rung?'A house has a door. Show me a door and I’ll put my hand in my pocket.':'Have her show me the seventh when the lights come on. I’ll pay for every house I can see.']])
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
   say([[localHero(),which==='celia'?'I saw your seventh kitchen. They’re living on his eyelid.':'The people under the water. One of them was wearing my cuffs.'],
    ['Birdy','Was there a blue shade over the lamp?'],
    [localHero(),'Yes.'],
    ['Birdy','Hold this a second.']],()=>watchBook.begin());return
 }
 if(j.sailReady&&!j.reef){sailTrade.give(j);return}
 if(flags.reply&&!flags.nameLight){
   flags.nameLight=true;recordNote('tapped');
   say([[localHero(),'I knocked on the glass under the cobbler’s. Somebody on the whale flashed a lamp at me. Twice.'],
     ['Birdy','That’s Ada. She thinks you’re me.'],
     ['Birdy','Give her another knock. I owe her the rest of a joke.']]);return
 }
 if(littlePacket.speak(j))return;
 if(j.rung&&!j.shared){sailTrade.offer(j);return}
 if(j.shared&&!j.reef){
   say([['Birdy',sailTrade.stage(j)==='cut'?'Inez has the pattern. Catch the ferry if you’d like to help her cut. She’s by the loft stair.':'Inez is on the last seam. After the bell, give me a minute to get back down here.']]);return
 }
 if(j.reef&&!sailTrade.boat(j)){sailTrade.christen(j);return}
 say([['Birdy',j.dial?'You can hear the roof car right through the soles of your shoes.':j.reef?'That’s the sail paid for. Now I suppose we’ll need a boat.':
    'I can see straight into Alma’s pot from here. Catch that little ferry before she puts the fish in.']])
}
function journeyDoors(near){
 const j=arc.journey;
 if(place==='liria'){
   near(635,519,'Covered Stairs','luna',()=>enterPainted('coveredStairs4',1698,782,-1),true,57,75);
   near(748,519,'Tile Sea','stair',()=>arrive('roofs',2770,490,-1),true,89,80);
   near(1510,519,'Low stair','underpass',()=>arrive('roofs',2720,1330,-1),true,79,80);
   if(foldingAtHome(j))near(614,347,'A chalk hand','tesaNote',()=>say([['On the blue tile','Linen came in early. I’m over the oven. Come show me that hand.  B.']]),true,115,74);
   else if(onDuty(j))near(614,347,'A chalk hand','tesaNote',()=>say([['On the blue tile','Up at the watch bell. Two minutes if you take the tiles, one if you owe me money.  B.']]),true,115,74);
   else near(614,347,'Birdy','tesa',tesaOnQuay,true,115,74)
 }
 if(place==='loft'&&j.shift?.exit)near(432,501,'Night Line','nightCage',()=>arrive('loftway',3670,500,-1),true,83,78);
 if(place==='loft'&&j.lift)near(861,501,'Small Hours','lift',()=>arrive('hours',1724,430,-1),true,94,92);
 if(place==='belfry'&&j.dial)near(434,493,'Roof car','roofCar',()=>arrive('roofs',180,393,1),true,88,92)
}
