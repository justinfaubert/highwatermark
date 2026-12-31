// The sound is the first strike on the water. Count from the saved street
// clock so a paused yard holds its breath and the shift change costs no beat.
const fishPeriod=1.73;
function fishCount(h,t=h.t){
 const day=t>h.t?h.day-1:h.day;
 return ((day-1)*240+t)/fishPeriod
}
function fishBeat(h,old){
 return !flags.divingMain&&Math.floor(fishCount(h,old))!==Math.floor(fishCount(h))
}
function inspectFish(h){
 beep('cup');
 if(!flags.divingMain)return say([[localHero(),'Somebody’s put a cork in him and bored a hole straight through it.']]);
 if(h.met&&h.belen.at==='patio'&&h.belen.action==='idle'){
   say([[localHero(),which==='celia'?'He’s dry. Where do you fetch the water?':'The hole’s clear. How far to the next tap?'],
     ['Belén','Thirty-two steps to Berta’s. Forty-six coming back with the can.']])
 }else say([[localHero(),'A pin goes right through the cork. Comes out dry.']])
}

// The original stream, its shadow and the froth are baked into the plate.
// Borrow the neighbouring plaster and the still end of the bowl before dusk
// goes on. Keep the shadow under the porcelain chin.
function patioStone(){
 g.save();
 g.beginPath();
 for(const p of [[410,426],[418,421],[432,421],[443,443],[444,488],[405,488]])g.lineTo(...p);
 g.clip();
 g.drawImage(art.patio,381,442,26,44,404,420,41,69);
 const shade=g.createLinearGradient(0,420,0,450);
 shade.addColorStop(0,'#130f41');shade.addColorStop(1,'#41195600');
 g.fillStyle=shade;g.fillRect(404,420,41,69);
 g.restore();
 g.drawImage(art.patio,391,487,12,7,404,487,46,7);
 g.drawImage(art.patio,379,493,19,7,397,493,66,7)
}
function patioFountain(h){
 const count=fishCount(h),beat=(count-Math.floor(count))*fishPeriod;
 const wet=!flags.divingMain;
 // Rise just before the spurt, then settle back into the socket.
 const t=beat>1?beat-fishPeriod:beat;
 const lift=wet?settle01((t+.47)/.1)*settle01((.18-t)/.38):0;
 g.save();g.translate(423+lift,420-lift);
 poly([[-11,-2],[-8,-8],[0,-10],[7,-6],[12,3],[7,10],[-5,10]],'#170f30');
 poly([[-9,-2],[-6,-7],[0,-8],[6,-5],[10,3],[-4,8]],'#90402a');
 poly([[-9,-2],[-6,-7],[0,-8],[5,-5],[-4,4]],'#d78a40');
 line(-7,-4,-2,-6,'#ffda92',2);line(-6,-2,-4,1,'#803423',2);
 line(-2,-4,-1,-2,'#9e552e',2);line(0,-6,2,-4,'#ffca7a',2);
 g.beginPath();g.ellipse(3,4,7.7,5.7,-.36,0,rad);g.fillStyle='#5c2525';g.fill();
 g.beginPath();g.ellipse(3,4,7,4.5,-.36,0,rad);g.fillStyle='#db853f';g.fill();
 line(-2,4,2,1,'#ffe69b',2);line(2,5,6,4,'#2a1530',3);
 if(wet){
   const bead=settle01((beat-.44)/.86);
   line(3,5,3,6+3*bead,'#5488dd',3+bead);
   line(2,5,2,6+2*bead,'#deffff',2)
 }
 g.restore();
 if(!wet)return;
 // A short plug of the original painted water. Head and tail fall under
 // the same acceleration. The last few drops part company with the tail.
 const fall=.36,p=clamp((t+fall)/fall,0,1),q=clamp((t-.09)/fall,0,1);
 if(p>q){
   const y=424+73*q*q,end=424+73*p*p;
   // The wet patch of shadow travels with the stream, just left of it.
   g.save();
   line(413,y+1,414,end,'#3414556b',10);
   const r=Math.min(7,(end-y)*.5);
   g.beginPath();g.moveTo(415,y+r);
   g.quadraticCurveTo(428,y-r,441,y+r);
   g.lineTo(441,end-r);g.quadraticCurveTo(430,end+r,415,end-r);
   g.clip();
   g.beginPath();g.moveTo(425,422);g.quadraticCurveTo(421,434,422,498);
   g.lineTo(438,498);g.quadraticCurveTo(439,434,428,422);g.clip();
   g.drawImage(art.patio,418,421,23,78,418,421,23,78);
   for(let i=0;i<7;i++){
     const r=((t+1)*3.2+i*.39)%1,x=426+4*r+3*Math.sin(i*5);
     const v=425+72*r*r;
     line(x,v,x+.6,v+2+9*r,i%3?'#dcffffe0':'#438af7c4',2)
   }
   g.restore()
 }
 for(let i=0;i<3;i++){
   const u=(t-.14-i*.066)/fall;
   if(u<0||u>=1)continue;
   const x=426+u*(6-i*4),y=425+72*u*u;
   line(x,y-2,x,y+2+4*u,'#4b7de8',5-i);
   line(x-1,y-1,x-1,y+1+3*u,'#efffff',2)
 }
 for(let i=0;i<2;i++){
   const u=(beat-i*.24)/.96;
   if(u<0||u>=1)continue;
   g.save();g.globalAlpha=1-u*u;
   g.beginPath();g.ellipse(430,497,6+38*u,1+2.1*u,0,0,rad);
   g.strokeStyle=i?'#8dd8ff':'#d4ffff';g.lineWidth=1.6;g.stroke();
   g.restore()
 }
 for(let i=0;i<16;i++){
   const u=(beat-i*.021)/(.32+.09*(i%4));
   if(u<0||u>=1)continue;
   const x=430+(i%2?1:-1)*(3+u*(31-i)),y=497-4*u*(1-u)*(21-i);
   g.fillStyle=i%3?'#f3ffff':'#70c8ff';
   g.fillRect(Math.round(x),Math.round(y),3,3)
 }
}
