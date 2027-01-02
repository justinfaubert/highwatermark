const fieldNotes={
 twoStripes:['Two blue stripes','I knew the towel. Our mother put a red stitch in the clean end so we could tell it from the end we used on the floor.'],
 cleanEnd:['The clean end','She went on folding. When I put my hand out again she had the towel the right way up.'],
 marks:['High-water marks','Brass plates on the walls, one to a flood. I’ve walked past this one every day. I never noticed it gives you a height and not a reason.'],
 dry:['The other mark','Same year, other side. They cut theirs upside down. It says the Dry came up to here.'],
 blank:['The blank one','It’s higher than the rest and there’s nothing on it. Somebody has been polishing it.'],
 plumb:['The Plumb Line','I climbed down a chain and came out climbing up it. I never turned round. Everything else did.'],
 rope:['The other end','The first time I came in, someone held the gate for me. I know the weight of it now.'],
 lashes:['Under the lashes','There’s a city over there, on his eyelid. Washing out. Somebody’s lamp is lit, and there’s a red cloth on the sill.'],
 berta:['Over the oven','Peanut had his arm in the washbowl up to the elbow. He smells of sardines. Birdy wants me on the tiles by the bell. The washing goes up from the quay.'],
 lace:['The apprentice','Peanut fished a red lace out of Inez’s work. Nera, up in the Sail Loft to her right, will want it back.'],
 cork:['Cork soles','Nera cut a pair of soles for me out of old net floats. Good for a quiet landing at the fort.'],
 logbook:['Port register','The clerk says the big ship won’t arrive until Thursday. I am looking at her now.'],
 run0:['Salt run','Twelve gold on a cargo of salt. Take Fort Serein, then return to Baltasar in the Sail Loft above the Lower Bell.'],
 run1:['Moth run','Twenty gold for the high road. Clear the Moth House, then collect my share at the Sail Loft.'],
 run2:['Bone run','Twenty gold for the low road. Clear the Mouth of the Deep, then collect my share at the Sail Loft.'],
 paid:['Ship come in','Baltasar paid in full. He wants to know what I spend it on.'],
 perch:['Kingfisher','I held my breath. All that blue, and the only weight to it was the little tightening of his feet.','Four small holes in my good glove. I put it away with the salt still on it.'],
 roots:['The Broken Mile','Birdy used to sit here and call out the moment to let go. She was always a little late. I never told her.','Someone has tied red wool round the living roots. My mother used to carry a length of it in her sleeve.'],
 glove:['A small fortune','The glove is mine. The coins were Birdy’s. We put them out of reach of grown people.','Nine gold pieces in a child’s glove. Celia and I searched the house for the other one.'],
 wood:['Saltwood','She’ll have left the shutters open so I can see which roof.','Once the trees thin out I’ll be able to see the Bell.'],
 step:['One step','The wood’s gone soft. I could take the step out now. I didn’t.','A place to stand under the bridge where the person above you can’t see you.'],
 wax:['Climbing wax','I can take my time on a wall now. Down still lets me slide.'],
 comb:['Wild honey','A comb from the high bough. Alma has little blue jars for it.','I smell of bees. Alma at the Lower Bell will know what to do with this.'],
 wake:['From up here','I can put my thumb over the whole town. I can’t quite bring myself to do it.','I wait for the ferry to turn so I can count the lights in the stern. One. Always one.'],
 nelo:['Chalk on the beam','Nelo keeps a score for each of us. I can still see the little straight ones Birdy made before she knew about fives.','He kept my score through two changes of address and a fire.'],
 shuttle:['Shuttle knot','Three separate cuts. The fringe on my wrist gives me a little longer between touches.'],
 backStair:['Back stair','The far stair in the Fulling Room comes down by Rosa. I can cross the race with dry feet.'],
 secondShift:['Late shift','He got out a chair and made a mark on the beam. He let me hold it steady.'],
 hours:['Small Hours','The little ferry passes under the window. The lift on the right goes to the Sail Loft.'],
 apron:['Blue apron','Inez’s apron from the Mill. She’s at the foot of the loft stair in the Lower Bell.'],
 cuff:['The blue hem','Inez fitted the cloth around my wrist. It takes some of the weight off my arm after a block.'],
 payroll:['Staff lift','Rosa’s laundry floor and the Sail Loft share a lift. The other gate lets out under the watch road.'],
 first:['Tile Sea','Birdy has borrowed my spurs again. The bell stands on the highest eastern terrace.','Birdy races the east roofs in a borrowed pair of boots. I must remember to ask after Celia.'],
 lights:['First watch','I counted seven windows. The laundry lift halfway along the low road is working again.','A light came on under the water. Below the tiles the mill lift is running again.'],
 wages:['Night porter','The porter paid six pennies. One for every light he saw last night from his chair.'],
 pattern:['The sail pattern','Six pennies down. The pay window is on the low road under the washing. Birdy waits on the blue awning above the quay.'],
 rigging:['Rigging work','Inez buys wire, moth wax and silk at the Lower Bell. Bring one of each to bind a set of hooks for 18 G.'],
 longline:['Nico’s hooks','My hooks are out on Nico’s boat. With a share in the net, each new stretch of clear road or water earns three more gold.'],
 quay:['The ferry','A little boat below the watch stair runs to the Lower Bell. Alma keeps a place there for Birdy.'],
 wheel:['Rain wheel','A blue fish swimming out of a cup. The old car ran east to Belfry Walk.'],
 line:['Belfry Walk','My current turns the wheel. Now I can ride both ways.'],
 sail:['Our boat','I can help Inez at the Lower Bell or leave her to it. After the next watch, meet Birdy on the blue awning above the quay.'],
 reef:['Sail offcut','Kick twice and hold Up. Release to fold. Birdy says the wind on the high ridge runs west to the rain wheel.'],
 answer:['The blue shade','Birdy knew the colour of the lamp. How did she know?']
};
function recordNote(id){
 const j=arc.journey;
 if(j&&!j.notes.includes(id))j.notes.push(id)
}


