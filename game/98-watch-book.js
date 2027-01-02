// Birdy's watch book, at the quay and again at the pay window.
// The nib and the ink share one path in the painter's coordinates.
const watchBook=(()=>{
 let settle,ink,speed,still,finish,penAt;
 function begin(paid=false){
   settle=paid;ink=paid?1:0;speed=still=finish=0;penAt=-1;
   tale.act=settle?'penny':'book';tale.t=0;taleTouch=false;
   tipTime=toastTime=0;setMode('tale');beep('breadBoard')
 }
 function end(){
   const j=arc.journey;
   if(settle)j.porterPaid=true;
   else if(!j.told){j.told=true;recordNote('answer')}
   tale.act=null;taleTouch=false;setMode('play')
 }
 function step(dt){
   const a=tale.t,t=tale.t+=dt;
   if(any('pause','dash')){end();return}
   if(settle){
     if(a<.96&&t>=.96)beep('spoonNote');
     if(t>3.45||t>1.14&&confirm())end();
     return
   }
   if(ink>=1){
     finish+=dt;
     if(finish>2.23||finish>.5&&confirm())end();
     return
   }
   if(t<1.04)return;
   const heldStill=held('use')||held('jump')||held('attack')||taleTouch;
   still=heldStill?0:still+dt;
   speed=lerp(speed,heldStill?1:0,1-Math.exp(-dt*(heldStill?12:24)));
   if(speed<.005)speed=0;
   ink=Math.min(1,ink+dt*speed*.63);
   if(speed>.22&&t-penAt>.147){
     penAt=t;SFX.play('nib',{side:ink*.55-.1})
   }
   if(ink===1)beep('tearRind')
 }
 function path(points,width=2){
   g.lineWidth=width;g.beginPath();g.moveTo(...points[0]);
   for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
   g.stroke()
 }
 const roman=['I','II','III','IV','V','VI','VII'];
 const colour='#322144';
 function numeral(i,y){
   g.save();g.translate(927,y-43);g.transform(1,0,-.14,1,0,0);
   for(const s of roman[i]){
     if(s==='I'){path([[-4,1],[6,0]]);path([[1,1],[2,25]],4);path([[-4,26],[8,24]]);g.translate(14,0)}
     else{path([[-3,0],[7,1]]);path([[1,1],[10,26]],4);path([[10,26],[20,0],[23,0]]);g.translate(24,0)}
   }
   g.restore()
 }
 // Same six addresses as the drawing opposite. The seventh has no roof.
 function house(i,y){
   g.save();g.translate(1029,y-14);
   const h=[30,37,35,42,40,34][i],e=[11,18,6,19,12,17][i];
   path([[-20,0],[-20,-h],[21,-h],[20,0],[-24,0]],2.3);
   path([[-25,-h+1],[0,-h-e],[25,-h+1]],3);
   for(let j=0;j<3;j++)path([[-13+j*13,6-h],[-13+j*13,12-h]],4);
   path([[-5,0],[-5,-11],[0,-15],[5,-11],[5,0]],2.7);
   for(const x of [-13,13])path([[x,-14],[x,-7]],3);
   g.restore()
 }
 function mark(y){
   g.save();g.translate(1296,y-33);
   g.strokeStyle='#942e2c';g.rotate(.08*Math.sin(y));
   g.beginPath();g.ellipse(0,0,19,18,0,0,rad);g.lineWidth=2.4;g.stroke();
   path([[-6,-3],[0,-11],[0,9]],4);path([[-6,10],[7,9]],3);
   g.restore()
 }
 const lineY=q=>736+Math.sin(q*15)*.78+Math.sin(q*4)*1.7;
 function rule(t){
   g.strokeStyle=colour;g.lineJoin=g.lineCap='round';
   path([[901,134],[900,757]],1.8);path([[990,139],[988,756]],1.3);
   path([[1236,136],[1239,762]],1.5);path([[1242,136],[1245,763]],1);
   path([[900,137],[1345,132]],2.7);path([[902,142],[1345,138]],1.2);
   for(let i=0;i<7;i++){
     const y=208+88*i;
     if(i===6)g.globalAlpha=.47+.5*ink;
     numeral(i,y);
     if(i<6){
       house(i,y);
       // Watch strokes laid down in fives.
       for(let j=0;j<15-i%4;j++){
         const x=1083+8.5*j;
         if(j%5===4)path([[x-39,y-25],[x-2,y-42]],3);
         else path([[x,y-48+Math.sin(j+y)*4],[x-4,y-22+Math.cos(y+j)*4]],2.3)
       }
       mark(y);path([[900,y],[1134,y+Math.cos(i)*2],[1345,y-2]],2.4);
     }else{
       g.globalAlpha=.37;path([[900,736],[1076,738],[1345,735]],1.6);g.globalAlpha=1;
       if(ink>0){
         const pts=[[900,736]];
         for(let j=1;j<ink*80;j++)pts.push([900+j*445/80,lineY(j/80)]);
         pts.push([900+445*ink,lineY(ink)]);path(pts,3.6);
         g.fillStyle=colour;g.beginPath();g.arc(900+445*ink,lineY(ink),3.4,0,rad);g.fill()
       }
       if(settle&&t>=.96)mark(y)
     }
   }
 }
 function paint(fw,t){
   const approach=smooth01(t/1.24),out=settle?0:smooth01((finish-.09)/1.01);
   const push=approach*(1-out);
   const im=art.seventhBook,{x,y,s}=taleLook(im,lerp(935,1135,push),lerp(461,593,push),1+.44*push);
   g.save();g.translate(x,y);g.scale(s,s);g.drawImage(im,0,0);rule(t);
   const glint=g.createRadialGradient(126,259,20,126,259,800);
   glint.addColorStop(0,'rgba(255,178,88,'+(.08+.03*Math.sin(t*9))+')');glint.addColorStop(1,'rgba(255,131,27,0)');
   g.fillStyle=glint;g.fillRect(0,0,940,941);
   if(!settle){
     const lift=1-smooth01((t-.23)/.8)+smooth01((finish-.07)/.73);
     const d=1-speed;
     g.translate(900+ink*445+lift*810,lineY(ink)-90*lift-(ink>=1?0:d*(5+Math.sin(t*4)*2)));
     g.rotate(.084*Math.sin(ink*4)-.1*lift);
     g.scale(.59,.59);g.shadowColor='#33133e66';g.shadowBlur=11;g.shadowOffsetY=8;
     g.drawImage(art.inkHand,-124,-981)
   }else{
     // One of the porter's coins travels to the empty space. Draw from
     // the same painting, so its milling and lamp agree with the others.
     const u=smooth01((t-.16)/.8);
     g.translate(lerp(1636,1140,u),lerp(400,698,u)-Math.sin(u*Math.PI)*81);g.rotate(u*4);
     g.shadowColor='#32132399';g.shadowBlur=5;g.shadowOffsetY=4;
     g.beginPath();g.arc(0,0,40,0,rad);g.clip();
     g.drawImage(im,1497,392,94,94,-41,-41,82,82)
   }
   g.restore();
   if(!settle&&still>1.2&&ink<1){
     g.save();g.globalAlpha=smooth01((still-1.2)/.4);
     g.fillStyle='#15091ee8';g.fillRect(fw/2-159,642,318,43);
     pix(wasTouch?'Hold the page':controller?'Hold A':'Hold E',fw/2,665,2,cream);
     g.restore()
   }
   taleBlack(Math.max(1-smooth01(t/.21),settle?smooth01((t-3.12)/.33):smooth01((finish-1.92)/.31)))
 }
 return {begin,step,paint}
})();
