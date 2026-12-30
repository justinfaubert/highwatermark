// A fixed sill and a moving boat. The little ferry is rendered from the
// same planks and clock as the one crossing the gulf below the Saltwood.
function paintMill(){
 const left=leftEdge(),j=arc.journey;
 g.save();g.translate(-left,0);g.imageSmoothingEnabled=true;
 g.drawImage(art.hours,0,0,1920,720);
 washAir(j);
 if(left+frameWidth()>1430)millView(j);
 // An open stair in the deep reveal at the left of the window.
 millDoor(1177,430,138);
 distantSkiff(1485,413,241,.213);
 for(let i=0;i<43;i++){
   const x=1195+(i*163%578),y=397+i*7%30;
   if(Math.sin(i+T*2)>.22){
     g.fillStyle=i%3?'#eee6ffa8':'#ffbb678e';g.fillRect(x,y,i%7+2,1)
   }
 }
 const shade=g.createLinearGradient(0,0,1170,0);
 shade.addColorStop(0,'#090d2a41');shade.addColorStop(.7,'#0b0e36a4');shade.addColorStop(1,'#06081e00');
 g.fillStyle=shade;g.fillRect(left,0,frameWidth(),720);
 // A coupled wheel over the lower race. The axle is centred in the brass.
 g.save();g.translate(746,501);g.rotate(-j.axle*.59);g.drawImage(art.hoursWorks,12,12,480,464,-132,-130,264,260);g.restore();
 driveWater(j);
 const v=g.createLinearGradient(0,565,0,720);
 v.addColorStop(0,'#067aa461');v.addColorStop(1,'#03061acc');g.fillStyle=v;g.fillRect(0,565,1920,155);
 if(left<1115)raceFish(j);
 renderWater();
 for(let i=0;i<3;i++){
   g.drawImage(art.hoursWorks,546,58,450,390,1116+i*273,430,276,290)
 }
 g.drawImage(art.hoursWorks,546,58,450,390,0,512,463,316);
 g.drawImage(art.hoursWorks,488,693,559,150,693,276,310,75);
 g.drawImage(art.hoursWorks,488,693,559,150,949,549,150,41);
 for(const x of [715,976]){
   line(x,0,x,277,ink,7);line(x,0,x,277,'#995539',4);line(x-1,0,x-1,277,'#e8be74',1)
 }
 const y=clothesLift[2];
 for(const b of [ink,'#b98358'])line(570,0,570,y-184,b,b===ink?8:4);
 // Travel on the wicker rim. A brass strip marks the load-bearing edge.
 g.drawImage(art.hoursWorks,1100,10,370,466,458,y-183,224,282);
 line(462,y,678,y,ink,6);line(462,y,678,y,'#e8b564',3);
 if(!j.linen)millLinen(857,276,33,53,7,j,true);
 g.drawImage(art.hoursWorks,1100,489,349,516,1740,159,181,272);
 galleryLatch(1632,430);
 if(j.lift)shine(1829,357,73,'#ffcd547d');
 for(const [x,y] of [[428,514],[933,279]]){
   const side=j.brake?1:-1;
   line(x,y,x,y-54,ink,9);line(x,y,x,y-54,'#b5774b',5);
   line(x,y-43,x+side*21,y-85,ink,8);line(x,y-43,x+side*21,y-85,gold,3);
   gem(x+side*21,y-84,9,j.brake?gold:cold)
 }
 g.drawImage(art.hoursWorks,1100,489,349,516,9,260,174,255);
 if(j.backStair)millDoor(208,514,100);
 if(j.home?.belen.at==='hours')drawBelen(365,514,-1,mode==='talk'?'talk':'idle');
 g.save();g.translate(285,514);g.scale(hero.x<285?-1:1,1);
 g.drawImage(art.hoursWorks,154,487,193,522,-31,-147,55,148);g.restore();
 g.restore()
}
