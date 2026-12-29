// Coordinates in the source sheets. Register to the soles and centre of mass,
// except for the two wall poses, which register to the fingertips instead.
// [anchor x, baseline y, height of the same figure standing at this scale]
const sneakPoses={
 celia:[
  [175,330,303],[563,330,301],[892,330,300],[1261,330,298],
  [180,695,292],[543,695,293],[999,679,285],[1347,696,287],
  [180,1041,290],[504,1043,296],[890,1044,298],[1265,1045,300]
 ],
 silvio:[
  [162,313,317],[536,308,315],[873,309,315],[1249,309,315],
  [176,683,323],[527,680,324],[991,659,317],[1362,686,317],
  [179,1042,323],[515,1042,326],[892,1042,323],[1278,1042,325]
 ]
};
// Extended limbs spill beyond the nominal 362px cells.
const sneakColumns=[0,339,723,1072,1448];
function drawSneak(p,state,phase=0,face=1){
 const pic=which==='silvio'?art.sneakSilvio:art.sneakCelia;
 if(!pic?.width)return;
 let frame;
 if(state==='sneak'){
  frame=Math.floor((phase-Math.floor(phase))*4)
 }else if(state==='grab'){
  frame=phase<.16?8:phase<.42?9:phase<.72?10:11
 }else if(state==='cling'){
  frame=p.vy>55?7:6
 }else{
  frame=T%4.4<3.15?4:5
 }
 const [ax,ay,basis]=sneakPoses[which][frame];
 const k=(p.h||147)/basis,col=frame%4,sy=(frame>>2)*362;
 const sx=sneakColumns[col],sw=sneakColumns[col+1]-sx;
 g.save();g.imageSmoothingEnabled=false;
 g.translate(Math.round(p.x),Math.round(p.y));
 if(face<0)g.scale(-1,1);
 if(state==='cling')g.translate(34,0);
 g.drawImage(pic,sx,sy,sw,362,(sx-ax)*k,(sy-ay)*k,sw*k,362*k);
 if(which==='silvio')drawSneakGlass(frame,ax,ay,k,p.h||147);
 g.restore()
}

// Silvio wears the glass dome on dry land. Keep the glass clear of his eyes.
const sneakGlassCentres=[
 [256,159],[638,158],[980,153],[1349,154],
 [248,515],[583,489],[903,419],[1284,478],
 [225,815],[590,826],[938,825],[1257,808]
];
let sneakRim;
function drawSneakGlass(frame,ax,ay,k,h){
 if(!sneakRim){
  sneakRim=document.createElement('canvas');sneakRim.width=sneakRim.height=43;
  const d=sneakRim.getContext('2d');
  for(let x=-21;x<=21;x++)for(let y=-21;y<=21;y++){
   const r=Math.hypot(x,y);
   if(r>21)continue;
   if(r>20)d.fillStyle=x+y<0?'#e7ffff':'#93daffbd';
   else if(r>18)d.fillStyle='#a4dfff50';
   else if(x<-6&&y<-9&&r>15&&r<17)d.fillStyle='#edfffa';
   else if(x+y<-5)d.fillStyle='#a2ecff19';
   else continue;
   d.fillRect(x+21,y+21,1,1)
  }
 }
 const [hx,hy]=sneakGlassCentres[frame],r=Math.round(21*h/147);
 const x=Math.round((hx-ax)*k),y=Math.round((hy-ay)*k);
 g.drawImage(sneakRim,x-r,y-r,r*2+1,r*2+1);
 g.fillStyle='#d3f8ff';
 g.fillRect(x+12,y+12-Math.floor(T*7)%16,2,2);
 g.fillRect(x+15,y+6-Math.floor(T*7)%16,1,1)
}
