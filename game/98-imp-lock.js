// Recorded kick onsets in the club mix of Copper. Use the output clock
// instead of counting frames. The bridge wanders off a fixed 117 BPM grid.
const lidoMarks=[.038,8.34,16.6,24.814,33.01,41.215,49.422,57.62,65.75,73.84,82.216,90.42,98.65,106.83,115.16,118.34];
function lidoBeat(){
 const t=SFX.clubTime()??local,n=lidoMarks.at(-1),u=t%n;
 let i=1;
 while(i<lidoMarks.length-1&&u>=lidoMarks[i])i++;
 return Math.floor(t/n)*230+16*(i-1)+(i===15?6:16)*(u-lidoMarks[i-1])/(lidoMarks[i]-lidoMarks[i-1])
}
Object.assign(fieldNotes,{
 sixDance:['Eight gold','Tomás played off the cost of the band. Three weddings. Belén told me they put the tune straight into his ear.'],
 sixPrint:['The band','Belén and Tomás borrowed the band. Eight gold. The back of the picture is the nearest thing they had to a receipt.'],
 sixLift:['The two fountains','Dive off the western stones. Swim up the white column. At the top kick across to the ropes. Go deep under the east pier to reach the lock.'],
 sixWitness:['Sixth Lock','I lifted my thumb before the broken spoke came round. I would have lost the nail.','I put out my hand for a sheet of blotting paper. There was water up my sleeve.'],
 sixBrass:['Two rows','I found a strip of brass wound on a spindle. Two rows of holes. Stamped on the edge, PROOF LAMP, CALLE DEL AIRE. The relay room is at the top.'],
 sixTell:['On the line','Gaspar kept the original. He put a piece of oiled paper over it and made me a copy with the heel of his thumb.'],
 sixSell:['Scrap','The navy still pays for its brass by weight. They weigh it after they melt it.'],
 sixSignal:['The wire cage','The first two calls get an answer. The other two go on by themselves. The signal cage now runs between the relay and Sixth Lock.'],
 sixVictory:['The east pier','The rakers had the key to the return main. A pressure door at the far end of the pier opens into the plaza.']
});
function newSix(){return {met:false,cut:0,strip:'in',proof:false,rakers:0,paid:false}}
function validSix(s){
 // In 0.23 the holder, capstan position and foundry payment were final.
 // Keep them on import. No earlier save had a working cage.
 if(s&&s.proof===undefined&&typeof s==='object')s.proof=false;
 return !!s&&typeof s.proof==='boolean'&&(!s.proof||s.cut===3)&&typeof s.met==='boolean'&&Number.isInteger(s.cut)&&s.cut>=0&&s.cut<=3&&
  ['in','pocket','witness','scrap'].includes(s.strip)&&(s.cut===3)===(s.strip!=='in')&&
  Number.isInteger(s.rakers)&&s.rakers>=0&&s.rakers<4&&typeof s.paid==='boolean'&&(!s.paid||s.rakers===3)
}
function visitYard(){
 const trip=decodeRun(pierVisits[selected]);
 if(!trip){registerNotice('Pier unavailable',true);return}
 resumeSnapshot(trip);resume();arrive('arsenal',145,1160);skipStreet(40);
 hint('Left to the plaza and the Lido. Dive off the pier to the right.',5)
}
function enterArsenal(first){
 const j=arc.journey,h=streetBook(j);
 syncHomes(j);dockCamera();resetSight();
 for(let i=0;i<2;i++)if(!(h.six.rakers&(1<<i))){
   recruit('warden',i?3634:3231,1080,i?.9:.52,i?.92:.78);
   Object.assign(list.at(-1),{perch:false,livery:i?2:1,raker:i+1,face:-1})
 }
 SFX.scene('arsenal');SFX.wet(hero.wet);setMode('play');
 if(first)banner('The Arsenal',1.55)
}
function downRaker(e){
 const s=arc.journey.home.six;
 s.rakers|=1<<(e.raker-1);e.x=clamp(e.x,2915,3785);
 freeze=.089;shake=8;beep('hurt');
 for(let i=0;i<8;i++)burst(e.x+i*hero.face*7,e.y-i,3,i%2?'#831125':'#ce3029',100+i*17);
 if(s.rakers===3){arc.cleared.arsenal=true;recordNote('sixVictory');banner('The return main',1.6)}
}
function lockTask(h){
 const s=h.six;
 if(place==='sixth'){
   if(s.cut<3)return 'Try the capstan under the oil lamp. The return pipe is on the left.';
   if(s.proof)return 'The wire cage by the chapel climbs to Calle del Aire. The pipe leads to the sea.';
   return 'Take the round tunnel back to the sea. The proof lamp is high above the plaza.'
 }
 if(!s.proof&&(s.strip==='pocket'||s.strip==='witness'))return 'The proof lamp is at the top of Calle del Aire. Reach the plaza by the west pier.';
 if(s.strip==='pocket')return 'Keep the strip, entrust it to Gaspar or sell it at the east winch.';
 return s.met?'Swim up the two pumps. Search the seabed under the east pier.':'Gaspar tends a line on the west pier. Leave to the left for the Lido.'
}
function speakGaspar(h){
 const s=h.six;
 if(s.strip==='pocket'){
   askLiria('Gaspar','He turns his knife over and lays the flat of it across the holes. “Would you leave that with me?”',[
    ['Ask about the holes',()=>say(s.proof?[
      [localHero(),which==='celia'?'I heard the same thing here. On your line.':'The bottom row runs out.'],
      ['Gaspar','Give me that end a minute. I’ll show you which way to hold it.'],
      ['Gaspar','The line.']
    ]:[
      ['Gaspar','There’s still a lamp takes that gauge. Top of Calle del Aire.'],
      ['Gaspar','Let the little sun on the slide meet the one on the case.']
    ])],
    ['Give him the strip for good',()=>{
      s.strip='witness';s.met=true;recordNote('sixTell');
      say([['Gaspar','Feel how thin that is. My wife gets it from the orange boxes.'],
       [localHero(),which==='celia'?'Your thumb’s bleeding.':'You’ll smear the edge.'],
       ['Gaspar','I know. Keep this copy. The light comes through it lovely.']])
    }]
   ]);return
 }
 if(s.strip==='witness'){
   say(s.proof?[['Gaspar','I tried paying him by the hour.'],
     ['Gaspar','That afternoon he went to sleep in the pipe.']]:
     [['Gaspar','Take your copy up to the relay. Top of Calle del Aire. They still have the lamp.']]);return
 }
 if(s.strip==='scrap'){say([['Gaspar','I can smell the foundry on you.']]);return}
 if(!s.met){
   s.met=true;recordNote('sixLift');
   say([['Gaspar','Stand clear of the bight.'],[localHero(),'What are you hauling?'],
     ['Gaspar','A boy. He’s greasing the little mouths down there. When he pulls twice, I pull once.'],
     ['Gaspar','Swim up through the bubbles. It’ll put you on the yard. If you want the lock, go under the far pier.']]);return
 }
 say([['Gaspar','The old fleet ran on two things. A head of water and a boy small enough to get inside the pipe.'],
 [localHero(),'How old were you?'],['Gaspar','My mother had to lie.']])
}
function dockObjects(near){
 const h=arc.journey.home,s=h.six;
 dockFind(near);
 // The painted Celia vaults the bollard at x 339 in front of this door, so
 // the door answers on both sides of it, where she stands before and after.
 near(335,1093,'The Proof House','proofDoor',()=>arrive('assay',1110,554,-1),hero.ground,95,74);
 near(115,1092,'Plaza de la Luna','door',()=>arrive('azul',835,632,-1),hero.ground,92,76);
 near(563,1093,'Gaspar','sail',()=>speakGaspar(h),hero.ground,110,86);
 near(3450,2026,'Sixth Lock','gate',()=>{beep('open');arrive('sixth',127,584)},hero.wet,163,161);
 if(s.rakers===3)near(3654,1094,'Return main','coil',()=>{
   const purse=s.paid?'':'Pier purse   +14 G.  ';
   if(!s.paid){s.paid=true;coins+=14;beep('coin')}
   const opts=[['Up to the plaza',()=>arrive('azul',835,632,-1)],['Read the brass plate',()=>say([['Royal Ordnance','The machine will give no receipt. For disputes bring the original strip.']])]];
   if(s.strip==='pocket')opts.splice(1,0,['Price the strip   30 G',()=>askLiria('Navy foundry',
     s.proof?'The strip will be gone for good. The wire cage is already running.':
       'The lamp on Calle del Aire has yet to read this. Melt it now and the wire cage will stay shut for good.',[
       ['Keep the strip',()=>{}],
       ['Melt it for good   +30 G',()=>{
         s.strip='scrap';coins+=30;beep('coin');recordNote('sixSell');
         say([['Foundry','The tray is still hot. One coin has stuck to the bottom.']])
       }]
     ])]);
   askLiria('Navy foundry',purse+'A lift for the officers. A slot for scrap. The imperial seal comes down on the hot brass.',opts)
 },hero.ground,131,83)
}
function lockObjects(at,h){
 at(98,'Outfall','exit',()=>arrive('arsenal',3276,2092,-1),93);
 at(393,'The chapel','lamp',()=>say([['Eleven wicks','The longest one is made from a bootlace.']]),78);
 signalStop(at,h.six,false);
 at(800,'Shaft door','exit',()=>h.six.proof?enterPainted('wireShaft',1000,6907,-1):say([['Shaft door','Barred. A tin sign above it says CAGE. SERVICE ONLY.']]),50);
 at(1369,'Turn the capstan','coil',()=>inspectClose('dogs'),114);
 if(h.six.cut>0)at(993,'Sound the gate','gate',()=>{
   strikeSix(h.six.cut);say([['The leaves',h.six.cut===3?'The clapper strikes the bare anvil.':'A punch in the wall takes a bite out of something soft.']])
 },104)
}
function strikeSix(n){beep(n===3?'roar':'hurt');beep('latch');shake=6}
function turnDogs(q,h){
 const s=h.six;
 if(s.cut===3){returnClose();return}
 if(clock-q.changed<.31)return;
 q.changed=clock;strikeSix(++s.cut);
 if(s.cut===2)recordNote('sixWitness');
 if(s.cut===3){s.strip='pocket';recordNote('sixBrass')}
}
function lockWords(q,h){
 const c=which==='celia';
 return [
   ['Return valve','The paint is sticky on the backs of the spokes. The wheel gives a little under your hand.','Take up slack'],
   ['One revolution',c?'My foot was on the rail before I looked down. There’s a hollow in it the width of my heel.':'I can hear a pen scratching. It stops when I take my hand off the wheel.','Bear down'],
   ['The inner hammer',c?'I lift my thumb. A broken spoke comes round. The end of it would have taken my nail clean off.':'I reach for the blotter. My fingers close on a fistful of cold water.','Draw the brass'],
   ['On the spindle','Two rows of holes. A little sun stamped on the lip. PROOF LAMP. CALLE DEL AIRE.','Close']
 ][h.six.cut]
}

