// The Cisterns. Four paintings under Calle Lucero and the plaza, laid west
// to east on the same ruler as the streets above. Each painting is a room
// drawn at 1:1 and never panned, so its plinths, boat and grates are the
// ground. Water stands where each painting shows it, stepping down east.
// Ways in and out: the grate under the orange tree in Calle Lucero, the
// daylight grate in the plaza, the culvert to the Arsenal water, and the
// pump ladder up to the Lido.
const cisternPlan={
 cisternRoots:{name:'The Orange Roots',s:700,
   ground:[[856,962,624],[1326,1432,619],[1552,1646,611]]},
 cisternLight:{name:'The Cisterns',s:597,
   ground:[[152,272,572],[718,834,566],[914,1080,610],[1108,1422,602],[1558,1668,574]]},
 cisternFlood:{name:'The Flood Aisle',s:600,
   ground:[[118,376,597],[912,1138,597],[0,1774,745],[1206,1462,548],[1518,1774,522]]},
 cisternPump:{name:'The Brass Main',s:740,
   ground:[[476,618,653],[726,866,684],[1062,1256,690],[1288,1374,640]]}
};
const cisternOrder=Object.keys(cisternPlan),cisternTall=887;
for(const [id,{name,s,ground}] of Object.entries(cisternPlan)){
 rooms[id]={name,wide:1774,height:cisternTall,floor:875,s,ledges:[],
   platforms:[[0,1774,875],...ground]};
 arcRooms[id]=true
}
const inCistern=(id=place)=>Object.hasOwn(cisternPlan,id);
function cisternCamera(dt=0){
 const focusX=hero.x-480+clamp(hero.vx*.22,-135,135);
 trackX=clamp(dt?lerp(trackX,focusX,1-Math.exp(-7.8*dt)):focusX,0,span()-W);cam=snap(trackX);
 // Keep the waterline low in the frame, so the vault reads above it.
 const want=hero.y-(hero.wet?400:455);
 trackY=clamp(dt?lerp(trackY,want,1-Math.exp(-dt*6)):want,0,cisternTall-H);
 scrollYpx=snap(trackY)
}
function paintCistern(){
 const img=art[place];
 g.fillStyle='#050b10';g.fillRect(0,0,frameWidth(),H);
 if(!img)return;
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 g.drawImage(img,-leftEdge(),-scrollYpx);
 if(place==='cisternFlood')cisternCatwalks();
 g.imageSmoothingEnabled=smooth;
 cisternLife()
}
// Two hanging catwalks from the cistern kit carry a walker over the
// culvert mouth to the pump hall. Fall in and the current wins.
const cisternKitCuts={grate:[636,204,263,104],chain:[707,552,120,432]};
function cisternCatwalks(){
 const kit=art.cisternKit;if(!kit)return;
 const l=leftEdge(),[gx,gy,gw,gh]=cisternKitCuts.grate,[cx,cy,cw,ch]=cisternKitCuts.chain;
 for(const [x,y] of [[1206,548],[1518,522]]){
   for(const e of [x+30,x+gw-30]){
     g.drawImage(kit,cx+38,cy,44,ch-60,e-22-l,y-ch+64-scrollYpx,44,ch-60)
   }
   g.drawImage(kit,gx,gy,gw,gh,x-l,y-12-scrollYpx,gw,gh)
 }
}
// Drips and light motes, drawn in screen space over the painting.
function cisternLife(){
 const cam=leftEdge(),s=rooms[place].s-scrollYpx;
 for(let j=0;j<24;j++){
   const x=Math.round((j*73.9+j*j*11)%1774-cam);
   const fall=(T*(260+j%5*40)+j*97)%(s+40);
   if(x<-4||x>frameWidth()+4)continue;
   g.fillStyle=j%3?'#9fd8d455':'#d9f4ee66';g.fillRect(x,fall-40,1,4);
   if(fall>s-6){g.fillStyle='#bfe9e244';g.fillRect(x-3,s-1,7,1)}
 }
}
function cisternSide(side){
 const i=cisternOrder.indexOf(place),to=cisternOrder[i+side];
 if(!to){hint(side<0?'Brick. The vault ends here.':'The pump wall. Water runs under it.',2.4);return}
 // Keep the height across the seam. The pools step down east, so a swimmer
 // coming west climbs a short weir and a walker going east drops into water.
 const y=clamp(hero.y,200,860);
 arrive(to,side>0?60:1714,y,side);
}
function cisternCurrent(p,dt){
 if(place!=='cisternFlood'||!p.wet)return;
 // The aisle drains east to the culvert. Plinths give shelter in their lee.
 const lee=[[118,376],[912,1138]].some(([l,r])=>p.x>r&&p.x<r+150);
 const pull=(p.x<420?0:lee?40:150)+(p.x>1300?120:0);
 // Carry the body directly. Swimming damps velocity hard, so a push on
 // velocity alone would barely move a resting swimmer.
 p.x=Math.min(p.x+pull*dt,1772);
 // The culvert mouth takes a swimmer down to the Arsenal water. Hug the
 // grates below its lip to pass east into the pump hall instead.
 if(p.x>1540&&p.y>470&&p.y<705){
   arrive('arsenal',1240,1520,1)
 }
}
function cisternObjects(near){
 const at=(x,y,name,tag,fn,r=70,vr=110)=>near(x,y,name,tag,fn,hero.ground||hero.wet,r,vr);
 if(place==='cisternRoots'){
   at(160,700,'Climb to Calle Lucero','ladder',()=>arrive('lucero',720,658,1),70,260);
   at(490,560,'The orange','orange',()=>say([['In the roots','One orange, ripening in the dark. Its tree stands in Calle Lucero, a street above.']]),60,200)
 }else if(place==='cisternLight'){
   at(522,470,'Daylight grate','grate',()=>say([['Above','The plaza, through the bars. Too high to reach from the water.']]),70,140)
 }else if(place==='cisternPump'){
   at(1405,700,'Up the ladder to the Lido','ladder',()=>arrive('lido',1440,604,-1),62,260)
 }
}
