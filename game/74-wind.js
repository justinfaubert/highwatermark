// A breeze works inland from the bay. Sample it in the landscape's
// coordinates so the hems, leaves and plumes agree even as the lens pans.
function seaBreeze(x,t=T){
 const q=t*.92+x*.003;
 return .33+.56*(.5+.5*Math.sin(q))**3+.11*Math.sin(q*2.78+t*.34)
}

// Two real resting places per bird. The first fisher leads the run up
// to the moss shelf, one watches the ford, another keeps the last road.
// On the tiles a pair of martins can show the way west to the rain wheel.
// Home x, feet, second x, feet, lift, flight duration, initial facing.
const roosts={
 wood:[[819,627,1264,506,118,1.19,-1],[2029,347,2464,515,127,1.42,1],
   [2785,420,3427,421,141,1.48,1],[2981,573,3227,534,78,.74,-1],
   [9600,628,10690,415,238,2.35,-1]],
 roofs:[[593,958,1050,831,111,.97,-1],[937,831,1397,707,125,1.31,-1],
   [1192,279,909,420,119,1.1,-1],[857,420,507,517,111,.98,-1],
   [1938,740,2388,874,98,1.12,1],[2222,433,2424,490,94,.79,-1],
   [2730,188,2376,489,162,1.26,-1],[2815,188,2477,491,121,1.36,1]]
};
// Store only the signed launch times. Zero means still home, positive
// outbound, negative returning. Old saves need no migration.
function roostClock(birds){
 const r=hero.roost;
 return r?.place===place&&Array.isArray(r.at)&&r.at.length===birds.length&&
   r.at.every(n=>Number.isFinite(n)&&abs(n)<=local+.22)?r.at:null
}
// If a walker stops on the bank, become a third perch. The bird can
// leave at any point on the approach, without jumping to a preset spot.
function onWrist(v){
 const q=clamp((local-v.at-.59)/.54,0,1),k=q*q*(3-2*q);
 const x=lerp(v.x,v.hand,k),y=lerp(v.y,v.top,k)-q*(1-q)*149;
 const pose=q<=0?-2:q<1?Math.floor(q*22)%10:Math.sin(local*4)>.8?-2:-1;
 return [x,y,-v.dir,pose]
}
function offerPerch(i,x,y,stamp){
 const r=hero.roost,v=r.visit;
 const still=hero.ground&&!hero.attack&&!hero.fire&&!hero.charging&&!guarding(hero)&&abs(hero.vx)<4&&!hero.dash&&!hero.pivot&&!hero.grip&&
    !any('left','right','jump','dash','down','up');
 const gap=(x-hero.x)*hero.face;
 if(v?.i===i){
   const age=local-v.at;
   if(still&&age<3.69){
     if(age>=1.18&&!v.lit){v.lit=true;recordNote('perch');SFX.play('fisher',{x:v.dir*.19})}
     return true
   }
   const [a,b]=onWrist(v);
   r.visit=null;
   if(age>.59||!still){
     r.from={i,x:a,y:b};
     r.at[i]=(stamp>0?-1:1)*local;
     return true
   }
 }else if(!v&&still&&hero.gait?.still>.52&&gap>=63&&gap<195&&abs(hero.y-y)<5){
   r.visit={i,at:local,x,y,dir:hero.face,hand:hero.x+hero.face*57,top:hero.y-(which==='celia'?57:51)};
   return true
 }
 return false
}
function windwardStep(dt){
 const birds=roosts[place];
 let at=local>dt?roostClock(birds):null;
 if(!at)hero.roost={place,at:at=birds.map(()=>0)};
 const j=arc.journey;
 const tesa=onRoofs()&&onDuty(j)&&j.met?tesaRoute(j):null;
 const near=(p,x,y,d)=>abs(p.x-x)<d&&p.y-y<120&&p.y-y> -153;
 for(let i=0;i<birds.length;i++){
   const [x,y,u,v,,span]=birds[i],last=at[i],out=last>0,age=local-abs(last);
   if(last&&age<span+.18)continue;
   const a=out?u:x,b=out?v:y;
   if(hero.roost.from?.i===i)hero.roost.from=null;
   if(inWood()&&offerPerch(i,a,b,last))continue;
   const walk=inWood()&&(hero.strolling||abs(hero.vx)<50)&&!hero.dash&&abs(hero.vx)<208;
   const ring=onRoofs()&&i>=6&&T-j.strokeAt<.075;
   if(ring||near(hero,a,b,hero.dash?248:walk?58:94+abs(hero.vx)*.28)||tesa&&near(tesa,a,b,125)||
       out&&age>span+3+i*.14&&!near(hero,u,v,205)&&!near(hero,x,y,274)&&!near(tesa||hero,x,y,206)){
     at[i]=(out?-1:1)*(local+.065+i%3*.051);
     if(!ring&&abs(hero.x-a)<473&&abs(hero.y-b)<318)
       SFX.play('wings',{x:clamp((a-leftEdge())*2/frameWidth()-1,-1,1)})
   }
 }
}

