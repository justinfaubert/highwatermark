// The doors open under the street lamps. The band runs off a little
// private flywheel in the cellar. The relay gives them the big mirrors.
Object.assign(facePlates,{
 'Simón':['lidoFaces',0,'wheel',37,190,504,370],
 Rovira:['lidoFaces',1,'sail',38,292,549,347],
 Elio:['lidoFaces',2,'jar',62,164,537,385],
 Vera:['lidoFaces',3,'rose',474,16,182,360]
});
Object.assign(fieldNotes,{
 lidoDance:['The heel plates','Four good steps. Vera came down out of her hold and whistled at me between her teeth. Somebody threw money.'],
 lidoMirror:['The silver tray','Elio lent me a tray. Get the bright side under Captain Rovira’s hand and watch the underside of his coin.'],
 lidoGold:['A quiet table','I took money to keep my mouth shut. Rovira went on spinning the coin.'],
 lidoDoor:['The empty stool','Simón took him out. The man at the bar had to ask me to stop watching the door.']
});

function newLido(){
 return {paid:false,tray:false,lost:false,deal:'open',met:false}
}
function validLido(s){
 return !!s&&['paid','tray','lost','met'].every(k=>typeof s[k]==='boolean')&&
   ['open','paid','out'].includes(s.deal)&&(s.deal==='open'||s.tray)
}
function lidoTask(h){
 const s=h.lidoNight;
 if(s.deal==='open'&&s.tray)return 'Slip the silver tray under Rovira’s coin. The plaza is to the left.';
 if(s.lost&&s.deal==='open')return 'Talk to Elio at the far end of the bar.';
 if(!s.paid)return 'Dance to the left of Vera. Tap four times with the pulse under your feet.';
 return h.dance?'The big mirrors are on. The door at the left leads back to the plaza.':
   'Turn the shell outside to give the dance floor the full length of the mirrors.'
}

function lidoDoorman(s){
 if(s.deal==='out'){
   say([['Simón','Came round to the back afterwards for his hat.'],
     [localHero(),'Did you give it to him?'],['Simón','I like that hat.']]);return
 }
 if(s.deal==='paid'){
   say([['Simón','He paid you.'],[localHero(),'Yes.'],['Simón','More than three?']]);return
 }
 if(!s.met){
   s.met=true;
   say([['Simón','Your knife.'],[localHero(),which==='celia'?'Which one?':'It stays on me.'],
     ['Simón','Keep it below the sash. Anybody sees steel in here I get a dozen men telling me where they fought.']]);return
 }
 askLiria('Simón','He holds his watch to his bad ear. Moves it to the good one.',[
   ['Expecting someone?',()=>say([['Simón','Last tram to the yards goes at ten past.'],
     ['Simón','I put my boy on it myself now. He’s had two teeth out over that bloody coin.']])],
   ['What does the shell do?',()=>say([['Simón','Turns the big mirrors overhead. Mind the chair on Calle del Aire if you put them on.']])]
 ])
}
function lidoBar(s){
 const choices=[];
 if(s.deal==='open'&&!s.tray)choices.push(['Ask about the captain',()=>{
   s.tray=true;recordNote('lidoMirror');
   say([['Elio','My father. Look underneath the coin next time.'],
     [localHero(),'How?'],['Elio','Carry his drink over on this. Polish it first. Thumbprints spoil the trick.']])
 }]);
 if(hero.hp<hero.max)choices.push(['Egg, salt and brandy   2 G',()=>{
   if(coins<2){say([['Elio','I don’t carry a slate.']]);return}
   coins-=2;hero.hp=hero.max;beep('cup');
   say([['Elio','One swallow. Don’t let it come out your nose.']])
 }]);
 choices.push(['Stay for a word',()=>{
   if(s.deal==='out')say([['Elio','I’ll find him on the steps come morning.'],
     [localHero(),'I could have a word with Simón.'],['Elio','You’ve done enough.']]);
   else if(s.deal==='paid')say([['Elio','Keep the tray. There’s a dent in it the size of my head.']]);
   else say([['Elio','I used to make one of these with both hands. Now I can do it with one and write a letter with the other.'],
     [localHero(),'To whom?'],['Elio','I’ve got a wife in the fleet. I send to every port.']])
 }]);
 askLiria('Elio',s.tray&&s.deal==='open'?'Wipe the tray on your sleeve. Take it over to the old man.':
   'He taps an egg on the rim of the shaker. The yolk goes in whole.',choices)
}

