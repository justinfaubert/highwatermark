// Simulation only. Enemy movement and loot have separate streams, so a detour
// with extra enemy spawns cannot reroll an otherwise identical sequence of drops.
let runRandom;
function seedRun(seed=Math.floor(Math.random()*4294967296)){
 runRandom={motion:seed>>>0,drops:(seed^0x9e3779b9)>>>0}
}
function rollRun(stream){
 // Mulberry32. Store the accumulator, including zero, in the register.
 let n=runRandom[stream]=(runRandom[stream]+0x6d2b79f5)>>>0;
 n=Math.imul(n^(n>>>15),n|1);
 n^=n+Math.imul(n^(n>>>7),n|61);
 return ((n^(n>>>14))>>>0)/4294967296
}

const maxSaveBytes=1024*1024;
// Rooms are re-cut between builds. A save from an older cut opens in the new
// room at the nearest place that still exists.
const roomCut=34;
function refitRoom(s){
 const p=s.hero,room=rooms[s.place],w=s.water,wide=room.wide||W;
 if(p&&typeof p==='object'){
   if(Number.isFinite(p.x))p.x=Math.min(p.x,wide-33);
   if(p.grip&&!banks(s.place).some(([x,y,f])=>x===p.grip.x&&y===p.grip.y&&f===p.grip.face))p.grip=null
 }
 const count=(s.place==='roof'?170:Math.ceil(wide/4))+1;
 for(const k of ['heights','velocity'])if(Array.isArray(w?.[k])&&w[k].length!==count)w[k]=Array(count).fill(0)
}
function snapshot(){
 const water={surface,wakeField,heights:Array.from(heights.subarray(0,R+1)),velocity:Array.from(velocity.subarray(0,R+1))};
 // A piercing shot remembers its targets by index, never by object identity
 // across the wire. Restore the references once, against the resumed list.
 return JSON.stringify({version:2,cut:roomCut,landfall:landfall.record(),plumb:plumbRecord(),windRoad:true,random:runRandom,route,selected,place,hero,flags,arc:sector()?arc:{},coins,caught,deathCount,
   T,elapsed,local,clearTime,visited,comboLeft,comboHits,cam,trackX,scrollYpx,trackY,
   list,loot,shots:shots.map(b=>b.hit?{...b,hit:b.hit.map(e=>list.indexOf(e))}:b),
   water,pulse,clearing,chargeGate,tip,tipTime,toast,toastTime})
}

