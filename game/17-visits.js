// Browsing never selects a route. Only the four archive covers need
// their own New Game / Continue pair, backed by the old register keys.
const visitMenu=(()=>{
 const places=[
  ['The Low Choir','choirDusk','Dive from the west pier.','Follow the bell below.',visitChoir],
  ['The Arsenal','arsenal','Jump the pumping towers.','Dive beneath the quay.',visitYard],
  ['The Proof House','assay','Under the green lamp,','Roque pays a steady hand.',visitProof],
  ['Supper at Paz’s','supper','Pull up a chair.','The fire needs orange peel.',visitKitchen],
  ['High Windows','heights','Climb Calle del Aire.','Look in on the neighbours.',visitHigh],
  ['Berta’s Rooms','bertaRoom','Peanut has one arm in the','washbowl. Ask him why.',visitBertas],
  ['The Chain House','twoShores','Climb down the chain.','Keep holding Down.',visitChain],
  ['Nelo’s Mill','fulling','Rehearse a duel with Nelo.','No saves in rehearsal.',visitNelo],
  ['The other kitchen','supperTiles','Celia’s opening, from the','old man’s table.',visitOldMan]
 ];
 const archive=[
  [routeNames[0],'viaduct','Follow the viaduct to','the organ and its keeper.',0],
  [routeNames[1],'hotel','A hotel in the lake.','Someone left a letter.',1],
  [routeNames[2],'belfry','Survive the next wave.','Endless combat. No saves.',2],
  [routeNames[3],'shaft','Carry the dead letters','under the city.',3],
  ['Fort Serein','saltPans','Cross the pans quietly.','Take the fort intact.',startFort],
  ['Santa Liria','liria','The early town and ferry.','Sail to the Lower Bell.',startTown],
  ['The Walk Home','lucero','Paz leaves in ten seconds.','Follow her to the red gate.',visitBlue],
  ['The Night Line','loftway','Resume at the mill.','Take the late watch.',visitLine]
 ];
 const shortcuts=[['choirVisit',visitChoir],['proofVisit',visitProof],['supperVisit',visitKitchen],
   ['yardVisit',visitYard],['highVisit',visitHigh],['blueHour',visitBlue],['visit',visitLine],
   ['nelo',visitNelo],['town',startTown]];
 const pages=[places,archive],rows=()=>pages[page];
 let open=false,page=0,row=0;
 function reset(){open=false;preview=name=null;route=4}
 function show(tab=0,i=0){
   open=true;page=tab;row=i;route=4;
   choiceRects=[];infoUpdate();beep('move')
 }
 function back(){
   if(route!==4){show(1,route);return}
   reset();choiceRects=[];infoUpdate();beep('move')
 }
 function choose(i){
   const dest=rows()[i][4];
   open=false;choiceRects=[];preview=name=null;
   if(typeof dest==='number'){route=dest;infoUpdate();beep('move')}
   else dest()
 }
 function handle(){
   if(open){
     if(any('dash','pause'))back();
     else if(any('left','right'))show(1-page);
     else if(any('down','up')){row=(row+(hit('up')?-1:1)+rows().length)%rows().length;beep('move')}
     else if(any('jump','use'))choose(row);
     return
   }
   if(route!==4&&any('pause','dash')){back();return}
   if(route===4&&(hit('pause')||controller&&hit('dash'))){askExit();return}
   if(any('attack','toll')){if(route===4)show();else back();return}
   if(route===4){
     // Keep the keyboard rehearsal shortcuts for development. No trigger,
     // stick axis or face button may bypass the destination list.
     if(!controller&&hit('brace')){startFort();return}
     for(const [key,fn] of shortcuts)if(hit(key)){fn();return}
   }
   if(hit('register')){continueRun();return}
   if(any('right','left'))titleHero(1-selected);
   if(any('jump','use')){if(route===4)beginTale(selected);else start(selected)}
 }
 // Keep just one streaming preview outside the room cache. Opening the
 // title alone still loads only its cover, even on the HTTP edition.
 let preview,name;
 function vignette(key,x,y,w,h){
   const loaded=key in art?art[key]:null;
   if(!loaded&&name!==key){
     name=key;preview=new Image();preview.src=PICTURES[key]
   }
   const pic=loaded||preview;
   cartouche(x-7,y-7,w+14,h+14,false);
   if(!pic?.naturalWidth){pix('Visits',x+w/2,y+h/2-7,2,gold);return}
   const scale=Math.max(w/pic.naturalWidth,h/pic.naturalHeight);
   const sw=w/scale,sh=h/scale;
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(pic,(pic.naturalWidth-sw)*.5,(pic.naturalHeight-sh)*(key==='heights'?.24:.44),sw,sh,x,y,w,h);
   g.restore()
 }
 function hover(x,y){
   if(!open||x<72||x>462)return;
   const i=Math.floor((y-171)/(page?50:45));
   if(i>=0&&i<rows().length)row=i
 }
 function paint(){
   titleWings();g.fillStyle=enamel(0,677,['#08102b','#1c1c48','#0c0c2c','#03061b']);g.fillRect(0,0,W,677);
   cartouche(32,34,896,616,true);
   const entry=rows()[row];
   for(const s of [-1,1])featherWing(480+s*132,81,s,.85);
   pix('Visits',480,62,5,ormolu(62,35));
   pix(selected?'Silvio':'Celia',80,73,2,cream,'left');
   pix((row+1)+' / '+rows().length,880,73,2,cold,'right');
   btn('Places',262,112,384,44,!page,()=>show(0),3);
   btn('Archive',694,112,384,44,!!page,()=>show(1),3);
   for(const [i,item] of rows().entries()){
     const y=171+i*(page?50:45),active=i===row;
     if(active){cartouche(72,y,390,44,true);gem(95,y+22,5+Math.sin(clock*3),cold)}
     else line(88,y+45,451,y+45,'#44385e',1);
     pix(item[0],110,y+12,3,active?cream:dim,'left');
     choiceRects.push([72,y,390,page?47:45,()=>choose(i)])
   }
   vignette(entry[1],499,181,375,201);
   pix(entry[0],687,408,3,gold);
   pix(entry[2],687,450,2,cream);
   pix(entry[3],687,474,2,cream);
   const action=typeof entry[4]==='number'?'Open':'Visit';
   btn(action+(wasTouch?'':controller?'   A':'   Enter'),687,512,375,49,true,()=>choose(row));
   btn(wasTouch?'Back':controller?'Back   B':'Back   Esc',160,586,175,43,false,back,2);
   btn('Import',804,586,156,43,false,importRun,2);
   pix(page?'Earlier journeys and trials':'Only Save replaces a journey',486,601,2,cold);
   scrollTitle(page?'THE ARCHIVE   ·   EARLIER VOYAGES OF CELIA AND SILVIO      ':'SANTA LIRIA   ·   THE LAST FERRY LEAVES AT THE BELL      ')
 }
 function help(){
   if(open)return wasTouch?'Tap a place to visit or switch pages above.':controller?'Up / Down   Choose   ·   Left / Right   Page   ·   A   Visit   ·   B   Back':'↑ ↓   Choose    ·    ← →   Page    ·    Enter   Visit    ·    Esc   Back';
   const action=route===4?'Visits':'Back';
   return wasTouch?'Choose a hero, then tap New Game or Continue':controller?'◀ ▶   Hero   ·   A   New game   ·   View   Continue   ·   X   '+action+'   ·   B   Exit':'◀ ▶   Hero    ·    Enter   New game    ·    R   Continue    ·    V   '+action+'    ·    I   Import    ·    B   '+(wideView?'Classic':'Wide')+'    ·    Esc   Exit'
 }
 return {reset,show,handle,hover,paint,help,back,get open(){return open},get page(){return page},get row(){return row}}
})();
