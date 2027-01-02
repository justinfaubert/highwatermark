// Celia • one set of fittings, from the 147px runner to the dressing glass.
// Source rectangles, then registration point (local to the cropped image).
// Keep the master proportions. One uniform scale at each attachment.
const pearlArt={
 fist:['Limbs',955,482,310,314,172,172],
 hand:['Limbs',535,455,280,423,76,57],back:['Limbs',1341,448,425,432,219,380],
 profile:['Heads',4,6,560,522,305,473],quarter:['Heads',614,6,631,535,320,475],
 direct:['Heads',0,562,588,572,323,508],wave:['Heads',580,560,674,600,610,104],
 blade0:['Arms',0,113,725,217,101,117],blade1:['Arms',0,469,727,223,101,119],
 gun:['Arms',0,821,684,325,104,174],
 silk0:['Arms',610,111,644,303,581,51],silk1:['Arms',607,457,647,309,584,46],
 silk2:['Arms',606,831,648,319,585,46]
};
for(let i=0;i<3;i++){
 const row=i*418;
 for(let view=0;view<3;view++){
   const left=418*view;
   pearlArt['shell'+i+view]=['Plate',left+58,row+1,312,415,view===0?158:151,299]
 }
 const top=[68,474,858][i],bottom=[373,787,1208][i];
 pearlArt['fan'+i]=['Trim',3,top,342,bottom-top,183,(bottom-top)*.59];
 pearlArt['cuff'+i]=['Trim',352,row+21,244,374,127,18];
 pearlArt['boot'+i]=['Trim',630,row,229,407,126,65];
 pearlArt['toe'+i]=['Trim',875,row+122,379,251,99,88]
}
// The four angles are indexed by shoulder orientation. The hips share a
// pivot under the clasp. A low-cut blouse has a different neck line.
for(let i=0;i<3;i++){
 const row=i*418;
 pearlArt['shell'+i+3]=['Turn',476,row+1,304,415,145,294];
 pearlArt['shell'+i+4]=['Turn',890,row+1,303,415,151,294];
 const j=i+3;
 for(const [v,col] of [0,2,3,1].entries()){
   pearlArt['shell'+j+v]=['Holiday',col*362+26,i*362+4,307,354,[158,155,155,154][v],259]
 }
 const cloth=[0,417,818][i];
 pearlArt['silk'+j]=['Hem',0,cloth,686,404, [634,646,625][i],[118,73,82][i]];
 pearlArt['cuff'+j]=['Hem',702,cloth,143,404,[91,78,69][i],[66,41,61][i]];
 pearlArt['boot'+j]=['Hem',863,cloth,161,404,84,[64,51,50][i]];
 pearlArt['toe'+j]=['Hem',1027,cloth+200,224,197,[71,60,56][i],[65,62,61][i]]
}
for(let i=0;i<4;i++)pearlArt['thigh'+i]=['Dance',87+443*i,0,293,442,154,83];
Object.assign(pearlArt,{
 frill:['Holiday',426,61,109,85,61,43],
 upper:['Dance',91,453,269,420,142,84],
 bracelet:['Dance',535,453,238,428,109,32],
 calf:['Dance',978,449,225,431,121,32],
 sandal:['Dance',1340,564,416,298,111,83]
});
const pearlLayers=new Map();
function pearlLayer(id,far){
 const key=id+(far?'_':'');
 if(pearlLayers.has(key))return pearlLayers.get(key);
 const [sheet,x,y,w,h,u,v]=pearlArt[id],img=art[sheet.startsWith('silvio')?sheet:'nereid'+sheet];
 // Mip the cut once to keep the gold line work steady during small rotations.
 const k=id.startsWith('blade')||id.startsWith('silk')||id==='gun'?.64:id.startsWith('shell')||id==='wave'?.75:.36;
 const c=document.createElement('canvas');
 c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);
 const ctx=c.getContext('2d');ctx.scale(k,k);
 // The two streamers and the tip of the blade sit in the same gutter.
 const trim=d=>ctx.fill(new Path2D(d));
 ctx.imageSmoothingQuality='high';ctx.drawImage(img,x,y,w,h,0,0,w,h);
 ctx.globalCompositeOperation='destination-out';
 if(id==='calf'||id==='upper'){
   // Ease the junction into the joint without a hard top edge.
   const edge=ctx.createLinearGradient(0,0,0,id==='calf'?81:59);
   edge.addColorStop(0,'#000');edge.addColorStop(1,'#0000');
   ctx.fillStyle=edge;ctx.fillRect(0,0,w,83)
 }
 if(id==='frill')trim('M0 0H109V27L72 9Q20 11 0 67ZM0 50L12 67Q66 92 109 71V85H0Z');
 if(id==='wave')trim('M0 0H22V420L0 475Z');
 if(id==='direct')trim('M588 485V572H566Z');
 if(id==='blade0')trim('M610 152H725V217H600Z');
 if(id==='blade1')trim('M610 165H727V223H600Z');
 if(id==='gun')trim('M601 200L684 169V325H601Z');
 if(/^silk[012]$/.test(id))trim('M0 0H123V146L0 182Z');
 if(far){ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#180e4091';ctx.fillRect(0,0,w,h)}
 const layer={c,u:u*k,v:v*k,k};pearlLayers.set(key,layer);return layer
}
function pearlPin(id,x,y,angle,scale,flip=1,far=false){
 const a=pearlLayer(id,far);
 if(!scale||!flip)return;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(flip*scale/a.k,scale/a.k);
 g.drawImage(a.c,-a.u,-a.v);g.restore()
}
const dressed=()=>!oldExposures;
const pearlHouse=[0,0,0,0];
const pearlKit=()=>flags.enamel??pearlHouse;
const pearlMetals=['#fff6cc','#ffac36','#55ffff'];
const pearlInk=['#231636','#260d23','#0e2333','#452633','#480c22','#170f2d'];
function pearlFill(d,c,edge,w=2){
 const p=new Path2D(d);
 if(edge){g.strokeStyle=edge;g.lineWidth=w;g.lineJoin='round';g.stroke(p)}
 g.fillStyle=c;g.fill(p)
}
function pearlBand(x,w,colors){
 const a=g.createLinearGradient(x,0,x+w,0);
 colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
}
// Sculpt the exposed limbs between the pieces of plate. Distinct taper
// from the flexor to the joint keeps the elbow clear of the bracer.
function pearlSkin(far){
 if(far)return pearlBand(-12,24,['#371636','#722641','#aa5343','#d17c54','#97483d']);
 return pearlBand(-10,20,['#5b1833','#a84032','#e57841','#ffb963','#ffdd9b','#d86334'])
}
function pearlBone(x,y,u,v,len,draw){
 const a=Math.atan2(x-u,v-y),d=dist(u-x,v-y);
 g.save();g.translate(x,y);g.rotate(a);g.scale(1,d/len);draw();g.restore();
 return a
}
function pearlLeg(leg,far,i){
 const [x,y,kx,ky,u,v,angle,,profile=1]=leg;
 const rim=pearlInk[i],bare=i===3;
 g.save();
 if(profile<0){g.translate(2*x,0);g.scale(-1,1)}
 const knee=profile<0?2*x-kx:kx,ankle=profile<0?2*x-u:u;
 const a=Math.atan2(x-knee,ky-y);
 const l=dist(x-knee,ky-y);
 const thigh=[0,1,2,0,1,3][i];
 const edge=bare?'#994832':rim;
 if(!bare)rivet(knee,ky,8.6,edge);
 pearlPin('thigh'+thigh,x,y,a+.093,clamp(l/341,.164,.204),1,far);
 const b=pearlBone(knee,ky,ankle,v,65,()=>{
   if(bare)pearlFill('M-7 0Q-3 -5 7 -3L5 64H-5Z',pearlSkin(far));
   else pearlFill('M-8 -1Q0 -10 8 0L6 66Q0 73 -6 64C-6 49 -13 30 -8 -1Z',edge,edge)
 });
 if(leg[9]&&i!==4)turnedGreave(i===5?4:i,leg,knee,ky,b,far);
 else if(bare)pearlPin('calf',knee,ky+1.9,b,.171,1,far);
 else pearlPin('boot'+i,knee,ky,b,i>=4?.191:.181,1,far);
 if(worn('scale'))pearlPin('fan2',knee,ky,a,.054,1,far);
 const lift=flags.boots||flags.spurs;
 g.save();g.translate(ankle,v);g.rotate(angle);
 if(leg[9]){turnedSole(i,leg[9]<0,far);g.restore();g.restore();return}
 rivet(0,0,bare?5:6,bare?'#c57849':rim);
 if(lift){
   g.save();g.translate(-5,5);g.scale(i>2?.68:.88,i>2?.68:.88);
   pearlFill('M-2 -1Q-12 -5 -19 -13Q-18 -6 -14 -4L-18 -6Q-17 -1 -11 0L-14 1Q-10 5 -3 4Z',far?'#935138':'#d48527',rim,1.8);
   line(-15,-8,-5,0,far?'#b66542':cream,1.4);
   line(-13,-3,-6,1,far?'#a15828':'#ffc264',1.3);
   rivet(-4,1,3,rim);rivet(-4,1,2,far?gold:cream);g.restore()
 }
 if(bare)pearlPin('sandal',0,0,0,.116,1,far);
 else pearlPin('toe'+i,0,0,0,i===4?.166:i===5?.158:.129,1,far);
 if(worn('cork')||worn('felt')){
   line(-9,20,30,20,rim,5);
   line(-8,20,29,20,worn('cork')?'#73efdf':'#8b92e0',3)
 }
 g.restore();g.restore()
}

