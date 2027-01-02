// Santa Liria's makers repeat the same mark on buttons, earrings, and
// ship's instruments. Draw the inlays on the game's logical pixel grid.
function enamel(y,h,tones){
 const v=g.createLinearGradient(0,y,0,y+h);
 tones.forEach((c,i)=>v.addColorStop(i/(tones.length-1),c));
 return v
}
function ormolu(y,h){
 return enamel(y,h,['#fff4bc','#efa33f','#c86528','#fff9cd','#ffc75c','#924029','#542448'])
}
function facet(x,y,r,col='#ff3844'){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(r/12,r/12);
 const cut=[[-10,-2],[0,-14],[10,-2],[10,6],[5,11],[-5,11],[-10,6]];
 g.strokeStyle='#080820';g.lineWidth=5;poly(cut,'#051328');g.stroke();
 g.lineWidth=2.4;g.strokeStyle=ormolu(-12,24);g.stroke();
 poly([[-8,5],[-6,-3],[0,-11],[8,-2],[8,5],[3,10],[-3,10]],enamel(-9,19,['#fff2bb',col,'#68072f','#2a092f']));
 poly([[-7,3],[0,-5],[4,4],[-2,10]],col);
 poly([[0,-5],[6,-1],[4,4]],'#ffc7ac99');
 poly([[5,4],[8,4],[3,9],[-2,10]],'#ffab8d99');
 g.fillStyle='#fff8ee';g.fillRect(-4,-4,3,5);g.fillRect(-5,-3,5,2);
 g.restore()
}
function compassRose(x,y,k,silver=false){
 g.save();g.translate(x,y);g.scale(k,k);
 const band=ormolu(-39,80);
 for(const [r,col] of [[38,'#07071b'],[36,band],[33,'#301334'],[31,band],[29,'#091033']]){
   g.beginPath();g.arc(0,0,r,0,rad);g.fillStyle=col;g.fill()
 }
 for(let i=0;i<24;i++){
   g.rotate(rad/24);
   line(0,-27,0,i%3?-24:-21,i%3?'#a87153':cream,i%3?1:2);
   if(i%3)continue;
   const l=i%6?23:33;
   poly([[-6,-9],[0,-l],[0,0]],silver?'#afefff':'#ffe590');
   poly([[6,-9],[0,-l],[0,0]],silver?'#547fc4':'#b7652e')
 }
 g.rotate(-Math.PI/4);
 g.beginPath();g.arc(0,0,14,0,rad);g.fillStyle=ink;g.fill();
 facet(0,0,9,silver?'#26d5fc':'#fc334a');
 g.restore()
}
function featherWing(x,y,dir,k){
 g.save();g.translate(x,y);g.scale(dir*k,k);
 const goldLeaf=ormolu(-26,45);
 for(let i=0;i<5;i++){
   const l=92-i*14,t=-24+10*i;
   poly([[0,-12+i*3],[18,t*.29],[l-12,t+4],[l,t],[l-10,t+11],[l-18,t+13],[18,13],[0,8]],'#180e31');
   poly([[2,-10+i*3],[19,t*.29+1],[l-12,t+5],[l-4,t+3],[l-14,t+10],[18,11],[2,6]],goldLeaf);
   line(18,t*.29+2,l-15,t+6,i%2?'#f7b66d':'#fff4c5',1.7);
   line(14,t*.29+6,l-15,t+9,'#883c34',1.3)
 }
 gem(5,0,12,gold);gem(19,-1,6,cold);g.restore()
}
function cartouche(x,y,w,h,active,light='#a57851'){
 const d=Math.min(10,Math.floor(h/4));
 function edge(i,c){
   const a=x+i,b=x+w-i,t=y+i,u=y+h-i,o=Math.max(2,d-i*.45);
   poly([[a+o,t],[b-o,t],[b,t+o],[b,u-o],[b-o,u],[a+o,u],[a,u-o],[a,t+o]],c)
 }
 edge(-3,'#060622');
 edge(0,active?ormolu(y,h):enamel(y,h,[light,'#504065','#ab826a','#432448']));
 edge(2,'#0a102a');
 edge(4,active?'#f2aa52':'#274677');
 edge(5,enamel(y,h,active?['#2d4c85','#172655','#172249','#2b2854','#62304c']:['#14264a','#090f29','#111c3a']));
 if(w>94){
   line(x+14,y+6,x+w-15,y+6,active?'#ffe6a3aa':'#5777a1a8',1);
   for(const s of [-1,1]){
     const a=x+w/2+s*(w/2-6);
     if(active)gem(a,y+h/2,d*.81,gold);
     else{line(a,y+d,a,y+h-d,'#597797',1);star(a,y+h/2,2.3,'#d9a663')}
   }
 }
}
function scrollFrame(x,y,w,h){
 for(const a of [x,x+w])for(const b of [y,y+h]){
   g.save();g.translate(a,b);g.scale(a===x?1:-1,b===y?1:-1);
   const metal=ormolu(-4,27);
   poly([[-4,38],[-4,-4],[40,-4],[24,6],[14,8],[6,22]],'#151333');
   poly([[-2,33],[-2,-2],[36,-2],[24,3],[9,5],[4,11]],metal);
   line(8,18,19,8,'#936391',2);gem(6,6,8,gold);
   for(let i=0;i<2;i++){star(3,32+i*7,2,cold);star(32+i*7,3,2,cold)}
   g.restore()
 }
}
// Two dark engraved wings around the original 4:3 painting. The moving
// tide line traverses the whole screen, including the old central panel.
function titleWings(){
 const side=uiOrigin();if(!side)return;
 for(const d of [-1,1]){
   g.save();g.translate(d<0?0:W,0);g.scale(d,1);
   g.fillStyle=enamel(0,720,['#01041a','#101345','#291b53','#050a22','#00000c']);
   g.fillRect(0,0,side,720);
   // The planet's orbit is engraved into each leaf of the cover.
   for(let k=0;k<7;k++){
     g.strokeStyle=k%2?'#5c427167':'#7c557338';g.lineWidth=2;
     g.beginPath();g.ellipse(80,264,41+k*8,248-k*5,.42-k*.14,0,rad);g.stroke()
   }
   for(let k=0;k<67;k++){
     const x=11+(k*71)%140,y=18+(k*103)%480;
     g.globalAlpha=.55+.4*Math.cos(clock*1.6+k);star(x,y,k%8===0?3:1,k%6?'#aacef4':gold)
   }
   g.globalAlpha=1;
   for(let k=0;k<56;k++){
     const x=(k*47+clock*(8+k%7))%149;
     const c=k%5?'#588aaf':'#e5d3ff';
     line(x,374+k%20,x+11,374+k%20,c,1)
   }
   const rail=enamel(15,650,['#f4b453','#753950','#fcc76c','#57345e','#d68542']);
   for(const x of [1,7,150,157])line(x,0,x,720,rail,x%2?2:1);
   for(const a of [1,-1]){
     g.save();g.translate(80,239);g.scale(1,a);
     for(const s of [1,-1]){
       for(let j=0;j<4;j++){
         const x=s*(54-j*10);
         g.strokeStyle=j===1?'#eabb63':j===3?'#956251':'#553969';g.lineWidth=2;
         g.beginPath();g.moveTo(s*9,180);
         g.bezierCurveTo(x,120+j*11,x*1.43,46,x*.22,37);g.stroke()
       }
       poly([[s*3,180],[s*15,141],[s*2,152]],ormolu(139,48))
     }
     gem(0,161,7,cold);gem(0,178,11,gold);
     line(0,187,0,220,'#ce784b');star(0,219,6,cream);
     g.restore()
   }
   // The miniature hands run in contrary directions.
   g.save();g.translate(80,239);g.rotate(d*.085*clock);
   compassRose(0,0,1.47,d>0);g.restore();
   star(80,188,4+2*Math.sin(clock*3),cream);
   for(let i=0;i<8;i++){
     const y=501+i*22;
     for(const s of [-1,1]){
       line(80,y,80+27*s,y+12,'#503258',3);
       line(80,y,80+27*s,y+11,'#be7952',1)
     }
     gem(80,y,4+3*Math.sin(Math.PI*i/7),i===3||i===4?cold:gold)
   }
   g.restore()
 }
}
function windTitle(){
 titleWings();
 g.fillStyle=enamel(399,279,['#050d2499','#03051abf','#03061cf8','#010517']);
 g.fillRect(0,399,W,278);copper(398,W,0);
 for(const s of [-1,1]){
   featherWing(480+s*203,444,s,1.25);
   line(480+s*320,444,480+s*449,444,'#b8805c',2);
   gem(480+s*449,444,5,cold)
 }
 pix(route===4?'First Light':routeNames[route],480,route===4?426:432,route===4?5:3,enamel(426,35,['#fff9de','#ffda7b','#f09449','#fff0ae']));
 for(const i of [-1,1])gem(480+172*i,487,6,gold);
 pix(route===4?'The Red Sash  /  0.40':'Visits  /  Archive',480,481,2,cold)
}
function headInlay(p){
 const split=uiOrigin(),w=Math.max(154,p.max*24+18);
 g.save();g.translate(15-split,13);
 const cut=[[36,-2],[w+52,-2],[w+68,12],[w+52,40],[45,40]];
 poly(cut,'#05091dde');
 for(const [y,c] of [[0,'#fcc374'],[2,'#76517b'],[31,'#a36754']])line(40,y,w+54,y,c,2);
 for(let j=0;j<p.max;j++){
   const x=75+j*24;
   if(j<p.hp)facet(x,16,11);
   else{gem(x,16,12,'#68527b');line(x-3,12,x+3,19,'#361f48',4)}
 }
 const b=Math.round((w-9)*p.power/100);
 g.fillStyle='#050717';g.fillRect(42,32,w+12,15);
 g.fillStyle=ormolu(32,13);g.fillRect(46,32,w+6,13);
 g.fillStyle='#17183f';g.fillRect(46,34,w+4,9);
 g.fillStyle=enamel(34,8,['#effffe','#28cdfc','#1274bb','#784998']);g.fillRect(55,35,b,7);
 gem(w+52,38,9,flags.bell&&p.power>=100?gold:cold);
 compassRose(29,23,.893,which==='silvio');
 g.restore();
 const x=934+split;
 const width=20*String(coins).length+51;
 g.save();g.translate(x,0);
 cartouche(-width,12,width+2,39,false,'#f0b164');
 g.imageSmoothingEnabled=true;g.save();g.beginPath();g.arc(-width+19,31,15,0,rad);g.clip();
 g.drawImage(art.hud,1291,14,63,64,-width+2,14,34,34);g.restore();
 pix(coins,-8,21,3,cream,'right');
 g.translate(-15,76);cartouche(-24,-20,49,39,false);
 for(let i=0;i<3;i++){
   const u=-14+9*i,v=i%2?-11:-7;
   poly([[u,v],[u+9,-18-v],[u+9,3-v],[u,v+21]],i%2?'#c88043':'#ffe0a7')
 }
 line(-12,3,-5,0,'#983d44',2);line(-5,0,3,3,'#983d44',2);
 gem(6,-3,6,cold);
 g.restore();choiceRects.push([x-43,54,57,51,()=>press.add('pause')])
}
