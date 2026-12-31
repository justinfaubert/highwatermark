// The Wire Shaft. The signal cage's cable drops through a cross-section of
// the city: the winding house, the flats, the salt line and the lock gate.
// The cage runs only once Sixth Lock's proof has been read, as before. The
// service ladder is always there, so the shaft can be climbed on foot, and
// the gate at the bottom opens only as Sixth Lock already allows.
const shaftCuts={open:[338,41,244,429],cable:[745,44,41,424],weight:[979,45,188,421],
 desk:[1252,91,260,330],supper:[22,603,262,333],cat:[330,602,262,334],roots:[638,602,259,335],water:[945,603,259,332],gate:[1250,602,262,335]};
const shaftStops=[[905,'the winding house'],[2396,'the flats'],[4503,'the salt line'],[6907,'the lock gate']];
const shaftRungs=[[622,'the winding house'],[905,'the cage landing'],[2396,'the flats'],[4503,'the salt line'],[6907,'the lock gate']];
const shaftCage={y:905,to:905,moving:false};
const shaftPlat=[847,977,905];
const shaftProof=()=>!!arc.journey?.home?.six?.proof;
const shaftEvening=()=>{const t=arc.journey?.home?.t??0;return t>=150};
const shaftHeld=()=>say([['Wire cage','The brake is down. A card is wired to the lever: CAR HELD. APPLY TO THE RELAY ROOM.']]);
function shaftOnCage(p){return p.ground&&abs(p.y-shaftPlat[2])<3&&p.x>=shaftPlat[0]&&p.x<=shaftPlat[1]}
function shaftSend(y){
 if(!shaftProof())return shaftHeld();
 if(abs(shaftCage.y-y)<2)return;
 shaftCage.to=y;shaftCage.moving=true;SFX.play('chairChain',{distance:0,side:0})
}
function shaftLadder(here){
 const i=shaftRungs.findIndex(([y])=>y===here),opts=[];
 if(i>0)opts.push(['Climb up to '+shaftRungs[i-1][1],()=>arrive('wireShaft',360,shaftRungs[i-1][0],1)]);
 if(i<shaftRungs.length-1)opts.push(['Climb down to '+shaftRungs[i+1][1],()=>arrive('wireShaft',360,shaftRungs[i+1][0],1)]);
 askLiria('Service ladder','Iron rungs, cold and a little greasy. They run the whole height of the shaft.',opts)
}
paintedRoom('wireShaft',{name:'The Wire Shaft',label:'Wire Shaft',
 plates:[['shaftTop',0,0,1774,1774],['shaftMid',0,1774,1774,1774],['shaftShoes',0,3548,1774,1774],['shaftLock',0,5322,1774,1774]],
 chart:[-2,4,1,7],s:6917,floor:7084,
 ground:[
   // The winding house: the window sill, the beam, the drum floor, the pier
   [0,700,622],[700,1100,640],[1100,1480,597],[1430,1774,670],
   // Service landings built out to the cable, one at each stop
   [320,852,905],[320,852,2396],[320,852,4503],[560,1440,6907],
   // What else a foot can find: the cat's sill, the roots, the single boot, the rocks
   [1040,1400,2654],[330,760,3274],[1210,1360,4993],[0,230,6842],[1460,1774,6742],
   shaftPlat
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
 views:[
   {x:640,y:905,art:'shaftKit',cut:shaftCuts.desk,say:()=>shaftEvening()?'The relay desk, through a slot in the wall. The night log is open.':'The relay desk, through a slot in the wall. Every switch is down.'},
   {x:610,y:2396,art:'shaftKit',cut:shaftCuts.supper,say:()=>shaftEvening()?'A flat behind the shaft wall. Supper is on the table.':'A flat behind the shaft wall. The table is laid for later.'},
   {x:1220,y:2654,art:'shaftKit',cut:shaftCuts.cat,say:()=>shaftEvening()?'The cat has the bed until someone comes up.':'A cat asleep on a made bed. The window is open a crack.'},
   {x:545,y:3274,art:'shaftKit',cut:shaftCuts.roots,say:'Roots have come through the wall. There is a garden somewhere above.'},
   {x:700,y:4503,art:'shaftKit',cut:shaftCuts.water,say:'Cistern water behind the stones, level with the flood mark.'},
   {x:1000,y:6907,art:'shaftKit',cut:shaftCuts.gate,say:'The lock gate close to. Iron straps, and salt on every bolt.'}
 ],
 objects(near){
   const p=hero,on=shaftOnCage(p);
   if(on&&!shaftCage.moving)near(912,shaftPlat[2],'Cage lever','coil',()=>{
     if(!shaftProof())return shaftHeld();
     const opts=shaftStops.filter(([y])=>abs(y-shaftCage.y)>2).map(([y,n])=>[(y<shaftCage.y?'Up to ':'Down to ')+n,()=>shaftSend(y)]);
     askLiria('Wire cage','The cable hums against your palm. The cage hangs off it like a drop of water.',opts)
   },true,60,90);
   for(const [y,n] of shaftStops)
     if(!on&&abs(p.y-y)<4&&abs(shaftCage.y-y)>2&&p.x>700&&p.x<860)near(800,y,'Call the cage','coil',()=>shaftSend(y),p.ground,70,90)
 },
 step(p,dt){
   const on=shaftOnCage(p);
   if(shaftCage.moving){
     const d=shaftCage.to-shaftCage.y,v=Math.min(720,40+abs(d)*2.2);
     shaftCage.y=abs(d)<=v*dt?shaftCage.to:shaftCage.y+Math.sign(d)*v*dt;
     if(shaftCage.y===shaftCage.to){shaftCage.moving=false;beep('next')}
   }
   shaftPlat[2]=Math.round(shaftCage.y);
   if(on){p.y=shaftPlat[2];p.vy=Math.max(0,p.vy);if(shaftCage.moving)p.x=clamp(p.x,857,967)}
 },
 paint(){
   // The counterweight rises as the cage goes down, on its own cable off the drum.
   const l=leftEdge(),img=art.shaftKit;if(!img)return;
   const wy=905+6907-shaftCage.y,top=600-scrollYpx;
   for(let y=top;y<wy-scrollYpx-150;y+=212)g.drawImage(img,...shaftCuts.cable,1170-l,y,20,212);
   g.drawImage(img,...shaftCuts.weight,1180-47-l,wy-195-scrollYpx,94,210);
   // The service ladder on the left pier, rung by rung.
   const y0=Math.max(600,scrollYpx-20),y1=Math.min(6920,scrollYpx+H+20);
   g.fillStyle='#1a1410';g.fillRect(338-l,y0-scrollYpx,4,y1-y0);g.fillRect(378-l,y0-scrollYpx,4,y1-y0);
   g.fillStyle='#3a2c20';for(let y=Math.ceil(y0/22)*22;y<y1;y+=22)g.fillRect(338-l,y-scrollYpx,44,3);
   // The cage, its back wall behind the rider.
   g.drawImage(img,...shaftCuts.open,912-61-l,shaftPlat[2]-196-scrollYpx,122,215);
   // Each landing's planks and brackets.
   for(const [y] of shaftStops){
     const x0=(y===6907?560:320)-l,w=(y===6907?880:532),v=y-scrollYpx;
     if(v<-20||v>H+40)continue;
     g.fillStyle='#2b1d12';g.fillRect(x0,v,w,9);g.fillStyle='#5b412a';g.fillRect(x0,v,w,3);
     g.fillStyle='#1b130c';for(let x=x0+30;x<x0+w;x+=120){g.beginPath();g.moveTo(x,v+9);g.lineTo(x+40,v+9);g.lineTo(x,v+46);g.fill()}
   }
 },
 front(){
   // The gate drawn across while the cage is moving.
   if(!shaftCage.moving)return;
   const x=851,y=shaftPlat[2]-176;
   g.strokeStyle='rgba(30,22,14,.92)';g.lineWidth=2;g.beginPath();
   for(let i=0;i<=6;i++){g.moveTo(x+i*20,y);g.lineTo(x+i*20,y+170)}
   for(let i=0;i<6;i++){g.moveTo(x+i*20,y);g.lineTo(x+i*20+20,y+170);g.moveTo(x+i*20+20,y);g.lineTo(x+i*20,y+170)}
   g.stroke()
 }
});
passageBook.addNode('wireShaft',[-2,4,1,7]);
passageBook.addEdges((edges,heard)=>{
 if(heard('wireShaft')){edges.push(['relay','wireShaft']);if(shaftProof())edges.push(['wireShaft','sixth'])}
});
passageBook.addTurns('wireShaft',{relay:'Go out through the door by the window at the top.',sixth:'Take the cage or the ladder to the bottom and open the lock gate.'});
passageBook.addTurns('relay',{wireShaft:'Take the service door beside the cage.'});
passageBook.addTurns('sixth',{wireShaft:'Go through the shaft door past the cage.'});
