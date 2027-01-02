// A sounding belongs to the water. Only things the diver has actually
// heard or reached belong to the chart. The town clock drives the tide.
Object.assign(fieldNotes,{
 underGrid:['The three mains','Grilles at Roses, Brass and Sleep. The bolts are on the underside. Follow the copper pipe to a wheel. Once the water runs, I can ride it up or call the boat at its foot.'],
 lowSea:['Widows’ Road','Kick up in a white plume. Grab the rope to the right as you break water. Below, ring the glass. A high answer means air. A dull knock means bone.'],
 lowTrade:['The wet drawer','Roque buys sea fennel, blue mussels and night salt at the wet drawer, west of his bench. Under the sea bells I can cook the first two together.'],
 airRoom:['A room in the jaw','The knocking carried through the wall. The big claw struck just beside me. Inside the shell a bed had been made up.'],
 lowChapel:['The tide stair','The stair on the third spire dries when the sea falls. Someone took the trouble to put a door at the other end of it.'],
 lowLetter:['Salt on the page','A letter in an oil jar. Somebody has written an address on both sides of the paper. One of them is Roque’s.'],
 lowReturn:['The Little Mouths','The sluice ring is in. Follow the corks up the west riser to the green gate. From the Rose Yard, the grille leads back to the bells.'],
 lowEye:['A change in the water','At the bottom, under the Houses of Sleep, the water went very still. When it started up again every loose thing on the floor was moving towards home.']
});
const choirProduce=['Sea fennel','Blue mussel','Night salt','Purse'];
const choirValue=[2,4,11];
function newChoir(){
 return {race:false,mains:0,breath:1,ping:null,bag:[0,0,0],seen:{},gone:{},cut:{},lodged:{},
   scales:0,pot:0,fed:0,cracked:false,tuned:false,stair:false,letter:0,rose:false,east:false,supper:false,wind:false,stops:0}
}
function validChoir(k,id,p,enemies,t,w){
 const here=id==='lowChoir';
 if(!here&&p.living!=null)return false;
 if(k===undefined)return !here;
 const whole=(a,m)=>Number.isInteger(a)&&a>=0&&a<=m;
 const dict=(o,fn)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([a,b])=>fn(a,b));
 if(!k||!validSalt(k,t)||!Number.isFinite(k.breath)||k.breath<0||k.breath>1||
    !['cracked','tuned','stair','rose','east','supper','wind'].every(n=>typeof k[n]==='boolean')||
    (k.race!==undefined&&typeof k.race!=='boolean')||(k.mains!==undefined&&!whole(k.mains,7))||!whole(k.scales,7)||!whole(k.pot,3)||!whole(k.fed,1e8)||
    !whole(k.letter,2)||!whole(k.stops,15)||k.wind!==(k.stops===15)||
    !Array.isArray(k.bag)||k.bag.length!==3||k.bag.some(n=>!whole(n,1e6))||
    !dict(k.seen,(a,b)=>whole(+a,383)&&b===true)||
    !dict(k.lodged,(a,b)=>whole(+a,choirBells.length-1)&&b===true)||
    !dict(k.gone,(a,b)=>b===true&&choirBrood.some(q=>q.id===a&&['weaver','choirmaster'].includes(q.kind)))||
    !dict(k.cut,(a,b)=>whole(b,1e8)&&choirGather.some(q=>q.id===a)))return false;
 const s=k.ping;
 if(s!==null&&(!s||![s.x,s.y,s.at].every(Number.isFinite)||s.at<0||s.at>t||s.x<0||s.x>choirWidth||s.y<0||s.y>5760))return false;
 if(!here)return true;
 return validBrood(p,enemies)&&validChoirMotion(p,t)&&w.surface>=1133&&w.surface<=1387&&
   enemies.every(e=>!['weaver','choirmaster'].includes(e.type)||e.dead===!!k.gone[e.key])
}
function visitChoir(){
 const trip=decodeRun(pierVisits[selected]);
 if(!trip){registerNotice('Visit unavailable',true);return}
 resumeSnapshot(trip);resume();const h=streetBook(arc.journey);skipStreet(40);
 // Like the other First Light visits, this is a separate prepared journey.
 h.assay.paid=flags.tideglass=true;flags.divingMain=true;
 recordNote('glassPaid');arrive('lowChoir',332,1010)
}
let lastBasin;
let lastChoirBand=-1,lastChoirReach=-1,choirLabelUntil=0,choirEchoes=[];
function resumeChoir(){
 choirBook().mains??=0;clearNewStone(hero);
 lastBasin=basinAt(hero.x,hero.y-70);lastChoirBand=choirBand(hero.y-70);lastChoirReach=reachAt(hero.x);
 choirLabelUntil=T+3.45;choirEchoes=[];
 const ping=choirBook().ping;if(ping&&T-ping.at<1.4)buildReturns(ping,true)
}
function enterChoir(first){
 streetBook(arc.journey);
 const k=arc.journey.choir??=newChoir();
 if(k.bag[2])recordNote('saltPocket');
 if(k.bag[2]>=2)recordNote('twoSalts');
 k.breath=1;k.ping=null;surface=choirLevel();
 // Arrival initially sampled the room's mean waterline. Resolve this
 // watch's tide before the first input, camera position and sound mix.
 hero.wet=hero.y-35>surface;
 if(hero.wet)hero.ground=false;
 resumeChoir();choirCamera();choirBestiary();resetSight();
 SFX.scene('lowChoir');SFX.wet?.(hero.wet);setMode('play');
 if(first){recordNote('lowSea');recordNote('lowTrade');banner('The Low Choir',2.3)}
}
function choirKill(id,kind,x,y){
 const k=choirBook();
 if(kind==='weaver'||kind==='choirmaster'){
   if(choirSlain(id))return;k.gone[id]=true
 }
 const prize=kind==='choirmaster'?85:kind==='weaver'?19:kind==='bonewright'?7:3;
 loot.push({x,y,vx:0,vy:-75,value:prize,age:0});
 const type=['psalter','pike','ray'].includes(kind)?0:kind==='bonewright'||kind==='shroud'?1:2;
 if(type===2)landSalt(kind==='choirmaster'?5:1);
 else k.bag[type]++;
 float(x,y-65,choirProduce[type],cold);beep('pickup')
}
function choirCell(x,y){return clamp(Math.floor(x/960),0,47)+48*clamp(Math.floor(y/720),0,7)}
function choirAir(p){
 return choirBells.find(b=>abs(b.x-p.x)<144&&abs(b.y-(p.y-70))<112&&(b.id!==5||choirBook().cracked))
}
function soundChoir(){
 const k=choirBook();
 if(k.ping&&T-k.ping.at<1.4)return;
 const ping=k.ping={at:T,x:hero.x,y:hero.y-70};
 ringComb(ping);buildReturns(ping,false);
 SFX.hydro?.(which==='silvio'?'whistle':'ping');impulse(hero.x,hero.wet?29:10);
 soundBeasts(ping.x,ping.y,1)
}
function buildReturns(s,restoring){
 choirEchoes=[];
 function echo(x,y,kind){
   const d=dist(x-s.x,y-s.y);
   if(d>(choirGlass()?1510:960))return;
   const at=s.at+d/1470;
   if(restoring&&at<T)return;
   choirEchoes.push({x,y,kind,at,range:d})
 }
 echo(8760,5140,'metal');
 for(const m of seaMains)echo(m.x,m.y,'metal');
 for(const b of choirBells)echo(b.x,b.y,'air');
 for(const block of choirStone)if(solidChoir(block)){
   const [x,y,r,b,kind]=block;
   echo(clamp(s.x,x,r),clamp(s.y,y,b),kind==='sieve'?'metal':'bone')
 }
 for(const [x,y] of choirDoors)echo(x,y,'metal');
 for(const x of highLamps)echo(x,267,'metal');
 echo(...stillEye,'bone');
 for(const o of choirGather)if(readyCrop(o))echo(o.x,o.y,'stone');
 choirEchoes.sort((a,b)=>a.at-b.at)
}
function tickChoir(dt){
 const p=hero,k=choirBook(),x=p.x,y=p.y-70,band=choirBand(y),r=reachAt(x);
 surface=choirLevel();
 if(hit('toll'))soundChoir();
 if(k.ping&&T-k.ping.at>1.42)k.ping=null;
 k.seen[choirCell(x,y)]=true;
 if(lastBasin!==basinAt(x,y)||r!==lastChoirReach){
   lastBasin=basinAt(x,y);
   lastChoirBand=band;lastChoirReach=r;choirLabelUntil=T+2.45
 }
 while(choirEchoes[0]?.at<=T){
   const e=choirEchoes.shift();
   k.seen[choirCell(e.x,e.y)]=true;
   SFX.hydro?.(e.kind,clamp((e.x-x)/650,-1,1),1-e.range/2080);
   ring(e.x,e.y,e.kind==='air'?134:73,e.kind==='air'?gold:cold,.64)
 }
 const air=choirAir(p);
 tickSalt(k,p,air,dt);schooling(k,x,y);
 if(air){
   if(!k.lodged[air.id]){k.lodged[air.id]=true;beep('heal');p.hp=Math.min(p.max,p.hp+1)}
   arc.spawn={id:'lowChoir',x:air.x,y:air.y+70,face:p.face};
   p.inv=Math.max(.24,p.inv)
 }
 if(air||band<3)k.breath=Math.min(1,k.breath+dt*(air?1.3:.45));
 else{
   k.breath=Math.max(0,k.breath-dt*saltCost(k)*(band===4?1.3:1)/(worn('reservoir')?32:17));
   if(Math.floor(T*(k.breath<.36?10:3))!==Math.floor((T-dt)*(k.breath<.36?10:3)))
     fx(x+37*p.face,y-32,0,-100,1,'bubble',cream,2+5*(1-k.breath));
   if(!k.breath&&p.inv<=0)damagePlayer(x,1)
 }
 if(band===2&&Math.floor(T/4)!==Math.floor((T-dt)/4)){
   let b=choirBells.find(o=>abs(o.x-x)<1650&&o.y>3300);
   if(b)SFX.hydro?.('knock',clamp((b.x-x)/1000,-1,1),.6)
 }
}
const choirDoors=[[97,940],[4620,2540],[9510,544],[45040,2640]];
function choirTravel(near){
 if(!inStory())return;
 const k=arc.journey.choir;
 if(onDock())near(3725,1840,'The Low Choir','gate',()=>arrive('lowChoir',302,1920),hero.wet,147,195);
 if(place==='patio'&&k?.rose)near(1008,519,'The Little Mouths','gate',()=>arrive('lowChoir',4730,2600),hero.ground,76,93);
 if(place==='shore'&&k?.east)near(594,519,'East Lantern','gate',()=>arrive('lowChoir',44850,2700,-1),hero.ground,89,87);
 if(place==='assay'&&k)near(480,486,'Wet drawer','proofLine',wetDrawer,hero.ground,74,82);
 if(place==='supper'&&k&&k.bag[0]&&k.bag[1]&&!arc.journey.home.guest.work)near(861,519,'Set the pot on','grate',()=>seaPot(true),hero.ground,65,80)
}
const readyCrop=o=>!choirBook().cut[o.id]||o.type!==3&&choirBook().cut[o.id]<arc.journey.home.day;
function harvestSea(o){
 if(!readyCrop(o))return;
 const k=choirBook();k.cut[o.id]=arc.journey.home.day;
 note(o.type===3?'Salvage   +'+o.n+' G':choirProduce[o.type]+'   +'+o.n,1.75);
 if(o.type===3)coins+=o.n;else if(o.type===2)landSalt(o.n);else k.bag[o.type]+=o.n;
 burst(o.x,o.y,15,gold,114);beep(o.type===3?'coin':'pickup')
}
function seaPot(home=false){
 const k=choirBook();
 if(!k.bag[0]||!k.bag[1])return note('Need fennel + mussel');
 k.bag[0]--;k.bag[1]--;heal();
 if(home){
   const again=k.supper;k.supper=true;
   say([[localHero(),again?'Two bowls. Turn the chipped one round.':'We used to save the liquor for bread. I put the bread in first.'],
     ['At the stove',again?'The two blue shells are still on the sill.':'A fine rattle. The steam lifts the lid and sets it back. Two blue shells go on the sill.']])
 }else note('Fennel broth  +HP')
}
function wetDrawer(){
 const k=choirBook();
 const price=k.bag.reduce((n,v,i)=>n+v*choirValue[i],0);
 const choices=[];
 if(k.letter===1)choices.push(['Pass the jar across',()=>{
    k.letter=2;coins+=24;recordNote('lowLetter');beep('coin');
    say([['Roque','I wrote this. See the wide space where a word ought to go? I used to lay my little finger there.'],
      [localHero(),'Did you ever get an answer?'],['Roque','Oh, every Thursday. She’d put the same sheet back in the oil jar. Other side up.']])
 }]);
 if(!flags.reservoir)choices.push(['Fit an air coil   /   2 salt',()=>{
   if(!takeNightSalt(2))return note('Need two night salts');
   flags.reservoir=true;prize('Roque’s air coil')
 }]);
 if(price)choices.push(['Sell the catch   +'+price+' G',()=>{
   coins+=price;k.bag.fill(0);beep('coin');note('Roque paid   '+price+' G')
 }]);
 const load=looseSalt(),job=flags.reservoir?'':' Two salts for an air coil.';
 if(load){
   const pay=load*choirValue[2];
   choices.push(['Sell only the loose salt   +'+pay+' G',()=>{
     if(looseSalt()!==load||!takeNightSalt(load))return;
     coins+=pay;beep('coin');note('Roque paid   '+pay+' G   /   '+saltCapacity()+' sealed',2.4)
   }])
 }
 saltSleeve.counter(k,choices);
 const reminder=load?' You’ve got '+load+' loose.':saltSleeve.filled()?' I can feel the third in the felt.':'';
 askLiria('Roque','Fennel, two a head. Four a mussel. Eleven for salt.'+job+reminder,choices)
}
function shelter(b){
 const k=choirBook(),lines=[
   'The second bowl is upside down. A sprig of fennel lifts the rim.',
   'Someone has darned the sheet with fishing line. The pillow is still warm.',
   'Four teaspoons hang by their handles. One has worn a groove right through the wood.',
   'A pair of boots under the bed, toes to the wall. The soles are cut for climbing.',
   'Six little crosses in the table. The seventh is a cut from a bread knife.',
   'A narrow bed. Under it, an oil jar with a folded letter inside.'
 ];
 const opts=[];
 const nuno=b.id%2===0?feedLine(b,opts):null;
 if(b.id===5&&!k.letter)opts.push(['Take the jar',()=>{k.letter=1;recordNote('lowLetter');prize('Letter in oil')}]);
 if(b.id%2===0)opts.push(['Cook fennel and mussels',()=>seaPot()]);
 else opts.push(['Sleep to the ebb',()=>{skipStreet(65);surface=choirLevel();heal()}]);
 if(k.stair&&b.id!==3&&k.lodged[3])opts.push(['Follow the chapel rope',()=>arrive('lowChoir',9240,3140,-1)]);
 if(!b.id&&k.mains)opts.push(['Call the pipe boat',()=>bookBoat()]);
 if(!b.id||b.id%2===0&&nightSaltCount())opts.push(['Ask about night salt',()=>saltKitchen(k,b)]);
 if(!b.id)bellMenu(1,'The first kitchen','Nuno',nuno,opts);
 else bellMenu(-1-b.id%2,reaches[reachAt(b.x)],b.id%2?'A bed under brass':'A kitchen under brass',lines[b.id]||bellStories[b.id-6],opts)
}
function choirObjects(near){
 const k=choirBook(),p=hero;
 const contact=(x,y,name,fn,r=131,v=130)=>near(x,y,name,'coil',fn,abs(p.x-x)<840&&abs(p.y-70-y)<610,r,v);
 tailraceContact(contact);pumpObjects(contact);underObjects(contact);
 const boat=potman();contact(boat.x,boat.y,'Knock on the glass',kettleTalk,143,142);
 contact(97,940,'East pier',()=>crossQuay(-1));
 contact(116,1830,'Arsenal outfall',()=>arrive('arsenal',3677,1910,-1),147,253);
 contact(4620,2540,k.rose?'Up to the Rose Yard':'Pull the iron ring',()=>{
   if(k.rose)return arrive('patio',1008,584);
   k.rose=true;beep('haul');recordNote('lowReturn');ring(4620,2540,210,gold);
   for(let i=0;i<40;i++)fx(4620+rnd(-53,53),2560,rnd(-20,20),-410,1.6,'foam',cream,5)
 });
 contact(9530,542,k.stair?'Down the chapel stair':'The tide stair',()=>{
   if(!dryChapel())return say([['Under the lintel','Water to the fifth step. Someone has put a little wooden boat on the sixth.']]);
   const first=!k.stair;
   arrive('lowChoir',9240,3140);
   if(first){recordNote('lowChapel');k.stair=true;coins+=28;prize('The verger’s tin   +28 G')}
 },151,99);
 if(k.stair)contact(8990,3040,'Up to the chapel',()=>arrive('lowChoir',9530,611),104,130);
 contact(45040,2640,'The Outer Sea',()=>{k.east=true;arrive('shore',594,584)});
 contact(...stillEye,k.tuned?'Listen':'Lay a hand on the stone',()=>{
   if(!k.tuned){
     k.tuned=true;recordNote('lowEye');k.breath=1;SFX.hydro?.('knock');shake=5;
     say([['Under the palm','The stone draws in. A mile of sand lifts off the floor.'],[localHero(),which==='celia'?'I felt it where the nail is missing.':'I counted thirty-nine and forgot to take my hand away.']])
   }else{soundChoir();k.breath=1}
 },194,148);
 for(const [i,x] of highLamps.entries())contact(x,267,k.stops&(1<<i)?'Read the keeper’s mark':'Hoist the lamp',()=>hoistGlass(i),99,85);
 if(k.wind)contact(45990,680,'Lightship ladder',()=>{k.east=true;enterPainted('lightship',1180,610,-1)},85,97);
 // The fissure under the Sleep main. Silt fills it until the main changes the water.
 contact(33000,5640,mainOpen(2)?'The fissure':'A crack in the floor',()=>mainOpen(2)?arrive('hadalNave',230,160,1):
   say([['A crack in the floor','Silt fills it to the lip. The cold comes up through it all the same.']]),150,120);
 for(const b of choirBells)if(b.id!==5||k.cracked)contact(b.x,b.y,b.id%2?'The made bed':'A place at table',()=>shelter(b),143,112);
 for(const o of choirGather)if(readyCrop(o))contact(o.x,o.y,o.type===3?'Loose purse':o.type===2&&looseSalt(nightSaltCount()+o.n)?'Night salt / rescue saves '+saltLimitWord():choirProduce[o.type],()=>harvestSea(o),101,91)
}
const bellStories=[
 'They saved the mussel shells. There are enough to tile the floor.',
 'The sheet is tucked in on one side only. There is a line of little toes in the salt.',
 'The stove has gone out. There is a single brass button in the ashes.',
 'The bed shakes in time with the pipes. There are plugs of wax on the sill.',
 'A pot of beans stands in a second pot of cold water. Someone wanted to go out.',
 'A net full of letters for the east light. Every one of them is open.',
 'Knives for six. Six little holes bored in the door at the height of a man’s eye.',
 'There is a salt line on the wall. The bed has been raised on bricks to clear it.',
 'The table is laid for the morning watch. The eggs are stone.',
 'Here the blanket is pinned to the wall. The floor is worn in a little oval.',
 'There is a pie on the windowsill. The steam goes down.',
 'Someone has tied the two ends of the bed to each other.',
 'Two blue cups. One is a picture on the wall behind the other.',
 'A dry coat. The keeper has left the lamp burning in the pocket.'
];
// Each lamp can be reached from below by climbing the paired lines.
// The sequence can be finished from either coast and across visits.
const highLamps=[1,4,7,10].map(i=>i*3840+3010);
fieldNotes.lampRun=['The boat with no crew','Four signal lamps on the highest spars. Keep the cups upright. All four lit will call a surface current and a ladder down from the lightship.'];
function hoistGlass(i){
 const k=choirBook();
 if(k.stops&(1<<i)){
   say([['A line scratched on the wick box',[
     'We put her out on a Monday. By Tuesday she had a foot of water in her.',
     'Wednesday. Two of us baling. She gained another foot.',
     'Thursday. Arias went over the side to get a look at her bottom.',
     'Friday. Arias walking about below us with a light. Says the keel’s in fine order.'
   ][i]]]);return
 }
 k.stops|=1<<i;k.wind=k.stops===15;
 recordNote('lampRun');beep('haul');SFX.hydro?.('metal');coins+=9;
 ring(highLamps[i],260,140,gold);
 if(k.wind){beep('watchBell');banner('East wind   /   Lightship ladder')}
 else note('Oil money  +9 G')
}
