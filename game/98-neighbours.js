Object.assign(fieldNotes,{
 blueSignal:['Two flashes','When I put out my lamp someone answered. A window in the kitchens of the Lower Bell.'],
 blueAnswer:['The last light','Alma keeps a light for the people in the high rooms. Someone has to stay awake to answer hers.'],
 blueHour:['The long way home','The red gate by the time clock opens onto Calle Lucero. Follow the baker’s windows east. Paz lives behind the blue door by the Lido.'],
 blueRoom:['The red key','The room up from the quay is mine. Left of the bed, a blue jar for the crossing. The key stays with me.'],
 blueFlower:['The garden wall','Belén grows roses for the living. She buys flowers for the dead.'],
 blueTide:['The Lido','The first dance is on the quay. Then the Lido, then the ovens. The bass player hires a boy to mind his shoes.'],
 blueKnock:['At the table','When she gave it back to me I heard the hitch in it. I’d been knocking the way my father did when his arms were full.','She even got the little one at the end.'],
 blueMeal:['Bread soup','She drew a little map in the crumbs. She even put in the place where the dog used to be.','She knows a tune you can dance to sitting down. I have learnt the first half.'],
 bluePrint:['A pressed rose','A pale flower in the leaves of this book. For weeks afterwards my hands will smell of it.']
});
function streetClock(h){
 if(h.t<0)return 'Shift bell in '+Math.ceil(-h.t)+' s    /    Lucero by the red gate';
 if(h.t>=142)return 'Paz is on her way back to the Mill';
 return h.at==='loftway'?'Follow the lamp east to the red gate':
 h.at==='lucero'?'Paz is on Calle Lucero':h.at==='azul'?'Paz is crossing the plaza':'Paz is home   /   Blue door by the Lido'
}
function streetTask(){
 const h=arc.journey.home;
 if(place==='assay')return proofTask(h.assay);
 if(place==='lidoGallery'||place==='backPassage')return freight.task(h);
 if(place==='lido')return lidoTask(h);
 if(place==='sixth')return lockTask(h);
 if(place==='heights'||place==='relay')return highTask(h);
 if(place==='alcove')return 'The street is through the door at the far left.';
 if(place==='supper')return h.seated?'Up for tea. Tap Down to play a rhythm. Move to stand.':h.at==='supper'?'Try the chair to the left of the table.':'The balcony leads out to the street.';
 if(place==='patio')return h.belen.at==='hours'?'Belén is staying with Rosa at the Mill.':h.belen.at==='lucero'?'Belén has gone to the gate.':'The gate at the left opens onto Lucero.';
 if(h.errand===1)return 'Take the baker’s tin to Teo at the Lido.';
 if(h.errand===2)return 'Return the empty tin to Berta on Calle Lucero.';
 return streetClock(h)
}
function streetSide(d){
 if(place==='assay')return leaveProof(d);
 if(place==='lucero'){
   if(d>0)arrive('azul',55,632);
   else arrive('loftway',2524,860,-1)
 }else if(place==='azul'){
   if(d<0)arrive('lucero',1850,658,-1);
   // East of the plaza the Covered Stairs go down behind the houses to the Quay.
   else enterPainted('coveredStairs',60,463,1)
 }
}
function lineStreet(at,h){
 at(2574,860,'Calle Lucero','redGate',()=>arrive('lucero',123,658),79);
 at(2305,860,'Shift bell','whistleBell',()=>askLiria('Mill stair',streetClock(h)+'. The red gate goes down to the bakery.',[
   ['Wait here for the end of shift',()=>skipStreet(0)]
 ]),74);
 if(h.t>=0&&h.at==='loftway'&&abs(h.x-pressX)>60&&abs(h.x-2574)>52)
   at(h.x,860,'Paz','paz',()=>pazAfterWork(h),67)
}
function pazAfterWork(h){
 if(h.high.knew&&h.high.amparo.at==='azul'&&place==='azul'){
   say([['Paz','Did she show you the picture?'],[localHero(),'She said there was a chair.'],
    ['Paz','Box of onions. I stood on it the second time.']]);return
 }
 const paid=arc.journey.shift.paid;
 if(h.t>=142){say([['Paz','Count the steps on the way up. Five more than coming down. Every time.']]);return}
 h.invited=true;
 say([['Paz',paid==='own'?'Mind the handle on the green gate. It comes off now.':h.at==='azul'?'Teo’s been tuning that thing since Lent.':'Are you coming down? I’ve got some bread to use up.'],
 ['Paz','Blue door past the Lido. If you get there first, let the pan get hot.']])
}
function blueDoor(h){
 const go=()=>{h.invited=true;SFX.play('latch');arrive('supper',266,584)};
 if(h.at==='supper'&&h.action!=='sleep'){
   if(!h.invited)say([['Paz','There you are. You have to lift the door a little.']],go);
   else go();return
 }
 if(h.invited&&h.t>=15&&h.t<150&&h.action!=='sleep'){go();return}
 const text=h.action==='sleep'?'A spoon slips to the floor. No one picks it up.':'Nobody in. Under the knocker a note in pencil. “Back after the bell.”';
 askLiria('The blue door',text,[
   ['Wait until Paz comes home',()=>{skipStreet(85);say([['Paz','You could have gone in. I never lock it.']],go)}]
 ])
}
function redDoor(h){
 const r=h.room,go=()=>{SFX.play('latch');arrive('alcove',158,584)};
 if(r.key){go();return}
 if(h.errand){say([['Berta',h.errand===1?'My tin to Teo, then the key’s yours.':'Come back to the bakery with my tin. I’ve got your key.']]);return}
 askLiria('Room to let','Sea view. One key. Pay eight gold once, or carry a tin for Berta at the oven west of here.',[
   ['Leave 8 G for the key',()=>{
     if(coins<8){say([['In the margin','Ask at the bakery. Berta always needs a hand.']]);return}
     coins-=8;r.key=true;recordNote('blueRoom');go()
   }],
   ['Read the house rules',()=>say([['Berta','Please don’t feed the cat. The last tenant put him down as a dependent.']])]
 ])
}
function talkBerta(h){
 if(h.errand===2){
   h.errand=0;h.room.key=true;recordNote('blueRoom');beep('open');
   say([['Berta','Those teeth marks are new.'],[localHero(),'He ate the last one out of the tin.'],
   ['Berta','Good. Here’s your key. Red door. If it rains there’s a little pan under the bed.']]);return
 }
 const opts=[];
 if(!h.room.key&&!h.errand)opts.push(['Earn the room key',()=>{
   h.errand=1;
   say([['Berta','Take these little almond ones to Teo at the Lido. That way, past the trees.'],
   ['Berta','Bring my tin back. He’ll say it’s his mother’s.']])
 }]);
 if(!h.loaf)opts.push(['A warm loaf   /   1 G',()=>{
   if(!coins){say([['Berta','Come back when I close. I can give you the ends.']]);return}
   coins--;h.loaf=true;beep('coin');note('Warm rye   /   Bring it to Paz')
 }]);
 opts.push(['Who takes the kettles?',()=>porter.berta(h)]);
 opts.push(['What’s on the string?',()=>say([['Berta','Carnival lamps. At high water the whole dance comes up here from the Lido.'],
 [localHero(),'Where do you put the oven?'],['Berta','Where it is. I get asked to dance about once an hour.']])]);
 askLiria('Berta',h.errand?'Teo’s at the Lido. Don’t let him keep my tin.':h.room.key?'I can see your lamp from here.':'The highest oven in Santa Liria. We do rooms too.',opts)
}
function talkTeo(h){
 if(h.errand===1){
   h.errand=2;beep('cup');
   say([['Teo','Oh, look. My mother’s tin.'],[localHero(),'Hold out your hands. Both of them.'],
   ['Teo','Go on. Take it back to her. I’ll see how many of these I can get into my pocket.']]);return
 }
 askLiria('Teo','His cuffs are stitched with tiny silver fish. Only the one on the left has eyes.',[
   ['What’s on tonight?',()=>say([['Teo',h.lidoNight.freight?.met?'Vera and Nando. The boss is back. Put the key down my shirt while I was playing.':'Vera and Nando. You can go in. The owner’s at a funeral and I’ve got the key.'],
   ['Teo','Fell dead at his own table. Band took another eight bars to find out.']])],
   ['Why are there lamps on the steps?',()=>{h.lido=true;recordNote('blueTide');
     say([['Teo','Dancers wait till the water gets in their shoes. I move when it touches my good case.'],
     ['Teo','Try the shell on the gate. It used to belong to the boy who lit the way.']])}]
 ])
}
function talkBelen(h){
 if(arc.journey.notes.includes('sixPrint')&&!arc.journey.notes.includes('sixDance')){
   say([['Belén','Have you got it on you?'],[localHero(),'It’s up on the landing. He owed the band eight gold.'],
   ['Belén','You read the back of it.'],[localHero(),'Yes.'],
   ['Belén','They played till six. Then he went round to the pit and played the trumpet at three other weddings.'],
   ['Belén','He couldn’t read a note. You had to do it into his ear first.']],()=>recordNote('sixDance'));return
 }
 const paid=arc.journey.shift.paid;
 if(!h.met){
   h.met=true;recordNote('blueFlower');
   say([['Belén',paid==='own'?'Rosa let me have the side by the window. I’m leaving the roses where they are.':paid==='joint'?'I’ve got your key. I put his under the pot.':paid==='tom'?'Twelve through the door. The girl waited outside for me to count it.':'Would you hold this a minute? Mind the thorns.'],
   [localHero(),'Paz says you buy flowers.'],['Belén','I buy the ones he used to buy me. At the station, wrapped in the racing page.'],
   ['Belén','If I cut these to put on his grave I’d have to look at the gap every morning.'],
   ['Belén','Take a pale one if you like. Out by the little fish. Those are for giving away.']]);
   return
 }
 if(h.rose&&!h.pressing){
   askLiria('Belén','You’ve got to decide before it wilts.',[
     ['Press it in the watch book',()=>{h.rose=false;h.pressing=true;recordNote('bluePrint');beep('pickup')}],
     ['Take it to supper',()=>say([['Belén','Paz has a little blue glass. By the stove.']])]
   ]);return
 }
 if(h.belen.at==='patio'&&h.day>1){
   say([['Belén','Paz has paid my way into the Lido. Again.'],
     [localHero(),'You won’t go?'],['Belén','I’ve had a season ticket for eleven years. Who do you think taught her wife to lead?']]);
   return
 }
 say([['Belén',paid==='own'?'The man from the Mill turned up with a ruler. Rosa’s got him folding sheets.':
   h.belen.at==='lucero'?'She can hear me putting the key in from halfway down the road.':
   'The fish used to spit halfway across the yard. I had to put a cork in him.']])
}
function yardObjects(at,h){
 const b=h.belen;
 at(125,'Calle Lucero','yardDoor',()=>arrive('lucero',1486,658,-1));
 at(326,'Porcelain fish','yardFish',()=>inspectFish(h));
 at(500,h.picked?'New bud':'Cream rose','rose',()=>{
   if(h.picked||h.rose||h.pressing&&h.vase){say([[localHero(),'I’ll leave this one for the moth.']]);return}
   if(!h.met){say([[localHero(),b.at==='hours'?'I should ask Belén. Rosa took her in at the Mill.':'Better ask the woman with the shears first.']]);return}
   h.picked=h.rose=true;beep('pickup');note('Cream rose   /   Keep it or give it away')
 });
 at(660,'Balustrade','yardSea',()=>say([[localHero(),which==='celia'?'He’s put the red flag up on the ferry. He does that when he’s taking his mother out.':'From up here you can see the patch on the sail. Inez makes her stitches so small.']]));
 at(851,'Pink roses','yardRose',()=>say([['Tied to the stem','For the bride. Leave enough for her sister.']]));
 at(1177,'Shears','yardTools',()=>say([['Scratched into the handle','BELÉN. There is no need to borrow these. You have your own.']]));
 if(b.at==='patio')at(b.x,'Belén','belen',()=>talkBelen(h))
}
function shareMeal(h){
 if(h.meal===h.day){say([['Paz','If you want another bowl you have to get it yourself. I’ve only just sat down.']]);return}
 const who=localHero(),paid=arc.journey.shift.paid;
 const taste=h.loaf?'Fresh bread! You’ve ruined it. Hand me the crust.':'You have to get the garlic just short of burnt. Smell that?';
 const words=h.story===0?[
   ['Paz',taste],[who,which==='celia'?'You’ve made the little dog.':'Is that supposed to be the harbour?'],
   ['Paz','The crumbs are houses. That’s the dog at the end of our street. He never let me pass.'],
   [who,'How did you get home?'],['Paz','A boy would come and get me. Sometimes I’d wait half an hour.'],
   ['Paz','I was fifteen before I found out the dog was tied up.']
 ]:h.story===1?[
   ['Paz','You remember the dog?'],[who,'Yes.'],['Paz','I married his owner.'],
   [who,'The boy?'],['Paz','His sister. The boy went to sea.']
 ]:paid==='own'?[['Paz','I went round to get the bed. Belén had taken it apart with a butter knife.'],['Paz','I wish I’d been there when she got to the last screw.']]:
 paid==='joint'?[['Paz','There are three cups in her sink again. I asked who’d been.'],['Paz','She said she’d got sick of washing the same cup.']]:
 [['Paz','I forgot the salt.'],[who,'I know.'],['Paz','How long were you going to sit there before you told me?']];
 if(h.guest.spiced===h.day&&h.guest.early)words.unshift(['Paz','I was halfway up the stairs when I smelled it.']);
 h.shared=true;h.meal=h.day;h.story=Math.min(3,h.story+1);h.loaf=false;
 hero.hp=hero.max;hero.power=100;recordNote('blueMeal');beep('cup');say(words)
}
function tableChoices(h){
 const options=[];
 if(h.at==='supper'&&h.action!=='sleep'&&h.t<128)options.push([h.t<102?'Wait and eat together':'Share supper',()=>{
   if(h.t<102)skipStreet(103);shareMeal(h)
 }]);
 if(h.rose&&!h.vase&&h.at==='supper'&&h.action!=='sleep')options.push(['Put the rose in the glass',()=>{h.rose=false;h.vase=true;beep('cup');roseMemory()}]);
 options.push(['Drink tea',()=>startChore(h,'tea')],['Push the chair in',()=>{h.seated=false;h.guest.beat=null;h.guest.tidy=true}]);
 if(h.action==='sit'&&h.at==='supper')options.push(['Tap the table',()=>kitchenRhythm(h,0,true)]);
 askLiria('At the table',h.at==='supper'&&h.action==='sit'?'Tap Down a few times, then listen. Up lifts the cup.':h.action==='sleep'?'The spoon turns a little as she breathes.':h.at==='supper'?'A bowl deep enough to put both hands round.':'The boats come and go below the window.',options)
}
function kitchenObjects(at,h){
 if(h.guest.work)return;
 if(h.seated||h.seat>0){
   if(h.seated&&h.seat===1)at(530,'At the table','eat',()=>tableChoices(h));
   return
 }
 at(240,'Plaza de la Luna','homeDoor',()=>arrive('azul',1111,632,-1));
 at(530,'Sit down','chair',()=>startChore(h,'chair'),73);
 if(h.at==='supper'&&h.x>600)at(h.x,h.action==='sleep'?'Dozing':'Paz','homePaz',()=>say(h.action==='sleep'?
   [[localHero(),'I’ll let her sleep.']]:[['Paz',h.action==='cook'?'Left chair’s yours. I won’t be a minute.':'Come sit with me a while.']]));
 at(730,'Harbour sketch','sketch',()=>say([['In red pencil','The houses come right down to the water here. There’s a little square drawn round each kitchen.'],[localHero(),which==='celia'?'That one’s ours. She’s got the shape of the chimney exactly.':'Six lights and a hole in the paper where the seventh should be.']]));
 stoveObjects(at,h)
}
function wardObjects(near){
 const h=arc.journey.home,b=h.belen;
 const at=(x,name,tag,fn,r=82,y=rooms[place].floor)=>near(x,y-65,name,tag,fn,hero.ground,r,74);
 porter.objects(at,h);
 if(place==='assay')return assayObjects(at,h);
 if(place==='lidoGallery'||place==='backPassage')return freight.objects(at,h);
 if(place==='lido')return lidoObjects(at,h);
 if(place==='sixth')return lockObjects(at,h);
 if(place==='heights'||place==='relay')return highObjects(at,h);
 if(place==='supper')return kitchenObjects(at,h);
 if(place==='patio')return yardObjects(at,h);
 if(place==='alcove'){
   at(108,'Plaza de la Luna','redDoor',()=>arrive('azul',1415,632,-1),64);
   alcoveObjects(near,h);return
 }
 if(place==='lucero'){
   at(139,'Night Line','redGate',()=>arrive('loftway',2510,860,-1));
   at(411,'Berta','berta',()=>talkBerta(h));
   if(h.lidoNight.freight?.line)at(522,'Ride the line','kettleLine',()=>{beep('lock');arrive('lidoGallery',323,604,1)},52);
   at(630,'Wait here','waitHome',()=>askLiria('Under the orange tree',streetClock(h)+'.',[
     ['Wait for Paz at the bakery',()=>skipStreet(17)],
     ['Wait for the walk back',()=>skipStreet(154)],
     ['Catch the kettle round',()=>skipStreet(68)],
     ...(h.porter?.band?[['Wait for the late set',()=>skipStreet(99)]]:[])
   ]));
   at(1516,'Rose yard','yardDoor',()=>arrive('patio',191,584));
   if(b.at===place)at(b.x,'Belén','belen',()=>talkBelen(h),54);
   at(1782,'Cats in blue','cats',()=>inspectClose('cats'));
   at(722,'Grate under the orange tree','grate',()=>enterPainted('cisternRoots',300,420,1),46);
   at(1774,h.high.passage?'Linen stair':'Clothesline','washingDay',()=>h.high.passage?linenStair(h,'heights'):say([['On a peg','Three shirts, two stockings and a note. “Push the little cat’s collar. Hard.”']]),122,280)
 }else{
   at(1530,'Calle del Aire','highStair',()=>arrive('heights',187,1848),94,400);
   if(h.high.amparo.at==='azul')at(h.high.amparo.x,'Amparo','amp',()=>talkAmparo(h),70);
   at(259,'Lido','lido',()=>shellDance(h));
   at(628,'The Proof House','proofDoor',()=>arrive('assay',130,554),72);
   at(835,'Down to the Arsenal','arsenalStair',()=>arrive('arsenal',145,1160),86);
   at(1010,'Cistern grate','grate',()=>enterPainted('cisternLight',522,330,1),52);
   at(465,'Teo','teo',()=>talkTeo(h));
   at(1173,'Blue door','blueDoor',()=>blueDoor(h),102);
   at(1472,h.room.key?'Your room':'To let','lodging',()=>redDoor(h),78);
   at(1253,'The window','blueView',()=>say([[localHero(),h.at==='supper'?'All steamed up. Someone has drawn an island with a finger.':'One cracked pane. Somebody has mended it with the label from a bottle.']]),102,313)
 }
 if(h.at===place&&h.action!=='key'&&h.action!=='cross')at(h.x,'Paz','paz',()=>pazAfterWork(h),73)
}

function answerLight(r){
 if(r.signal===1){
   r.signal=2;recordNote('blueAnswer');
   say([[localHero(),'Were you at the window last night?'],
     ['Alma','Red door? You had your lamp too close to the curtain.'],
     [localHero(),'I thought you were saying good night.'],
     ['Alma','I was. I do it for all the rooms with just one bed.'],
     [localHero(),'Who does it for you?'],
     ['Alma','Well. I was rather hoping you would.']])
 }else say([['Alma','I saw your light last night. Had to stand on a chair.']])
}
