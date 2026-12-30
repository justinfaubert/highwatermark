// The old salt road is the zero datum. Negative heights are the open
// woodland above it. The city, its cell grid and its tides keep their axes.
const crowns=[];
function crown(x,y,w,kind,dir=1){
 const a=dir>0?x:x-w,b=dir>0?x+w:x;
 crowns.push({x:a,y,w,kind,dir});
 woodRoad.push([a,b,y,kind==='tower'||kind==='pier'?'stone':kind==='leaf'?'moss':'wood']);
}
// Every hanging stem begins at a walkable lip. Climbing the last few
// inches is the same action as mantling from an ordinary jump.
for(const [id,w,kind,d] of [
 [8,398,'branch',1],[9,428,'tree',1],[10,419,'tree',-1],[11,455,'tree',1],
 [12,415,'branch',-1],[13,408,'tree',1],[14,386,'pier',1],
 [15,432,'tree',1],[16,434,'tree',-1],[17,475,'tree',1],
 [18,365,'pier',1],[19,380,'pier',-1],[20,398,'pier',1],
 [4,369,'branch',-1],[5,455,'branch',1],[6,416,'branch',-1],[7,450,'branch',1]
]){
 const v=lianas[id];
 crown(v[0]+36*d,v[1],w,kind,d)
}
// The canopy is discontinuous. Miss a high line and there is usually
// another a storey lower. The middle of the avenue is open for a long run.
crown(304,-275,370,'leaf',1);

crown(2652,103,440,'branch',1);
crown(3278,-155,326,'leaf',-1);
crown(1845,-741,385,'pier',-1);
crown(950,-1020,332,'tower',-1);
crown(3794,-128,332,'leaf');
crown(4780,-103,347,'leaf');
crown(5230,258,432,'leaf');
crown(5960,60,387,'branch');
crown(6688,324,381,'leaf',-1);
crown(7235,141,372,'leaf',-1);
crown(7580,-273,410,'branch');
crown(8200,331,406,'leaf');
crown(8650,98,382,'leaf');
crown(9150,325,338,'leaf');
crown(5690,-971,395,'pier');
crown(7195,-1324,366,'tower');
crown(8910,-1240,310,'pier');
crown(9400,-952,382,'leaf');


function forestZoom(){
 // Use the route, never the speed or the phase of a jump, for the lens.
 // This avoids a pulse on every takeoff. Pull out well before the first gorge.
 return .785-.121*settle01((trackX-2900)/2180)+.044*settle01((trackX-9050)/2100)
}
const forestWidth=()=>frameWidth()/forestZoom();
const forestLeft=()=>clamp(cam+480-forestWidth()/2,0,span()-forestWidth());
const forestTop=()=>scrollYpx+H-H/forestZoom();
function crownCamera(dt){
 // A shallow jump stays in frame without dragging the horizon. Once
 // committed to a drop, look below the boots for the next opportunity.
 const h=H/forestZoom(),fall=settle01((hero.vy-260)/925);
 // Leave enough sky for the upper gallery. Keep the road lens level
 // below the strings and blend the framing across both approaches.
 const loft=settle01((hero.x-10350)/1590)*settle01((-hero.y-448)/820);
 const want=Math.min(0,hero.y-(720-h*(.44-.15*loft))+fall*h*.2);
 const lead=hero.y-(720-h*.68),below=hero.y-(720-h*.135);
 const cap=clamp(want,trackY-2050*dt,trackY+2150*dt);
 const diff=want-trackY;
 if(abs(diff)>56||hero.ground||hero.vine){
   const next=lerp(trackY,want,1-Math.exp(-dt*(hero.ground?4.7:6.2)));
   trackY=clamp(next,Math.min(trackY,cap),Math.max(trackY,cap))
 }
 trackY=Math.min(0,clamp(trackY,below,lead));
 scrollYpx=snap(trackY)
}
function highPlaces(near){
 const j=arc.journey;
 if(!j.notes.includes('penny'))near(785,-1088,'Cuckoo box','penny',()=>{
   recordNote('penny');coins+=13;beep('coin');prize('Thirteen pennies');
   say(which==='celia'?
     [['Celia','Thirteen. A penny for every year she came up here.'],['Celia','I thought she’d spent them all on ice.']]:
     [['Silvio','The lid says, “Take what you need.”'],['Silvio','In very small letters underneath, “I know how much is in here.”']])
 },true,137,119);
 if(!j.notes.includes('meridian'))near(7380,-1390,'Brass sight','meridian',()=>{
   recordNote('meridian');beep('open');prize('Meridian');
   say(which==='celia'?
    [['Celia','A child has scratched an arrow on the brass.'],['Celia','It points at our kitchen.'],['Celia','From here even the plates are blue.']]:
    [['Silvio','When I was nine I stayed here for a night to see the sea turn over.'],['Silvio','All I saw was the light in my father’s room go out. And come on. And go out.']])
 },true,144,108)
}
Object.assign(fieldNotes,{
 penny:['The cuckoo box','There was a circle of softer wood in the lid where a penny had been pushed through every year.','There was a receipt folded up inside. For a ladder.'],
 meridian:['Meridian','There is an arrow on the brass sight above the old road. Long before I knew her hand I knew the shape of her arrows.','The ring in the sky went blue at dawn. I cannot remember how I got down.']
});