// The file picker and local saves share this boundary. Parse, upgrade and
// validate the whole record before changing any active game or browser slot.
function decodeRun(raw){
 const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
 const array=(v,limit,check)=>Array.isArray(v)&&v.length<=limit&&v.every(check);
 const numbers=(v,...keys)=>object(v)&&keys.every(k=>Number.isFinite(v[k]));
 const uint=v=>Number.isInteger(v)&&v>=0&&v<=0xffffffff;
 const room=id=>typeof id==='string'&&Object.hasOwn(rooms,id)&&id!=='watch';
 const vec=v=>array(v,2,Number.isFinite)&&v.length===2;
 const index=(i,a)=>uint(i)&&i<a.length;
 function sane(v,depth=0){
   if(depth>24)return false;
   if(typeof v==='number')return Number.isFinite(v)&&Math.abs(v)<=Number.MAX_SAFE_INTEGER;
   if(typeof v==='string')return v.length<=4096;
   if(!v||typeof v!=='object')return true;
   return Object.keys(v).every(k=>!Object.hasOwn(Object.prototype,k)&&k!=='prototype'&&sane(v[k],depth+1))
 }
 if(!raw||raw.length>maxSaveBytes)return null;
 let s;
 try{s=JSON.parse(raw)}catch{return null}
 if(!object(s)||!sane(s)||![0,1,3,4].includes(s.route)||![0,1].includes(s.selected)||
    !room(s.place)||!!arcRooms[s.place]!==(s.route!==1))return null;
 if(!(s.cut>=roomCut))refitRoom(s);
 if(s.version===1&&s.route!==4){
   // Old saves have no historical random stream. Choose a repeatable starting
   // pair without changing the active run or modifying the legacy slot.
   s.random={motion:0x4d495241,drops:0x4d415221};s.version=2
 }
 const {hero:p,arc:a,water:w,flags:f,list:enemies,place:id}=s;
 if(s.version!==2||!uint(s.random?.motion)||!uint(s.random?.drops)||
    !numbers(s,'coins','caught','deathCount','T','elapsed','local','clearTime','comboLeft','comboHits',
      'cam','trackX','scrollYpx','trackY','tipTime','toastTime','clearing')||
    !object(f)||!object(a)||typeof s.tip!=='string'||typeof s.toast!=='string'||
    !array(s.visited,512,room)||!s.visited.includes(id))return null;
 // Older pauses can retain a literal route hint. Journal entries already
 // store stable keys, so the rest of the save needs no name conversion.
 for(const field of ['tip','toast'])s[field]=s[field].replace(/\bTesa\b/g,'Birdy');
 if(s.plumb!==undefined&&!validPlumb(s.plumb,s))return null;
 if(f.stowed!=null&&(!array(f.stowed,48,k=>typeof k==='string'&&Object.hasOwn(wardrobeWear,k)&&f[k])||
    new Set(f.stowed).size!==f.stowed.length))return null;
 if(f.saltSleeve!==undefined&&(f.saltSleeve!==true||!a.journey?.choir))return null;
 if(f.tideCuff!==undefined&&f.tideCuff!==true)return null;
 if(f.reservoir!==undefined&&(f.reservoir!==true||!a.journey?.choir))return null;
 if((f.tideglass!==undefined&&f.tideglass!==true)||
    (f.tideglass===true)!==(a.journey?.home?.assay?.paid===true))return null;
 if(f.harps!=null&&(!uint(f.harps)||f.harps>7))return null;
 if(f.lastHarp!=null&&(!index(f.lastHarp,windHarps)||!numbers(f,'struckAt')||f.struckAt<0||f.struckAt>s.T+.01))return null;
 if(f.reed!=null&&(f.reed!==true||f.harps!==7))return null;
 if(Object.hasOwn(f,'cormorant')&&(f.cormorant!==true||s.selected!==0))return null;
 if(Object.hasOwn(f,'oldSilk')&&(f.oldSilk!==true||s.selected!==0))return null;
 if(f.coast!=null&&![1,2].includes(f.coast))return null;
 if(f.enamel!=null&&(!array(f.enamel,4,i=>Number.isInteger(i)&&i>=0&&i<6)||f.enamel.length!==4))return null;
 // A retired fitting-room choice must never switch bodies on a saved
 // journey. Drop only validated cosmetic selectors on the decoded copy.
 delete f.enamel;delete f.oldSilk;delete f.cormorant;delete f.coast;
 if(f.weapon!=null&&!['blade','gun'].includes(f.weapon))return null;
 if(['shotKills','bladeKills'].some(k=>f[k]!=null&&!uint(f[k])))return null;
 if(!object(p)||!Object.entries(newPlayer()).every(([k,v])=>typeof p[k]===typeof v)||
    !uint(p.max)||p.max>64||!(p.hp>0&&p.hp<=p.max)||abs(p.face)!==1||
    p.x<0||p.x>(rooms[id].wide||W)||p.y<(id==='wood'?-2475:0)||p.y>(id==='shaft'?SHAFT_HEIGHT:rooms[id].height||H)||
    (p.cutEdge!=null&&!vec(p.cutEdge))||(p.line!=null&&!vec(p.line))||(p.shotLine!=null&&!vec(p.shotLine)))return null;
 if(!sailAir.valid(p.offcut))return null;
 if(p.bladePass!=null&&(s.selected!==0||!validBladePass(p)))return null;
 if(p.strain!=null&&(!uint(p.strain)||p.strain>3||!numbers(p,'relax'))||
    p.guard!=null&&(!numbers(p,'guard','guardFace')||abs(p.guardFace)!==1||p.guard<0||p.guard>.5)||
    p.hipSide!=null&&![0,1,-1].includes(p.hipSide)||p.hip!=null&&typeof p.hip!=='boolean'||
    p.blockedAt!=null&&(!numbers(p,'blockedAt','blockLine')||abs(p.blockLine)>1))return null;
 // The landing and the visit use simulation time. Older runs have neither.
 if(p.stride!=null&&(!object(p.stride)||!numbers(p.stride,...Object.keys(emptyStride()))||
   Object.values(p.stride).some(n=>!Number.isFinite(n)||abs(n)>5000)))return null;
 if(p.stride&&['curls','ribbon','curlRate','ribbonRate'].some(k=>k in p.stride)&&
    !numbers(p.stride,'curls','ribbon','curlRate','ribbonRate'))return null;
 if(p.traces!=null&&!array(p.traces,10,a=>array(a,5,Number.isFinite)&&a.length===5))return null;
 if(p.leadLeg!=null&&![1,-1].includes(p.leadLeg))return null;
 if(p.gait!=null&&(!object(p.gait)||!numbers(p.gait,'still','start','brake','pace','rest')))return null;
 if(p.roost!=null){
   const {visit:v,from:d}=p.roost;
   if(!object(p.roost)||!['wood','roofs'].includes(p.roost.place)||
     !array(p.roost.at,8,Number.isFinite)||
     (v!=null&&(!object(v)||!index(v.i,p.roost.at)||!numbers(v,'x','y','at','hand','top','dir')||abs(v.dir)!==1))||
     (d!=null&&(!object(d)||!index(d.i,p.roost.at)||!numbers(d,'x','y'))))return null
 }
 // 0.11–0.15 stored the original six screens at four pixels per sample.
 // The old east gate and the return spawn moved intact past the falls.
 if(id==='wood'&&w?.heights?.length===1441&&w?.velocity?.length===1441&&
    Array.isArray(w.heights)&&Array.isArray(w.velocity)){
   w.heights.push(...Array(600).fill(0));w.velocity.push(...Array(600).fill(0));
   if(!p.grip&&p.x>1674&&p.x<2136&&p.y>348)p.x=p.x<1905?1674:2136;
   if(p.x>4900){p.x=Math.max(7730,p.x+2400);s.cam=s.trackX=clamp(p.x-480,0,rooms.wood.wide-W);p.roost=null}
   if(a.spawn?.x>4900)a.spawn.x+=2400
 }
 // 0.17 inserted five open spans west of the falls. A traveller who had
 // reached the lip, even one mid-flight, stays on the same side of the cut.
 if(id==='wood'&&Array.isArray(w?.heights)&&Array.isArray(w?.velocity)&&
    w.heights.length===2041&&w.velocity.length===2041){
   for(const v of [w.heights,w.velocity])v.splice(1180,0,...Array(1200).fill(0));
   const east=p.x>4710||p.washBack||[p.vine?.id,p.vineExit?.id].some(n=>n>=4&&n<=7);
   if((east&&!p.grip&&p.vine?.id!==3)||p.grip?.x>4710){
     p.x+=4800;s.cam+=4800;s.trackX+=4800;p.roost=null;
     if(p.grip){
       const offset=p.grip.x===5810?4660:4800;
       p.grip.x+=offset;p.grip.fromX+=offset;p.x+=offset-4800
     }
     if(!p.vine&&!p.grip&&p.x>10434&&p.x<=10610&&p.y>415)p.x=10434;
     for(const v of [p.vine,p.vineExit])if(v)v.fromX+=4800
   }
   // Free vines are now fastened 53 px higher. Project onto the
   // raised pivot without moving the hands at the point of resumption.
   for(const v of [p.vine,p.vineExit]){
     if(v&&Number.isInteger(v.id)&&v.id>=4&&v.id<=8&&numbers(v,'len','theta','omega')&&v.len>=17&&v.len<=lianas[v.id][2]-53&&abs(v.theta)<=1.2){
       const dx=Math.sin(v.theta)*v.len,dy=Math.cos(v.theta)*v.len+53;
       const len=clamp(Math.hypot(dx,dy),17,lianas[v.id][2]);
       v.omega*=(v.len+63)/(len+63);v.len=len;v.theta=Math.atan2(dx,dy)
     }
   }
   if(a.spawn?.x>4710)a.spawn.x+=4800
 }
 if(id!=='loftway'&&!validWoodMotion(p,id,s.T))return null;
 if(p.liftPose!=null&&(!numbers(p,'liftPose')||p.liftPose<0||p.liftPose>1))return null;
 if(p.flightCut!=null&&(!object(p.flightCut)||!['reach','lift','fall','turn'].includes(p.flightCut.kind)||
    !numbers(p.flightCut,'swing','fall')||p.flightCut.swing!==p.swing))return null;
 for(const action of [p.airDodge,p.boundOff,p.bootDive,p.runOut]){
   if(action!=null&&(!numbers(action,'at')||action.at<0||action.at>s.T+.01))return null
 }
 if(p.airDodge&&!numbers(p.airDodge,'vx')||p.bootDive&&!numbers(p.bootDive,'carry','line'))return null;
 const count=(id==='roof'?170:Math.ceil((rooms[id].wide||W)/4))+1;
 const field=v=>array(v,heights.length,Number.isFinite)&&v.length===count;
 if(!numbers(w,'surface')||!field(w.heights)||!field(w.velocity)||
    !array(w.wakeField,24,o=>numbers(o,'x','y','f','life')))return null;
 const moving=o=>numbers(o,'x','y','vx','vy');
 const salt=id==='saltPans'||id==='weighHouse';
 function validEnemy(e){
   if(id==='lowChoir')return validBeast(e);
   if(e&&isChoir(e)&&(id!=='wood'||!index(e.id,choirNests)||
     e.type!==choirNests[e.id][0]||!numbers(e,'aim','recoil','span')||e.span<=0))return false;
   if(e?.type==='kite'&&(id!=='wood'||!index(e.id,kiteNests)||
     !numbers(e,'seed','aim','lift','flash','wind','swoop','plume')||
     ![0,1].includes(e.plume)||![6,7].includes(e.max)))return false;
   return moving(e)&&numbers(e,'hp','max','w','face','cool','age','clock','id')&&
     typeof e.phase==='string'&&['pike','ray','boss','regent','moth','warden','addressee','salt','keeper','kite','shell','lion'].includes(e.type)&&
     (e.columns==null||array(e.columns,32,Number.isFinite))
 }
 if(!array(enemies,128,validEnemy)||!array(s.loot,512,o=>moving(o)&&numbers(o,'age','value'))||
    !array(s.shots,512,o=>moving(o)&&numbers(o,'life')&&
      (o.hit==null?!o.mine:array(o.hit,128,i=>index(i,enemies))))||
    (s.pulse!=null&&!numbers(s.pulse,'x','y','t')))return null;
 if(id==='lowChoir'&&(!a.journey?.home||s.route!==4)||!validChoir(a.journey?.choir,id,p,enemies,s.T,w))return null;
 if(id==='fulling'){
   const e=enemies[0];
   if(!e||e.breaking&&!['jump','spring'].includes(e.phase)||e.phase==='point'&&abs(e.breakSide)!==1||
     enemies.length!==1||e.type!=='keeper'||typeof e.hard!=='boolean'||
     (e.phase==='rush'&&!numbers(e,'drive'))||(['spring','jump'].includes(e.phase)&&!numbers(e,'dest'))||
     (e.read!=null&&![-1,0,1].includes(e.read))||!numbers(e,'beat','span','lineHeight','turn','walk')||
     !uint(e.you)||!uint(e.him)||e.you>3||e.him>3||abs(e.face)!==1||abs(e.lineHeight)>1||
     !Number.isInteger(e.lineHeight)||typeof e.duel!=='boolean'||typeof e.ground!=='boolean'||
     !['idle','salute','pace','spring','jump','wind','rush','recover','parried','point'].includes(e.phase)||
     (e.phase==='idle')===e.duel||e.span<=0||e.x<0||e.x>1280||e.y<0||e.y>fullFloor)return null
 }else if(enemies.some(e=>e.type==='keeper'))return null;
 if(id==='soundings'){
   const e=enemies[0];
   if(enemies.length!==1||!e.drill||e.type!=='warden'||!uint(e.score)||e.score>3||
      e.score===3&&e.practising||typeof e.practising!=='boolean'||typeof e.captain!=='boolean'||
      !['idle','rest','wind','rush'].includes(e.phase))return null
 }else if(enemies.some(e=>e.drill))return null;
 if(p.bind!=null&&(!salt||!index(p.bind.id,enemies)||!numbers(p.bind,'left','duration','x','y')))return null;
 if(p.drag!=null&&(!salt||!index(p.drag,enemies)))return null;
 if(p.climb!=null&&(!salt&&!Object.hasOwn(chainRooms,id)||!numbers(p.climb,'pole','face','grabX','age','flash')))return null;
 if(s.route!==1&&(!object(a.cells)||!object(a.cleared)||!object(a.picked)||
    !numbers(a.spawn,'x','y','face')||a.spawn.id!==id))return null;
 if(s.route===4){
   if(!s.windRoad){
     // The five intervening cells are unexplored, even for a traveller
     // already in the city. Moving west fills them in.
     for(let i=8;i>=5;i--)if(a.cells['wood'+i]){
       a.cells['wood'+(i+5)]=true;delete a.cells['wood'+i]
     }
     s.windRoad=true
   }
   if(!object(a.journey)||!validJourney(a.journey)||!seaView.valid(a.journey.berta?.window,a.journey.berta?.call)||a.journey.rehearsal)return null;
   if((id==='loftway'||a.journey.shift!=null)&&(!validNight(a.journey.shift,s.T)||
      !validCable(id==='loftway'?p:{},a.journey.shift,s.T)))return null;
   if((a.journey.home!=null||inWard(id)||id==='arsenal')&&!validStreet(a.journey,id,p))return null;
   const freightState=a.journey.home?.lidoNight?.freight;
   if(freightState?.carrying&&!(a.journey.choir?.bag?.[2]>0)||
      freightState?.seen&&!freightState.carrying&&!(a.journey.choir?.bag?.[2]>2))return null
   if(id==='arsenal'){
     const dead=a.journey.home.six.rakers;
     if(enemies.some(e=>e.type!=='warden'||![1,2].includes(e.raker)||!!e.dead!==!!(dead&e.raker))||
       [1,2].some(k=>enemies.filter(e=>e.raker===k).length>1||!(dead&k)&&!enemies.some(e=>e.raker===k)))return null
   }
 }else if(inWard(id)||id==='arsenal'||a.journey!=null||id==='roofs'||id==='wood'||id==='hours'||id==='loftway'||id==='fulling')return null;
 if(p.grip&&inPainted(id)&&!banks(id).some(([x,y,d])=>x===p.grip.x&&y===p.grip.y&&d===p.grip.face))p.grip=null;
 if(p.grip!=null&&(!bankRoom(id)||!numbers(p.grip,'x','y','face','age','pull','fromX','fromY')||abs(p.grip.face)!==1||!banks(id).some(([x,y,d])=>x===p.grip.x&&y===p.grip.y&&d===p.grip.face)))return null;
 if(p.grip){
   const {depth,speed,lower}=p.grip;
   if(depth!=null&&(!Number.isFinite(depth)||depth<74||depth>134)||
      speed!=null&&(!Number.isFinite(speed)||speed<214||speed>390)||
      lower!=null&&typeof lower!=='boolean')return null
 }
 if(p.tuck!=null&&(!numbers(p,'tuck','releaseEdge','pushOff')||p.tuck<0||p.tuck>.41))return null;
 if(p.roadFollow!=null&&(id!=='wood'||!numbers(p.roadFollow,'at','from')))return null;
 if(p.pivot!=null&&(!numbers(p.pivot,'time','dir')||abs(p.pivot.dir)!==1))return null;
 const post=id==='shaft'||id==='court';
 if((s.route===3&&!post)||(post&&!object(a.dead)))return null;
 if(a.dead!=null&&(!object(a.dead)||!array(a.backwash,64,o=>numbers(o,'x','y','u','v','t'))))return null;
 const t=a.liria;
 if(t!=null||f.cup||['liria','lowerBell','shore','loft'].includes(id)){
   if(!object(t)||!uint(t.cup)||t.cup>4||!object(t.known)||!object(t.landings)||!numbers(t,'due'))return null;
   if(['fishX','meal','stroke'].some(k=>t[k]!=null&&!Number.isFinite(t[k])))return null;
   if(t.fishX!=null&&(t.fishX<304||t.fishX>484))return null;
   if(t.freight!=null&&(!uint(t.freight)||t.freight>=freightRoutes.length)||t.paid&&t.freight==null)return null;
   if(t.cat!=null){
     const z=t.cat;
     if(!t.fed||!object(z)||!numbers(z,'age','dir','x','to','steps')||!uint(z.visits)||
       !['liria','lowerBell'].includes(z.at)||abs(z.dir)!==1||z.age<0||z.steps<0||
       [z.x,z.to].some(x=>x<0||x>rooms[z.at].wide)||
       !['boat','ashore','leap','walk','run','home','bowl','thread','rest','sleep','sniff','alert'].includes(z.act))return null
   }
   if(t.stream!=null&&!numbers(t.stream,'x','y','at'))return null;
   for(const flow of [t.sample,t.stream])if(flow!=null&&(!numbers(flow,'u','v')||!dist(flow.u,flow.v)))return null
 }
 if(!salt&&enemies.some(e=>e.type==='salt'))return null;
 if(salt||a.fort!=null||f.redTin==='home'){
   if(!object(a.fort))return null;
   for(const key of ['saltPans','weighHouse']){
     const row=a.fort[key];
     if(!object(row)||!object(row.out)||typeof row.alarm!=='boolean')return null;
     if(row.duty!=null&&!numbers(row.duty,'time','next','leg','round'))return null;
     const guards=key===id?enemies:row.posted;
     if(guards==null)continue;
     const validGuard=(e,i)=>validEnemy(e)&&e.id===i&&e.type==='salt'&&object(e.seenBodies)&&
       numbers(e,'floor')&&(e.beat==null||index(e.beat,duties[key]))&&
       (e.pursuit==null?e.phase!=='climb':index(e.pursuit.index,pursuitLadders[key]))&&
       (e.trail==null||index(e.trail.index,pursuitLadders[key]));
     if(!array(guards,6,validGuard)||guards.length!==(a.fort.charter?0:duties[key].length+Number(row.alarm)))return null;
     if(!a.fort.charter&&row.duty?.words&&!index(row.duty.speaker,guards))return null
   }
 }
 return s
}
