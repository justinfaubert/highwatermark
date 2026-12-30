// The woman with the lamp has two reasons to stop. One is her rounds,
// the other a sound she cannot account for. The turning rollers cover a footfall.
const rounds=[[1604,2.4,1],[1964,1.6,-1],[2584,3.1,1],[2260,2,-1]];
const lineCover=(n,j=arc.journey)=>!j.brake&&n.hand%4<.94;
function lineFoot(p,floor){
 const n=arc.journey.shift,landing=floor!=null,soft=landing?held('down'):p.sneak;
 if(landing&&soft){p.softAt=T;p.sneak=true}
 if(arc.journey.home.t>=0||n.seen||n.cleared||n.card||soft||lineCover(n)||T-n.alarm<.6)return;
 const thump=landing?clamp(p.vy*.65,300,730):p.strolling?105:353;
 const soles=worn('cork')&&landing||worn('felt')&&!landing;
 if(dist(p.x-n.x,((floor??p.y)-pressY)*1.17)>thump*(soles?.28:1))return;
 n.alarm=T;n.target=clamp(p.x,1558,2628);n.wait=0;n.look=0;
 n.face=Math.sign(p.x-n.x)||n.face;
 if(n.notice<.12)float(n.x,pressY-155,'Who’s there?',cream);
 n.notice=Math.max(n.notice,.31)
}
function lineTick(j,dt){
 const n=j.shift,p=hero,[l,r,y]=lineLoad;
 SFX.millBrake(!!j.brake);
 if(!j.brake){
   const next=n.hand+dt;
   if(Math.floor(next/4)!==Math.floor(n.hand/4)&&abs(p.x-2200)<1320)millSound('rollers',pressX);
   n.hand=next;j.axle+=dt;setLineLoad(next);
   if(p.ground&&abs(p.y-y)<.01&&p.x>=l-12&&p.x<=r+12){
     p.x+=lineLoad[0]-l;p.y=lineLoad[2]
   }
 }
 if(j.home.t>=0)return;
 const dx=p.x-n.x,dy=p.y-pressY;
 const sees=!n.look&&dx*n.face>=-24&&abs(dx)<(p.sneak?192:333)&&dy>-117&&dy<54;
 if(!n.cleared&&!n.card&&!n.seen){
   n.notice=clamp(n.notice+dt*(sees?(p.sneak?1.15:2.8):-.55),0,1);
   if(n.notice>=1){
     n.seen=true;float(n.x,pressY-163,'A word.',gold)
   }
 }
 if(n.seen&&!n.cleared&&!n.card&&abs(dy)<154){
   n.face=Math.sign(dx)||n.face;n.look=0;
   n.target=clamp(p.x-78*n.face,1558,2628);n.wait=.22
 }else if(n.wait>0){
   n.wait-=dt;
   if(n.wait<=0){n.look=0;n.target=rounds[n.stage][0]}
   return
 }
 const d=n.target-n.x;
 if(abs(d)>1){
   if(!n.wait)n.face=Math.sign(d);
   const step=Math.sign(d)*Math.min(abs(d),dt*(T-n.alarm<2?139:86));
   n.x+=step;n.walk+=abs(step)
 }else if(n.wait<=0){
   const [x,wait,look]=rounds[n.stage];
   if(n.target===x){
     n.wait=wait;n.look=look;n.stops++;n.stage=(n.stage+1)%rounds.length
   }else{n.wait=1.2;n.look=0}
 }
}
Object.assign(fieldNotes,{
 nightLine:['The Night Line','A lantern between shifts. The hooks lead to the high desk. The time clock is underneath. Hold Down on landing or let the rollers cover the noise.'],
 nightSlip:['Two hands','Two hands can share a line for a six gold bond. Both keep their key. The Mill pockets the bond.'],
 nightTom:['The pay window','Tomás worked tonight. They sent his pay and the key back to the house.'],
 nightOwn:['The pay window','I got twelve gold for the night. They want the room emptied by morning.'],
 nightJoint:['The pay window','My first shift with Tomás. I put up the bond. His household keeps its key.']
});
function meetPaz(n){
 if(n.paid||n.card){
   say([['Paz',!n.paid?'Pay window. Top of the east stair.':n.paid==='own'?'Give me a hand with the bed when you get a minute.':n.paid==='joint'?'It’ll be your turn to sign tomorrow.':'He’s done a full week now.']]);return
 }
 if(n.cleared){say([['Paz','You have the walk. I’ll be up the far end.']]);return}
 const ask=()=>askLiria('Paz','If I see which card you use I’ll have to sign for it.',[
   ['Take your lamp to the far end',()=>{
     n.cleared=true;n.notice=0;n.target=2584;n.stage=2;n.wait=n.look=0;
     say([['Paz','The wick needs trimming anyway.']])
   }],
   ['Is there another way?',()=>say([['Paz','Ask the hands who work in pairs. They keep the old agreements on the high desk, over our heads.']])]
 ]);
 if(n.intro){ask();return}
 n.intro=true;
 say([['Paz','Look at him. First one here again.'],
  [localHero(),'Tomás?'],
  ['Paz','We buried him Tuesday. By Wednesday his wife had a man at the door measuring up for the next family.'],
  ['Paz','House goes with the shift. Every night I come in early and put his card at the front.'],
  [localHero(),which==='celia'?'What does she do with his pay?':'How long can you keep it up?'],
  ['Paz',which==='celia'?'Buys flowers. Drives me mad. She’s got a yard full of them.':'One night at a time. Same as when he was here.']],ask)
}
function linePunch(n){
 if(n.card){say([['Time clock','One hole through the card. One shift. Pay window at the top of the east stair.']]);return}
 if(arc.journey.home.t<0&&!n.cleared&&(n.seen||n.notice>.58||!n.look&&(pressX-n.x)*n.face>=0&&abs(pressX-n.x)<255)){
   n.seen=true;meetPaz(n);return
 }
 const sign=card=>{
   if(card==='joint'&&coins<6){say([['Agreement','Six gold due at signing.']]);return}
   if(card==='joint')coins-=6;
   n.card=card;n.seal=T;n.notice=0;millSound('stamp',pressX);shake=3;
   say([['Time clock',card==='joint'?'Two names. One clean little square punched through both.':card==='own'?'Your name slides in. His drops into a locked drawer.':'The T is worn right through to the brass.'],
    ['Pay clerk','East window, please. Mind the gap.']])
 };
 const choices=[['Tomás   /   Send his family 12 G',()=>sign('tom')],['My name   /   Take 12 G',()=>sign('own')]];
 if(n.slip)choices.push(['Share   /   6 G bond   /   6 G each',()=>sign('joint')]);
 askLiria('One shift','Tomás died on Tuesday. His family can keep the room while his name is on the roll. A new name gives the Mill the key.',choices)
}
function linePay(n){
 if(!n.card||n.paid){say([['Pay window',n.paid?'Please collect your things. The cage to your right is going down.':'One shift vacant. Apply at the red handle on the middle walk.']]);return}
 n.paid=n.card;n.exit=true;syncHomes(arc.journey);
 const amount=n.card==='own'?12:n.card==='joint'?6:0;
 coins+=amount;beep('open');recordNote({tom:'nightTom',own:'nightOwn',joint:'nightJoint'}[n.paid]);
 say([['Pay window',n.paid==='own'?'Twelve for you. Vacant possession at six in the morning.':n.paid==='joint'?'Six for you. Six under the door. I’ll cut another key.':'Twelve to the house, as usual.'],
  ['Pay clerk','I’ll leave the cage unlocked. It goes straight down to the Sail Loft.']])
}
function nightHome(n){
 n.atHome=true;
 say(n.paid==='own'?[['Rosa','Mind the mattress. It’s staying with me till she finds a place.'],[localHero(),'What about her?'],['Rosa','Oh, she’s here too.']]:
  n.paid==='tom'?[['Rosa','A woman brought me a bunch of flowers this morning.'],['Rosa','You’d think with that lovely garden she’d grow her own.']]:
  [['Rosa','She got the second key cut. Left one under the pot for him.'],['Rosa','I still do that myself.']])
}
function lineObjects(near){
 const j=arc.journey,n=j.shift;
 const at=(x,y,label,id,fn,r=82)=>near(x,y-65,label,id,fn,hero.ground,r,69);
 at(109,510,'Washing floor','washing',()=>arrive('hours',1632,430,-1));
 at(520,510,'Notice','roster',()=>say([['Night Line','The top hooks carry you over the watch. Old agreements kept at the high desk.'],
   ['In chalk','Walk soft past the lamp. Wait for the rollers to turn if you have heavy feet.']]));
 at(1980,455,'Old agreement','agreement',()=>{
   n.slip=true;recordNote('nightSlip');beep('pickup');
   say([['Two hands','A shared shift pays six gold to each worker. Both keep the key. The new hand puts up a bond of six gold. No refunds.']])
 });
 at(pressX,pressY,'Time clock','clock',()=>linePunch(n));
 lineStreet(at,j.home);
 if(j.home.t<0&&(abs(n.x-pressX)>36||abs(hero.x-pressX)>65))at(n.x,pressY,'Paz','paz',()=>meetPaz(n),105);
 at(1680,860,j.brake?'Open sluice':'Stop wheel','lineBrake',()=>brakeMill(j),62);
 at(3420,500,'Pay window','envelope',()=>linePay(n),94);
 at(3720,500,n.exit?'Sail Loft':'Staff cage','eastCage',()=>{
   if(!n.exit){linePay(n);return}
   if(!j.down){j.down=true;j.stair=3;recordNote('quay')}
   arrive('loft',432,566,1)
 },88)
}
