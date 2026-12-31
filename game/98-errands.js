Object.assign(fieldNotes,{
 highStreet:['Calle del Aire','The stair above the red door runs behind the houses. Five balconies. The chair in the middle is big enough for two. Hold against either outside wall to slide.'],
 highNina:['The night chair','Nina has asked me to bring the chair to the second floor. East side. The Lido and the chair run off one supply. The switches are at the top.'],
 highDown:['The green door','I had his feet. The man with the hat had him by the shoulders. Even after we were clear of the door he was asking me to mind it.'],
 highShoe:['Made to measure','The cobbler made two lasts for each dancer. The second pair in the evening, when the feet were tired.'],
 highShip:['The house supply','The ship on the fourth landing conceals the house switch. If I give up my room light the Lido and the chair can run together.'],
 highBill:['Eleven pairs','Nera’s account at the green door. She works in the Sail Loft at the Lower Bell. Nina has left the cash drawer open.'],
 highWages:['On trust','I told Nera I would put the money in the drawer. I can tell her coins from mine by the smell of the leather.'],
 highPaid:['Paid','She never made her name legible. How well I know the way it ends.'],
 highCut:['The cats in blue','A latch in the little cat at the end of Calle Lucero. The linen stair opens onto the second floor under the ship.'],
 highMarriage:['A wedding picture','Paz and Amparo. An address in pencil on the back, like a letter someone meant to send.']
});
function talkAmparo(h){
 const b=h.high;
 if(b.amparo.at==='azul'){
   say(b.photo?[['Amparo','That photograph you found. You could get two of me in the skirt.'],['Amparo','There was a chair under it. I was standing on a chair.']]:
    [['Amparo',h.dance?'Hold my coat a minute. I want her to see me.':'I can tell where she is by which dogs have started up.']]);return
 }
 const opts=[
 ['About the chair',()=>{
   b.asked=true;
   say(b.loss<3?[['Amparo','Can you bring the chair to the second floor? Nina asked me this morning.'],
   [localHero(),'What’s the matter with it?'],
   ['Amparo',h.dance?'I let the Lido have the current for a rehearsal. I said five minutes.':'I promised I’d have him down by ten.'],
   ['Amparo','The two men from the cemetery have been sitting in the street all day.']]:
   [['Amparo','I put a pad of felt under the brake. How did it go?'],
    [localHero(),'I heard somebody running a bath.'],['Amparo','Good.']])
 }],
 ['Why one switch at a time?',()=>say([['Amparo','Two landlords, one bill. The house has its own supply. See the ship up on the fourth landing?'],
  ['Amparo','Get her the right way up and you can lend us your room light. If it’s your room.']])]
 ];
 if(b.photo)opts.push(['The wedding photograph',()=>{
   b.knew=true;say([['Amparo','The man who took that one said we ought to have a third person in it. For the families.'],
    [localHero(),'Did you?'],['Amparo','Yes. We got him to stand between us.'],
    ['Amparo','Every Christmas I get a card from his mother.']])
 }]);
 if(!b.asked&&!b.photo){
   b.asked=true;say([['Amparo',b.loss>2?'Nina said you helped her. I’m glad you did.':'If you’ve come about the lift, I know.'],
    ['Amparo','Two handles over there. One lights the Lido. The other runs the chair. Nina lives on the second floor.'],
    ['Amparo',b.loss>1?'Knock on her window later if you have a minute.':'She’ll want a hand when it gets there. Would you knock?']]);return
 }
 askLiria('Amparo',h.dance?'She winds a scrap of wire round her wedding finger.':'She counts the windows across the water.',opts)
}
function ninaWindow(h){
 const b=h.high;
 if(!b.loss){
   b.loss=1;recordNote('highNina');
   say([['Nina','Are they still there? The two in white shirts.'],
     [localHero(),'One of them keeps looking up here.'],
     ['Nina','They’ll be in the shade. There’s a piece of shade under the arch about the size of a bed.'],
     ['Nina','My father died last night. They can’t get him round the bend in the stairs.'],
     ['Nina','Would you bring the chair up here? Second floor. Knock again when it’s level.']]);return
 }
 if(b.loss===1){
   if(!hasLift(b)){say([['Nina',b.power==='off'?'There went the fuse. Top floor, the room on the right.':'When you can hear the record through this wall the chair won’t come. Try Amparo. Top floor, on this side.']]);return}
   if(b.y!==1152||b.to!==1152){carRequest(b,1152);return}
   askLiria('Nina','She folds the sheet back over his feet. There is enough of it to go round again.',[
    ['Help her lift him',()=>{
      b.loss=2;highHours(h);hero.x=763;hero.y=1152;hero.vx=hero.vy=0;hero.face=1;fade=.4;
      carRequest(b,1848);
      say([['Nina','Wait.'],['Nina','He never went out without his comb.']],()=>beep('lastRide'))
    }]
   ]);return
 }
 if(b.loss===2){note('Lend a hand at the street door');return}
 if(b.loss===3&&b.heel<3){
   say([['Nina','He made shoes for all the women at the Lido. Some of them paid him.'],
    ['Nina','There’s a red pair downstairs by the shop door. Will you see if he finished the left one?']]);return
 }
 if(b.loss===3){
   b.loss=4;recordNote('highShoe');recordNote('highBill');
   say([['Nina','You can see where I kicked the brake pedal learning to drive.'],
     [localHero(),'I thought they were for somebody at the Lido.'],
     ['Nina','They are.'],
     ['Nina','Will you leave the shop light on? If it’s dark they come up here to settle.'],
     ['Nina','Only Nera. Her bill’s on the counter. Would you try the Sail Loft for me?']]);return
 }
 if(b.account===11&&!b.thanked){
   b.thanked=true;
   say([['Nina','I heard the drawer. I was on my feet and halfway downstairs before I remembered.'],
    ['Nina','From up here you can’t tell if it’s him shutting up or somebody else.']]);return
 }
 askLiria('Nina','Her sleeve is pinned short. There’s a row of steel tacks between her lips.',[
   ['Wait till the band tunes up',()=>skipStreet(55)],
   ['Ask about the second pair',()=>say([['Nina','We measure you first thing and then again at eight. Come on a day you’ve been standing.']])]
 ])
}
function highObjects(at,h){
 const b=h.high,a=b.amparo;
 if(place==='relay'){
   signalStop(at,h.six,true);
   at(110,'Calle del Aire','relayDoor',()=>arrive('heights',1368,348,-1));
   at(380,'Winding house','relayDoor',()=>enterPainted('wireShaft',150,622,1),40);
   at(533,'Look down','viewScope',()=>inspectClose('scope'),112);
   at(764,'Under glass','switchDesk',()=>inspectClose('photo'),72);
   if(a.at==='relay')at(a.x,'Amparo','amp',()=>talkAmparo(h),71);
   at(1068,'Switchboard','powerBox',()=>inspectClose('meter',hero.x<1064?0:1),126);
   at(1236,'Roof hatch','hatch',()=>enterPainted('longRoofs5',1000,812,-1),38);
   return
 }
 const on=Math.abs(hero.y-b.y)<1&&abs(hero.x-807)<=125;
 if(b.loss<3)at(497,'The men in white','paperBird',()=>{
   if(b.loss===2){note('Meet them at the lift');return}
   say([['The younger man',b.loss?'He’d have stitched this for us in half a minute.':'She won’t leave the window till we’ve been up. Second floor. Put your head in, will you?'],
    ['His companion','Take your hat off when you talk to people.']])
 },90);
 at(169,'Plaza de la Luna','lowStair',()=>arrive('azul',1539,400,-1),91);
 at(1232,b.loss===4?b.account===11?'Paid in full':'Nera’s bill':'The shoemaker','coldRoom',()=>inspectClose(b.loss===4?'bill':'shoes'),101);
 if(on)at(807,b.loss===2?(b.y===1848?'Take his weight':'Going down'):b.y===b.to?'Night chair':'Stop the car','hoist',()=>rideHigh(h),127,b.y);
 for(const y of highStops){
   if(b.loss===2||on||b.y===y&&b.to===y)continue;
   const x=y===1424?1002:y===1152?971:944;
   at(x,'Call the chair','hoist',()=>carRequest(b,y),77,y)
 }
 at(1236,b.loss===1&&b.y!==1152&&hasLift(b)?'Call the chair':b.loss?'Nina':'A knock','flats',()=>ninaWindow(h),122,1152);
 at(1392,'Relay room','relayDoor',()=>arrive('relay',157,584),115,348);
 at(277,shipWhole(b)?'House supply':'The ship','tiles',()=>inspectClose('ship'),110,611);
 at(380,'The spyglass','viewScope',()=>inspectClose('scope'),110,348);
 at(1395,b.saint?'Pinch out wick':'Light a wick','saint',()=>{b.saint=!b.saint;beep('cup')},97,882);
 at(392,b.sheet?'Let out line':'Pull line','pulley',()=>{b.sheet=!b.sheet;b.lineAt=T;SFX.play('latch')},98,1152);
 if(b.sheet||b.passage)at(607,'Linen stair','backStair',()=>linenStair(h,'lucero'),70,1152);
 if(b.sheet)at(484,'A glass plate','paperBird',()=>inspectClose('glassPrint'),66,1152);
 at(1225,'Wait for music','tinBoat',()=>askLiria('The shutters','The houses keep their own time. A tune on the hour, cups and spoons at half past.',[
    ['Wait for the first dance',()=>skipStreet(55)],
    ['Wait for Amparo to come back',()=>skipStreet(76)]
 ]),90,611)
}
