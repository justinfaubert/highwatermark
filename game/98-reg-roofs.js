// The Long Roofs and the Covered Stairs. See notes/world.md.
//
// The Long Roofs ride the ridge east from the Tile Sea, under the roof
// car's cable, through five paintings: the forest edge, the plaza, the
// swifts' dovecote, the cranes over the Arsenal and the storm end, where
// the Orpheum dome and Belfry Walk stand ahead. The wind comes off the
// storm. A gust is the enemy here, and the laundry and the dust show it
// coming. A missed jump costs a bruise and the last tile you stood on.
const roofKit={tiles:[29,123,325,95],round:[860,39,200,263],square:[1238,27,212,286],
 crooked:[95,365,194,292],tank:[840,706,240,292],vane:[439,706,274,292],line:[27,743,329,219]};
paintedRoom('longRoofs',{name:'The Long Roofs',label:'Long Roofs',
 plates:[['roofsWest',0],['roofsPlaza',1774],['roofsSwifts',3548],['roofsCranes',5322],['roofsStorm',7096]],
 chart:[-10,.5,9,1],seamKind:'post',noFloor:true,floor:2000,fallY:880,start:{x:60,y:300},
 eye:p=>p.y>700?470:430,
 ground:[
   // The forest edge
   ...stairSteps(0,300,540,415),[92,188,232],[520,780,527],[604,700,332],[700,830,380],
   [860,1320,458],[1320,1530,535],[1512,1592,662],[1530,1774,706],
   // Above the plaza
   [1676,1872,560],[1774,2364,432],[1856,1934,386],[2284,2844,756],[2474,2654,718],
   [2624,2874,702],[2974,3414,570],[3366,3432,490],...stairSteps(3194,790,3548,735),
   // The swifts' hill
   [3488,3813,742],[3548,3698,458],[3698,4238,668],[4138,4598,500],[4418,4508,262],
   [4598,4888,258],[4698,4878,398],[4878,5198,612],[4238,5322,786],[5113,5198,722],
   // The cranes
   [5202,5442,650],[5322,5487,528],[5327,5382,458],[5447,6022,398],[5662,5782,268],
   [5992,6162,592],[6042,6422,472],[6152,6882,603],[6872,6952,522],[6832,7096,303],
   // The storm end
   [7085,7400,520],[7096,7366,308],[7331,7636,458],[7431,7506,397],[7686,8276,384],
   [7856,8306,548],[8276,8870,400],[7596,7796,692]
 ],
 props:[
   {art:'roofKit',cut:roofKit.square,at:[1668,548]},
   {art:'roofKit',cut:roofKit.round,at:[3420,489]},
   {art:'roofKit',cut:roofKit.tiles,at:[3485,732]},
   {art:'roofKit',cut:roofKit.tank,at:[5202,625]},
   {art:'roofKit',cut:roofKit.crooked,at:[7020,228]},
   {art:'roofKit',cut:roofKit.tiles,at:[7080,510]}
 ],
 west:{to:'roofs',x:2830,y:490},
 east:{to:'shore',x:150,y:584},
 doors:[
   {x:2330,y:756,n:'Up the drainpipe',tag:'stair',link:[2330,432,-1]},
   {x:2700,y:691,n:'Down the covered stair',tag:'stair',go:()=>arrive('coveredStairs',300,505,1)},
   {x:7480,y:393,n:'Hatch to the Relay Room',tag:'hatch',go:()=>arrive('relay',1180,584,-1)}
 ],
 step:(p,dt)=>roofWind(p,dt),
 paint:()=>roofWindPaint()
});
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
   const shelter=[[1668,1880],[3420,3620],[5202,5442],[7020,7214]].some(([l,r])=>p.x>l&&p.x<r+90);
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
// servants, deliveries, cats and the night watch. Four paintings at street
// height: the upper arcade, the landing over the canal with a kitchen on
// stilts, the kitchen under an upturned boat, and the arch onto the quay.
paintedRoom('coveredStairs',{name:'The Covered Stairs',label:'Covered Stairs',
 plates:[['stairsUpper',0],['stairsCanal',1774],['stairsKeel',3548],['stairsQuay',5322]],
 chart:[-7,1.6,7,1,.75],s:800,floor:880,
 ground:[
   // The upper street and the open stair down to the canal side
   [0,1774,806],[0,600,505],...stairSteps(600,505,1450,806),
   // The canal: a ledge at the foot of the house, a stair behind its parapet,
   // the gallery behind the pierced rail, the cook's deck and the boat walk
   [1774,2024,792],...stairSteps(1874,792,2009,742),...stairSteps(2014,742,2424,490),
   [2424,2479,490],[2479,2924,548],[2924,3548,598],[2774,3548,754],
   // The keel house: the street, the stair to the landing, the deck under the hull
   [3548,5322,792],...stairSteps(3738,792,3838,745),...stairSteps(3838,745,4158,515),
   [4148,4268,515],...stairSteps(4248,515,4308,452),[4288,4678,452],
   // The quay
   [5322,7096,782]
 ],
 fronts:[
   {plate:'stairsCanal',poly:[[235,712],[300,690],[652,452],[652,800],[235,800]]},
   {plate:'stairsCanal',poly:[[700,476],[1150,476],[1150,553],[700,553]],key:78}
 ],
 west:{to:'azul',x:100,y:632},
 east:{to:'liria',x:120,y:584},
 doors:[
   {x:300,y:440,n:'Up to the roofs',tag:'stair',go:()=>arrive('longRoofs',2700,756,-1)}
 ]
});
passageBook.addEdges((edges,heard)=>{
 if(heard('longRoofs')||heard('coveredStairs')){
   edges.push(['roofs','longRoofs'],['longRoofs','coveredStairs'],['longRoofs','shore'],
     ['longRoofs','relay'],['azul','coveredStairs'],['coveredStairs','liria'])
 }
});
passageBook.addTurns('roofs',{longRoofs:'Walk east off the top of the roofs, past the Quay stair.'});
passageBook.addTurns('longRoofs',{roofs:'Go back west along the ridge.',coveredStairs:'Find the covered stair between the houses above the plaza.',
 shore:'Keep east to the end of the ridge and take the sea stair.',relay:'Drop through the hatch below the storm-end roofs.'});
passageBook.addTurns('coveredStairs',{longRoofs:'Climb from the top landing at the west end.',azul:'Leave by the west end into the plaza.',
 liria:'Go east under the last arch onto the quay.'});
passageBook.addTurns('azul',{coveredStairs:'Take the covered stair at the far west end of the plaza.'});
passageBook.addTurns('liria',{coveredStairs:'Take the covered stair at the west end of the quay.'});
passageBook.addNode('longRoofs',[-10,.5,9]);
passageBook.addNode('coveredStairs',[-7,1.6,7,1,.75]);
