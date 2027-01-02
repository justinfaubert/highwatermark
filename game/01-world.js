// All positions use a 960 × 720 stage. Hero coordinates are measured at the soles.
const rooms={
 hotel:{name:'Hotel Miramar',sub:'The landing',s:581,platforms:[[0,562,483],[562,654,471],[694,931,525]]},
 deep:{name:'Below the landing',sub:'The old district',s:48,platforms:[[0,264,590],[264,325,648],[325,435,688]]},
 room:{name:'Room 506',sub:'The former proprietor',s:-50,platforms:[[0,960,523]]},
 roof:{name:'The rooftops',sub:'The courier’s chest',s:641,platforms:[[0,208,575],[637,960,359]]},
 sluice:{name:'The Gilled Lock',sub:'The shutter guard',s:-50,platforms:[[0,960,519]]},
 well:{name:'Hanging Gardens',sub:'The moon pool',s:581,platforms:[[0,257,488],[340,617,365],[730,960,281]]},
 vault:{name:'The lost salon',sub:'Secret room',s:-50,platforms:[[0,960,531]]},
 boss:{name:'The seventh floor',sub:'The lower cistern',s:-50,platforms:[[0,960,535]]}
};
function newPlayer(){
 return {fire:0,flash:0,gunCD:0,firePending:false,heavy:false,load:0,hold:0,charging:false,land:0,queue:0,dodgeQueue:0,drop:0,glide:0,x:400,y:480,h:183,face:1,vx:0,vy:0,angle:0,wet:false,ground:false,air:0,grace:0,buffer:0,stroke:0,dash:0,cool:0,attack:0,lag:0,swing:0,combo:0,inv:0,hurt:0,walk:0,toll:0,hp:5,max:5,power:100};
}
function start(i,inTown=false){
 if(mode==='loading')return;
 seedRun();SFX.pause(false);which=i?'silvio':'celia';selected=i;hero=newPlayer();loot=[];flags={};resetPlumb();visited=[];elapsed=0;coins=20;caught=deathCount=0;clearTime=0;T=0;beep('start');
 if(route!==1){beginArcade(inTown);return}
 arc={};arrive(i?'room':'hotel',i?572:397,i?523:483,1);
 if(i){say([['Silvio','They stole the wrapper and left all the money. That was my father’s last letter.'],['Room 506','Try the inner lock on the right. Your mother never learned to pick that one.']])}
 else say([['Room 506','Mrs. Venn, are you planning to wear those boots all evening?'],['Celia','That isn’t me. Someone’s opened the spillway.'],['Room 506','Come down, then. Use the hatch below the raft. Bring your lockpicks.']]);
}
function bankLoot(){for(let a of loot)if(!a.taken)coins+=a.value;loot=[]}
function arrive(name,x,y,f=1,retry=false){
 // Leaving a caller unattended lets the signal finish. A fresh start has
 // no outgoing watch, and cutting the line still suppresses the alarm.
 if(inFort()&&arc.fort&&!arc.fort.charter&&list.some(e=>e.phase==='call'&&!e.dead)){
   soundAlarm(hero.x)
 }
 if(arc.journey?.home){arc.journey.home.seat=0;arc.journey.home.seated=false;
   if(arc.journey.home.lidoNight?.freight)freight.unload(arc.journey.home.lidoNight.freight);
   if(arc.journey.home.assay)arc.journey.home.assay.work=null;
   if(arc.journey.home.guest)Object.assign(arc.journey.home.guest,{work:null,rest:0,tidy:false,beat:null})
 }
 rememberWatch();
 bankLoot();
 clearFlight(hero);hero.liftPose=0;hero.spentReed=false;
 hero.stride=hero.traces=hero.gait=hero.roost=null;hero.impactAt=hero.launchAt=hero.treadAt=-10;hero.strolling=false;
 hero.vine=hero.vineExit=hero.lianaWake=hero.lastStem=hero.washBack=hero.bankSide=null;hero.swingCarry=hero.grabFor=0;hero.runway=0;hero.turnUsed=false;hero.reboundAt=null;
 hero.grip=null;hero.pivot=null;hero.tuck=hero.releaseEdge=hero.pushOff=0;
 hero.reef=false;hero.offcut=null;hero.runningIn=false;hero.roadFollow=null;
 hero.climb=null;hero.railBlock=0;
 hero.ration=arc.fort?.charter==='kitchen'&&name!==place||!!(name===place&&hero.ration);
 hero.sneak=false;hero.bind=null;hero.drag=null;
 if(arc.fort)arc.fort.noise=null;
 let first=!visited.includes(name);if(first)visited.push(name);
 hero.living=null;
 const fromRoom=place;
 bodyMemory.cross(fromRoom,name,retry);
 place=name;trackX=trackY=cam=scrollYpx=0;document.body.dataset.room=name;local=0;focus=null;clearing=0;chargeGate=false;fade=.26;tipTime=toastTime=noticeTime=0;
 shake=freeze=0;list=[];shots=[];loot=[];dust=[];words=[];sparks=[];echo=[];waves=[];pulse=null;resetWater();
 Object.assign(hero,{line:null,shotLine:null,aimRest:0,kickLock:0,wall:0,wallTime:0,wallDir:0,kickFloat:0,chargeAngle:0,fire:0,flash:0,gunCD:0,firePending:false,heavy:false,load:0,hold:0,charging:false,land:0,queue:0,dodgeQueue:0,drop:0,glide:0,x,y,face:f,vx:0,vy:0,angle:0,wet:y-64>surface,ground:rooms[name].platforms.some(([l,r,f])=>x>=l&&x<=r&&abs(f-y)<2),grace:0,buffer:0,air:0,dash:0,attack:0,hurt:0,inv:1.2,lag:0,cool:0,toll:0});
 westPier.reset();harbourResponse.reset();
 if(name==='deep'&&!flags.gate){enemy('pike',421,372,1.35);if(flags.bell)enemy('ray',765,440,2.2)}
 if(name==='sluice'&&!flags.gate){enemy('pike',562,195,1.2);enemy('ray',823,386,2.2);if(flags.wave)enemy('pike',390,425,2.7)}
 if(name==='well'&&!flags.flower){enemy('ray',645,158,2.4)}
 if(name==='boss'&&!flags.won){enemy('boss',714,252,1.6);hero.hp=hero.max;hero.power=100;beep('roar')}
 if(retry){hero.hp=hero.max;hero.power=100}
 if(postRoom()){postalEntry(retry);return}
 if(sector()){onEntry(first,retry,fromRoom);return}
 SFX.scene(name==='well'?'roof':name==='vault'?'room':name);SFX.wet?.(hero.wet);setMode('play');
 if(first||retry)banner(rooms[name].name,1.62);
 if(name==='hotel'&&!flags.spurs)hint('Move right to the raft. Press down to dive.',6)
 if(name==='deep')hint(!flags.bell?'Swim down and left to the lit hatch.':'Swim right to the Gilled Lock.',5);
 if(name==='room')hint(flags.bell?'Use the window to return to the lake.':flags.spurs?'Take the stairs on the left.':'Approach the safe on the right.',4);
 if(name==='roof'&&!flags.bell)hint('Jump twice and dash across the pool.',6);
 if(name==='sluice'&&!flags.gate)hint('Defeat the guards. Strike their darts to deflect them.',4);
 if(name==='well')hint('Climb the garden to the eastern arch.',5);
 if(name==='boss'&&!flags.won)hint('Dash through its charge. Strike when it rests.',4.7);
}
function objective(){
 if(!flags)return '';if(sector())return task();
 if(flags.won)return 'Take the gold seal at the center of the cistern.';
 if(place==='vault')return flags.harp?'Return to the garden.':'Open the ivory chest.';
 if(place==='boss')return 'Defeat the Cantor. Slash its bolts back at it.';
 if(place==='well')return 'Climb right to the upper arch.';
 if(place==='sluice'&&flags.gate)return 'Take the east passage to the garden.';
 if(place==='sluice')return list.some(e=>!e.dead)?'Defeat the shutter guard.':'Ring the Bell beside the red jewel.';
 if(!flags.spurs)return place==='room'?'Pick the wall safe on the right.':place==='hotel'?'Dive below the raft to reach Room 506.':'Swim to the lit hatch at lower left.';
 if(!flags.bell)return place==='roof'?'Reach the strongbox on the far roof.':place==='room'?'Climb the left staircase.':'Enter Room 506. Take the stairs to the roof.';
 if(place==='roof')return 'Drop through the pool to the landing.';
 if(place==='room')return 'Take the central window back to the lake.';
 if(place==='hotel')return 'Dive below the landing.';
 return 'Swim east from the hotel depths to the lock.';
}
function say(a,cb=null){lines=a;afterDialog=cb;setMode('talk');beep('talk')}
function nextLine(skip=false){
 lines.shift();if(lines.length&&!skip){beep('next');return}
 lines=[];setMode('play');let cb=afterDialog;afterDialog=null;if(cb)cb();
}
function banner(s,d=2.2){toast=s;toastTime=d}
function hint(s,d=3.2){if(quietStory())return;tip=s;tipTime=d}
function note(s,d=2.1){notice=s;noticeTime=d}
function pauseGame(){passageBook.reset();menuIndex=0;setMode('pause');SFX.pause(true)}
function resume(){SFX.pause(false);setMode('play');beep('next')}
function resetTitle(){SFX.pause(false);SFX.scene('title');SFX.wet?.(false);setMode('title');flush();shake=0;fade=0;cam=scrollYpx=0;place='title';document.body.dataset.room='title'}
function retry(){
 if(sector()){recover();return}
 let [x,y]=({hotel:[410,483],room:[460,523],deep:[757,173],roof:[96,574],sluice:[110,410],well:[115,486],boss:[140,450],vault:[480,531]})[place];arrive(place,x,y,1,true)
}
function prize(s){beep('pickup');banner(s);burst(hero.x,hero.y-71,29,gold,230);infoUpdate()}
function lockOpen(){
 if(inFort()){openSaltChest();return}
 flags.spurs=true;flags.letter=true;hero.hp=hero.max;coins+=15;prize('Tide spurs   +15 G');
 say([['Tide spurs   +15 G','A second jump in midair. The old district used to wear them to church.'],[which==='celia'?'Celia':'Silvio',which==='celia'?'My old Bell suit. Silvio hid it in a chest on the roof. He signed my name.':'A receipt for a Bell suit. I remember hiding it in a chest on the roof.'],['Miramar','Take the spiral stairs at the left. Jump twice and dash to reach the far roof.']],()=>hint('Take the spiral stairs on the left.',4))
}
function unlockChest(){
 flags.bell=true;hero.power=100;prize('The bell suit');
 say([['The Bell','A deep pressure suit. Ring it at full charge to clear a room. Hitting enemies restores charge.'],['A scrap of paper','Seven floors. The lowest one has no stairs.'],[which==='celia'?'Celia':'Silvio','The Gilled Lock is east of the hotel. We can drop straight through the pool.'] ],()=>hint('Drop through the pool. Swim east from the landing.',6))
}
function interaction(){
 const p=hero,a=[],near=(x,y,n,tag,fn,ok,r=125,vr=142)=>{if(ok)a.push({x,y,n,tag,fn,r,vr,d:dist(p.x-x,(p.y-65)-y)})};
 if(sector())populate(near);
 switch(place){
 case 'hotel':
   near(190,366,'Outfitter','shop',()=>{shopIndex=0;setMode('shop');beep('move')},true,173);
   near(774,474,'Dive','dive',diveIn,true,156);break;
 case 'deep':
   near(120,526,'Room 506','hatch',()=>arrive('room',433,523,1),true,159,160);
   near(746,116,'Surface','surface',()=>arrive('hotel',769,525,-1),true,79,78);
   near(902,351,flags.bell?'Gilled Lock':'Needs Bell','east',()=>flags.bell?arrive('sluice',83,366,1):hint('A pressure seal. Find the suit on the roof.',4),true,100,242);break;
 case 'room':
   near(824,383,flags.spurs?'Rest':'Pick safe','safe',()=>{if(flags.spurs){heal();return}lockIndex=lockP=lockHelp=lockMistake=0;lockDir=1;setMode('lock');beep('lock')},true,135,237);
   near(95,381,flags.spurs?'Roof':'Safe first','stairs',()=>flags.spurs?arrive('roof',85,575):hint('The spurs in the wall safe will get you up there.'),true,137,247);
   near(438,381,'Lake','lake',()=>arrive('deep',195,576,1),true,129,239);break;
 case 'roof':
   near(94,503,'Room 506','stairs',()=>arrive('room',135,523,1),true,136);
   near(816,310,flags.bell?'Descend':'Open chest','chest',()=>flags.bell?arrive('deep',760,168,1):unlockChest(),true,136,115);
   break;
 case 'sluice':
   near(60,372,'Lake','lake',()=>arrive('deep',810,405,-1),true,94,278);
   near(480,313,flags.gate?'Rest':'Toll','lock',()=>flags.gate?heal():doToll(),flags.gate||guardDown(),150,167);
   near(902,405,'Gardens','east',()=>arrive('well',99,488),flags.gate,99,179);break;
 case 'well':
   near(55,426,'Lock','lock',()=>arrive('sluice',834,515,-1),true,80,105);
   near(903,206,'Cistern','boss',()=>arrive('boss',120,427),true,95,102);
   near(480,642,'A melody','vault',()=>{arrive('vault',522,531);flags.secret=true;prize('The lost salon')},p.y>602,101,118);break;
 case 'vault':
   near(785,460,flags.harp?'Rest':'Open chest','chest',()=>{if(flags.harp){heal();return}flags.harp=true;hero.max++;hero.hp=hero.max;coins+=35;prize('Pearl heart   +35 G');say([['The lost salon','A pearl set in a tuning fork. A sixth heart, and a stronger returning blow.'],['A brass plaque','For Mrs. Venn, who made a concert hall out of the place we came to drown.']])},true,138,215);
   near(145,439,'Return','garden',()=>arrive('well',466,366,1),true,160,280);break;
 case 'boss':
   near(480,399,'Take the seal','seal',ending,flags.won,194,192);
   near(60,397,'Gardens','garden',()=>arrive('well',850,281,-1),!flags.won,70,220);break;
 }
 const active=a.filter(z=>abs(z.x-p.x)<z.r&&abs(z.y-p.y+65)<z.vr).sort((a,b)=>a.d-b.d)[0];
 return {a,active}
}
function heal(){hero.hp=hero.max;hero.power=100;beep('heal');note('Restored')}
function diveIn(){arrive('deep',760,174,-1);hero.vy=338;hero.vx=-130;splash(760,690)}
function ending(){
 bankLoot();let cel=which==='celia';finalTime=elapsed;
 say(cel?[['The seventh floor','The chain comes off the spillway wheel. A mile upstream, the lake stops falling.'],['Room 506','Mrs. Venn?'],['Celia','Yes?'],['Room 506','You may put your boots back on.']]:[['The seventh floor','The old lock shudders shut. A letter floats free of the chain.'],['His father’s hand','I have left the hotel with someone who will fight for it. I could think of no better way to leave it to you.'],['Silvio','Well, Mother. It seems we owe Mrs. Venn a drink.']],()=>{beep('win');SFX.scene('end');setMode('end')})
}
