// Directional parts for the shoulders, head and planted feet. Each pivot
// is in the source painting's units. The rest of the suit stays at 282.
Object.assign(pearlArt,{
 turnAway:['Reverse',29,0,382,411,216,339],
 turnBack:['Reverse',424,0,395,411,201,345],
 turnQuiet:['Reverse',828,0,417,411,216,367],
 coastAway:['Reverse',8,418,391,396,213,330],
 coastBack:['Reverse',419,418,392,406,210,322],
 coastQuiet:['Reverse',823,418,427,402,192,329],
 openPalm:['Reverse',102,835,230,411,114,24],
 coastPalm:['Reverse',509,835,245,407,106,25],
 coastGrip:['Reverse',900,835,262,375,131,183],
 coast00:['silvioDress',59,4,309,442,164,302],
 coast01:['silvioDress',452,4,338,442,174,302],
 coast02:['silvioDress',873,4,323,442,159,302],
 coastSleeve:['silvioDress',120,460,211,344,102,104],
 coastCuff:['silvioDress',540,465,168,337,84,34],
 coastShin0:['silvioDress',125,837,196,396,98,61],
 coastShoe0:['silvioDress',460,907,340,291,97,114],
 coastBuckle:['silvioDress',933,889,190,310,97,123]
});
for(let row=0;row<4;row++)for(let col=0;col<4;col++){
 const id=row*4+col;
 const x=[50,350,658,962][col],y=[0,314,625,941][row];
 pearlArt['step'+id]=['Soles',x,y,233,306,
   [180,475,783,1084,179,476,785,1086,181,474,783,1084,174,475,782,1084][id]-x,
   [149,148,145,147,455,453,455,456,782,784,782,782,1084,1085,1084,1086][id]-y]
}
function turnedSole(index,rear,far){
 const male=index>=6;
 const height=male?22:21;
 const id=index===8?'coastBuckle':'step'+(index*2+(rear?1:0));
 const stop=[286,286,285,285,283,282,283,279,284,281,282,280,292,290,289,289,287];
 const bottom=stop[index*2+(rear&&index!==8?1:0)];
 const k=height/(bottom-pearlArt[id][6]);
 if(index===8){
   // The dress boot has a short vamp. Put its ankle under the cuff.
   pearlPin(id,0,-3,0,k*1.15,1,far)
 }else pearlPin(id,0,0,0,k,index===3?-1:1,far);
 if(flags.spurs||flags.boots){
   g.save();g.translate(male?10:9,4);
   pearlFill('M-5 -1L-1 -4L8 -8L6 -3L9 -4L5 1L1 3Z','#e49228','#44133b',1.8);
   line(-1,-1,5,-5,'#ffedbb',1.4);rivet(0,0,2.7,'#713635');rivet(0,0,1.6,cream);
   g.restore()
 }
 if(worn('cork')||worn('felt'))line(-9,height-1,9,height-1,worn('cork')?'#73efdf':'#8b92e0',2.4)
}
// For the back and the front, mirror the whole limb about the shoulder
// before drawing the sleeve and the hand. Never invert the bone order.
function outsideArm(draw,arm,far,...args){
 if(arm[8]!==-1)return draw(arm,far,...args);
 const reflected=arm.slice();
 for(const i of [0,2,4])reflected[i]*=-1;
 g.save();g.scale(-1,1);draw(reflected,far,...args);g.restore()
}

for(let i=0;i<6;i++){
 for(let j=0;j<2;j++){
   const x=[271,613,931,1246,1568,1896][i];
   pearlArt['guard'+i+j]=['Greaves',x-118,j*362,236,360,118,59]
 }
}
function turnedGreave(i,leg,x,y,a,far){
 const length=dist(leg[2]-leg[4],leg[3]-leg[5]);
 const k=clamp(length/301,.184,.223);
 pearlPin('guard'+i+(leg[9]<0?1:0),x,y,a,k,1,far)
}

// Cross the camera plane during a dry reversal. The forward reach is
// already foreshortened by solePose. Project the missing lateral span
// before choosing the plate. Preserve the travel clock and contact id.
function crossStep(m,near,far,hand,other,sil){
 const z=Math.sin(m.turn*Math.PI),side=Math.cos(m.turn*Math.PI);
 const weight=z*z*(1-m.s.air)*(1-m.s.steel)*(1-m.s.visitor);
 if(weight<.001)return;
 const local=z>.81&&weight>.53;
 m.frontGlass=local;
 for(const [leg,arm,s] of [[near,hand,1],[far,other,-1]]){
   // The visible arm lies across the opposite leg. Offset the boot
   // while it is in the air and bring the knee out over the instep.
   leg[0]+=s*weight*(sil?12:10);
   leg[4]+=s*weight*(sil?23:21);
   leg[2]+=s*weight*(sil?19:16);
   leg[6]*=1-.83*weight;
   if(local){
     leg[9]=1;leg[8]=s;arm[8]=s;
     leg[3]=lerp(leg[3],lerp(leg[1],leg[5],.51),.79*weight)
   }
   const extra=sil?10:2;
   arm[0]-=s*extra*weight;
   arm[2]-=s*(extra+11)*weight;
   arm[4]-=s*(extra+13)*weight;
   const high=settle01((arm[1]+34-arm[3])/40);
   arm[3]+=weight*high*8;
   arm[5]+=weight*(high*9-3*s);
 }
 // The gaze is the first part of the body to find the new path.
 m.glance=Math.sin(Math.PI*clamp(m.turn-.067*weight,0,1));
 m.lookDir=side+.18*weight<0?-1:1
}