// Reading a height is as important as reading a distance in the trees.
// Draw directly from collision geometry. Only the columns travelled and
// the next one are inked. The wool belongs to the route, secrets do not.
function woodChart(j){
 const x=a=>Math.round(94+a*(772/rooms.wood.wide)),y=b=>Math.round(407+b*.101);
 const seen=a=>arc.cells['wood'+Math.floor(a/W)];
 const inked=a=>seen(a)||seen(a-W)||seen(a+W);
 for(let i=0;i<14;i++){
   const l=x(i*W),r=x(Math.min((i+1)*W,span()));
   g.fillStyle=seen(i*W)?'#152c54':'#10192d';g.fillRect(l,155,r-l-1,315)
 }
 for(let i=0;i<5;i++)line(94,190+i*61,866,190+i*61,'#203452',1);
 for(const [a,b,z,site] of woodRoad){
   const tone=site==='stone'?'#f2b759':site==='moss'?'#abe79c':'#ccb278';
   for(let u=a;u<b;u+=W-u%W){
     const v=Math.min(u+W-u%W,b);
     if(inked(u))line(x(u),y(z),x(v),y(z),seen(u)?tone:'#786581',z===628?5:3)
   }
 }
 for(const [a,b,r] of lianas){
   if(!inked(a))continue;
   const c=seen(a)?'#ff7067':'#864a63';
   line(x(a),y(b),x(a),y(b+r),c,2);
   gem(x(a),y(b+r),3,c)
 }
 for(const [a,b] of [[9700,10470],[10960,11960]]){
   if(!inked(a))continue;
   for(let k=0;k<3;k++)line(x(a)+4,460-6*k,x(b)-4,460-6*k,'#2d93c1',2)
 }
 for(const [k,h] of windHarps.entries()){
   if(seen(h.x))gem(x(h.x),y(h.y)-10,7,flags.harps&(1<<k)?gold:cold);
   if(seen(h.vent))for(let t=0;t<4;t++)star(x(h.vent),y(h.base-110-(h.base-h.y)*t/4),2,cold)
 }
 if(j.notes.includes('penny'))star(x(791),y(-1020)-12,8,gold);
 if(j.notes.includes('meridian'))star(x(7380),y(-1324)-12,8,gold);
 if(j.cutComb)star(x(4475),y(310)-13,6,gold);
 const here=x(hero.x),height=Math.max(164,y(hero.y)-7);
 shine(here,height,17,'#ffcb4766');gem(here,height,9,gold);
 pix('You',172,499,2,gold);pix('Vines',318,499,2,'#ff7067');
 pix('Wind Viaduct',526,499,2,cold);pix('Tile Sea >',764,499,2,cream)
}
