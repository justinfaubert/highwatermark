// The waterfront: Harbour Crossing and the Breakwater. Both keep the same
// tide, two floods a day on the town's clock. 0 is low water, 1 is high.
const harbourTide=()=>{const t=arc.journey?.home?.t??0;return .5-.5*Math.cos((t+30)*Math.PI*2/120)};
const tideHigh=()=>harbourTide()>=.5;
const smooth01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// The near water is murky: a far shore painted down to its own waterline
// sinks into it, and a diver loses the light within a body's length.
paintedWaters.harbourDeep={...paintedWaters.harbour,fog:[590,690],fogColor:'#0a2a40',caustics:1};
// Where a painting already shows its water, the body over it is lighter: it
// is there to put Celia in the water and to show the line, not to repaint it.
paintedWaters.stormLight={...paintedWaters.storm,top:'rgba(34,66,94,.18)',deep:'rgba(5,18,38,.40)'};

// Harbour Crossing: the swim from the harbour steps, up and over the last
// arch of the Covered Stairs, west across the harbour to the wharf ladder of
// the Lower Bell. Astra's two harbour paintings are distant views, so they
// are the far shore here: the ferry bell standing in the water on its piles,
// and the islet where upturned hulls stand over graves with no one in them.
// The swimmer, the steps, the mooring block and the seals are at Celia's
// scale in front of them. The ferry itself still runs as the skiff.
paintedRoom('harbourCrossing',{name:'Harbour Crossing',label:'Harbour Crossing',
 wide:3000,height:720,floor:704,s:560,water:'harbourDeep',chart:[-10,9,4,1],seams:false,
 // Far shore: the ferry bell first, then the islet as you swim west to east.
 // They hardly move, as far things do, and one gives way to the other.
 backdrops:[
   {key:'harbourBell',x:-20,y:0,s:townK,par:.03,parY:1,alpha:()=>1},
   {key:'harbourGraves',x:-20,y:0,s:townK,par:.03,parY:1,alpha:()=>smooth01((leftEdge()-700)/700)}
 ],
 ground:[
   // The Lower Bell's piles and its wharf, the mooring block, the harbour steps
   [0,210,440],[1450,1570,526],stair(2640,560,2800,470),[2790,3000,470]
 ],
 west:{go:()=>arrive('lowerBell',255,584,1),label:'The Lower Bell'},
 east:{go:()=>enterPainted('coveredStairs4',128,556,1),label:'The Covered Stairs'},
 entry:{west:[170,600],east:[2930,470]},
 doors:[
   {x:150,y:600,n:'Climb to the Lower Bell',tag:'stair',wet:true,vr:140,go:()=>arrive('lowerBell',255,584,1)},
   {x:150,y:440,n:'The Lower Bell',tag:'stair',go:()=>arrive('lowerBell',255,584,1)}
 ],
 paint(){
   const l=leftEdge(),t=scrollYpx;
   // The wharf of the Lower Bell: piles, planks and the ladder down to the water.
   for(const x of [24,92,160,206]){g.fillStyle='#1a1512';g.fillRect(x-l-8,440-t,16,560);g.fillStyle='#4a3a2c';g.fillRect(x-l-6,440-t,4,560)}
   g.fillStyle='#1a1512';g.fillRect(-l,430-t,224,18);g.fillStyle='#6b5340';g.fillRect(-l,432-t,224,5);g.fillStyle='#8f7255';g.fillRect(-l,432-t,224,2);
   kitPiece('breakKit',[854,63,212,385],120-l,436-t,.42);
   // The mooring block, half out of the water.
   kitPiece('breakKit',[27,129,329,254],1440-l,510-t,.42);
   // The harbour steps, climbing east to the arch.
   blockSteps(2640,560,2800,470,760);
   blockSteps(2800,470,3010,470,760)
 }
});
lifeFor('harbourCrossing',{
 gulls:[[1480,526,1],[2880,470,-1]],
 seals:[[1530,526]],
 launch:{from:2300,to:300,y:452,s:.2,speed:34,par:.6}
});
// The Lower Bell's wharf ladder, drawn off the front of the walk.
townMark('lowerBell',()=>{
 kitPiece('breakKit',[854,63,212,385],232,586,.3);
 plaque(170,622,'HARBOUR')
});
passageBook.addNode('harbourCrossing',[-10,9,4,1]);
passageBook.addEdges((edges,heard)=>{
 if(heard('harbourCrossing')||heard('coveredStairs4'))edges.push(['harbourCrossing','lowerBell'],['coveredStairs4','harbourCrossing'])
});
passageBook.addTurns('harbourCrossing',{lowerBell:'Swim west to the wharf ladder under the Lower Bell.',coveredStairs4:'Swim east and climb the harbour steps.'});
passageBook.addTurns('lowerBell',{harbourCrossing:'Climb down the wharf ladder by the baskets.'});

