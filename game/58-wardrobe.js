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
   (wasTouch?'Tap Slash':controller?'RT cuts. Hold LT to block':'Left click cuts. Hold right to block')+'. Cut high, level or low.',
   'Nelo has bound the edge in strips of old linen. Someone has darned the tip three times.');
  else add('blade',quayDagger()?'Quay dagger':'Silver saber','Home   /   '+(flags.bladeKills||0)+' foes felled',wasTouch?'Cut high, level or low. Turn shots marked with a white pearl.':
   (controller?'X cuts. Hold LT':'Right click or X cuts. Hold G')+' to guard in front. Lower the blade to recover.',
   celia?'Celia wound red thread over a crack in the grip. Under it, in a child’s hand, someone has written MINE.':'The scabbard has two sets of holes for the belt. Silvio wore it at the higher setting until he was seventeen.');
  add('gun','Tide pistol','Home   /   '+(flags.shotKills||0)+' foes felled',practice?'Leave the pistol in its holster until you’re back outside.':wasTouch?'Hold fire to charge a piercing shot.':
   (controller?'RT fires. Push the right stick to draw and aim, even out of a guard.':'Left click fires at the cursor.')+' Hold fire to charge a piercing shot.',
   celia?'The grip bears a string of little crosses. One for each time Celia had to fish it out of the harbour.':'A brass screw on the grip still has a flake of his father’s green paint in its slot.');
  for(const row of rows)row.status=practice?(row.id==='blade'?'Drawn':'Belt'):'Carried';
  for(const [id,data] of Object.entries(wardrobeWear)){
   if(flags[id])add(id,...data,worn(id)?'Fitted':'In bag')
  }
  if(flags.spurs)add('spurs','Tide spurs','Travel kit   /   Feet','Jump a second time in the air.','A row of tiny holes along the heel whistles in a crosswind.');
  if(flags.boots)add('boots','Courier boots','Dead Letter Lift   /   Postbag','Jump from the gold walls in the Lift.','The left heel still carries half a postmark.');
  if(flags.bell)add('bell','Bell suit','Travel kit   /   Shell','At full charge, toll the Bell to strike the whole room.','Under the brass there is a thin layer of silk, patched around the collar.');
  if(flags.mantle)add('mantle','White mantle','Fort Serein   /   Reserve','Kick off the outer walls of the Arcade.','A deep hem keeps the cloth from flying up into your eyes.');
  if(flags.harp)add('harp','Pearl heart','Miramar   /   Hidden spring','Adds 2 damage to the last cut in a chain of three.','Even through the lining of the coat you can hear it keeping time.');
  // Keep the weapons and all earned fittings in their familiar positions.
  if(celia)add('quayClothes',quayClothes.name,'Home   /   Santa Liria',
   quayWear.enabled()?'Stow the sash to put on the pearl suit. Your gear stays fitted.':
    'Wear the lilac knit, plum trousers and gladiator sandals together. Your gear stays fitted.',
   quayClothes.story,quayWear.enabled()?'Worn':'In bag');
  return rows
 }
 const t=arc.liria||{};
 const keep=(id,...data)=>add(id,...data,'Kept');
 const pack=arc.journey?.berta?.window;
 if(pack?.ends&&!pack.eaten)keep('ends','Bread heels','Calle Lucero   /   The oven',
   hero.hp<hero.max?'Eat both pieces to recover one heart.':'Keep them wrapped until you need a heart.',
   'The ends of two different loaves. One is dark with olives. The other leaves anise seeds in your pocket.');
 const catchBook=arc.journey?.choir;
 if(catchBook){
   keep('tideglass','Catch bag','The Low Choir   /   Wet drawer',catchBook.bag[0]+' fennel · '+catchBook.bag[1]+' mussels · '+catchBook.bag[2]+' night salt. Sell at the Proof House or cook under a bell.','The knot at the throat comes undone with a tug of the teeth.');
   if(catchBook.pot===1)keep('vessel','Dinner pail','Nuno   /   First kitchen','The pipe boat rises to meet the kitchen four times a watch.','He has drawn a small blue circle under the lid.');
   if(catchBook.pot===3)keep('cup','Blue chalk','Nuno   /   First kitchen','One free meal each watch at any kitchen in the Choir.','A dry blue mark on a white bowl.');
   if(catchBook.scales)keep('tideglass','Silver scales','East Lantern   /   Glass fry',catchBook.scales===7?'A kick on the beat recovers air on deep dives.':'Sound the shoals. Kick through three bright rings in the eastern reaches.','The flecks linger between the stitches long after the cloth dries.');
   if(catchBook.letter===1)keep('vessel','Letter in oil','The Jaw   /   A bed under brass','Take to the wet drawer at the Proof House.','An address on each side of the paper.')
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
 if(t.lace&&!t.lacePaid)keep('cord','Red lace','Lower Bell   /   Peanut','Take this to Nera in the Sail Loft. It’s worth six gold.','Twice knotted. Once chewed.');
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
// or patrol is in precisely the same place when the mirror closes.
let fitting;
function wardrobeButton(){
 btn(wasTouch?'Gear':controller?'Gear RB':'Gear I',120,647,132,33,false,openWardrobe,2)
}
function openWardrobe(){
 const map=mode==='pause';
 if(!map)pauseGame();
 fitting={map,page:0,slot:[0,0,which==='silvio'?flags.coast||0:0],study:0,angle:0,face:1,turn:false,opened:clock,gleam:-1};
 setMode('wardrobe');beep('move')
}
function closeWardrobe(){
 if(fitting.map)setMode('pause');else resume()
}
function wardrobeSelect(page,i){
 if(fitting.page!==page)fitting.study=0;
 fitting.page=page;infoUpdate();
 if(i!=null)fitting.slot[page]=i;
 fitting.turn=false;beep('move')
}
function wardrobeStep(d){
 const {page,slot}=fitting,n=page===2?(which==='silvio'?coastCuts.length:pearlSlots.length):wardrobeItems(page).length;
 wardrobeSelect(page,(slot[page]+d+n)%n)
}
function wardrobeInspect(){
 if(fitting.page===2){turnGlass();return}
 fitting.turn=!fitting.turn;beep('next')
}
function wardrobeAction(){
 if(fitting.page===2){cyclePearl();return}
 const {page,slot}=fitting,id=wardrobeItems(page)[slot[page]].id;
 if(!page&&id==='quayClothes'){
   if(quayWear.enabled()){flags.oldSilk=true;fitting.gleam=clock;beep('next')}
   else fitQuay();
   return
 }
 if(id==='ends'&&hero.hp<hero.max){
   arc.journey.berta.window.eaten=true;hero.hp++;fitting.turn=false;
   slot[page]=0;beep('heal');return
 }
 if(!page&&Object.hasOwn(wardrobeWear,id)){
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
   const n=oldExposures?2:3;
   wardrobeSelect((fitting.page+n+(hit('left')?-1:1))%n)
 }
 else if(any('up','down'))wardrobeStep(hit('up')?-1:1);
 else if(hit('shoot')&&fitting.page===2)moveGlass();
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
// Wrapped practice saber on the mirror's single raised-guard frame.
// Offsets are the bases and ends of the two curved blades, in pose space.
function linenGuard(p){
 const sil=which==='silvio';
 g.save();g.translate(p.x,p.y);g.scale(p.face,1);g.rotate(.012*Math.sin(p.time*3.7));
 const [x,y,cx,cy,tx,ty]=sil?[24,-165,48,-224,79,-246]:[41,-175,58,-218,89,-258];
 g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,tx,ty);
 g.lineCap='round';
 for(const [width,tint] of [[10,'#302439'],[7,'#c59465'],[4,'#fff0c7']]){
   g.strokeStyle=tint;g.lineWidth=width;g.stroke()
 }
 for(let j=1;j<10;j++){
   const t=j/10,r=1-t;
   const u=r*r*x+2*r*t*cx+t*t*tx,v=r*r*y+2*r*t*cy+t*t*ty;
   line(u-3,v,u+3,v-1,j===9?'#58459a':'#976143',2)
 }
 g.restore()
}
function wardrobePortrait(){
 const face=fitting.face;
 g.save();
 g.imageSmoothingEnabled=true;
 prop('door',210,534,289);
 g.save();
 // The panorama inside the glass is a crop of the painted title art.
 g.beginPath();g.moveTo(128,529);g.lineTo(128,304);
 g.bezierCurveTo(150,261,167,218,167,180);g.quadraticCurveTo(210,155,253,180);
 g.bezierCurveTo(253,218,270,261,292,304);g.lineTo(292,529);g.closePath();g.clip();
 g.drawImage(art.hud,800+12*Math.sin(clock*.38),0,460,708,94,161,239,369);
 g.fillStyle='#2a0e4466';g.fillRect(100,170,221,360);
 for(let i=0;i<19;i++){
  const x=138+(i*89)%160,y=533-(i*57+clock*14)%350;
  g.globalAlpha=.45+.35*Math.sin(i+3*clock);star(x,y,i%3?2:4,cream)
 }
 g.restore();
 prop('ledge',210,532,303);
 g.imageSmoothingEnabled=false;
 const h=259,y=533,x=210;
 const p={hero:which,x,y,h,face,state:'idle',time:clock,wet:false,spurs:!!(flags.spurs||flags.boots),bell:!!flags.bell};
 // Show a drawn weapon while inspecting it. In peaceful rooms the
 // streamed build can keep the combat atlas unloaded.
 const grip=weaponMode();
 const preview=!fitting.page&&fitting.slot[0]<2&&grip!=='pair'&&art[which+'Combat']?.width;
 if(preview&&grip==='blade')Object.assign(p,{state:'guard',progress:1,blockAge:1,vx:0});
 if(preview&&grip==='gun')Object.assign(p,{state:'aim',sidearm:true,aim:[face*.84,-.543],ground:true,walk:0,vx:0});
 drawHero(g,art,p);
 if(worn('kitePin'))pilotPin(x-4*face,y-179,.95);
 if(p.state==='guard'&&inFulling())linenGuard(p);
 if(p.state==='guard')drawShuttle(p,x+(which==='silvio'?1:13)*face,y-(which==='silvio'?144:154));
 else drawShuttle(p);
 if(worn('knot')){
   const u=x-13*face,v=y-126;
   line(u,v,u-12*face,v+14,cold,3);line(u,v,u-3*face,v+16,'#48a9ff',3);
   gem(u,v,6,cold)
 }
 if(worn('cork'))for(const d of [-1,1]){
  const u=x+(d*26-3)*face,v=y-(d<0?18:13);
  line(u-9*face,v-8,u+9*face,v,'#095348',7);
  line(u-9*face,v-8,u+9*face,v,'#67edcf',3);star(u+5*face,v,4,gold)
 }
 if(worn('pelican'))drawPelican(p);
 if(worn('familiar')&&art.mail){
   const u=x+(preview?-76:76)*face,v=y-212+8*Math.sin(4*clock);
   shine(u,v,47,'#72deff82');postSprite([0,1,2,1][Math.floor(clock*8)%4],u,v,84)
 }
 const gleam=clock-fitting.gleam;
 if(gleam<.48){
   g.globalAlpha=1-gleam/.48;
   for(let i=0;i<9;i++)star(x+Math.sin(i*5.2)*(48+64*gleam),y-(i+1)*25-gleam*193,6,i%2?cold:gold)
 }
 g.restore();
 choiceRects.push([65,62,292,514,()=>{fitting.face*=-1;beep('move')}]);
}
// Small inlaid portraits at 2x. Matching the upper light on the crest
// also gives blade materials a common silhouette without losing the inlay.
const wardrobeTiles={
 quayClothes:[
  '.............hh','..hh.......hyygh','.hrrohhhhhywgoyh','.horrroorryggygh',
  '.horrrrroohyygh','.hooorrrrooroh','.hrrroooooorrh','.horrroooohroh',
  '..hooooh..hrrh','....hh....horh','.........horrh','.........hrroh',
  '........hrrorh','........hoohh','.......hrhh','.......hh'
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
 const tile=wardrobeTiles[id==='reservoir'?'vessel':id==='saltEdge'||id==='saber'?'blade':id];
 if(!tile)return false;
 const ink={w:'#ffffee',c:'#bdedff',s:'#92a4d6',b:'#5f599a',y:'#ffd773',g:'#c88743',o:'#8d473a',h:'#542b42',r:'#ff5353',a:'#156d85',t:'#36c9c9'};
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
 if(id==='cuff'||id==='apron'){
   for(let k=0;k<4;k++){g.fillStyle=['#417cc1','#87ccfd','#2c52a7','#ecdcaf'][k];g.fillRect(x-11+k*5,y-11,5,22)}
   line(x-12,y+6,x+10,y+6,gold,2);return
 }
 if(badges[id]){saltIcon(badges[id],x,y);return}
 if(id==='familiar'&&art.mail){postSprite(1,x,y,45);return}
 if(id==='vessel'||id==='cup'){drawCup(x,y+8,id==='vessel'&&arc.liria.cup===2);return}
 if(!wardrobeTile(id==='cord'?'knot':id,x,y))gem(x,y,12,id==='tin'||id==='orange'?'#ff874e':gold)
}
function drawWardrobe(){
 dark(.87);
 box(29,21,902,678,'#090d26','#ad8152');
 line(376,46,376,672,'#5e5272');gem(376,51,6);gem(376,667,6);
 const pearl=!oldExposures;
 if(pearl)pearlGlass();else wardrobePortrait();
 const titleY=pearl?46:70;
 box(97,titleY,226,50,'#101027f8');
 pix(which,210,titleY+15,3,gold);
 box(74,581,272,39,'#0a0f2a','#9f815a');
 pix(hero.hp+'/'+hero.max+' HP',141,593,2,cream);
 gem(210,600,6,cold);pix(coins+' G',278,593,2,gold);
 btn(wasTouch?'Back':fitting.map?'Map':'Back',210,636,246,42,false,closeWardrobe,2);
 const {page,slot}=fitting;
 if(pearl){
   for(let n=0;n<3;n++)btn(['Gear','Pockets','Armour'][n],485+n*169,46,154,45,page===n,()=>wardrobeSelect(n),3);
   if(page===2){pearlFittings();return}
 }else{
   btn('Gear',526,46,243,45,!page,()=>wardrobeSelect(0),3);
   btn('Pockets',783,46,243,45,!!page,()=>wardrobeSelect(1),3)
 }
 const i=slot[page],rows=wardrobeItems(page),item=rows[i];
 const start=clamp(i-2,0,Math.max(0,rows.length-5)),visible=Math.min(rows.length,5);
 for(let j=0;j<visible;j++){
   const idx=j+start,row=rows[idx],y=108+51*j,active=idx===i;
   const colour=row.status==='In bag'||row.status==='Belt'?dim:
     row.status==='Fitted'||row.status==='Drawn'?cold:gold;
   if(active){
    const glow=g.createLinearGradient(403,0,903,0);
    glow.addColorStop(0,'#384284');glow.addColorStop(1,'#2e1e46');
    g.fillStyle=glow;g.fillRect(403,y,502,48);g.fillStyle=gold;g.fillRect(403,y,4,48)
   }
   line(404,y+48,904,y+48,active?'#cf964a':'#292b49');
   wardrobeIcon(row.id,438,y+24);
   write(row.name,474,y+25,25,active?cream:dim,'left',295);
   pix(row.status,883,y+17,2,colour,'right');
   choiceRects.push([403,y,503,49,()=>wardrobeSelect(page,idx)])
 }
 if(rows.length>5){
   const u=206/Math.max(1,rows.length-5);
   line(914,111,914,360,'#362844',4);line(914,111+start*u,914,154+start*u,gold,4)
 }
 const top=119+visible*51;
 if(rows.length>1){
  btn('<',434,top,58,37,false,()=>wardrobeStep(-1),2);
  btn('>',876,top,58,37,false,()=>wardrobeStep(1),2);
  pix((i+1)+' / '+rows.length,654,top+12,2,dim)
 }
 const costume=item.id==='quayClothes';
 const wearable=costume||Object.hasOwn(wardrobeWear,item.id);
 const y=top+(rows.length>1?65:82);
 pix(item.name,654,y,3,gold);
 write(item.origin,654,y+46,21,cold,'center',467);
 line(415,y+69,895,y+69,'#4b4467');gem(655,y+69,5);
 const displayStory=fitting.turn;
 prose(displayStory?item.story:item.effect,415,y+99,480,23);
 if(visible<=2){
   // Fresh characters have room for a second engraving. Turning the piece
   // brings its history to the front, and the useful details to the foot.
   line(414,477,895,477,'#363556');
   pix(displayStory?'In use':'A closer look',655,496,2,dim);
   prose(displayStory?item.effect:item.story,415,539,480,21)
 }
 const study=wasTouch?'':' X';
 const cue=wasTouch?'':controller?' A':' E';
 if(wearable||item.id==='ends'&&hero.hp<hero.max){
   btn((displayStory?'Effect':'Inspect')+study,522,630,225,47,false,wardrobeInspect,2);
   btn((item.id==='ends'?'Eat':(costume?quayWear.enabled():worn(item.id))?'Stow':'Equip')+cue,782,630,244,47,true,wardrobeAction,2)
 }else btn((displayStory?'Effect':'Inspect')+cue,655,630,336,47,true,wardrobeAction,2)
}
