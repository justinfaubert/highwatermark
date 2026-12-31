// Mill of Small Hours · washing floor. A stop on the low road after
// first bell. The basket and wheel run on one shaft. Its angle, not a
// wall clock, is what survives a stop of the sluice or a trip to town.
const inMill=()=>place==='hours';
const clothesLift=[461,679,514];
rooms.hours={name:'Mill of Small Hours',wide:1920,floor:684,s:565,ledges:[],
 platforms:[[0,1920,684],[0,461,514],clothesLift,[697,998,279],[1116,1920,430],[960,1092,551]]};
arcRooms.hours=true;
function liftHeight(a){
 const k=(a%8)/8;
 const u=clamp((Math.min(k,1-k)-.124)/.245,0,1);
 return 514-Math.round(235*u*u*(3-2*u)*16)/16
}
function setLift(j){clothesLift[2]=liftHeight(j.axle||0)}
function enterMill(first){
 const j=arc.journey;
 j.axle??=0;setLift(j);hero.inv=0;
 j.atWindow=0;resetSight();SFX.scene('shore');SFX.wet(hero.wet);setMode('play');
 recordNote('hours');if(first)banner(rooms.hours.name)
}
function washTick(j,dt){
 if(hero.ground&&hero.x>1210&&hero.x<1700&&abs(hero.vx)<4){
   j.atWindow=(j.atWindow||0)+dt;
   if(j.atWindow>=2.4)recordNote('wake')
 }else j.atWindow=0;
 const y=clothesLift[2];
 const aboard=hero.ground&&hero.y===y&&hero.x>461&&hero.x<=691;
 if(!j.brake)j.axle+=dt;
 setLift(j);
 if(aboard)hero.y=clothesLift[2];
 // The sluice controls the drag on the swimmer as well as lift speed.
 if(!j.brake){
   impulse(723,1.7*Math.sin(j.axle*9));
   if((y>279&&clothesLift[2]===279)||(y<514&&clothesLift[2]===514))beep('lock')
 }
}
function brakeMill(j){
 j.brake=!j.brake;beep('lock');
 note(j.brake?'Sluice closed':'Water on');
 impulse(713,j.brake?-280:280)
}
function meetRosa(j){
 if(j.shift?.paid&&!j.shift.atHome){nightHome(j.shift);return}
 if(j.backStair&&!j.rosaScore){
   j.rosaScore=true;
   say(flags.shuttle?[
     ['Rosa','You beat him.'],
     [localHero(),'Did you hear us?'],
     ['Rosa','He’s gone round the big wheel twice with the same sheet.']
   ]:[
     ['Rosa','Did he tell you how Inez slows down on a corner?'],
     [localHero(),'Yes.'],
     ['Rosa','He made that machine. It does it all by itself.']
   ]);return
 }
 if(j.linen==='sent'){
   say([['Rosa','My girl’s got a machine now. All I get to do is treadle.'],
    [localHero(),'Which one’s hers?'],['Rosa','The one with the blue shade. There. Just coming on.']]);return
 }
 if(j.linen==='carry'){say([['Rosa','Inez. She sits by the loft stair at the Lower Bell.']]);return}
 if(j.rosa){say([['Rosa','Stand on the washing. If they wanted it clean they’d pay us by the sheet.']]);return}
 j.rosa=true;
 say([['Rosa','You can ride up on the linen. For the love of God wipe your feet.'],
  [localHero(),which==='celia'?'That’s our sheet. I know the scorch.':'I’ve slept in that one.'],
  ['Rosa','Look for the blue hem up there. Inez put twenty years into this place. She left her apron.']])
}
function takeLinen(j){
 if(j.linen){brakeMill(j);return}
 j.linen='carry';beep('pickup');recordNote('apron');
 say([['A blue apron','Half a dozen hems, one let down after another. A pocket so small it would scarcely hold a thimble.'],
   [localHero(),which==='celia'?'Inez was nine when she came here. I thought she’d been exaggerating.':'I know that stitch. Inez at the Lower Bell.']])
}
function returnLinen(j){
 j.linen='sent';flags.cuff=true;recordNote('cuff');
 say([['Inez','I’ve been telling people I grew up in the country.'],
  ['Inez','Look. My mother used to pay me for each inch I grew. We’d go up to the window and pick out a house to buy.'],
  [localHero(),'Which house?'],
  ['Inez','Every single one. Give me your wrist. The selvedge makes a lovely cuff.']],
  ()=>prize('Mill cuff'))
}
function millObjects(near){
 const j=arc.journey;
 if(hero.wet)near(746,617,j.choir?.race?'Back of the Mills':'Feel the grille','washing',downTailrace,true,121,79);
 const here=(x,y,n,id,f,r=84)=>near(x,y-65,n,id,f,true,r,72);
 here(1632,430,'Night Line','line',()=>arrive('loftway',155,510),74);
 here(1206,430,'Fulling Room','fulling',()=>arrive('fulling',121,fullFloor),83);
 if(j.backStair)here(190,514,'Back stair','backStair',()=>arrive('fulling',1190,fullFloor,-1),54);
 here(87,514,'Low roofs','returnRoad',()=>arrive('roofs',1416,1330,-1));
 if(j.home?.belen.at==='hours')here(365,514,'Belén','belen',()=>talkBelen(j.home),49);
 here(285,514,'Rosa','rosa',()=>meetRosa(j),97);
 const action=j.brake?'Open sluice':'Stop wheel';
 here(428,514,action,'brake',()=>brakeMill(j),77);
 here(879,279,j.linen?action:'Blue hem','wash',()=>takeLinen(j),109);
 here(1828,430,j.lift?'Sail Loft':'Release lift','freight',()=>{
   if(!j.lift){
     j.lift=true;recordNote('payroll');beep('open');prize('Loft lift');
     say([['On the gate','Staff only. All others must pay the ferryman.'],
       [localHero(),j.linen==='carry'?'I’m bringing back the washing.':'I’ve just operated a sluice.']]);return
   }
   if(!j.down){j.down=true;j.stair=3;recordNote('quay')}
   arrive('loft',861,566,-1)
 },97)
}