function pearlHand(x,y,angle,far,free){
 if(free)pearlPin('hand',x,y,angle+.31,.051,1,far);
 else pearlPin('fist',x,y,angle+.25,.058,1,far)
}
function pearlArm(arm,far,i,free,view){
 const [x,y,kx,ky,u,v]=arm;
 const a=Math.atan2(x-kx,ky-y);
 const length=dist(x-kx,ky-y);
 // Roll the shoulder a little way under the neckline. The elbow can
 // flex without exposing an empty socket under a raised arm.
 const t=length/44;
 rivet(kx,ky,5.7,far?'#874139':'#c57239');
 pearlPin('upper',x-3*Math.sin(a),y+3*Math.cos(a),a-.099,clamp(.119*t,.109,.129),1,far);
 const b=pearlBone(kx,ky,u,v,43,()=>{
   pearlFill('M-5 3Q0 -5 5 2Q9 11 4 43H-4L-6 13Z',pearlSkin(far),null)
 });
 if(i===3)pearlPin('bracelet',kx,ky,b+.124,.114,1,far);
 else if(i<3)pearlPin('cuff'+i,kx-Math.sin(b),ky+Math.cos(b),b,.101,1,far);
 else pearlPin('cuff'+i,kx,ky-1,b-(i===4?.16:.151),i===4?.165:.17,1,far);
 if(!far&&worn('cuff')){
   g.save();g.translate(kx,ky);g.rotate(b);
   for(let i=0;i<4;i++)line(-7,31+i*2,6,31+i*2,i%2?'#6e9aff':'#e5faff',2.2);
   g.restore()
 }
 const sign=Math.cos(view)<0?-1:1;
 if(soundingCuff.active())soundingCuff.grip(g,kx,ky,u,v,1,far,free);
 if(i<3)pearlPin('fan'+i,x,y-1,clamp(a,-1.2,1.2)*.47,.083,sign,far);
 if(free&&arm[8])pearlPin('openPalm',u,v,b+.068,.057,1,far);
 else pearlHand(u,v,b+(free?.17:0),far,free)
}
function pearlBarrel(aim){
   const {x,y,angle,charge,recoil}=aim;
   g.save();g.translate(x,y);g.scale(aim.mirrorSign||1,1);g.rotate(angle);
   pearlPin('gun',-87,10,0,.155);
   if(worn('spring'))for(let k=0;k<4;k++)line(-63+4*k,-10,-68+4*k,3,gold,2.4);
   if(worn('round'))rivet(-54,11,4,'#ffcb22');
   if(charge||recoil){
     shine(-2,-1,19+19*(charge||recoil),charge?'#88edffa6':'#ff9537aa');
     star(-2,0,6+8*(charge||recoil),cream)
   }
   g.restore()
}
function pearlWeapon(p,m,arm,time){
 if(m.barrel)return paintBarrel(m.barrel,false);
 if(m.s.steel>.025){
   if(inFulling()){silkEdge(p,m,arm);return}
   g.save();g.translate(arm[4],arm[5]);g.scale(m.sideways,1);g.rotate(arm[6]);
   g.globalAlpha*=clamp(1.35*m.s.steel,0,1);
   const n=bladeLength(p);
   pearlPin(worn('saltEdge')?'blade1':'blade0',0,0,0,n/612);
   if(worn('saber')){
     line(31,2,n*.84,0,'#ffdc81',2.5);
     star(29,2,6+Math.sin(5*time),cream)
   }
   g.restore()
 }
}
function pearlHead(m,f,z,t){
 const {neckX:x,neckY:y}=m;
 const direct=z>.87,quarter=z>.31,back=z<-.73;
 const name=direct?'direct':quarter?'quarter':'profile';
 const n=f*(m.nod+.116);
 g.save();g.translate(x-1.5*f,y+7);g.rotate(n);g.scale(f,1);
 if(back){
   pearlPin('turnBack',0,-2,0,.116);
 }else if(z<-.33){
   pearlPin('turnAway',0,-2,0,.122);
 }else{
   if(m.quiet&&quarter&&!direct)pearlPin('turnQuiet',1,0,0,.114);
   else pearlPin(name,direct?0:3,0,0,direct?.081:quarter?.084:.089);
   const sx=direct?-14:quarter?-11:2;
   g.scale(.905,.905);
   const iris=direct?[[-9.3,-23,7],[9.2,-23,7]]:quarter?[[11,-21,7],[20,-21,2.4]]:[[16.9,-20.7,6]];
   // A double blink during the rare quiet moments. The far brow
   // disappears behind the nose when she looks down the pier.
   const phase=t%8.31;
   const blink=settle01((.079-Math.min(abs(phase-2.7),abs(phase-7),abs(phase-7.29)))/.04);
   if(blink>.01&&!m.quiet){
     g.save();g.globalAlpha*=blink;
     for(const [ex,ey,w] of iris){
       g.fillStyle='#b35d3b';g.beginPath();g.ellipse(ex,ey,w*.49,1.46,0,0,rad);g.fill();
       line(ex-w*.48,ey-.37,ex,ey+.86,'#230f25',1.12);line(ex,ey+.86,ex+w*.5,ey+.21,'#39122a',.92)
     }
     g.restore()
   }
   // A pearl below the sun disc trails the turn. Its short arc is
   // reversed by buoyancy during a dive.
   const lag=Math.sin(t*3.7)*.14+.31*m.roll+.49*m.s.kick;
   const angle=(m.swim?1.98:0)+lag-n;
   const pearl=pin=>{
     const u=pin-6*Math.sin(angle),v=-7+6*Math.cos(angle);
     line(pin,-7,u,v,'#c9863d',1.1);rivet(u,v,2.2,'#792e30');rivet(u-.25,v-.45,1.55,'#ffdd9e')
   };
   pearl(sx);if(direct)pearl(-sx);
   const glow=Math.max(0,Math.sin(t*2.2))**24;
   if(glow>.1){g.globalAlpha*=glow;line(sx-3,-7,sx+3,-7,'#fff7bf',1);line(sx,-11,sx,-3,'#fffee3',1.1)}
 }
 g.restore()
}
function pearlDress(m,i,view,f){
 const {neckX:x,neckY:y,hx,hy}=m;
 const a=Math.atan2(x-hx,hy-y);
 g.save();g.translate(hx,hy);g.rotate(a);g.scale(f,1);
 const ny=-dist(x-hx,y-hy);
 const skin=pearlSkin(false);
 pearlFill('M-8 '+(ny-12)+'H7L8 -72L17 -60H-21L-9 -75Z',skin,'#391431',2);
 pearlFill('M-8 '+(ny-7)+'L6 '+(ny-3)+'L-8 '+(ny+9)+'Z','#a64b29');
 const key='shell'+i+(i>2&&view===4?2:view);
 pearlPin(key,view===0?-1:0,1,0,i>2?.285:.238);
 if(worn('kitePin'))pilotPin(-6,-44,.78);
 if(worn('knot')){
   pearlFill('M-12 5L-4 26L-12 21L-17 35L-20 3Z','#0061c8','#151b4c');
   gem(-14,3,6,cold)
 }
 if(worn('reed'))reedIcon(9,0,.62);
 if(worn('pelican'))gem(9,-14,6,'#ff2823');
 g.restore()
}
// The belt carries the sheathed weapon below the sash. Its direction
// changes with the leg on the draw side, independent of the ribcage.
function pearlScabbard(p,m,f,leg){
 if(m.swim||m.mirror||m.barrel||inFulling()||m.s.steel>.65)return;
 const gun=weaponMode()==='gun';
 const fold=clamp((leg[0]-leg[2])/73,-.2,.46);
 g.save();g.translate(m.hx-13*f,m.hy-2);g.scale(f,1);
 if(gun){
   pearlPin('gun',-12,2,1.42,.091,1,true)
 }else{
   g.rotate(lerp(-1.49,-.51+.15*m.advance-.5*fold,abs(m.sideways)));
   g.globalAlpha*=1-Math.min(1,m.s.steel*1.54);
   pearlFill('M0 -5L-54 -6Q-92 -3 -111 -9Q-109 -1 -101 1Q-62 9 0 5Z','#331322','#110e25',3);
   for(const x of [-104,-61,-55,-11])line(x,-5,x,4,gold,2.5);
   line(2,0,25,0,'#361535',8);line(2,0,25,0,'#cd5b31',4);
   line(0,-10,0,10,'#37112a',6);line(0,-10,0,10,gold,3);rivet(25,0,4,gold)
 }
 g.restore()
}
function drawNereid(p,m,near,far,hand,other,pose){
 const sounding=p===hero&&!m.mirror&&worn('tideglass')&&pinFittedGlass(p,m,hand);
 g.imageSmoothingQuality='medium';
 const [shell,armour,boots,silk]=pearlKit();
 const {s,neckX:x,neckY:y,hx,hy,view,yaw}=m;
 const time=m.mirror?clock:T;
 const z=Math.sin(yaw),f=Math.cos(yaw)<0?-1:1;
 const panel=z<-.8?2:z<-.34?4:z>.87?1:z>.32?3:0;
 const speed=clamp(s.wind,0,1);
 const hair=p.face*(s.curls??p.face);
 const air=m.swim?1:clamp(speed*.52+m.advance*(.32+.36*m.run)+.3*s.air,0,1);
 const dir=hair<0?-1:1;
 const loose=m.loose??((!pose||pose===peanutPose&&arc.liria.paws.kind==='hand'||pose===softStepPose||pose===airMantle||pose===lianaPose&&!p.vine)&&!p.attack&&s.steel<.08&&s.visitor<.1);
 const ribbon=p.face*(s.ribbon??p.face);
 const side=ribbon<0?-1:1;
 const rise=m.swim?.37+(abs(ribbon)-1.25)*.45:clamp(-1+.56*abs(ribbon)+.47*air-.22*s.fall,-1.15,.29);
 const fan=rise+(m.billow||0)+.062*Math.sin(time*4.8-.72);
 const trainX=hx-(silk===3?12:16)*(m.glassFacing??1)*Math.cos(view);
 const wave=m.swim?.62+(abs(hair)-1.3)*.42:-.51+(m.billow||0)*.39+.66*air+.28*(abs(hair)-.8)-.22*s.fall;
 const tide=Math.sin(time*4.8)+.48*Math.sin(time*7.6+1.7);
 // Looser locks are tethered under the crown. The tips lag the stroke.
 pearlPin('wave',x-6*f,y-28,(wave-.21+.067*tide)*dir,.135,dir);
 pearlPin('wave',x-4*f,y-24,(wave+.055*tide)*dir,.149+.026*air,dir);
 const silkScale=[.94,.94,.94,.62,1.05,.94][silk];
 if(silk<3)pearlPin('silk'+silk,trainX,hy-3,(fan-.24)*side,.145,side,true);
 pearlLeg(far,!m.frontGlass,boots);
 if(!m.frontGlass)pearlArm(other,true,armour,loose,view);
 pearlScabbard(p,m,f,far);
 rivet(hx,hy,18,pearlInk[shell]);
 pearlLeg(near,false,boots);
 pearlDress(m,shell,panel,f);
 const lay=silk>2?-.32*(1-air):0;
 pearlPin('silk'+silk,trainX,hy-5,(fan+lay)*side,.20*silkScale,side);
 pearlHead(m,m.lookDir??f,m.glance??z,time);
 if(flags.bell&&armour<3){
   const cx=hand[0],cy=hand[1];
   pearlPin('fan'+armour,cx,cy-3,0,.094,f,true)
 }
 pearlWeapon(p,m,hand,time);
 if(m.frontGlass)outsideArm(pearlArm,other,false,armour,true,0);
 outsideArm(pearlArm,hand,false,armour,loose&&!sounding,m.frontGlass?0:view);
 if(shell===3&&armour===3&&panel!==2){
   // The linen ruffle lies over the arm, including when pointing a pistol.
   const dx=hand[0],dy=hand[1],a=Math.atan2(dx-hand[2],hand[3]-dy);
   g.save();g.translate(dx,dy);g.rotate(a*.64);
   pearlPin('frill',0,5,0,.276,1);
   if(m.frontGlass){g.restore();g.save();g.translate(other[0],other[1]);pearlPin('frill',0,5,0,.276,-1)}
   g.restore()
 }
 if(flags.bell){
   const x=hand[0]+3*f,y=hand[1]-2;
   rivet(x,y,7.1,'#240e32');rivet(x,y,6,'#ffcc70');rivet(x,y,4.8,'#174172');
   rivet(x,y,3.5,(p.power??0)>99?'#91fffe':'#3b82af');
   if((p.power??0)>99)shine(x,y,13,'#2cd8ff73')
 }
}

