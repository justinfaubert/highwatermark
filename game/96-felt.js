// Roque cuts two matching guards from the press blanket. A measure fits
// between them. The same seam runs under the pump warden's brass rims.
const feltWork=(()=>{
 const {sin,cos,PI}=Math;
 // Keep only the mouth of the pocket when a forearm disappears behind
 // cloth or turns end-on. Measured in the same atlas grid as the wrist.
 function depth(name,i,far){
   if(!far)return name==='home'&&(i===1||i===31)?6:20;
   if(name==='home'){
     if(i===59)return 6;
     if(i>=46&&i<=56)return [11,13,15,11,17,16,17,17,16,11,15][i-46]
   }
   if(name==='jump'&&i===9)return 10;
   if(name==='guard'&&i===26||name==='cut'&&i===2||name==='room'&&i===5)return 6;
   if(name==='reel'&&i>=18&&i<=28)return i<=22?6:13;
   if(name==='room'&&i===3)return 13;
   if(name==='rise'&&i>=6&&i<=9)return 6;
   return 20
 }
 // At figure size the weight is in the quilted belly, never the hand.
 // The rolled lip lies beneath the brass. A third measure pulls the
 // pearl taut and parts the stitches enough to show the salt within.
 function wear(c,len,far,angle){
   const full=saltSleeve.filled(),lip=-len,dark='#26182e',gold=far?'#b47349':'#f5b357';
   const broad=full&&!far?9.6:8.3;
   function strip(l,r,t,b,col){
     c.fillStyle=col;c.beginPath();c.moveTo(l,t);c.lineTo(r,t+.7);
     c.quadraticCurveTo(r+2,0,r,b-.6);c.lineTo(l,b);
     c.quadraticCurveTo(l+2,0,l,t);c.fill()
   }
   strip(lip,5,-broad,broad,dark);
   strip(lip+1,4,1-broad,broad-1,far?'#522343':'#8f2852');
   strip(lip+1,4,1-broad,-2,far?'#94384d':'#da5262');
   strip(lip+1,4,3,broad-1,'#492142');
   strip(lip+1,lip+3,1-broad,broad-1,gold);
   strip(2,4,-6,6,gold);
   if(len<10)return;
   // Opposing runs of silk catch different halves of the light.
   const rim=lip+3;
   for(let k=rim;k<-4;k+=4){
     c.fillStyle=far?'#cf965d':'#ffe6a1';c.fillRect(k,-6,2,1.15);
     c.fillStyle='#c74d4c';c.fillRect(k,4,2,1.2)
   }
   if(len<14)return;
   const x=(rim-5)/2;
   c.beginPath();c.moveTo(rim,-4);c.lineTo(x,0);c.lineTo(-5,-4);
   c.lineWidth=1.4;c.strokeStyle=gold;c.stroke();
   c.fillStyle=dark;c.fillRect(x-3.2,-2,6.4,5.7);
   c.fillStyle=full?'#c994ff':gold;c.fillRect(x-2,-1.5,4,4);
   c.fillStyle=full?'#fff9ff':'#fff2ad';c.fillRect(x-1.8+.54*sin(angle),-1.4,2,2);
   if(full&&!far){
     c.fillStyle='#bb73d7';c.fillRect(rim+.3,4,-7-rim,1.5);
     c.fillStyle='#fff0ff';c.fillRect(x-2,4,3,1.5)
   }
 }
 // A miniature of the press felt in the gear glass. Composite thread,
 // grain and catch in instrument space. The menu clock owns the loose end.
 function inspect(c,t){
   const full=saltSleeve.filled();
   c.save();c.rotate(-.33);c.translate(0,2);
   const dark='#210e2a',brass='#e5a451',white='#ffedb3';
   function dye(stops,x=-52,y=0,u=52,v=0){
     const gr=c.createLinearGradient(x,y,u,v);
     stops.forEach((col,i)=>gr.addColorStop(i/(stops.length-1),col));return gr
   }
   const cloth=dye(['#361637','#9e3053','#e06b60','#b93953','#60183c','#351534']);
   const hem=dye(['#713342','#ed9650','#fff6ac','#cd6743','#71283c','#fabc62','#8f4439']);
   function oval(x,y,rx,ry,paint){
     c.fillStyle=paint;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fill()
   }
   function mark(d,fill,stroke,n=1){
     const p=new Path2D(d);
     if(fill){c.fillStyle=fill;c.fill(p)}
     if(stroke){c.strokeStyle=stroke;c.lineWidth=n;c.stroke(p)}
     return p
   }
   function stitch(d,yarn){
     c.save();c.lineCap='round';c.setLineDash([2.3,3.6]);
     mark(d,null,dark,2.3);c.translate(-.4,-.8);mark(d,null,yarn,1.2);c.restore()
   }
   const base=mark('M-57 -43Q-43 -51 56 -43L44 45C42 65 -40 65 -44 45Z',cloth,dark,3.4);
   c.save();c.clip(base);
   // Bias quilting. The contrasting runs meet on the centre seam.
   for(let j=-6;j<7;j++)for(const sign of [-1,1]){
     const y=j*16,d='M'+(-61*sign)+' '+(y-7)+'Q'+(-30*sign)+' '+(y+30)+' 0 '+(y+35);
     mark(d,null,'#38153483',2.1);c.translate(0,-1.7);
     mark(d,null,'#ffaf6f88',1.3);c.translate(0,1.7)
   }
   for(let j=0;j<310;j++){
     const x=(j*37%111)-55+3*cos(j),y=(j*59%103)-45+2*sin(j);
     c.fillStyle=j%2?'#fec58b57':'#41142887';c.fillRect(x,y,j%3===0?1.8:1,1)
   }
   mark('M-55 -42Q-2 -12 55 -42L54 -26Q0 3 -54 -26Z',hem,dark,2);
   mark('M-49 33Q-3 55 49 33L48 45Q0 66 -48 45Z',hem,dark,2);
   stitch('M-46 29Q-3 50 46 29',white);
   c.restore();
   oval(0,-43,57,17,dark);oval(0,-43,56,15.3,hem);
   oval(0,-43,51,12.3,'#481935');oval(0,-44,47,10,dark);
   stitch('M-53 -44Q-18 -70 53 -44','#fcc582');
   // Slightly dished front pocket. Under a load there is a hard ridge
   // where a prism bears against the lining.
   c.translate(0,full?3:0);
   mark('M-34 -16Q0 -5 34 -16L31 26Q28 37 -4 37Q-33 36 -33 26Z',
     dye(['#5a1831','#db6649','#a63546','#391535']),dark,2.7);
   mark('M-32 -10Q0 -5 32 -10L30 10Q0 17 -31 10Z',dark);
   if(full){
     for(let i=0;i<4;i++){
       c.save();c.translate(-18+i*12,12);c.rotate(.14*(i-2));
       mark('M-7 -2L-5 -13L0 -20L5 -13L6 -2Z','#9264c2','#5a3876',1.5);
       mark('M-4 -2L-2 -13L0 -20L3 -12L2 -2Z','#e2afff');
       oval(0,-5,1.2,2.6,'#fffbff');c.restore()
     }
   }
   stitch('M-30 10L-28 26Q-1 40 28 26L30 10','#ffc480');
   c.fillStyle='#682035';c.font='bold 10px Georgia,serif';c.fillText('18',-23,23);
   c.save();c.translate(0,full?-8:-1);
   mark('M-36 -20Q1 -9 36 -20L34 -1L0 14L-34 -1Z',cloth,dark,2.2);
   stitch('M-32 -16L-31 -4L0 9L31 -4L32 -16',white);
   for(const x of [-31,31]){
     oval(x,-11,3.9,4,dark);oval(x,-11,3,3,brass);oval(x-.6,-12,1.4,1.5,white)
   }
   // A waxed knot and free tail, drawn short by a loaded pocket.
   const dx=full?3:6+4*sin(3*t);
   mark('M1 10Q'+(dx-4)+' 18 '+dx+' 25',null,dark,3.6);
   mark('M1 10Q'+(dx-5)+' 18 '+dx+' 25',null,brass,1.9);
   oval(dx,25,3,3,dark);oval(dx,25,2,2,white);
   oval(0,6,9,10,dark);oval(0,6,8,9,hem);oval(0,6,6,7,'#5f2b44');
   oval(0,6,5,5.8,full?'#c8a0fd':'#f3bc72');oval(-1.8,3,2.2,2.6,full?'#fff3ff':white);
   c.restore();c.restore()
 }
 return {depth,wear,inspect}
})();
