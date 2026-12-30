// Miniatures after dark. Each plate has its own little light source, a place
// for a glint, and sometimes a patch of water. Coordinates are in the 627px
// square on the plate. The resident's mark is the one hanging in the street.
const facePlates={
 Gaspar:['lockFaces',0,'sail', 67,165,350,153],
 Paz:     ['faces', 0,'lamp',  30,321,291,346,546,395],
 'Belén': ['faces', 1,'rose', 578,282,258,297,533,335],
 Berta:   ['faces', 2,'bread',533,210, 89,119],
 Teo:     ['faces', 3,'shell',559, 77,268,257,484,370],
 Amparo:  ['facesB',0,'coil',  39,233,261,308,518,444],
 Celia:   ['facesB',1,'shell',556,311,184,336,534,403],
 Silvio:  ['facesB',2,'sail', 582,181,255,453,538,363],
 Alma:    ['facesB',3,'bowl', 545,299,235,334],
 Nina:    ['nina',null,'felt',590,321,232,283]
};
const faceTurn={line:null,at:0,words:null};
function facePainting(plate,img,reveal){
 const [,f,,a,b,u,v,sea,tide]=plate;
 g.save();g.scale(188/627,188/627);
 g.beginPath();
 for(const p of [[58,0],[569,0],[627,58],[627,569],[569,627],[58,627],[0,569],[0,58]])g.lineTo(...p);
 g.closePath();g.clip();
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 if(f===null)g.drawImage(img,0,0,627,627);
 else g.drawImage(img,(f%2)*627+2,(f>>1)*627+2,623,623,0,0,627,627);
 // No input delay on a change of speakers. A reflection catches the
 // picture glass as the next face comes into the light.
 if(reveal<1){
   const x=1090*reveal-310;
   const glass=g.createLinearGradient(x,0,x+210,104);
   glass.addColorStop(0,'#ffdf9600');glass.addColorStop(.65,'#ffdf9625');glass.addColorStop(1,'#ffdf9600');
   g.fillStyle=glass;g.fillRect(0,0,627,627)
 }
 const flame=.67*Math.sin(6.3*clock+a)+.33*Math.sin(10.7*clock+b);
 shine(a,b,103+flame*25,'#ffaf4162');
 shine(a,b,38+flame*9,'#ffdb7a80');
 const flick=Math.max(0,Math.sin(1.65*clock+(f??0)))**32;
 if(flick>.025){
   g.save();g.globalAlpha=flick;
   shine(u,v,37,'#ffb54e92');star(u,v,17,'#fffbc4');g.restore()
 }
 if(sea)for(let i=0;i<12;i++){
   const phase=clock*(2+i%3)+11*i;
   if(Math.sin(phase)<.32)continue;
   g.fillStyle=i%3?'#ffd07c99':'#bbe9ffa8';
   g.fillRect(sea+i*19%76-24+5*Math.cos(phase),tide+i*23%64,8+i%7,3)
 }
 g.restore()
}
function faceFrame(plate,img,x,right,reveal){
 g.save();g.translate(x,94);if(right)g.scale(-1,1);
 // Recessed portrait with stepped gold bevels and a blue enamel corner fan.
 for(const [r,c] of [[107,'#0b0723'],[104,ormolu(-104,208)],[101,'#692e38'],[99,'#ffcb74'],[98,'#0f315c'],[96,ormolu(-96,192)],[95,'#29122d']]){
   const d=r-18;
   poly([[-d,-r],[d,-r],[r,-d],[r,d],[d,r],[-d,r],[-r,d],[-r,-d]],c)
 }
 g.save();g.translate(-94,-94);facePainting(plate,img,reveal);g.restore();
 for(const side of [-1,1]){
   for(const up of [-1,1]){
     g.save();g.scale(side,up);g.translate(97,97);
     poly([[-38,3],[-20,-5],[-6,-20],[3,-38],[4,-13],[-13,4]],'#121836');
     for(let i=-1;i<=1;i++){
       const s=21-i*13,t=21+i*13;
       poly([[-10,-8],[-s,-t],[-8,-10],[-6,-6]],ormolu(-31,28))
     }
     gem(-9,-9,7,'#ffc458');g.restore()
   }
   for(let j=-12;j<=12;j++){
     g.fillStyle=j%2?'#fff1ae':'#a54933';
     g.fillRect(j*6-1,side*101-1,2,2)
   }
 }
 // The enamel fitting is also a clue to a resident's door.
 // Lower the boot on Nina’s frame to keep the oil lamp in view.
 streetCameo(plate[2],99,plate[0]==='nina'?49:0);g.restore()
}
function facePanel(w,accent){
 lacquerStrip(0,94,w,188);
 g.fillStyle=enamel(7,174,['#102d53','#0e1c42','#080f30','#091334','#112b51']);
 g.fillRect(12,7,w-24,174);
 // Engraved waves on the underside of the blue glass.
 for(let j=0;j<4;j++){
   g.strokeStyle=j%2?'#439fd92f':'#81a4ff2a';g.lineWidth=1;
   g.beginPath();
   for(let x=16;x<w-13;x+=4)g.lineTo(x,170+j*2+Math.sin(x*.047+j*.57)*3+Math.sin(x*.1+j*.44)*1.7);
   g.stroke()
 }
 for(const x of [12,w-12]){
   line(x,11,x,177,'#386291',2);
   for(let i=0;i<13;i++){
     const y=22+i*12;
     g.fillStyle='#ffd79695';g.fillRect(x-2,y-1,4,2)
   }
   gem(x,94,7,accent)
 }
}
function faceLines(text,w){
 // Fit complete lines, keeping the last pair of words together when possible.
 // The full sentence is always available on the first frame.
 const words=text.split(/\s+/);
 let size=28,rows;
 for(;size>=20;size--){
   g.font='bold '+size+'px Georgia,"Liberation Serif","Noto Serif",serif';
   rows=[];let row='';
   for(const word of words){
     const next=row?row+' '+word:word;
     if(row&&g.measureText(next).width>w){rows.push(row);row=word}
     else row=next
   }
   rows.push(row);
   if(rows.length*size*1.18<=110||size===20)break
 }
 const last=rows.length-1;
 if(last&&rows[last].length<12){
   const prev=rows[last-1],i=prev.lastIndexOf(' ');
   const pair=prev.slice(i+1)+' '+rows[last];
   if(i>0&&g.measureText(pair).width<=w){rows[last-1]=prev.slice(0,i);rows[last]=pair}
 }
 return {text,w,rows,size}
}
function faceWords(text,x,w){
 if(faceTurn.words?.text!==text||faceTurn.words.w!==w)faceTurn.words=faceLines(text,w);
 const {rows,size}=faceTurn.words,last=rows.length-1;
 const step=Math.min(Math.round(size*1.2),108/rows.length);
 rows.forEach((s,i)=>write(s,x,Math.round(111+(i-last/2)*step),size,'#fff5d5','left',w))
}
function faceDialogue(speaker,text){
 if(!inStory()||!onDock()&&!inWard()&&!['heights','relay','loftway','hours','lowerBell'].includes(place))return false;
 if(!Object.hasOwn(facePlates,speaker))return false;
 const plate=facePlates[speaker],img=art[plate[0]];
 if(!img?.naturalWidth)return false;
 if(faceTurn.line!==lines[0]){faceTurn.line=lines[0];faceTurn.at=clock}
 const reveal=clamp((clock-faceTurn.at)/.37,0,1);
 const right=speaker==='Celia'||speaker==='Silvio';
 // On the Mill’s middle walk, leave the skyline open and use the dark
 // space below the metal deck. In a kitchen the faces belong above it.
 const feet=hero.y-scrollYpx;
 const y=feet<451?494:clamp(Math.round(feet-384),84,112);
 const w=848,x=right?38:237,end=right?w-237:w-38;
 const hue=right?'#7bdcfc':'#ffc95e';
 g.save();g.translate((W-w)/2,y);
 facePanel(w,hue);
 faceFrame(plate,img,right?w-94:94,right,reveal);
 const letters=enamel(23,30,['#fffeea','#ffde86','#ffa743','#fff1b5']);
 pix(speaker,x,24,4,letters,'left');
 const start=x+speaker.length*24+15;
 const key=wasTouch?'Tap':controller?'A':'E',next=end-(wasTouch?64:42);
 line(start,38,next-24,38,'#784c57',2);
 line(start,37,next-24,37,'#e4b671',1);
 gem(start,37,4,hue);gem(next-24,37,4,hue);
 if(reveal<1)shine(lerp(start,next-24,reveal),37,15,'#ffda8877');
 lacquerStrip(next-4,37,end-next-5,30);
 pix(key,(next+end)/2-7,30,2,cream);
 const k=end-2+Math.round(Math.sin(clock*4)*2);
 poly([[k,30],[k+9,37],[k,44]],hue);
 faceWords(text,x,end-x);
 g.restore();return true
}
