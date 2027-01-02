// The waterfront: Harbour Crossing and the Breakwater. Both keep the same
// tide, two floods a day on the town's clock. 0 is low water, 1 is high.
// Before she has an address in the ward its clock has not started, so the sea
// keeps its own time.
const harbourTide=()=>{const t=arc.journey?.home?.t??T;return .5-.5*Math.cos((t+30)*Math.PI*2/120)};
const tideHigh=()=>harbourTide()>=.5;
const smooth01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// The near water is murky: a far shore painted down to its own waterline
// sinks into it, and a diver loses the light within a body's length.
paintedWaters.harbourDeep={...paintedWaters.harbour,fog:[590,690],fogColor:'#0a2a40',caustics:1};
// Where a painting already shows its water, the body over it is lighter: it
// is there to put Celia in the water and to show the line, not to repaint it.
paintedWaters.stormLight={...paintedWaters.storm,top:'rgba(34,66,94,.18)',deep:'rgba(5,18,38,.40)'};

// Harbour Crossing: the swim round the foot of the breakwater to the Lower
// Bell. Astra's two harbour paintings are distant views, so they are the far
// shore: the ferry bell standing in the water on its piles, and the islet
// where upturned hulls stand over graves with no one in them.
//
// Under it is the older harbour. The town has been flooded before, as the
// marks on its walls say, and what it was built over is still down there: the
// leaning street and the market square that the opening swims past. Somebody
// has lamps lit. They put them out when she comes near, until she leaves a
// penny, as people do who are crossing. If she takes the pennies instead, the
// lamps stay out.
paintedWaters.harbourOpen={...paintedWaters.harbour,top:'rgba(40,92,122,.26)',deep:'rgba(4,20,44,.46)',depth:760,caustics:1};
const deepPics=new Map();
function deepPic(key,w=1440,h=720){
 if(deepPics.has(key))return deepPics.get(key);
 const img=art[key];if(!img?.naturalWidth)return null;
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const q=cv.getContext('2d');
 q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(img,0,0,w,h);
 q.globalCompositeOperation='destination-in';
 let m=q.createLinearGradient(0,0,w,0);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(.13,'#000');m.addColorStop(.87,'#000');m.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=m;q.fillRect(0,0,w,h);
 m=q.createLinearGradient(0,0,0,210);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'#000');q.fillStyle=m;q.fillRect(0,0,w,h);
 deepPics.set(key,cv);return cv
}
const pennies=()=>arc.journey?.pennies;
// The bell goes behind and the islet comes on, as a headland does: an edge of
// evening haze travels across the frame, never two paintings at once.
const farShore=()=>clamp((leftEdge()+frameWidth()/2-1380)/420,0,1);
let shoreWipe;
function harbourBed(){
 const l=leftEdge(),t=scrollYpx,u0=farShore();
 if(u0>0&&u0<1&&t<720&&art.harbourGraves?.naturalWidth){
   const fw=frameWidth(),img=art.harbourGraves,e=lerp(fw+40,-360,smooth01(u0));
   shoreWipe??=document.createElement('canvas');shoreWipe.width=fw;shoreWipe.height=H;
   const q=shoreWipe.getContext('2d');q.imageSmoothingEnabled=true;q.drawImage(img,-20-l*.03,-t,img.naturalWidth*townK,img.naturalHeight*townK);
   q.globalCompositeOperation='destination-in';const m=q.createLinearGradient(e,0,e+320,0);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'#000');q.fillStyle=m;q.fillRect(0,0,fw,H);
   g.drawImage(shoreWipe,0,0);
   const haze=g.createLinearGradient(e-180,0,e+500,0);haze.addColorStop(0,'rgba(92,62,110,0)');haze.addColorStop(.5,'rgba(92,62,110,.5)');haze.addColorStop(1,'rgba(92,62,110,0)');
   g.save();g.beginPath();g.rect(0,-t,fw,470);g.clip();g.fillStyle=haze;g.fillRect(0,0,fw,H);g.restore()
 }
 // The night ferry, going over to the Bell with its lamps lit.
 const f=art.nightFerry;if(f&&t<520){
   const u=(T*.011+.35)%1,s=.17,x=lerp(1400,-460,u),y=476-t+Math.sin(T*.8)*1.5;
   g.imageSmoothingEnabled=true;g.drawImage(f,x,y-690*s,2172*s,724*s);
   for(let i=0;i<9;i++){g.fillStyle='rgba(255,200,110,.30)';g.fillRect(Math.round(x+(600+i*120)*s),Math.round(y+4+(i*7)%5),9,1)}
   g.fillStyle='rgba(226,240,255,.5)';for(let i=0;i<5;i++)g.fillRect(Math.round(x+2050*s+i*14),Math.round(y+2+i%2),10,1);g.imageSmoothingEnabled=false
 }
 const top=664-t;if(top>H+70)return;
 const q=g.createLinearGradient(0,596-t,0,712-t);q.addColorStop(0,'rgba(5,30,44,0)');q.addColorStop(1,'#051e2c');g.fillStyle=q;g.fillRect(0,596-t,frameWidth(),H*2);
 for(const [key,x] of [['choirDrowned3',1190],['choirDrowned2',-70]]){
   const img=deepPic(key),u=Math.round(x-l*.94);if(!img||u>frameWidth()||u<-1440)continue;
   g.drawImage(img,u,top);
   if(key==='choirDrowned2'){
     const near=Math.hypot(hero.x-l-u-640,hero.y-t-top-300),shy=pennies()==='took'?0:pennies()==='left'?1:clamp((near-250)/300,0,1);
     harbourLamps=lerp(harbourLamps,shy,.04);if(harbourLamps>.03){g.save();g.globalAlpha=harbourLamps;litHouses(u,top,720/887);g.restore()}
   }
 }
}
let harbourLamps=1;
function crossingPennies(){
 const j=arc.journey;
 if(pennies()){say([[localHero(),pennies()==='left'?'Mine’s still there. Somebody’s turned it face up.':'There’s nothing in it now.']]);return}
 askLiria('The fountain','A bowl full of pennies, green and brown, a long way down. One for every crossing.',[
   ['Leave a penny',()=>{if(coins<1)return;coins--;j.pennies='left';beep('coin');say([[localHero(),which==='celia'?'For the sea.':'For whoever’s counting.']])}],
   ['Take them',()=>{j.pennies='took';coins+=9;beep('coin');prize('Crossing pennies  +9 G')}]
 ])
}
paintedRoom('harbourCrossing',{plates:[],name:'Harbour Crossing',label:'Harbour Crossing',
 wide:2560,height:1420,floor:1404,s:560,water:'harbourOpen',chart:[-10,9,3,1],seams:false,
 // At the surface the frame holds still. Diving takes it down with her.
 eye:p=>p.y-Math.max(0,p.y-640),
 // Far shore: the ferry bell first, then the islet as you swim west to east.
 // They hardly move, as far things do, and one gives way to the other.
 backdrops:[
   {key:'harbourBell',x:-20,y:0,s:townK,par:.03,parY:1,alpha:()=>1},
   {key:'harbourGraves',x:-20,y:0,s:townK,par:.03,parY:1,alpha:()=>farShore()>=1?1:0}
 ],
 ground:[],behind:()=>harbourBed(),
 doors:[
   {x:1280,y:580,n:'The Water Side',tag:'stair',wet:true,r:110,vr:90,when:()=>hero.y<700,go:()=>enterPainted('waterside',836,884,1)},
   {x:2150,y:1230,n:'The fountain',tag:'vow',wet:true,r:150,vr:170,go:()=>crossingPennies()}
 ],
 paint(){
   // A lamp on a pile, where the steps of Calle Lucero come down to the water.
   const k=art.breakKit,l=leftEdge(),t=scrollYpx;if(k){const c0=castCut.breakKit[3];g.imageSmoothingEnabled=true;g.drawImage(k,...c0,1280-c0[2]*.25-l,600-c0[3]*.5-t,c0[2]*.5,c0[3]*.5);g.imageSmoothingEnabled=false}
   lampPool(1280,414,120,.34)
 },
 west:{go:()=>arrive('lowerBell',255,584,1),label:'The Lower Bell'},
 east:{go:()=>toBreakwaterFoot(),label:'The Breakwater'},
 entry:{west:[90,610],east:[2470,610]}
});
// The Lower Bell stands on piles over the same water. A ladder hangs off the
// front of its deck.
townMark('lowerBell',()=>kitPiece('breakKit',[854,63,212,385],232,586,.3));
function toBreakwaterFoot(){
 const high=tideHigh();
 arrive('breakwater',70,high?650:690,1)
}
passageBook.addNode('harbourCrossing',[-10,9,3,1]);
passageBook.addEdges((edges,heard)=>{
 if(heard('harbourCrossing')||heard('breakwater'))edges.push(['harbourCrossing','lowerBell'],['breakwater','harbourCrossing'])
});
passageBook.addTurns('harbourCrossing',{lowerBell:'Swim west and climb out under the Lower Bell.',breakwater:'Swim east to the foot of the breakwater.'});
passageBook.addTurns('lowerBell',{harbourCrossing:'Climb down the ladder in the deck.'});

