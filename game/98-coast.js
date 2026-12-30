// Separate the travelling greens from the ultramarine of the far bank.
// Hold the horizon still. Breezes travel inland, stirring things in order
// rather than making every branch move at once.
function coastBreeze(x,t){
 return Math.sin(.0018*x+1.22*t)+.43*Math.cos(.005*x+1.64*t)
}
function maritimeLight(height){
 const w=frameWidth(),depth=1-settle01((height-90)/866);
 if(depth<=0)return;
 const edge=forestLeft(),edgeWind=coastBreeze(edge,T),valley=1-settle01((edge-7010)/2890);
 g.save();
 g.globalAlpha=depth;
 const veil=g.createLinearGradient(0,0,0,720);
 veil.addColorStop(0,'#122b5529');veil.addColorStop(.36,'#17356250');
 veil.addColorStop(.74,'#0b21487a');veil.addColorStop(1,'#050d2d26');
 g.fillStyle=veil;g.fillRect(0,0,w,720);
 // Sky leaking through a break in the leaves lights the mist in sheets.
 g.globalCompositeOperation='screen';
 for(let i=-1;i<6;i++){
   const x=(((i+2)*427-edge*.31+6200)%2240)-384;
   const fan=Math.cos(2*i+T*.31);
   g.save();g.translate(x,0);g.transform(1,0,-.42+.017*edgeWind,1,0,0);
   const haze=g.createLinearGradient(0,0,260,0);
   haze.addColorStop(0,'#31477600');haze.addColorStop(.26,'#6d89ae41');haze.addColorStop(.38,'#72cac075');
   haze.addColorStop(.48,'#a5d9ee38');haze.addColorStop(.56,'#4876a178');haze.addColorStop(1,'#56838500');
   g.globalAlpha=(.14+.066*fan)*depth*valley;
   g.fillStyle=haze;g.fillRect(0,0,260,720);
   g.restore()
 }
 for(let i=0;i<5;i++){
   const x=(((i+2)*631-edge*.44-16*T+93000)%2380+2380)%2380-360;
   const y=500+61*Math.sin(T*.29+i*6)+height*.26;
   g.save();g.translate(x,y);g.scale(3.62,1);g.globalAlpha=depth*(.25+.17*valley);
   const v=g.createRadialGradient(0,0,0,0,0,139);
   v.addColorStop(0,'#56aeccbb');v.addColorStop(1,'#3493b200');
   g.fillStyle=v;g.fillRect(-140,-140,280,280);g.restore()
 }
 g.restore()
}
function driftingSeeds(left,right){
 const top=forestTop(),low=top+H/forestZoom();
 g.save();
 for(let n=0;n<56;n++){
   const t=T*(.064+.04*(n%5)/5)+n*.37;
   const a=coastBreeze(847*n,T),u=n%3?1:-1;
   const x=left+((n*441.84-left*.94-55*T+17*a+24000)%2350+2350)%2350-173;
   const v=top-25+((t*1470-87-top)%1470+1470)%1470;
   if(x<left||x>right||v>low+25||x>10000||v>630)continue;
   const b=Math.sin(n*5+T*3),l=3+3*Math.cos(n*1.9+T);
   g.globalAlpha=(.54+.36*a*.65)*settle01((630-v)/94);
   if(n%3){g.fillStyle=n%5?'#ffde92':'#fff9db';g.fillRect(x,v,3,2);continue}
   poly([[x-l,v-3*b],[x+2,v-4*u],[x+l,v+3*b],[x-1,v+5]],n%2?'#ffc568':'#ff8874');
   line(x-l,v-3*b,x+l,v+3*b,cream,1.6)
 }
 g.restore()
}
