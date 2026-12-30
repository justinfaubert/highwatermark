// The vents sit directly over the rock on either side of the two falls.
// The string beds share their abscissae with the gold filaments in the atlas.
const windHarps=[
 {x:10043,y:-527,w:430,vent:9580,base:628,sx:14,sw:458,root:193,cut:848,
  strings:[[216,406],[248,389],[276,385],[307,377],[337,361]],name:'Heron'},
 {x:11260,y:-989,w:456,vent:10700,base:415,sx:515,sw:477,root:693,cut:892,
  strings:[[612,412],[635,397],[658,385],[846,387],[870,395],[893,416]],name:'Scallop'},
 {x:12633,y:-1433,w:466,vent:12140,base:405,sx:1036,sw:490,root:1222,cut:804,
  strings:[[1189,277],[1213,260],[1238,239],[1262,225],[1285,230],[1308,240],[1332,257],[1355,263],[1380,275]],name:'Sun'}
];
for(const h of windHarps)woodRoad.push([h.x-h.w/2,h.x+h.w/2,h.y,'stone']);
Object.assign(fieldNotes,{
 heron:['The white heron','I thought it was Father whistling on the way home from work. He was never home that early.','The west pipe is plated with salt on the inside. The birds come up here for it.'],
 scallop:['The ear','Two children fit comfortably in the shell. The taller one has to stand in the rain.','At noon a man comes out with a ladder to scrape the weather off the strings.'],
 sunHarp:['The sun','There is a photograph of the town in the little glass box. There are fields where our street is.','I put my ear to the glass. A great crowd, standing perfectly still, all breathing in.'],
 reed:['The wind harps','The reed trembles when I run. On the way down I fired at my own shadow and left it on the ground.','The key to the east gallery was on a bit of wire, hooked over the sun where anyone could take it.']
});
function windStrength(p){
 if(p.x<9370||p.vine||p.grip||p.washBack)return 0;
 for(const h of windHarps){
   const dx=abs(p.x-h.vent);
   if(dx<181&&p.y<=h.base+8&&p.y>h.y-60)
     return settle01((181-dx)/94)*settle01((p.y-h.y+60)/187)
 }
 return 0
}
function takeSaltwind(p,hor,ver,dt){
 const lean=ver<0&&!p.wet&&!p.dash&&!p.hurt&&!p.toll&&!p.attack;
 const force=lean?windStrength(p):0;
 // The plume spreads out at the crown. Leaning into either shoulder
 // trades lift for distance. A late turn can still ride the spill.
 let spill=0;
 if(lean&&hor&&!p.ground&&!p.vine&&!p.grip&&!p.washBack&&p.x>9260){
   for(const h of windHarps){
     const x=abs(p.x-h.vent),y=h.y-p.y;
     if(x>316||y< -36||y>320)continue;
     spill=settle01((316-x)/154)*settle01((y+36)/84)*settle01((320-y)/86);
     p.vx=lerp(p.vx,hor*685,1-Math.exp(-13*dt*spill));
     if(p.vy>0)p.vy=lerp(p.vy,0,1-Math.exp(-17*dt*spill));
     break
   }
 }
 const loaded=Math.max(p.vy<0?force:0,spill);
 p.liftPose=lerp(p.liftPose||0,loaded,1-Math.exp(-dt*(loaded?22:14)));
 if(!force)return;
 // The player can leave at any height. Keep the last increment of thrust
 // as ordinary velocity so momentum carries over the rim of the gallery.
 if(p.ground&&force>.38){p.ground=false;p.vy=-394;p.grace=p.buffer=0}
 if(p.ground)return;
 p.vy=Math.max(-936,p.vy-dt*force*(p.vy>0?7450:4910));
 if(p.vy<-545&&force>.6){
   p.turnUsed=false;
   if(hor)p.vx=lerp(p.vx,hor*632,1-Math.exp(-8*dt))
 }
 if(!hor)p.vx*=Math.exp(-dt*13*force)
}
const harpNotes=['heron','scallop','sunHarp'];
function harpPlaces(near){
 for(const [i,h] of windHarps.entries()){
   if(abs(hero.x-h.x)>840||abs(hero.y-h.y)>525)continue;
   if(i===2&&flags.reed){
     near(h.x+185,h.y-65,'East stair','eastStair',()=>arrive('roofs',148,1100),true,74,74)
   }
   const mask=1<<i,tuned=flags.harps&mask;
   near(h.x,h.y-65,(tuned?'Play ':'Sound ')+h.name,'wire'+i,()=>{
     flags.harps=(flags.harps||0)|mask;
     recordNote(harpNotes[i]);
     flags.lastHarp=i;flags.struckAt=T;
     SFX.play('windHarp',{index:i});
     ring(h.x,h.y-100,114,cream,.5);
     if(flags.harps===7&&!flags.reed){
       flags.reed=true;recordNote('reed');prize('Storm reed');
       hint('East stair open. Fire a charged shot in flight to ride its kick.',5);
     }else if(!tuned){
       const names=windHarps.filter((_,n)=>!(flags.harps&(1<<n))).map(v=>v.name);
       hint('Still silent     '+names.join('   /   '),3.2)
     }
   },true,134,78)
 }
}
function reedIcon(x,y,k){
 g.save();g.translate(x,y);g.scale(k,k);g.rotate(.54);
 for(let i=-1;i<=1;i++){
   const u=i*7,v=10-abs(i)*5;
   line(u,11,u,-v-3,'#170e35',8);
   line(u,10,u,-v-2,'#a35532',6);line(u-1,9,u-1,-v-1,'#ffcf66',3);
   line(u-2,-v,u+2,-v,cream,2);line(u-1,-v+2,u+1,-v+2,ink,2)
 }
 line(-12,4,12,4,'#170e35',5);line(-12,3,12,3,cold,2);gem(0,4,5,gold);g.restore()
}
function paintWindHarps(left,right){
 const top=forestTop(),bottom=top+H/forestZoom();
 for(const [i,h] of windHarps.entries()){
   if(h.x-281>right||h.x+281<left||h.y-631>bottom)continue;
   const k=h.w/h.sw,cap=789;
   const tuned=flags.harps&(1<<i),q=flags.lastHarp===i?T-flags.struckAt:100;
   const decay=q<4?Math.exp(-q*1.2):0,alpha=tuned?.63:.34;
   g.save();g.translate(h.x,h.y);g.scale(k,k);
   // An old weathered shaft behind the tree line, cut from the neck of
   // this particular capital. Fade out into the spray well below the deck.
   const feet=(723-h.y)/k,half=[49,51,52][i],pitch=[85,76,82][i];
   for(let v=cap-643;v<feet;v+=pitch){
     if(h.y+(v+pitch)*k<top||h.y+v*k>bottom)continue;
     g.globalAlpha=.94*(1-settle01((v-160)/1240));
     g.drawImage(art.harps,h.root,h.cut,half*2,pitch,-half,v,2*half,pitch+1)
   }
   g.globalAlpha=1;
   if(h.y+160>top){
     shine(0,-202,321,tuned?'#ffba482e':'#60aaff21');
     g.drawImage(art.harps,h.sx,0,h.sw,cap,-h.sw/2,-642,h.sw,cap);
     for(const [n,[a,b]] of h.strings.entries()){
       const x=a-h.sx-h.sw/2,y=b-642;
       const move=decay*7*Math.sin(T*43+n*1.5);
       const c=(q*1.6+n*.17)%1;
       const v=lerp(-16,y,c),u=x+move*Math.sin(c*Math.PI);
       g.globalAlpha=alpha+.29*decay;
       line(x,y,u,v,'#ffeba3',1.6);line(u,v,x,-14,'#fcf8c4',1.6);
       if(tuned&&n%2===0||decay>.02){
         g.globalAlpha=Math.sin(c*Math.PI);shine(u,v,17+decay*24,'#ffc53cbc');star(u,v,2+3*decay,cream)
       }
     }
     g.globalAlpha=1;
     if(tuned){shine(0,44,45,'#ffaa2859');reedIcon(0,43,1.18)}
     if(i===2&&flags.reed){
       galleryLatch(193,0)
     }
   }
   g.restore()
 }
}
function paintGusts(left,right){
 const top=forestTop(),bottom=top+H/forestZoom();
 for(const [i,h] of windHarps.entries()){
   if(h.vent-208>right||h.vent+208<left||h.y-209>bottom)continue;
   const r=h.base-h.y+100;
   g.save();g.translate(h.vent,h.base);
   const active=held('up')&&abs(hero.x-h.vent)<176&&windStrength(hero)>.08;
   const light=g.createLinearGradient(-146,0,146,0);
   light.addColorStop(0,'#86efda00');light.addColorStop(.5,active?'#90fee440':'#70f5ea1c');light.addColorStop(1,'#68dfec00');
   g.fillStyle=light;g.fillRect(-146,-r+115,292,r-115);
   for(let j=0;j<4;j++){
     const c=(T*.45+j/4)%1,u=12*Math.sin(c*12+i),v=-8-c*356;
     g.globalAlpha=Math.sin(c*Math.PI)*.76;
     for(const d of [-1,1]){
       const a=31*d;
       line(u,v,u+a,v+13,'#02364b',6);
       line(u,v,u+a,v+13,'#75f5ef',3)
     }
     star(u,v,5,cream)
   }
   // A broken fringe of bubbles and flat gold leaves makes the edge and
   // vertical speed visible before the first time a runner steps into it.
   for(let n=0;n<136;n++){
     const seed=n*15.847+3*i,phase=(n*.618+T*(.17+(n%7)*.032))%1;
     const v=-phase*r;if(v+h.base<top-24||v+h.base>bottom+24)continue;
     const angle=seed+T*(1.3+((n%6)*.27)),s=Math.sin(angle);
     const u=s*(37+n%8*14)+18*Math.cos(phase*9+T*.74);
     g.globalAlpha=Math.min(1,phase*14,(1-phase)*6)*(.57+.24*Math.cos(seed)+(active?.19:0));
     if(n%4){
       const c=n%3?'#81e7ed':'#e7ffff';
       line(u,v,u+Math.cos(angle)*3,v+(active?28:6)+n%15,c,n%2?1.5:2.5)
     }else{
       const a=7+5*s,b=Math.cos(angle)*10;
       poly([[u-a,v-b],[u+4,v-5],[u+a,v+b],[u-5,v+5]],n%8?'#f6943f':'#f9e479');
       line(u-a,v-b,u+a,v+b,cream,2)
     }
   }
   // Bracts peel away to both sides where the plume spills over.
   for(let j=0;j<22;j++){
     const c=(T*.81+j*.407+i*.27)%1,side=j%2?1:-1;
     const x=side*(c*c*279+Math.sin(j*28)*58);
     const y=100-r+118-335*c+94*c**4+38*Math.cos(j*21);
     const l=side*(1+5*c),v=8*(1-c);
     g.globalAlpha=.82*Math.sin(c*Math.PI);
     poly([[x-l,y+v],[x-2,y-2],[x+l,y-v],[x+2,y+2]],j%3?'#c7faff':gold);
     line(x-l,y+v,x+l,y-v,cream,1.3)
   }
   g.globalAlpha=1;shine(0,-14,132,'#5fbbee88');
   for(let n=-2;n<=2;n++){
     const u=n*29,v=-13+Math.abs(n)*5;
     line(u,v,u,v+22,ink,19);line(u,v,u,v+22,'#bc753f',16);
     line(u-4,v,u-4,v+21,'#ffdf7d',4);
     line(u-11,v,u+11,v,'#4b2c4e',11);line(u-10,v-3,u+10,v-3,gold,4);
     line(u-6,v-5,u+6,v-5,'#061637',2)
   }
   g.restore()
 }
}