// A proof lamp by the upper landing can bring the old service cage back
// onto its wire. A rubbing works on the lamp. Only metal sells by weight.
function signalStop(at,s,top){
 const name=top&&!s.proof?'Proof lamp':'Wire cage';
 at(top?263:632,name,'coil',()=>{
   if(s.proof){
     const opts=[[top?'Ride down to Sixth Lock':'Ride up to the relay',()=>{
       arrive(top?'sixth':'relay',top?632:263,584,top?-1:1);
       fade=.74;SFX.play('chairChain',{distance:0,side:0})
     }]];
     if(top&&s.strip!=='scrap')opts.push(['Read the marks again',()=>inspectClose('proof',proofSeat)]);
     askLiria('Wire cage','The cable hums against your palm. The cage hangs off it like a drop of water.',opts);
   }else if(s.strip==='scrap'){
     say([['Wire cage','The brake is down. The slot takes a strip of brass the size of the one you sold.']])
   }else if(top&&s.cut===3)inspectClose('proof');
   else say([['On the brake',top?
     'SIXTH LOCK. For service, run the strip from the return valve through the proof lamp.':
     'CAR HELD ABOVE. Apply to the relay room, Calle del Aire.']])
 },70)
}

// Six beats per measure. The two near strikes and the single answer
// use the same instruments as the boy and line tender at the pier.
const proofSeat=3,proofStep=.36,proofCalls=[0,1,6,7,12,13,18,19],proofReplies=[3,9];
function shiftProof(q,d){
 q.from=q.i;q.i=clamp(q.i+d,0,7);
 q.slide=clock;q.msgUntil=0;
 beep(q.i===proofSeat?'lock':'move')
}
function readProof(q,s){
 if(q.i!==proofSeat){
   q.msgUntil=clock+2.8;beep('miss');return
 }
 if(q.read!=null&&clock-q.read<proofStep*23){returnClose();return}
 q.read=clock;q.beat=-1;q.msgUntil=0;
 if(!s.proof){s.proof=true;recordNote('sixSignal')}
}
function tickProof(q){
 if(q.read==null)return;
 const i=Math.floor((clock-q.read)/proofStep);
 if(q.beat===i)return;
 q.beat=i;
 if(proofCalls.includes(i))SFX.play('latch',{side:-.48});
 if(proofReplies.includes(i))SFX.play('chair',{side:.48});
 if(i===23)SFX.play('chairChain',{distance:0,side:0})
}
function proofWords(q,h){
 const copy=h.six.strip==='witness';
 if(q.read!=null){
   if(q.beat<23)return ['Reading','The needles walk the rows from left to right. The line above the cage takes the strain.','Close'];
   return ['Brake released','The last two calls have no answer. The cage will take you down to Sixth Lock.','Replay']
 }
 return [copy?'Oiled paper':'On the slide',q.msgUntil>clock?'The brake holds. Line up the spokes of the sun.':
   'Slide the strip left or right until the two halves of the sun meet. Then lower the needles.','Read']
}
