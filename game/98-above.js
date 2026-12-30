// The sight line down from the tower ends at this stair. The spyglass
// draws the street performers again from their actual watch positions.
function plazaSteps(h){
 const a=h.high.amparo;
 if(a.at==='azul')drawAmparo(a.x,632,a.face,a.act,a.walk);
 if(place==='azul'&&hero.y>451){
   // Suspended from the painted stair rail. It faces the street below.
   for(const x of [1511,1571])line(x,363,x,411,'#401732',4);
   g.save();g.translate(1541,407);g.rotate(.034*Math.sin(T*2));
   cartouche(-47,-2,94,39,false,'#e6a941');pix('AIRE',0,11,2,cream);
   g.restore()
 }
}
function highChart(h){
 const b=h.high;

 for(const x of [448,512])line(x,177,x,441,'#815f59',2);
 const spots=[['Plaza','Cobbler'],['First','Oranges'],['Line','Nina'],['Roses','Chapel'],['Ship','Shutters'],['Glass','Relay']];
 for(const [i,[west,east]] of spots.entries()){
   const y=440-i*52;
   line(392,y,568,y,'#72688a',1);
   for(const e of [0,1]){
     const x=e?658:302;
     const here=place==='relay'?i===5&&e:abs(hero.y-highStops[i])<128&&(hero.x>807)===!!e;
     cartouche(x-91,y-19,182,38,here);
     pix(e?east:west,x,y-7,2,here?cream:dim)
   }
 }
 const s=highStops.findIndex(stop=>stop<=b.y);
 const level=s?s-1+(highStops[s-1]-b.y)/(highStops[s-1]-highStops[s]):0;
 const y=440-level*52;
 cartouche(448,y-12,64,24,true);pix(hasLift(b)?'ON':'OFF',480,y-7,2,hasLift(b)?cold:red);
 write(highTask(h),480,498,23,cream,'center',790)
}
function highFlame(x,y,on,r=65){
 line(x-4,y,x+4,y,'#260f19',16);line(x-3,y,x+3,y,cream,12);
 if(!on)return;
 const k=Math.sin(T*13+x)*1.4;
 shine(x,y-14,r+k,'#ff7d2973');
 poly([[x-4,y-7],[x+1+k,y-27],[x+4,y-9],[x,y-5]],'#ffbc52');
 shine(x,y-12,12,'#fff6bd');line(x,y-8,x+k,y-15,'#ffffcb',3)
}
function highLine(b){
 const t=T*2.7,v=clamp((T-(b.lineAt??-1))/.55,0,1);
 const slide=settle01(b.sheet?v:1-v);
 let x=257,y=991;
 for(let i=1;i<=32;i++){
   const u=i/32,p=257+378*u,q=991+27*Math.sin(u*3.14)+2*Math.sin(u*6+t);
   line(x,y,p,q,'#302336',3);line(x,y-1,p,q-1,'#efc493',1);x=p;y=q
 }
 g.save();g.translate(426-139*slide,1014-13*slide);
 for(let i=0;i<52;i++){
   const k=i/52,w=Math.sin(k*14+t)*5;
   const l=2*i,m=8*Math.sin(t+k*3);
   line(l,4+w*.55,l+m,81+w,'rgba(62,28,55,.9)',4);
   line(l,3+w*.5,l+m,78+w,enamel(0,89,['#ffdac2','#e7c6cd','#8a73a7']),2.6);
   line(l+m,67+w,l+m,70+w,'#ba5e79',2.5)
 }
 for(const x of [5,93])line(x,-6,x,10,'#a07536',5);
 g.restore()
}
function paintHeights(h){
 const b=h.high;
 g.save();g.translate(-leftEdge(),-scrollYpx);g.imageSmoothingEnabled=true;
 g.drawImage(art.heights,0,0,1629,2172);
 // Two carved shop canopies built from the same masonry and brackets as
 // the upper galleries. Short enough to keep either door unobstructed.
 for(const x of [389,1066]){
   g.save();g.translate(x,1640);
   const hue=x<700?'#3053a0':'#962749';
   for(const u of [7,162]){
     line(u,0,u,100,'#261833',9);
     line(u-2,0,u-2,97,'#ae723f',2);
     g.strokeStyle='#31203a';g.lineWidth=5;g.beginPath();g.arc(u===7?u+51:u-51,58,52,u===7?Math.PI:rad*.75,u===7?rad*.75:rad);g.stroke()
   }
   for(let i=0;i<11;i++){
     const x=i*16-3,u=x+8;
     g.fillStyle=i%2?enamel(0,57,['#ffcb98','#a56360','#f5b875']):enamel(0,57,[hue,'#311332',hue]);
     g.beginPath();g.moveTo(x,3);g.lineTo(x+17,3);g.lineTo(x+17,39);g.quadraticCurveTo(u,56,x,39);g.fill();
     line(x,39,x+16,39,'#ffcc84',2);line(x,5,x,37,'#160e264d',1)
   }
   line(-8,3,177,3,'#361830',10);line(-8,0,177,0,ormolu(-4,8),7);g.restore();
   shine(x+94,1690,118,b.loss===4?'#ffb1376e':'#ff8b2c2a')
 }
 const glaze=g.createLinearGradient(0,0,0,2172);
 glaze.addColorStop(0,'#14094818');glaze.addColorStop(.54,'#080d4c3a');glaze.addColorStop(1,'#12063445');
 g.fillStyle=glaze;g.fillRect(0,0,1629,2172);
 // The light in the shop stays on once the daughter goes back to work.
 for(const [x,y] of [[362,245],[1181,183],[1274,799],[473,770],[1235,1052],[1570,1545],[1419,1624]]){
   const r=x===1419&&b.loss===4?181:x===1235?132:82;
   shine(x,y,r+Math.sin(T*4+x)*4,'#ff973f54')
 }
 const dusk=wardDusk(h);
 g.save();g.globalAlpha=.06+dusk*.17;g.fillStyle='#130631';g.fillRect(0,0,1629,2172);g.restore();
 for(let i=0;i<43;i++){
   const x=571+((i*79)%486),y=i*227%1032;
   if(y<scrollYpx-20||y>scrollYpx+740)continue;
   const light=Math.sin(i*25+T*1.43);
   if(light>.2){g.fillStyle=light>.87?'#fff2c8':'#a7e4ff9e';g.fillRect(x,y,2,2)}
 }
 // Reflections in the narrow strip of sea. No water plane up here.
 for(let j=0;j<35;j++){
   const x=637+j*71%315,y=1420+j*17%103;
   line(x,y,x+4+Math.sin(x+T*2.2)*4,y,j%4?'#e7cfa460':'#6de9fa9a',1.5)
 }
 for(const [x,y] of [[33,255],[1596,0]]){
   line(x,y,x,1840,'#120c25',14);line(x-1,y,x-1,1840,'#874543',9);
   line(x-2,y,x-2,1840,'#ffb260',2);
   for(let i=y;i<1819;i+=110){
     line(x-9,i,x+9,i,'#281532',11);line(x-8,i-3,x+8,i-3,'#e4ac66',2)
   }
 }
 // The narrow kitchen at the top of the west stack keeps late hours.
 const lamplight=clamp((h.t-84)/5,0,1)*clamp((145-h.t)/4,0,1);
 if(lamplight){
   g.save();g.globalAlpha=.73*lamplight;g.fillStyle='#141235';g.fillRect(327,183,83,99);g.restore()
 }
 const lit=b.loss===0||b.loss===1;
 if(lit){
   const x=1232+Math.sin(T*.85)*15;
   g.fillStyle='#221129d1';g.beginPath();g.ellipse(x,1031,12,16,-.22,0,rad);g.fill();
   poly([[x-24,1093],[x-20,1054],[x-8,1040],[x+7,1040],[x+20,1060],[x+20,1094]],'#241127da');
   const a=1137+Math.sin(T*3)*3;
   shine(a,1088,48,'#ffa4397a');highFlame(a,1101,true)
 }
 highFlame(1403,865,b.saint,103);
 if(b.saint)for(let i=1;i<9;i++){
   const q=T*.67+i,u=1403+Math.cos(q*2+i)*43,v=812-64*Math.sin(q);
   line(u,v,u+4,v-2*Math.sin(T*19+i),cream,2);shine(u,v,7,'#ecc896a1')
 }
 highLine(b);
 if(b.sheet)g.drawImage(art.keepsakes,690,650,453,490,456,1062,55,60);
 if(!shipWhole(b))g.drawImage(art.keepsakes,2,630,622,618,95,358,160,150);
 else shine(193,435,114,'#75f3f072');
 for(const y of highStops){
   const x=y===1424?1002:y===1152?971:944;
   if(y-114>scrollYpx+720||y<scrollYpx)continue;
   line(x,y,x,y-89,'#2a1429',10);line(x-2,y,x-2,y-87,'#ca864e',2);
   cartouche(x-18,y-100,36,42,false);facet(x,y-79,11,hasLift(b)?'#58f8cc':'#ef4d40');
   if(b.y===y)shine(x,y-78,33,'#eff57166')
 }
 if(b.loss===4){
   shine(1214,1741,155,'#ffac4888');shine(1225,1844,84,'#ffd86a69');
   highFlame(1284,1817,true)
 }else{
   castShade(1289,1840,62);
   g.drawImage(art.keepsakes,643,120,547,481,1248,1776,86,60);
   line(1244,1831,1338,1831,ormolu(1827,9),9);
   line(1246,1837,1337,1837,'#31142a',5)
 }
 // Two soft beams on the upper door match the relay's jewel colours.
 if(h.dance)lampString(h,2,552,1515,547,60,14);
 airDoor(164,1814,210,-1);airDoor(1378,346,192,1);
 if(b.loss<3)waitBelow(475,1848);
 if(b.sheet||b.passage){
   for(let j=0;j<6;j++){
     line(553+j*9,1143-j*10,595+j*9,1143-j*10,'#1f1936',11);
     line(553+j*9,1139-j*10,595+j*9,1139-j*10,'#f6c283',2)
   }
   shine(612,1091,74,'#feba617c')
 }
 paintHighCar(b.y,hasLift(b),b.loss===2,abs(b.speed)>.1);
 g.restore()
}
// The edge nearest the latch draws in first. The narrow fan of light
// on the flags leads to the threshold even in a classic-width view.
function airDoor(x,y,height,dir){
 const u=settle01(clamp(1-dist(hero.x-x,hero.y-y)/201,0,1));
 if(!u)return;
 g.save();g.translate(x,y);g.scale(dir,1);g.globalAlpha=u;
 const w=34*u;
 const beam=g.createLinearGradient(0,0,0,-height);
 beam.addColorStop(0,'#ffcf73');beam.addColorStop(.7,'#eb8236');beam.addColorStop(1,'#361837');
 poly([[0,-height],[w,-height+8],[w,-1],[0,0]],beam);
 line(w+2,-height+10,w+2,-1,'#31152a',6);
 line(w,-height+11,w,-1,'#ffe193',2);
 for(let i=0;i<5;i++)line(0,-12-7*i,w,-12-7*i,'#a15332',4);
 poly([[0,0],[w,0],[w*2,53],[-46,53]],enamel(0,53,['#ffd46eae','#ffad2e00']));
 shine(w/2,-47,127,'#ffad385d');g.restore()
}
function laundryBalcony(b){
 const t=T*2.4;
 for(let i=0;i<26;i++){
   const y=x=>156+19*Math.sin(x*.12)+Math.sin(t+.2*x);
   line(1555+11*i,y(i),1566+11*i,y(i+1),'#502042',2)
 }
 if(b.passage){
   shine(1767,235,87,'#ffd353a1');
   for(const x of [1792,1807,1822])line(x,176,x-5,201,'#e89963',3);
   return
 }
 for(let i=0;i<5;i++){
   g.save();g.translate(1602+38*i,156+18*Math.sin((4+i*3.4)*.12));
   g.rotate(.12*Math.sin(t+i*.6));
   const u=i<3?29:14;
   g.fillStyle=enamel(0,40,i%2?['#d6385d','#fa936c','#cb3163']:['#faf2b9','#ddc7c5','#a792c4']);
   g.fillRect(0,0,u,39);
   if(i>=3)g.fillRect(6,32,18,10);
   line(1,-4,2,8,'#b97938',4);
   g.restore()
 }
}