// The high road opens both ways. The red markers face the three people
// working on the roofs who can hear the signal over the noise of the bay.
function galleryLatch(x,y,d=1){
 g.save();g.translate(x,y);g.scale(d,1);
 for(let i=0;i<6;i++){
   const u=-23+i*14,v=-4-i*9;
   line(u,v,u,v-48,'#260d32',6);line(u,v,u,v-48,'#dda053',3);
   g.fillStyle='#251843';g.fillRect(u-5,v,22,-8);
   g.fillStyle=cream;g.fillRect(u-5,v-9,22,3);
   line(u-2,v-48,u+14,v-58,gold,4)
 }
 line(49,-51,49,-126,'#582746',9);line(48,-51,48,-126,'#ffb959',4);
 gem(49,-129,9,gold);
 for(let n=0;n<16;n++){
   const t=n/16,u=48-4*n,v=-113+t*9+Math.sin(T*4-t*6.6)*5*t;
   line(u,v,u,v+27-17*t**3,'#931948',5);line(u,v,u,v+7,'#ff7646',5);
   if(n===5||n===6)line(u,v+11,u,v+18,cream,4)
 }
 g.restore()
}
function airMantle(p,m,near,far,hand,other){
 const sil=which==='silvio',lift=settle01((p.liftPose||0)),a=T*5;
 const u=Math.sin(a),v=Math.sin(a-1.15);
 climbSpine(m,5,-134+u*3,-.085+.054*v,-.48+.051*u,lift);
 placeLimb(m,near,false,true,m.hx+24+u*6,m.hy+103+v*9,.72,lift);
 placeLimb(m,far,true,true,m.hx-27+5*v,m.hy+125+4*u,.91,lift);
 placeLimb(m,hand,false,false,m.sx+(sil?45:65)+u*5,m.sy+(sil?-46:-52)+v*7,0,lift);
 placeLimb(m,other,true,false,2*m.core-m.sx-(sil?54:76),m.sy+(sil?54:28)+u*4,0,lift);
 m.s={...m.s,steel:0,wind:Math.min(1,m.s.wind+.6*lift)}
}
function paintRising(p){
 if(!(p.liftPose>.004)||!inWood()||p.vine||p.grip||p.dash||p.attack||p.fire||p.charging||p.hurt||p.ground||p.tuck)return false;
 return driveFigure(p,airMantle)
}
