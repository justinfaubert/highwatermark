// The Long Roofs and the Covered Stairs. See notes/world.md.
//
// Both regions are drawn at the town scale (townK, see 98-painted.js).

// The Long Roofs ride the ridge east from the Tile Sea, under the roof
// car's cable, through five paintings: the forest edge, the plaza, the
// swifts' dovecote, the cranes over the Arsenal and the storm end, where
// the Orpheum dome and Belfry Walk stand ahead. The wind comes off the
// storm. A gust is the enemy here, and the laundry and the dust show it
// coming. A missed jump costs a bruise and the last tile you stood on.
// Three ways down are drawn where they are: a stair head into the Covered
// Stairs, a skylight over the Relay Room and the sea stair at the east end.
const roofKit={tiles:[29,123,325,95],round:[860,39,200,263],square:[1238,27,212,286],
 crooked:[95,365,194,292],tank:[840,706,240,292],vane:[439,706,274,292],line:[27,743,329,219],
 skylight:[411,436,329,150],dormer:[798,368,324,287],gutter:[1179,406,329,211]};
paintedChain(['longRoofs','longRoofs2','longRoofs3','longRoofs4','longRoofs5'],{
 names:['The Long Roofs','Above the Plaza','The Swifts’ Hill','The Crane Roofs','The Storm End'],label:'Long Roofs',
 plates:[['roofsWest',0],['roofsPlaza',1774],['roofsSwifts',3548],['roofsCranes',5322],['roofsStorm',7096]],
 chart:[-10,.5,1.8],
 common:{k:townK,noFloor:true,floor:2000,fallY:880,step:(p,dt)=>roofWind(p,dt),paint(){roofPipe();roofWindPaint()}},
 rooms:[{start:{x:60,y:300}},{start:{x:40,y:432}},{start:{x:40,y:742}},{start:{x:40,y:650}},{start:{x:40,y:520}}],
 ground:[
   // The forest edge
   stair(0,300,540,415),[92,188,232],[520,780,527],[604,700,332],[700,830,380],
   [860,1320,458],[1320,1530,535],[1512,1592,662],[1530,1774,706],[1676,1774,560],
   // Above the plaza
   [1774,1872,560],[1774,2364,432],[1856,1934,386],[2284,2844,756],[2474,2654,718],
   [2624,2874,702],[2974,3414,570],[3366,3432,490],stair(3194,790,3548,735),
   // The swifts' hill
   [3548,3813,742],[3548,3698,458],[3698,4238,668],[4138,4598,500],[4418,4508,262],
   [4598,4888,258],[4698,4878,398],[4878,5198,612],[4238,5322,786],[5113,5198,722],[5202,5322,650],
   // The cranes
   [5322,5442,650],[5322,5487,528],[5327,5382,458],[5447,6022,398],[5662,5782,268],
   [5992,6162,592],[6042,6422,472],[6152,6882,603],[6872,6952,522],[6832,7096,303],[7085,7096,520],
   // The storm end
   [7096,7400,520],[7096,7366,308],[7331,7636,458],[7431,7506,397],[7686,8276,384],
   [7856,8306,548],[8276,8870,400],[7596,7796,692]
 ],
 props:[
   {art:'roofKit',cut:roofKit.square,at:[1568,548]},
   {art:'roofKit',cut:roofKit.round,at:[3320,489]},
   {art:'roofKit',cut:roofKit.tank,at:[5402,625]},
   {art:'roofKit',cut:roofKit.crooked,at:[7120,228]},
   // The covered stair's head on the plaza roofs and the Relay Room's skylight.
   {art:'roofKit',cut:roofKit.dormer,at:[2700-162,702-282]},
   {art:'roofKit',cut:roofKit.skylight,at:[7480-164,384-132]}
 ],
 west:{to:'roofs',x:2830,y:490},
 east:{to:'shore',x:150,y:584},
 entry:{west:[60,300],east:[1704,400]},
 doors:[
   {x:2330,y:756,n:'Up the drainpipe',tag:'stair',link:[2330,432,-1]},
   {x:2330,y:432,n:'Down the drainpipe',tag:'stair',link:[2330,756,1]},
   {x:2700,y:702,n:'Covered Stairs',tag:'stair',go:()=>enterPainted('coveredStairs',376,806,1)},
   {x:7480,y:384,n:'Relay Room',tag:'hatch',go:()=>arrive('relay',1180,584,-1)}
 ]
});
// The drainpipe that joins the low roofs above the plaza to the ridge.
function roofPipe(){
 if(place!=='longRoofs2')return;
 const k=townK,x=Math.round(556*k)-leftEdge(),y0=Math.round(426*k)-scrollYpx,y1=Math.round(760*k)-scrollYpx;
 if(x<-20||x>frameWidth()+20)return;
 g.fillStyle='#2a1610';g.fillRect(x-6,y0,12,y1-y0);
 g.fillStyle='#8a4c2c';g.fillRect(x-4,y0,8,y1-y0);
 g.fillStyle='#c98551';g.fillRect(x-3,y0,2,y1-y0);
 for(let y=y0+18;y<y1-6;y+=46){g.fillStyle='#2a1610';g.fillRect(x-8,y,16,6);g.fillStyle='#a8683e';g.fillRect(x-7,y+1,14,2)}
 g.fillStyle='#2a1610';g.fillRect(x-10,y0-4,20,8);g.fillStyle='#a8683e';g.fillRect(x-9,y0-3,18,3)
}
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
   const shelter=[[1568,1780],[3320,3520],[5402,5642],[7120,7314]].some(([l,r])=>x>l&&x<r+90);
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
// upturned boat, and the last arch, whose steps go up and over to the
// harbour steps.
paintedChain(['coveredStairs','coveredStairs2','coveredStairs3','coveredStairs4'],{
 names:['The Covered Stairs','The Canal Stair','Under the Keel','The Last Arch'],label:'Covered Stairs',
 plates:[['stairsUpper',0],['stairsCanal',1774],['stairsKeel',3548],['stairsQuay',5322]],
 chart:[-4,7,1],
 common:{k:townK,floor:880},
 rooms:[{},{s:798,water:'canal'},{},{}],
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
   // The last arch: the street and the steps up under the arch
   [5322,7096,782],stair(5822,782,5470,556),[5410,5490,556]
 ],
 fronts:[
   {plate:'stairsCanal',poly:[[235,712],[300,690],[652,452],[652,800],[235,800]]},
   {plate:'stairsCanal',poly:[[700,476],[1150,476],[1150,553],[700,553]],key:78}
 ],
 west:{to:'azul',x:1540,y:632},
 east:{go:()=>quayFromStairs(),label:'Santa Liria'},
 entry:{west:[60,463],east:[1698,782]},
 doors:[
   {x:376,y:806,n:'Climb the drainpipe',tag:'stair',go:()=>enterPainted('longRoofs2',926,702,-1)},
   {x:5450,y:556,n:'Harbour steps',tag:'stair',go:()=>enterPainted('harbourCrossing',2930,470,-1)}
 ]
});
// The bottom of the stairs is the foot of the Quay's blue stair. The first
// time down, Celia's journal notes the Quay as it did from the plaza.
function quayFromStairs(){
 const j=arc.journey;
 if(j&&!j.down){j.down=true;j.stair=3;recordNote('quay')}
 arrive('liria',635,584,1)
}
// The sea stair climbs from the west end of the Outer Sea pier to the east
// end of the ridge. It is the pier's west end, so the pier can be walked off.
rooms.shore.west='longRoofs5';
rooms.shore.platforms.push(...stairSteps(128,584,36,476));
townMark('shore',()=>{
 // Stone treads cut into the harbour wall, faced like the breakwater, with a
 // lamp at the foot of the stair.
 blockSteps(128,584,36,476,640,{world:true,tint:'#5d5d8c'});
 kitPiece('breakKit',[1276,41,136,430],150,584-176,.41);
 g.save();g.globalCompositeOperation='screen';shine(178,424,58,'#ffcf7a3a');g.restore();
 plaque(250,622,'SEA STAIR')
});
const roofChain=['longRoofs','longRoofs2','longRoofs3','longRoofs4','longRoofs5'],stairChain=['coveredStairs','coveredStairs2','coveredStairs3','coveredStairs4'];
passageBook.addEdges((edges,heard)=>{
 // The stairs are the only way between the plaza and the Quay.
 edges.push(['azul','coveredStairs'],['coveredStairs4','liria']);
 for(let i=1;i<stairChain.length;i++)edges.push([stairChain[i-1],stairChain[i]]);
 if(roofChain.some(heard)||stairChain.some(heard)){
   edges.push(['roofs','longRoofs'],['longRoofs2','coveredStairs'],['longRoofs5','shore'],['longRoofs5','relay']);
   for(let i=1;i<roofChain.length;i++)edges.push([roofChain[i-1],roofChain[i]])
 }
});
passageBook.addTurns('roofs',{longRoofs:'Walk east off the top of the roofs, past the Quay stair.'});
for(let i=0;i<5;i++)passageBook.addTurns(roofChain[i],{...(i?{[roofChain[i-1]]:'Go back west along the ridge.'}:{roofs:'Go back west along the ridge.'}),
 ...(i<4?{[roofChain[i+1]]:'Keep east along the ridge.'}:{shore:'Keep east to the end of the ridge and down the sea stair.'})});
passageBook.addTurns('longRoofs2',{coveredStairs:'Go down by the stair head on the low roofs.'});
passageBook.addTurns('longRoofs5',{relay:'Go down through the skylight.'});
for(let i=0;i<4;i++)passageBook.addTurns(stairChain[i],{...(i?{[stairChain[i-1]]:'Go back west, up the stairs.'}:{azul:'Go west along the upper walk into the plaza.'}),
 ...(i<3?{[stairChain[i+1]]:'Keep east and down.'}:{liria:'Go east along the bottom street to the Quay.'})});
passageBook.addTurns('coveredStairs',{longRoofs2:'Climb the drainpipe by the jars.'});
passageBook.addTurns('coveredStairs4',{harbourCrossing:'Climb the steps under the last arch.'});
passageBook.addTurns('azul',{coveredStairs:'Keep east past the Calle del Aire stair.'});
passageBook.addTurns('liria',{coveredStairs4:'Climb the blue stair.'});
passageBook.addTurns('shore',{longRoofs5:'Walk off the west end of the pier and up the sea stair.'});
roofChain.forEach((id,i)=>passageBook.addNode(id,[-10+i*1.8,.5,1.8]));
stairChain.forEach((id,i)=>passageBook.addNode(id,[-4+i,7,1]));
