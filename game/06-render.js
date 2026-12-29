function renderFoe(e){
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
   g.save();g.setLineDash([7,12]);g.globalAlpha=.3+.52*p;
   line(e.x,e.y,e.x+range*Math.cos(aim),e.y+range*Math.sin(aim),'#ff9859',3);g.restore()
 }
 if(e.ward>0){
   g.save();g.translate(e.x,e.y);g.strokeStyle='#d7ffff';g.lineWidth=4;g.beginPath();g.arc(0,0,156,0,rad);g.stroke();
   g.fillStyle='#47d5f82b';g.fill();
   for(let i=0;i<16;i++){const a=i*rad/16+T*.85;gem(Math.cos(a)*155,Math.sin(a)*155,7,i%2?gold:cold)}
   g.restore()
 }
 drawFoe(g,art,{...e,phase,progress:p,time:e.clock+e.id});
 paintSteel(e);
 if(!e.dead&&e.type!=='boss'&&e.type!=='regent'&&e.hp<e.max){
   const y=e.y-(e.type==='warden'?105:60);g.fillStyle=ink;g.fillRect(e.x-26,y,52,8);g.fillStyle=red;g.fillRect(e.x-24,y+2,48*e.hp/e.max,4)
 }
}
function blade(p){
 const q=1-p.attack/p.attackTime;if(q<.105||q>.87)return;
 let a=(q-.105)/.765;
 g.save();
 if(p.wet){
   g.translate(...swimPoint(p,.22,.035));g.scale(p.face,1);g.rotate(p.angle);
   g.scale(p.h/222,(p.combo===2?-1:1)*p.h/222)
 }else {g.translate(p.x,p.y-p.h*.53);g.scale(p.face,1);g.rotate((p.cut||0)*.345);g.scale(1,p.combo===2?-1:1)}
 const fade=clamp((1-a)*4,0,1),col=flags.saltEdge?'#e49cff':flags.saber||p.combo===3?'#ffcf5e':'#56edff';
 if(p.combo===3){
   const reach=97+Math.min(1,a*3)*89;
   g.globalAlpha=fade;
   poly([[48,-5],[reach-30,-16],[reach+14,-3],[reach-32,8]],col);
   line(reach*.29,-2,reach+15,-4,'#fffddd',5);
   for(let j of [-1,1])line(36,21*j,reach-7,j*12,col,2);
   star(reach,-4,16,cream);shine(reach,-5,35,'#feac41bd')
 }else{
  let r=p.combo===2?151:144;
  for(let j=0;j<27;j++){
    let u=-1.04+Math.min(1,a*1.32)*2.05-j*.05;if(u<-1.17)break;
    let l=r-j*.64;
    g.globalAlpha=(1-j/27)*.9*fade;
    g.strokeStyle=col;g.lineWidth=11;g.beginPath();g.arc(0,0,l,u,u+.061);g.stroke();
    g.strokeStyle='#fffedd';g.lineWidth=3;g.beginPath();g.arc(0,0,l+5,u,u+.06);g.stroke()
  }
 }
 g.restore()
}
function pressure(){
 if(!pulse)return;const {x,y,t}=pulse;
 if(t<.255){shine(x,y,25+t*402,'#ffdf89');star(x,y,8+t*80,cream);return}
 const r=(t-.255)*1310,fadeP=clamp(1-r/1000,0,1);
 g.save();g.translate(x,y);
 if(r<147){g.fillStyle='rgba(255,246,218,'+(.27*(1-r/147))+')';g.fillRect(-1000,-750,2070,1490)}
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
   if(b.mine){paintRound(b);continue}
   if(b.delay>0){
     g.save();g.globalAlpha=clamp(.85-b.delay*.7,.17,.74);
     g.setLineDash([3,11]);line(b.x,b.y,b.x,rooms[place].floor,red,3);g.restore();
     gem(b.x,b.y,11,red);star(b.x,b.y,3+Math.floor(3*Math.cos(b.delay*20)),cream);continue
   }
   let col=b.friend?cold:'#ff694d';shine(b.x,b.y,24,col+'d7');
   line(b.x,b.y,b.x-b.vx*.055,b.y-b.vy*.055,col,5);
   gem(b.x,b.y,11,col);star(b.x,b.y,5,'#ffffec')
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
function playFrame(){
 g.save();
 if(shake>0){g.translate(Math.round(rnd(-shake,shake)),Math.round(rnd(-shake,shake)))}
 if(onRoofs())paintRoofs();else if(inFort())fortBackdrop();else if(inLiria())paintLiria();else if(place==='shaft')shaftBackdrop();else if(sector())panorama();else scenery();
 g.translate(-cam,-scrollYpx);
 let {a,active}=interaction();focus=active;
 if(flags.cup&&arc.liria.stream)drawCupFlow(arc.liria.stream);
 if(inLiria())liriaPeople();
 if(inStory())journeyFittings(a);
 if(onRoofs())roofActors();else if(postRoom())postFittings(a);else if(sector())fittings(a);
 if(mode==='play')for(let z of a)if(z!==active)marker(z,false);
 for(let e of list)if(e.x>cam-290&&e.x<cam+1250&&e.y>scrollYpx-250&&e.y<scrollYpx+970){renderFoe(e);if(e.rank)rankMark(e)}
 for(let pose of echo){g.save();g.globalAlpha=pose.life*2;drawHero(g,art,pose);g.restore()}
 if(hero.ground&&!hero.wet){g.fillStyle='#08062188';g.beginPath();g.ellipse(hero.x,hero.y-1,40,6,0,0,rad);g.fill()}
 g.save();
 if(hero.inv>0&&hero.hurt<=0&&local>1&&Math.floor(T*16)%2)g.globalAlpha=.48;
 if(!stealthPose(hero))drawHero(g,art,heroPose(hero));g.restore();
 if(hero.reef&&!hero.ground&&!hero.climb&&!hero.wet){
   for(let i=0;i<11;i++){
     const a=hero.x-hero.face*(i*3+15),b=hero.y-17+Math.sin(T*12-i*.6)*3;
     line(a,b,a-hero.face*4,b-8-i*.45,i%4===0?gold:'#f33d37',4)
   }
   for(let i=0;i<3;i++){
     const q=(T*1.45+i/3)%1;
     star(hero.x-hero.face*(36+q*43),hero.y-9-q*48,3*(1-q),cream)
   }
 }
 if(flags.pelican)drawPelican(hero);
 if(flags.knot)drawKnot(hero);
 if(hero.attack)blade(hero);muzzle(hero);
 drawFX();pressure();
 if(onRoofs()&&arc.journey.lesson&&!arc.journey.rung)ropeFork(arc.journey)
 if(inFort())fortForeground();
 if(postRoom()||flags.familiar)postForeground();
 if(active&&mode==='play'&&!pulse)marker(active,true);
 g.restore();hud();
 if(mode==='play'&&!peaceful())drawSight(hero);
 if(fade>0&&mode==='play')dark(fade*1.55)
}
function titleScreen(){
 picture(art.title);
 const sparkle=Math.sin(clock*1.94);
 let y=Math.round(379+sparkle);
 g.save();g.globalAlpha=.63;
 for(let j=0;j<72;j++){
   let u=j*48.79+clock*17;g.fillStyle=j%3===0?'#ffe998':'#d0ffff';
   let x=Math.round((u+Math.cos(clock+j)*9)%958);g.fillRect(x,Math.round(y+8*Math.sin(j*3+clock)),3+j%11,1)
 }g.restore();
 star(758,232,Math.max(1,6+5*sparkle),cream);
 if(route===4){journeyTitle();return}
 routePicker();
 btn('Fort Serein'+(wasTouch?'':controller?'  /  B':'  /  G'),721,390,414,51,true,startFort);
 btn('Santa Liria'+(wasTouch?'':controller?'  /  RB':'  /  T'),721,450,414,57,false,startTown);
 btn('Celia',110,542,172,49,selected===0,()=>start(0));btn('Silvio',308,542,174,49,selected===1,()=>start(1));
 pix(selected?'Room 506    /    The drowned':'Miramar     /    The diver',27,609,2,cold,'left');
}
function windowTitle(title,y=139){
 dark(.52);box(93,y,774,720-y-100);pix(title,480,y+35,4,gold);line(145,y+89,815,y+89,'#725772');
}
function pauseOverlay(){
 if(inStory()&&quietStory()){journeyMap();return}
 if(onRoofs()){journeyMap();return}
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
 pix('Retry restores health and restarts the room.',480,644,2,dim)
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
  case 'journal':journalPanel();break;
  case 'choice':liriaChoiceBox();break;
  case 'talk':
    if(peaceful()||inSchool()){liriaTalkBox();break}
    box(45,484,870,200);pix(lines[0][0],82,514,3,gold,'left');prose(lines[0][1],83,579,789,27);
    pix(wasTouch?'Tap >':controller?'A >':'E >',866,650,2,cold,'right');
    break;
  case 'lock':lockOverlay();break;
  case 'pause':pauseOverlay();break;
  case 'shop':{
    const goods=stock();
    windowTitle(sector()?'The Gunsmith':'The Outfitter',sector()?44:91);pix(coins+' G',480,sector()?156:211,3,gold);
    goods.forEach(([n,cost,item],i)=>btn(n+(cost?'   '+(flags[item]?'Fitted':cost+' G'):''),480,sector()?212+i*65:268+i*79,570,51,i===shopIndex,()=>{shopIndex=i;purchase(i)},3));
    write(noticeTime>0?notice:goods[shopIndex][3],480,sector()?570:543,24,cold,'center',710);
    break;
  }
  case 'dead':
    dark();box(147,207,666,290);pix('Lost to the water',480,261,4,gold);
    write('Keep your equipment and return with full health.',480,340,23,cream);
    btn('Retry room',480,393,327,60,true,retry);
    break;
  case 'ask':
    dark();box(120,208,720,284);pix('Return to title?',480,263,4,gold);
    write(waveRoom()?'You will lose this run.':'Any unsaved progress will be lost.',480,331,25);btn('Stay',314,383,224,58,menuIndex===0,()=>setMode('pause'));btn('Quit',640,383,224,58,menuIndex===1,resetTitle);break;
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
 pix(flags.harp?'Secret found  /  Pearl heart':'A secret lies beneath the garden',480,488,2,dim);
 btn('Title screen',480,535,355,56,true,resetTitle)
}
function render(){
 choiceRects=[];g.globalAlpha=1;g.fillStyle='#000619';g.fillRect(0,0,960,720);
 if(mode==='title'){titleScreen();registerOnTitle();return}
 if(mode==='end'){endPanel();return}
 playFrame();
 if(mode!=='play'){choiceRects=[];drawMenu();if(mode==='pause'){if(inStory())bookButton();registerButton()}}
}
