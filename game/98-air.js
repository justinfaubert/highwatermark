// Calle del Aire. Stops are surveyed from the balcony paintings. The car
// belongs to the street, even when the player is elsewhere.
const highStops=[1848,1424,1152,882,611,348];
const hasLift=b=>b.power==='lift'||b.power==='both';
const shipPieces=[1,5,6,10,12,15];
function newHigh(h){
 return {power:h.dance?'lights':'lift',loan:false,y:1848,to:1848,speed:0,
   loss:0,heel:0,collected:false,account:0,passage:false,thanked:false,asked:false,photo:false,knew:false,saint:false,sheet:false,
   tiles:[1,2,3,1,3,2],amparo:{}}
}
const shipWhole=b=>b.tiles.every(v=>!v);
function validHigh(h){
 const b=h.high,within=(n,u)=>Number.isInteger(n)&&n>=0&&n<=u;
 return !!b&&['lift','lights','both','off'].includes(b.power)&&
   h.dance===(b.power==='lights'||b.power==='both')&&within(b.loss,4)&&within(b.heel,3)&&
   Number.isFinite(b.y)&&b.y>=348&&b.y<=1848&&highStops.includes(b.to)&&
   Number.isFinite(b.speed)&&abs(b.speed)<=300&&
   ['thanked','collected','passage','photo','knew','saint','sheet','loan','asked'].every(k=>typeof b[k]==='boolean')&&
   Array.isArray(b.tiles)&&b.tiles.length===6&&b.tiles.every(n=>within(n,3))&&
   (!b.loan||shipWhole(b)&&h.room.key&&!h.room.lamp)&&
   (b.power!=='both'||b.loan)&&(b.loss!==2||hasLift(b)&&b.to===1848&&b.y>=1152)&&
   validLedger(b)&&(b.loss!==4||b.heel===3)&&(b.lineAt===undefined||Number.isFinite(b.lineAt))
}
function validLedger(b){
 return (!b.thanked||b.account===11)&&Number.isInteger(b.account)&&b.account>=0&&b.account<=11&&
   (b.loss===4||(!b.collected&&!b.account))
}
function visitHigh(){
 const trip=decodeRun(pierVisits[selected]);
 if(!trip){registerNotice('Stair unavailable',true);return}
 resumeSnapshot(trip);resume();
 const j=arc.journey;j.shift.cleared=j.shift.intro=true;
 arrive('heights',227,1848);skipStreet(-12);
 banner('Calle del Aire',1.6);note('Up to the light    /    Plaza through the west door',3.2)
}
function highCamera(dt){
 const wanted=hero.y-467+clamp(hero.vy*.18,-88,130);
 trackY=clamp(dt?clamp(lerp(trackY,wanted,1-Math.exp(-7.1*dt)),hero.y-598,hero.y-213):wanted,0,1452);
 scrollYpx=Math.round(trackY)
}
// The smooth downpipes continue through the balconies. Hold against the
// outer wall to brake, down to release, jump to turn the brake into a kick.
function highSlide(p,hor,ver){
 if(p.ground||p.grip||p.dash||p.kickLock||p.vy<0||ver>0||!hor)return;
 if(hor<0?p.x>38:p.x<span()-38)return;
 p.wall=p.wallDir=-hor;p.wallTime=.12;p.kickFloat=p.tuck=p.vx=0;
 p.vy=Math.min(p.vy,ver<0?34:106)
}
function highHours(h){
 const b=h.high,t=h.t;
 // The same person who crosses the Lido on the first dance goes off watch
 // for a few seconds even if you are standing at her bench.
 const a=b.amparo;
 a.at='relay';a.x=881;a.face=1;a.walk=0;a.act='work';a.kneelAge=0;
 if(t>=45&&t<75){
   if(t<51||t>=69){
     const q=(t<51?t-45:75-t)/6;
     a.x=881-775*q;a.face=t<51?-1:1;a.walk=775*q;a.act='walk'
   }else{
     a.at='azul';a.face=1;
     const u=clamp(Math.min(t-51,69-t)/4,0,1);
     a.x=63+207*u;a.walk=207*u;
     a.act=u<1?'walk':h.dance&&b.loss!==2?'dance':'idle';a.face=t>65?-1:1
   }
 }else if(t>=-33&&t<6||t>90&&t<118){
   const k=t>90?t-90:t+33,d=t>90?28:39;
   const u=Math.min(k,d-k,2)*.5;
   a.x+=u*57;a.act=u<1?'walk':'kneel';a.face=k>d-2?-1:1;a.walk=u*57;a.kneelAge=clamp(Math.min(k,d-k)-2,0,1)
 }
}
function setHighPower(h,power){
 const b=h.high;
 if(b.loss===2&&!['lift','both'].includes(power))return false;
 b.power=power;h.dance=power==='lights'||power==='both';
 if(!hasLift(b))b.speed=0;
 highHours(h);return true
}
function windCar(b,dt){
 if(place==='heights')highCar[2]=b.y;
 if(!hasLift(b)||b.y===b.to)return;
 const from=b.y,d=b.to-from;
 const v=Math.min(b.loss===2?105:286,Math.sqrt(660*abs(d)))*Math.sign(d);
 b.speed+=clamp(v-b.speed,-420*dt,420*dt);
 b.y=clamp(from+b.speed*dt,348,1848);
 if((b.to-b.y)*d<=0||abs(b.to-b.y)<.03){b.y=b.to;b.speed=0}
 if(place!=='heights')return;
 highCar[2]=b.y;
 if(hero.ground&&hero.y===from&&abs(hero.x-807)<=125)hero.y=b.y;
 if(b.y===b.to&&abs(hero.y-b.y)<620)beep('lock');
 if(Math.floor(from/82)!==Math.floor(b.y/82)&&abs(hero.y-b.y)<420)SFX.play('chairChain',{side:clamp((807-hero.x)/630,-.75,.75),distance:Math.min(.96,dist(hero.x-807,hero.y-b.y)/580)})
}
function carRequest(b,to){
 if(!hasLift(b)){
   say([[localHero(),b.power==='off'?'Dead. There’s a switchboard up in the east tower.':'The Lido has the current. The shell in the plaza will give it back. So will the switches at the top.']]);return
 }
 b.to=to;if(b.to===b.y)b.speed=0;if(b.loss===2){noticeTime=0;return}beep('open');if(to!==b.y)note(to<b.y?'Going up':'Going down',1.1)
}
function rideHigh(h){
 const b=h.high;
 if(b.loss===2){
   if(b.y!==1848){note('Down to the street');return}
   askLiria('The last step','Two men in their shirtsleeves outside the green door. One takes his hat off. The other has his hands full.',[
    ['Take the weight at this end',()=>{
      b.loss=3;fade=.62;recordNote('highDown');SFX.play('latch');
      say([['Under the arch','The nail in the jamb catches the cloth. You ease it out between finger and thumb.'],
        ['From the second floor','Thank you. I’ll get my coat.']])
    }]
   ]);return
 }
 if(b.y!==b.to){b.to=highStops.reduce((a,c)=>abs(c-b.y)<abs(a-b.y)?c:a);if(b.y===b.to)b.speed=0;note('Stopping at the nearest floor');return}
 if(!hasLift(b)){carRequest(b,1848);return}
 const opts=[];
 if(b.y!==1152)opts.push(['Second   /   Nina',()=>carRequest(b,1152)]);
 if(b.y!==348)opts.push(['Top   /   Relay room',()=>carRequest(b,348)]);
 if(b.y!==1848)opts.push(['Street   /   Plaza',()=>carRequest(b,1848)]);
 askLiria('The night chair','One pull for the cobbler’s. Two for the watch. Pull again on the way to stop at the nearest floor.',opts)
}
function highTask(h){
 const b=h.high;
 if(b.loss===2)return b.y===1848?'Lend a hand at the foot of the lift.':'Go down with him. Two men are waiting in the street.';
 if(b.loss===1)return !hasLift(b)?'Put the lift back on at the Lido or the relay room.':'Bring the lift to the second floor. Knock at Nina’s window on the right.';
 if(b.loss===3&&b.heel!==3)return 'The cobbler’s box is by the green door, below Nina’s window.';
 if(b.heel===3&&b.loss===3)return 'Bring the shoes back to Nina, second floor on the right.';
 if(place==='relay')return h.high.amparo.at==='azul'?'Amparo is at the Lido. The switches still work.':'The two handles on the right share one supply.';
 if(b.power==='off')return 'The trip is open. Climb up to the right and reset the board.';
 if(b.loss===4&&b.account<11)return b.collected?'Settle with Nina at the green shop door.':'Nera’s account is on the counter under Nina’s window.';
 if(b.loss===4)return b.photo?'Try the Lido when Paz gets off work.':'A photograph lies on the workbench in the relay room.';
 return 'Someone’s at the second window on the right. The relay is at the top.'
}
