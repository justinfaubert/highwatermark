// Where Celia lives: one rented room over an oven on the water side of Calle
// Lucero, and the front of the house it is in. Both are Astra's paintings,
// made for One Bed, Sea View, and both come in two lights. The night is the
// town's ordinary hour. The morning is there after she has slept.
//
// Birdy's first words on the roofs have always been that Celia was promised
// sleep until the bell, and that the laundry goes up. So that is the way to
// work: out of bed, and up with the washing.
const bertaBook=()=>arc.journey&&(arc.journey.berta??={paw:0,dawn:false});
const bertaDawn=()=>!!arc.journey?.berta?.dawn;
const bertaK=1280/1671;
let bowlArrival=null;
function wakeAtBertas(full=false){
 const b=bertaBook();b.paw=0;b.dawn=false;washingRun.start(b);
 setMode('play');enterPainted('berta',972,822,1);toastTime=0;
 // A cut back from the bowl runs once. A return through the street door,
 // a load or an early Skip leaves Peanut in his ordinary place.
 bowlArrival=full?{book:b,start:T}:null;
 if(full)quayWear.byBowl(hero);
 recordNote('berta')
}
paintedRoom('berta',{name:'Berta’s Rooms',k:bertaK,height:941,
 plates:[[()=>bertaDawn()?'bertaDawn':'bertaRoom',0,0,1671,941]],floor:822,
 start:{x:300,y:822},
 wall:'The bed, and then the neighbours.',
 doors:[
   {x:147,y:822,n:'Down to the water',tag:'door',r:70,go:()=>washingRun.exit()},
   {x:299,y:822,n:()=>arc.journey.berta?.window?.home===false?'Open lamp':'Shut lamp',tag:'wick',r:43,go:()=>seaView.lamp(),when:()=>!bertaDawn()},
   {x:619,y:822,n:'Birdy',tag:'tesa',r:92,when:()=>cleanEnd.visiting(),go:()=>cleanEnd.begin()},
   {x:424,y:822,n:'Writing desk',tag:'blueJar',r:60,go:()=>seaView.begin('desk'),when:()=>which==='celia'},
   {x:689,y:822,n:'Let your hair down',tag:'rosa',r:53,when:()=>which==='celia'&&!bertaDawn()&&!cleanEnd.visiting(),go:()=>unpin.begin()},
   {x:830,y:822,n:'The balcony',tag:'balcony',r:86,go:()=>seaView.begin(bertaDawn()?'shore':which==='celia'?'sill':'bay')},
   {x:1106,y:822,n:()=>peanutAtBertas()?'Peanut':'The dish',tag:'cat',r:77,go:()=>dishTalk()},
   {x:1234,y:822,n:()=>arc.journey.berta?.window?.rag?'Lift the cloth':'Line the pan',tag:'chair',r:48,go:()=>seaView.pan(),when:()=>!bertaDawn()},
   {x:1364,y:822,n:'The red silk',tag:'rosa',r:52,go:()=>seaView.begin('hem'),when:()=>which==='celia'&&!bertaDawn()},
   {x:1345,y:822,n:'The pale patch',tag:'vow',r:58,go:()=>say(patchLines()),when:()=>which!=='celia'||bertaDawn()},
   {x:1535,y:822,n:()=>bertaDawn()?'Your bed':'Lie down',tag:'rest',r:76,go:()=>sleepAtBertas()}
 ],
 paint:()=>bertaFittings(),
 step(p,dt){
   const b=bertaBook();
   if(b.rap)answerAtBertas(b);
   if(b.paw===1){b.dry=(b.dry||0)+dt;if(b.dry>2.4)b.paw=2}
   washingRun.home(dt);seaView.tick(dt);cleanEnd.roomStep(p,dt)
 }
});
// The cat is hers until she goes out to work. After that he keeps his own
// hours on the Quay, and comes here to sleep when he is not wanted there.
const peanutAtBertas=()=>{const b=arc.journey?.berta;return !!b&&!b.out&&which==='celia'};
// Only an intentional look fills the frame. A return visit after the
// crossing can look in the opposite direction, without replaying supper.
let dishAt=0;
function finishDish(){dishAt=0}
function dishView(){
 if(mode!=='talk'||afterDialog!==finishDish)return false;
 const cat=peanutAtBertas(),img=cat?openingLight.get('bowlLiria'):flags.plumb&&openingLight.get('bowlVesper');
 if(!img)return false;
 const t=clock-dishAt,u=smooth01(t/2.1);
 const {x,y,s}=taleLook(img,cat?711:673,cat?519:446,lerp(1.13,1.01,u));
 g.save();g.drawImage(img,x,y,img.width*s,img.height*s);
 const cx=x+(cat?732:380)*s,cy=y+(cat?748:768)*s;
 g.beginPath();g.ellipse(cx,cy,300*s,57*s,0,0,rad);g.clip();
 bowlRings(cx,cy,291*s,56*s,t,3,s,.8-.37*u);
 g.restore();return true
}
function dishTalk(){
 const b=bertaBook();dishAt=clock;
 if(!peanutAtBertas()){
   say([[localHero(),flags.plumb?'Good evening.':which==='celia'?'Berta says it’s for the leak. The leak’s over there.':'A washbowl with a chip in it, and not a drop of dust on the water.']],finishDish);return
 }
 hero.vx=0;hero.face=hero.x<1106*bertaK?1:-1;
 if(!b.paw){
   beep('cup');b.paw=1;b.dry=0;
   say(which==='celia'?[['Celia','Give it here. You’re wet to the elbow.'],['Celia','You smell of sardines.'],['Celia','We haven’t got any sardines.']]:
     [['Silvio','Yours, is he?'],['Silvio','He smells of sardines.']],finishDish)
 }else say([[localHero(),which==='celia'?'Don’t wait up.':'He isn’t going to tell me.']],finishDish)
}
function patchLines(){
 return which==='celia'?
   [['Celia','Berta took the picture down the day I moved in. She said it was damp.'],['Celia','It’s the driest wall in the house.']]:
   [['Silvio','A nail, and a paler square where something hung. Somebody’s left the nail.']]
}
function sleepAtBertas(){
 const b=bertaBook();
 const n=b.window;
 const words=b.dawn?'First ferry’s in.':n?.rag?'The rain has soaked through the cloth. No sound.':'Lavender in the pillowcase. The pan rings under the leak.';
 askLiria('Your bed',words,[
   b.dawn?['Sleep till dark',()=>{b.dawn=false;bodyMemory.rest();heal();fade=.9}]:['Sleep till the first ferry',()=>{
     if(n){n.rested=n.rag;n.noise=0}
     if(b.call)b.call.time=7;
     b.dawn=true;bodyMemory.rest();heal();fade=.9;beep('watchBell')
   }],
   ['The pale patch',()=>say(patchLines())]
 ])
}
function ovenEnds(){
 const n=arc.journey?.berta?.window;
 if(n?.rested&&!n.ends){
   n.ends=true;beep('breadBoard');
   say([['The baker','I slept right through till four.'],['The baker','Here. Both ends. I’ve wrapped them for you.']],()=>{
     note('Bread in your pockets');beep('tearRind')
   });return
 }
 say([['The baker','Flour’s on the floor and Berta’s up the hill.'],[localHero(),which==='celia'?'Save me the ends.':'Is that bread for anyone?'],['The baker','That one’s for next door. That one’s for the step.']])
}
function scallop(x,y,w=54){
 const img=art.scallopBowl;if(!img)return;const s=w/704;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.fillStyle='rgba(8,4,24,.45)';g.beginPath();g.ellipse(x,y,w*.5,4,0,0,rad);g.fill();
 g.drawImage(img,Math.round(x-w/2),Math.round(y-310*s),w,Math.round(310*s))
}
function bertaFittings(){
 const l=leftEdge(),b=arc.journey?.berta,x=1106*bertaK-l,y=822*bertaK-2,cat=peanutAtBertas();
 seaView.fittings(b);washingRun.room(b);cleanEnd.room(l,y)
 // Keep the ears clear of the planter, leave the leak pan behind the bowl.
 const dish=x+43;
 scallop(dish,y+4,48);
 const echo=T-(b?.wave??-20);
 if(echo>=0&&echo<.58)bowlRings(dish,y-13,18,3,echo*2.8,2,1,1-echo/.58);
 if(cat){
   // Her hand is low over the tip of his tail. He takes one measured
   // stride away from her, sits at his dish and licks the damp paw.
   const t=bowlArrival?.book===b?T-bowlArrival.start:99;
   const cross=t<1.14,walk=settle01((t-.08)/1.06);
   const px=x-1-42*(1-walk);
   let cel=T%4.1<.12?9:8;
   if(cross)cel=Math.min(7,Math.floor(walk*8));
   else if(echo>=0&&echo<.52)cel=10;
   else if(b.paw===2)cel=14;
   else if(b.paw===1)cel=T%1.2<.2?9:10;
   else if(t>1.46&&t<2.42)cel=t<1.58||t>2.25?9:12;
   paintPeanut(px,y+4,cel,1,.216);
   if(!b.paw)for(let i=0;i<3;i++){
     const u=(T*.8+i*.33)%1;
     const drip=x-1-42*(1-settle01((t-.08-u*.55)/1.06));
     g.fillStyle='rgba(220,238,255,.8)';g.fillRect(Math.round(drip+13+i*3),Math.round(y-22+u*20),2,3)
   }
 }
}
// ---- the water side -------------------------------------------------------
paintedWaters.lucero={top:'rgba(36,52,150,.12)',deep:'rgba(6,10,52,.62)',hi:'#cfe0ffb0',lo:'#6f7fe07a',edge:'rgba(8,10,46,.45)',depth:150};
const hoist={on:false,t:0};
paintedRoom('waterside',{name:'The Water Side',label:'Calle Lucero',k:1,height:1040,
 plates:[[()=>bertaDawn()?'luceroDawn':'luceroWater',0,0,1672,941]],backdrop:'#070a3a',
 floor:1030,s:838,water:'lucero',chart:[-9,8,2,1],
 start:{x:140,y:787},
 ground:[[0,1190,787],stair(1056,787,1190,697),[1186,1672,697],[470,526,718],
   [212,574,556],[252,458,470],[254,456,334],[166,542,264],[0,190,392],
   [666,1002,532],stair(1064,210,1330,266),[1142,1240,470],[1486,1672,382],[1504,1672,214]],
 risers:[],
 wall:'The quay ends at somebody’s fig tree.',
 doors:[
   {x:140,y:787,n:()=>which==='celia'?'Home':'Berta’s Rooms',tag:'door',r:60,go:()=>enterPainted('berta',230,822,1)},
   {x:330,y:787,n:'The oven',tag:'bread',r:70,go:()=>ovenEnds()},
   {x:600,y:787,n:'Up with the washing',tag:'pulley',r:64,when:()=>!hoist.on,go:()=>startHoist()},
   {x:834,y:532,n:'In by the balcony',tag:'door',r:80,go:()=>enterPainted('berta',830,822,1)},
   {x:355,y:470,n:'The man with the shirt',tag:'flats',r:60,go:()=>arc.journey.berta?.window?.leftAt>0?
      say([['Behind the shutter','Put that light out. I’ve only just got him off.']]):
      say([[localHero(),which==='celia'?'He’s pressed that same shirt every night since I took the room.':'He presses it, hangs it up, and takes it down again.'],[localHero(),'It would fit a boy of six.']])},
   {x:1190,y:470,n:'The canary',tag:'flats',r:50,go:()=>arc.journey.berta?.window?.rightAt>0?
      say([['Through the shutter','He does it too, now. Listen.']],seaView.canary):
      say([['Through the shutter','Mind the sill. She leaves that door open for him.'],[localHero(),'For the bird?'],['Through the shutter','For the bird. Who else would it be for?']])},
   {x:1368,y:697,n:'Up to Calle Lucero',tag:'stair',r:84,go:()=>arrive('lucero',1010,658,-1)},
   {x:836,y:900,n:'Swim out to the harbour',tag:'low',r:260,vr:90,wet:true,when:()=>hero.wet&&hero.y>890,go:()=>arrive('harbourCrossing',1280,612,1)}
 ],
 east:{go:()=>arrive('azul',560,632,1),label:'Plaza de la Luna'},
 entry:{east:[1610,697]},
 // The washing on the line has been in the sea. It drips from dusk to dawn.
 paint:()=>watersideFittings(),front:()=>watersideFront(),
 step(p,dt){
   if(hoist.on&&hoist.rider!==p)hoistOff();
   washingRun.street(dt);seaView.street(dt);if(hoist.on)rideHoist(p,dt)
 }
});
lifeFor('waterside',{gulls:[[1560,214,-1],[1250,250,1]]});
function watersideFittings(){
 const l=leftEdge(),t=scrollYpx,im=art.bertaEmpty;
 // She cannot be at her own window and out here. Silvio can see her in it.
 if(im&&which==='celia'&&!bertaDawn())g.drawImage(im,740-l,380-t);
 if(!unseen&&doorway.opening()){
   g.save();g.translate(-l,-t);doorway.quayDoor(doorway.opening(),bertaDawn());g.restore()
 }
 seaView.outside();washingRun.byBasket();
 // Everybody on this street puts a bowl of water out at night.
 if(!bertaDawn())for(const [x,y,w] of [[196,787,34],[1322,697,32],[1012,787,32]])scallop(x-l,y-t,w);
 const bx=600-l,by=hoist.on?hoist.y+14-t:787-t;
 // The laundry rope, from the quay to the tiles.
 for(const [dx,c0,w] of [[0,'#2a1420',5],[0,'#a5713c',3],[1,'#e2b06a',1]])line(bx+dx,-10,bx+dx,by-92,c0,w);
 if(!hoist.on)washBasket(bx,by)
}
function washBasket(x,y){
 const img=art.hoursWorks;if(!img)return;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(img,1100,10,370,466,Math.round(x-47),Math.round(y-119),94,119)
}
function watersideFront(){
 if(hoist.on)washBasket(600,hoist.y+14);
 if(!bertaDawn())for(const [x,y] of [[792,735],[818,735],[846,732],[884,703],[912,704],[936,702]]){
   const u=(T*.7+x*.013)%1;g.fillStyle='rgba(206,226,255,.66)';g.fillRect(x,Math.round(y+u*u*(838-y)),2,6)
 }
}
// The basket is a floor while it moves, so she stands in it.
const hoistFloor=[556,644,787];
function startHoist(){
 const list=rooms.waterside.platforms;if(!list.includes(hoistFloor))list.push(hoistFloor);
 hoist.rider=hero;hoist.face=Math.sign(600-hero.x)||hero.face;
 hoist.on=true;hoist.t=0;hoist.y=hoistFloor[2]=773;hoist.v=0;hero.vx=0;hero.x=600;beep('haul')
}
function hoistOff(){
 const list=rooms.waterside.platforms,i=list.indexOf(hoistFloor);if(i>=0)list.splice(i,1);
 hoist.on=false;hoist.rider=null
}
function rideHoist(p,dt){
 // A second tap before the basket clears its own prompt must not put
 // the player back on the pavement or ask for directions.
 press.delete('use');
 hoist.t+=dt;hoist.v=Math.min(520,hoist.v+dt*(hoist.t<.25?90:620));hoist.y-=hoist.v*dt;
 hoistFloor[2]=hoist.y;
 p.x=600;p.y=hoist.y-.5;p.vx=0;p.vy=0;p.ground=true;p.wet=false;p.grip=null;p.drop=0;
 if(hoist.y<206){hoistOff();upOnTheTiles()}
}
function upOnTheTiles(){
 const first=!arc.journey.met;if(arc.journey.berta)arc.journey.berta.out=true;
 arrive('roofs',96,1100,1);hero.ground=true;beep('land');
 if(first&&which==='celia')arc.journey.washed=true
}
// The other end of the rope, on the tiles, where the washing is hung.
townMark('roofs',()=>{
 for(const [dx,c0,w] of [[0,'#2a1420',5],[0,'#a5713c',3],[1,'#e2b06a',1]])line(64+dx,700,64+dx,1012,c0,w);
 washBasket(64,1100)
});
// The ladder over the balustrade, down to the water side.
townMark('lucero',()=>{kitPiece('breakKit',castCut.breakKit[2],1030,540,.3);scallop(520,658,30);scallop(1560,658,32)});
passageBook.addNode('berta',[-10,8]);rooms.berta.cell=rooms.berta.wide;
passageBook.addNode('waterside',[-9,8,2]);
passageBook.addEdges((edges,heard)=>{
 if(heard('berta')||heard('waterside'))edges.push(['berta','waterside'],['waterside','lucero'],['waterside','azul'],['waterside','roofs'],['waterside','harbourCrossing'])
});
passageBook.addTurns('berta',{waterside:'Go down by the street door, or over the balcony.'});
passageBook.addTurns('waterside',{berta:'The blue door by the oven, or the balcony.',lucero:'Take the alley steps behind the arches.',roofs:'Go up with the washing.',harbourCrossing:'Dive off the quay and swim out.',azul:'Walk east along the arches.'});
