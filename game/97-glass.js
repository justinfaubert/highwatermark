// The enamel and lining are freely replaceable. The functional parts keep
// their provenance and powers when Nera moves them to a different mount.
const coastCuts=[
 {name:'Service coat',town:'Miramar',colour:'#ffda8d',story:'They charged us a month for the coat. On my way out I cut the brass buttons off every spare in the press.'},
 {name:'West Pier',town:'Santa Liria',colour:'#ff9979',story:'I wash this shirt in the basin at the head of the pier. An hour in the rigging and it smells of tar again.'},
 {name:'The Last Ship',town:'The Lido',colour:'#71f6de',story:'There was a dance at the end of every voyage. I had a ship sewn on the back, so she would know which man to follow.'}
];
// These pieces are drawn as one outfit. An enamel choice goes back to
// the modular Pearl kit, preserving the six original indices in saves.
const quayClothes={
 name:'The red sash',colour:'#ff8a79',
 parts:['Lilac knit','Studded cuffs','Gladiator sandals','Crimson silk'],
 story:'Birdy took two studs off my cuffs to mend my sandals. One from each wrist, so I wouldn’t notice.'
};
function fitQuay(){
 if(which!=='celia')return;
 delete flags.cormorant;delete flags.enamel;delete flags.oldSilk;
 fitting.gleam=clock;beep('shop')
}
const shellCuts=[
 {name:'Mother of pearl',town:'Santa Liria',colour:'#ffdd99',parts:['Pilgrim shell','Scallop fans','Pearl sabatons','Festival silk'],
   story:'A scallop has a hundred eyes. The old women at the quay used to sit me between them and paint each one.'},
 {name:'The red fleet',town:'The Arsenal',colour:'#ff9761',parts:['Lion breast','Biting cuffs','Lion greaves','White pennant'],
   story:'They filed the teeth off the lions on parade days. Too many of us came back with our hands cut.'},
 {name:'Night glass',town:'Lower Bell',colour:'#7bf9ee',parts:['Sounding glass','Ray fins','Deep greaves','Eelgrass'],
   story:'Nera taught me to bind the little bells in silk. Something on the bed of the strait answers them.'},
 {name:'Market morning',town:'Santa Liria',colour:'#ffe6a4',parts:['Sunday linen','Gold bangles','Reef sandals','Cornflower'],
   story:'He gave me the flower for nothing. Charged me twice for the peaches. I went back the next Sunday.'},
 {name:'After midnight',town:'The Lido',colour:'#ff7578',parts:['Serpent dress','Long gloves','Rose heels','Scarlet train'],
   story:'I took the hem up myself. Three stitches into my thumb. There is a little of me in the red.'},
 {name:'The widow moth',town:'The Saltwood',colour:'#e5abff',parts:['Moth leather','Lace guards','Riding boots','Mourning lace'],
   story:'When you pass under the trees in this, the males come down out of the dark and cling to the gold thread.'}
];
// Keep the Cormorant pin on the pearl suit when changing clothes. The
// White mantle won at Serein has its own clasp and its own movement rules.
const pearlSlots=['Full suit','Body','Arms','Legs and boots','Waist silk','Shoulders'];
function paintedCelia(){
 return which==='celia'&&!oldExposures&&!!flags&&pearlKit().every(i=>i===0)
}
function wornMantle(){
 return paintedCelia()&&flags.cormorant===true
}
function fitCormorant(){
 if(which!=='celia')return;
 if(wornMantle())delete flags.cormorant;
 else{
   delete flags.enamel;
   flags.cormorant=true
 }
 fitting.gleam=clock;beep('shop')
}
function pearlOptions(){
 const kit=pearlKit();
 const whole=kit.every(i=>i===kit[0]);
 return [whole?kit[0]:-1,...kit]
}
function fitPearl(index){
 if(which==='silvio'){
   if(index)flags.coast=index;else delete flags.coast;
   fitting.slot[2]=index;fitting.gleam=clock;beep('shop');return
 }
 const kit=pearlKit().slice(),slot=fitting.slot[2];
 if(slot===0)kit.fill(index);
 else if(slot<=kit.length)kit[slot-1]=index;
 else return;
 if(kit.some(i=>i))flags.enamel=kit;
 else{delete flags.enamel;flags.oldSilk=true}
 fitting.gleam=clock;beep('shop')
}
function cyclePearl(d=1){
 if(which==='silvio'){
   const i=fitting.slot[2];
   fitPearl(i===(flags.coast||0)?(i+d+3)%3:i);return
 }
 if(fitting.slot[2]===pearlSlots.length-1){fitCormorant();return}
 const current=pearlOptions()[fitting.slot[2]],n=shellCuts.length;
 // The complete outfits form a ring. Red sash opens on Lion just as
 // the old default did. A separately selected pearl suit can go home.
 if(!fitting.slot[2]&&!wornMantle()){
   if(quayWear.enabled()){fitPearl(d>0?1:0);return}
   if((current===0&&d>0)||(current===1&&d<0)){fitQuay();return}
 }
 fitPearl((current<0?(d>0?0:n-1):current+d+n)%n)
}
function moveGlass(){
 fitting.study=(fitting.study+1)%4;
 beep('move')
}
// Keep the current hand position on a turn, even if X interrupts
// checking a button. The incoming shoulder takes over in 110 ms.
function glassWait(){
 return clock-Math.max(fitting.turned??-1,fitting.gleam,fitting.opened??0)
}
const glassAngles=[.685,Math.PI/2,3*Math.PI/2,Math.PI-.685];
function glassPhase(){
 const u=clamp((clock-(fitting.turned??-2))/.52,0,1);
 const yaw=glassAngles[fitting.angle],start=fitting.from??yaw;
 const end=yaw+(yaw<start?rad:0);
 return {u,start,end,at:a=>soften(start,end,a)}
}
function turnGlass(){
 if(fitting.study){
   fitting.face=-fitting.face;fitting.angle=fitting.face===1?0:3;
   delete fitting.turned;delete fitting.from;
   beep('move');return
 }
 const last=glassPhase();
 fitting.outgoing=glassWait();
 fitting.from=last.at((last.u-.055)/.82)%rad;
 fitting.turned=clock;
 fitting.angle=[1,3,0,2][fitting.angle];
 fitting.face=fitting.angle===3?-1:1;
 beep('move')
}
// Work in screen coordinates all the way round. Project the span across
// the shoulders and the forward reach separately. In front elevation
// a flexed elbow recedes in depth, not sideways across the abdomen.
function mirrorPose(p,m,near,far,hand,other){
 const grip=weaponMode(),item=fitting.page===0?fitting.slot[0]:-1;
 const blade=item===0&&grip!=='gun',gun=item===1&&grip!=='blade'&&!inFulling();
 const {u,start,end,at}=glassPhase();
 const pivot=Math.sin(Math.PI*u)**2,arc=Math.sin(rad*u)*pivot;
 const sil=which==='silvio',breath=Math.sin(clock*1.99-.63),sway=Math.sin(clock*1.17);
 const spin=at((u-.055)/.82),eyes=at(u/.68);
 const dir=Math.cos(spin)<0?-1:1;
 const yaw=Math.asin(Math.sin(spin));
 m.glassFacing=dir;
 const front=Math.sin(yaw),side=Math.cos(yaw),direct=abs(front)>.82;
 const release=1-settle01(u/.21);
 const wait=release>0&&fitting.outgoing!=null?fitting.outgoing:glassWait();
 const idle=settle01((wait-.55)/1.25)*(u<1?release:1);
 const transfer=idle*Math.sin(clock*.84+1.6);
 const stance=dir*front*(sil?2+sway+2.7*transfer:5+sway*1.9+3.6*transfer);
 const midpoint=side*2+stance+arc*4;
 m.mirror=true;m.loose=!(blade||gun);m.yaw=m.view=yaw;
 m.sideways=1;
 climbSpine(m,midpoint,(sil?-154:-156)+.43*breath+3.4*pivot,
   -.038*side-.82*stance/58,-.12+.022*breath+.081*pivot,1);
 m.neckX=m.core+side*1.6-.32*stance;
 m.neckY+=1.1-.29*breath;
 m.glance=Math.sin(eyes)+.08*side*Math.sin(clock*.91);
 m.frontGlass=direct;
 const drag=Math.sin(3.7*u)*pivot;
 m.billow=side*.23+drag*.39+arc*.08;
 m.s={...m.s,steel:blade?1:0,ribbon:dir*(.74+.044*breath-.39*drag),curls:dir*(.94+.04*sway-.46*drag)};
 // A little unevenness between legs matters more than adding more
 // keyframes. Plant the ankle before dropping the hip over that foot.
 function leg(target,sign){
   const step=clamp((u-(sign>0?.03:.35))/.61,0,1);
   const rise=Math.sin(Math.PI*step)**2;
   const az=soften(start,end,step);
   const f=Math.sin(az),s=abs(Math.cos(az));
   const x=m.hx+sign*(4+(sil?7:5)*abs(front));
   const dx=sign>0?(sil?27:20):(sil?-27:-17);
   const a=lerp(sign>0?20:-23,dx,abs(f)),b=-22-10*rise;
   const kx=lerp(x,a,.51)+abs(f)*sign*(sil?2:1)+s*((sign>0?2:8)+6*rise);
   const ky=lerp(m.hy,b,.51)+(sign>0?0:1);
   target.splice(0,8,x,m.hy,kx,ky,a,b,.17*rise,a);
   target[9]=abs(f)>.81?Math.sign(f):0;
   target[8]=target[9]?sign:1
 }
 leg(near,1);leg(far,-1);
 // Carrying angle is authored in the coronal plane. Depth comes from
 // the bent forearm. Neither bone gets longer as the wrist swings.
 function rest(target,sign){
   const shrug=sign*(1.1+sway*.65)+.77*breath;
   const x=m.core+sign*((sil?30:21)*abs(front)+side*8);
   const y=m.sy+(sil?3:4)+shrug;
   const ax=sign*((sil?10:10.4)+.89*transfer),az=-6+sign*6-arc*7;
   const bx=sign*((sil?2:2.5)+1.7*sway),bz=14+sign*4+1.6*breath-arc*10;
   const ex=x+abs(front)*ax+side*az,ey=y+Math.sqrt(44**2-ax**2-az**2);
   const wx=ex+abs(front)*bx+side*bz,wy=ey+Math.sqrt(42**2-bx**2-bz**2);
   target.splice(0,6,x,y,ex,ey,wx,wy);
   target[8]=direct?-sign:0
 }
 rest(other,1);rest(hand,-1);
 if(m.loose&&front>.34&&!direct&&wait>.62){
   // Look down only once after dressing. On the next long pause the
   // same thought recurs. The shoulder lifts before the wrist arrives.
   const moment=(wait-.62)%14.7;
   const look=settle01((moment-.62)/.61)*settle01((2.66-moment)/.62)*(u<1?release:1);
   const reach=settle01((moment-.18)/.88)*settle01((3.15-moment)/.82)*(u<1?release:1);
   if(reach>0){
     const [x,y]=hand;
     const settle=settle01((moment-1.08)/.46);
     const x1=sil?m.core+3:m.neckX+1;
     const y1=sil?m.hy-31-7*settle:m.neckY+19+2*settle;
     const a=lerp(hand[4],x1,reach)+13*Math.sin(Math.PI*reach);
     const b=lerp(hand[5],y1,reach);
     const [ex,ey]=hinge(x,y,a,b,44,42,-1);
     const weight=settle01(reach*4);
     hand.splice(2,4,lerp(hand[2],ex,weight),lerp(hand[3],ey,weight),a,b);
     m.nod+=look*(sil?.27:.15);
     m.neckY+=look*2;
     m.quiet=look>.87;m.touch=reach
   }
 }
 if(blade||gun){
   const [x,y]=hand,sign=direct?-1:1;
   const ux=direct?x+sign*(gun?48:28):sign*39,uy=gun?-188:-146+breath;
   const [ex,ey]=hinge(x,y,ux,uy,44,42,gun?-sign:sign);
   hand.splice(2,4,ex,ey,ux,uy);
   m.sideways=sign;hand[6]=1.35;
   if(gun){
     const a=-1.24+.012*breath;
     m.barrel={x:ux+sign*(87*Math.cos(a)+10*Math.sin(a)),y:uy+87*Math.sin(a)-10*Math.cos(a),angle:a,mirrorSign:sign}
   }
 }
}
// The dressing glass runs on the menu clock. Never advance the traveller,
// charge a shot or step the tide to inspect an outfit. Solve the gait at
// field size and enlarge the result, keeping the distance per step intact.
function movingGlass(p,study){
 const run=study===2,wet=study===3;
 const t=clock*.72,f=p.face;
 const s=p.stride;
 Object.assign(p,{h:147,x:0,y:0,wet,ground:!wet,strolling:study===1,vx:f*(run?381:128)});
 p.walk=t*abs(p.vx)/(3.68*stepLength(p));
 const phase=rad*p.walk*3.68;
 Object.assign(s,{advance:wet?0:1,run:run?1:0,wind:run?.91:.36,
   ribbon:f*((run?1.27:.82)+.07*Math.sin(phase-.91)),curls:f*((run?1.36:1.12)+.08*Math.sin(phase))});
 g.save();
 if(wet){
   g.translate(210+7*f,455+5*Math.sin(4*t));g.scale(1.47,1.47);
   paintNereidSwimmer(p,{mirror:true,state:'swim',angle:.08*Math.cos(3*t),face:f,progress:0,finPhase:t*1.14%1,speed:290,stroke:0})
 }else{
   g.translate(210+f*22,524);const k=run?1.97:2.29;g.scale(k,k);
   driveFigure(p,(_p,m)=>{m.study=m.mirror=true;m.loose=true})
 }
 g.restore()
}
// Sample the same paint as the street, before its final reduction to a
// 146 px figure. Only the glass clock moves. Entry and exit use the same
// direction angles as the other fittings, even on an interrupted turn.
function livingGlass(study){
 const {face,angle}=fitting;
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 if(study===3){
   const canvas=pierPool.glass(clock);
   g.translate(210-4*face,365+4*Math.sin(2.8*clock));g.scale(.68*face,.68);
   g.rotate(.055*Math.sin(2*clock));g.drawImage(canvas,-204,-128)
 }else{
   const running=study===2;
   const m={clock,advance:study?1:0,run:running?1:0,wind:running?.90:study?.65:0,
     step:study?(clock*(running?381/96:128/56))%2:.67,
     lean:study?.05:0,dip:0,look:.018*Math.sin(clock*1.87),rise:0,face};
   let dir=face;
   if(!study){
     const {u,start,at}=glassPhase();
     const landmarks=[glassAngles[0],glassAngles[1],glassAngles[3],glassAngles[2],glassAngles[0]+rad];
     const profile=start===glassAngles[0]||start===glassAngles[3];
     const pause=(u<1?fitting.outgoing:glassWait())%14.7;
     const reach=settle01((pause-.8)/.88)*settle01((3.77-pause)/.82);
     // Lower the hand from the earring before stepping into the turn.
     const release=profile?.35*reach:0;
     const yaw=(at((u-release)/(1-release))-glassAngles[0]+rad)%rad+glassAngles[0];
     const i=yaw<landmarks[1]?0:yaw<landmarks[2]?1:yaw<landmarks[3]?2:3;
     const phase=i+(yaw-landmarks[i])/(landmarks[i+1]-landmarks[i]);
     if(u<release){
       dir=start===glassAngles[0]?1:-1;
       m.rise=reach*(1-settle01(u/release));m.look+=.12*m.rise
     }else if(u<1||angle===1){
       const front=phase<=2;
       dir=1;
       // A still turn starts with slack cloth and hands the boots back
       // to the profile before the body reaches its final angle.
       m.shift={phase:(front?phase:4-phase)/2,heading:(front?1:-1)*Math.sin(Math.PI*u),
         watch:false,front,rest:true,first:-26,last:5,plant:-40,entry:{wind:0},motion:0}
     }else if(angle===2){
       dir=1;m.sea=true;m.look=.07*Math.sin(clock*.87)
     }else{
       m.rise=reach;
       m.look+=.12*m.rise;
       m.glance=pause>2.18&&pause<2.57
     }
   }
   const {master}=westPier.glass(m);
   // Frame an entire stride and the furthest sweep of the silk. Keep a
   // fixed size through each cycle so the mirror never breathes with it.
   const k=running?.61:study?.64:.77;
   g.translate(210+dir*(running?15:study?32:0),524);g.scale(k*dir,k);
   g.drawImage(master,-286,-536)
 }
 g.restore()
}
function glassStand(){
 const item=fitting.slot[0],grip=weaponMode();
 if(fitting.page||item>1||item===0&&grip==='gun'||item===1&&(grip==='blade'||inFulling()))return;
 // Keep the weapon on the clear side of the cloth during the turn.
 const dir=fitting.angle>=2?-1:1;
 const {u,start}=glassPhase();
 const oldDir=start>glassAngles[1]&&start<=glassAngles[2]?-1:1;
 const side=u<.5?oldDir:dir;
 g.save();g.translate(210+98*side,518);g.scale(side,1);
 if(oldDir!==dir)g.globalAlpha=settle01(abs(2*u-1));
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const bronze=pearlBand(-26,52,['#551938','#dd8036','#ffed91','#8e4128','#582139','#ffba48','#833832']);
 g.beginPath();g.ellipse(-2,1,31,6,0,0,rad);g.fillStyle='#060523cc';g.fill();
 pearlFill('M-28 0Q-20 -6 -10 -6L-8 -14H6L9 -6Q21 -6 25 0Q0 7 -28 0Z',bronze,'#331332');
 if(item===0&&quayDagger())pearlPin('blade0',-4,-110,1.61,.16);
 else if(item===0)pearlPin(worn('saltEdge')?'blade1':'blade0',-4,-182,1.61,.275);
 else pearlPin('gun',-18,-29,-1.32,.2);
 pearlFill('M-18 -20Q-13 -10 -1 -10Q10 -10 15 -20Q13 -8 5 -7L3 -3H-7L-8 -7Q-17 -10 -18 -20Z',bronze,'#421337',1);
 gem(-2,-7,5,cold);g.restore()
}
function pearlGlass(){
 const {face,angle,study}=fitting;
 g.save();
 const arch=new Path2D('M64 530V247C64 152 130 89 208 77C286 89 352 152 352 247V530Z');
 g.fillStyle=enamel(86,444,['#071029','#172f5a','#512f62','#512f62','#050a22']);
 g.fill(arch);g.strokeStyle=ormolu(85,455);g.lineWidth=5;g.stroke(arch);
 g.save();g.clip(arch);
 const a=Object.hasOwn(art,'title')&&art.title;
 if(a?.width){
   g.globalAlpha=.84;
   const w=350,scale=w/(a.width*.412);
   const y=513-a.height*.29*scale;
   g.drawImage(a,0,a.height*.38,w/scale,a.height*.29,35,y,w,513-y);
   g.globalAlpha=1;
   const mist=g.createLinearGradient(0,80,0,y+66);
   mist.addColorStop(0,'#071029');mist.addColorStop(.5,'#213566');
   mist.addColorStop(.81,'#553570');mist.addColorStop(1,'#55357000');
   g.fillStyle=mist;g.fillRect(35,76,w,y-76+67)
 }
 shine(210,289,164,'#445dda77');
 for(let i=0;i<24;i++)star(68+(i*83)%276,536-(i*37+clock*(4+i%6))%421,i%3?1:2.6,i%2?'#807db4':'#e3bea9');
 if(study===3){
   g.fillStyle=enamel(161,368,['#056dad00','#0b6797cc','#081044fa']);g.fillRect(64,161,288,369);
   for(let i=0;i<39;i++){
     const z=(clock*(37+i%7*8)+i*41)%331;
     const x=78+(i*173%254)+Math.sin(z/25+i)*5;
     g.strokeStyle='#7be1fa99';g.lineWidth=1;
     g.beginPath();g.arc(x,526-z,1+i%4,0,rad);g.stroke()
   }
 }
 const quay=quayWear.enabled();
 const tint=(which==='silvio'?coastCuts[flags.coast||0]:quay?quayClothes:shellCuts[pearlKit()[0]]).colour;
 for(const r of [81,88,93]){
   g.strokeStyle=tint+'88';g.lineWidth=r===88?2:1;g.beginPath();g.arc(210,193,r,0,rad);g.stroke()
 }
 for(let i=0;i<24;i++){
   const a=rad*i/24;
   line(210+95*Math.cos(a),193+95*Math.sin(a),210+103*Math.cos(a),193+103*Math.sin(a),tint+'77',1.4)
 }
 g.restore();
 for(let i=0;i<3;i++){
   g.beginPath();g.ellipse(210,522+i*4,140,17,0,0,rad);
   g.fillStyle=['#c19447','#634353','#151431'][i];g.fill()
 }
 g.beginPath();g.ellipse(210,520,79,10,0,0,rad);g.fillStyle='#080518bb';g.fill();
 const p={...newPlayer(),x:210,y:524,h:371,face:study?face:1,ground:true,traces:null,
   stride:{...emptyStride(),heading:study?face:1}};
 if(livingCelia()){
   if(quay&&study!==3)westPier.glass({quayStudy:study});else livingGlass(study);
   glassStand()
 }
 else if(study)movingGlass(p,study);else driveFigure(p,mirrorPose);
 if(worn('familiar')&&art.mail)postSprite([0,1,2,1][Math.floor(clock*8)%4],face===1?110:294,175+6*Math.sin(clock*3),69);
 const flicker=clock-fitting.gleam;
 if(flicker>=0&&flicker<.46){
   g.globalAlpha=(1-flicker/.46)*.85;
   for(let i=0;i<10;i++)star(p.x+Math.sin(i*5.2)*(46+83*flicker),p.y-(i+1)*27-flicker*230,5,tint)
 }
 g.restore();
 choiceRects.push([52,115,303,419,turnGlass]);
 if(fitting.page===2){
   const next=['Walk','Run','Swim','Still'][study];
   const label=study?['','Walk','Run','Swim'][study]:['Right','Front','Back','Left'][angle];
   pix(label,210,550,2,dim);
   btn(next+(wasTouch?'':controller?' LB':' Z'),646,630,152,47,false,moveGlass,2)
 }else btn(['Right','Front','Back','Left'][angle]+'   >',210,545,183,30,false,turnGlass,2)
}
function pearlFittings(){
 if(which==='silvio'){coastFittings();return}
 const kit=pearlOptions(),i=fitting.slot[2],cut=kit[i];
 const shoulder=pearlSlots.length-1;
 const quay=quayWear.enabled(),activeCloak=wornMantle(),pearl=paintedCelia()&&!quay;
 const state=activeCloak?'Worn':pearl?'Stowed':'Pearl only';
 const emblem=(slot,v,x,y)=>{
   if(slot===shoulder){
     if(westPier.ready()){
       g.save();g.translate(x+10,y+48);g.scale(.49,.49);
       mantle.front(g,{clock});g.restore()
     }else facet(x,y,11,cold);
     return
   }
   if(quay){
     if(!slot||slot===4)wardrobeIcon('quayClothes',x,y);
     else if(slot===1)facet(x,y,11,'#d4a9f1');
     else pearlPin(slot===2?'bracelet':'sandal',x,y-(slot===2?16:8),0,.095);
     return
   }
   if(v===-1){facet(x,y,11,'#bfb7ff');return}
   g.save();g.imageSmoothingEnabled=true;
   if(slot<2)pearlPin('shell'+v+1,x,y+9,0,v>2?.111:.098);
   if(slot===2){if(v<3)pearlPin('fan'+v,x,y,0,.121);else pearlPin(v===3?'bracelet':'cuff'+v,x,y-16,0,.095)}
   if(slot===3)pearlPin(v===3?'sandal':'boot'+v,x,y-(v===3?8:13),0,.096);
   if(slot===4)pearlPin('silk'+v,x+20,y-9,0,.072);
   g.restore()
 };
 for(let j=0;j<pearlSlots.length;j++){
   const y=108+j*47,v=kit[j],active=i===j;
   if(active){
     g.fillStyle=pearlBand(403,502,['#263575','#382858','#211b40']);g.fillRect(403,y,502,45);
     g.fillStyle=gold;g.fillRect(403,y,4,45)
   }
   line(402,y+45,906,y+45,active?'#bc945c':'#353556');
   emblem(j,v,440,y+22);
   write(quay&&j===3?'Plum trousers':pearlSlots[j],473,y+24,23,active?cream:dim,'left',181);
   const label=j===shoulder?'Cormorant · '+state:quay?(j?quayClothes.parts[j-1]:quayClothes.name):v<0?'Mixed':j?shellCuts[v].parts[j-1]:shellCuts[v].name;
   const tint=j===shoulder?(activeCloak?cold:dim):quay?quayClothes.colour:v<0?cold:shellCuts[v].colour;
   write(label,891,y+24,22,tint,'right',219);
   choiceRects.push([403,y,502,46,()=>{
     if(fitting.slot[2]===j||j===shoulder&&paintedCelia()){
       fitting.slot[2]=j;cyclePearl()
     }else wardrobeSelect(2,j)
   }])
 }
 if(i===shoulder){
   const command=activeCloak?'Stow':pearl?'Wear':'Fit pearl';
   btn(pearl?(activeCloak?'Remove mantle':'Fasten mantle'):'Wear with pearl suit',654,405,347,48,true,fitCormorant,2);
   pix('The Cormorant',654,482,3,cold);
   prose(pearl?'Birdy always knew when I’d been swimming at night. I hung the silk over a copper basin. She could hear it drip.':
     'The pin fits the pearl suit. Fastening it replaces your current colours. Your gear keeps its powers.',411,528,492,20);
   mirrorButtons(command);return
 }
 for(let v=0;v<shellCuts.length;v++){
   const x=485+(v%3)*169;
   btn(['Pearl','Lion','Glass','Market','Lido','Moth'][v],x,394+39*Math.floor(v/3),154,36,!quay&&cut===v,()=>fitPearl(v),2)
 }
 const house=quay?quayClothes:shellCuts[cut];
 if(!i)btn(quayClothes.name,654,472,256,36,quay,fitQuay,2);
 else pix(quay?'Santa Liria':house?house.town:'Your own colours',654,482,3,house?.colour||gold);
 const switching=quay&&i?'The red sash is a whole outfit. Choosing a piece here fits it to the pearl suit.':'';
 prose(switching||(house?house.story:'Choose a piece above or change the whole suit at once. Every clasp fits.'),411,530,492,20);
 mirrorButtons()
}
function coastFittings(){
 const i=fitting.slot[2];
 for(let j=0;j<coastCuts.length;j++){
   const y=110+j*92,v=coastCuts[j],active=i===j;
   const worn=(flags.coast||0)===j;
   if(active){
     g.fillStyle=pearlBand(403,502,['#263575','#382858','#211b40']);g.fillRect(403,y,502,90);
     g.fillStyle=gold;g.fillRect(403,y,4,90)
   }
   line(402,y+90,906,y+90,active?'#bc945c':'#353556');
   {
     g.save();g.imageSmoothingEnabled=true;
     pearlPin('coast'+j+1,458,y+64,0,j===2?.143:.17);
     g.restore()
   }
   write(v.name,515,y+32,26,v.colour,'left',255);
   write(v.town,515,y+63,19,dim,'left');
   if(worn)pix('Worn',888,y+38,2,cream,'right');
   choiceRects.push([403,y,502,89,()=>{wardrobeSelect(2,j);fitPearl(j)}])
 }
 const v=coastCuts[i];
 pix(v.name,654,423,3,v.colour);
 prose(v.story,411,479,492,22);
 mirrorButtons()
}
function mirrorButtons(command='Change'){
 write('These fittings keep the powers of your gear.',654,603,19,dim,'center',483);
 btn('Turn'+(wasTouch?'':' X'),480,630,151,47,false,turnGlass,2);
 btn(command+(wasTouch?'':controller?' A':' E'),822,630,174,47,true,cyclePearl,2)
}
