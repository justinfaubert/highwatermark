// The mirrors turn in counterphase. A broken fan of wet light travels
// across the floor before each heel. There is no full-frame flash.
function lidoMirrors(h,b){
 const cycle=b*rad/16,accent=.5+.5*Math.cos(rad*b);
 const night=g.createLinearGradient(0,0,0,720);
 night.addColorStop(0,'#24105925');night.addColorStop(.42,'#15063b10');
 night.addColorStop(.72,'#06022549');night.addColorStop(1,'#14062062');
 g.fillStyle=night;g.fillRect(0,0,1600,720);
 g.save();g.globalCompositeOperation='lighter';
 const red=Math.sin(cycle*.5);
 for(const side of [-1,1]){
   const base=800+side*511;
   const swing=side*Math.sin(cycle+.38*side);
   const color=(side<0)===(red>0)?'#ff435d':'#31d3ff';
   for(let i=-1;i<=1;i++){
     const x=base+i*25,delta=side*(-488+210*i)+swing*(h.dance?490:225);
     const u=x+delta,v=550+(i+2)*16;
     const w=i?59:124;
     const beam=g.createLinearGradient(x,-3,u,v);
     beam.addColorStop(0,color+'5d');beam.addColorStop(.69,color+'2d');beam.addColorStop(1,color+'09');
     g.globalAlpha=(h.dance?.84:.45)*(.68+.32*accent)*(.14+.86*Math.min(1,abs(red)*6));
     poly([[x-13,0],[x+13,0],[u+w,v],[u-w,v]],beam);
     g.save();g.translate(u,v);g.scale(1,.16);shine(0,0,w*1.6,color+'84');g.restore()
   }
 }
 // Red and green footlights run along the rail of the bandstand.
 const spin=b*.49;
 for(let j=0;j<=28;j++){
   const x=542+j*18.4,a=Math.cos(spin*2+j*.38)**6,r=9+14*a;
   g.globalAlpha=.31+.64*a;shine(x,477,r,j%3?'#ff631397':'#45dcff6e');
   g.fillStyle='#fffccc';g.fillRect(x-2,475,4,3)
 }
 g.globalAlpha=.68+.24*accent;
 shine(823,172,104+accent*28,'#4ce7f538');
 for(let j=0;j<23;j++){
   const a=j*.39-.3,r=9+12*a;
   const x=823+r*Math.cos(a),y=171+r*.92*Math.sin(a);
   const z=Math.max(0,Math.cos(.49*j-.71*b))**5;
   if(z>.16)shine(x,y,12+20*z,'#ffb62166')
 }
 for(let i=0;i<66;i++){
   const k=Math.sin(b*.39+i*52.61),u=(i*143.26+28*k)%1550;
   const y=(i*387+T*(4+i%8))%487;
   if(k>0){g.globalAlpha=.6*k;g.fillStyle=i%2?'#ffffce':'#86e9ff';g.fillRect(u,y,2,2)}
 }
 g.restore()
}

// Coordinates are measured per sheet. Anchor the support foot, leave the
// skirt free. A short reflection ends below the players' toes.
function lidoCel(img,i,x,y,k,heel,sole,reflection=.15){
 const u=i%4*362,v=Math.floor(i/4)*362;
 const blit=()=>g.drawImage(img,u,v,362,362,-heel,-sole,362,362);
 g.save();g.translate(x,y);
 g.save();g.scale(k,-.57*k);g.globalAlpha=reflection;blit();g.restore();
 castShade(0,0,k*106);g.scale(k,k);blit();g.restore()
}
function lidoCompany(h,b){
 const watch=T%11.8,m=watch<6?0:watch<6.43?3:watch<9.3?1:watch<9.7?3:2;
 lidoCel(art.lidoMen,m,274,579,.438,[191,190,193,188][m],359);
 if(h.lidoNight.deal!=='out'){
   const f=[4,4,4,4,4,4,4,4,5,6,6,5,7,7,7,4][Math.floor(T*6)%16];
   lidoCel(art.lidoMen,f,1143,566,.397,[177,174,181,181][f-4],357)
 }else{
   // An empty stool marks the room after the captain has been put out.
   g.save();g.translate(1130,563);castShade(0,0,23);
   for(const d of [-1,1]){
     line(12*d,-50,17*d,-3,'#100b20',6);
     line(11*d,-49,16*d,-3,'#aa5736',2);
     line(10*d,-47,13*d,-10,'#f1b44e',1)
   }
   line(-15,-20,15,-20,'#170a1d',6);line(-14,-20,14,-20,'#ae6134',2);
   for(const [y,color] of [[-49,'#110719'],[-52,'#c9753c'],[-53,'#65172e'],[-56,'#ad233c']]){
     g.fillStyle=color;g.beginPath();g.ellipse(0,y,19,5,0,0,rad);g.fill()
   }
   line(-14,-58,-4,-60,'#ff9367',2);g.restore()
 }
 const shake=[8,8,8,8,8,8,9,9,10,11,10,11,10,11,9,8][Math.floor(b*2)%16];
 lidoCel(art.lidoMen,shake,1425,563,.377,186,357);
 // Four counts crossing, four turning, four unwinding, four in a low dip.
 const phrase=[0,0,1,1,2,3,2,0,11,4,5,6,7,6,5,4,11,0,1,1,3,2,0,11,10,8,9,9,8,10,11,0];
 const i=phrase[Math.floor(b*2)%32],swing=Math.sin(rad*b/16);
 const x=892+34*swing,y=583;
 const heel=[183,166,194,175,158,151,145,158,193,209,202,192][i];
 const sole=i<4?343:i<8?341:342;
 g.save();g.translate(x,y);g.scale(1,.21);
 shine(0,0,132,'#ff4d5773');g.restore();
 lidoCel(art.lidoDuet,i,x,y,.445,heel,sole,.20)
}
function paintLido(h){
 const b=Math.max(0,lidoBeat());
 g.save();g.translate(-leftEdge(),0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.drawImage(art.lido,0,0,1600,720);
 lidoMirrors(h,b);lidoGallery();porter.drummer(h,b);lidoCompany(h,b);lidoHeelPlates(h,b);lidoLookingGlass(h);g.restore()
}

// One bottle between two ratings. At the other end of the room the old
// officer points out the ship he thinks he knows. His guest never looks.
function lidoGallery(){
 const sprites=art.lidoTables;
 const glass=[0,0,1,1,2,2,1,0,0,0,1,3,3,3,0,0][Math.floor(T*1.21)%16];
 const bottle=[0,0,1,1,1,0,2,2,3,3,3,2][Math.floor(T*1.74)%12];
 for(const [x,y,i,row] of [[406,543,glass,1],[1289,522,bottle,0]]){
   const k=row?.301:.288,origin=Math.round(i*443.5);
   g.save();g.translate(x,y);
   castShade(0,0,70);
   g.scale(k,k);g.globalAlpha=.95;
   g.drawImage(sprites,origin,row*444,443,443,-222,row?-418:-433,443,443);
   if(row)shine(-8,-245,52+3*Math.sin(T*11),'#ffb50096');
   g.restore()
 }
}
