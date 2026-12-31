// Each reach spans four classic screens. The walking tops, grab edges and
// climbing lines here are also the silhouettes used by the painter.
const onChoir=()=>place==='lowChoir';
const reaches=['Widows’ Road','The Little Mouths','Morrow Chapel','The Jaw',
 'The Brass Orchard','Windward','The Choir Stall','Sunken Weights',
 'The Houses of Sleep','Black Vein','The Long Ear','East Lantern'];
const strata=['Spires','Shallows','Choir','Ossuary','The Sleeper'];
const choirLines=[],choirTops=[],choirJets=[],choirStone=[],choirBrood=[],choirBeds=[],choirBells=[],choirGather=[];
const choirSpan=3840,choirWidth=choirSpan*reaches.length;
const choirBand=y=>y<surface?0:y<2150?1:y<3400?2:y<4600?3:4;
const reachAt=x=>clamp(Math.floor(x/choirSpan),0,11);
const choirBook=()=>arc.journey.choir;
const choirSlain=id=>!!choirBook()?.gone[id];
const choirBreath=()=>choirBook()?.breath??1;
const choirGlass=()=>worn('tideglass');
const choirCrossing=()=>Math.sin((arc.journey.home.t-10)*rad/240);
const choirLevel=()=>1260+126*choirCrossing();
const dryChapel=()=>surface>1318;
const deepPulse=()=>Math.sin(T*rad/40);
const choirWall=[12260,3795,12340,4305,'shell'];
const choirGate=[23680,2230,23860,3080,'sieve'];
const stillEye=[32130,5220];
// Twelve different cuts through the lower masonry. The central aisle
// alternates high and low. These are solid on all sides including the soffit.
const soundings=[
 [[830,3540,1840,255],[2090,2550,2220,510],[2690,4210,3010,995],[450,4700,990,180]],
 [[180,4100,1300,235],[1710,3280,2070,1340],[2570,1760,3310,210],[2920,3660,365,630]],
 [[730,2340,1020,190],[1380,3630,190,1090],[2110,4490,1500,225],[2980,3180,245,670]],
 [[740,3530,1150,265],[740,4305,1150,225],[1770,3740,165,660],[2600,2420,310,690],[2660,4520,210,620]],
 [[950,2040,240,620],[390,3750,870,200],[1840,3200,215,1120],[2370,4270,290,950],[2940,3590,235,930]],
 [[75,3990,1090,230],[1270,2060,430,980],[1940,3110,600,235],[2590,3800,980,260],[3150,4520,215,590]],
 [[640,1790,1040,440],[640,3080,1550,240],[1380,4090,300,1540],[2430,3760,1080,180],[2910,4790,900,240]],
 [[715,2970,150,950],[1190,3640,170,1030],[1630,2440,810,170],[2330,3110,240,1290],[3010,4200,220,710]],
 [[220,1760,1580,210],[720,3420,1190,190],[2530,2320,225,700],[2690,3900,490,1020]],
 [[260,4020,430,870],[930,2740,300,1440],[1870,2220,145,840],[2610,3200,230,1600],[3150,4080,680,180]],
 [[320,2050,870,275],[1180,3630,160,1400],[2100,2910,550,225],[2290,3930,830,265],[3490,4190,145,1080]],
 [[20,3210,1690,220],[660,4210,1320,220],[1800,2290,210,765],[2390,3540,240,1360],[3070,4490,340,640]]
];
// Foot position at each fixed landing. Alternating lee shores, high
// crossings and double throws. The third reach carries the chapel stair.
const spireHeights=[
 [1010,819,618,914,1110],[870,614,790,528,960],[1060,862,611,425,815],
 [1021,1164,809,589,870],[760,483,850,1090,828],[680,924,610,440,724],
 [1020,720,941,1148,935],[685,458,708,446,903],[1140,970,710,544,836],
 [914,575,825,1162,798],[601,834,481,704,944],[1036,793,572,741,935]
];
const bellStations=[
 [1375,2030],[4560,3535],[6880,4760],[9240,3070],[11720,4720],[12880,4050],
 [16020,4300],[18250,2920],[20340,4490],[22920,3580],[25550,4720],
 [27850,1990],[29650,4840],[31750,4160],[34370,4870],[36240,3650],
 [38400,5050],[40550,3410],[42550,4660],[45430,3910]
];
function layLowSea(){
 const creature=(kind,x,y,id='b'+choirBrood.length)=>choirBrood.push({kind,x,y,id});
 for(let i=0;i<12;i++){
   const x=i*choirSpan,ys=spireHeights[i],jet=x+1060+(i%3)*35;
   const top=(at,y,width,kind)=>choirTops.push([x+at-width/2,x+at+width/2,y,kind]);
   top(250,ys[0],i?408:500,i%4);
   top(805,ys[1],246,(i+1)%4);
   top(1850,ys[2],i===2?394:426,i%2?0:1);
   top(2400,ys[3],224,2);top(3410,ys[4],406,(i+3)%4);
   if(i===2)top(2530,1265,252,0);
   if([1,4,7,10].includes(i)){
     top(3010,332,187,2);choirLines.push([x+2105,168,409,0])
   }
   if(i===11)top(3750,745,180,1);
   // A runner can throw straight to the next cap. A diver can come up
   // near either hawser, recover, and climb to the high road.
   for(const [j,cap] of [[jet,Math.min(347,ys[2]-190)],[x+2580,Math.min(408,ys[3]-160)]]){
     choirJets.push(j);choirLines.push([j+312,cap,Math.min(792,1050-cap),0])
   }
   if(i&&ys[0]+ys[4]<1920)choirLines.push([x-82,363,633,0]);
   for(const [a,b,c,d] of soundings[i])choirStone.push([x+a,b,x+a+c,b+d,'bone']);
   // The first reach has a clear dive before the salt fish arrive.
   creature('ray',x+1040,1500);
   creature('psalter',x+1770,1820);
   if(i!==5&&i!==6)creature('weaver',x+1670,2770,'lane'+i);
   creature('shroud',x+(i?2610:2405),i%2?3450:2730);
   creature('lamp',x+3500,i%2?4470:3660);
   if(i!==3)creature('bonewright',x+550,i%2?1960:3980);
   creature(i%3?'pike':'ray',x+3140,1820);
   if(i)creature(i%3?'shroud':'lamp',x+2020,5100);
   choirBeds.push([x+2850,1790],[x+1740,3140]);
   const yieldAt=(a,b,type,n=1)=>choirGather.push({x:x+a,y:b,type,n,id:'s'+choirGather.length});
   yieldAt(805,ys[1]-55,0);
   yieldAt(2850,1730,0,2);yieldAt(1740,3090,1);
   yieldAt(3320-i%3*380,5420,2,2);
   const purse=i%3===0?3:4;
   yieldAt(purse===3?2400:3410,ys[purse]-66,3,8+i%4*2)
 }
 creature('bonewright',12090,4060,'mason');
 creature('choirmaster',22800,2770,'master');
 creature('psalter',6620,2660);creature('psalter',6800,2830);creature('psalter',7060,2620);
 for(const [x,y] of [[14910,2810],[15095,2600],[26700,3740],[27510,3300],
     [35000,3310],[37070,3910],[40810,2390],[41040,2670]])creature('shroud',x,y);
 choirStone.push(choirWall,choirGate);cutChannels();
 for(const [x,y] of bellStations)choirBells.push({x,y,id:choirBells.length});
 // Keep bearings clear when the air bell sits alongside a buttress.
 for(const o of [...choirBells,...choirGather,...choirBrood]){
   if(o.id==='mason'||o.id===5)continue;
   for(let n=0;n<6;n++){
     const wall=choirStone.find(([a,b,c,d])=>o.x>a-130&&o.x<c+130&&o.y>b-125&&o.y<d+125);
     if(!wall)break;
     const [a,b,c,d]=wall;
     if(c-a>d-b)o.y=o.y<(b+d)/2?b-160:d+160;
     else o.x=o.x<(a+c)/2?a-172:c+172
   }
 }
}
layLowSea();
// The outlet sits on top of any rib crossing its line. The pump cannot
// draw a swimmer into the underside of the same stone it stands on.
const choirJetBed=new Map(choirJets.map(x=>[x,choirStone.reduce((bed,[l,t,r])=>
  x>l-48&&x<r+48?Math.min(bed,t):bed,2335)]));
