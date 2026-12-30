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
 sixWitness:['Sixth Lock','They paid by the head. I kept the return shut till the knocking stopped. I said twelve and they paid me for twelve.','At the inquiry I copied the list of the dead. The clerk gave me a ruler to strike out the twelfth. I kept the ruler.'],
 sixBrass:['The witness strip','The strikers on both sides of the gate punched the same strip of brass. One row for the men in the hold. One for the wheel. I have it in my pocket.'],
 sixTell:['For the inquest','Gaspar has the strip. He is going to make a rubbing for each of the eleven houses.'],
 sixSell:['Scrap','The navy still pays for its brass by weight. They weigh it after they melt it.'],
 sixVictory:['The east pier','The rakers had the key to the return main. A pressure door at the far end of the pier opens into the plaza.']
});
function newSix(){return {met:false,cut:0,strip:'in',rakers:0,paid:false}}
function validSix(s){
 return !!s&&typeof s.met==='boolean'&&Number.isInteger(s.cut)&&s.cut>=0&&s.cut<=3&&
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
 if(place!=='sixth'&&s.strip==='pocket')return 'Bring the brass to Gaspar at the diving pier or sell it at the east winch.';
 if(place==='sixth')return s.cut<3?'Try the capstan under the oil lamp. The return pipe is on the left.':'Take the round tunnel back to the sea.';
 return s.met?'Swim up the two pumps. Search the seabed under the east pier.':'Gaspar tends a line on the west pier. Leave to the left for the Lido.'
}
function speakGaspar(h){
 const s=h.six;
 if(s.strip==='pocket'){
   askLiria('Gaspar','He puts his knife down. He has recognised the punch marks.',[
    ['Give him the witness strip',()=>{
      s.strip='witness';s.met=true;recordNote('sixTell');
      say([['Gaspar','I can make eleven copies before they get here.'],
       which==='celia'?['Celia','I worked the wheel. I was paid for twelve.']:['Silvio','I drew the line through your name. At the inquiry.'],
       ['Gaspar',which==='celia'?'I know. I was the twelfth.':'You had a nice hand. My wife kept the letter.'],
       ['Gaspar','Move. I need the light.']])
    }],
    ['Keep it',()=>say([['Gaspar','Thirty for that across the water. I can’t give you thirty.']])]
   ]);return
 }
 if(s.strip==='witness'){
   say([['Gaspar','Take your thumb off that. Give the ink a minute to dry.'],
     [localHero(),which==='celia'?'How did you get out?':'How long did she keep it?'],
     ['Gaspar',which==='celia'?'A man held his hands together. Made me a step.':'Till I walked in. She made me read it out to her.']]);return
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
 near(115,1092,'Plaza de la Luna','door',()=>arrive('azul',835,632,-1),hero.ground,92,76);
 near(563,1093,'Gaspar','sail',()=>speakGaspar(h),hero.ground,110,86);
 near(3450,2026,'Sixth Lock','gate',()=>{beep('open');arrive('sixth',127,584)},hero.wet,163,161);
 if(s.rakers===3)near(3654,1094,'Return main','coil',()=>{
   const purse=s.paid?'':'Pier purse   +14 G.  ';
   if(!s.paid){s.paid=true;coins+=14;beep('coin')}
   const opts=[['Up to the plaza',()=>arrive('azul',835,632,-1)],['Read the brass plate',()=>say([['Royal Ordnance','The machine will give no receipt. For disputes bring the original strip.']])]];
   if(s.strip==='pocket')opts.splice(1,0,['Melt the strip   +30 G',()=>{
     s.strip='scrap';coins+=30;beep('coin');recordNote('sixSell');say([['Foundry','Your thirty pieces fall in a hot little heap into the tray.']])
   }]);
   askLiria('Navy foundry',purse+'A lift for the officers. A slot for scrap. The imperial seal comes down on the hot brass.',opts)
 },hero.ground,131,83)
}
function lockObjects(at,h){
 at(98,'Outfall','exit',()=>arrive('arsenal',3276,2092,-1),93);
 at(393,'The chapel','lamp',()=>say([['Eleven wicks','The longest one is made from a bootlace.']]),78);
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
 const k=h.six.cut;
 return [
   ['Return valve','Your hand goes on the wheel without looking. You know where the broken spoke is.','Take up slack'],
   ['One revolution',which==='celia'?'I had my foot on the rail for purchase. It was winter. My sleeve was wet to the armpit.':'For the inquiry I made a fair copy of the names. My first day at a desk.','Bear down'],
   ['The inner hammer',which==='celia'?'They beat on the grate. I held it shut. When they stopped I went upstairs and counted my money.':'The clerk put a ruler across the last name. Gaspar Vidal. I ruled it out.','Draw the brass'],
   ['Witness strip','The row of holes made by the men in the hold goes on for six inches after the wheel was locked.','Pocketed']
 ][k]
}
