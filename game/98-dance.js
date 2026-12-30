// At the Lido, in the street and through the tower glass. The women
// share the same beat. Paz loses one count, looks down and starts again.
function dancePaz(x,y,t){
 const edge=Math.min(t,9-t);
 castShade(x,y,31);
 g.save();g.translate(x,y);g.imageSmoothingEnabled=true;
 if(edge<.15){
   // Her familiar jacket and lantern pass through the front-facing cel.
   g.scale(.357,.357);g.drawImage(art.paz,1331,444,443,443,-218,-430,443,443);
   shine(-60,-196,136,'#ffa32d7b');g.restore();return
 }
 let f;
 if(edge<.34)f=0;
 else if(edge<.6)f=1;
 else if(edge<.8)f=2;
 else if(t<1.17||t>7.98)f=4;
 else if(t<2.36)f=4+Math.floor(((T+3.22)%3.68)/.46);
 else if(t<2.69)f=2;
 else if(t<3.39)f=3;
 else f=4+Math.floor((T%3.68)/.46)%8;
 const u=362*(f%4),v=362*Math.floor(f/4);
 const heel=[163,519,884,1244,166,529,891,1253,181,545,905,1268][f];
 const floor=[354,716,1079][f>>2];
 g.scale(-.423,.423);
 // Keep the lantern on the paving between them, clipped from the cel
 // where her fingers first let go. Only the little brass hoop is free.
 if(f>=2){
   g.fillStyle='#0b082a89';g.beginPath();g.ellipse(102,0,33,6,0,0,rad);g.fill();
   g.beginPath();g.arc(102,-58,14,Math.PI,rad);
   g.strokeStyle='#190e29';g.lineWidth=5;g.stroke();
   g.strokeStyle='#e6a742';g.lineWidth=2;g.stroke();
   g.drawImage(art.pazDance,591,293,60,61,72,-61,60,61)
 }
 g.drawImage(art.pazDance,u,v,362,362,u-heel,v-floor,362,362);
 const lx=f?102:114,ly=f?-30:-100;
 shine(lx,ly,131,'#ffa02a70');shine(lx,ly,44+4*Math.sin(6*T),'#ffeb6fb2');
 g.restore()
}
