// The waterfront: Harbour Crossing and the Breakwater. Both keep the same
// tide, two floods a day on the town's clock. 0 is low water, 1 is high.
const harbourTide=()=>{const t=arc.journey?.home?.t??0;return .5-.5*Math.cos((t+30)*Math.PI*2/120)};
const tideHigh=()=>harbourTide()>=.5;
const smooth01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};

// Harbour Crossing: the swim along the ferry line, from the Lower Bell's wharf
// past the ferry bell on its piles to the graves islet, where upturned hulls
// stand over graves with no one in them. The tide decides whether you can
// land on the islet. The ferry itself still runs as the skiff from the Quay.
paintedRoom('harbourCrossing',{name:'Harbour Crossing',label:'Harbour Crossing',
 plates:[['harbourBell',0],['harbourGraves',1774]],chart:[-10,9,4,1],s:612,floor:875,seamKind:'post',
 ground:[
   // The Lower Bell's wharf, the jetty, the stair and the walk round the bell
   [0,745,548],[945,1135,572],...stairSteps(1120,572,1232,478),[1230,1560,478],
   // The islet: the shelf, the hull terraces, the path to the chapel, the rope bridge, the far stack
   [1924,2874,800],[1974,2334,480],[2574,2834,515],[2394,2674,440],[2124,2394,330],[2474,2674,340],[2234,2554,232],
   ...stairSteps(2334,480,2474,232),...stairSteps(2754,340,2974,420),...stairSteps(2974,420,3254,300),[3134,3374,395]
 ],
 start:{x:120,y:548},
 west:{to:'lowerBell',x:640,y:584},
 east:{to:'liria',x:650,y:584},
 doors:[
   {x:2074,y:800,n:'Climb onto the islet',tag:'stair',wet:true,vr:120,when:()=>!tideHigh(),link:[2074,480,1]},
   {x:2074,y:780,n:'The surf is too high to land',tag:'stair',wet:true,vr:120,when:tideHigh,go:()=>hint('Wait for low water. The rocks show then.',3)},
   {x:2760,y:440,n:'The newest hull',tag:'lamp',go:()=>say([['The newest hull','The paint is still bright. A scallop shell on red, and no name yet.']])},
   {x:2360,y:232,n:'The islet chapel',tag:'lamp',go:()=>say([['The islet chapel','One bench, one lamp. The lamp has been filled recently.']])}
 ],
 step(p){
   // The painted sea sits higher by the bell than round the islet. Between
   // the two paintings the level eases from one to the other.
   const islet=lerp(842,760,smooth01(harbourTide())),x=p.x;
   const s=x<1674?612:x>1874?islet:lerp(612,islet,(x-1674)/200);
   rooms.harbourCrossing.s=surface=Math.round(s)
 }
});
passageBook.addNode('harbourCrossing',[-10,9,4,1]);
passageBook.addEdges((edges,heard)=>{if(heard('harbourCrossing'))edges.push(['harbourCrossing','lowerBell',true],['harbourCrossing','liria'])});
passageBook.addTurns('harbourCrossing',{lowerBell:'Go west along the wharf to the Lower Bell.',liria:'Swim east past the islet to the harbour steps.'});
passageBook.addTurns('liria',{harbourCrossing:'Go down the harbour steps west of the ferry.'});

// The Breakwater: the sea wall from the Quay to Fort Serein. One painting
// with two tides. At low water the boats lie on the mud and the wall can be
// walked. At high water the surf comes over and you swim the surge.
const wallLow=[[0,1774,462],[0,1774,690],[290,600,612],[860,1170,600],[1360,1610,625]];
const wallHigh=[[0,1774,462],[180,420,560],[560,830,545],[900,1150,560]];
const surge={at:0,x:0};
paintedRoom('breakwater',{name:'The Breakwater',label:'Breakwater',
 plates:[['breakLow',0]],chart:[3,9,2,1],s:760,floor:875,
 ground:wallLow,
 start:{x:80,y:462},
 west:{to:'liria',x:1840,y:584},
 east:{go:()=>arrive('saltPans',140,610)},
 doors:[
   {x:1020,y:690,n:'Climb the wall ladder',tag:'stair',wet:true,link:[1020,462,1]},
   {x:1608,y:690,n:'Climb the wall ladder',tag:'stair',wet:true,link:[1608,462,1]},
   {x:1020,y:462,n:'Down the ladder',tag:'stair',when:()=>!tideHigh(),link:[1020,690,1]},
   {x:1300,y:462,n:'The warning bell',tag:'lamp',go:()=>say([['The warning bell',tideHigh()?'Wet to the clapper. It rings by itself when the big ones come over.':'Dry now. Someone has tied the clapper so the wind can’t ring it.']])},
   {x:262,y:462,n:'The wall chapel',tag:'lamp',go:()=>say([['The wall chapel','A shelf of salt-stiff gloves, one of each. The guards leave them for the ones who went in.']])}
 ],
 step(p,dt){
   const t=harbourTide(),high=t>=.5;
   rooms.breakwater.platforms=high?wallHigh:wallLow;
   rooms.breakwater.s=surface=Math.round(lerp(760,548,smooth01((t-.3)/.4)));
   // At high water the surf comes over the wall every few seconds.
   if(!high){surge.at=0;return}
   surge.at+=dt;
   if(surge.at>5.6){surge.at=0;surge.x=rnd(300,1100);
     for(let i=0;i<26;i++)fx(surge.x+rnd(-150,150),462,rnd(-90,90),rnd(-420,-160),rnd(.5,1.1),'spray','#eaf6ff',rnd(2,5));
     if(abs(p.x-surge.x)<240&&(p.wet||abs(p.y-462)<6)){p.vx+=(p.x<surge.x?-1:1)*320;p.vy=Math.min(p.vy,-180);p.ground=false;beep('buoy')}
   }
 },
 paint(){
   // The high tide painting comes up over the low one as the water rises.
   const a=smooth01((harbourTide()-.4)/.2),img=art.breakHigh;
   if(img&&a>0){g.globalAlpha=a;g.drawImage(img,-leftEdge(),-scrollYpx);g.globalAlpha=1}
   const k=art.breakKit;if(k)g.drawImage(k,1199,576,289,382,1300-65-leftEdge(),462-172-scrollYpx,130,172)
 }
});
passageBook.addNode('breakwater',[3,9,2,1]);
passageBook.addEdges((edges,heard)=>{if(heard('breakwater'))edges.push(['liria','breakwater'],['breakwater','saltPans',true])});
passageBook.addTurns('breakwater',{liria:'Walk west along the wall to the Quay.',saltPans:'Walk east to the end of the wall and the salt pans.'});
passageBook.addTurns('liria',{breakwater:'Go east past Nico onto the breakwater.'});
