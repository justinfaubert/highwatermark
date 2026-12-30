// All four plates share the same edge and button geometry. Only the hand
// and selection are transient. Work already done belongs to the household.
let closeWork;
const plates={
 proof:['Proof lamp','coil',7],bill:['The account','felt',4],cats:['Cats in blue','cat',5],
 meter:['The relay','coil',0],shoes:['Left shoe','felt',1],ship:['The packet','sail',2],
 glassPrint:['A print','rose',3],dogs:['Sixth Lock','coil',6],photo:['A wedding','lamp',3],scope:['The plaza','eye',-1]
};
const shoeTacks=[[356,307],[421,364],[505,302]];
function inspectClose(kind,i=0){
 closeWork={kind,i,start:clock,changed:-1,last:-1,zoom:false,pan:0,flip:false,
   msg:'',msgUntil:0,hit:-1,angle:-.88};
 tipTime=toastTime=noticeTime=0;setMode('inspect');beep('next')
}
function returnClose(){
 setMode('play');beep('next');closeWork=null
}
function closeChoose(i){
 const q=closeWork;
 q.i=i;beep('move')
}
function closeTurn(d){
 const q=closeWork;
 if(q.kind==='proof'){if(q.read==null)shiftProof(q,d);return}
 const n=q.kind==='meter'||q.kind==='cats'?2:q.kind==='ship'?6:q.kind==='scope'?3:0;
 if(n)closeChoose((q.i+n+d)%n)
}
function throwLever(q,h,b){
 let chair=hasLift(b),lamps=h.dance;
 if(q.i)lamps=!lamps;else chair=!chair;
 let next=chair?lamps?'both':'lift':lamps?'lights':'off';
 if(b.loss===2&&(!chair||lamps&&!b.loan)){
   q.msg='The brake is sealed while the men are waiting below.';q.msgUntil=clock+3;beep('miss');return
 }
 if(next==='both'&&!b.loan){
   next='off';q.msg='Both handles fell. Throw one alone, or find a second supply.';q.msgUntil=clock+4;
   q.hit=clock;beep('miss')
 }else{q.msgUntil=0;beep('latch')}
 q.old=[hasLift(b),h.dance];q.changed=clock;
 setHighPower(h,next)
}
function usePlate(i){
 if(mode!=='inspect')return;
 const q=closeWork,h=arc.journey.home,b=h.high;
 if(q.kind==='bill'){payNina(q,b);return}
 if(q.kind==='cats'){collarLatch(q,h,i);return}
 if(q.kind==='meter'){if(i!==undefined)q.i=i;throwLever(q,h,b);return}
 if(q.kind==='proof'){readProof(q,h.six);return}
 if(q.kind==='dogs'){turnDogs(q,h);return}
 if(q.kind==='glassPrint'||q.kind==='photo'){
   q.flip=!q.flip;q.changed=clock;beep('next');
   if(q.flip&&q.kind==='glassPrint')recordNote('sixPrint');
   else if(q.flip){b.photo=true;recordNote('highMarriage')}
 }else if(q.kind==='scope'){
   q.zoom=!q.zoom;beep('chair')
 }else if(q.kind==='shoes'){
   if(b.heel===3){returnClose();return}
   if(i!==undefined&&i!==b.heel){beep('miss');return}
   q.hit=clock;b.heel++;SFX.play('tack',{index:b.heel});
   if(b.heel===3)beep('cup')
 }else if(q.kind==='ship'){
   if(shipWhole(b)){
     if(!h.room.key){returnClose();return}
     b.loan=!b.loan;
     if(b.loan){h.room.lamp=false;setHighPower(h,'both')}
     else{setHighPower(h,'lift');h.room.lamp=true}
     beep('lock');return
   }
   if(i!==undefined)q.i=i;
   q.last=q.i;q.changed=clock;
   b.tiles[q.i]=(b.tiles[q.i]+1)%4;SFX.play('faience',{set:!b.tiles[q.i]});
   if(shipWhole(b)){beep('open');recordNote('highShip')}
 }
}
function handleKeepsake(dt){
 const q=closeWork,b=arc.journey.home.high;
 if(hit('pause')){returnClose();return}
 if(any('left','up'))closeTurn(-1);
 if(any('right','down'))closeTurn(1);
 if(confirm())usePlate();
 if(q.kind==='proof'&&mode==='inspect')tickProof(q);
 if(q.kind==='scope'&&mode==='inspect'){
   // Keep the same appointments on both sides of the glass. The two
   // telescopes are on fixed, safe floors. Every other plate stops time.
   T+=dt;local+=dt;elapsed+=dt;checkWatch(dt);
   q.pan=lerp(q.pan,[0,545,1020][q.i],1-Math.exp(-8*dt))
 }
 if(q.kind==='meter'){
   const tar=clock-q.hit<.15?.92:b.power==='both'?.53:b.power==='off'?-.83:-.02;
   q.angle=lerp(q.angle,tar,1-Math.exp(-15*dt))
 }
}
function plateWords(q,h){
 const b=h.high;
 switch(q.kind){
 case 'bill':return [b.account===11?'Paid in full':(11-b.account)+' G due  /  '+coins+' G',
   b.account===11?'The drawer slides home. One coin rolls the length of it before it falls flat.':
   !coins?'Your pockets are empty. The ledger stays open.':b.collected?'Nera trusted you with the rest of her bill. Each coin you leave here comes out of your purse.':'Nera works at the Sail Loft. Ask her for the money, or leave your own here. Each coin stays in the drawer.',b.account===11?'Put back':'Leave 1 G'];
 case 'cats':return [q.i?'Little cat':'Mother',b.passage?'Something slides back on the balcony above the cats. The linen stair is open.':q.i?'Somebody wore the glaze off the P on his collar.':'The big one has an eye on the house opposite. The little one wears a collar.',b.passage?'Put back':'Press'];
 case 'meter':return [q.i?'Lido lamps':'Night chair',q.msgUntil>clock?q.msg:
   (hasLift(b)?'The lift has power. ':'The lift is still. ')+(h.dance?'The Lido is lit. ':'The Lido is dark. ')+
   (b.loan?'Your room light carries the second load.':'To change over, lower one handle before raising the other.'),'Throw switch'];
 case 'shoes':return b.heel===3?['A firm heel',b.loss>=3?'The same small crescent of wear on both toes. Nina lives on the second floor.':'Ready for collection. Under the box, a bill made out to “my girl”.','Put back']:
   ['Tack  '+(1+b.heel)+' / 3','The heel is loose. Three brass tacks follow the curve of the leather. Seat them in order.','Tap in'];
 case 'proof':return proofWords(q,h);
 case 'dogs':return lockWords(q,h);
 case 'glassPrint':return q.flip?['In his hand','He did his sums in the margin. In the last column he has taken the cost of the wedding off his wages.','Turn over']:['Outside the chapel','Tomás has a little cut on his chin. Belén has a spot of blood on the tip of her nose.','Turn over'];
 case 'photo':return q.flip?['Under the flap','The graphite has come off on the lining. This photograph has been turned over a great many times.','Turn over']:
   ['The Lido',b.knew?'There is a third print somewhere, with the photographer squeezed between them.':'Somebody slipped the corner of this print under the glass to stop it rattling.','Turn over'];
 case 'ship':return shipWhole(b)?['House supply',b.loan?'Your window is dark. Both services have power. You can take your light back here or in your room.':h.room.key?'The vacant socket belongs to your red room. Let the lift and the Lido share your light?':'The house socket takes a room key. Berta lets a room over the plaza.',b.loan?'Take back':h.room.key?'Lend light':'Put back']:
   ['Blue faience','Six tiles move. Turn the pieces until the ship is upright and the rigging meets. A little brass pin seats with each fit.','Turn tile'];
 default:return [['The Lido','The bay','Red door'][q.i],q.i===0?
   h.high.amparo.at==='azul'?'A woman from upstairs. Her hand moves before the music begins.':'Teo’s silver cuffs are two white dots. Time passes while you watch.':
   q.i===1?'In the oval of glass you can make the whole bay disappear with your thumb.':
   h.at==='supper'?'Steam on the kitchen glass. Paz is in.':'That narrow stair is the one you came up.',q.zoom?'Pull back':'Draw near']
 }
}
function meterPlate(q,h){
 const b=h.high;
 const u=clamp((clock-q.changed)/.2,0,1);
 const a=q.angle+.012*Math.sin(clock*27),on=[hasLift(b),h.dance];
 line(312,262,312+151*Math.sin(a),262-151*Math.cos(a),'#41141a',6);
 line(313,262,313+150*Math.sin(a),262-150*Math.cos(a),'#cf2b12',2);
 for(let i=0;i<2;i++){
   const x=i?411:215,lit=on[i],e=lerp(Number(q.old?.[i]??lit),Number(lit),settle01(u)),y=448-e*109;
   if(q.i===i)shine(x,392,140,i?'#ff733952':'#00ddff4f');
   cartouche(x-49,308,98,178,q.i===i);
   line(x,337,x,455,'#040622',26);
   for(let k=0;k<8;k++)line(x-32,339+14*k,x-22,339+14*k,dim,2);
   line(x,392,x,y,'#9e4e28',18);line(x-2,392,x-2,y,gold,6);
   line(x-53,y,x+53,y,'#0c1027',44);
   line(x-52,y,x+52,y,ormolu(y-20,40),40);
   line(x-43,y,x+43,y,enamel(y-18,36,['#4a1421','#f96046','#f4c498','#c2171c','#651b19','#460822']),36);
   if(lit)shine(x,512,64,'#ffc8479f');
   pix(i?'Lido':'Lift',x,504,3,lit?cream:dim);
   if(q.i===i)pix('>',x-83,y-11,3,gold)
 }
 if(clock-q.hit<.29)shine(322,153,199,'#ff68397b')
}
function shoePlate(q,b){
 // The piece on the right of the box comes forward on the bench.
 g.drawImage(art.keepsakes,627,0,627,627,0,0,627,627);
 g.save();g.translate(423,325);g.rotate(-.13);
 g.shadowColor='#090312';g.shadowBlur=11;g.shadowOffsetY=10;
 g.beginPath();g.moveTo(-83,-90);g.quadraticCurveTo(0,-109,83,-90);
 g.bezierCurveTo(167,112,-168,112,-83,-90);g.closePath();
 g.fillStyle='#421516';g.fill();g.shadowBlur=0;g.shadowOffsetY=0;
 g.strokeStyle='#f5ad5d';g.lineWidth=8;g.stroke();g.clip();
 g.drawImage(art.keepsakes,1036,391,84,94,-103,-106,214,186);
 g.fillStyle='#83401e75';g.fillRect(-116,-115,238,200);
 g.restore();
 for(let i=0;i<3;i++){
   const [x,y]=shoeTacks[i],set=i<b.heel;
   if(i===b.heel)shine(x,y,61+8*Math.sin(clock*5),'#ffde5fca');
   if(!set)line(x,y,x-12,y-40,'#ffe69b',6);
   const a=x-(set?0:12),v=y-(set?0:40);
   g.beginPath();g.arc(a,v,12,0,rad);g.fillStyle=ormolu(v-12,24);g.fill();
   line(a-6,v-2,a+5,v+2,'#522b1d',2);
   if(i===b.heel-1&&clock-q.hit<.19){
     const p=(clock-q.hit)/.19;
     g.save();g.translate(x,y-13-146*p*p);g.rotate(.16+.56*p);g.globalAlpha=1-p;
     line(0,-18,222,-18,'#521d19',30);line(0,-27,219,-27,'#f5a653',5);
     line(0,-57,0,0,enamel(-58,60,['#ffefbd','#714346','#241c32','#ffcc87']),71);g.restore()
   }
 }
}
function shipPlate(q,b){
 for(let k=0;k<16;k++){
   const x=k%4*157,y=(k>>2)*157,i=shipPieces.indexOf(k);
   g.save();g.translate(x+78.5,y+78.5);
   if(i>=0)g.rotate((b.tiles[i]-(q.last===i?1-settle01(clamp((clock-q.changed)/.18,0,1)):0))*rad/4);
   g.drawImage(art.keepsakes,x+1,628+y,155,155,-78,-78,156,156);
   g.restore();
   if(i===q.i&&!shipWhole(b)){
     g.lineWidth=12;g.strokeStyle='#26142ccc';g.strokeRect(x+6,y+6,145,145);
     g.lineWidth=6;g.strokeStyle=ormolu(y,157);g.strokeRect(x+6,y+6,145,145)
   }
   if(i>=0){
     g.beginPath();g.arc(x+19,y+20,11,0,rad);g.fillStyle='#150d22';g.fill();
     facet(x+19,y+20,9,b.tiles[i]?'#ed412e':'#30ffd1')
   }
 }
 if(shipWhole(b)){
   g.save();g.translate(313,314);g.globalAlpha=.94;compassRose(0,0,1.62,true);
   facet(0,0,17,b.loan?'#52ffac':'#ffa92e');g.restore()
 }
}
function photoPlate(q){
 const f=clamp((clock-q.changed)/.43,0,1),side=f>=.5?q.flip:!q.flip;
 g.save();g.translate(313,313);g.scale(Math.max(.02,abs(Math.cos(f*Math.PI))),1);g.translate(-313,-313);
 if(!side&&q.kind==='glassPrint')g.drawImage(art.lockFaces,628,0,626,626,0,0,627,627);
 else if(!side)g.drawImage(art.keepsakes,627,627,627,627,0,0,627,627);
 else{
   g.fillStyle=enamel(0,627,['#c39b61','#ffebba','#dfc091','#c99760']);g.fillRect(0,0,627,627);
   for(let i=0;i<690;i++){
     g.fillStyle=i%2?'#5c291525':'#ffffe229';g.fillRect(i*761%620,i*i*157%619,3,1+i%5)
   }
   g.save();g.translate(295,123);g.rotate(-.09);
   g.font='italic 39px Georgia, serif';g.fillStyle='#472931';g.textAlign='center';
   (q.kind==='glassPrint'?['Belén  +  Tomás','','Rent       6','Ring       9','Razor     1','Band       8','','Owe the band  8']:['Paz and Amparo','our wedding night','','To my mother','14, Calle del Aire','','Try again in April.']).forEach((s,i)=>g.fillText(s,0,63*i));
   g.restore()
 }
 g.restore();
 if(!side)shine(586,56,61+6*Math.sin(clock*9),'#ffdc7942')
}
function throughGlass(q,h){
 const k=q.zoom?1.35:.79;
 g.save();g.translate(313,313);g.scale(k,k);g.translate(-clamp(q.pan+355,313/k,1600-313/k),q.zoom?-526:-400);
 g.drawImage(art.azul,0,0,1600,800);
 plazaLights(h);plazaSteps(h);lidoSign(h);lampString(h,1,494,306,510,62,12);
 neighbour(h,true);
 if(h.at==='azul')drawStreetPaz(h,632);
 g.restore();
 const v=g.createRadialGradient(313,313,214,313,313,312);
 v.addColorStop(0,'#30082800');v.addColorStop(.82,'#08051c73');v.addColorStop(1,'#02061afc');g.fillStyle=v;g.fillRect(0,0,627,627);
 for(let i=0;i<72;i++){
   g.save();g.translate(313,313);g.rotate(i*rad/72);
   line(0,304,0,i%6?295:281,'#fcdb83',3);g.restore()
 }
}
function paintKeepsake(){
 const q=closeWork,h=arc.journey.home,b=h.high;
 const [title,stamp,f]=plates[q.kind],[heading,caption,label]=plateWords(q,h);
 const cycle=q.kind==='proof'&&q.read==null||['meter','scope','cats'].includes(q.kind)||q.kind==='ship'&&!shipWhole(b);
 const x=59,y=123,w=464;
 g.save();dark(.66);
 cartouche(33,92,894,526,false,'#e5b269');cartouche(45,105,492,499,true);
 g.save();g.translate(x+w/2,y+w/2);
 const scale=w/627*(.88+.12*settle01(clamp((clock-q.start)/.24,0,1)));
 g.scale(scale,scale);g.translate(-313.5,-313.5);g.beginPath();g.rect(0,0,627,627);g.clip();
 g.imageSmoothingEnabled=true;
 if(f===0){g.drawImage(art.keepsakes,0,0,627,627,0,0,627,627);meterPlate(q,h)}
 if(f===1)shoePlate(q,b);
 if(f===2)shipPlate(q,b);
 if(f===3)photoPlate(q);
 if(f===4)paintLedger(q,b);
 if(f===5)paintCatPlate(q,b);
 if(f===6)paintDogs(q);
 if(f===7)paintProof(q,h.six);
 if(f<0)throughGlass(q,h);
 g.restore();
 streetCameo(stamp,732,149);pix(title,732,207,3,gold);line(575,243,888,243,'#a86943');
 pix(heading,732,266,2,cold);
 prose(caption,573,322,320,22);
 if(f===7&&cycle){
   for(const i of [0,1,2])choiceRects.push([x+i*w/3,y,w/3,w,()=>i===1?usePlate():closeTurn(i-1)])
 }else if(f===0||f===5)for(let i=0;i<2;i++)choiceRects.push([x+i*w/2,y,w/2,w,()=>usePlate(i)]);
 else if(f===2&&!shipWhole(b))shipPieces.forEach((k,i)=>choiceRects.push([x+k%4*w/4,y+(k>>2)*w/4,w/4,w/4,()=>usePlate(i)]));
 else if(f===1&&b.heel<3)shoeTacks.forEach(([a,v],i)=>choiceRects.push([x+a*w/627-40,y+v*w/627-69,80,95,()=>usePlate(i)]));
 else choiceRects.push([x,y,w,w,()=>usePlate()]);
 if(cycle){
   btn('<',594,460,54,58,false,()=>closeTurn(-1),3);
   btn('>',865,460,54,58,false,()=>closeTurn(1),3)
 }
 const key=wasTouch?'':controller?'A ':'E ';
 btn(key+label,730,460,cycle?206:320,58,true,()=>usePlate(),2);
 btn((wasTouch?'':controller?'B  ':'Esc  ')+'Back',730,533,320,47,false,returnClose,2);
 g.restore()
}
