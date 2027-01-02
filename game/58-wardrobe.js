// Flags record ownership. Only the equipment's effects check the bag.
// In an old save everything the hero collected is still equipped.
function worn(key){return !!flags?.[key]&&!flags.stowed?.includes(key)}
function recordWeaponKill(method){
 const key=method==='saber'?'bladeKills':method==='blast'||method==='shot'?'shotKills':null;
 if(key&&!inSchool())flags[key]=Math.min(0xffffffff,(flags[key]||0)+1)
}
// Keep the traversal kit and both weapons available even in a borrowed save.
// A fitting belongs to its own clasp. For instance the captain's hook works
// with a sunsteel edge, and Nera can cut a sole around the salt cutter's felt.
const wardrobeWear={
 saltSleeve:['Salt sleeve','Proof House   /   Roque',null,'Two strips of press felt. Where the wool lay against the die, you can still read half a date.'],
 tideCuff:['Sounding cuff','The Brass Main   /   Pump warden','Points to air. Shows where the salt will shatter and when the Lido drum will strike.','One gauge, split between two wrists. A line of file marks joins up when I put my palms together.'],
 reservoir:['Air coil','The wet drawer   /   Roque','An extra fifteen seconds below the Choir. Stow it to dive without the reserve.','A little brass lung. One corner is flattened to leave room for the collarbone.'],
 tideglass:['Tideglass','Proof House   /   Roque','Blue scales drift with the current. At an Arsenal pump, swim up when you see gold.','A brass shell with a blue glass eye. Roque left a crescent in the enamel where his file slipped.'],
 reed:['Storm reed','Wind harps   /   Saltwood','Fire a charged shot in the air to kick off its recoil. Land or catch a vine to reset it.','A brass tongue, thin enough to bite through. When I speak into the barrel it speaks back.'],
 kitePin:['Pilot’s pin','Saltwood   /   Lantern kites','Hold Jump through a heel strike for an extra high bounce. Useful on the viaduct.','The little mirror is polished on both sides. One for you, one for the bird.'],
 shuttle:['Shuttle knot','Fulling Room   /   Nelo','On dry ground you can wait a little longer between cuts and still finish the chain.','Nelo had you make a fist while he tied it. Open your hand and there’s a little room to breathe.'],
 cuff:['Mill cuff','Small Hours   /   Inez','Recover guard a quarter faster with the blade down.','Inez has used the very edge of the cloth. There is a scrap of the washing mark left.'],
 beeswax:['Climbing wax','Saltwood   /   Alma’s stove','Slows a wall slide while you hold against the wall. Hold Down to release.','The jar has a pressed bee on the lid. Its legs have picked up a little gold leaf.'],
 cork:['Cork soles','Lower Bell   /   Sail loft','Quiet landings at Fort Serein, even after a long fall. Can be worn over felt.','Nera cut two sea-green straps from a drowned sandal. The cork still floats.'],
 knot:['Racing knot','Santa Liria   /   Inez','Kick again as the blue loop closes to pull ahead in the water.','On the old packet boats each daughter had her own colour. Inez kept the blue.'],
 saber:['Sunsteel edge','Miramar   /   Outfitter','Adds 1 damage to each cut. Fits under the violet hook.','A sliver of the sunset stays in the steel, even in the flooded rooms.'],
 saltEdge:['Violet salt','Fort Serein   /   Captain','The third cut hooks open a waiting shield. Works with sunsteel.','Look at the captain’s notch. A file made it, then years of use polished it.'],
 spring:['Quick spring','Miramar   /   Outfitter','Charge the pistol in 0.41 seconds instead of 0.62.','Two springs sit one inside the other, like a pair of sleeping shrimps.'],
 round:['Wax cartridge','Arcade   /   Wax moth','Adds 1 damage to a direct pistol round. Echoes keep their own strength.','The bees on the roof still make a little wax. The moths make it by the pound.'],
 scale:['Pike scale','Miramar   /   Pike','Dash a second time in the air. It comes back when your feet or hands touch something.','Hold it to the light. The rings are wide for the years the hotel was empty.'],
 felt:['Felt soles','Fort Serein   /   Salt store','Move faster while sneaking and soften the sound of falls. Fits beneath cork.','Blue wool makes a poor sock in the wet. The salt cutters put theirs outside.'],
 pelican:['Pelican Eye','Fort Serein   /   Scales','Return a shot into a foe for 11 Bell charge. Each third return mends a heart.','A tiny pelican in enamel. The red glass warms just before the clasp opens.'],
 familiar:['The Unsent','Dead Letter Lift   /   Post','Adds an echo to a charged shot. Kick off a wall to strengthen the next echo.','It sleeps folded along the same two creases. It has never let you see the address.']
};
function quayDagger(){return which==='celia'&&!inFulling()&&!worn('saber')&&!worn('saltEdge')}
function wardrobeItems(page){
 const rows=[];
 const add=(id,name,origin,effect,story,status='Core')=>rows.push({id,name,origin,effect,story,status});
 if(!page){
  const celia=which==='celia',practice=inFulling();
  if(practice)add('blade','Wrapped saber','Fulling Room   /   On loan',
   (wasTouch?'Tap Slash':controller?'X cuts. Hold LT to block':'Left click cuts. Hold right to block')+'. Cut high, level or low.',
   'Nelo has bound the edge in strips of old linen. Someone has darned the tip three times.');
  else add('blade',quayDagger()?'Quay dagger':'Silver saber','Home   /   '+(flags.bladeKills||0)+' foes felled',wasTouch?'Cut high, level or low. Turn shots marked with a white pearl.':
   (controller?'X cuts. Hold LT':'Right click or X cuts. Hold G')+' to guard in front. Lower the blade to recover.',
   celia?'Celia wound red thread over a crack in the grip. Under it, in a child’s hand, someone has written MINE.':'The scabbard has two sets of holes for the belt. Silvio wore it at the higher setting until he was seventeen.');
  add('gun','Tide pistol','Home   /   '+(flags.shotKills||0)+' foes felled',practice?'Leave the pistol in its holster until you’re back outside.':wasTouch?'Hold fire to charge a piercing shot.':
   (controller?'RT fires. Push the right stick to draw and aim, even out of a guard.':'Left click fires at the cursor.')+' Hold fire to charge a piercing shot.',
   celia?'The grip bears a string of little crosses. One for each time Celia had to fish it out of the harbour.':'A brass screw on the grip still has a flake of his father’s green paint in its slot.');
  for(const row of rows)row.status=practice?(row.id==='blade'?'Drawn':'Belt'):'Carried';
  for(const [id,data] of Object.entries(wardrobeWear)){
   if(!flags[id])continue;
   add(id,...data,worn(id)?'Fitted':'In bag');
   if(id==='saltSleeve')rows.at(-1).effect=saltSleeve.effect()
  }
  if(flags.spurs)add('spurs','Tide spurs','Travel kit   /   Feet','Jump a second time in the air.','A row of tiny holes along the heel whistles in a crosswind.');
  if(flags.boots)add('boots','Courier boots','Dead Letter Lift   /   Postbag','Jump from the gold walls in the Lift.','The left heel still carries half a postmark.');
  if(flags.bell)add('bell','Bell suit','Travel kit   /   Shell','At full charge, toll the Bell to strike the whole room.','Under the brass there is a thin layer of silk, patched around the collar.');
  if(flags.mantle)add('mantle','White mantle','Fort Serein   /   Reserve','Kick off the outer walls of the Arcade.','A deep hem keeps the cloth from flying up into your eyes.');
  if(flags.harp)add('harp','Pearl heart','Miramar   /   Hidden spring','Adds 2 damage to the last cut in a chain of three.','Even through the lining of the coat you can hear it keeping time.');
  if(arc.journey?.reef)add('sail','Sail offcut',sailTrade.boat(arc.journey)?.[0]||'The quay   /   Birdy','Jump, kick again, then hold Up as you fall. Let go to fold the sail.',arc.journey.sailHelp?(which==='celia'?'Birdy left my one crooked stitch in the hem. I can find it with my thumb in the dark.':'Inez let me hold the cloth. I had a cramp in my thumb till the next morning.'):'One edge still has a line of pinholes where it was part of the sail.');
  return rows
 }
 const t=arc.liria||{};
 const keep=(id,...data)=>add(id,...data,'Kept');
 const pack=arc.journey?.berta?.window;
 if(pack?.ends&&!pack.eaten)keep('ends','Bread heels','Calle Lucero   /   The oven',
   hero.hp<hero.max?'Eat both pieces to recover one heart.':'Keep them wrapped until you need a heart.',
   'The ends of two different loaves. One is dark with olives. The other leaves anise seeds in your pocket.');
 if(arc.journey?.sailBag){
   const stock=sailTrade.stock();
   for(const {id,name,source,description,price} of sailTrade.materials){
     const qty=stock[id];
     if(qty)keep(id,name+'  x '+qty,source,
       'Inez pays '+price+' G each. Bind one wax, one wire and one silk into a set of hooks for 18 G.',description)
   }
 }
 const catchBook=arc.journey?.choir;
 if(catchBook){
   keep('catchBag','Catch bag','The Low Choir   /   Wet drawer',saltSleeve.cargo(catchBook),
    catchBook.bag[2]?'Roque gives an air coil or 22 G for two salts. Ask upstairs at the Lido about freight.':'The knot at the throat comes undone with a tug of the teeth.');
   if(catchBook.pot===1)keep('pail','Dinner pail','Nuno   /   First kitchen','The pipe boat rises to meet the kitchen four times a watch.','He has drawn a small blue circle under the lid.');
   if(catchBook.pot===3)keep('chalk','Blue chalk','Nuno   /   First kitchen','One free meal each watch at any kitchen in the Choir.','A dry blue mark on a white bowl.');
   if(catchBook.scales)keep('scales','Silver scales','East Lantern   /   Glass fry',catchBook.scales===7?'A kick on the beat recovers air on deep dives.':'Sound the shoals. Kick through three bright rings in the eastern reaches.','The flecks linger between the stitches long after the cloth dries.');
   if(catchBook.letter===1)keep('letter','Letter in oil','The Jaw   /   A bed under brass','Take to the wet drawer at the Proof House.','An address on each side of the paper.')
 }
 keep('coin','Purse','Gold   /   '+coins+' G','A pearl tonic costs 8 G. An outfitter will put sunsteel on your blade for 30 G.',
  which==='celia'?'The loose stitch is deliberate. Against a light you can count the gold without opening the purse.':'There is a second pocket in the lining. Silvio used to keep a lucky stone there.');
 if(arc.journey?.linen==='carry')keep('apron','Blue apron','Small Hours   /   Rosa','Take it to Inez at the foot of the loft stair.','Two seams run side by side. Hers and her mother’s.');
 if(arc.journey?.comb)keep('comb','Wild honey','Saltwood   /   East bough','At Alma’s stove, sell the honey for 18 G or press the wax for your boots.','Two cells in the middle have been emptied by a very delicate tongue.');
 if(t.cup===1||t.cup===2)keep('vessel',t.cup===1?'Chipped cup':'Full cup','Santa Liria   /   Sea chest',t.cup===1?'Fill it by the water west of town.':'Find the missing place at Alma’s table.','The chip is polished smooth by somebody’s thumb.');
 if(flags.cup)keep('cup','The fourth place','Santa Liria   /   Alma','Use in water to send a current ahead.','A round salt stain on a table, exactly the width of a cup.');
 if(t.cup&&!t.batch)keep('salt','Kitchen salt','Santa Liria   /   Sea chest','Take to Alma’s stove with bitter oranges.','There is a grain of rice in the packet to keep the salt dry.');
 if(t.picked&&!t.batch)keep('orange','Bitter oranges','Santa Liria   /   Rooftops','Boil with salt at Alma’s stove.','The juice puckers your tongue. The peel is sweet.');
 if(t.batch==='jar')keep('jar','Marmalade','Santa Liria   /   Alma','Keep this batch or find someone to take it.','The rind hangs in the glass like a shoal of little gold fish.');
 if(t.rack&&!t.fed)keep('sprat','Sprat','Santa Liria   /   Drying rack','Find Peanut. He can smell this from across town.','The fish has a bite out of it already.');
 if(t.rack&&!flags.knot)keep('cord','Blue cord','Santa Liria   /   Drying rack','Inez needs this and her shuttle for a racing knot.','The end has been singed to keep it from fraying.');
 if(t.fed&&!flags.knot)keep('boneShuttle','Bone shuttle','Santa Liria   /   Peanut','Return it to Inez with the blue cord.','A long brown hair is caught in the eye.');
 if(t.lace&&!t.lacePaid)keep('lace','Red lace','Lower Bell   /   Peanut','Take this to Nera in the Sail Loft. It’s worth six gold.','Twice knotted. Once chewed.');
 if(t.freight!=null&&!t.paid){
   const [name,goal,cost,pay]=freightRoutes[t.freight];
   keep('share',name,'Sail Loft   /   Baltasar',freightDone(t.freight)?'Your ship is in. Collect '+pay+' G at the loft.':goal+' Your share is '+pay+' G.','Paid '+cost+' G in advance. The master has signed with a tiny drawing of a fish.')
 }
 if(t.net)keep('share','Boat share','Santa Liria   /   Quay','Collect your share at the quay. Currently due '+(t.due||0)+' G.','A red rag on a bottom net. Enough to prove a partnership.');
 if(flags.redTin==='carry')keep('tin','Red tin','Santa Liria   /   Ovens','Send it by the winch at Fort Serein while both guards are on duty.','The lid clicks as it cools.');
 if(flags.bakeryKey)keep('key','Stair key','Santa Liria   /   Lio','Opens the chapel on the breakwater. The stair comes out over the scales.','A dusting of white flour in the teeth.');
 if(flags.passage)keep('moon','Moon catch','Santa Liria   /   Sounding House','Your blade can turn violet crescents as well as shots marked with a white pearl.','A crescent cut from silver foil. A narrow crease marks the line of the blow.');
 if(flags.rights)keep('rights','Toll rights','Miramar   /   Outfitter','Earn 6 G for a kill with your blade.','The seal is made of wax from the moth house.');
 return rows
}
// Menu state is transient. Use the regular pause boundary so a swing, breath
// or patrol is in precisely the same place when the journal closes.
let fitting;
function wardrobeButton(){
 btn(wasTouch?'Gear':controller?'Gear RB':'Gear I',120,647,132,33,false,openWardrobe,2)
}
function openWardrobe(){
 const map=mode==='pause';
 if(!map)pauseGame();
 fitting={map,page:0,slot:[0,0],study:0,angle:0,face:1,turn:false,opened:clock,gleam:-1};
 setMode('wardrobe');beep('move')
}
function closeWardrobe(){
 if(fitting.map)setMode('pause');else resume()
}
function wardrobeSelect(page,i){
 if(page!==0&&page!==1)return;
 fitting.page=page;infoUpdate();
 if(i!=null)fitting.slot[page]=i;
 fitting.turn=false;beep('move')
}
function wardrobeStep(d){
 const {page,slot,turn}=fitting,n=wardrobeItems(page).length;
 wardrobeSelect(page,(slot[page]+d+n)%n);
 fitting.turn=turn
}
function wardrobeInspect(){
 fitting.turn=!fitting.turn;beep('next')
}
function wardrobeAction(){
 const {page,slot}=fitting,id=wardrobeItems(page)[slot[page]].id;
 if(id==='ends'&&hero.hp<hero.max){
   arc.journey.berta.window.eaten=true;hero.hp++;fitting.turn=false;
   slot[page]=0;beep('heal');return
 }
 if(!page&&Object.hasOwn(wardrobeWear,id)){
   // The third measure must leave by the same routes it came in.
   // Taking the glove off and refitting just before a rescue cannot
   // promote loose cargo to a protected pocket.
   if(id==='saltSleeve'&&saltSleeve.load()){beep('lock');return}
   if(worn(id))(flags.stowed??=[]).push(id);
   else{
    flags.stowed=flags.stowed.filter(k=>k!==id);
    if(!flags.stowed.length)delete flags.stowed
   }
   if(id==='knot')hero.knotAt=null;
   if(id==='familiar'){arc.wing=spawnLetter();arc.stamp=0}
   fitting.gleam=clock;beep(worn(id)?'shop':'next')
 }else wardrobeInspect()
}
function wardrobeControls(){
 if(any('pause','gear','dash','toll'))closeWardrobe();
 else if(any('left','right')){
   wardrobeSelect(1-fitting.page)
 }
 else if(any('up','down'))wardrobeStep(hit('up')?-1:1);
 else if(hit('attack'))wardrobeInspect();
 else if(confirm())wardrobeAction()
}
// The fringe follows the sword hand. Only poses with a registered wrist
// get one. The mirror uses the same resting wrist as the idle atlas.
function drawShuttle(p,x,y){
 if(!worn('shuttle')||p.wet)return;
 const s=p.h/259,f=p.face,sil=which==='silvio';
 if(x==null){
   if((p.state||heroPose(p).state)!=='idle'||p.grip||p.pivot||p.climb||p.sneak||p.bind)return;
   x=p.x-(sil?26:20)*s*f;y=p.y-(sil?149:153)*s
 }
 // Silk trails a cut, then swings past the hand as the arm comes back.
 const t=p.attack?1-p.attack/p.attackTime:0;
 const drift=clamp((p.vx||0)*f/620,-.45,.45);
 const swing=.40+.075*Math.sin(4.4*(p.time??T))+drift+.78*Math.sin(t*rad);
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(f*s,s);
 g.fillStyle='#211948';g.fillRect(-5,-4,11,8);
 g.fillStyle='#6255ae';g.fillRect(-4,-3,9,5);
 g.fillStyle='#f8c56d';g.fillRect(-3,-2,7,2);
 g.rotate(swing);
 g.fillStyle='#151333';g.fillRect(-3,2,6,7);
 g.fillStyle='#c18543';g.fillRect(-1,2,2,6);
 // Three silk ends with a gold pick carried through the centre.
 for(let k=-1;k<=1;k++){
   g.save();g.translate(k,7);g.rotate(-k*.16+.08*Math.sin(6*(p.time??T)+k));
   const length=19-k*k*4;
   g.fillStyle='#17153c';g.fillRect(-3,0,6,length+1);
   g.fillStyle=k?'#5944a5':'#b46932';g.fillRect(-2,0,4,length-1);
   g.fillStyle=k?'#b3b6ff':'#ffda76';g.fillRect(-1,0,2,length-4);
   g.restore()
 }
 g.fillStyle='#854a31';g.fillRect(-5,6,10,5);
 g.fillStyle='#ffce67';g.fillRect(-4,6,8,3);
 g.fillStyle='#fffece';g.fillRect(-3,6,3,2);
 g.restore()
}
// Small inlaid portraits at 2x. Matching the upper light on the crest
// also gives blade materials a common silhouette without losing the inlay.
const wardrobeTiles={
 saltSleeve:[
   '...gggyyffffyggg','..yfooooohhhhoogg','.ffghhhhhhhhhhogg','.ogyfffyyggyygygo',
   '.hrrgyyyyygyygroh','..yryryrrryrryyo','..goryrrgrrryroh','..groyryoyryyroh',
   '..ogyryywygyyog','..ogrryffyrrroh','...yoryggygroy','...groyryryrog',
   '...oryrryyryoh','....gyryyrygo','....ygyyyyggo','.....gggggo'
 ],
 tideCuff:[
   '.....wwfyyyggg','...yfygggooooggo','..yfgoohhhhhoogg','.wgghhhggygggoog',
   '.goyggyytwcyyygo','.yfgoytccaattgyg','.yyhatcatahaythg','.ygotywattcaatog',
   '.oghatcaattaatyh','.gyggytaaaatyggo','.oyfggyyttgyygo','..ogyyggyyggoo',
   '....ooggyoog','........y','.......gtg','.......gco','........o'
 ],
 tin:[
  '....wwwwcyygg','..wccsccyyggggo','.wccccccssyyyygo','.ywyrroooooooggy','.hyyyyooghhoooggo',
  '..hgrrrrrrooooooh','..hgryrryyyrrooh','..hgryryyyyyrroh','..hgryryyywyrroh','..hgrrrrygyrrroh',
  '..hgrrrrrrrrooh','..gywwyyyyygggo','...gggyyyyygoo','....hhoggohh'
 ],
 chalk:[
  '...........ctws','..........ctcccs','.........wtbttttb','........wttbbbbb',
  '.......ctttaaaab','......wcttaaabb','.....ctttaaabb','....wcttaaabb',
  '...ctttaaabb','..ctttaaabb','.wcttaaabb','cwccaaabb','cwtttaab',
  '.cttaab','..bbab'
 ],
 cuff:[
   '....ccwwwwygg','..ccwcscccyycg','..cywccssbbbyyg','..cgyyyggooogyg',
   '..sbbccssbbboyg','..sbccsssbbcysg','..sbccsssccscyg','..sbccsccswscyg',
   '..sbccswccsscsg','..sbccsssbbbsog','..sbwccsbbbbbyg','..cgccssbbbyywg',
   '..cywcccyyyyggo','..sccywyggggoo','...ssbbbboo'
 ],
 apron:[
   '.....ccs..wss','....ws.....ws','....cs.....cs','....ssccccccs','....ccscccsss',
   '....cwscccsbs','....ccscccsss','..cwyyywyyygsys','...cswccsccsb.sg',
   '...ccwcscccss..g','..ccswccsccssb.g','..scswccsccssb','..scswccsccssb',
   '.ccsyyyywycyyys','.sccssccscsssbb'
 ],
 wax:[
  '....yyyy..yyyy','...ywffgywffgyy','..yooggyoooggy','..yoggyyooggyy','..gyyyggyyyggh',
  '..hgggywwtgggh','..hggywwfygghh','..hgggygygghh','..hhgggygghhh','...hggggghhh',
  '....hghhhhhh','.....hhhhhh'
 ],
 wire:[
  '.....hhhhh','...hgoyyyogh','..hywhhhgyyoh','.hywghhgwgyggh','.hyh.hyyh.hygh',
  '.hyg.ywgh.hygh','.hwyhyyghhygoh','..hwyyyyyygoh','...hyggoooghh','....hhhhhoggh',
  '.........hyyh','........hywh','......hgygh','...hgyygh','..hwhhh'
 ],
 thread:[
  '....hghhhhh','...yhwwyyygh','...hyggyhhyh','....hcccssh','....hcwcssh','....hccsbbh',
  '....hcwwcsh','....hcccssh','....hcssbbh','...hgyyyyggh','...hywwyyygh','....hhhhhhs',
  '......scsss','...hcsss'
 ],

 tideglass:[
  '......oyyyg','......yg.oy','....hoywyyggoh','..ogwwyygoyyyggo',
  '.ogygyoogooggoygo','hywgyggyyyyggoygyh','gygygywccttyygogyg',
  'yyoygctccctayggoyg','gyggytwwcttabygoyg','oyoygttcttaabyygyh',
  'hgyoyytttaaagogyo','..oygyyyaayygoyg','...ogyygyygygyg',
  '....ogyygoyygh','.....hhoggygo','......oywygyo','.....gyyygyygo','....hooh..hooh'
 ],
 kitePin:[
  '.......y','......ywy','..y..ygwgy..y','.gwygycccygywg','..gygcwcgcgyg',
  '..ogyccscsygo','...gycsbsgyg','..ogyygggyygo','...gygrogyg',
  '....oghghgo','......gyg','.......g','.......y','.......o'
 ],
 shuttle:[
  '......wyyy','.....wyggyg','....wyh..gyg','....yg....yg',
  '....yg....yg','....gyg..wyh','.....gygyyh','......sybg',
  '.....cwssbb','.....ywyggg','....gbsygbbg','....sbsysbbi',
  '...cbsbygsbbi','...sbsbygbbbi','..cbibsygsbibi','..sbibsygsbibi',
  '.cb..biys.b..bi','.....biys.i','.......g'
 ],
 blade:[
  '................w', '...............wc','..............wcs','.............wccb',
  '............wccb','...........wccb','...........wcsb','...yg.....wcsb',
  '...wg....wcsb','...hyg..wcsb','....hygycsb','.....hyywg',
  '.....ggwygyg','....gohh.hyywg','...gos.....hg','..yoh',
  '.wyh','..h'
 ],
 gun:[
  '.........yg','....wcyg.yh','...wcyyygsh.....wg','.hwwccyycwwwwwwwwy',
  'yggssyybccssssssyg','.oybhcggbbbbbbbbyh','..hgygghhhhh....h',
  '...ygoh.g..y','..yyob.c..g','..yrog..hh','..goob','..ohh','..goh','.cwyyo','..hg'
 ],
 cork:[
  '....ca','...ctt......ca','...taaa....ctt','...a..a..wttta',
  '...ca..attaata','...ttaat..ctta','...ataat..ataa',
  '...aatt..tttaa','..cattactyttta','.cttaaayytttwcyg',
  'wcttttttawcyyyg','ttyyyycwyggogh','ywyggggohh','.oyoooh','..hh'
 ],
 knot:[
  '...........ct','..........tta','...wcc....tta','..ctttt..tta','.cta..at.cta',
  '.cta...tcctaa.cca','.cta...attttctttca','..ctaaataactta.ata',
  '...cttttacyg..cta','....aaatcttygtta','.....ctacwcataa',
  '....cta.aactttcta','...cta.....aaaata','..cta.........cta',
  '.wta..........ctt','cc............caa'
 ],
 scale:[
  '......ct','....cwtctca','...wccwtttcca','..cwtttttaaata','.cttaatttcttat',
  '.wtaacttcttcatc','cctaccctttattta','cttaattttaatcca','cctaaattaacttca',
  '.tctaaacctttca','.tctttttttaca','..atccttacta','...attcccta',
  '....aatcta','......aca','.......a'
 ],
 spring:[
  '...........wyyy','..........wy..yg','........yg.gh.yg','......wyyg...gyg',
  '.....gyg.yg..gg','....wyy..hygyg','...yg.yg..hy','..wyy.oygyg',
  '.cyg.yg.yg','wyy..gyyg','yg.hg.yg','yg..gyg','.gyyyg','..hg'
 ],
 round:[
  '.............yy','...........ywyyg','..........ywyogo','.........ywyyogo',
  '........wwyyogoh','.......wywwyogo','......wyowwoyg','.....wygoooyg','....wygoooyg',
  '...wygoooyg','..ywygooyg','.wyyyghyg','..gooyyg','...gghg','....hh'
 ],
 moon:[
  '........wwcc','......wwcs','....wwcs','...wccs','..wcsc',
  '..wccs.....c','.wcccs....cwc','.wcccs.....c','.ccccs',
  '.scccss','..ccccss','..sccccss','...scccccsc...w','....sccccccccc','......ssssss'
 ]
};
function wardrobeTile(id,x,y){
 const tile=wardrobeTiles[id==='saltEdge'||id==='saber'?'blade':id==='scales'?'scale':id==='lace'||id==='cord'?'knot':id];
 if(!tile)return false;
 const ink={f:'#ffe98a',w:'#ffffee',c:'#bdedff',s:'#92a4d6',b:'#5f599a',y:'#ffd773',g:'#c88743',o:'#8d473a',h:'#542b42',r:'#ff5353',a:'#156d85',t:'#36c9c9'};
 if(id==='saltSleeve'){
   ink.r='#bc4060';ink.o='#652442';ink.h='#3a1837';
   if(saltSleeve.filled())ink.f='#dcbbff'
 }
 if(id==='lace'){ink.c='#ff9f84';ink.t='#ef4942';ink.a='#9f2140'}
 if(id==='scales'){ink.t='#abdaff';ink.a='#726abb'}
 if(id==='shuttle'){ink.b='#6e55c6';ink.i='#43348c'}
 if(id==='blade'&&inFulling()){ink.w='#fff0c7';ink.c='#edcb93';ink.s='#ac7653';ink.b='#675366'}
 if(id==='saber'){ink.c='#ffdf87';ink.s='#d68e3e'}
 if(id==='saltEdge'){ink.c='#e8b8ff';ink.s='#b583f4'}
 const left=x-Math.max(...tile.map(row=>row.length)),top=y-tile.length;
 for(let v=0;v<tile.length;v++){
   const row=tile[v];
   for(let u=0;u<row.length;u++){
    if(row[u]==='.')continue;
    g.fillStyle=ink[row[u]];g.fillRect(left+2*u,top+2*v,2,2)
   }
 }
 return true
}
function wardrobeIcon(id,x,y){
 const stamp={sail:'sail',key:'key',boneShuttle:'shuttle',rights:'paper',sprat:'fish',jar:'jar',letter:'paper',pail:'bowl',catchBag:'fish',familiar:'paper',harp:'shell',bell:'bell',spurs:'felt',reservoir:'coil',orange:'orange'}[id];
 if(stamp&&!(id==='familiar'&&art.mail)){paintStamp(stamp,x,y);return}
 if(id==='ends'){paintStamp('bread',x,y);return}
 if(id==='reed'){reedIcon(x,y,1);return}
 const badges={boots:'felt',felt:'felt',pelican:'eye',mantle:'mantle',bell:'bell',coin:'coin',salt:'salt',share:'coin'};
 if(['comb','beeswax'].includes(id)){
   for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
     const u=x-8+8*j+4*i,v=y+7-i*7;
     gem(u,v,6,'#d06b31');gem(u,v,4,id==='comb'?gold:'#ffeec4')
   }
   return
 }
 if(badges[id]){saltIcon(badges[id],x,y);return}
 if(id==='familiar'&&art.mail){postSprite(1,x,y,45);return}
 if(id==='vessel'||id==='cup'){drawCup(x,y+8,id==='vessel'&&arc.liria?.cup===2);return}
 if(!wardrobeTile(id,x,y))gem(x,y,12,gold)
}

