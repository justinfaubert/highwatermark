// The Long Roofs and the Covered Stairs. See notes/world.md.
//
// Both regions are drawn at the town scale (townK, see 98-painted.js).

// The Long Roofs ride the ridge east from the Tile Sea, under the roof
// car's cable, through five paintings: the forest edge, the plaza, the
// swifts' dovecote, the cranes over the Arsenal and the storm end, where
// the Orpheum dome and Belfry Walk stand ahead.
//
// Everything a runner could stand on in the paintings can be stood on: ridges,
// eaves, chimney caps, sills, balcony rails, garden walls. Hands take any edge
// the feet miss, so the way across is a matter of line, high or low. Nothing is
// pasted onto the paintings. The ways down are painted too: the drainpipe above
// the plaza into the Covered Stairs, the lit balcony window of the Relay Room,
// and at the far end a dive off the last roof into the Outer Sea.
// The wind comes off the storm. A gust is the enemy here, and the dust shows it
// coming. A missed jump costs a bruise and the last tile you stood on.
const roofAt=i=>i*1774;
const roofShift=(i,list)=>list.map(q=>q.stair?stair(q.stair[0]+roofAt(i),q.stair[1],q.stair[2]+roofAt(i),q.stair[3],q.stair[4]):[q[0]+roofAt(i),q[1]+roofAt(i),q[2]]);
paintedChain(['longRoofs','longRoofs2','longRoofs3','longRoofs4','longRoofs5'],{
 names:['The Long Roofs','Above the Plaza','The Swifts’ Hill','The Crane Roofs','The Storm End'],label:'Long Roofs',
 plates:[['roofsWest',0],['roofsPlaza',1774],['roofsSwifts',3548],['roofsCranes',5322],['roofsStorm',7096]],
 chart:[-10,.5,1.8],
 common:{k:townK,noFloor:true,floor:885,fallY:874,step:(p,dt)=>roofWind(p,dt),paint(){roofSwifts.hill();roofFlag();roofWindPaint()}},
 rooms:[{start:{x:60,y:300}},{start:{x:40,y:437}},{start:{x:40,y:485}},{start:{x:40,y:640}},{start:{x:40,y:300}}],
 ground:[
   // The forest edge: ridge and eave of the big roof, the chimney stacks, the
   // washing roof, the dormer, the loggia and the low tiles by the lamp.
   ...roofShift(0,[stair(0,300,540,415),[0,545,442],[84,192,262],[205,455,768],
     [530,770,580],[505,620,394],[606,698,358],stair(665,442,800,372),stair(810,374,890,432),[680,768,810],
     [868,1252,462],stair(1252,462,1330,540),[865,1328,555],[855,1322,785],
     [1322,1500,540],[1325,1540,610],[1520,1774,745],[1520,1774,830],[1698,1742,718]]),
   // Above the plaza: the tiled house, the shell pediment, the flower terrace,
   // the garden wall and the last chimney.
   ...roofShift(1,[[0,372,437],stair(372,437,600,540),[0,602,548],[84,166,388],
     [515,692,757],stair(690,757,780,714),stair(780,714,872,757),[850,1095,692],[850,1095,784],
     [1090,1300,745],stair(1195,618,1290,582),[1286,1612,580],[1244,1318,490],[1055,1245,508],
     stair(1455,570,1600,524),[1594,1688,488],[1684,1774,522],[1250,1612,830],stair(1410,866,1680,757),[1676,1774,752]]),
   // The swifts' hill: the harbour tower, the long tiles, the red door's roof,
   // the dovecote, and the terraces that climb the hill behind.
   ...roofShift(2,[[0,156,485],[24,82,385],[0,156,745],[150,612,670],stair(610,672,694,800),[150,694,812],
     stair(588,540,700,488),[698,840,488],[836,932,514],stair(930,524,1066,570),
     stair(755,442,880,404),[884,966,268],stair(955,426,1060,362),[1055,1328,362],
     stair(1040,276,1160,216),[1158,1376,216],[1360,1548,310],
     [1325,1642,612],[1690,1774,536],[694,1082,782],[1080,1186,760],[1078,1586,805],[1566,1662,722],[1656,1774,808]]),
   // The crane roofs: the bell gable, the sunflower wall, the long ridge, the
   // water tower and the corner house. The lowest tiles run under it all.
   ...roofShift(3,[[4,62,468],stair(0,560,130,540),[0,182,640],stair(130,502,330,418),[326,722,398],[130,692,510],[334,468,300],
     [696,834,608],[822,1000,482],stair(1000,482,1110,545),[1098,1322,466],[1238,1522,352],[1176,1298,246],
     [830,1552,607],[700,1774,697],[1548,1632,522],stair(1508,352,1640,292),[1636,1774,282],[1510,1774,357],[1636,1774,570],
     [0,982,857],stair(1566,868,1774,770)]),
   // The storm end: tiles in the rain, balconies one over the other, and the
   // last long roof before the sea.
   ...roofShift(4,[stair(0,292,270,374),[0,302,665],stair(238,452,552,545),[344,422,378],[344,490,786],
     [505,742,690],[505,800,820],stair(578,482,826,372),[822,1774,394],[765,1008,500],[752,1218,556],[764,794,460],
     [1212,1774,508],[1200,1580,614],[1154,1222,366],[1532,1622,412],[1624,1774,656],[800,1218,812],[1298,1424,826]])
 ],
 west:{to:'roofs',x:2830,y:490},
 east:{go:()=>arrive('shore',58,150,1),label:'Dive into the Outer Sea'},
 entry:{west:[60,300],east:[1704,394]},
 doors:[
   {x:1774+1112,y:745,n:'Down the drainpipe',tag:'drain',go:()=>enterPainted('coveredStairs',376,806,1)},
   {x:7096+1000,y:812,n:'Relay Room',tag:'relayDoor',go:()=>arrive('relay',1180,584,-1)}
 ]
});
// Fort Serein's old pennant ended up here, tied to a chimney at the storm end.
function roofFlag(){
 if(place!=='longRoofs5')return;
 const k=townK,x=Math.round(64*k)-leftEdge(),y=Math.round(176*k)-scrollYpx;
 if(x<-90||x>frameWidth()+20||y<-20||y>H+90)return;
 g.fillStyle='#241018';g.fillRect(x-2,y-92,5,92);g.fillStyle='#c98551';g.fillRect(x-1,y-92,2,92);
 g.fillStyle='#ffd58a';g.fillRect(x-2,y-96,5,5);
 // It streams west, off the storm, and drops when the gusts do.
 const pull=.62+.38*Math.sin(T*.7)+(gust.blow>0?.5:0);
 for(let j=0;j<46;j++){
   const u=j/46,v=Math.round(Math.sin(T*6-j*.23)*4*u+(1-Math.min(1,pull))*u*26);
   g.fillStyle=j%9<1?'#7c1626':'#a82336';g.fillRect(x-3-j,y-88+v,1,Math.max(2,Math.round(26-22*u)));
   g.fillStyle='#e36a55';g.fillRect(x-3-j,y-88+v,1,2)
 }
}
// The roofs belong to the gulls. They sit where a gull would, on ridges and
// chimney caps, and go up when someone comes running.
[['longRoofs',[[330,416,1],[1180,462,-1],[655,358,1],[1430,540,-1]]],
 ['longRoofs2',[[240,437,1],[1285,490,-1],[1500,580,1],[1650,488,-1]]],
 ['longRoofs3',[[95,485,1],[470,670,-1],[1270,362,1],[1450,310,-1],[760,488,1]]],
 ['longRoofs4',[[560,398,1],[930,482,-1],[1260,352,1],[1180,697,-1],[1700,282,1]]],
 ['longRoofs5',[[380,378,1],[1100,394,-1],[1560,412,1],[900,556,1]]]].forEach(([id,gulls])=>lifeFor(id,{gulls}));
