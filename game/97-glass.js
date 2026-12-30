// The enamel and lining are freely replaceable. The functional parts keep
// their provenance and powers when Nera moves them to a different mount.
const coastCuts=[
 {name:'Service coat',town:'Miramar',colour:'#ffda8d',story:'They charged us a month for the coat. On my way out I cut the brass buttons off every spare in the press.'},
 {name:'West Pier',town:'Santa Liria',colour:'#ff9979',story:'I wash this shirt in the basin at the head of the pier. An hour in the rigging and it smells of tar again.'},
 {name:'The Last Ship',town:'The Lido',colour:'#71f6de',story:'There was a dance at the end of every voyage. I had a ship sewn on the back, so she would know which man to follow.'}
];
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
 if(slot===0)kit.fill(index);else kit[slot-1]=index;
 if(kit.some(i=>i))flags.enamel=kit;else delete flags.enamel;
 fitting.gleam=clock;beep('shop')
}
function cyclePearl(d=1){
 if(which==='silvio'){
   const i=fitting.slot[2];
   fitPearl(i===(flags.coast||0)?(i+d+3)%3:i);return
 }
 const current=pearlOptions()[fitting.slot[2]],n=shellCuts.length;
 fitPearl((current<0?(d>0?0:n-1):current+d+n)%n)
}
function moveGlass(){
 fitting.study=(fitting.study+1)%4;
 beep('move')
}
function turnGlass(){
 if(fitting.study){
   fitting.face=-fitting.face;fitting.angle=fitting.face===1?0:3;
   beep('move');return
 }
 // Circle the model. Pass through each shoulder with the far foot
 // lifting first. Keep a quick second press responsive.
 fitting.turned=clock;
 fitting.angle=[1,3,0,2][fitting.angle];
 fitting.face=fitting.angle===3?-1:1;
 beep('move')
}
function mirrorPose(p,m,near,far,hand,other){
 const grip=weaponMode(),item=fitting.page===0?fitting.slot[0]:-1;
 const blade=item===0&&grip!=='gun',gun=item===1&&grip!=='blade'&&!inFulling();
 const show=blade||gun,theta=fitting.angle;
 const step=clamp((clock-(fitting.turned??-2))/.39,0,1);
 const pivot=Math.sin(Math.PI*step);
 const gather=settle01(step/.47)*(1-settle01((step-.52)/.48));
 const front=theta===1||theta===2,back=theta===2;
 const breath=Math.sin(clock*2.3),sil=which==='silvio';
 const sway=(sil?0:Math.sin(clock*1.56)*1.42)-3.3*pivot;
 const eye=settle01((Math.sin(clock*.785)-.53)/.41);
 m.mirror=true;m.loose=!show;
 m.yaw=front?back?-1.56:1.49:sil?.17:.69;
 if(!sil)m.glance=front?Math.sin(m.yaw):.62+.23*eye;
 // The hips and the head counter the turn. Open the hands away from the
 // armour and plant the weight over the far foot when showing a cut.
 climbSpine(m,sil?3:(front?6:0)+sway,(sil?-154:-156)+.51*breath+3*pivot,front?-.09:sil?-.064:-.032,-.11+.024*breath+.038*eye,1);
 m.neckX+=(front?0:sil?3:1)-sway*.74;
 if(sil&&front&&!flags.coast)m.turn=.5;
 m.s={...m.s,steel:blade?1:0,ribbon:p.face*(.735+breath*.052),curls:p.face*.99};
 const wide=front?1:0;
 placeLimb(m,near,false,true,front?(sil?33:23):17,-22,0,1);
 placeLimb(m,far,true,true,front?(sil?-33:-15):-24,-22,0,1);
 if(!sil&&!front){
   // The front leg carries the load. The far knee softens, leaving
   // the back heel low and the two feet well apart in silhouette.
   near[0]=m.hx+8;near[2]=14+sway*.49;near[3]=-87;
   far[0]=m.hx-3;far[2]=-6+sway*.47;far[3]=-87
 }
 if(front){
   near[0]=m.hx+9;far[0]=m.hx-9;
   near[2]=near[0]+(sil?11:3);far[2]=far[0]-(sil?11:7);
   far[8]=-1;near[8]=1
 }
 const arm=(target,x,y,u,v,sign)=>{
   const [kx,ky]=hinge(x,y,u,v,43,42,sign);
   target.splice(0,6,x,y,kx,ky,u,v)
 };
 const half=sil?27:19;
 arm(other,m.core+(front?half:sil?14:17),m.sy+3,front?(sil?44:32):32,-128+2*breath,-1);
 const x=m.core-(front?half:sil?12:18);
 if(gun){
   const a=-1.27+.012*breath,ux=40,uy=-181;
   m.barrel={x:ux+87*Math.cos(a)+10*Math.sin(a),y:uy+87*Math.sin(a)-10*Math.cos(a),angle:a};
   arm(hand,x,m.sy,ux,uy,-1)
 }else if(blade){
   arm(hand,x,m.sy,40,-158+breath,-1);hand[6]=1.37
 }else if(sil)arm(hand,x,m.sy+3,-30-wide*13,-128+breath,1);
 else{
   const ease=back?0:settle01(.51+.85*Math.cos(.97*clock));
   const v=lerp(-127,-154,ease)+breath;
   arm(hand,x,m.sy+4,lerp(-30-wide*8,-18,ease)+sway,v,-1)
 }
 // Let the hem lag the change of direction, then settle past rest.
 // The wrist stays at its contact point on a drawn weapon.
 if(step<1){
   const arc=Math.sin(rad*step),lag=Math.sin(step*3.6)*pivot;
   m.s.curls-=p.face*(.49*lag+.09*arc);m.s.ribbon-=p.face*.59*lag;
   m.nod+=.14*pivot;
   const toe=theta===1||theta===0?near:far;
   toe[4]+=10*arc;toe[5]-=9*gather;
   toe[2]+=11*gather;toe[3]-=3*pivot;toe[6]+=.28*gather;
   if(!show){hand[2]-=4*arc;hand[4]+=9*arc;hand[5]-=5*pivot}
 }
 m.frontGlass=front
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
 const tint=(which==='silvio'?coastCuts[flags.coast||0]:shellCuts[pearlKit()[0]]).colour;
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
 const p={...newPlayer(),x:face===1?217:196,y:524,h:371,face,ground:true,traces:null,
   stride:{...emptyStride(),heading:face}};
 if(study)movingGlass(p,study);else driveFigure(p,mirrorPose);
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
 const partNames=['Full suit','Body','Arms','Legs and boots','Waist silk'];
 const emblem=(slot,v,x,y)=>{
   if(v===-1){facet(x,y,11,'#bfb7ff');return}
   g.save();g.imageSmoothingEnabled=true;
   if(slot<2)pearlPin('shell'+v+1,x,y+9,0,v>2?.111:.098);
   if(slot===2){if(v<3)pearlPin('fan'+v,x,y,0,.121);else pearlPin(v===3?'bracelet':'cuff'+v,x,y-16,0,.095)}
   if(slot===3)pearlPin(v===3?'sandal':'boot'+v,x,y-(v===3?8:13),0,.096);
   if(slot===4)pearlPin('silk'+v,x+20,y-9,0,.072);
   g.restore()
 };
 for(let j=0;j<5;j++){
   const y=108+j*56,v=kit[j],active=i===j;
   if(active){
     g.fillStyle=pearlBand(403,502,['#263575','#382858','#211b40']);g.fillRect(403,y,502,53);
     g.fillStyle=gold;g.fillRect(403,y,4,53)
   }
   line(402,y+53,906,y+53,active?'#bc945c':'#353556');
   emblem(j,v,440,y+26);
   write(partNames[j],473,y+28,23,active?cream:dim,'left',206);
   write(v<0?'Mixed':j?shellCuts[v].parts[j-1]:shellCuts[v].name,891,y+27,22,v<0?cold:shellCuts[v].colour,'right',198);
   choiceRects.push([403,y,502,54,()=>{if(fitting.slot[2]===j)cyclePearl();else wardrobeSelect(2,j)}])
 }
 for(let v=0;v<shellCuts.length;v++){
   const x=485+(v%3)*169;
   btn(['Pearl','Lion','Glass','Market','Lido','Moth'][v],x,394+39*Math.floor(v/3),154,36,cut===v,()=>fitPearl(v),2)
 }
 const house=shellCuts[cut];
 pix(house?house.town:'Your own colours',654,482,3,house?.colour||gold);
 prose(house?house.story:'Choose a piece above or change the whole suit at once. Every clasp fits.',411,528,492,20);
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
   if(!j)compassRose(458,y+45,.74);
   else{
     g.save();g.imageSmoothingEnabled=true;
     pearlPin('coast'+j+1,458,y+64,0,j===1?.17:.143);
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
function mirrorButtons(){
 write('These fittings keep the powers of your gear.',654,603,19,dim,'center',483);
 btn('Turn'+(wasTouch?'':' X'),480,630,151,47,false,turnGlass,2);
 btn('Change'+(wasTouch?'':controller?' A':' E'),822,630,174,47,true,cyclePearl,2)
}