// Brass tide dial around a whole painted miniature. The watch hand keeps
// the district's time, stopping with the simulation while the bag is open.
function kitDial(x,y,rx){
 const ry=173,j=arc.journey,blue=which==='silvio',portrait=art.kitPortraits;
 g.save();g.translate(x,y);
 const brass=ormolu(-195,390),inner=ormolu(-ry,ry*2);
 function rim(d,colour,width){
   g.beginPath();g.ellipse(0,0,rx+d,ry+d,0,0,rad);
   g.lineWidth=width;g.strokeStyle=colour;g.stroke()
 }
 for(const d of [-1,1]){
   g.save();g.scale(d,1);
   for(let i=0;i<4;i++){
     g.beginPath();g.moveTo(0,-ry-10);
     g.bezierCurveTo(rx-22,-ry+4-i*12,rx+50,-ry-41+i*13,rx+8,0);
     g.bezierCurveTo(rx-2,ry-29,rx+51,ry+22-i*12,27,ry+16);
     g.strokeStyle=['#986641','#faac5269','#ffda7250','#c47a6f77'][i];g.lineWidth=i===0?2:1;g.stroke()
   }
   g.restore()
 }
 g.save();g.beginPath();g.ellipse(0,0,rx,ry,0,0,rad);g.clip();
 if(portrait?.width){
   // The two square views share a centre seam. Crop, never stretch.
   const w=portrait.width/2,h=portrait.height;
   const k=Math.max(rx*2/(w-4),ry*2/(h-4));
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(portrait,(blue?w:0)+2,2,w-4,h-4,-(w-4)*k/2,-(h-4)*k/2,(w-4)*k,(h-4)*k)
 }else compassRose(0,0,2,blue);
 const lip=g.createRadialGradient(0,0,Math.min(rx,ry)*.72,0,0,Math.max(rx,ry));
 lip.addColorStop(0,'#09032300');lip.addColorStop(1,'#09032380');
 g.fillStyle=lip;g.fillRect(-rx,-ry,2*rx,2*ry);
 g.restore();
 rim(10,'#06031b',27);rim(10,brass,23);rim(10,'#2e163a',19);
 rim(10,inner,17);rim(10,'#141331',14);rim(-1,inner,3);
 const angle=j?.rung?rad*((j.watch-1)+clamp(1-(j.nextWatch-T)/240,0,1))/8:0;
 for(let i=0;i<96;i++){
   const a=i*rad/96,r=i%12===0?6:i%3===0?4:2;
   const dx=Math.sin(a),dy=-Math.cos(a),u=(rx+10)*dx,v=(ry+10)*dy;
   if(i%12===0)gem(u,v,6,i===0?cold:gold);
   else line(u-r*dx,v-r*dy,u+r*dx,v+r*dy,i%3?'#8a6988':gold,1.6)
 }
 if(j?.rung){
   const u=Math.sin(angle),v=-Math.cos(angle);
   g.save();g.translate(u*(rx+11),v*(ry+11));g.rotate(angle);
   poly([[-9,-15],[0,9],[9,-15]],brass);facet(0,-11,6,'#42d0fb');g.restore()
 }
 const glint=clock*.5;
 shine((rx+20)*Math.sin(glint),(ry+20)*Math.cos(glint),21,'#ffcf8066');
 g.restore()
}
function kitShell(x,l,r){
 const span=r-l,metal=ormolu(30,650);
 g.fillStyle=enamel(0,H,['#070921','#100e34','#09071c']);g.fillRect(l-26,0,span+52,H);
 g.fillStyle=enamel(22,676,['#142054','#131335','#0d0c28','#18113b']);
 g.fillRect(l,22,span,676);
 for(let i=0;i<5;i++){
   g.strokeStyle=[metal,'#64374e','#04031d','#3982a7','#2c395b'][i];g.lineWidth=i===0?3:1;
   g.strokeRect(l+i*2,22+i*2,span-i*4,676-i*4)
 }
 g.fillStyle=enamel(42,636,['#1a326044','#0d1446a8','#30285f55']);
 g.fillRect(l+13,35,x-l-13,650);
 // A small celestial chart scratched into the metal behind the miniature.
 g.save();g.beginPath();g.rect(l+15,36,x-l-16,650);g.clip();
 for(let i=0;i<4;i++){
   g.beginPath();g.ellipse((x+l)/2,262,(x-l)*.47,355,i*.18-.27,0,rad);
   g.strokeStyle='#828acf33';g.lineWidth=1;g.stroke()
 }
 for(let i=0;i<110;i++){
   const u=l+19+(i*457)%(x-l-25),v=41+i*367%540;
   g.globalAlpha=.4+.19*Math.cos(clock+i);
   if(i%11===0)star(u,v,3,cream);
   else{g.fillStyle=i%2?'#a3c9ff':'#ffd27d';g.fillRect(u,v,2,2)}
 }
 g.restore();
 for(let i=0;i<9;i++){
   g.strokeStyle=i%2?'#db965347':'#8385c932';g.lineWidth=1;g.beginPath();
   for(let u=l+13;u<x;u+=4)g.lineTo(u,420+11*i+Math.sin(.032*u+i*.51)*24+Math.sin(.09*u+i*.44)*5);
   g.stroke()
 }
 line(x,31,x,689,'#070725',10);line(x,31,x,689,metal,5);
 line(x,31,x,689,'#3f1d40',2);
 for(const y of [48,635,668])gem(x,y,6);
 scrollFrame(l,22,span,676)
}
function kitPortrait(l,split){
 const x=(l+split)/2,span=split-l,r=Math.min(175,span/2-38);
 kitDial(x,248,r);
 const fill=ormolu(439,40);
 for(const side of [-1,1]){
   g.save();g.translate(x,456);g.scale(side,1);
   poly([[70,-13],[r-7,-19],[r+27,0],[r-5,20],[72,10]],fill);
   poly([[74,-10],[r-7,-16],[r+21,0],[r-6,17],[74,8]],enamel(-17,33,['#381134','#b83f49','#4c1532']));
   gem(r-2,0,6);g.restore()
 }
 cartouche(x-113,428,226,56,true);
 pix(which,x,442,4,ormolu(442,28));
 const u=x-r+14,v=x+r-14;
 function stat(y,icon,label,value,colour){
   icon(u+10,y);pix(label,u+32,y-7,2,dim,'left');
   pix(value,v,y-7,value.length>9?1.7:2,colour,'right')
 }
 stat(513,(a,b)=>facet(a,b,9),'Health',hero.hp+' / '+hero.max,cream);
 if(flags.bell)stat(550,(a,b)=>paintStamp('bell',a,b),'Bell',Math.floor(hero.power)+'%',cold);
 else stat(550,(a,b)=>paintStamp('sail',a,b),'Fitted',Object.keys(wardrobeWear).filter(worn).length+'',cold);
 stat(587,(a,b)=>saltIcon('coin',a,b,.76),'Purse',coins+' G',gold);
 const back=wasTouch?'':controller?'   B':'   I';
 btn((fitting.map?'Map':'Back')+back,x,623,Math.min(284,r*2),53,false,closeWardrobe,2)
}
// Give long inscriptions their own lines instead of squeezing the lettering.
function kitLines(text,l,r,top,bottom,colour){
 const words=text.split(/\s+/),width=r-l;
 let size=24,lines;
 for(;size>=16;size--){
   lines=[];let run='';
   g.font='bold '+size+'px Georgia,"Liberation Serif","Noto Serif",serif';
   for(const word of words){
     const q=run?run+' '+word:word;
     if(run&&g.measureText(q).width>width){lines.push(run);run=word}
     else run=q
   }
   lines.push(run);
   if(size*1.22*lines.length<=bottom-top)break
 }
 const y=top+(bottom-top-(lines.length-1)*size*1.22)/2;
 lines.forEach((s,i)=>write(s,(l+r)/2,y+i*size*1.22,size,colour,'center',width))
}
// Inspect has a whole facing page. The row and loupe share the same
// hand-pixelled enamel. Reading up or down here keeps the glass open.
function kitInspect(l,r,mid,rows,i){
 const item=rows[i],w=r-l,y=211;
 g.save();g.translate(mid,y);
 const goldLeaf=ormolu(-100,200),tide=g.createRadialGradient(-14,-15,14,0,0,82);
 tide.addColorStop(0,'#364593');tide.addColorStop(.7,'#202556');tide.addColorStop(1,'#0b0a2a');
 for(const d of [-1,1]){
   for(let j=0;j<4;j++){
     g.beginPath();g.moveTo(d*70,-52-j*5);
     g.bezierCurveTo(d*(w*.5-6),-6-j*9,d*(w*.5-6),6+j*9,d*70,52+j*5);
     g.strokeStyle=j?'#7495e644':'#a37a50';g.lineWidth=1;g.stroke()
   }
 }
 for(const [radius,colour] of [[99,'#05021d'],[96,goldLeaf],[93,'#19132f'],[85,goldLeaf],[83,tide]]){
   g.beginPath();g.arc(0,0,radius,0,rad);g.fillStyle=colour;g.fill()
 }
 for(let j=0;j<48;j++){
   const a=j*rad/48,dx=Math.sin(a),dy=Math.cos(a);
   if(j%6===0)gem(dx*91,dy*91,5,j%12?gold:cold);
   else line(dx*88,dy*88,dx*92,dy*92,'#ce8661',1.6)
 }
 const air=which==='celia'?art.kitCeliaAir:art.kitSilvioAir;
 g.save();
 if(item.id==='saltSleeve')feltWork.inspect(g,clock);
 else if(item.id==='tideCuff')soundingCuff.inspect(g,clock);
 else if(item.id==='sail'&&air?.naturalWidth){
   // The on-roof cloth at full load, breathed by the menu clock alone.
   // Exposures 12–20 fit inside a 180px radius on both flight sheets.
   const frame=Math.round(16-4*Math.cos(clock*4.9)),k=.445;
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(air,frame%6*416,Math.floor(frame/6)*384,416,384,-208*k,-192*k,416*k,384*k)
 }else{
   g.scale(3,3);g.imageSmoothingEnabled=false;
   wardrobeIcon(item.id,0,0)
 }
 g.restore();
 shine(91*Math.sin(clock*.98),91*Math.cos(clock*.98),19,'#ffe3a587');
 g.restore();
 if(rows.length>1){
   btn('<',l+45,y-22,80,44,false,()=>wardrobeStep(-1),3);
   btn('>',r-45,y-22,80,44,false,()=>wardrobeStep(1),3)
 }
 const size=item.name.length<=22?3:2;
 pix(item.name,mid,325,size,ormolu(325,size*7));
 write(item.origin,mid,373,21,cold,'center',w-16);
 kitLines(item.story,l+8,r-8,392,487,cream);
 line(l,505,r,505,'#976350',1);
 g.fillStyle='#100e2b';g.fillRect(mid-75,493,150,24);
 pix(item.status,mid,498,2,item.status==='Fitted'?cold:gold);
 kitLines(item.effect,l+8,r-8,513,608,'#d0ceee')
}
function kitRows(l,r,mid,rows,i){
 const w=r-l,item=rows[i],page=fitting.page;
 const start=clamp(i-2,0,Math.max(0,rows.length-5)),visible=Math.min(rows.length,5);
 for(let j=0;j<visible;j++){
   const idx=j+start,row=rows[idx],y=108+51*j,active=idx===i;
   if(active){
     g.fillStyle=enamel(y,49,['#30588e','#222e63','#382450','#643452']);g.fillRect(l,y,w,49);
     line(l,y,r,y,'#ffdf92',1);line(l,y+49,r,y+49,'#b46950',1);
     g.fillStyle=gold;g.fillRect(l,y,4,49);
     const gleam=clock-fitting.gleam;
     if(gleam<.4){g.globalAlpha=.21*(1-gleam/.4);g.fillRect(l,y,w,49);g.globalAlpha=1}
   }else line(l,y+49,r,y+49,'#433655',1);
   wardrobeIcon(row.id,l+32,y+25);
   write(row.name,l+65,y+27,25,active?cream:dim,'left',w-193);
   pix(row.status,r-17,y+18,2,row.status==='In bag'||row.status==='Belt'?dim:row.status==='Fitted'?cold:gold,'right');
   choiceRects.push([l,y,w,50,()=>wardrobeSelect(page,idx)])
 }
 if(rows.length>5){
   const u=200/(rows.length-5),y=110+start*u;
   line(r+8,109,r+8,360,'#362844',4);line(r+8,y,r+8,y+50,gold,4)
 }
 const top=121+visible*51;
 if(rows.length>1){
   btn('<',l+45,top-2,90,44,false,()=>wardrobeStep(-1),3);
   btn('>',r-45,top-2,90,44,false,()=>wardrobeStep(1),3);
   if(rows.length>5){
     btn('<<',l+145,top-2,90,44,false,()=>wardrobeSelect(page,Math.max(i-5,0)),3);
     btn('>>',r-145,top-2,90,44,false,()=>wardrobeSelect(page,Math.min(i+5,rows.length-1)),3)
   }
   pix((i+1)+' / '+rows.length,mid,top+13,2,dim)
 }
 const y=top+51;
 line(l,y+8,r,y+8,'#83546a',1);
 const title=y+42+(5-visible)*5;
 const name=item.name.toUpperCase(),size=name.length<=22?3:2;
 pix(name,mid,title-size*3.5,size,ormolu(title-size*3.5,7*size));
 write(item.origin,mid,title+36,21,cold,'center',w-16);
 const first=title+58,full=visible<=2;
 kitLines(item.effect,l+8,r-8,first,full?first+98:610,cream);
 if(full){
   const mark=first+117;
   line(l,mark,r,mark,'#72516a',1);
   g.fillStyle='#100e2b';g.fillRect(mid-95,mark-12,190,24);
   pix('A closer look',mid,mark-7,2,gold);
   kitLines(item.story,l+8,r-8,mark+15,601,'#d0ceee')
 }
}
function drawWardrobe(){
 g.save();
 const side=uiOrigin(),split=375-Math.round(side*.15),l=split+24,r=907+side,mid=(l+r)/2,w=r-l;
 kitShell(split,23-side,937+side);
 kitPortrait(23-side,split);
 const {page,slot}=fitting,rows=wardrobeItems(page),i=slot[page],item=rows[i];
 for(let n=0;n<2;n++)btn(n?'Pockets':'Gear',mid+(n?.25:-.25)*w,45,w/2-12,48,page===n,()=>wardrobeSelect(n),3);
 if(fitting.turn)kitInspect(l,r,mid,rows,i);
 else kitRows(l,r,mid,rows,i);
 const study=wasTouch?'':' X',cue=wasTouch?'':controller?' A':' E';
 const eat=item.id==='ends'&&hero.hp<hero.max,wearable=!page&&Object.hasOwn(wardrobeWear,item.id);
 const inspect=fitting.turn?'List':'Inspect';
 if(wearable||eat){
   btn(inspect+study,l+w*.25,623,w*.5-10,53,false,wardrobeInspect,2);
   const loaded=item.id==='saltSleeve'&&saltSleeve.load();
   const action=loaded?'Locked':(eat?'Eat':worn(item.id)?'Stow':'Equip')+cue;
   btn(action,l+w*.75,623,w*.5-10,53,!loaded,wardrobeAction,2)
 }else btn(inspect+cue,mid,623,Math.min(w-16,352),53,true,wardrobeAction,2);
 g.restore()
}
