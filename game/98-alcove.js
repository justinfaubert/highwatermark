// The blue jar stays here when its owner goes to sea. Move gold directly
// between the two balances so a full jar never swallows the change.
function alcoveJar(r){
 const put=Math.min(9999-r.jar,Math.floor(coins)),take=r.jar,choices=[];
 function offer(label,n){
   if(!n)return;
   choices.push([label+'   '+abs(n)+' G',()=>{
     coins-=n;r.jar+=n;beep('coin');
     note(r.jar+' G in the jar   /   '+coins+' G on hand')
   }])
 }
 if(put>1)offer('Put in',1);
 offer('Put in',put);
 if(take>1)offer('Take out',-1);
 offer('Take out',-take);
 const inscription=take===9999?'The lid barely fits.':take?'The lid sits on a scrap of felt.':'On the bottom, in blue, somebody has written “for the sea”.';
 askLiria('The blue jar',inscription+'   '+take+' G in the jar.   '+coins+' G on hand.',choices)
}
function alcoveView(r){
 const first=!r.viewed,celia=which==='celia';
 r.viewed=true;
 if(!r.lamp&&!r.signal){
   r.signal=1;recordNote('blueSignal');
   say([[localHero(),celia?'Someone’s answering me. Two little flashes from the kitchen under the Bell.':'Two flashes. I think I’ve just told somebody’s husband it’s safe to come home.']]);
   return
 }
 if(r.signal===2&&!r.lamp){
   say([[localHero(),celia?'Good night to you too, Alma.':'She’s still up. I’ll give her one more for the road.']]);return
 }
 const text=first?(celia?
   'When I was little I could cover the Lower Bell with a penny. I used to say I’d bought it.':
   'A boy could stand on that rail and spit into the funnel of the ferry. I see he’s thought of it.')
 :!r.lamp?(celia?
   'There. Twice, in the kitchen under the Bell. Good night to you too.':
   'Two flashes. I think I’ve just told somebody’s husband it’s safe to come home.')
 :r.rested?(celia?
   'I woke up knowing which way the door was. It’s been years since that happened.':
   'That boat in the picture over my bed. There she is. Red thread at the head of the sail.')
 :(celia?
   'Somebody under the Bell keeps lifting a lamp to the window. Perhaps if I put mine out.':
   'I wonder if they can see my light from the kitchens under the Bell.');
 say([[localHero(),text]])
}
function alcoveObjects(near,h){
 const r=h.room;
 near(230,481,h.high.loan?'Recall power':r.lamp?'Put out lamp':'Light lamp','wick',()=>{
   if(h.high.loan){h.high.loan=false;if(h.high.power==='both')setHighPower(h,'lift')}
   r.lamp=!r.lamp;beep('lock')
 },true,62,96);
 near(306,519,'Blue jar','blueJar',()=>alcoveJar(r),true,68,90);
 near(640,519,'Look out','balcony',()=>alcoveView(r),true,148,90);
 near(1117,519,'Your bed','rest',()=>{
   const detail=r.rested?'The lavender in the pillowcase has rubbed off on your hair.':
     which==='celia'?'The door is red on the street side. They saved the blue for me.':
     'Red outside, blue inside. I could tell which way I was going even in my sleep.';
   askLiria('Your bed',detail+' The bell will wake you in time to meet Paz.',[
     ['Catch your breath',()=>{r.rested=true;heal()}],
     ['Sleep until just before shift change',()=>{r.rested=true;restToShift();fade=.65}]
   ])
 },true,117,90)
}