function lidoCaptain(s){
 if(s.deal==='paid'){
   say([['Rovira','You and I have a splendid arrangement. Be even better if you stood a little further off.']]);return
 }
 if(s.tray){
   if(abs(hero.x-1183)>33){beep('move');return}
   askLiria('A second emperor','The coin stands on his knuckle. In the silver underneath it, upside down, the same long face.',[
     ['Call Simón',()=>{
       s.deal='out';recordNote('lidoDoor');beep('lock');
       say([['Rovira','Go easy with that arm. It’s come out before.'],['Simón','I remember.']])
     }],
     ['Name a price   +5 G',()=>{
       s.deal='paid';coins+=5;beep('coin');recordNote('lidoGold');
       say([['Rovira','You drive a hard bargain. See if you can get that fellow at the door down to two.']])
     }]
   ]);return
 }
 if(s.lost){say([['Rovira','Ask the boy at the bar if he’s ever known me to cheat.']]);return}
 askLiria('Captain Rovira','“Two gold on the ship. You win, I pay you ten. I’ll take the Emperor.” There’s a fine white seam all round the coin.',[
   ['Look at the edge',()=>say([['Rovira','If you want the history of our currency the university’s up the hill.'],
     [localHero(),'That boy at the bar keeps shaking his head.']])],
   ['Bet on the ship   2 G',()=>{
     if(coins<2){say([['Rovira','I’ve taken buttons in my day. I no longer do.']]);return}
     coins-=2;s.lost=true;beep('coin');
     say([['Rovira','His Majesty.'],[localHero(),'Show me the ship.'],
       ['Rovira','For that you’d need two more pieces.']])
   }]
 ])
}
function lidoVera(h){
 const s=h.lidoNight;
 const words=s.paid?
   [['Vera','Where did you learn the double heel?'],
    [localHero(),which==='celia'?'My sister used to do it up against the other side of the bedroom wall.':'My brothers and I had one pair of good shoes between us.'],
    [localHero(),which==='celia'?'I’d wait till she fell asleep. Then I’d have a go.':'We wore out the floor in our socks.']]:
   [['Vera','See those little plates in the boards? Hit four on the beat and we pass the hat.'],
    ['Vera','Step out whenever you like. Gentle with the heel. I can hear you.']];
 askLiria('Vera and Nando','Between turns she slips a finger under his collar and lifts it off the sore place.',[
   [s.paid?'Take a bow':'How do I join in?',()=>say(words)],
   ['How long have you danced together?',()=>say([['Vera','Nine years on the floor. Six married.'],
     ['Vera','He was still getting the name of his first wife off his neck when he asked me.'],
     [localHero(),'Did it hurt?'],['Vera','God yes. I did it myself.']])]
 ])
}
function lidoObjects(at,h){
 lidoBadges();
 const s=h.lidoNight,d=lidoTurn(h);
 at(96,'Plaza de la Luna','lidoExit',()=>arrive('azul',206,632,1),85);
 at(440,'Upstairs','bathStair',()=>freight.upstairs(h),77);
 at(274,'Simón','doorman',()=>lidoDoorman(s),96);
 at(646,d?'Heel':'Dance','danceFloor',()=>d?tapLidoHeel(h):beginLidoDance(h),119);
 at(894,'Vera','lidoVera',()=>lidoVera(h),91);
 if(s.deal!=='out')at(1183,s.tray&&s.deal==='open'?'Silver tray':'Rovira','rovira',()=>lidoCaptain(s),104);
 at(1425,'Elio','barman',()=>lidoBar(s),128)
}
// Register after the street enamel cabinet has been assembled.
function lidoBadges(){
 if(streetStamps.doorman)return;
 Object.assign(streetStamps,{
   doorman:'wheel',lidoVera:'rose',danceFloor:'felt',rovira:'sail',barman:'jar'
 })
}