// The short actions used to cut away to the older character sheet.
// Their joints use the same hip and wrist coordinates as the long actions.
function pearlAction(p){
 if(!dressed()||p.wet)return false;
 if(p.dash||p.hurt||p.toll||p.climb||p.bind)return driveFigure(p,pearlAccent);
 if(p.sneak&&p.ground&&!p.attack)return driveFigure(p,softStepPose);
 return false
}
function pearlStand(p){
 return dressed()&&driveFigure(p)
}
function pearlWake(o){
 if(o.wet||!dressed(o.hero))return false;
 return driveFigure({...hero,...o,stride:o.train||hero.stride,attack:0,dash:.163*(1-o.progress),traces:null},pearlAccent)
}
function pearlAccent(p,m,near,far,hand,other){
 const move=(l,back,leg,x,y,a=0)=>placeLimb(m,l,back,leg,x,y,a,1);
 const action=(u,v,s,n)=>climbSpine(m,u,v,s,n,1);
 m.s={...m.s,steel:0};
 if(p.hurt){
   const q=clamp(p.hurt/.21,0,1),j=q*(1+.48*Math.sin(rad*q));
   action(-14*j,m.hy+25*j,-.48*j,-.31*j);
   move(hand,false,false,22,m.hy-43);move(other,true,false,65,m.hy-17);
   move(near,false,true,38,-22);move(far,true,true,-54,-25,.33)
 }else if(p.climb){
   const turn=Math.sin(p.walk*7),press=Math.cos(p.walk*7);
   action(0,-141,.21,-.18);m.yaw=-1.34;
   for(const [leg,arm,b] of [[near,hand,false],[far,other,true]]){
     const d=b?1:-1;
     move(arm,b,false,22+12*d*press,-241-36*d*turn);
     move(leg,b,true,19+14*d*press,-54+34*d*turn,.33)
   }
 }else if(p.bind){
   action(-3,-116,.32,.11);move(hand,false,false,83,-154);move(other,true,false,77,-190);
   move(near,false,true,43,-22);move(far,true,true,-61,-26,.42)
 }else if(p.toll){
   const a=settle01((.64-p.toll)/.21);
   action(0,-126-15*a,-.18*a,-.58*a);
   move(hand,false,false,-19-58*a,-188-68*a);move(other,true,false,38+29*a,-192-71*a);
   move(near,false,true,47,-22);move(far,true,true,-51,-22);
   m.loose=true
 }else{
   const q=clamp(1-p.dash/.163,0,1),arc=Math.sin(q*Math.PI);
   action(-8,-123+21*arc,.61+.32*arc,-.03);m.s.wind=1;
   move(near,false,true,61-39*q,-24-17*q,.03);
   move(far,true,true,-101+27*q,-44-17*arc,.83);
   move(hand,false,false,-46,m.hy-14);move(other,true,false,107,m.hy-44);
   m.loose=true
 }
}

