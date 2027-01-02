// The Narrows. Side elevations in world units. The camera, the sounding
// chart and collision all use the same thresholds. No per-room loads.
const seaTiers=[
 [0,[[0,'Dusk','West Road'],[30560,'East','The Weather Line']]],
 [0,[[0,'Reef','The Outfall'],[6170,'Drowned2','Net Street'],[10540,'Nave','The Baptistery'],
 [16310,'Reef','Fig Banks'],[22200,'Foundry','The Bell Crane'],[28100,'Drowned','Fathom Row'],
 [34130,'Reef','Hook Shoal'],[40520,'Drowned3','Salt Quay']]],
 [2240,[[0,'Drowned','The Laundry'],[4310,'Nave','The Rose Pipe'],[9530,'Vault2','The Sounding Arch'],
 [14120,'Foundry','The Cupola'],[19910,'Drowned3','The Empty Ward'],[23680,'Nave2','The Screen'],
 [29350,'Vault3','The Old Castings'],[33450,'Vault','The Salt Pans'],[38320,'Nave','The Long Ear'],
 [44040,'Drowned','East Lantern']]],
 [3340,[[0,'Foundry','Boiler Steps'],[5550,'Vault','The Little Mouths'],[9060,'Drowned2','Cobbler’s Walk'],
 [12260,'Vault','The Jaw'],[17910,'Foundry','The Hammer House'],[22160,'Vault','The Bypass'],
 [26750,'Drowned3','The Weighbridge'],[30520,'Nave','The Dormitory'],[35500,'Drowned','Black Vein'],
 [39580,'Foundry2','The Chain Pit'],[44630,'Vault','Lost Anchors']]],
 [4620,[[0,'Vault','Salt Cellars'],[5730,'Foundry2','Back of the Mills'],[11080,'Foundry','Old Iron'],
 [15840,'Vault2','The Marble Drift'],[21320,'Kilns','Potter’s Field'],[25780,'Vault','The Counterweight'],
 [29700,'Abyss','The Sleeper'],[34900,'Foundry','Black Glass'],[39740,'Vault','The Last Sounding'],
 [42740,'Nave','East of the World']]]
];
function basinAt(x,y){
 const i=y<surface?0:y<2240?1:y<3340?2:y<4620?3:4;
 const row=seaTiers[i][1];
 for(let j=row.length-1;j>0;j--)if(x>=row[j][0])return row[j];
 return row[0]
}
// Reach the wheel from the far side of the trellis first. A clear
// throat above each grate takes a body, rather than teleporting it.
const seaMains=[
 {name:'Roses',x:4920,y:3970,lip:3260,out:2500},
 {name:'Brass',x:15190,y:3910,lip:3220,out:1880},
 {name:'Sleep',x:32880,y:4980,lip:4530,out:2120}
];
function cutChannels(){
 const ridge=(y,a,b,h=178)=>choirStone.push([a,y,b,y+h,'reef']);
 // The west bed and the ring look into each other through the grille.
 // At Morrow, descend either side of the stair. The open nave before
 // the master and the east landing both need a clear fighting floor.
 for(const [a,b,d] of [
   [0,436],[2090,3800,327],[4980,5620],[6440,7600],[8670,9530,130],
   [10540,11620],[12750,14120],[15740,16420],[17400,19420],[19820,20620],
   [21630,23550],[24560,26040],[26680,27410],[28640,29610],[30690,32080],
   [33450,34640],[35490,36500],[37500,38690],[39690,41110],[42160,43150],[44040,44440],[45570,46080]
 ])ridge(2240,a,b,d);
 for(const [a,b,d] of [
   [0,440],[2570,3880],[4100,4700],[5140,5550],[7640,8600],[9450,10700],
   [11050,12000],[13140,14160],[14400,14970],[15410,16210],[16890,17860],
   [18620,19580],[20640,21750,90],[25240,26210],[27070,28010],[28970,29530],
   [30600,31300],[32000,32640],[33350,33940],[35280,36000],[36840,38470],
   [38980,39580],[41010,41860],[42840,43880],[44700,45610]
 ])ridge(3340,a,b,d);
 for(const [a,b,d] of [
   [610,1430],[2270,3080],[4020,5520],[7310,8410],[9250,10960],[12170,13100],
   [14400,14950],[15500,15840],[16750,17910],[18360,19240],[20650,21320],[21740,22780],
   [23940,25090],[26230,27430],[28310,28930],[29800,30520],[30980,32660],
   [33100,33880],[34900,35500],[36310,37210],[38800,39580],[40360,41610],[42930,43890],[44970,46080]
 ])ridge(4620,a,b,d);
 // Drop piers. Paired half-depth baffles create switchbacks rather
 // than a full column that makes the tideway a one-way trip.
 for(const [a,b,h,w=158] of [
   [430,2240,693],[3640,2060,490],[4310,2550,790],[7440,2240,554],
   [9530,1830,520],[10480,2780,570],[11340,2240,565],[12260,3320,475],
   [14400,2650,715],[16050,3330,606],[19410,1920,498],[19800,3340,720],
   [21600,4060,717],[24730,2290,650],[26750,3790,980],[28640,2240,528],
   [30520,3820,800],[32000,2740,610],[33450,2010,860],[34900,4560,698],
   [38130,2240,517],[39030,3120,305],[40940,2420,1030],[42740,4170,575],
   [45570,1760,610]
 ])choirStone.push([a,b,a+w,b+h,'pier']);
 seaMains.forEach(({x,lip},i)=>choirStone.push([x-220,lip,x+220,lip+160,'sluice',i]));
}
function mainOpen(i){return !!(choirBook().mains&(1<<i))}
function pumpCurrent(k,x,y){
 if(!k.mains)return 0;
 for(let i=0;i<seaMains.length;i++){
   const m=seaMains[i];
   if(k.mains&(1<<i)&&abs(x-m.x)<213&&y>m.out&&y<m.y+60)
     return settle01((213-abs(x-m.x))/119)*settle01((y-m.out)/215)*settle01((m.y+60-y)/250)
 }
 return 0
}
function pumpObjects(contact){
 const k=choirBook();
 for(const [i,m] of seaMains.entries()){
   const {x,y,name,lip}=m;
   if(!mainOpen(i)){
     contact(x,lip-92,'Inspect the grille',()=>{
       recordNote('underGrid');note('Bolted below   /   '+name,3);soundChoir()
     },207,86);
     contact(x,y,'Unbolt the '+name+' main',()=>{
       k.mains|=1<<i;recordNote('underGrid');shake=5;beep('haul');
       SFX.hydro?.('metal');ring(x,y,180,gold);k.breath=1;
       for(let j=0;j<23;j++)fx(x+rnd(-84,84),y,0,-440,1.6,'bubble',cream,6);
       note(name+'   /   Ride the lift',2.8);
       hero.vy=Math.min(hero.vy,-393)
     },151,142)
   }else contact(x,y,'Signal the pipe boat',()=>bookBoat(i),152,122)
 }
}
function bookBoat(here=-1){
 const k=choirBook(),trips=[];
 const call=(title,x,y)=>trips.push([title,()=>{
   const t=arc.journey.home.t;
   const next=60*Math.floor(t/60)+62;
   skipStreet(next>=175?next-240:next);
   arrive('lowChoir',x,y+70);hero.inv=2;
   SFX.hydro?.('metal');ring(x,y,122,cream)
 }]);
 if(here>=0)call('Back to the kitchen',1375,2030);
 seaMains.forEach(({name,x,y},i)=>{if(here!==i&&mainOpen(i))call(name+' main',x,y)});
 bellMenu(2,'The pipe boat','Galván',k.mains===7?
   'Listen. Three knocks. That’s every house on the old line. I haven’t heard that since my boy could fit on my lap.':
   'One seat. You sit on the toolbox. And mind you keep that thumb off the catch.',trips)
}
function seaBearing(){
 const k=choirBook(),x=hero.x;
 if(x<3600){
   if(k.pot===1)return 'Follow the little boat west of the stove. It dives with the bell.';
   if(k.pot===2)return 'Nuno is at the stove. Galván left something under the lid.';
   if(!k.lodged[0])return 'First kitchen • Dive between the first two plumes. Follow the gold pipe.';
   if(!mainOpen(0))return 'Dive left of the long shelf. Follow the pipe east under the bed.';
 }
 if(x<7700&&!mainOpen(0))return 'Roses • Find the wheel beneath the first bed. Ride the pipe up.';
 if(x<7700&&!k.rose)return 'Roses • The ring above the grille opens a way home.';
 if(x<11300&&!k.stair)return 'Morrow • Take the high stair at low water.';
 if(x<13700&&!k.cracked)return 'A made bed behind bone. Let the mason strike the thin wall.';
 if(x<19300&&!mainOpen(1))return 'Brass • Below the bell foundry, reach the wheel from the west.';
 if(x>20500&&x<25700&&!choirSlain('master'))return 'The screen • Fight in the nave or slip underneath on the current.';
 if(x>=33700&&k.scales!==7)return 'Glass fry • Sound the water, then kick through the silver ring.';
 if(x>=26600&&!mainOpen(2))return 'Sleep • Follow the pipe below the dormitory. Bring air.';
 if(x>=42000)return 'East Lantern • The door to the Outer Sea is below the lightship.';
 return hero.y<1550?'Kick up a plume. Catch the hawser on the right.':'Rest in a bell. Open mains put the pipe boat at your call.';
}
// A 0.30 save may be inside a new sill. Resolve once on resumption,
// keeping the original camera and precise subpixel pose everywhere else.
function clearNewStone(p){
 if(!p.wet)return;
 const clear=(x,y)=>!choirStone.some(b=>solidChoir(b)&&x>b[0]-48&&x<b[2]+48&&y>b[1]-39&&y<b[3]+39);
 const y=p.y-p.h*.5;
 if(clear(p.x,y))return;
 for(let r=12;r<=1800;r+=12)for(let i=0;i<32;i++){
   const u=p.x+Math.cos(i*rad/32)*r,v=y+Math.sin(i*rad/32)*r;
   if(u<55||u>choirWidth-55||v<surface||v>5540||!clear(u,v))continue;
   p.x=u;p.y=v+p.h*.5;p.living=null;p.vx=p.vy=0;choirCamera();return
 }
}
// The two ends of the pier share a walking seam and a flooded one.
// A runner keeps speed. A diver carries the angle of the last kick.
function crossQuay(dir,wet=false){
 const {vx,vy,angle}=hero;
 if(dir>0)arrive('lowChoir',130,wet?1900:1010,1);
 else arrive('arsenal',3710,wet?1910:1160,-1);
 if(dir*vx>0)hero.vx=vx;
 if(wet){hero.vy=vy;hero.angle=angle}
 fade=0
}
