// The return water from the washing floor. The bolts are accessible
// only from the sea. Save the opening, never a half-lifted grille.
const tailraceMouth=[8760,5140];
const raceLiftAt=new WeakMap();
fieldNotes.tailrace=['The millrace','Through the grille at the Back of the Mills and up under the laundry basket. The lever beside Rosa takes the kick out of the water.'];
function raceAxle(j){
 return (j.axle||0)+(j.brake?0:local)
}
function tailraceContact(contact){
 const j=arc.journey,k=j.choir,[x,y]=tailraceMouth;
 contact(x,y,k.race?'Up to the washing floor':'Unbar the millrace',()=>{
   if(!k.race){
     k.race=true;k.breath=1;raceLiftAt.set(k,T);recordNote('tailrace');
     // Let the diver brace on the iron long enough to see the gate go up.
     hero.vx*=.1;hero.vy*=.1;
     beep('haul');SFX.hydro?.('metal');ring(x,y,147,gold);
     for(let i=0;i<22;i++)fx(x+rnd(-45,45),y+62,rnd(-23,14),-rnd(84,235),1.2,'bubble',cream,rnd(2,6));
     return
   }
   j.axle=raceAxle(j);
   arrive('hours',746,674);
   if(!j.brake){hero.vx=275;hero.vy=-114;impulse(746,212)}
   SFX.hydro?.('air')
 },k.race?209:170,141)
}
function downTailrace(){
 const j=arc.journey;
 if(!j.choir?.race){
   beep('lock');impulse(746,57);
   note('Bolted on the sea side   /   Back of the Mills',3.3);return
 }
 const [x,y]=tailraceMouth;
 arrive('lowChoir',x,y+70,-1);
 if(!j.brake){hero.vx=-347;hero.vy=99}
 SFX.hydro?.('metal');ring(x,y,111,cold)
}

// Both ends use the same shaft, the same paddle tips and the same
// casting. Keep the hub centred on the axle of the painting.
function washWheel(x,y,axle){
 g.save();g.translate(x,y);g.rotate(-axle*.59);
 g.drawImage(art.hoursWorks,12,12,480,464,-133,-131,264,255.2);g.restore()
}
function washGrille(x,y,k,lift){
 g.save();g.translate(x,y);g.scale(k,k);
 const atlas=art.hoursWorks;
 g.fillStyle='#040d25';g.beginPath();g.arc(0,-114,74,Math.PI,rad);
 g.lineTo(74,137);g.lineTo(-74,137);g.fill();
 if(lift)shine(0,69,121,lift>.5?'#4bbeca9b':'#4bbeca46');
 // Mask the two chains and the portcullis independently of their stone
 // cheeks, so the opening grows from the sill up under the winch.
 g.save();g.beginPath();g.rect(-186,-363,354,517);g.rect(-61,-198,122,302);
 g.clip('evenodd');g.drawImage(atlas,1100,489,354,517,-186,-363,354,517);g.restore();
 g.save();g.beginPath();g.rect(-61,-198,122,302);g.clip();
 g.drawImage(atlas,1225,654,122,302,-61,-198-lift*271,122,302);
 g.restore();g.restore()
}
// A spare tie from the laundry basket caught on the west cleat.
// The two tails stream back independently, or hang slack at a stop.
function raceRibbon(stopped){
 const sway=stopped?.085:.16,wind=stopped?.18:1.21;
 function piece(angle,points){
   g.save();g.rotate(angle);g.scale(.62,.62);g.translate(-93,-20);
   g.beginPath();for(const [u,v] of points)g.lineTo(u,v);
   g.closePath();g.clip();
   g.drawImage(art.hoursWorks,1190,335,180,160,0,0,180,160);g.restore()
 }
 g.save();g.translate(-115,11);
 piece(wind+.07+sway*Math.sin(T*2.7),
   [[88,17],[90,73],[84,128],[69,116],[70,93],[57,80],[68,46],[78,26]]);
 piece(wind-.08+sway*Math.sin(T*2.1+1.7),
   [[100,18],[111,26],[120,51],[132,96],[119,105],[119,124],[97,140],[95,79]]);
 piece(wind*.6,[[82,10],[90,6],[106,10],[104,23],[96,31],[84,26]]);
 g.restore()
}
function tailracePaint(left,top,w){
 const [x,y]=tailraceMouth;
 if(x+258<left||x-235>left+w||y-522>top+H)return;
 const j=arc.journey,k=j.choir,t=raceAxle(j);
 const lift=k.race?settle01((T-(raceLiftAt.get(k)??-1))/.78):0;
 g.save();g.translate(x,y);
 // The return pipes stand on the floor. Bubbles carry scraps of soap
 // away from the outlet until somebody shuts the water off upstairs.
 for(let i=2;i>=0;i--){
   g.globalAlpha=.88-i*.24;
   g.drawImage(art.hoursWorks,546,58,450,390,-136,91+i*215,272,236)
 }
 g.globalAlpha=.91;
 for(const side of [-1,1]){
   line(side*69,-208,side*194,-522,'#060b26',9);
   line(side*69-2,-208,side*194-2,-522,'#7a6143',3)
 }
 washGrille(0,0,.82,lift);
 washWheel(0,-220,t);
 raceRibbon(j.brake);
 g.globalAlpha=1;
 if(!j.brake){
   for(let i=0;i<58;i++){
     const u=(t*.58+i*.38196)%1;
     const a=29*Math.sin(i*6.17+u*3),b=21*Math.cos(i*13.46);
     const sx=a-u*u*191,sy=65+b-u*179;
     g.fillStyle=i%4?'#81cae783':'#c2ffffbe';g.fillRect(sx,sy,1+i%3,2+i%2)
   }
 }
 shine(0,44,102+Math.sin(T*3)*10,k.race?'#76ffed40':'#ff8e284d');
 g.restore()
}