// The Breakwater: the sea wall from the last arch of the Covered Stairs to
// Fort Serein, the way you walk to the fort. One painting with two tides. At low water the boats lie on
// the mud and the wall can be walked. At high water the surf comes over and
// you swim the surge. Drawn at 1:1: its gatehouse door already fits Celia.
// The chapel is let into the wall: its doorstep lies a stride below the walk.
const chapelStep=[[0,130,462],[126,356,520],[350,1774,462]];
const wallLow=[...chapelStep,[290,600,612],[860,1170,600],[1360,1610,625],[0,1774,690]];
const wallHigh=[...chapelStep,[180,420,560],[560,830,545],[900,1150,560]];
const wallTides=[[[0,1774,875],...wallLow],[[0,1774,875],...wallHigh]];
const surge={at:0,x:0,show:-1};
// The sheet paints each wave on a block of its own. The sea wall is already
// there, so only the water is used, and its cut side is melted into the spray.
const surgeCut=[[43,163,425,106],[555,56,425,212],[40,447,431,166],[553,395,430,216],[40,848,431,78],[549,892,438,36]];
const surgeArt=[];
function surgeFrame(i){
 if(surgeArt[i])return surgeArt[i];
 const img=art.surgeSheet,c0=surgeCut[i];if(!img?.naturalWidth)return null;
 const cv=document.createElement('canvas');cv.width=c0[2];cv.height=c0[3];const q=cv.getContext('2d');q.drawImage(img,...c0,0,0,c0[2],c0[3]);
 q.globalCompositeOperation='destination-in';const m=q.createLinearGradient(0,0,c0[2],0);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(.2,'#000');m.addColorStop(.95,'#000');m.addColorStop(1,'rgba(0,0,0,.2)');q.fillStyle=m;q.fillRect(0,0,c0[2],c0[3]);
 return surgeArt[i]=cv
}
const tideLevel=t=>Math.round(lerp(905,590,smooth01((t-.25)/.5)));
paintedRoom('breakwater',{name:'The Breakwater',label:'Breakwater',
 plates:[['breakLow',0]],chart:[3,9,2,1],s:905,floor:875,water:'stormLight',
 ground:wallLow,
 start:{x:80,y:462},
 risers:[[132,462,520],[350,462,520]],
 // The walk goes back through the last arch. At the foot of the wall the
 // same end is the harbour.
 west:{go:()=>hero.wet||hero.y>560?arrive('harbourCrossing',2470,610,-1):inStory()?enterPainted('coveredStairs4',118,470,1):arrive('liria',1147,584,-1),
   label:()=>hero.wet||hero.y>560?'The harbour':inStory()?'The Last Arch':'Santa Liria'},
 east:{go:()=>arrive('saltPans',140,610),label:'Fort Serein'},
 entry:{west:[70,462],east:[1700,462]},
 doors:[
   {x:1020,y:690,n:'Climb the wall ladder',tag:'ladder',wet:true,link:[1020,462,1]},
   {x:1608,y:690,n:'Climb the wall ladder',tag:'ladder',wet:true,link:[1608,462,1]},
   {x:1020,y:462,n:'Down the ladder',tag:'ladder',when:()=>!tideHigh(),link:[1020,690,1]},
   {x:1300,y:462,n:'The warning bell',tag:'lamp',go:()=>say([['The warning bell',tideHigh()?'Wet to the clapper. It rings by itself when the big ones come over.':'Dry now. Someone has tied the clapper so the wind can’t ring it.']])},
   // Lio's key: the bakers' way to the scales, over the heads of the watch.
   {x:262,y:520,n:()=>flags.bakeryKey?'Baker’s stair':'The wall chapel',tag:'door',go:()=>flags.bakeryKey?bakerStair():
     say([['The wall chapel','Locked. Flour in the keyhole. On the step, a row of salt-stiff gloves, one of each. The guards leave them for the ones who went in.']])}
 ],
 step(p,dt){
   const t=harbourTide(),high=t>=.5;
   rooms.breakwater.platforms=wallTides[+high];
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
   const pic=surgeFrame(clamp(Math.floor(surge.show/1.3*6),0,5)),k=.62;if(!pic)return;
   const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;
   g.drawImage(pic,Math.round(surge.x-pic.width*k/2),Math.round(467-pic.height*k),Math.round(pic.width*k),Math.round(pic.height*k));
   g.imageSmoothingEnabled=smooth
 }
});
lifeFor('breakwater',{
 gulls:[[700,462,1],[1480,462,-1],[540,600,1]],
 seals:[[1220,672,()=>!tideHigh()]]
});
// Fort Serein's west gate opens onto the end of the wall.
rooms.saltPans.west='breakwater';
passageBook.addNode('breakwater',[3,9,2,1]);
passageBook.addEdges((edges,heard)=>edges.push(['coveredStairs4','breakwater'],['breakwater','saltPans']));
passageBook.addTurns('breakwater',{coveredStairs4:'Walk west to the chapel and back down through the arch.',harbourCrossing:'Drop off the wall and swim west.',saltPans:'Walk east to the end of the wall and the fort gate.'});
passageBook.addTurns('coveredStairs4',{breakwater:'Climb the steps under the last arch.'});
passageBook.addTurns('saltPans',{breakwater:'Go out by the west gate.'});
