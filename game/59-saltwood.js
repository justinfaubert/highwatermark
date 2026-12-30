// A low footpath and the old salt road, carried on piers above the flood.
// Every segment has a surface. The sound pass and the renderer read it too.
const woodRoad=[
 [0,9700,628,'soil'],[1170,1625,506,'moss'],[1710,2100,348,'wood'],
 [2290,2640,516,'wood'],[2650,3540,421,'stone'],[3630,4020,512,'moss'],
 [4130,4640,310,'wood'],[10470,10960,415,'moss'],
 [11960,12450,405,'wood'],[12450,12960,628,'soil']
];
rooms.wood={name:'The Saltwood',wide:12960,floor:628,s:860,ledges:[],platforms:woodRoad};
arcRooms.wood=true;
const inWood=()=>place==='wood';
function pathMaterial(p){
 if(p.y===628&&p.x>2650&&p.x<3540)return 'stone';
 return woodRoad.find(([a,b,h])=>h===p.y&&p.x>=a-12&&p.x<=b+12)?.[3]||'soil'
}
function enterWood(first){
 nestKites();nestChoir();
 trackY=scrollYpx=Math.min(0,hero.y-240);
 resetSight();hero.inv=0;hero.readRoad=false;SFX.scene('wood');SFX.wet(false);setMode('play');
 if(!first)banner('The Saltwood',1.35)
}
function roadDirection(p,hor){
 if(!p.runningIn||!inWood())return hor;
 if(hor>0)p.readRoad=true;
 if(held('town')||hor&&roadStick()||local>2.96||hor<0||!hor&&p.readRoad||held('jump')||held('up')||held('down')||hit('dash')){
   p.runningIn=false;
   if(local<2.92)p.roadFollow={at:local,from:trackX};
   return hor
 }
 return 1
}
function woodCamera(){
 // Start looking just ahead of the runner. Catch up to the normal camera
 // on the same road. The first directional input always takes over.
 const u=clamp((local-1.04)/1.86,0,1);
 trackX=hero.x+146-584*u*u*(3-2*u);cam=Math.round(trackX)
}
function woodObjects(near){
 const j=arc.journey;
 if(hero.vine||hero.washBack)return;
 highPlaces(near);harpPlaces(near);
 near(12830,563,'Tile Sea','path',()=>arrive('roofs',148,1100),true,125,85);
 near(2950,563,'Small step','peg',()=>{
   j.step=true;recordNote('step');
   say(which==='celia'?
    [['Celia','I used to stand on that little step with my hands up.'],
     ['Celia','I’d promised to let her cross alone.']]:
    [['Silvio','Someone drove two pegs into the pier and laid a plank across them.'],
     ['Silvio','Nothing to reach from there but the soles of other people’s shoes.']])
 },true,110,72);
 if(!j.cutComb)near(4475,245,'Wild honey','comb',()=>{
   j.comb=j.cutComb=true;beep('open');prize('Wild honey');recordNote('comb')
 },true,103,83)
}