rooms.lowChoir={name:'The Low Choir',wide:choirWidth,height:5760,s:1260,floor:5660,ledges:[],platforms:choirTops};
arcRooms.lowChoir=true;
function choirCamera(dt=0){
 const p=hero,focus=p.x-480+clamp(p.vx*.22,-172,172);
 const axis=p.y-(p.wet?411:450)+clamp(p.vy*.159,-174,149);
 const s=dt?1-Math.exp(-dt*7.8):1;
 trackX=clamp(clamp(lerp(trackX,focus,s),p.x-722,p.x-238),0,choirWidth-W);
 trackY=clamp(clamp(lerp(trackY,axis,s),p.y-600,p.y-211),0,5040);
 cam=snap(trackX);scrollYpx=snap(trackY)
}
function choirJet(p){
 if(p.y<surface-145||p.y>2335)return null;
 return choirJets.find(x=>abs(x-p.x)<180&&p.y<choirJetBed.get(x))??null
}
function choirFlow(x,y){
 const r=reachAt(x),k=choirBook(),q=x-r*choirSpan;
 const pulse=deepPulse(),d=settle01((y-1300)/3600);
 let u=54*pulse+28*Math.cos(T*.8+y*.007),v=pulse*(18+61*d);
 const j=choirJet({x,y});
 if(j!=null){
   const dx=j-x,f=Math.exp(-dx*dx/8420)*settle01((2320-y)/441);
   u+=dx*f*.95;v-=f*402
 }
 if(!choirSlain('lane'+r)&&r!==5&&r!==6){
   const h=2780+Math.sin(q*.001636)*178,m=settle01(Math.min(q,3840-q)/447);
   const drive=Math.exp(-(((y-h)/244)**2))*m;
   u+=drive*436;v+=drive*(clamp((h-y)*1.24,-119,119)+95*Math.cos(q*.001636))
 }
 // The quiet bypass behind the pipes and a fast homebound bottom stream.
 if(x>20600&&x<25200){
   const lane=Math.exp(-(((y-3500)/106)**2));
   u+=lane*614;v+=lane*clamp((3500-y)*2,-155,155)
 }
 // Loose lanterns reveal the path of the eastbound express.
 if(k.wind&&y>surface&&y<2100)u+=settle01((2050-y)/350)*186;
 const deep=settle01((y-4870)/430);
 u-=deep*(k.tuned?340:178);
 for(const [cx,cy,sign] of whirlPools){
   const dx=cx-x,dy=cy-y;if(abs(dx)>650||abs(dy)>650)continue;
   const spin=sign*1.46*Math.exp(-(dx*dx+dy*dy)/131000);
   u-=dy*spin;v+=dx*spin
 }
 // The last arch breaks the current. Let a tired swimmer work back to the door.
 if(x>44400&&abs(y-2640)<650){const lee=1-.93*settle01((x-44400)/430)*settle01((650-abs(y-2640))/343);u*=lee;v*=lee}
 const lift=pumpCurrent(k,x,y);
 if(lift){v-=lift*793;u*=1-.87*lift}
 return [u,v]
}
const whirlPools=[[5280,2060,1],[14460,3030,-1],[25600,1550,1],[32980,4520,-1],[43340,2560,1]];
function choirCrackle(x,y){
 let cover=0;
 for(const [a,b] of choirBeds){
   if(abs(x-a)>560||abs(y-b)>560)continue;
   cover=Math.max(cover,settle01((560-dist(x-a,y-b))/320)*settle01(.5+Math.sin(T*1.63+a)*1.8))
 }
 return cover
}
const choirShrimp=(x,y)=>choirCrackle(x,y)>.35;
function choirSlide(p,hor,ver){
 if(p.ground||p.wet||p.grip||p.vine||p.attack||p.fire||p.toll||p.hurt||!hor||p.dash||p.kickLock||p.vy<0||ver>0||p.releaseEdge)return;
 for(const [a,b,y] of choirTops){
   if(p.y<y+30||p.y>y+430)continue;
   const x=(a+b)/2,dx=(x-p.x)*hor;
   if(dx<28||dx>73)continue;
   p.wall=p.wallDir=-hor;p.wallTime=.12;p.kickFloat=p.tuck=0;
   p.x=x-hor*67;p.vx=0;p.vy=Math.min(114,p.vy);break
 }
}
const solidChoir=b=>b[4]==='sluice'?!mainOpen(b[5]):b===choirWall?!choirBook().cracked:b!==choirGate||!choirSlain('master');
function choirBlocks(p,oldX,oldY){
 if(!p.wet)return;
 const half=p.h*.5;
 for(const block of choirStone){
   const [l,t,r,b]=block;
   if(p.x<l-48||p.x>r+48||p.y-half<t-39||p.y-half>b+39||!solidChoir(block))continue;
   // Resolve against the entry face, so kicking across a corner doesn't
   // glue a boot to the long side or lose its tangential velocity.
   const y=p.y-half;
   if(oldX<=l-48||oldX>=r+48||(oldY-half>t-39&&oldY-half<b+39&&Math.min(p.x-l+48,r+48-p.x)<Math.min(y-t+39,b+39-y))){
     const side=p.x<(l+r)*.5?-1:1;
     p.x=side<0?l-48:r+48;p.pushDir=side;
     if(p.vx*side<0)p.vx=0
   }else{
     const side=y<(t+b)/2?-1:1;
     p.y=(side<0?t-39:b+39)+half;if(p.vy*side<0)p.vy=0
   }
   p.dash=0
 }
}
function breakChoirWall(x,y,ox=x,oy=y){
 const k=choirBook();
 if(k.cracked||dist(12300-x,4050-y)>340||ox!==x&&(12300-ox)*(x-ox)<0)return false;
 k.cracked=true;shake=8;burst(12300,4050,51,cream,320);SFX.hydro?.('bone');recordNote('airRoom');return true
}
