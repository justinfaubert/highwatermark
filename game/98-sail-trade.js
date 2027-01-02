// The sail belongs to the sisters. A traveller can meet the cost without
// visiting the pay window and recover the wages afterwards. The next watch
// is the deadline for the work, even if the sisters spend it in other rooms.
const sailTrade=(()=>{
 const materials=[
   {id:'wax',name:'Moth wax',price:2,source:'Lamp moths   /   Wing cases',
    description:'Warm between the fingers. Inez draws her thread through it to keep out the wet.'},
   {id:'wire',name:'Brass wire',price:3,source:'Wardens   /   Shield rims',
    description:'Still curled to the shape of the shield. Inez bends it into hooks at the Lower Bell.'},
   {id:'thread',name:'Silk thread',price:5,source:'Lamp moths and lantern kites',
    description:'Fine enough to mend a veil. Wax it and bind a hook with it for Nico’s longlines.'}
 ];
 const stock=(j=arc.journey)=>j?.sailBag||{wax:0,wire:0,thread:0};
 const hasGoods=j=>materials.some(m=>stock(j)[m.id]);
 const canBind=j=>materials.every(m=>stock(j)[m.id]);
 const barter=j=>stock(j).wax&&stock(j).wire;
 // A name on the cost sheet long before there is a hull. These
 // choices can wait. Nobody forces a christening into the handover.
 const names=[
   ['The Mayor’s Drawers','You’ll have to paint the back of it. I can’t do the lettering without laughing.',
    'I said the name out loud to try it. Three men on the quay looked up.',
    'You’re going to want a good strong clothesline for the painter.'],
   ['Sunday','Oh. I like that. I used to think everybody got one.',
    'Birdy wrote it down in her best hand, the one she uses for the names of ships.',
    'Sunday? You’ll have half the fleet following you out, hoping for a day off.'],
   ['The Seventh Light','When we get her in the water, take me out there. I want to see it from the other side.',
    'She put a little dot of yellow paint over the i. It was still wet when she folded the paper.',
    'Keep a lantern burning in the bow. When there’s no wind you should be able to count them again.']
 ];
 for(const [i,[name,,memory]] of names.entries())fieldNotes['keel'+i]=[name,memory];
 function christen(j){
   askLiria('Birdy','There’s a space for the name on the order. I’ve borrowed a pencil. What shall I put?',names.map(([name,reply],i)=>[name,()=>{
     j.boatName=i;recordNote('keel'+i);
     say([[localHero(),name+'.'],['Birdy',reply]])
   }]))
 }
 function boat(j){return names[j?.boatName]}
 function valid(j){
   const b=j.sailBag;
   return (j.boatName==null||j.reef&&Number.isInteger(j.boatName)&&!!boat(j))&&
     (b==null||typeof b==='object'&&!Array.isArray(b)&&
     materials.every(({id})=>Number.isInteger(b[id])&&b[id]>=0&&b[id]<=99)&&
     [b.moths,b.rims].every(n=>Number.isInteger(n)&&n>=0&&n<3))&&
     (j.sailSpan==null||Number.isFinite(j.sailSpan)&&j.sailSpan>0&&j.sailSpan<=240)&&
     ['boundHooks','sailVisit','sailHelp'].every(k=>j[k]==null||typeof j[k]==='boolean')
 }
 // The rim has enough good wire once in three. The first two moths
 // yield wax and then silk. Keeping the cycle on the journey lets the
 // player farm without rerolling the cartridge or combat random streams.
 function salvage(e){
   if(!inStory()||!['moth','kite','warden'].includes(e.type))return;
   const j=arc.journey;
   const bag=j.sailBag??={wax:0,wire:0,thread:0,moths:0,rims:0};
   let id;
   if(e.type==='warden'){
     if(!bag.rims)id='wire';
     bag.rims=(bag.rims+1)%3
   }else if(e.type==='moth'){
     id=['wax','thread',null][bag.moths];
     bag.moths=(bag.moths+1)%3
   }else id='thread';
   if(!id||bag[id]>=99)return;
   bag[id]++;
   recordNote('rigging');
   float(e.x,e.y-107,materials.find(m=>m.id===id).name,gold)
 }
 function progress(j=arc.journey){
   if(j?.reef||j?.sailReady)return 1;
   if(!j?.shared)return 0;
   return clamp(1-(j.nextWatch-T)/(j.sailSpan||240),0,1)
 }
 function stage(j=arc.journey){
   return j?.reef?'worn':j?.sailReady?'ready':!j?.shared?'pattern':progress(j)<.5?'cut':'seam'
 }
 function bell(j){
   const cel=which==='celia';
   say([
     ['Birdy','Seven. I counted seven lights that time.'],
     [localHero(),cel?'The last one was under the water.':'I saw six on the hill. Where was the seventh?'],
     ['Birdy','Down by the pier. I’ll show you. Here, quick.'],
     ['Birdy','Put your thumb there. The wind’s got the pattern.','offcutPattern'],
     [localHero(),cel?'You’ve drawn a patch on our sail. We haven’t even bought the cloth.':'Whose boat? I’ve seen bigger sails on a laundry line.','offcutPattern'],
     ['Birdy',cel?'That’s where you put the kettle down. You had the whole table.':'Ours. It has to be small. We’re keeping it in the kitchen.'],
     ['Birdy',j.paid?'You’ve got my six pennies. That’s enough for Inez to start cutting.':'The porter has my six pennies. West end of the low road, under the washing. That’s the deposit on the sail.'],
     ['Birdy','Keep the spurs. Kick again in the air. I’ll meet you on the blue awning, down the right stair.']
   ],()=>prize('Tide spurs'))
 }
 function deposit(j,goods){
   if(j.shared||!j.rung)return;
   if(goods){
     if(!barter(j))return;
     j.sailBag.wire--;j.sailBag.wax--
   }else{
     if(coins<6)return;
     coins-=6
   }
   j.shared=true;j.sailSpan=clamp(j.nextWatch-T,STEP,240);
   recordNote('sail');infoUpdate();
   say([
     ['Birdy',goods?'Good wire. Inez wants hooks for the longlines. The wax and this will cover the cloth.':
        j.paid?'That’s the lot. I’ll run it over to Inez.':'Out of your own pocket? Get my six from the porter before he shuts the window.'],
     [localHero(),which==='celia'?'What did you put down for the name?':'Has she picked out a name yet?'],
     ['Birdy',which==='celia'?'I left it for you. Something indecent. We’ll have to sail past the town hall.':'Celia picked one so long we’d have to write the last of it underneath. You can have a go.'],
     ['Birdy','I’ll save you the first offcut. Come back here after the next bell, or go help Inez at the Lower Bell.']
   ])
 }
 function offer(j){
   const options=[];
   if(coins>=6)options.push([j.paid?'Give her the six pennies':'Cover the deposit    6 G',()=>deposit(j,false)]);
   if(barter(j))options.push(['Trade one wire and one wax',()=>deposit(j,true)]);
   options.push(['Ask about the sailmaker',()=>say([
     ['Birdy','Inez sits under the loft stair at the Lower Bell. Take the ferry. You can smell her beeswax halfway across.'],
     [localHero(),'What’s she paying?'],
     ['Birdy','Three for brass wire, two for moth wax. I can get her to take one of each for the deposit. Silk’s worth five.'],
     ['Birdy','The shields on the Viaduct have brass round the edges. Be careful if you go up there.']
   ])]);
   const prompt=!j.paid?'Six pennies to start the sail. Mine are at the pay window under the washing. Can you lend them to me till you get up there?':
     coins<6?'You spent it? Well, Inez takes wire and wax. If we get both she’ll put the sail on the table.':
     'I promised Inez six pennies to start the sail. She’s holding the cloth for us. Have you got them?';
   askLiria('Birdy',prompt,options)
 }
 function give(j){
   say([
     ['Birdy','Arms up. Let me fit this before you go throwing yourself off a roof.','offcutGift'],
     ['Birdy','Make a fist. That’s right. Now the other one.','offcutGift'],
     ...(j.sailHelp?[
       [localHero(),which==='celia'?'Oh, Birdy. You left my crooked stitch in.':'When did you get it? I sat with Inez till the bell.'],
       ['Birdy',which==='celia'?'Of course I did. That inch is yours.':'She ran it across on the pilot boat. I could hear him swearing from up on the roof.']
     ]:[
       [localHero(),which==='celia'?'How much of the sail did you take?':'You’ve hemmed it twice. Who tried it the first time?'],
       ['Birdy',which==='celia'?'Just the corner. I hemmed it myself. See the double row of stitches?':'Me. The first time I came down in a tray of anchovies.']
     ]),
     ['Birdy','Kick twice and hold up as you start to fall. Let go to fold it.'],
     ['Birdy','Try the high ridge, west of the bell. When the flags stretch out, you can ride the wind all the way to the rain wheel.']
   ],()=>{j.reef=true;recordNote('reef');prize('Sail offcut')})
 }
 function bind(j,t){
   if(!canBind(j))return;
   for(const m of materials)j.sailBag[m.id]--;
   coins+=18;prize('Longline hooks   +18 G');
   if(j.boundHooks)return;
   j.boundHooks=true;recordNote('longline');
   say([
     ['Inez','Fold the wire back on itself. Pull the thread through the wax. Now turn it round the shank, tight as you can.'],
     [localHero(),which==='celia'?'That’s my mother’s knot.':'When I was small I used to lose half my bait before the line hit the water.'],
     ['Inez',which==='celia'?'She taught me. I used to slip a hook every time I hit a big bream.':'That’s a lovely way to feed a fish. Here, try the next one.'],
     ['Inez','Eighteen gold for a set. I’ll take all you can make. These are for Nico.'],
     ['Inez',t.net?'He’ll pay you three extra on each new stretch you clear.':'If you buy into his net on the quay, he’ll pay you three extra on each new stretch you clear.']
   ])
 }
 function sell(j,t){
   const b=stock(j),prices=[];
   if(canBind(j))prices.push(['Bind hooks    +18 G',()=>bind(j,t)]);
   for(const {name,id,price} of materials){
     if(!b[id])continue;
     prices.push([name+'  x'+b[id]+'    +'+price+' G each',()=>{
       if(!b[id])return;
       b[id]--;coins+=price;prize(name+'   +'+price+' G')
     }])
   }
   askLiria('Inez','I buy by the piece. Or bring one wire, one wax and one silk. We can bind a set of hooks for eighteen gold.',prices)
 }
 function help(j){
   if(!j.shared||j.sailReady)return;
   // Work until the watch turns. Use the same street clock as paid
   // rooms and supper. Never advance combat, grant sleep or heal wounds.
   const h=streetBook(j);
   let next=h.t+clamp(j.nextWatch-T+.01,.01,240);
   if(next>=175)next-=240;
   skipStreet(next);
   j.sailHelp=true;
   say([
     ['Inez','All right, you can let go now.'],
     [localHero(),which==='celia'?'There’s one crooked stitch. There. By your thumb.':'How long have we been here?'],
     ['Inez',which==='celia'?'Leave it. She’ll know which bit you did.':'Long enough to wear a hole in that chair. Did you hear the bell?'],
     ['Inez','Birdy’s got the offcut. She’ll be back above the quay as soon as she’s put the rope away.']
   ])
 }
 function table(j,t,knot){
   const busy=j.shared&&!j.sailReady;
   if(busy&&!j.sailVisit){
     j.sailVisit=true;
     say([
       ['Inez','Take that end, please. If I cut it crooked she’ll spend every Sunday sailing in circles.'],
       [localHero(),which==='celia'?'She’ll want to take the boat out before the paint dries.':'Have you seen the boat?'],
       ['Inez',which==='celia'?'She asked if I’d take the rest of my pay in mackerel. I told her we’d see how the first Sunday went.':'I’ve seen a nail in the kitchen wall. That’s where the oars are going.'],
       ['Inez','I’ve a seam left to finish. Come sit by me if you’ve got the time.']
     ]);return true
   }
   if(!busy&&!hasGoods(j))return false;
   const opts=[];
   if(busy)opts.push(['Sew until the watch changes',()=>seamTable.begin(()=>help(j))]);
   if(hasGoods(j))opts.push(['Rigging work and sales',()=>sell(j,t)]);
   opts.push([flags.knot?'Ask about the racing knot':'Ask about the shuttle',knot]);
   askLiria('Inez',busy?(stage(j)==='seam'?'Hold the hem flat while I stitch it. Mind the pins.':'See how it pulls? The warp goes along the edge that takes the wind.'):
     'Put your things on the table. Nico wants more hooks before he goes out again.',opts);
   return true
 }
 return {materials,christen,boat,stock,salvage,valid,progress,stage,bell,offer,give,table}
})();
