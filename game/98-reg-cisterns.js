// The Cisterns, under Calle Lucero and the plaza. The old town keeps its
// water here: the plaza fountain draws on it and the pump lifts it to the
// Lido. Four paintings, west to east: the roots under the orange tree, the
// pump under the Lido, the daylight pool under the plaza grate, and the
// flood aisle that drains east into the Arsenal basin. Water stands where
// each painting shows it. See notes/world.md.
paintedRoom('cisternRoots',{name:'The Orange Roots',art:'cisternRoots',k:townK,s:700,floor:875,water:'cistern',
 chart:[-12,10,2,1],
 ground:[[856,962,624],[1326,1432,619],[1552,1646,611]],
 west:{say:'Brick. The vault ends here.'},
 east:{to:'cisternPump',y:'keep'},
 doors:[
   {x:160,y:700,n:'Climb to Calle Lucero',tag:'ladder',wet:true,r:70,vr:260,go:()=>arrive('lucero',722,658,1)},
   {x:490,y:560,n:'The orange',tag:'orange',wet:true,r:60,vr:200,go:()=>say([['In the roots',
     'One orange, ripening in the dark. Its tree stands in Calle Lucero, a street above.']])}
 ],
 paint:()=>cisternDrips()
});
paintedRoom('cisternPump',{name:'The Brass Main',art:'cisternPump',k:townK,s:740,floor:875,water:'cistern',
 chart:[-10,10,2,1],
 ground:[[476,618,653],[726,866,684],[1062,1256,690],[1288,1374,640]],
 west:{to:'cisternRoots',y:'keep'},
 east:{to:'cisternLight',y:'keep'},
 doors:[{x:805,y:620,n:'Linen Walk',tag:'freightGate',wet:true,r:73,vr:176,go:()=>arrive('backPassage',115,503,1)},
   {x:1405,y:700,n:'Up the ladder to the Lido',tag:'ladder',wet:true,r:62,vr:260,
   go:()=>arrive('lido',1440,604,-1)}],
 paint:()=>cisternDrips()
});
paintedRoom('cisternLight',{name:'The Cisterns',label:'Cisterns',art:'cisternLight',k:townK,s:597,floor:875,water:'cistern',
 chart:[-8,10,2,1],
 ground:[[152,272,572],[718,834,566],[914,1080,610],[1108,1422,602],[1558,1668,574]],
 west:{to:'cisternPump',y:'keep'},
 east:{to:'cisternFlood',y:'keep'},
 doors:[{x:522,y:470,n:'Daylight grate',tag:'grate',wet:true,r:70,vr:140,
   go:()=>say([['Above','The plaza, through the bars. Too high to reach from the water.']])}],
 paint:()=>cisternDrips()
});
// Two hanging catwalks from the cistern kit carry a walker over the culvert
// mouth to the Arsenal's west pier. Fall in and the current wins.
const cisternCuts={grate:[636,204,263,104],chain:[745,552,44,372]};
paintedRoom('cisternFlood',{name:'The Flood Aisle',art:'cisternFlood',k:townK,s:600,floor:745,water:'cistern',
 chart:[-6,10,2,1],
 ground:[[118,376,597],[912,1138,597],[1206,1462,548],[1518,1774,522]],
 props:[
   ...[[1206,548],[1518,522]].flatMap(([x,y])=>[
     {art:'cisternKit',cut:cisternCuts.chain,at:[x+8,y-372+52]},
     {art:'cisternKit',cut:cisternCuts.chain,at:[x+263-52,y-372+52]},
     {art:'cisternKit',cut:cisternCuts.grate,at:[x,y-12]}])
 ],
 west:{to:'cisternLight',y:'keep'},
 east:{go:()=>hero.y<600*townK&&!hero.wet?arrive('arsenal',220,1160,1):arrive('arsenal',1240,1520,1),label:'The Arsenal'},
 step:(p,dt)=>cisternCurrent(p,dt),
 paint:()=>cisternDrips()
});
function cisternCurrent(p,dt){
 if(!p.wet||mainHeld())return;
 // The aisle drains east to the culvert. Each plinth gives shelter in its lee.
 // Distances are in painting pixels, so the room's scale carries them.
 const k=townK,x=p.x/k;
 const lee=[[118,376],[912,1138]].some(([l,r])=>x>r&&x<r+150);
 const pull=((x<420?0:lee?40:150)+(x>1300?120:0))*k;
 // Carry the body directly. Swimming damps velocity hard, so a push on
 // velocity alone would barely move a resting swimmer.
 p.x=Math.min(p.x+pull*dt,1772*k);
 // The culvert mouth takes a swimmer down to the Arsenal water.
 if(x>1540&&p.y>470*k)arrive('arsenal',1240,1520,1)
}
// Drips and light motes over the painting, in screen space.
function cisternDrips(){
 const cam=leftEdge(),s=rooms[place].s-scrollYpx;
 for(let j=0;j<24;j++){
   const x=Math.round((j*73.9+j*j*11)%rooms[place].wide-cam);
   if(x<-4||x>frameWidth()+4)continue;
   const fall=(T*(260+j%5*40)+j*97)%(s+40);
   g.fillStyle=j%3?'#9fd8d455':'#d9f4ee66';g.fillRect(x,fall-40,1,4);
   if(fall>s-6){g.fillStyle='#bfe9e244';g.fillRect(x-3,s-1,7,1)}
 }
}
// The chart. The plaza grate, the culvert and the pump ladder go one way.
passageBook.addEdges((edges,heard)=>{
 if(!['cisternRoots','cisternPump','cisternLight','cisternFlood'].some(heard))return;
 edges.push(['lucero','cisternRoots'],['cisternRoots','cisternPump'],['cisternPump','cisternLight'],
   ['cisternLight','cisternFlood'],['azul','cisternLight',true],['cisternFlood','arsenal',true],['cisternPump','lido',true])
});
passageBook.addTurns('lucero',{cisternRoots:'Lift the grate beside the orange tree.'});
passageBook.addTurns('azul',{cisternLight:'Drop through the grate in the middle of the plaza.'});
passageBook.addTurns('cisternRoots',{lucero:'Climb the ladder at the west wall.',cisternPump:'Swim east under the arches.'});
passageBook.addTurns('cisternPump',{backPassage:'Climb above the flywheel.',cisternRoots:'Swim west past the wheel.',cisternLight:'Go east past the gauge.',lido:'Climb the ladder beside the gauge.'});
passageBook.addTurns('cisternLight',{cisternPump:'Swim west under the first arch.',cisternFlood:'Cross by the boat and keep east.'});
passageBook.addTurns('cisternFlood',{cisternLight:'Work west along the grates, resting behind the columns.',
 arsenal:'Cross the catwalks over the culvert, or let the current take you.'});
for(const [id,rect] of [['cisternRoots',[-12,10,2]],['cisternPump',[-10,10,2]],['cisternLight',[-8,10,2]],['cisternFlood',[-6,10,2]]])
 passageBook.addNode(id,rect);

// The two ways down are drawn in the paving: an iron grate beside the
// orange tree in Calle Lucero, and one in the middle of the plaza.
const cisternGrate=[636,204,263,104];
townMark('lucero',()=>kitPiece('cisternKit',cisternGrate,722-58,654,.44));
townMark('azul',()=>kitPiece('cisternKit',cisternGrate,1010-58,628,.44));