// Discovered at a place, stored once and kept through a change of circumstances.
// A second text, where present, belongs to Silvio.
Object.assign(fieldNotes,{
 chest:['Alma','Only the chipped cup in the sea chest will do. Alma wants water from the last post, west of the cobbler.'],
 post:['Last post','There is a white nail in the post. The water rests there for a moment before it falls.'],
 brother:['Vesper','A panful of water fell out of a kitchen on his lash. I think I saw our street. I want to tell Birdy.',
   'I held up my hand. The man in the window held up the other one.'],
 setting:['The fourth place','Mara’s bowl has water in it now. The clerk who signs for her works below the Procession. Her cup is mine.'],
 current:['Blue fish','I can carry a whole current in this chipped thing. There was a roof car west of the watch bell.'],
 servant:['Returned post','The last prayer is home. There will be a fourth at supper under the bell.',
   'The man at the counter was waiting for an envelope. I know how that feels. Alma is still laying a fourth place.'],
 supper:['Mara','Her boots are wet inside. The way she came runs from the last post to the Procession.'],
 steel:['Steel','I met his blade at the blue flash. For a moment he couldn’t get his shield up. Long enough for a second cut.'],
 stairwell:['Blue stair','Peanut’s found a stair under a tile by the cobbler. I heard steel down there.'],
 window:['Two lights','I tapped the glass. Someone far out on the whale blinked a lamp twice. I wonder if Birdy has seen it.'],
 tapped:['Ada','Birdy knows the girl at the window. She owes her half a joke. I’ll go knock again.'],
 knockBack:['Four lights','The second pair came late. She had to put the lamp down to laugh.'],
 cutlass:['Violet salt','The captain left a blade with a notch by the point. My third cut hooks a waiting shield clean away.'],
 crossing:['Sounding House','The pilot measures age in miles. I found a note about a loose pane in the back of his book.',
  'The child from the pilot book would be about my age now.'],
 lesson:['Three pins','Through the gate beneath the quay I can hear the organ. There’s a door back under the first balcony.'],
 counterstroke:['Second point','I spared the captain at the scales. One good return now reaches the man behind the one I’m fighting.'],
 cord:['Peanut','He gave me a shuttle with an I cut in it. Inez sits at the far end of Alma’s table.'],
 knot:['Inez','She timed my second kick by the little blue loop. I can feel the water stiffen under my feet.'],
 share:['Drying rack','Nico owes me a share in the catch for every new road we make safe. My net is the one with the red rag.'],
 tin:['The ovens','Alma wants Lio home. The little winch by the salt chest carries the red tin to his change of watch.'],
 talk:['The blue crate','Paz to Lio, at the change of watch. “Ask Alma. Red tin.”'],
 cover:['The blue crate','“Go. I’ll walk both.” I heard Paz take his shift.'],
 stair:['Rosa','Lio has a sister. He gave me a key to the stair over the scales. The boatman knows it.'],
 kitchens:['Fort Serein','The salt goes to Alma first. She’s packing food for the crossing.'],
 fleet:['Fort Serein','The fleet keeps the scales now. I can hardly get past the coils of net on the quay.'],
 east:['The Orpheum','There is a fork of the organ above the bells and another under the Procession. The door between them opens from inside.'],
 stamp:['Service Shaft','A winged seal on the floor below the water. The shaft goes up for four floors.'],
 high:['Upper gallery','The high fork rings twice in the pistol chamber.'],
 low:['Below the ribs','The lower fork cuts a wake sharp enough to draw blood. There’s a wedding date on it.'],
 shoe:['The shoe ticket','Mara. Wednesday. I can remember when the cobbler’s father wrote those tickets.'],
 fish:['The nets','Nico says Peanut’s had three breakfasts. I have the fourth in my pocket.']
});
function recordDiscoveries(dt){
 noticeFloodMark(dt);
 const t=arc.liria;
 if(t){
   if(t.known.alma||t.cup)recordNote('chest');
   if(place==='shore'&&t.cup>=1&&hero.x<308)recordNote('post');
   if(t.heard)recordNote('brother');
   if(t.cup>=3)recordNote('setting');
   if(t.sample)recordNote('current');
   if(t.cup===4)recordNote('supper');
   if(t.net)recordNote('share');
   if(t.rack)recordNote('fish');
   if(t.fed){recordNote('cord');recordNote('stairwell')}
 }
 if(flags.knot)recordNote('knot');
 if(flags.redTin==='carry')recordNote('tin');
 if(flags.bakeryKey)recordNote('stair');
 if(arc.fort?.charter)recordNote(arc.fort.charter==='kitchen'?'kitchens':'fleet');
 if(place==='saltPans'&&!arc.fort.charter&&abs(hero.x-watchTable())<597){
   const line=yard().duty?.words;
   if(line?.includes('Ask Alma'))recordNote('talk');
   if(line?.includes('walk both'))recordNote('cover')
 }
 if(place==='atrium')recordNote('east');
 if(place==='shaft')recordNote('stamp');
 if(arc.north)recordNote('high');
 if(arc.south)recordNote('low');
 if(arc.delivered)recordNote('servant')
}
let bookPage=0;
function toggleGuide(){
 const j=arc.journey;j.guide=!j.guide;
 tipTime=0;infoUpdate();beep('move')
}
function openBook(){
 if(mode==='play')pauseGame();
 bookPage=0;setMode('journal');beep('talk')
}
function turnPage(d){
 const n=Math.ceil(arc.journey.notes.length/3);
 bookPage=(bookPage+n+d)%n;beep('move')
}
function bookButton(){
 const key=wasTouch?'':controller?' X':' J';
 btn('Journal'+key,790,647,175,33,false,openBook,2)
}
function journalPanel(){
 const j=arc.journey,pages=Math.ceil(j.notes.length/3);
 dark(.69);box(56,32,848,656,'#08102afa','#ae745f');
 copper(46,812,74);
 pix(localHero()+'   /   Journal',480,81,4,gold);
 pix('Watch '+(j.watch||'-')+'    ·    '+j.notes.length+' entries',480,128,2,cold);
 for(let i=0;i<3;i++){
   const entry=j.notes[j.notes.length-1-i-bookPage*3];if(!entry)break;
   const [title,a,b]=entry==='marks'?localMarkNote(j):fieldNotes[entry],y=169+129*i;
   line(106,y-12,854,y-12,'#42385a',2);gem(114,y+16,7,cold);
   pix(title,137,y+8,3,gold,'left');
   if(entry==='bluePrint')bookRose(736,y+14);
   prose(selected&&b||a,138,y+57,691,23)
 }
 btn('<',318,553,68,40,false,()=>turnPage(-1),3);
 pix((bookPage+1)+' / '+pages,480,566,2,cream);
 btn('>',642,553,68,40,false,()=>turnPage(1),3);
 btn('Guide '+(j.guide?'on':'off')+(wasTouch?'':controller?'  RB':'  H'),277,615,297,46,j.guide,toggleGuide,2);
 btn('Map',663,615,297,46,false,()=>setMode('pause'),2)
}
function roofChart(j){
 const x=a=>100+a*.257,y=b=>148+b*.231;
 for(let i=0;i<6;i++){
   const u=x(i%3*W),v=y(Math.floor(i/3)*H);
   g.fillStyle=arc.cells['roofs'+i]?'#182854':'#101832';
   g.fillRect(u+1,v+1,244,163)
 }
 for(const [l,r,h] of roofPlan.platforms)line(x(l),y(h),x(r),y(h),'#bf7758',5);
 for(const [a,b,label] of [[2590,490,'Bell'],[2732,1330,'Stair'],[162,393,j.dial?'Car':j.wheel?'Wheel':'?'],[461,1330,'Pay']]){
   pix(label,x(a),y(b)-35,2,cream);gem(x(a),y(b)-10,6,cold)
 }
 gem(x(hero.x),y(hero.y)-11,11,gold);
 if(onDuty(j)){const t=tesaRoute(j);gem(x(t.x),y(t.y)-11,7,red)}
 pix('You',144,502,2,gold);pix(foldingAtHome(j)?'Birdy at home':!onDuty(j)?'Birdy at the quay':'Birdy',350,502,2,red);
 pix(j.rung?'Tide spurs':'First watch',670,502,2,cold)
}
function districtChart(j){
 const nodes={
  azul:[235,373,'Lucero'],loftway:[105,373,'Night Line'],fulling:[234,258,'Fulling'],hours:[90,258,'Mill'],wood:[90,197,'Saltwood'],loft:[92,426,'Loft'],roofs:[235,197,'Tile Sea'],liria:[235,319,'Quay'],shore:[103,319,'Sea'],lowerBell:[235,426,'Lower Bell'],
  saltPans:[414,226,'Serein'],weighHouse:[414,147,'Scales'],emporium:[407,319,'Shop'],
  soundings:[544,256,'School'],viaduct:[550,319,'Viaduct'],atrium:[697,319,'Orpheum'],belfry:[697,197,'Belfry'],
  undertow:[697,426,'Procession'],shaft:[505,426,'Shaft'],court:[369,426,'Office']
 };
 const seen=id=>visited.includes(id);
 const shown=id=>seen(id)||id==='loft'&&seen('lowerBell')||['liria','roofs','shore','lowerBell','emporium','saltPans'].includes(id)||j.dial&&id==='belfry';
 function edge(a,b){
   if(!shown(a)||!shown(b))return;
   const [x,y]=nodes[a],[u,v]=nodes[b];
   line(x,y,u,v,'#478799',3)
 }
 for(let s of ['roofs','shore','lowerBell','emporium'])edge('liria',s);
 for(const path of ['roofs belfry','liria saltPans weighHouse','emporium viaduct atrium belfry','atrium undertow shaft court']){
   if(path==='roofs belfry'&&!j.dial)continue;
   const ids=path.split(' ');for(let i=1;i<ids.length;i++)edge(ids[i-1],ids[i])
 }
 edge('wood','roofs');edge('roofs','hours');edge('hours','fulling');if(j.lift&&shown('loft')){
   line(89,258,53,258,'#478799',3);line(53,258,53,426,'#478799',3);line(53,426,92,426,'#478799',3)
 }
 if(shown('loftway')){
   line(90,258,22,258,'#ab8157',3);line(22,258,22,373,'#ab8157',3);line(22,373,105,373,'#ab8157',3);
   edge('loftway','azul');edge('azul','liria');
   if(j.shift?.exit)edge('loftway','loft')
 }
 edge('lowerBell','loft');edge('liria','soundings');
 if(flags.passage)edge('soundings','atrium');
 if(arc.delivered)edge('shaft','emporium');
 for(const [id,[x,y,s]] of Object.entries(nodes)){
   if(!shown(id))continue;
   const r=s.length*6+14,here=id===place;
   box(x-r,y-18,r*2,36,here?'#7a392f':seen(id)?'#143467':ink,here?gold:seen(id)?cold:'#5b5273');
   pix(s,x,y-7,2,here?gold:seen(id)?cream:dim)
 }
 if(arc.liria?.fed){
   const cat=arc.liria.cat;
   pix(cat?.at==='lowerBell'?'Peanut at the Bell':cat?.act==='boat'?'Peanut aboard':'Peanut on the quay',207,469,2,cold)
 }
 if(arc.liria?.cup===4)pix('Sea passage open',701,472,2,cold);
 const t=arc.liria||{};
 const bag=[j.comb?'Honey':'',t.rack&&!t.fed?'Sprat':'',t.rack&&!flags.knot?'Cord':'',t.fed&&!flags.knot?'Shuttle':'',
  t.picked&&!t.batch?'Oranges':'',t.batch==='jar'?'Marmalade':'',j.reef?'Sail':'',flags.knot?'Knot':'',t.net?'Boat share':'',
  flags.redTin==='carry'?'Red tin':'',flags.bakeryKey?'Stair key':'',flags.felt?'Felt':'',flags.pelican?'Eye':'',flags.mantle?'Mantle':'',
  ['','Chipped cup','Full cup',t.sample?'Current':'Cup',t.sample?'Current':'Cup'][t.cup]].filter(Boolean);
 write(bag.join('  ·  ')||(flags.spurs?'Tide spurs':''),480,512,22,cold,'center',764)
}
function journeyMap(){
 const j=arc.journey;
 dark(.68);box(39,28,882,664,'#070f27f7','#78c8e5');
 pix(onRoofs()?'The Tile Sea':inFort()?'Fort Serein':inWard()||inLiria()?'Santa Liria':'First Light',480,56,4,gold);
 if(onRoofs()&&j.guide)write(roofTask(),480,115,23,cream);
 else pix(onRoofs()?'Santa Liria':place==='liria'?'Fishing quarter':rooms[place].name,480,109,2,cold);
 if(onChoir())choirChart();else if(onDock()||inWard())wardChart(j);else if(onLine())lineChart(j);
 else if(inWood())woodChart(j);
 else if(onRoofs())roofChart(j);
 else if(inFulling()||inMill()||inLiria()||inFort()||inSchool())districtChart(j);
 else{
   drawAtlas();
   const gear=[worn('saber')?'Sunsteel':quayDagger()?'Dagger':'Saber',worn('round')?'Wax':'Pistol',flags.bell?'Bell':'',flags.boots?'Boots':'',flags.harp?'Pearl':'',worn('familiar')?'Unsent':'',flags.cup?'Cup':'',worn('knot')?'Knot':'',worn('pelican')?'Eye':'',flags.mantle?'Mantle':''].filter(Boolean);
   pix(gear.join('  '),480,506,2,cold)
 }
 if(!onChoir())pix('Watch '+(j.watch||'-')+'   ·   '+Object.keys(arc.cells).length+'/'+passageBook.landCells+'   ·   '+coins+' G',480,543,2,cream);
 const back=onChoir()?'Pier':onDock()?'Pier':inWard()?'Plaza':onLine()?'West pier':inFulling()?'Reset':inMill()?'Gate':inWood()?'West path':inFort()?arc.fort.charter?'Town':'Reset':inLiria()?'Quay':onRoofs()?'West roof':postRoom()?'Return':'Replay';
 ['Resume',muted?'Sound off':'Sound on','Retry','Quit',back].forEach((label,i)=>btn(label,151+pauseSlot(i)*164,581,149,47,menuIndex===i,()=>actPause(i),2));
 const detail=['Continue', 'Toggle sound','Restart at the room entrance','Leave for the title or the desktop',
   onChoir()||onDock()?'Return to the diving pier':inWard()?'Return to Plaza de la Luna':onLine()?'Return to the west pier':inFulling()?'Reset the bout':inMill()?'Return to the laundry gate':inWood()?'Return to the start of the trail':inFort()?'Visit the charter or offer to reset the watch':inLiria()?'Return to the quay':onRoofs()?'Return to the western tiles':postRoom()?'Return to the Procession':'Bring back the patrol'][menuIndex];
 write(detail,498,660,21,dim,'center',370)
}
