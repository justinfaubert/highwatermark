// The balcony warden's folding fan is fitted to the boss of his shield.
// The iron quill in the middle can't be turned. The two gold ones can.
const fanLock=.22,fanSpread=.22;
const fanParts=(()=>{
 const inks={k:'#0b061c',d:'#49142b',b:'#9c471e',o:'#ed9124',g:'#ffdc71',w:'#fffee2',
   s:'#493960',m:'#817a9d',p:'#d7c3ce',r:'#ff3a31',t:'#1e6a79',a:'#5cfae9'};
 function cut(rows){
   const tile=document.createElement('canvas');
   tile.width=Math.max(...rows.map(r=>r.length));tile.height=rows.length;
   const c=tile.getContext('2d');
   rows.forEach((r,y)=>[...r].forEach((v,x)=>{
     if(inks[v]){c.fillStyle=inks[v];c.fillRect(x,y,1,1)}
   }));
   return tile
 }
 return {
   vane:cut([
     '                kkkkkkkkkkk',
     '          kkkkkkggwwwwggok',
     '      kkkkggwwgobdddkoobk',
     '   kkkgwwgobddkkttatkdok',
     '  kgwwgobdksmmktawtkbgk',
     ' kgobdksmpmpmkkttkkbok',
     'kobdksmpmsskkdddbbok',
     'kdksmsskkdbboogggok',
     'kdkdbboggggobbddkk',
     'kboggbbdddkkkkkk',
     'kbbdkkkkkk','kkk'
   ]),
   dart:cut([
     '   kkk      kkk  kkk',
     ' kkgggkkkkkkgwkkkogwkk',
     'kgwwowwwwwggowggggwwwgkk',
     'kobgbgoooooobgobdogoogwgok',
     'kdbobobdddbbdbbdkkdoggokk',
     ' kkbbbkkkkkkdbkkkbgokk',
     '   kkk      kkk  kkk'
   ]),
   spine:cut([
     '    kkkk       kkk  kkkkk',
     ' kkkgwwgkkkkkkkgwgkkgwbddkk',
     'kpwwoggbpwwwwwpogbpppmppmmkk',
     'ksmmbgommmmmmmmbgomssskkkkkkkk',
     'kskkbobkkkkkkkkbobkddrrrgggrrrkk',
     'kkdkbobkkkkkkkkbobkkkkkkkkkkkk',
     ' kkkdobdsssssssdodsmsmsmsskk',
     '   kdbbdkkkkkkkdbdkksmskkk',
     '    kkkk       kkk  kkk'
   ]),
   boss:cut([
     '    kkkkk','  kkggwwgkk',' kgwgobbgwgk',' kgokkkkkogk',
     'kgokdrrrdkbok','kwbkrrwwrkbok','kwbkrrgrrkbok','kgbkdrrrdkbok',
     'kobkddrdkkbok',' kbokkkkdobk',' kbobddbobdk','  kkobbodkk','    kkkkk'
   ])
 }
})();
function drawFanWarden(e,pose){
 // Brace in the planted shield pose. The sword swing resumes on the floor.
 const hurt=pose.phase==='hurt';
 drawFoe(g,art,{...pose,phase:hurt?'hurt':'idle',vx:0});
 const wind=e.phase==='wind',rest=e.phase==='rest',f=e.face;
 const x=Math.round(e.x)+28*f,y=Math.round(e.y)-10;
 const a=Number.isFinite(e.aim)?e.aim:Math.atan2(hero.y-76-e.y,hero.x-e.x);
 const loaded=wind&&e.cool<=fanLock;
 const q=wind?clamp(1-e.cool/e.span,0,1):0;
 const kick=rest?clamp(1-e.age/.21,0,1):0;
 // Stow the quills in the shield before he jumps down to fence.
 const stow=rest&&(e.pattern>=2||e.hp<e.max)?clamp(1-e.cool/.23,0,1):0;
 const open=wind?clamp(e.age/(e.span-fanLock),0,1):kick;
 const spread=open*open*(3-2*open);
 if(wind)for(let j=-1;j<=1;j++)drawWake(x,y,a+j*fanSpread,379,q,j===0);
 g.save();g.imageSmoothingEnabled=false;
 g.translate(x+(hurt?8*f:0),y-(hurt?9:0));g.scale(f,1);
 const pitch=Math.atan2(Math.sin(a),f*Math.cos(a));
 g.rotate(.34+(pitch-.34)*(wind?Math.min(1,e.age*6):kick)+.32*stow);
 if(stow)g.scale(1-.84*stow,1-.71*stow);
 const {vane,dart,spine,boss}=fanParts;
 for(const side of [-1,1]){
   g.save();g.scale(1,side);
   for(let j=3;j>0;j--){
     g.save();g.rotate(-.21-j*(.14+.39*spread));
     g.drawImage(vane,-6,-7,Math.round(31+12*spread+j*3),17);g.restore()
   }
   g.rotate(-fanSpread);
   g.drawImage(dart,Math.round(-1+10*spread-14*kick),-8,33,9);
   g.restore()
 }
 const slide=Math.round(10*spread-18*kick);
 g.drawImage(spine,slide-6,-6,46,13);
 g.drawImage(boss,-8,-9,17,18);
 if(loaded){
   shine(48,0,24,'#ff3612ce');star(48,0,5,cream);
   for(const j of [-1,1])star(39,j*11,3,gold)
 }
 g.restore()
}
