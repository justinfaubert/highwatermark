// The Tile Sea atlas. Register pelvis and soles independently per cel.
// Each cell's last coordinate is a virtual ground line, including hang time.
const tesaFrames=[
 [0,0,316,299,166,295], [318,0,302,300,479,290],
 [630,0,307,298,788,291], [940,0,309,299,1101,296],
 [0,310,316,304,164,610], [318,310,302,304,478,605],
 [630,310,307,304,792,604], [940,307,309,307,1102,609],
 [0,620,309,326,173,938], [318,620,302,326,476,936],
 [630,620,307,326,780,936], [940,620,309,326,1097,936],
 [0,957,309,297,134,1244], [318,957,302,297,470,1248],
 [630,957,307,297,792,1239], [940,957,309,297,1103,1237]
];
function drawRinger(x,y,dir,pose,seconds){
 const speaking=mode==='talk'&&lines[0][0]==='Birdy';
 const beat=speaking?clock:seconds;
 let cel=8;
 if(pose==='run')cel=Math.floor(beat*12)%8;
 else if(pose==='leap')cel=seconds<.34?13:seconds<.84?14:15;
 else if(pose==='ring')cel=seconds<.28?12:seconds<.76?11:8;
 else if(speaking)cel=beat%2.6<1.65?10:8;
 else if(pose==='wave'&&beat%4.7<1.11)cel=9;
 else if(pose==='ready')cel=11;
 const [l,t,w,h,pivot,sole]=tesaFrames[cel];
 g.save();
 g.translate(Math.round(x),Math.round(y));g.scale(dir,1);
 g.imageSmoothingEnabled=false;
 g.drawImage(art.tesa,l,t,w,h,Math.round((l-pivot)*.455),Math.round((t-sole)*.455),Math.round(w*.455),Math.round(h*.455));
 g.restore()
}

// A vault has three contacts. Her heel leaves the tile, the leading
// boot arrests the fall, then two fingers brush the roof as she rises.
// Hip line and sole line in the 1536 x 1024 painting. Register the lifted
// boots to a *virtual* floor so the tuck never flattens the flight.
const tesaVault=[
 [0,194,323],[.039,566,323],[.082,946,323],[.137,1314,328],
 [.22,195,665],[.334,560,663],[.468,935,656],[.639,1300,663],
 [.766,164,1013],[.846,535,1012],[.897,922,1012],[.951,1313,1012]
];
function followTesa(j,x,y,dir,pose){
 if(pose==='wave'&&j.met&&j.waitTime>.41){
   tesaPull.wait(x,y,-1,j.waitTime-.41);return
 }
 if(pose==='run'){
   // Fit one left/right cycle to the next launch mark, even after
   // waiting. Her feet keep their phase through a pause or save.
   drawRinger(x,y,dir,pose,j.fraction*8/12);return
 }
 if(pose==='idle'&&j.leg===ringerPath.length-1&&mode==='play'){
   tesaPull.wait(x,y,-1,2.35+(j.rung?T-j.strokeAt:local)*.51);return
 }
 if(pose!=='leap'){drawRinger(x,y,dir,pose,T);return}
 let i=11;
 while(i&&tesaVault[i][0]>j.fraction)i--;
 const [,hip,floor]=tesaVault[i],k=.417;
 const left=i%4*384,top=[0,339,683][Math.floor(i/4)];
 const sheet=art.tesaVault;
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(sheet,left,top,384,339,x+(left-hip)*k,y+(top-floor)*k,384*k,339*k);
 g.restore()
}