// She puts two fingers to her earring when the wire sounds. After the
// proof lamp, she anticipates the second pull. No extra dialogue flag.
function pearlListen(p,m,hand,other){
 const quiet=settle01(((p.gait?.still||0)-.18)/.59);
 const idle=(p.gait?.still||0)%13.5;
 const signal=onDock()&&abs(p.x-563)<318;
 const heard=signal&&arc.journey?.home?.six?.proof;
 const cycle=signal?T%8.4:place==='sixth'?T%6:idle;
 const start=signal?(heard?.79:1.36):place==='sixth'?.14:9.38;
 const u=cycle-start;
 const habit=settle01(u/.51)*settle01((1.58-u)/.61)*quiet;
 const glance=settle01((idle-2)/.56)*settle01((5.1-idle)/.71)*quiet;
 if(quiet<.001)return;
 // The line of travel stays readable even as the weight settles onto
 // the trailing foot. Leave the front shoulder open to the quay.
 m.yaw+=quiet*(.72+.13*glance);
 m.glance=.56*quiet+.31*glance+.18*habit;
 m.hx-=quiet*3;m.neckY+=quiet*2;
 m.neckX+=quiet*(2+2*glance);
 m.sx-=quiet*9;
 m.sy+=quiet*4;
 m.nod+=quiet*.052;
 m.nod+=habit*.25-.036*glance;
 m.quiet=habit>.91&&m.glance<.86;
 const w=quiet*(1-m.advance);
 // Settle onto the trailing foot and let the wrist slip behind the hip.
 const tension=glance*.74+.18*quiet;
 // Watch the quay out of the corner of the eye and take the strain off
 // the belt with the little finger, leaving both weapon hands available.
 const rest=settle01((idle-3.1)/.82)*settle01((7.2-idle)/.76)*(1-habit);
 placeLimb(m,hand,false,false,-25-6*tension,m.hy+26-6*tension,0,w);
 if(rest>0)placeLimb(m,hand,false,false,-18,m.hy-5+2*Math.sin(2.5*T),0,w*rest);
 placeLimb(m,other,true,false,30+5*tension,m.hy+22+3*tension,0,w);
 if(habit>0){
   const x=m.neckX+5,y=m.neckY+6;
   placeLimb(m,hand,false,false,x+22*(1-habit),y,0,habit)
 }
}