// Painted in source coordinates. Keep the skiff in phase with the tiny
// red pennant visible from the Mill, even while the player is indoors.
function alcoveLights(r){
 const flicker=.55*Math.sin(T*8)+.33*Math.sin(T*11.7)+.12*Math.sin(T*17);
 if(!r.lamp){
   // Keep the bay lit through the opening. The shadow reaches the
   // furniture at its sides before the moonlit tiles under the window.
   const dusk=g.createRadialGradient(835,500,212,835,500,524);
   dusk.addColorStop(0,'#02093f00');dusk.addColorStop(.54,'#090f4987');dusk.addColorStop(1,'#0a103bcc');
   g.fillStyle=dusk;g.fillRect(0,0,1671,941);
   poly([[304,503],[321,503],[319,513],[330,520],[332,532],[294,532],[297,519],[306,512]],'#241d4bed');
   line(300,526,304,520,'#9387a579',2);
   shine(836,110,87,'#638afa50')
 }else{
   shine(313,526,285+flicker*12,'#ff8e3029');
   shine(313,526,87+flicker*6,'#ffac4c6d');
   shine(313,526,21+flicker*3,'#ffe38b99')
 }
 // Two answers from the kitchen, reflected separately from the stars.
 if(r.viewed&&!r.lamp){
   const beat=(T%4.6),glow=Math.max(0,1-Math.min(abs(beat-.37),abs(beat-1.1))/.29);
   if(glow>0){
     g.save();g.globalAlpha=glow;shine(872,546,24,'#ff963be3');star(872,546,5,'#fff3b1');
     g.fillStyle='#ffdd89bf';
     for(let i=0;i<10;i++)g.fillRect(870+3*Math.sin(4*T+i),568+4*i,3+i*.6,1.5);
     g.restore()
   }
 }
 shine(1246,666,210+flicker*9,r.lamp?'#ff732017':'#ff812058');
 for(const x of [1239,1254]){
   const draft=Math.sin(T*13.1+x)+Math.sin(T*5+x);
   shine(x,665,48+draft*3,'#ff993962');
   poly([[x-3,668],[x-2,663],[x+draft,657-draft],[x+3,665],[x+2,668]],'#fff3aa');
   g.fillStyle='#fffde2';g.fillRect(x-1,664,2,4)
 }
}
function alcoveBreeze(lit){
 for(const x of [535,1135]){
   // A strand of the curtain tie occasionally catches the sea breeze.
   const side=x<800?1:-1;
   const wind=side*(10+3*Math.sin(1.9*T)+6*Math.sin(T*3.5+x)*Math.pow(Math.sin(T*.64+x),4));
   const tip=x+wind,end=627-wind*wind/82;
   line(x,576,tip,end,'#511d2b',3);line(x+1,576,tip+1,end,'#f5a83a',1);
   poly([[tip,end-4],[tip+4,end],[tip+1,end+4],[tip-3,end+1]],'#ffa92c');
   for(let i=-2;i<=2;i++)line(tip,end+2,tip+wind*.32+i*1.4,end+13,i%2?'#994423':'#e59b35',1.5)
 }
 // A few lost petals in the opening, then dust in the wick light.
 for(let i=0;i<4;i++){
   const k=(T*.126+i*.367)%1;
   if(k>.48)continue;
   const x=(i%2?1128:539)+(i%2?-1:1)*(k*193+Math.sin(k*22+i)*18);
   const y=(i%2?349:332)+k*924;
   g.save();g.translate(x,y);g.rotate(k*29+i);
   g.fillStyle='#dc4733';g.fillRect(-3,-1,6,1.5+2*Math.sin(k*50));g.fillStyle='#ff9868';g.fillRect(-2,-2,2,2);g.restore()
 }
 if(lit)for(let i=0;i<23;i++){
   const k=(i*97+T*(7+i%5))%200;
   if(abs(k-100)>72)continue;
   g.fillStyle=i%3?'#ffe597a0':'#fff4cbba';
   g.fillRect(214+i*43%214+10*Math.sin(i+T),635-k,2,2)
 }
}
function paintAlcove(h){
 const r=h.room,dusk=wardDusk(h);
 g.save();g.translate(-leftEdge(),0);g.scale(1280/1671,720/941);
 g.imageSmoothingEnabled=true;
 g.drawImage(art.alcove,0,0,1671,941);
 // The last streak of sunlight on the bay recedes as the street lamps
 // brighten outside. Local lights and the kitchen signal stay legible.
 g.save();
 g.fillStyle='rgba(6,9,62,'+(.03+dusk*.18)+')';g.fillRect(0,0,1671,941);
 g.globalAlpha=1-dusk;shine(864,506,288,'#ff714335');
 g.restore();
 for(let i=0;i<64;i++){
   const k=T*(1+i%3)+i*41;
   if(Math.sin(k)<.4)continue;
   g.fillStyle=i%4?'#8eefff78':'#ffda98c4';
   g.fillRect(575+i*137%517+5*Math.sin(k),568+i*53%80,3+i%11,1.4)
 }
 for(const [x,y] of [[721,373],[859,330],[926,343],[974,354],[747,320]]){
   const pulse=Math.sin(T*2.24+x);
   if(pulse>.7)shine(x,y,5+10*(pulse-.7),'#bfc2ff85')
 }
 distantSkiff(832,614,209,.218);
 alcoveLights(r);alcoveBreeze(r.lamp);
 g.restore()
}
