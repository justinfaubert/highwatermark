// Santa Liria above the flood line. A single clock for all appointments,
// including while the player is across the bay. All positions in world px.
const highSills=[
 [272,701,348],[908,1595,348],[215,691,611],[903,1414,611],
 [236,697,882],[914,1480,882],[159,688,1152],[935,1434,1152],
 [130,605,1424],[974,1455,1424],[389,558,1640],[1066,1235,1640]
],highCar=[694,920,1848];
const wardPlan={
 assay:['The Proof House',1280,554],
 lidoGallery:['The Bath Gallery',1620,604],backPassage:['The Linen Walk',1837,503],
 lido:['The Lido',1600,604],sixth:['Sixth Lock',1600,584],
 heights:['Calle del Aire',1629,1848,...highSills],
 relay:['The Relay Room',1280,584],
 lucero:['Calle Lucero',1920,658,[68,220,397],[313,558,375],[1480,1892,280],[1734,1896,507]],
 azul:['Plaza de la Luna',1600,632,[74,448,336],[1148,1354,313],[1499,1600,400]],
 patio:['The Rose Yard',1280,584],alcove:['The Red Door',1280,584],supper:['Paz’s Kitchen',1280,584]
};
for(const [id,[name,wide,floor,...sills]] of Object.entries(wardPlan)){
 rooms[id]={name,wide,floor,s:1300,ledges:[],platforms:[[0,wide,floor],...sills]};
 arcRooms[id]=true
}
rooms.heights.platforms.unshift(highCar);
rooms.heights.height=2172;rooms.heights.s=2500;
const inWard=(id=place)=>Object.hasOwn(wardPlan,id);
const wardDusk=h=>(1+Math.cos((h.t-92)*rad/240))/2;
function streetBook(j){
 const n=nightBook(j);
 if(!j.home)j.home={
   t:-65,day:1,from:n.x,at:'loftway',x:n.x,face:n.face,walk:0,action:'work',
   belen:{at:'patio',x:1020,face:1,action:'work',walk:0},
   room:{key:false,lamp:true,jar:0,viewed:false,rested:false,signal:0},
   picked:false,rose:false,pressing:false,invited:false,shared:false,seated:false,seat:0,
   vase:false,loaf:false,errand:0,lido:false,dance:false,met:false,story:0,meal:0
 };
 if(!j.home.guest)j.home.guest={...guestBook(),out:j.home.seated||j.home.seat>0?1:0};
 if(!j.home.high)j.home.high=newHigh(j.home);
 if(!j.home.lidoNight)j.home.lidoNight=newLido();
 if(!j.home.assay)j.home.assay=newAssay();
 if(!j.home.six)j.home.six=newSix();
 return j.home
}
// A stop names the pose to hold until the next cue. A walk has a short
// acceleration at each end. Changing streets never interpolates across a wall.
const walkHome=[
 [0,'loftway',2076,'stamp',-1],[10,'loftway',2076,'walk'],[15,'loftway',2574,'key',1],
 [17,'lucero',139,'walk'],[21,'lucero',521,'talk',-1],[29,'lucero',521,'walk'],
 [38,'lucero',1375,'talk',1],[46,'lucero',1375,'walk'],[52,'lucero',1915,'cross',1],
 [52.1,'azul',8,'walk'],[56,'azul',348,'talk',1],[65,'azul',348,'walk'],
 [74,'azul',1173,'key',1],[77,'supper',240,'walk'],[85,'supper',903,'cook',1],
 [100,'supper',903,'walk'],[102,'supper',804,'sit',-1],[128,'supper',804,'sleep',-1],
 [142,'supper',804,'walk'],[148,'supper',240,'key',-1],[150,'azul',1173,'walk'],
 [160,'azul',12,'cross',-1],[160.1,'lucero',1913,'walk'],[174,'lucero',139,'key',-1]
];
const yardTrip=[
 [19,'patio',1020,'walk'],[30,'patio',125,'key',-1],[32,'lucero',1516,'walk'],
 [34,'lucero',1477,'idle',-1],[38,'lucero',1477,'talk',-1],[46,'lucero',1477,'walk'],
 [47,'lucero',1516,'key',1],[48,'patio',125,'walk'],[58,'patio',1020,'work',1],
 [109,'patio',1020,'walk'],[114,'patio',668,'idle',-1],[134,'patio',668,'walk'],
 [139,'patio',1020,'work',1]
];
function followStreet(o,t,path){
 let i=path.length-1;
 while(i>0&&t<path[i][0])i--;
 const [start,at,x,action,look]=path[i];
 o.at=at;o.x=x;o.action=action;o.face=look||1;o.walk=0;
 if(action!=='walk')return;
 const [end,,to]=path[i+1],u=clamp((t-start)/(end-start),0,1);
 const b=Math.min(.14,.24/(end-start));
 const ease=u<b?u*u/(2*b):u>1-b?1-b-(1-u)**2/(2*b):u-b/2;
 o.x=lerp(x,to,ease/(1-b));o.walk=abs(o.x-x);o.face=Math.sign(to-x)
}
function syncHomes(j){
 const h=j.home,n=j.shift,b=h.belen,t=h.t;
 highHours(h);
 if(t<0){
   h.at='loftway';h.action='work';h.x=n.x;h.face=n.face;h.walk=n.walk
 }else if(t<7){
   const d=2076-h.from;
   h.at='loftway';h.face=Math.sign(d)||-1;h.walk=Math.min(abs(d),t*96);
   h.x=h.from+h.face*h.walk;h.action=h.walk<abs(d)?'walk':'stamp'
 }else followStreet(h,t,walkHome);
 if(n.paid==='own')Object.assign(b,{at:'hours',x:365,face:-1,action:'idle',walk:0});
 else if(t<19)Object.assign(b,{at:'patio',x:1020,face:1,action:'work',walk:0});
 else followStreet(b,t,yardTrip)
}
function newShift(j){
 const h=j.home,n=j.shift;
 h.day++;h.picked=false;
 freight.watch(h);
 Object.assign(n,{x:2574,face:-1,stage:0,target:1604,notice:0,wait:0,look:0,alarm:-10,seen:false});
 h.from=n.x
}
function tickStreet(j,dt){
 const h=j.home,old=h.t;
 if(h.guest?.heat)h.guest.heat=Math.max(0,h.guest.heat-dt);
 if((h.t+=dt)>=175){h.t-=240;newShift(j)}
 if(old<0&&h.t>=0){
   h.from=j.shift.x;j.shift.notice=0;
   if(onLine()||inWard())beep('watchBell')
 }
 syncHomes(j);
 windCar(h.high,dt);
 if(place==='lido')tickLido(h,dt);
 if(place==='backPassage')freight.patrol(h,dt);
 if(onDock()||place==='sixth')lockTick(h,dt);
 if(onLine()&&old<7&&h.t>=7)millSound('stamp',pressX);
 if(inWard())eveningSounds(h,old);
 if(h.at===place&&abs(hero.x-h.x)<540){
   if(old<23&&h.t>=23)beep('coin');
   if(old<75&&h.t>=75||old<15&&h.t>=15)beep('lock')
 }
}
// Waiting advances appointments and the harbour watch. Never fast-forward
// the physics clock, hit timers, water or an off-screen fight.
function skipStreet(t){
 const j=arc.journey,h=j.home;
 let dt=t-h.t;
 if(dt<=0){dt+=240;newShift(j)}
 if(h.t<0&&t>=0)h.from=j.shift.x;
 if(t>=0)j.shift.notice=0;
 if(h.guest?.heat)h.guest.heat=Math.max(0,h.guest.heat-dt);
 h.t=t;syncHomes(j);
 if(j.rung){
   j.nextWatch-=dt;
   if(j.nextWatch<=T){
     j.nextWatch+=240;j.watch=j.watch%8+1;j.strokeAt=T;
     if(j.shared)j.sailReady=true
   }
 }
 fade=.52;beep('watchBell')
}
function restToShift(){skipStreet(-45);heal()}
function visitBlue(){
 const trip=decodeRun(pierVisits[selected]);
 if(!trip){registerNotice('Walk unavailable',true);return}
 resumeSnapshot(trip);resume();arrive('loftway',2210,860,-1);
 const j=arc.journey;
 skipStreet(-10);
 j.shift.intro=true;j.shift.cleared=true;
 recordNote('blueHour');banner('Ten seconds to the bell',1.75);
 hint('Follow Paz east to the stair. Use the red gate to reach Lucero.',5)
}
function enterWard(first){
 const j=arc.journey;
 streetBook(j);syncHomes(j);recordNote('blueHour');
 hero.inv=hero.ready=hero.readyHold=0;trackY=scrollYpx=0;resetSight();
 if(place==='heights'){
   highCar[2]=j.home.high.y;highCamera(0);recordNote('highStreet')
 }
 SFX.scene(place);SFX.wet(false);setMode('play');
 if(first)banner(rooms[place].name,1.27);
 if(place==='backPassage')freight.enter(j.home)
}
function validStreet(j,id,p){
 const h=j.home,flag=(o,keys)=>keys.every(k=>typeof o[k]==='boolean');
 const uint=(n,limit)=>Number.isSafeInteger(n)&&n>=0&&n<=limit;
 if(!h||typeof h.room!=='object'||!h.room||Array.isArray(h.room)||typeof h.belen!=='object'||!h.belen||Array.isArray(h.belen)||!j.shift||!Number.isFinite(h.t)||h.t< -65||h.t>=175||
   !uint(h.day,1e8)||!h.day||!uint(h.meal,h.day)||!uint(h.story,3)||!uint(h.errand,2)||
   !uint(h.room.signal,2)||!uint(h.room.jar,9999)||!flag(h.room,['key','lamp','viewed','rested'])||
   !flag(h,['picked','rose','pressing','invited','shared','seated','vase','loaf','lido','dance','met'])||
   !Number.isFinite(h.from)||h.from<1510||h.from>2678||!Number.isFinite(h.seat)||h.seat<0||h.seat>1||
   (h.seated||h.seat>0)&&(id!=='supper'||!p.ground||p.x!==530||p.y!==584)||
   id==='alcove'&&!h.room.key||id==='supper'&&!h.invited)return false;
 if(h.high===undefined&&!['heights','relay'].includes(id))h.high=newHigh(h);
 if(h.lidoNight===undefined&&id!=='lido')h.lidoNight=newLido();
 if(h.six===undefined&&id!=='sixth'&&id!=='arsenal')h.six=newSix();
 if(h.assay===undefined&&id!=='assay')h.assay=newAssay();
 if(!validAssay(h,id,p))return false;
 if(!validGuest(h,id,p))return false;
 if(!freight.valid(h,id)||!porter.valid(h))return false;
 if(!validHigh(h)||!h.lidoNight||!validLido(h.lidoNight)||!validSix(h.six))return false;
 h.high.amparo={};
 // Rebuild actor positions from the itinerary instead of trusting
 // duplicated coordinates in a portable save.
 syncHomes(j);return true
}

// Only emit contacts in earshot. Pausing, loading and waiting cannot
// queue a burst of footsteps or advance a second, unsynchronised loop.
function eveningSounds(h,old){
 const crossed=period=>Math.floor(h.t/period)!==Math.floor(old/period);
 const sound=(cue,x,left=false)=>{
   const dx=x-hero.x;
   if(abs(dx)<620)SFX.play(cue,{side:clamp(dx/555,-.83,.83),distance:abs(dx)/620,left})
 };
 porter.sounds(h,old,sound);
 if(h.at===place&&h.action==='walk'&&crossed(.38))
   sound('eveningStep',h.x,!!(Math.floor(h.t/.38)%2));
 if(place==='patio'&&fishBeat(h,old))sound('yardWater',326);
 if(place==='lucero'&&crossed(6.52))sound('breadBoard',411);
 if(place==='supper'&&h.at==='supper'){
   if(h.action==='cook'&&crossed(2.49))sound('kettle',936);
   if(!h.guest.beat&&h.action==='sit'&&crossed(5.48)||h.action==='cook'&&crossed(4.31))sound('spoon',h.x)
 }
}
