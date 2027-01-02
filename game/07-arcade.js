// The Long Arcade. The atlas uses 960px cells, and each gallery has a separate
// scrolling stage. Columns measure the physical path, not time spent clearing it.
const arcRooms={
 saltPans: ['Fort Serein',610,-3,2,2,[[244,409,270],[810,390,448],[1194,217,234],[1572,401,425]],'liria','weighHouse'],
 weighHouse:['The Weigh House',610,-1,2,2,[[570,401,384],[960,221,287],[1350,401,384]],'saltPans',null],
 liria:    ['Santa Liria',584,-3,3,2, [[601,412,194],[342,254,212]],'shore','emporium'],
 soundings:['The Sounding House',555,2,1,1,[],'liria',null],
 loft:     ['The Sail Loft',566,-1,4,1,[],null,null],
 lowerBell:['The Lower Bell',584,-2,4,1, [],null,null],
 shore:    ['The Outer Sea',584,-4,3,1, [],null,'liria'],
 viaduct:  ['Sunset Viaduct',583,0,3,3, [[1130,393,227],[1480,263,203],[2150,408,195]], 'emporium','atrium'],
 emporium: ['The Gunsmith',522,-1,3,1, [],'liria','viaduct'],
 // The Orpheum is walked at the painting's own width, so nothing in it slides.
 atrium:   ['The Orpheum',581,3,3,2, [[775,300,166],[1125,300,166]],'viaduct','organ'],
 belfry:   ['Belfry Walk',567,3,1,3, [[515,383,208],[806,240,192],[1400,398,224],[1790,282,218],[2307,410,205]],null,'aviary'],
 aviary:   ['The Moth House',578,6,1,3, [[411,412,240],[752,256,190],[1236,402,185],[1510,253,207],[2025,398,200],[2450,378,257]],'belfry',null],
 undertow: ['The Procession',552,3,5,3, [],null,'ossuary'],
 ossuary:  ['Mouth of the Deep',582,6,5,3, [],'undertow',null],
 organ:    ['The Grand Organ',580,6,3,3, [[416,386,170],[857,293,227],[1470,398,238],[1790,260,197],[2231,387,180]],'atrium','crown'],
 crown:    ['Storm Crown',579,9,3,3, [[386,402,201],[791,338,190],[1090,239,174],[1488,415,236],[2041,393,180],[2396,270,240]],'organ','throne'],
 throne:   ['Regent of Glass',570,12,3,1, [],'crown',null],
 fontaine: ['The Violet Spring',567,7,0,1, [],null,null],
 watch:    ['Night Watch',578,0,1,1, [[190,386,179],[776,388,180]],null,null]
};
for(const [id,[name,floor,mx,my,n,ledges,west,east]]of Object.entries(arcRooms)){
 const wide=id==='loft'?1280:n*960;
 rooms[id]={name,floor,mx,my,wide,west,east,ledges,s:['undertow','ossuary'].includes(id)?-50:850,
   platforms:[[0,wide,floor],...ledges.map(([x,y,w])=>[x-w/2,x+w/2,y])]};
}
// What the painting of the Orpheum already offers a climber: the shells, the
// neck of the harp, the mirrored globe and the capitals of the columns.
rooms.atrium.cell=640;rooms.atrium.fine=true;
rooms.atrium.platforms.push([708,806,420],[1094,1192,420],[850,1050,342],[902,1000,184],[626,712,266],[1186,1272,266],[352,406,184],[1490,1546,184]);
const sector=()=>!!arcRooms[place],span=()=>rooms[place]?.wide||960;
let cam=0,trackX=0,route=4,arc={},comboHits=0,comboLeft=0,repeatTimer=0;
const waveRoom=()=>place==='watch';
const live=()=>list.filter(e=>!e.dead);
const countLeft=()=>list.reduce((n,e)=>n+(!e.dead?1:0),0);
function survey(){if(onChoir())return;arc.cells[onDock()?'arsenal'+(Math.floor(hero.x/W)+4*Math.min(2,Math.floor(hero.y/H))):place==='heights'?'heights'+(Math.floor(hero.x/W)+2*Math.floor(hero.y/H)):onLine()?'loftway'+(Math.floor(hero.x/W)+4*Math.floor(hero.y/H)):onRoofs()?roofCell(hero.x,hero.y):inPainted()?paintedCell():place+(place==='loft'||inWard()&&span()===1280?0:Math.floor(hero.x/(rooms[place].cell||W)))]=true}
function follow(dt){
 if(postRoom()){postalCamera(dt);return}
 survey();if(onChoir()){choirCamera(dt);return}if(onDock()){dockCamera(dt);return}if(inPainted()){paintedCamera(dt);return}if(place==='shore')shoreCamera(dt);if(place==='heights')highCamera(dt);if(onLine())lineCamera(dt);if(inWood())crownCamera(dt);if(inWood()&&hero.runningIn){woodCamera();return}if(onRoofs())roofCamera(dt);
 // Pan towards both fencers without swinging the view on a reversal.
 const aim=inFulling()&&list[0]?.duel?lerp(hero.x,list[0].x,.39)-480:
   hero.x-480+clamp(hero.vx*(inWood()?.358:.239),inWood()?-280:-114,inWood()?280:114);
 if(inWood()&&hero.roadFollow){
   const f=hero.roadFollow,q=clamp((local-f.at)/.19,0,1);
   trackX=lerp(f.from,clamp(aim,0,span()-W),q*q*(3-2*q));
   cam=Math.round(trackX);if(q>=1)hero.roadFollow=null;return
 }
 trackX=clamp(lerp(trackX,aim,1-Math.exp(-7.8*dt)),hero.x-687,hero.x-273);
 trackX=clamp(trackX,0,span()-W);cam=Math.round(trackX)
}
function beginArcade(inTown=false){
 arc={cells:{},cleared:{},picked:{},wave:1,north:false,south:false,drop:0,teeth:0,best:0,short:false};
 flags.spurs=true;hero.h=147;hero.max=hero.hp=7;
 comboHits=comboLeft=0;
 if(route===4){startJourney();return}
 if(inTown==='fort'){arrive('saltPans',140,610);return}
 if(inTown){arrive('liria',1540,584,-1);return}
 if(route===3){startPost();return}
 if(route===2){flags.bell=true;arrive('watch',479,578,1)}
 else arrive('viaduct',168,583,1)
}
function onEntry(first,retry,fromRoom){
 const room=rooms[place];
 arc.spawn={id:place,x:hero.x,y:hero.y,face:hero.face};
 // Start on the landing itself, even several storeys below the top
 // of a painting. Later ticks only follow movement from there.
 if(inPainted())paintedCamera();
 else trackX=cam=clamp(hero.x-480,0,span()-W);
 survey();
 repeatTimer=0;comboLeft=comboHits=0;arc.wing=spawnLetter();
 // The walk back from the watch matters. Keep the tonic for sale,
 // and keep the older arrival heal for other routes and both archives.
 const carrying=place==='emporium'&&inStory()&&which==='celia'&&
   (bodyMemory.untreated()||fromRoom==='viaduct'&&arc.journey.body?.hand);
 if(retry||place==='throne'||place==='atrium'||(place==='emporium'&&!carrying)||place==='fontaine')hero.hp=hero.max;
 if(retry||place==='throne'||place==='atrium')hero.power=100;
 if(place==='organ')arc.short=true;
 hero.inv=1.05;hero.face=hero.face||1;
 if(onChoir()){enterChoir(first);return}
 if(onDock()){enterArsenal(first);return}
 if(inWard()){enterWard(first);return}
 if(onLine()){enterLine(first);return}
 if(inFulling()){enterFulling(first);return}
 if(inMill()){enterMill(first);return}
 if(inWood()){enterWood(first);return}
 if(onRoofs()){enterRoofs(first);return}
 if(inSchool()){enterSchool(first);return}
 if(inFort()){enterFort(first,retry);return}
 if(inLiria()){enterLiria(first);return}
 if(place==='emporium'&&first)hint('Santa Liria lies west, through the arch on the left.',5);
 if(place==='watch')watchWave();
 else if(!arc.cleared[place])spawnArc();
 SFX.scene(atHome()?place:place==='throne'?'boss':place==='emporium'||place==='fontaine'?'hotel':'arcade');SFX.wet?.(room.s<0);
 setMode('play');if(first||retry)banner(room.name,1.65);
 if(place==='viaduct'&&first)hint(wasTouch?'Tap Fire to shoot. Hold to break a shield.':controller?'Hold RT to charge a shot through a shield. Hold LT to guard.':'Hold Z to pierce a shield. Hold G to block in front.',6.5);
 if(place==='atrium'&&first)hint('The high doors stand over the shells, either side of the harp. The low door is east of it.',6.8);
 if(place==='undertow'&&first)hint('Clear the watch. Look for the winged hatch near the east end.',5.5);
 else if(place==='undertow'&&postOpen())hint(task(),4.5);
 if(place==='aviary'&&first)hint('A hidden spring murmurs above the hanging cages.',5);
 if(place==='belfry'&&first)hint('Look up. The balcony guard throws blades before leaping down.',5);
 if(place==='ossuary'&&first)hint('Watch the ribs. Hunt the guard for the low fork.',4.5);
 if(place==='organ'&&arc.north&&arc.south)hint(arc.cleared.organ?'The way east to Storm Crown is open.':'Clear the gallery to open the bridge east.',5);
 if(place==='crown'&&first)hint('The last watch. Turn shots with a white pearl. Dodge black spines.',4.6);
 if(place==='throne'&&!flags.won){toastTime=0;beep('roar');hint('Dash through the dive. Fire at the exposed heart.',4)}
 if(place==='watch')banner('Night Watch  /  '+arc.wave,1.8);
 if(place==='watch')hint('Endless practice. Each watch adds a new formation.',4.1);
}
function task(){
 if(place==='berta')return arc.journey?.met?'The door beside the desk leads down to the quay.':'Blue door on the left. Follow Birdy up with the washing.';
 if(place==='waterside')return arc.journey?.met?'Up the steps to Calle Lucero, or dive from the quay.':'Ride the washing basket by the oven to the rooftops.';
 if(onChoir())return 'Sound the water. Rest under a bronze bell. Tab opens the chart.';
 if(onDock())return lockTask(arc.journey.home);
 if(inWard())return streetTask();
 if(onLine())return lineTask();
 if(inFulling())return 'Talk to Nelo. Fence to three with a wrapped blade.';
 if(inMill())return 'Ride the laundry or swim the race. The far lift serves the Sail Loft.';
 if(inWood())return hero.x<1710?'Jump into the bough or climb its red vine with Use and Up.':
   hero.x<9290?'The Wind Viaduct. Follow the red wool into the sky or run east.':
   hero.x<11960?'Jump for the vines and swing across the Broken Mile.':'East to the tiles of Santa Liria.';
 if(onRoofs())return roofTask();
 if(inSchool())return flags.passage?'West to Santa Liria. The eastern passage leads to the Orpheum.':'Answer the brass man at three heights to open the eastern gate.';
 if(inFort())return fortTask();
 if(inLiria())return liriaTask();
 if(postRoom())return postObjective();
 if(waveRoom())return 'Night Watch '+arc.wave+'   ·   '+caught+' defeated   ·   Best chain '+arc.best;
 if(place==='throne')return flags.won?'Take the crown at the center of the stage.':'Defeat the Regent of Glass.';
 if(place==='viaduct')return needsClear()?'Clear the guards on the bridge. Go east.':'The eastern arch leads to the Orpheum.';
 if(place==='emporium')return arc.delivered?'Use the winged door for the mailroom or visit the gunsmith.':'Santa Liria lies west. The Viaduct lies east.';
 if(place==='fontaine')return 'The Violet Spring. Recover the pearl and return.';
 if(place==='belfry')return 'Head east through the bells to the Moth House.';
 if(place==='undertow')return postOpen()?'Find the winged hatch near the east end or swim east to the Mouth.':'Swim east into the leviathan.';
 if(place==='aviary'&&!arc.north||place==='ossuary'&&!arc.south)return countLeft()?'Silence the remaining guards to free the fork.':'Take the tuning fork at the east end.';
 if(place==='aviary'||place==='ossuary')return 'Take the gold door at the east end to the organ.';
 if(place==='crown')return 'Cross the eastern arch.';
 if(!arc.north||!arc.south)return !arc.north&&!arc.south?'Find the high and low forks in either order.':!arc.north?'Take the high west door for the belfry path.':'Take the low door toward the Procession.';
 return place==='organ'?'Leave the organ to the east.':'Both forks recovered. Head east through the organ.'
}
function fountain(){heal();banner('Restored',1.15)}
function pickFork(high){
 arc[high?'north':'south']=true;flags.bell=true;flags.split=arc.north||!!flags.familiar;hero.hp=hero.max;hero.power=100;
 prize(high?'High fork  /  Split shot':'Low fork  /  Undertow');
 const desc=worn('familiar')?'Your pistol now fires a split round alongside the letter’s echo. Hold Fire and release for all three.':
   'A second, smaller round splits from every charged shot. The tuning fork is warm.';
 say([[high?'The high fork':'The low fork',high?desc:'Your dash now cuts through enemies. There is a wedding date scratched into the silver.'],
   !arc.south||!arc.north?['The Bell awakens','Ring the Bell on a full blue bar. Then take the east door to the organ and seek the other fork.']:
   ['Two notes','Played together, they sound exactly like the bell at the reception desk. The road east lies open.']])
}
function needsClear(){return !inStory()&&['viaduct','belfry','undertow','organ','crown'].includes(place)&&countLeft()>0}
function goSide(side){
 if(onChoir()){
   if(side<0&&hero.ground&&hero.y===1010)crossQuay(-1);
   else if(side<0&&hero.wet&&abs(hero.y-1900)<165)crossQuay(-1,true);
   return
 }
 if(onDock()){
   if(side<0&&hero.ground&&hero.y===1160)arrive('azul',835,632,-1);
   else if(side>0&&hero.ground&&hero.y===1160)crossQuay(1);
   else if(side>0&&hero.wet&&abs(hero.y-1910)<165)crossQuay(1,true);
   return
 }
 if(inWard()){streetSide(side);return}
 if(inPainted()){paintedSide(side);return}
 if(onRoofs()&&side>0&&hero.y<620){
   if(arc.journey?.after){const [x,y]=paintedEntry('longRoofs',1);arrive('longRoofs',x,y,1)}
   else hint('The ridge east is open after the first bell.',2.4);
   return
 }
 let target=rooms[place][side<0?'west':'east'];if(!target)return;
 // Under the pier the sea has no door in it. The way out is up, onto the deck.
 if(place==='shore'&&hero.wet)return;
 if(side>0){
  if(place==='atrium'&&!arc.short){hint('The organ door opens from the far side.',3);return}
  if(place==='organ'&&!(arc.north&&arc.south)){hint('The crown needs both tuning forks.',3);return}
  if(needsClear()){hint(countLeft()+' still on watch. Check the red marks above.',2);return}
 }
 if(place==='throne'&&flags.won){hint(task());return}
 if(inSchool()&&target==='liria'){arrive('liria',444,584,1);return}
 if(inFort()&&target==='liria'){arrive('liria',1147,584,-1);return}
 // A painted place says where a walker comes in at each end.
 if(inPainted(target)){const [x,y]=paintedEntry(target,side);arrive(target,x,y,side);return}
 const to=rooms[target];arrive(target,side>0?105:to.wide-110,to.floor,side);
}
function travel(hor){
 if(!hor||local<.4||hero.dash||hero.hurt)return false;
 // The mantle must be able to catch a wall that also has an open exit.
 if(mantleRoom()&&!hero.ground)return false;
 if((hero.x<=34&&hor<0)||(hero.x>=span()-34&&hor>0)){
  let prev=place;goSide(hor);return place!==prev
 }
 return false
}
function populate(near){
 if(postRoom()){postMarkers(near);return}
 const r=rooms[place],y=r.floor,w=r.wide;
 function zone(x,bottom,n,tag,fn,radius=104,tall=108){near(x,bottom-74,n,tag,fn,true,radius,tall)}
 if(waveRoom())return;
 if(!inPainted())folkObjects(near);
 choirTravel(near);
 if(onChoir()){choirObjects(near);return}
 if(onDock()){dockObjects(near);return}
 if(inPainted()){paintedObjects(near);return}
 if(inWard()){wardObjects(near);return}
 if(onLine()){lineObjects(near);return}
 if(inFulling()){fullingObjects(near);return}
 if(inMill()){millObjects(near);return}
 if(inWood()){woodObjects(near);return}
 if(onRoofs()){roofObjects(near);return}
 if(inStory())journeyDoors(near);
 if(inSchool())schoolObjects(near);
 if(place==='atrium'&&flags.passage)zone(290,y,'Sounding House','soundDoor',()=>arrive('soundings',805,555,-1),85);
 if(inFort())fortObjects(near);
 if(inLiria())liriaObjects(near);
 if(mailRun())mailDoors(near);
 if(r.west&&!(place==='throne'&&flags.won))zone(inSchool()?27:59,y,rooms[r.west].name,'west',()=>goSide(-1),inSchool()?44:80,500);
 if(r.east)zone(w-65,y,needsClear()?countLeft()+' on watch':place==='atrium'&&!arc.short?'Sealed':rooms[r.east].name,'east',()=>goSide(1),88,500);
 if(place==='viaduct'&&!arc.picked.cash)zone(1478,263,'Open','chest',()=>{arc.picked.cash=1;coins+=45;prize('Purse  +45 G')},106,75);
 if(place==='atrium'||place==='organ'){
   const home=place==='atrium';
   zone(home?775:857,home?300:293,home||!arc.north?'Belfry':'Moth House','high',()=>home||!arc.north?arrive('belfry',154,567):arrive('aviary',2525,578,-1),117,97);
   zone(home?1360:1725,y,home||!arc.south?'Undertow':'Mouth','low',()=>home||!arc.south?arrive('undertow',96,385):arrive('ossuary',2520,441,-1));
   if(home||arc.cleared.organ)zone(home?505:1177,y,'Restore','font',fountain,84);
   if(home)zone(1125,300,'Gunsmith','shopdoor',()=>arrive('emporium',788,522,-1),112,93);
 }
 if(place==='emporium'){
   zone(190,y,'Gunsmith','shop',()=>{shopIndex=0;setMode('shop');beep('shop')},199);
   if(visited.includes('atrium'))zone(625,y,'Orpheum','home',()=>arrive('atrium',1125,300,-1),94)
 }
 if(place==='belfry'||place==='undertow')zone(216,y,'Orpheum','home',()=>arrive('atrium',place==='belfry'?775:1360,place==='belfry'?300:581),116,510);
 if(place==='aviary'||place==='ossuary'){
   let high=place==='aviary',taken=high?arc.north:arc.south;
   if(!taken)zone(high?2490:2607,high?378:y,countLeft()?quietStory()?'Under guard':countLeft()+' on watch':'Claim fork','fork',()=>countLeft()?quietStory()?note('The watch holds it'):hint(task()):pickFork(high),145,high?120:389);
   else zone(2710,y,'Organ','shortcut',()=>arrive('organ',high?857:1725,high?293:580),142,512);
   if(high&&hero.y<330)zone(1510,253,'A whisper','secret',()=>arrive('fontaine',117,567),87,62)
 }
 if(place==='fontaine'){
   zone(128,y,'Aviary','home',()=>arrive('aviary',1507,253),120);
   zone(748,y,flags.harp?'Restore':'Open','heart',()=>{if(flags.harp)return fountain();hero.hp=++hero.max;flags.harp=true;prize('Pearl heart');hint('More health and stronger finishers.',4)})
 }
 if(place==='crown'&&!arc.picked.crown)zone(1090,239,'Open','chest',()=>{arc.picked.crown=true;coins+=100;hero.hp=hero.max;prize('Royal purse  +100 G')},97,69);
 if(place==='throne'&&flags.won)zone(480,y,'Claim crown','seal',arcEnd,184)
}
function arcEnd(){
 bankLoot();finalTime=elapsed;
 say([['A receipt','The crown is hollow. Inside, a slip from the cloakroom of the Miramar.'],[which==='celia'?'Celia':'Silvio',which==='celia'?'I remember the man who checked it in. He asked for a room with a view of his country.':'The clerk had written my father’s name. In the space for an address he had put a depth.']],()=>{SFX.scene('end');beep('win');setMode('end')})
}
function recover(){
 if(onChoir()&&saltRescue(false))return;
 if(mailRun()&&place==='court'&&flags.won){heal();hint(postObjective(),5);return}
 const p=arc.spawn;
 arrive(p.id,p.x,p.y,p.face,true)
}
function replayRoom(){
 if(inFort()){resetWatch();return}
 if(mailRun()&&postRoom()){
   if(place==='court'&&flags.won)lastPrayer();
   else backToPool();
   return
 }
 if(onChoir()){if(!saltRescue(true))arrive('arsenal',166,1160);return}
 if(onDock()){arrive('arsenal',145,1160);return}
 if(inWard()){arrive('azul',1398,632,-1);return}
 if(onLine()){arrive('loftway',155,510);return}
 if(inFulling()){arrive('fulling',506,fullFloor);return}
 if(inMill()){arrive('hours',151,514);return}
 if(inWood()){arrive('wood',60,628);return}
 if(onRoofs()){arrive('roofs',148,1100);return}
 if(inLiria()){arrive('liria',1540,584,-1);return}
 if(postRoom()){if(place==='court'){flags.won=false;recover()}else start(selected);return}
 if(!sector())return;
 delete arc.cleared[place];
 if(place==='throne')flags.won=false;
 if(waveRoom()){arc.wave=1;caught=0;arc.best=0}
 recover()
}
function watchWave(){
 let level=arc.wave;list=[];shots=[];
 banner('Night Watch  /  '+level,1.8);
 if(level%5===0){recruit('regent',756,258,1.05,1+Math.min(.55,level*.018));return}
 const forms=[['w','m'],['m','m','w'],['w','w','m'],['m','w','m','w']][(level-1)%5];
 forms.forEach((type,i)=>recruit(type==='m'?'moth':'warden',[100,860,740,244][i],type==='m'?(i%2?226:312):498,.68+i*.49,1+Math.min(level*.055,.54)))
}
function spawnArc(){
 const r=rooms[place];
 const f=r.floor-80;
 const spawns={
  viaduct:[['w',628],['m',1002,300],['w',1370],['w',1750],['m',1900,224],['m',2300,330],['w',2640]],
  belfry:[['m',559,262],['w',745],['m',986,172],['w',1400,318],['m',1490,300],['w',1875],['m',2135,213],['w',2470],['w',2726]],
  aviary:[['m',398,316],['m',599,195],['w',845],['m',1055,255],['w',1324],['m',1614,190],['w',2025,318],['m',2183,302],['m',2334,192],['w',2654]],
  undertow:[['p',507,422],['r',752,220],['p',900,350],['p',1306,232],['r',1501,372],['p',1970,452],['r',2164,232],['p',2373,372],['p',2637,182]],
  ossuary:[['r',513,310],['p',755,181],['p',783,418],['r',1090,310],['r',1300,151],['p',1608,452],['p',1930,224],['r',2102,343],['p',2425,187],['r',2600,394]],
  organ:[['w',320],['w',712],['m',1137,268],['m',1366,203],['w',1615],['m',2024,308],['w',2231,307],['w',2599]],
  crown:[['w',442],['m',640,276],['w',791,258],['m',1038,176],['w',1310],['w',1640],['m',1813,225],['m',2124,278],['w',2396,190],['m',2630,186],['w',2736]],
  throne:[['g',728,260]]
 };
 const types={p:'pike',r:'ray',w:'warden',m:'moth',g:'regent'};
 (spawns[place]||[]).forEach(([k,x,y],i)=>recruit(types[k],x,y||f,.52+(i%3)*.28,place==='crown'?1.2:1));
}
function recruit(type,x,y,t,mult=1){
 enemy(type,x,y,t);const e=list[list.length-1],preset={pike:[128,9],ray:[135,11],warden:[112,18],moth:[139,10],regent:[350,176]}[type];
 e.w=preset[0];e.hp=e.max=Math.round(preset[1]*mult);e.x0=x;e.shield=type==='warden'?2:0;e.broken=0;e.recoil=0;e.seen=false;e.perch=type==='warden'&&y<rooms[place].floor-96;
}