// The two species share a skeleton. Cobalt kingfishers with a long bill
// and cinnamon breast in the wood, pale rose martins in the upper ward.
const birdInks=[
 ['#100e2a','#192865','#15499e','#007aa7','#0cc0bf','#96fcda','#b63434','#f37f27','#ffcd5d','#fff7ce'],
 ['#1d143b','#482250','#80325c','#be4a62','#ef796d','#ffbe83','#914372','#e99395','#ffddb0','#fff9de']
];
const perchPlumes=[
 '          0000000',
 '       00034554530',
 '       023432244510',
 '        0111900110000',
 '        009900030666000',
 '       0220999810000000',
 '     000443066870',
 '    0234344177780',
 '   03415221178880',
 '  023114421168990',
 ' 012244221166890',
 '011323166677880',
 '01120000777880',
 '0000    00000',
 '        07 07',
 '        076076'
];
const wingBody=[
 '                0000000',
 '              0024455440',
 '           00023332229000000',
 '        0003443421010012666600',
 '00000000454544310999800000000',
 '012344432221167778970',
 '0001144411667778890',
 '  0000000006677700',
 '           00000'
];
// Elbow and tip positions relative to the shoulder. The primaries fold
// on the upstroke, then fan out as the wing beats down through the air.
const wingPaths=[
 [-1,-8,-7,-14],[-3,-7,-12,-12],[-6,-4,-15,-5],[-6,1,-16,4],
 [-4,5,-13,10],[-1,6,-7,13],[-2,3,-10,8],[-4,0,-12,2],
 [-4,-4,-10,-1],[-3,-6,-6,-6]
];
const roostPaint=[];
function birdCell(kind,pose){
 const tile=document.createElement('canvas'),p=tile.getContext('2d'),pal=birdInks[kind];
 tile.width=42;tile.height=38;
 const put=(x,y,k)=>{p.fillStyle=pal[k];p.fillRect(x,y,1,1)};
 const rows=pose<0?perchPlumes:wingBody;
 // The far wing lifts above the shoulder even in the glide.
 if(pose>=0){
   const [a,b,u,v]=wingPaths[pose];
   for(let i=0;i<=14;i++){
     const s=i/14,n=2*s*(1-s),x=21-a*n-.82*u*s*s-2*s,y=19+.84*(b*n+v*s*s)-4*s;
     for(let j=0;j<=1+7*(1-s);j++)put(Math.round(x-j),Math.round(y),j===0?3:j<3?2:1)
   }
 }
 // A short bill and long divided tail on the town birds.
 if(kind){
   const fly=pose>=0;
   for(let i=0;i<7;i++){
     const x=(fly?9:13)-i,y=fly?20:16+Math.floor(i*.41);
     put(x,y,0);put(x,y+1,3);put(x,y+2,0);put(x,y+3,1)
   }
 }
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   if(rows[j][i]===' '||kind&&i>(pose<0?19:24))continue;
   let k=+rows[j][i];
   if(pose===-2&&k===9&&j===3)k=1;
   put(i+(pose<0?11:6),j+(pose<0?6:16),k)
 }
 if(pose>=0){
   const [a,b,u,v]=wingPaths[pose];
   for(let i=0;i<=16;i++){
     const s=i/16,m=s*s,n=2*s*(1-s),x=a*n+u*m,y=b*n+v*m;
     const w=1+Math.floor(5*(1-s)+Math.sin(s*3)*2);
     for(let j=0;j<w;j++){
       const k=j===0?5:j===1?4:j===w-1?0:j>2?2:3;
       put(Math.round(19+x-j),Math.round(20+y+j*.32),k)
     }
   }
 }
 return tile
}
function birdFlight(b,i,stamp){
 const [x,y,u,v,lift,span,d]=b,back=stamp<0;
 const age=local-abs(stamp),q=stamp?clamp(age/span,0,1):0;
 const f=q*q*(3-2*q),h=back?1-f:f;
 const air=q>0&&q<1,west=(u<x)!==back;
 const flutter=local*(4.3+.18*(i%3))+i*3.72;
 const beat=flutter%1;
 const lean=stamp&&age<0?2:0;
 const hop=local*.56+i*5.89;
 const rest=air?0:Math.max(0,Math.sin(hop*4)-.92)*14;
 const prev=hero.roost?.from;
 const leave=prev?.i===i;
 const a=leave?lerp(prev.x,back?x:u,f):lerp(x,u,h);
 const z=(leave?lerp(prev.y,back?y:v,f):lerp(y,v,h))-4*q*(1-q)*(lift+4*Math.sin(6.283*beat))+lean+rest;
 const face=air||lean?(west?-1:1):h===1?-d:d;
 const frame=air?(q>.43&&q<.69?1:Math.floor(beat*10)):Math.sin(hop*3)>.989?-2:-1;
 return [a,z,face,frame]
}
function paintRoosts(){
 const birds=roosts[place],at=roostClock(birds),kind=Number(onRoofs());
 const left=leftEdge();
 g.save();g.imageSmoothingEnabled=false;
 for(let i=0;i<birds.length;i++){
   const visit=hero.roost?.visit;
   const [x,y,face,pose]=visit?.i===i?onWrist(visit):birdFlight(birds[i],i,at?.[i]||0);
   if(inWood()?x<forestLeft()-52||x>forestLeft()+forestWidth()+52:x<left-52||x>left+frameWidth()+52||y<scrollYpx-32||y>scrollYpx+H+49)continue;
   const key=12*kind+pose+2;
   const cell=roostPaint[key]??=birdCell(kind,pose);
   g.save();g.translate(Math.round(x),Math.round(y));g.scale(face*2,2);
   if(pose<0){
     g.fillStyle='#08051da6';g.fillRect(-8,-1,13,2)
   }
   g.drawImage(cell,-21,-22);g.restore()
 }
 g.restore()
}