// The Breakwater: the sea wall from the Quay to Fort Serein, the way you walk
// to the fort. One painting with two tides. At low water the boats lie on
// the mud and the wall can be walked. At high water the surf comes over and
// you swim the surge. Drawn at 1:1: its gatehouse door already fits Celia.
const wallLow=[[0,1774,462],[290,600,612],[860,1170,600],[1360,1610,625],[0,1774,690]];
const wallHigh=[[0,1774,462],[180,420,560],[560,830,545],[900,1150,560]];
const surge={at:0,x:0,show:-1};
const surgeCut=[[43,163,425,154],[555,56,425,261],[40,447,431,211],[553,395,430,263],[40,848,431,151],[549,892,438,107]];
const tideLevel=t=>Math.round(lerp(905,590,smooth01((t-.25)/.5)));
paintedRoom('breakwater',{name:'The Breakwater',label:'Breakwater',
 plates:[['breakLow',0]],chart:[3,9,2,1],s:905,floor:875,water:'stormLight',
 ground:wallLow,
 start:{x:80,y:462},
 west:{to:'liria',x:1236,y:584,label:'Santa Liria'},
 east:{go:()=>arrive('saltPans',140,610),label:'Fort Serein'},
 entry:{west:[90,462],east:[1700,462]},
 doors:[
   {x:1020,y:690,n:'Climb the wall ladder',tag:'stair',wet:true,link:[1020,462,1]},
   {x:1608,y:690,n:'Climb the wall ladder',tag:'stair',wet:true,link:[1608,462,1]},
   {x:1020,y:462,n:'Down the ladder',tag:'stair',when:()=>!tideHigh(),link:[1020,690,1]},
   {x:1300,y:462,n:'The warning bell',tag:'lamp',go:()=>say([['The warning bell',tideHigh()?'Wet to the clapper. It rings by itself when the big ones come over.':'Dry now. Someone has tied the clapper so the wind can’t ring it.']])},
   {x:262,y:462,n:'The wall chapel',tag:'lamp',go:()=>say([['The wall chapel','A shelf of salt-stiff gloves, one of each. The guards leave them for the ones who went in.']])}
 ],
 step(p,dt){
   const t=harbourTide(),high=t>=.5;
   rooms.breakwater.platforms=[[0,1774,875],...(high?wallHigh:wallLow)];
   rooms.breakwater.s=surface=tideLevel(t);
   // At high water the surf comes over the wall every few seconds.
   if(!high){surge.at=0;surge.show=-1;return}
   surge.at+=dt;
   if(surge.show>=0)surge.show+=dt;
   if(surge.show>1.3)surge.show=-1;
   if(surge.at>5.6){surge.at=0;surge.show=0;surge.x=rnd(300,1100);
     for(let i=0;i<26;i++)fx(surge.x+rnd(-150,150),462,rnd(-90,90),rnd(-420,-160),rnd(.5,1.1),'spray','#eaf6ff',rnd(2,5));
     impulse(surge.x,-420);
     if(abs(p.x-surge.x)<240&&(p.wet||abs(p.y-462)<6)){p.vx+=(p.x<surge.x?-1:1)*320;p.vy=Math.min(p.vy,-180);p.ground=false;beep('buoy')}
   }
 },
 paint(){
   // The high tide painting comes up over the low one as the water rises.
   const a=smooth01((harbourTide()-.4)/.2),img=art.breakHigh;
   if(img&&a>0){g.globalAlpha=a;g.drawImage(img,-leftEdge(),-scrollYpx);g.globalAlpha=1}
   const k=art.breakKit;if(k)g.drawImage(k,1199,576,289,382,1300-65-leftEdge(),462-172-scrollYpx,130,172)
 },
 front(){
   // A wave comes over the wall: rise, curl, crash, spray, sheet, drain.
   if(surge.show<0||!art.surgeSheet)return;
   const c=surgeCut[clamp(Math.floor(surge.show/1.3*6),0,5)],k=.62;
   const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;
   g.drawImage(art.surgeSheet,...c,Math.round(surge.x-c[2]*k/2),Math.round(470-c[3]*k),Math.round(c[2]*k),Math.round(c[3]*k));
   g.imageSmoothingEnabled=smooth
 }
});
lifeFor('breakwater',{
 gulls:[[700,462,1],[1480,462,-1],[540,600,1]],
 seals:[[1220,672,()=>!tideHigh()]]
});
// Fort Serein's west gate opens onto the end of the wall.
rooms.saltPans.west='breakwater';
// On the Quay, a stair goes down the quay wall to the start of the wall,
// beside Fort Serein's pennant, with a sign.
townMark('liria',()=>{
 blockSteps(1212,584,1300,686,712,{world:true,tint:'#8c84b6'});
 kitPiece('breakKit',[1276,41,136,430],1188,584-176,.41);
 g.save();g.globalCompositeOperation='screen';shine(1216,424,58,'#ffcf7a3a');g.restore();
 plaque(1146,632,'BREAKWATER')
});
passageBook.addNode('breakwater',[3,9,2,1]);
passageBook.addEdges((edges,heard)=>edges.push(['liria','breakwater'],['breakwater','saltPans']));
passageBook.addTurns('breakwater',{liria:'Walk west along the wall to the Quay.',saltPans:'Walk east to the end of the wall and the fort gate.'});
passageBook.addTurns('liria',{breakwater:'Go down the stair by Fort Serein’s pennant.'});
passageBook.addTurns('saltPans',{breakwater:'Go out by the west gate.'});
