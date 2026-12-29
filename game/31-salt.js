// Salt Watch. Each pose has a separate planted foot and lamp registration.
// Source bounds (left, top, right, sole), weight centre, optional lantern centre.
// The last four drawings come from the larger shared march sheet. Their scales
// account for the extra height as the heel rises at the top of a step.
const saltSprites={
 watch:{image:'saltWatch',scale:.36,frames:[
  [  63,  0, 366, 370, 217, 326,187],
  [ 550,  0, 810, 370, 665, 773,187],
  [ 988,  0,1304, 370,1133,1234,192],
  [  70,382, 334, 750, 207, 298,599],
  [ 488,382, 817, 750, 635, 781,506],
  [ 935,382,1324, 750,1087,1289,643],
  [   4,814, 336,1110, 187, 286,988],
  [ 426,826, 916,1110, 573],
  [ 907,988,1360,1109,1131],
  [  92,  5, 404, 414, 246, 366,204,.330],
  [ 525,  5, 840, 413, 688, 803,203,.337],
  [ 978,  5,1260, 414,1123,1224,204,.337],
  [1424,  5,1730, 414,1569,1690,202,.335]
 ]},
 captain:{image:'saltCaptain',scale:.415,frames:[
  [  36,  0, 370, 361, 212, 328,157],
  [ 498,  0, 820, 361, 667, 785,150],
  [ 965,  0,1290, 361,1129,1243,160],
  [  54,375, 344, 748, 208, 309,581],
  [ 492,378, 837, 746, 641, 798,495],
  [ 924,401,1320, 746,1088,1282,581],
  [   0,761, 366,1127, 227, 329,967],
  [ 408,784, 940,1125, 579, 543,998],
  [ 860,973,1374,1128,1122],
  [  54,438, 398, 868, 230, 357,631,.358],
  [ 497,438, 848, 868, 681, 805,630,.366],
  [ 949,438,1265, 868,1115,1226,631,.366],
  [1396,438,1734, 868,1562,1693,631,.364]
 ]}
};
const saltMarchCycle=[0,9,10,11,1,12,2,9,10,11,1,12];
function saltPose(state,phase){
 if(state==='walk')return saltMarchCycle[Math.floor(phase*saltMarchCycle.length)%saltMarchCycle.length];
 if(state==='look')return phase<.4||phase>.85?4:5;
 if(state==='wind')return 6;
 if(state==='attack')return 7;
 if(state==='down')return 8;
 return 3
}
// World coordinates. The guard uses both hands to thrust. No light when down.
function saltLamp(e,state,phase=0){
 const atlas=e.captain?saltSprites.captain:saltSprites.watch;
 const [,,,sole,pivot,x,y,scale=atlas.scale]=atlas.frames[saltPose(state,phase)];
 if(x===undefined)return null;
 return [Math.round(e.x+e.face*(x-pivot)*scale),Math.round(e.y+(y-sole)*scale)]
}
function drawSalt(e,state,phase=0){
 const atlas=e.captain?saltSprites.captain:saltSprites.watch;
 const index=saltPose(state,phase),image=index>=9?'saltMarch':atlas.image;
 const [x,y,r,sole,pivot,,,scale=atlas.scale]=atlas.frames[index],w=r-x,h=sole-y;
 g.save();
 g.translate(Math.round(e.x),Math.round(e.y));
 if(e.face<0)g.scale(-1,1);
 g.imageSmoothingEnabled=false;
 if(index===7&&e.captain){
  // The sword and the fallen figure share a column, but separate vertical bands.
  g.beginPath();
  g.rect(-94,-150,260,84);g.rect(-94,-66,189,66);g.clip()
 }
 const height=Math.round(h*scale);
 g.drawImage(art[image],x,y,w,h,Math.round((x-pivot)*scale),-height,Math.round(w*scale),height);
 g.restore()
}
