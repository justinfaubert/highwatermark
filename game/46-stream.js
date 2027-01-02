// HTTP edition only. Room transitions finish their current simulation step,
// then stop the frame loop until the new room can be painted in full.
const stream=STREAM&&(()=>{
 const light=['moth','warden'];
 const roomArt={
   wireShaft:['shaftKit'],breakwater:['breakHigh','breakKit','surgeSheet'],
   harbourCrossing:['nightFerry','choirDrowned3','choirDrowned2','drownedPanes','windowSilhouettes','breakKit'],
   lightship:['mudBoats'],chainHouse:['scallopBowl'],farSide:['plumbLine','scallopBowl','underLashes'],
   coveredStairs4:['scallopBowl'],cisternFlood:['cisternKit'],
   assay:['bench','roque','arsenal'],
   lowChoir:['lightshipKit','cable','hoursWorks','choirDrowned','choirFoundry','choirQuays','choirKarst','choirHands','choirEast','choirLintel','choirDusk','choirNave','choirAbyss','choirReef','choirVault','choirLands','choirRelics','choirBeastsShoal','choirBeastsVeil','choirBeastsMaster','shoal','choirDrowned2','choirDrowned3','choirKilns','choirVault2','choirVault3','choirFoundry2','choirNave2','roofKit','backKit','landmarkKit','lightshipKit','breakKit','laundryKit','footprints','floodPlates','scallopBowl'],
   arsenal:['foundry','sounders','yardarm','cable','lockFaces','haulyard','facesB','warden'],
   lidoGallery:['nightFaces','bathCuts'],backPassage:['nightFaces','ratchetBed'],
   sixth:['lockFaces'],lido:['lidoDuet','lidoMen','lidoFaces','lidoTables'],
   heights:['scallopBowl','lockFaces','haulyard','porters','keepsakes','azul','neighbors','paz','nina','amparo','amparoLife'],
   relay:['amparo','amparoLife','keepsakes','azul','neighbors','paz'],
   lucero:['cisternKit','breakKit','scallopBowl','neighbors','paz','belen'],azul:['cisternKit','scallopBowl','bench','neighbors','paz','amparo','amparoLife'],patio:['belen'],supper:['bench','rind','afterwork','supperStep','stir','patio'],
   loftway:['cable','paz','hoursWorks'],fulling:['loom','nelo','neloStep'],hours:['scallopBowl','hoursWorks','loom','belen'],wood:['saltBraid','grove','thicket','oriel','zenith','harps','gale'],
   roofs:['crossSea','crossKit','tesaVault','terraceHouses','eavesDoves','tesaPull','tesaAfter','lampMoth','seventhBook','roofKit','backKit','hoursWorks','arcades','tileSea','tileRoofs','tileWork','tesa','twoSisters','pearHands','pearLiftCelia','pearLiftTesa','pearCelia','pearRest','pearPause','pearAnswer','reachPear'],
   waterside:['hoursWorks','tesa','luceroWater','luceroDawn','bertaEmpty','scallopBowl','laundryKit','roofKit','floodPlates','backKit','breakKit','windowSilhouettes','nightFerry'],
   berta:['tesa','tesaPear','roomPenny','roomHem','celiaSill','luceroWater','luceroDawn','bellKitchen','lampMoth','bertaDawn','bertaRoom','bayNight','nightFerry','seaJar','bowlLiria','bowlVesper','peanut','scallopBowl'],
   firstSwim:['supperTiles','supperStride','supperActs','basinCat','basinMan','bowlVesper','bowlLiria','supperFish','supperPaw','celiaSill','windowSilhouettes','swimBell','underLashes','vesperEye','vesperLid','drownedPanes','attendantSheet','hunterSheet','shrimpSheet','laundryKit','choirQuays','choirLands','choirRelics','choirLintel'],
   shore:['openSea','vesper','liria'],liria:['scallopBowl','seventhBook','inkHand','lirians','saltWatch','peanut','pounce','catKick'],soundings:['warden','saltWatch','saltCaptain','saltMarch'],lowerBell:['bellKitchen','breakKit','scallopBowl','lirians','mara','peanut','pounce'],loft:['traders'],
   saltPans:['saltWatch','saltMarch'],weighHouse:['saltWatch','saltMarch','saltCaptain'],
   viaduct:light,belfry:light,aviary:light,organ:light,crown:light,throne:['regent'],
   watch:['belfry',...light,'regent'],undertow:['shoal'],ossuary:['shoal'],
   shaft:['mail','shoal',...light],court:['mail','addressee'],
   deep:['shoal'],well:['shoal'],sluice:['shoal'],boss:['cantor']
 };
 const panel=document.getElementById('loading');
 const cut=()=>oldExposures?0:1;
 // These multi-angle sheets yield small parts. Keep only the actual
 // cutouts after the first decode, never three full atlases per room.
 const cutSheets={nereidHeads:'Heads',nereidLimbs:'Limbs',nereidReverse:'Reverse',nereidSoles:'Soles',nereidGreaves:'Greaves'};
 const cutReady=new Set();
 let busy=false,failed=false,room,actor,story,legacy,previous=[];
 function pictures(){
   if(place==='title')return ['title'];
   const names=['title','hud','props','tideSheet',which+'Sheet',which+'Motion',which+'Vault',which+'Step',which+'Stride',which+'Spring',...(roomArt[place]||[])];
   names.push('kitPortraits');
   if(['lucero','azul','lido','lidoGallery'].includes(place))names.push('porterWalk');
   if(['lucero','azul','lido'].includes(place))names.push('nightFaces');
   if(['lucero','lido'].includes(place))names.push('porterDrum');
   if(place==='lucero')names.push('porterBay');
   names.push(which==='celia'?'kitCeliaAir':'kitSilvioAir');
   if(which==='celia')names.push('kitSwim');
   if(place==='berta'&&which==='celia')names.push('offcutPin','offcutWind');
   if(inStory()&&['liria','lowerBell','roofs','berta','waterside'].includes(place))names.push('offcutCompany');
   if(inStory()&&['liria','lowerBell','loft','shore'].includes(place))names.push('offcutQuay');
   if(place==='roofs')names.push('offcutPattern');
   if(place==='lowerBell')names.push('offcutSeam');
   if(place==='liria')names.push('offcutGift');
   if(place==='assay')names.push(...(which==='celia'?['assayCelia','assayBite','assaySkirt','assayWeight','assayRuns']:['assaySilvio','assayGrip']));
   if(['azul','heights','relay'].includes(place))names.push('pazDance');
   if(place==='heights')names.push('facesB');
   if(place==='berta'&&cleanEnd.visiting())names.push('birdyLinen','birdyPress','birdyOffer');
   else if(inWard()||['hours','loftway','lowerBell'].includes(place))names.push('faces','facesB');
   if(inSwim()){
     names.push(...swimPlates.map(o=>o.key),'glassShrimpSheet');
     if(which==='celia')names.push('basinAnswer0','basinAnswer1','basinAnswer2')
   }
   // A room name is rarely an image name in the painted districts.
   // Read the actual cast, fittings and plates, including the off-camera
   // end of a panorama and both watches of a changing guard.
   if(inPainted()){
     const o=paintedHere();
     for(const v of [...o.plates,...o.backdrops,...o.props,...o.views]){
       const key=v.key||v.art;
       if(typeof key==='string'&&PICTURES[key])names.push(key)
     }
   }else if(!['roofs','shore','watch','lowChoir'].includes(place))names.push(place);
   if(highMarks.some(([id])=>id===place))names.push('floodPlates');
   const sheets={mark:'floodPlates',vane:'weathercockSheet',shoal:'shrimpSheet',moths:'lampMoth',
     window:'windowSilhouettes',glass:'glassShrimpSheet',guard:'saltGuardSheet'};
   for(const {kind} of folkBook[place]||[])names.push(sheets[kind]||kind+'Sheet');
   const life=roomLife[place];
   if(life?.launch)names.push('ferrySheet');
   if(life?.seals)names.push('sealSheet');
   if(life?.gulls)names.push('gullSheet');
   if(inStory()&&(place==='liria'||place==='belfry'))names.push('tesa','tileWork');
   if(!peaceful())names.push(which+'Combat',which+'Tempo',which+'Reel');
   if(onChoir()||onDock()||rooms[place].s<H||place==='shaft')names.push(which+'Dive');
   if(sector()){
     names.push('props',which==='celia'?'sneakCelia':'sneakSilvio');
     // The campaign atlas can display the mail crest on any later visit.
     if(!onChoir()&&(!peaceful()||flags.familiar||postOpen())||worn('familiar'))names.push('mail')
   }
   // These side districts have no victory screen. The selector loads its own title.
   if(onChoir()||onDock()||place==='heights')names.shift();
   // Diving art replaces the legacy fallback everywhere in the basin.
   if(onChoir()||onDock())names.splice(names.indexOf('tideSheet'),1);
   // In the new rig a single set of components covers every action.
   // The legacy comparison reloads the original pose banks on demand.
   if(!oldExposures){
     for(const suffix of ['Sheet','Vault','Motion','Step','Reel','Combat','Dive','Stride','Tempo','Spring']){
       const i=names.indexOf(which+suffix);if(i>=0)names.splice(i,1)
     }
     const old=which==='celia'?'sneakCelia':'sneakSilvio';
     const filtered=names.filter(key=>key!==old&&key!=='tideSheet');
     filtered.push('nereidArms');
     if(!cutReady.has('nereidLimbs'))filtered.push('nereidLimbs');
     if(which==='celia')filtered.push('nereidDance','nereidTrim','nereidPlate','nereidTurn','nereidHoliday','nereidHem');
     if(which==='celia'&&!westPier.ready())filtered.push(...vivoSheets);
     if(which==='celia'&&!cutReady.has('nereidHeads'))filtered.push('nereidHeads');
     if(which==='silvio')filtered.push('silvioCoast','silvioCoastTrim','silvioDress');
     if(!cutReady.has('nereidReverse'))filtered.push('nereidReverse');
     for(const key of ['nereidSoles','nereidGreaves']){
       if(!cutReady.has(key))filtered.push(key)
     }
     return [...new Set(filtered)].filter(name=>!maskedSea.has(name))
   }
   return [...new Set(names)]
 }
 function load(name){
   return new Promise((resolve,reject)=>{
     if(!PICTURES[name]){reject(name);return}
     const img=new Image();
     const timeout=setTimeout(()=>{
       img.onload=img.onerror=null;img.removeAttribute('src');reject(name)
     },60000);
     img.onload=()=>{clearTimeout(timeout);art[name]=img;resolve()};
     img.onerror=()=>{clearTimeout(timeout);reject(name)};
     img.src=PICTURES[name]
   })
 }
 function status(text,state){
   panel.textContent=text;panel.hidden=state==='ready';
   document.body.dataset.stream=state
 }
 function retain(names){
   // Keep the previous room for a quick reversal. Let the browser reclaim
   // distant plates instead of retaining every decoded image in the world.
   const keep=new Set(names);
   if(!onChoir())maskedSea.clear();
   // The forest now needs both the combat reel and the scenery. Retain
   // only as much of the preceding scene as fits in our image budget.
   for(const key of previous)if(keep.size<24)keep.add(key);
   for(const key of Object.keys(art))if(!keep.has(key))delete art[key];
   previous=names;legacy=cut();room=place;actor=which;story=inStory();
 }
 function finish(names){
   retain(names);status('','ready');busy=false;
   if(mode==='loading'){setMode('title');SFX.scene('title')}
   lastTime=carry=0;requestAnimationFrame(loop)
 }
 async function prepare(names){
   busy=true;failed=false;choiceRects=[];flush();
   const missing=names.filter(name=>!art[name]);
   const label=rooms[place]?.name||'Miramar';
   // A first swim can exceed 100 MB. Give each picture its own timeout
   // when dispatched, and leave room on the connection for the mixer.
   let n=0,next=0,error;
   const progress=()=>status(label+'   ·   '+Math.round(100*n/missing.length)+'%','loading');
   progress();
   async function worker(){
     while(next<missing.length){
       const name=missing[next++];
       try{await load(name)}
       catch{error??=name;continue}
       n++;progress()
     }
   }
   // Finish the outstanding work before offering a retry. Successful
   // requests remain in art, so only failures consume bandwidth again.
   await Promise.all(Array.from({length:Math.min(5,missing.length)},worker));
   if(error){
     failed=true;
     status('Could not load '+error+'. Press Enter or tap to retry.','error');
     return
   }
   for(const key of names)if(cutSheets[key]){
     for(const [id,row] of Object.entries(pearlArt))if(row[0]===cutSheets[key]){
       pearlLayer(id,false);pearlLayer(id,true)
     }
     cutReady.add(key);delete art[key]
   }
   // Once the fringe has been removed the unmasked image would only
   // duplicate the decoded texture. Evict every cut on leaving the sea.
   if(onChoir())for(const key of seaMasks)if(art[key]){
     maskedSea.set(key,seaAtlas(art[key]));delete art[key]
   }
   // The painted actor retains the sources referenced by each cutout.
   // Move them out of the room cache after the first successful decode.
   if(names.includes('vivo_walk')){
     westPier.load();
     for(const key of vivoSheets)delete art[key]
   }
   finish(names.filter(name=>!maskedSea.has(name)&&!cutReady.has(name)&&!name.startsWith('vivo_')))
 }
 function wait(){
   if(busy)return true;
   if(legacy===cut()&&room===place&&actor===which&&story===inStory())return false;
   const names=pictures();
   if(names.every(name=>art[name])){
     retain(names);
     return false
   }
   prepare(names);return true
 }
 function intercept(e){
   if(!busy)return;
   e.stopImmediatePropagation();e.preventDefault();
   if(failed&&(e.type==='pointerdown'||e.code==='Enter'&&!e.repeat))prepare(pictures())
 }
 function begin(){
   Object.assign(panel.style,{position:'fixed',inset:'0',alignContent:'center',
     zIndex:10,background:'#020519df',textAlign:'center',padding:'24px',textTransform:'uppercase'});
   panel.setAttribute('role','status');
   if(!/^https?:$/.test(location.protocol)){
     status('Use a web server for this edition or open High-Water-Mark.html offline.','error');return
   }
   for(const type of ['keydown','keyup','pointerdown','pointermove','pointerup','pointercancel']){
     window.addEventListener(type,intercept,{capture:true,passive:false})
   }
   // A bad sound file need not strand the player in a room. Leave an
   // explicit retry control while the mixer continues with available banks.
   const retry=document.createElement('button'),errors=new Map();
   retry.textContent='Sound unavailable · Retry';
   retry.style.cssText='position:fixed;top:4px;right:4px;z-index:9;padding:9px';
   retry.onclick=()=>{
     retry.remove();
     for(const request of errors.values())request();
     errors.clear()
   };
   SFX.onStreamFailure((key,request)=>{
     errors.set(key,request);document.body.append(retry)
   });
   prepare(['title'])
 }
 return {begin,wait}
})();
