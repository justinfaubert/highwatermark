// The Wire Shaft. The signal cage's cable drops through a cross-section of
// the city: the winding house, the flats, the salt line and the lock gate.
// The cage runs only once Sixth Lock's proof has been read, as before. The
// service ladder is always there, so the shaft can be climbed on foot, and
// the gate at the bottom opens only as Sixth Lock already allows.
//
// Astra painted the shaft close up: its windows are twice Celia's height.
// Drawn at 960/1774 the four paintings make a shaft one screen wide and four
// deep, its windows and the lock gate the size she would find them, and the
// close views show each window's painting at full size as she stands by it.
// Everything below is written in painting pixels down the whole shaft;
// the cage, ladder and landings are drawn at Celia's own scale.
const shaftK=960/1774;
const shaftKitCuts={open:[338,41,244,429],cable:[745,44,41,424],weight:[979,45,188,421],desk:[1252,91,260,330]};
const shaftStops=[[905,'the winding house'],[2396,'the flats'],[4503,'the salt line'],[6907,'the lock gate']];
const shaftRungs=[[622,'the winding house'],[905,'the cage landing'],[2396,'the flats'],[4503,'the salt line'],[6907,'the lock gate']];
const shaftAt=v=>Math.round(v*shaftK);
const shaftCage={y:shaftAt(905),to:shaftAt(905),moving:false};
const shaftPlat=[shaftAt(912)-58,shaftAt(912)+58,shaftAt(905)];
const shaftProof=()=>!!arc.journey?.home?.six?.proof;
const shaftEvening=()=>{const t=arc.journey?.home?.t??T%240;return t>=150};
const shaftHeld=()=>say([['Wire cage','The brake is down. A card is wired to the lever: CAR HELD. APPLY TO THE RELAY ROOM.']]);
function shaftOnCage(p){return p.ground&&abs(p.y-shaftPlat[2])<3&&p.x>=shaftPlat[0]&&p.x<=shaftPlat[1]}
function shaftSend(y){
 if(!shaftProof())return shaftHeld();
 const to=shaftAt(y);if(abs(shaftCage.y-to)<2)return;
 shaftCage.to=to;shaftCage.moving=true;SFX.play('chairChain',{distance:0,side:0})
}
function shaftLadder(here){
 const i=shaftRungs.findIndex(([y])=>y===here),opts=[];
 if(i>0)opts.push(['Climb up to '+shaftRungs[i-1][1],()=>enterPainted('wireShaft',360,shaftRungs[i-1][0],1)]);
 if(i<shaftRungs.length-1)opts.push(['Climb down to '+shaftRungs[i+1][1],()=>enterPainted('wireShaft',360,shaftRungs[i+1][0],1)]);
 askLiria('Service ladder','Iron rungs, cold and a little greasy. They run the whole height of the shaft.',opts)
}
paintedRoom('wireShaft',{name:'The Wire Shaft',label:'Wire Shaft',k:shaftK,
 plates:[['shaftTop',0,0,1774,1774],['shaftMid',0,1774,1774,1774],['shaftShoes',0,3548,1774,1774],['shaftLock',0,5322,1774,1774]],
 chart:[-2,4,1,7],s:6917,floor:7084,water:'cistern',
 ground:[
   // The winding house: the window sill, the beam, the drum floor, the pier
   [0,700,622],[700,1100,640],[1100,1480,597],[1430,1774,670],
   // Service landings built out to the cable, one at each stop
   [320,852,905],[320,852,2396],[320,852,4503],[320,1440,6907],
   // What else a foot can find: the cat's sill, the roots, the cobbler's niche,
   // the single boot, the rocks either side of the lock
   [1040,1400,2654],[330,760,3274],[330,590,4320],[1210,1360,4993],[0,230,6842],[1460,1774,6742]
 ],
 start:{x:150,y:622},
 wall:'The shaft walls go straight up and down.',
 eye:p=>p.wet?400:430,
 doors:[
   {x:150,y:622,n:'Relay Room',tag:'relayDoor',go:()=>arrive('relay',380,584,-1)},
   ...shaftRungs.map(([y])=>({x:360,y,n:'Service ladder',tag:'stair',r:40,go:()=>shaftLadder(y)})),
   {x:1000,y:6907,n:'Lock gate',tag:'door',go:()=>shaftProof()?arrive('sixth',800,584,1):
     say([['Lock gate','Barred from the far side. The bar is as thick as a mast.']])}
 ],
 // Each window and the gate, close up, from the painting itself.
 views:[
   {x:300,y:622,art:'shaftTop',cut:[114,127,481,494],k:.52,say:'The winding house window. The bell tower and the harbour at sunset.'},
   {x:1250,y:597,art:'shaftTop',cut:[900,38,748,722],k:.38,say:'The drum. The cable comes off it in a single turn.'},
   {x:640,y:905,art:'shaftKit',cut:shaftKitCuts.desk,say:()=>shaftEvening()?'The relay desk, through a slot in the wall. The night log is open.':'The relay desk, through a slot in the wall. Every switch is down.'},
   {x:600,y:2396,art:'shaftMid',cut:[400,150,430,490],k:.62,say:()=>shaftEvening()?'A flat behind the shaft wall. Supper is on the table.':'A flat behind the shaft wall. The table is laid for later.'},
   {x:1220,y:2654,art:'shaftMid',cut:[1026,469,380,418],k:.66,say:()=>shaftEvening()?'The cat has the bed until someone comes up.':'A cat asleep on a made bed. The window is open a crack.'},
   {x:545,y:3274,art:'shaftMid',cut:[317,988,444,558],k:.5,say:'Roots have come through the wall. There is a garden somewhere above.'},
   {x:460,y:4320,art:'shaftShoes',cut:[323,589,266,374],k:.7,say:'The cobbler’s niche. A lamp, a last and one shoe waiting for its pair.'},
   {x:700,y:4503,art:'shaftShoes',cut:[342,342,1064,330],k:.5,say:'Pairs of shoes tied above the flood line, high enough. One boot below it.'},
   {x:1000,y:6907,art:'shaftLock',cut:[570,570,862,1027],k:.38,say:'The lock gate close to. Iron straps, and salt on every bolt.'}
 ],
 objects(near){
   const p=hero,on=shaftOnCage(p);
   if(on&&!shaftCage.moving)near(shaftAt(912),shaftPlat[2],'Cage lever','coil',()=>{
     if(!shaftProof())return shaftHeld();
     const opts=shaftStops.filter(([y])=>abs(shaftAt(y)-shaftCage.y)>2).map(([y,n])=>[(shaftAt(y)<shaftCage.y?'Up to ':'Down to ')+n,()=>shaftSend(y)]);
     askLiria('Wire cage','The cable hums against your palm. The cage hangs off it like a drop of water.',opts)
   },true,60,90);
   for(const [y,n] of shaftStops)
     if(!on&&abs(p.y-shaftAt(y))<4&&abs(shaftCage.y-shaftAt(y))>2&&p.x>shaftAt(700)&&p.x<shaftPlat[0]+10)near(shaftPlat[0]-20,shaftAt(y),'Call the cage','coil',()=>shaftSend(y),p.ground,70,90)
 },
 step(p,dt){
   const on=shaftOnCage(p);
   if(shaftCage.moving){
     const d=shaftCage.to-shaftCage.y,v=Math.min(420,30+abs(d)*2.2);
     shaftCage.y=abs(d)<=v*dt?shaftCage.to:shaftCage.y+Math.sign(d)*v*dt;
     if(shaftCage.y===shaftCage.to){shaftCage.moving=false;beep('next')}
   }
   shaftPlat[2]=Math.round(shaftCage.y);
   if(on){p.y=shaftPlat[2];p.vy=Math.max(0,p.vy);if(shaftCage.moving)p.x=clamp(p.x,shaftPlat[0]+8,shaftPlat[1]-8)}
 },
 paint(){
   const l=leftEdge(),t=scrollYpx,img=art.shaftKit;if(!img)return;
   const top=shaftAt(600),bottom=shaftAt(6920),cx=shaftAt(912);
   // A string course where one painting meets the next: each is a floor of
   // the city the shaft passes, and the stone band is that floor's edge.
   for(const j of [1774,3548,5322]){
     const v=shaftAt(j)-t;if(v<-40||v>H+40)continue;
     const sh=g.createLinearGradient(0,v+12,0,v+34);sh.addColorStop(0,'rgba(8,6,10,.55)');sh.addColorStop(1,'rgba(8,6,10,0)');
     g.fillStyle=sh;g.fillRect(0,v+12,frameWidth(),22);
     g.fillStyle='#24190f';g.fillRect(0,v-13,frameWidth(),26);
     g.fillStyle='#6d5540';g.fillRect(0,v-12,frameWidth(),17);
     g.fillStyle='#a1825f';g.fillRect(0,v-12,frameWidth(),3);
     g.fillStyle='#4a3828';g.fillRect(0,v+4,frameWidth(),3);
     g.fillStyle='#2a1d12';for(let x=-((l%68+68)%68)+20;x<frameWidth();x+=68)g.fillRect(x,v-9,2,13)
   }
   // The counterweight rises as the cage goes down, on its own cable off the drum.
   const wx=shaftAt(1180),wy=shaftAt(905)+shaftAt(6907)-shaftCage.y;
   for(let y=top;y<wy-140;y+=212)g.drawImage(img,...shaftKitCuts.cable,wx-10-l,y-t,20,212);
   g.drawImage(img,...shaftKitCuts.weight,wx-47-l,wy-160-t,94,210);
   // The service ladder on the left pier, rung by rung, at a hand's spacing.
   const lx=shaftAt(360),y0=Math.max(top,t-20),y1=Math.min(bottom,t+H+20);
   g.fillStyle='#1a1410';g.fillRect(lx-22-l,y0-t,4,y1-y0);g.fillRect(lx+18-l,y0-t,4,y1-y0);
   g.fillStyle='#3a2c20';for(let y=Math.ceil(y0/22)*22;y<y1;y+=22)g.fillRect(lx-22-l,y-t,44,3);
   // The cage's cable from the drum, and the cage, its back wall behind the rider.
   for(let y=top;y<shaftCage.y-200;y+=212)g.drawImage(img,...shaftKitCuts.cable,cx-8-l,y-t,16,Math.min(212,shaftCage.y-200-y));
   g.drawImage(img,...shaftKitCuts.open,cx-62-l,shaftPlat[2]-196-t,124,216);
   // Each landing's planks and brackets.
   for(const [y] of shaftStops){
     // The bottom landing runs from the ladder's foot past the gate.
     const x0=shaftAt(320)-l,w=shaftAt(y===6907?1440:852)-shaftAt(320),v=shaftAt(y)-t;
     if(v<-20||v>H+40)continue;
     g.fillStyle='#2b1d12';g.fillRect(x0,v,w,9);g.fillStyle='#5b412a';g.fillRect(x0,v,w,3);
     g.fillStyle='#1b130c';for(let x=x0+24;x<x0+w;x+=96){g.beginPath();g.moveTo(x,v+9);g.lineTo(x+34,v+9);g.lineTo(x,v+40);g.fill()}
   }
 },
 front(){
   // The gate drawn across while the cage is moving.
   if(!shaftCage.moving)return;
   const x=shaftPlat[0]+2,y=shaftPlat[2]-176;
   g.strokeStyle='rgba(30,22,14,.92)';g.lineWidth=2;g.beginPath();
   for(let i=0;i<=6;i++){g.moveTo(x+i*19,y);g.lineTo(x+i*19,y+170)}
   for(let i=0;i<6;i++){g.moveTo(x+i*19,y);g.lineTo(x+i*19+19,y+170);g.moveTo(x+i*19+19,y);g.lineTo(x+i*19,y+170)}
   g.stroke()
 }
});
// The cage is a platform that moves; the room keeps the same array.
rooms.wireShaft.platforms.push(shaftPlat);
passageBook.addNode('wireShaft',[-2,4,1,7]);
passageBook.addEdges((edges,heard)=>{
 if(heard('wireShaft')){edges.push(['relay','wireShaft']);if(shaftProof())edges.push(['wireShaft','sixth'])}
});
passageBook.addTurns('wireShaft',{relay:'Go out through the door by the window at the top.',sixth:'Take the cage or the ladder to the bottom and open the lock gate.'});
passageBook.addTurns('relay',{wireShaft:'Take the service door beside the cage.'});
passageBook.addTurns('sixth',{wireShaft:'Go through the shaft door past the cage.'});
