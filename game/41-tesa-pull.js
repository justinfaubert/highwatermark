// Two sets of twelve intact exposures. A common mark under the front heel
// keeps her planted even as she drops her hips and takes the rear heel up.
// Sheet coordinates for heel, sole, closed fingers and the end of the grip.
const tesaPull=(()=>{
 const haul=[
   [235,352,257,28,15], [598,352,612,55,39], [961,352,971,90,41], [1321,352,1323,134,41],
   [235,710,231,505,39],[598,710,585,556,36],[961,710,940,620,20],[1321,710,1293,647,7],
   [235,1074,224,933,34],[598,1074,596,907,33],[961,1074,963,861,39],[1321,1074,1337,792,43]
 ];
 const rest=[
   [235,352],[589,352],[945,352],[1310,352],
   [228,714],[593,714],[952,714],[1312,714],
   [240,1078],[601,1078],[962,1078],[1324,1078]
 ];
 const pitch=362,size=.419;
 function frame(id,x,y,dir=1){
   const relax=id>=12,i=id%12,[toe,floor,hx,hy,l]=relax?rest[i]:haul[i];
   const u=i%4*pitch,v=Math.floor(i/4)*pitch;
   const k=relax?.399:size;
   // Keep the leading heel fixed through the opening of her hands.
   const dx=x+(relax?lerp(22,18,settle01((i-1)/4)):22);
   const q={id,dir,x,y,u,v,k,art:relax?art.tesaAfter:art.tesaPull,
     left:dx+(u-toe)*k,top:y+(v-floor)*k};
   if(!relax){
     q.grip={x:dx+(hx-toe)*k,y:y+(hy-floor)*k,length:l*k}
   }
   return q
 }
 function draw(q){
   const {art:sheet,u,v,k,left,top,x,y,dir}=q;
   if(!sheet){drawRinger(x,y,dir,'idle',0);return}
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   if(dir<0){g.translate(x*2,0);g.scale(-1,1)}
   g.drawImage(sheet,u,v,pitch,pitch,left,top,pitch*k,pitch*k);
   g.restore()
 }
 // Exposure boundaries use the same swing the player must read. Knees
 // bend on the catch. Only with a partner can she take the full weight.
 const down=[[0,0],[.08,1],[.118,2],[.165,3],[.218,4],[.284,5]];
 const check=[[.40,9],[.49,10],[.64,3],[.70,2],[.76,11],[.84,1],[.90,0]];
 const recoil=[[0,7],[.084,6],[.134,8],[.209,9],[.281,10],[.346,3],[.4,2],[.456,11],[.506,1],[.56,0]];
 const start=[[0,23],[.13,22],[.24,18],[.34,17],[.45,16],[.61,15],[.74,14],[.87,10],[.99,3],[1.11,2],[1.21,11],[1.31,1],[1.46,0]];
 // Release, feel the palm, turn at the first reply, count the lights.
 const finish=[[0,7],[.136,12],[.217,13],[.306,14],[.44,15],[.59,16],[.75,15],[.84,16],
   [.97,17],[1.13,18],[1.22,19],[1.4,20],[1.59,21],[1.81,20],[1.98,22],[2.08,23]];
 function take(keys,t){
   for(let i=keys.length-1;i>=0;i--)if(t>=keys[i][0])return keys[i][1];
   return keys[0][1]
 }
 function exposure(j,paired,slip=1){
   const age=Math.max(0,T-j.strokeAt);
   if(j.rung){
     // In later watches she works alone. The saved turn belongs to the
     // first lesson and is frozen forever after the second stroke.
     const remaining=j.nextWatch-T;
     if(remaining<3){
       if(remaining>.74)return take(start,3-remaining);
       const t=(.74-remaining)/1.68;
       return t<.34?take(down,t):t<.405?6:7
     }
     return take(finish,age)
   }
   if(j.beat&&age<.56&&j.turn>.39)return take(recoil,age);
   // A late slip has less of the swing left. Let her finish rising even
   // if the unloaded rope would have reached the top already.
   if(slip<.56)return take(recoil,Math.min(slip,.281+Math.max(0,j.turn-.58)*.87));
   if(j.turn<.34)return take(down,j.turn);
   if(paired)return j.turn<.405?6:7;
   if(j.turn<.4)return 5;
   return take(check,j.turn)
 }
 function wait(x,y,dir,t){
   const u=t%3.9;
   const id=u<.1?22:u<.21?19:u<.43?20:u<.98?21:u<1.36?20:u<1.72?21:u<1.85?20:u<1.92?19:u<2.03?22:23;
   draw(frame(id,x,y,-dir))
 }
 return {frame,draw,exposure,wait}
})();