// Gusts come off the storm, from the east. Each one is announced: dust
// and petals run west for most of a second before it arrives. Crouching
// or standing behind something tall holds you; a jump is carried.
const gust={next:6,warn:0,blow:0};
function roofWind(p,dt){
 gust.next-=dt;
 if(gust.next<=0&&!gust.warn&&!gust.blow){gust.warn=.9;beep('dash')}
 if(gust.warn>0){gust.warn-=dt;if(gust.warn<=0){gust.warn=0;gust.blow=1.4}}
 if(gust.blow>0){
   gust.blow-=dt;
   const i=['longRoofs','longRoofs2','longRoofs3','longRoofs4','longRoofs5'].indexOf(place),x=p.x/townK+i*1774;
   const shelter=[[84,192],[606,698],[1858,1940],[3018,3092],[3368,3462],[5114,5210],[6870,6954],[7440,7518],[8628,8718]].some(([l,r])=>x>l-90&&x<r);
   const push=p.wet||shelter?0:p.ground?(p.sneak?0:70):170;
   p.x=Math.max(34,p.x-push*dt);
   if(gust.blow<=0){gust.blow=0;gust.next=6+((T*7.3)%4)}
 }
}
function roofWindPaint(){
 const on=gust.warn>0?1-gust.warn/.9:gust.blow>0?1:0;if(!on)return;
 const fw=frameWidth();
 for(let j=0;j<46;j++){
   const y=((j*97.3)%640)+40,speed=900+j%7*120,x=fw-((T*speed+j*211)%(fw+200));
   g.fillStyle=j%5?'#f3e4c855':'#e7a0b066';
   g.fillRect(x,y,j%3?14:4,j%3?1:3)
 }
}
// The Covered Stairs are the back way down behind the houses, used by
// servants, deliveries, cats and the night watch. They are the way between
// the plaza and the Quay: the plaza's east end comes out on the upper walk,
// and the street at the bottom comes out at the foot of the Quay's blue
// stair, which climbs back up into them. Four paintings: the upper walk and
// its stair, the canal with a kitchen on stilts, the kitchen under an
// upturned boat, and the last arch, whose steps climb out to the breakwater
// and the road to Fort Serein.
paintedChain(['coveredStairs','coveredStairs2','coveredStairs3','coveredStairs4'],{
 names:['The Covered Stairs','The Canal Stair','Under the Keel','The Last Arch'],label:'Covered Stairs',
 plates:[['stairsUpper',0],['stairsCanal',1774],['stairsKeel',3548],['stairsQuay',5322]],
 chart:[-4,7,1],
 common:{k:townK,floor:880},
 rooms:[{},{s:798,water:'canal'},{},{edgeY:{west:782}}],
 ground:[
   // The upper walk along the tiled band, the sill by the shutters, the
   // open stair down to the street, and the street
   [0,372,463],[372,560,497],stair(560,497,1450,800),[0,1774,806],
   // The canal: a ledge at the foot of the house, a stair behind its parapet,
   // the gallery behind the pierced rail, the cook's deck and the boat walk
   [1774,2024,792],stair(1874,792,2009,742),stair(2014,742,2424,490),
   [2424,2479,490],[2479,2924,548],[2924,3548,598],[2774,3548,754],
   // The keel house: the street, the stair to the landing, the deck under the hull
   [3548,5322,792],stair(3738,792,3838,745),stair(3838,745,4158,515),
   [4148,4268,515],stair(4248,515,4308,452),[4288,4678,452],
   // The last arch: the street, and the steps that climb away from it under
   // the arch and turn behind the pillar
   [5322,7096,782],stair(5842,782,5432,474),[5322,5436,470]
 ],
 fronts:[
   {plate:'stairsCanal',poly:[[235,712],[300,690],[652,452],[652,800],[235,800]]},
   {plate:'stairsCanal',poly:[[700,476],[1150,476],[1150,553],[700,553]],key:78},
   // The pillar and its tiled band stand in front of the top of the steps.
   {plate:'stairsQuay',poly:[[0,0],[104,0],[112,64],[100,112],[94,140],[94,560],[0,560]]}
 ],
 // Walking up the last steps goes on round the pillar and out onto the
 // breakwater.
 climbs:[{x:5822,y:782,dir:-1,n:'The breakwater'}],
 zones:[{box:[5322,380,5380,520],dir:-1,go:()=>enterPainted('breakwater',70,462,1)}],
 west:{to:'azul',x:1540,y:632},
 east:{go:()=>quayFromStairs(),label:'Santa Liria'},
 entry:{west:[60,463],east:[1698,782]},
 doors:[
   {x:376,y:806,n:'Climb the drainpipe',tag:'drain',go:()=>enterPainted('longRoofs2',1150,745,-1)}
 ]
});
// The bottom of the stairs is the foot of the Quay's blue stair. The first
// time down, Celia's journal notes the Quay as it did from the plaza.
function quayFromStairs(){
 const j=arc.journey;
 if(j&&!j.down){j.down=true;j.stair=3;recordNote('quay')}
 arrive('liria',635,584,1)
}
const roofChain=['longRoofs','longRoofs2','longRoofs3','longRoofs4','longRoofs5'],stairChain=['coveredStairs','coveredStairs2','coveredStairs3','coveredStairs4'];
passageBook.addEdges((edges,heard)=>{
 // The stairs are the only way between the plaza and the Quay.
 edges.push(['azul','coveredStairs'],['coveredStairs4','liria']);
 for(let i=1;i<stairChain.length;i++)edges.push([stairChain[i-1],stairChain[i]]);
 if(roofChain.some(heard)||stairChain.some(heard)){
   edges.push(['roofs','longRoofs'],['longRoofs2','coveredStairs'],['longRoofs5','shore',true],['longRoofs5','relay']);
   for(let i=1;i<roofChain.length;i++)edges.push([roofChain[i-1],roofChain[i]])
 }
});
passageBook.addTurns('roofs',{longRoofs:'Walk east off the top of the roofs, past the Quay stair.'});
for(let i=0;i<5;i++)passageBook.addTurns(roofChain[i],{...(i?{[roofChain[i-1]]:'Go back west along the ridge.'}:{roofs:'Go back west along the ridge.'}),
 ...(i<4?{[roofChain[i+1]]:'Keep east along the ridge.'}:{shore:'Keep east to the last roof and dive.'})});
passageBook.addTurns('longRoofs2',{coveredStairs:'Go down the drainpipe by the flower pots.'});
passageBook.addTurns('longRoofs5',{relay:'Go in by the lit window on the low balcony.'});
for(let i=0;i<4;i++)passageBook.addTurns(stairChain[i],{...(i?{[stairChain[i-1]]:'Go back west, up the stairs.'}:{azul:'Go west along the upper walk into the plaza.'}),
 ...(i<3?{[stairChain[i+1]]:'Keep east and down.'}:{liria:'Go east along the bottom street to the Quay.'})});
passageBook.addTurns('coveredStairs',{longRoofs2:'Climb the drainpipe by the jars.'});
passageBook.addTurns('azul',{coveredStairs:'Keep east past the Calle del Aire stair.'});
passageBook.addTurns('liria',{coveredStairs4:'Climb the blue stair.'});
roofChain.forEach((id,i)=>passageBook.addNode(id,[-10+i*1.8,.5,1.8]));
stairChain.forEach((id,i)=>passageBook.addNode(id,[-4+i,7,1]));
