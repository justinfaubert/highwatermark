// These two sides of the street meet over Berta's ovens. Discovering
// the way from either end leaves the latch drawn on subsequent visits.
function linenStair(h,target){
 h.high.passage=true;recordNote('highCut');SFX.play('latch');
 if(target==='heights')arrive('heights',587,1152,-1);
 else arrive('lucero',1714,280,-1)
}
function collarLatch(q,h,i){
 if(h.high.passage){returnClose();return}
 if(i!==undefined)q.i=i;
 q.hit=clock;
 if(!q.i){beep('miss');return}
 SFX.play('latch');h.high.passage=true;recordNote('highCut')
}
function paintCatPlate(q,b){
 g.drawImage(art.lucero,1813,520,188,166,0,0,627,627);
 const x=q.i?415:212,y=q.i?345:300;
 if(!b.passage){
   shine(x,y,85+Math.sin(clock*4)*15,'#ffae5561');
   const flick=18+Math.sin(clock*3)*4;
   for(let i=0;i<4;i++){
     g.save();g.translate(x,y);g.rotate(i*rad/4);
     poly([[-10,-flick-21],[0,-flick],[10,-flick-21]],'#7d3516');
     poly([[-8,-flick-22],[0,-flick-4],[8,-flick-22]],cream);
     g.restore()
   }
 }
 line(390,338,442,340,'#271131',9);
 facet(415,346,14,b.passage?'#62feff':'#eb6136');
 if(b.passage){shine(415,345,94,'#82fbff9a');pix('P',415,371,3,cream)}
}
// A purse is a purse. The money Nera entrusts to you can be spent, and
// neither an import nor another visit to the Loft settles an unpaid bill.
function collectForNina(t){
 const b=arc.journey?.home?.high;
 if(b?.loss!==4||b.collected||b.account===11){cobbler(t);return}
 t.known.nera=true;
 const due=11-b.account;
 askLiria('Nera','First man who’d let me use his good knife. There’s a piece of my thumb in the window putty.',[
   ['Take Nina’s money   +'+due+' G',()=>{
     b.collected=true;coins+=due;beep('coin');recordNote('highWages');
     say([['Nera','He did the dancing shoes and I did the boats. Every September he’d come down and do a week on the school shoes for me.'],
       ['Nera','Leave it in his drawer on Calle del Aire. If you hand it to her she’ll give it back.']])
   }],
   ['Look at the soles',()=>cobbler(t)]
 ])
}
function payNina(q,b){
 if(b.account===11){returnClose();return}
 if(!coins){beep('miss');return}
 coins--;b.account++;q.changed=clock;beep('coin');
 if(b.account===11){recordNote('highPaid');beep('chair')}
}
function paintLedger(q,b){
 g.drawImage(art.keepsakes,631,2,619,619,0,0,627,627);
 g.fillStyle='#220e17ab';g.fillRect(0,0,627,627);
 g.save();g.translate(313,314);g.rotate(-.08);
 g.fillStyle='#13081ec9';g.fillRect(-232,-243,491,538);
 g.fillStyle=enamel(-260,528,['#b99268','#ffe8b3','#debd84','#ffeeaf','#bd8e5b']);
 g.fillRect(-248,-266,491,528);
 for(let i=0;i<760;i++){
   g.fillStyle=i%2?'#59311619':'#ffefec3a';g.fillRect(i*409%485-246,i*i*71%520-260,4,2)
 }
 for(let y=-194;y<220;y+=46)line(-241,y,237,y,'#6251775d');
 line(-198,-261,-198,251,'#c35240a6');
 g.fillStyle='#4a1e2e';g.textAlign='center';
 g.font='italic 39px Georgia, Liberation Serif, serif';g.fillText('Nera   ·   Sail Loft',0,-203,392);
 g.font='italic 30px Georgia, Liberation Serif, serif';
 g.fillText('September, eleven pairs',0,-151,410);
 g.fillText('School shoes    1 G   each',0,-107,400);
 if(b.account===11){
   g.save();g.rotate(.18);g.strokeStyle='#912937';g.lineWidth=6;g.strokeRect(-103,-70,206,64);
   pix('PAID',0,-55,5,'#912937','center',false);g.restore()
 }
 for(let i=0;i<11;i++){
   const x=(i%6-2.5)*74+(i<6?0:31),y=i<6?75:163;
   g.strokeStyle='#603d36';g.lineWidth=2;g.beginPath();g.arc(x,y,29,0,rad);g.stroke();
   if(i>=b.account)continue;
   const u=i===b.account-1?clamp((clock-q.changed)/.28,0,1):1;
   g.save();g.translate(x+(1-u)*47,y-(1-u)**2*305);g.scale(1,.55+.45*u);
   for(const [r,col] of [[32,'#462634'],[29,ormolu(-32,64)],[23,'#935538'],[20,ormolu(-23,46)]]){
     g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,rad);g.fill()
   }
   pix('G',0,-11,3,'#693116','center',false);g.restore()
 }
 g.restore()
}
