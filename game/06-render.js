function renderFoe(e){
 if(isChoir(e)){paintChoir(e);return}
 if(e.type==='kite'){drawKite(e);return}
 if(e.type==='keeper'){paintNelo(e);return}
 if(e.drill&&e.captain){
   drawSalt({x:e.x,y:e.y+80,face:e.face,captain:true},e.phase==='wind'?'wind':e.phase==='rush'?'attack':'idle');
   paintSteel(e);return
 }
 if(e.type==='salt'){paintSalt(e);paintSteel(e);return}
 if(e.type==='addressee'){drawAddressee(e);return}
 if(e.dead&&e.age>.45)return;
 let phase=e.dead?'dead':e.stun>0?'hurt':e.phase;
 const p=e.dead?e.age/.45:e.stun>0?1-e.stun/.145:clamp(e.age/(e.span||1),0,1);
 if(e.phase==='wind'&&!e.volley&&e.type!=='warden'){
   let range=e.type==='boss'||e.type==='regent'?515:238,aim=e.aim??(e.face>0?0:Math.PI);
   drawWake(e.x,e.y,aim,range,p)
 }
 if(e.phase==='wind'&&e.volley&&e.type!=='warden'&&p>.16&&Number.isFinite(e.aim)){
   // The seed of the actual shot swells at its muzzle as the aim locks.
   const boss=e.type==='regent',moth=e.type==='moth';
   const depth=sector()?(boss?.29:moth?.39:.26):e.type==='ray'?.25:.39;
   const x=e.x+e.face*e.w*depth,y=e.y+(sector()?(boss?-.07:.04)*e.w:0);
   g.save();g.translate(x,y);g.scale(.44+p*.54,.44+p*.54);
   paintFlight({kind:boltKind(e),x:0,y:0,vx:Math.cos(e.aim),vy:Math.sin(e.aim)});
   g.restore()
 }
 if(e.ward>0){
   g.save();g.translate(e.x,e.y);g.strokeStyle='#d7ffff';g.lineWidth=4;g.beginPath();g.arc(0,0,156,0,rad);g.stroke();
   g.fillStyle='#47d5f82b';g.fill();
   for(let i=0;i<16;i++){const a=i*rad/16+T*.85;gem(Math.cos(a)*155,Math.sin(a)*155,7,i%2?gold:cold)}
   g.restore()
 }
 const pose={...e,phase,progress:p,time:e.clock+e.id};
 if(e.perch&&e.type==='warden'&&!e.dead&&e.phase!=='fall')drawFanWarden(e,pose);
 else{drawFoe(g,art,pose);paintSteel(e)}
 if(!e.dead&&e.type!=='boss'&&e.type!=='regent'&&e.hp<e.max){
   const y=e.y-(e.type==='warden'?105:60);g.fillStyle=ink;g.fillRect(e.x-26,y,52,8);g.fillStyle=red;g.fillRect(e.x-24,y+2,48*e.hp/e.max,4)
 }
}
function pressure(){
 if(!pulse)return;const {x,y,t}=pulse;
 if(t<.255){shine(x,y,25+t*402,'#ffdf89');star(x,y,8+t*80,cream);return}
 const r=(t-.255)*1310,fadeP=clamp(1-r/1000,0,1);
 g.save();g.translate(x,y);
 if(r<147){g.fillStyle='rgba(255,246,218,'+(.27*(1-r/147))+')';g.fillRect(-1312,-750,2624,1500)}
 g.globalAlpha=fadeP;
 for(let [m,s,col]of [[.52,2,gold],[.72,4,gold],[.97,17,'#51e5f4'],[1,10,'#eaffff']]){
  g.strokeStyle=col;g.lineWidth=s;g.beginPath();g.arc(0,0,r*m,0,rad);g.stroke()
 }
 for(let i=0;i<850;i++){
  let theta=i*2.4,d=r+14*Math.sin(i*5.37)+9*Math.cos(i*2.1+r*.07)+16*Math.sin(i*.252);
  let x=Math.cos(theta)*d,y=Math.sin(theta)*d;
  g.fillStyle=i%4?'#edffff':'#00b6df';g.fillRect(Math.round(x),Math.round(y),i%8+2,i%6+3)
 }
 line(-r*2,0,r*2,0,gold,7);line(-r*2,0,r*2,0,'#fff',3);shine(0,0,85,'#ffe291');star(0,0,31,'#fff');g.restore()
}
function drawFX(){
 for(let item of loot){
  let x=Math.floor(item.x),y=Math.floor(item.y);g.save();g.translate(x,y);g.scale(.66+Math.cos(T*12)*.31,1);
  g.fillStyle='#cb660a';g.beginPath();g.arc(0,0,10,0,rad);g.fill();g.fillStyle=gold;g.beginPath();g.arc(-2,-2,8,0,rad);g.fill();star(-3,-4,4,'#fff');g.restore()
 }
 for(let b of shots){
   if(b.mine){paintCarbine(b);continue}
   paintFlight(b)
 }
 for(let z of waves){
   g.globalAlpha=z.life/z.d;g.strokeStyle=z.color;g.lineWidth=3;g.beginPath();g.arc(z.x,z.y,z.r*(1-z.life/z.d),0,rad);g.stroke()
 }
 for(let z of dust){
  let x=Math.round(z.x),y=Math.round(z.y),r=Math.round(z.r);
  g.globalAlpha=clamp(z.life/z.total*2.45,0,1);g.fillStyle=z.color;
  if(z.type==='bubble'){
   g.strokeStyle='#7ad8fb';g.lineWidth=1.3;g.beginPath();g.arc(x,y,r,0,rad);g.stroke();g.fillStyle='#e1fcff';g.fillRect(x-2,y-r,3,2);
  }else if(z.type==='spark'&&r>=4)star(x,y,r,z.color);
  else{if(z.type==='foam')g.globalAlpha*=.56;g.fillRect(x,y,r,r)}
 }
 g.globalAlpha=1;
 for(let z of words){g.globalAlpha=clamp(z.life*3,0,1);pix(z.text,z.x,z.y,z.text.length>3?2:3,z.color)}
 g.globalAlpha=1
}
// Whoever is at the controls, or a copy of them, in whatever they are doing.
function paintSelf(p){
 if(paintOffcut(p))return;
 if(onRoofs()&&watchRope.paint(p))return;
 if(overThere()&&plumb.haul&&paintHauler(p,plumb.haul))return;
 if(!houseFigure.draw(p)&&!westPier.draw(p)&&!paintNereidSwimmer(p)&&!paintPeanutMoment(p)&&!paintLidoSteps(p)&&!paintRising(p)&&!paintAirAction(p)&&!drawLianaRider(p)&&!drawVault(p)&&!paintSoftStep(p)&&!pearlAction(p)&&!stealthPose(p)&&!aimedFigure(p)&&!paintSaber(p)&&!drawTraveller(p)&&!pearlStand(p)){
   drawHero(g,art,heroPose(p));if(worn('shuttle'))drawShuttle(p)
 }
}
function playFrame(){
 if(place==='assay'&&proofClose())return;
 if(place==='berta'&&dishView())return;
 const cam=inWood()?forestLeft():leftEdge();
 g.save();
 nearView.apply();plumbView();
 if(shake>0){g.translate(Math.round(rnd(-shake,shake)),Math.round(rnd(-shake,shake)))}
 if(onChoir())paintLowSea();else if(onDock())paintDock();else if(inWard()){paintWard();porter.paint(arc.journey.home)}else if(onLine())paintLine();else if(inFulling())paintFulling();else if(inMill())paintMill();else if(inWood())paintWood();else if(onRoofs())paintRoofs();else if(inFort())fortBackdrop();else if(inLiria())paintLiria();else if(place==='shaft')shaftBackdrop();else if(sector())panorama();else scenery();
 if(inWood()){g.scale(forestZoom(),forestZoom());g.translate(-cam,-forestTop())}
 else g.translate(-cam,-scrollYpx);
 // A doorway keeps a picture of the room with nobody in it.
 if(unseen)unseen.matrix=g.getTransform();
 // A crossing owns the image until the traveller's feet reach this street.
 const crossing=unseen||doorway.arriving();
 if(!inPainted()){paintTownMarks();if(folkBook[place]){g.save();g.translate(cam,scrollYpx);folkPaint();g.restore()}}
 let {a,active}=interaction();focus=active;
 if(flags.cup&&arc.liria.stream)drawCupFlow(arc.liria.stream);
 if(hero.wet&&worn('tideglass')&&(!onChoir()||choirGlass()))drawTideglass(hero);
 if(inLiria())liriaPeople();
 if(inStory())journeyFittings(a);
 if(onChoir())drawBeasts(cam);else if(onDock())dockMen();else if(inWood())woodActors();else if(onRoofs())roofActors();else if(postRoom())postFittings(a);else if(sector()&&!inWard()&&!onLine()&&!inMill()&&!inFulling())fittings(a);
 if(mode==='play'&&!crossing&&streetScene()&&active)glintInStreet(active,true);
 if(!onChoir()&&mode==='play'&&!crossing)for(let z of a)if(z!==active)marker(z,false);
 const right=cam+(inWood()?forestWidth():frameWidth()),top=inWood()?forestTop():scrollYpx;
 if(!onChoir())for(let e of list)if(e.x>cam-290&&e.x<right+290&&e.y>top-250&&e.y<scrollYpx+970){renderFoe(e);if(e.rank)rankMark(e)}
 if(!unseen){
 // In these interiors the walking plane passes in front of the chairs.
 // Scale the whole exposure, including casts and the watch on the cuff.
 const lens=freight.lens();
 if(lens!==1){g.save();g.translate(hero.x,hero.y);g.scale(lens,lens);g.translate(-hero.x,-hero.y)}
 harbourResponse.back(g,hero);
 crownGlint(hero);
 for(let pose of echo){g.save();g.globalAlpha=pose.life*2;if(!westPier.echo(pose)&&!paintNereidWake(pose)&&!pearlWake(pose))drawHero(g,art,pose);g.restore()}
 if(inWood())paintSlipstream(hero);
 const selfShadow=crossing||livingCelia()&&(westPier.supports(hero)||hero.hurt||hero.toll||
   hero.attack||guarding(hero)||hero.fire||hero.charging||poseAim(hero)||quietFeet.active(hero));
 if(hero.ground&&!hero.wet&&!selfShadow){g.fillStyle='#08062188';g.beginPath();g.ellipse(hero.x,hero.y-1,40,6,0,0,rad);g.fill()}
 g.save();
 if(hero.inv>0&&!atHome()&&!(onChoir()&&choirAir(hero))&&hero.hurt<=0&&!hero.tuck&&!hero.airDodge&&!hero.boundOff&&local>1&&Math.floor(T*16)%2)g.globalAlpha=.48;
 plumbHero(hero);paintSelf(hero);
 g.restore();
 harbourResponse.front(g,hero);
 if(flags.tideglass)carryGlass(hero);
 guardArt(hero);
 if(worn('pelican'))drawPelican(hero);
 if(worn('knot'))drawKnot(hero);
 if(hero.attack&&hero.wet)blade(hero);muzzle(hero);
 if(lens!==1)g.restore()
 }
 drawFX();pressure();if(onDock())dockSpray();

 if(inFort())fortForeground();
 if(inWood()){underbrush();drawGorgeFront()}
 if(postRoom()||worn('familiar'))postForeground();
 if(place==='assay')proofForeground();
 if(place==='supper')supperFront(arc.journey.home);
 if(!inPainted()&&folkBook[place])folkOver();
 if(inPainted())paintedFront();else if(place==='shore')shoreFront();
 if(onChoir())choirFront();else if(inStory())choirLinks();
 if(!onChoir()&&mode==='play'&&!crossing&&!overheard()&&active&&!pulse&&bodyMemory.focus()<.04)marker(active,true);
 g.restore();
 if(onChoir())choirFinish(active);
 if(mode==='play'&&!crossing){g.save();westPier.overlay(g);if(place==='supper')rindPortrait(arc.journey.home);g.restore();if(inPainted()||townViews[place])paintedViews()}
 g.save();g.translate(uiOrigin(),0);if(!inSwim())hud();if(onLine()&&mode==='play')linePrompt();if(inWood()&&mode==='play')forestPrompt();g.restore();
 if(atHome())washingRun.voice();
 if(mode==='play'&&!peaceful()&&!inSwim())drawSight(hero);
 if(place==='assay'){
   const w=arc.journey.home.assay.work;
   if(w?.id==='line'&&w.close>0){
     g.fillStyle='rgba(8,4,28,'+2*settle01(w.close)+')';g.fillRect(0,0,frameWidth(),720)
   }
 }
 if(fade>0&&mode==='play')dark(fade*1.55)
}
function titleScreen(){
 picture(art.title);
 if(visitMenu.open){visitMenu.paint();return}
 const sparkle=Math.sin(clock*1.94);
 let y=Math.round(379+sparkle);
 g.save();g.globalAlpha=.63;
 for(let j=0;j<72;j++){
   let u=j*48.79+clock*17;g.fillStyle=j%3===0?'#ffe998':'#d0ffff';
   let x=Math.round((u+Math.cos(clock+j)*9)%958);g.fillRect(x,Math.round(y+8*Math.sin(j*3+clock)),3+j%11,1)
 }g.restore();
 star(758,232,Math.max(1,6+5*sparkle),cream);
 const panel=g.createLinearGradient(0,400,0,666);
 panel.addColorStop(0,'#030823a8');panel.addColorStop(.72,'#030823d9');panel.addColorStop(1,'#030823');
 g.fillStyle=panel;g.fillRect(0,400,W,277);
 journeyTitle()
}
function windowTitle(title,y=139){
 dark(.52);box(93,y,774,720-y-100);pix(title,480,y+35,4,gold);line(145,y+89,815,y+89,'#725772');
}
function pauseOverlay(){
 if(inStory()&&passageBook.show){passageBook.paint();return}
 if(inStory()&&quietStory()){journeyMap();return}
 if(onChoir()||onDock()||inWard()||onLine()||onRoofs()||inWood()||inMill()||inFulling()){journeyMap();return}
 if(sector()){galleryMap();return}
 dark();box(62,43,836,636);pix('The seventh floor',480,73,4,gold);
 write(objective(),480,133,25,cream,'center',770);
 let nodes={hotel:[203,215,'Hotel'],deep:[203,310,'Lake'],room:[203,408,'506'],roof:[203,502,'Roof'],sluice:[474,310,'Lock'],well:[749,310,'Garden'],boss:[749,215,'Cistern'],vault:[749,408,'Salon']};
 for(let [a,b]of [['room','deep'],['hotel','deep'],['deep','sluice'],['room','roof'],['well','sluice'],['well','boss'],['well','vault']]){
   let n=nodes[a],m=nodes[b];line(n[0],n[1],m[0],m[1],'#536383',3);
 }
 for(let [k,[x,y,n]]of Object.entries(nodes)){
   let active=k===place;box(x-76,y-22,152,46,active?'#183262':ink,active?gold:'#546183');
   pix(k==='vault'&&!flags.secret?'?':n,x,y-6,2,active?gold:visited.includes(k)?cream:'#929dbc');if(active)gem(x-60,y,8,cold)
 }
 let items=[flags.spurs?'Tide spurs':'',flags.bell?'Bell suit':'',flags.saber?'Sunsteel':'',flags.scale?'Pike scale':'',flags.harp?'Pearl heart':''].filter(Boolean);
 pix(which,474,202,3,cream);pix(coins+' G',474,241,2,gold);
 items.forEach((n,j)=>pix(n,474,385+j*28,2,cold));
 if(!items.length)pix('Silver saber',474,390,2,cold);
 line(100,546,855,546,'#695f77');
 ['Resume',muted?'Sound off':'Sound on','Retry room','Quit'].forEach((s,i)=>btn(s,188+i*194,570,177,54,menuIndex===i,()=>actPause(i),2));
 write('Retry restores health and restarts the room.',584,660,21,dim,'center',548)
}
function lockOverlay(){
 windowTitle(inFort()?'Salt store':'The Venn safe');let idx=lockIndex;
 pix('Pin '+(idx+1)+' of 3',480,267,3,cold);
 for(let i=0;i<3;i++)gem(420+i*60,330,17,i<idx?gold:i===idx?cold:'#544f6e');
 let left=204,y=390,w=552;
 box(left-7,y-10,w+14,52,ink,'#92653e');
 let low=clamp(lockTargets[idx]-.117-lockHelp*.043,0,1),hi=clamp(lockTargets[idx]+.117+lockHelp*.043,0,1);
 g.fillStyle='#956529';g.fillRect(left+low*w,y,(hi-low)*w,32);
 for(let j=0;j<41;j++){let u=j/40;g.fillStyle=u>low&&u<hi?'#ffec91':'#536c87';g.fillRect(left+u*w,y+1,2,j%5===0?30:13)}
 line(left+lockP*w,y-19,left+lockP*w,y+48,lockMistake>0?red:cream,5);gem(left+lockP*w,y-20,10,cold);
 write(lockMistake>0?'The pick slips. Try again.':'Set the pin when the needle crosses the gold.',480,487,25,lockMistake>0?red:cream);
 btn(wasTouch?'Set pin':'Set pin   E',480,532,306,53,true,pin,3)
}
function drawMenu(){
 switch(mode){
  case 'inspect':paintKeepsake();break;
  case 'wardrobe':drawWardrobe();break;
  case 'journal':journalPanel();break;
  case 'choice':inFulling()?boutChoices():liriaChoiceBox();break;
  case 'talk':
    if(onChoir()||onDock()||peaceful()||inWood()||inSchool()||inFulling()){liriaTalkBox();break}
    if(faceDialogue(lines[0][0],lines[0][1]))break;
    box(45,484,870,200);pix(lines[0][0],82,514,3,gold,'left');prose(lines[0][1],83,579,789,27);
    pix(wasTouch?'Tap >':controller?'A >':'E >',866,650,2,cold,'right');
    break;
  case 'lock':lockOverlay();break;
  case 'pause':pauseOverlay();if(!inStory()||!passageBook.show)wardrobeButton();break;
  case 'shop':{
    const goods=stock();
    windowTitle(sector()?'The Gunsmith':'The Outfitter',sector()?44:91);pix(coins+' G',480,sector()?156:211,3,gold);
    goods.forEach(([n,cost,item],i)=>btn(n+(cost?'   '+(flags[item]?(worn(item)?'Fitted':'In bag'):cost+' G'):''),480,sector()?212+i*65:268+i*79,570,51,i===shopIndex,()=>{shopIndex=i;purchase(i)},3));
    write(noticeTime>0?notice:goods[shopIndex][3],480,sector()?561:543,24,cold,'center',710);
    if(place==='emporium'&&bodyMemory.untreated()&&!shopIndex&&noticeTime<=0)
      write('“Eight gold. Or go home. Your sister’s in.”',480,593,21,cream,'center',710);
    break;
  }
  case 'dead':
    dark();box(147,207,666,290);pix('Lost to the water',480,261,4,gold);
    write('Keep your equipment and return with full health.',480,340,23,cream);
    btn('Retry room',480,393,327,60,true,retry);
    break;
  case 'ask':
    dark();box(120,208,720,284);
    if(askFrom==='title'){
      pix('Leave the game?',480,263,4,gold);
      write('Saved journeys stay on this computer.',480,331,25);
      btn('Stay',314,383,224,58,menuIndex===0,()=>setMode('title'));
      btn('Exit game',640,383,224,58,menuIndex===1,exitGame)
    }else{
      pix('Leave this journey?',480,263,4,gold);
      write(waveRoom()?'You will lose this run.':'Any unsaved progress will be lost.',480,331,25);
      btn('Stay',236,383,190,58,menuIndex===0,()=>setMode('pause'));
      btn('Title',480,383,190,58,menuIndex===1,resetTitle);
      btn('Exit game',724,383,190,58,menuIndex===2,exitGame)
    }
    break;
 }
}
function endPanel(){
 if(sector()){arcadeCredits();return}
 picture(art.title);dark(.67);box(97,85,766,546);
 pix('Chapter I',480,135,3,gold);pix('The seventh floor',480,196,5,cream);
 write('At six, the first mail boat called at the Miramar.',480,289,26,cold,'center',692);
 write(which==='celia'?'Celia charged the captain full price.':'Silvio walked his mother to the landing.',480,332,26,cold,'center',695);
 line(164,382,796,382,'#775779');
 let time=Math.floor(finalTime/60)+'m '+Math.floor(finalTime%60)+'s';
 pix(visited.length+'/8 rooms    '+coins+' G    '+time,480,423,3,gold);
 pix(flags.harp?'Secret found  /  Pearl heart':'Something is hidden under the garden',480,488,2,dim);
 btn('Title screen',480,535,355,56,true,resetTitle)
}
function paintPanel(){
 choiceRects=[];g.globalAlpha=1;g.fillStyle='#000619';g.fillRect(0,0,frameWidth(),H);
 if(mode==='title'){g.save();g.translate(uiOrigin(),0);titleScreen();if(visitMenu.open)registerMessage();else registerOnTitle();g.restore();return}
 if(mode==='tale'){paintTale();return}
 if(mode==='end'){endPanel();return}
 if(mode==='ask'&&askFrom==='title'){g.save();g.translate(uiOrigin(),0);titleScreen();choiceRects=[];drawMenu();g.restore();return}
 playFrame();
 if(mode!=='play'){g.save();g.translate(uiOrigin(),0);choiceRects=[];drawMenu();if(mode==='pause'&&!(inStory()&&passageBook.show)){
   if(inStory()){
     bookButton();
     btn('World'+(wasTouch?'':controller?'  R3':'  G'),803,99,156,34,false,passageBook.toggle,2)
   }
   registerButton();cameraButton()
 }g.restore()}
}
