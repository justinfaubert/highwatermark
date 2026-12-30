// Copper bands and a sine scroller run on the menu clock even while play is paused.
const routeNames=['The Long Arcade','The Seventh Floor','Night Watch','The Service Shaft','First Light'];
function copper(y,w,x){
 for(const [i,col] of ['#321953','#ab5490','#feb063','#fff5b2','#e08c62','#813779','#432461','#20163e'].entries()){
   g.fillStyle=col;g.fillRect(x,y+i,w,1)
 }
}
function routePicker(){
 const cycle=dir=>{route=(route+dir+routeNames.length)%routeNames.length;beep('move');infoUpdate()};
 box(24,448,371,62,'#080c27e8','#6b5776');
 pix(routeNames[route],210,470,3,gold);
 for(const [x,s,d] of [[47,'<',-1],[372,'>',1]]){
   pix(s,x,469,3,cold);choiceRects.push([x-24,435,52,85,()=>cycle(d)])
 }
 choiceRects.push([74,448,272,60,()=>cycle(1)]);
 pix(['01   /   Campaign','02   /   Miramar','03   /   Endless','04   /   Dead letters'][route],28,414,2,cream,'left');
 const textLine=['THE LONG ARCADE   ·   TWO NOTES WILL WAKE THE ORGAN   ·   HOLD FIRE AND RELEASE TO BREAK A SHIELD   ·   STRIKE RED DARTS BACK WITH YOUR SABER   ·   ',
 'THE SEVENTH FLOOR   ·   A HOTEL IN THE LAKE   ·   ITS LAST GUEST HAS BEEN WAITING THIRTY YEARS FOR HIS CHANGE   ·   ',
 'NIGHT WATCH   ·   ENDLESS COMBAT   ·   EVERY FIFTH WAVE BELONGS TO THE REGENT   ·   BEAT YOUR LONGEST CHAIN   ·   ',
 'THE SERVICE SHAFT   ·   A PRAYER MUST BE SIGNED AND POSTED BEFORE THE LAST COLLECTION   ·   RETURN ALL UNCLAIMED LETTERS TO THE SEA   ·   '][route];
 scrollTitle(textLine)
}
function scrollTitle(textLine){
 g.fillStyle='#020519';g.fillRect(-uiOrigin(),677,frameWidth(),43);copper(677,frameWidth(),-uiOrigin());
 let off=clock*76,first=Math.floor(off/18);
 for(let i=0;i<=Math.ceil(frameWidth()/18);i++){
   const x=18*i-off%18-uiOrigin(),y=691+Math.sin(x*.018+clock*3)*4;
   const tint=['#b688f0','#c8b8ff','#e5f7ff','#fff5c7','#ffca86','#f591a5'];
   pix(textLine[(i+first)%textLine.length],x,y,3,tint[Math.round((Math.sin(clock*2+x*.01)+1)*2.5)],'left')
 }
}
function galleryMap(){
 if(inFort()){fortMap();return}
 if(inLiria()){liriaMap();return}
 if(postRoom()){postalMap();return}
 dark(.71);box(39,28,882,664,'#080d27f5','#bf8557');
 pix(waveRoom()?'Night Watch':'The Long Arcade',480,56,4,gold);
 write(task(),480,112,24,cream,'center',810);
 line(75,143,885,143,'#6f648b');
 if(waveRoom()){
   const stats=[['Wave',arc.wave],['Defeated',caught],['Best chain',arc.best]];
   for(let i=0;i<3;i++){
    let x=230+i*250;pix(stats[i][1],x,217,6,gold);pix(stats[i][0],x,281,3,cold)
   }
   write('Every fifth wave brings the Regent of Glass.',480,368,25);
   write('Hold Fire and release to pierce. Slash to turn shots with a pearl.',480,410,23,dim)
 }else drawAtlas();
 line(75,479,885,479,'#6f648b');
 let items=[flags.saber?'Sunsteel':'Saber',flags.round?'Wax':'Pistol',flags.spring?'Quick':'',flags.rights?'Toll':'',flags.bell?'Bell':'',flags.scale?'Scale':'',flags.harp?'Pearl':'',arc.north?'Split shot':'',arc.south?'Dash cut':'',flags.boots?'Boots':'',flags.familiar?'Unsent':'',flags.knot?'Knot':'',flags.cup?'Cup':'',flags.felt?'Felt':'',flags.pelican?'Eye':'',flags.mantle?'Mantle':''].filter(Boolean);
 if(items.join('  ').length>66){
   const cut=Math.ceil(items.length/2);
   pix(items.slice(0,cut).join('  '),480,493,2,cold);
   pix(items.slice(cut).join('  '),480,516,2,cold)
 }else pix(items.join('  '),480,504,2,cold);
 if(!waveRoom())pix(Object.keys(arc.cells).length+(inStory()?'/104':'/42')+' cells   ·   '+caught+' down   ·   '+arc.best+' best chain   ·   '+coins+' G',480,545,2,cream);
 else pix(which+'    /    '+coins+' G',480,536,2,cream);
 ['Resume',muted?'Sound off':'Sound on','Retry','Quit','Replay'].forEach((s,i)=>btn(s,151+i*164,581,149,47,menuIndex===i,()=>actPause(i),2));
 const explain=['Return to '+rooms[place].name+'.','Toggle music and effects.','Restart this room with full health and keep your equipment.','Leave this run and return to the title.',waveRoom()?'Restart from wave one.':'Bring back this room’s enemies to practice or hunt drops.'];
 write(explain[menuIndex],584,660,21,dim,'center',548)
}
function drawAtlas(){
 const X=i=>Math.round(161+58*i),Y=i=>[177,232,0,323,0,416][i],cellW=52,cellH=29;
 const labels={emporium:'Shop',viaduct:'Viaduct',atrium:'Orpheum',organ:'Organ',crown:'Crown',throne:'Regent',belfry:'Belfry',aviary:'Moth House',undertow:'Procession',ossuary:'Mouth',fontaine:'Spring'};
 g.save();g.fillStyle='#151838';
 for(let x=88;x<880;x+=14)for(let y=163;y<469;y+=14)g.fillRect(x,y,2,2);
 function link(x,y,u,v,ok=true){
   const x0=X(x),y0=Y(y),x1=X(u),y1=Y(v);
   g.setLineDash(ok?[]:[5,6]);line(x0,y0,x1,y1,ok?'#72dce7':'#765678',4);g.setLineDash([])
 }
 link(-1,3,3,3);link(3,3,3,1);link(3,1,8,1);link(3,3,3,5);link(3,5,8,5);
 link(5,3,6,3,arc.short);link(6,3,8,3);link(8,3,9,3,arc.north&&arc.south);link(9,3,12,3);
 link(6,3,6,1,arc.north);link(7,3,7,5,arc.south);
 if(visited.includes('soundings')){
   line(198,216,248,230,cold,2);
   if(flags.passage)line(256,230,X(3),Y(3),cold,2);
   gem(255,230,10,inSchool()?gold:cold);pix('School',247,251,2,cream)
 }
 if(visited.includes('fontaine'))link(7,0,7,1);
 // A compact section through the shaft. The gold line marks the newly
 // opened freight passage between the mailroom and the gunsmith.
 const hatch=postOpen()?cold:'#615073';
 if(arc.delivered){line(103,337,103,423,gold,3);line(103,423,167,423,gold,3)}
 line(167,374,167,423,dim,2);
 g.setLineDash(postOpen()?[]:[5,6]);line(167,423,X(3)-25,423,hatch,3);g.setLineDash([]);
 for(let i=0;i<4;i++){
   g.fillStyle=arc.cells['shaft'+i]?'#79d7ed':'#554c71';g.fillRect(151,368+16*i,32,13);
   g.fillStyle=arc.cells['shaft'+i]?'#214896':'#111531';g.fillRect(153,370+16*i,28,9)
 }
 line(183,374,203,374,dim);
 gem(213,374,9,arc.delivered?gold:arc.cells.court0?red:'#645578');
 pix('Shaft',167,439,2,arc.dead?cream:dim);
 if(postOpen())postSprite(1,269,419,45);
 for(const [id,caption] of Object.entries(labels)){
   if(id==='fontaine'&&!visited.includes(id))continue;
   let {mx,my,wide}=rooms[id],n=wide/W,y=Y(my);
   for(let j=0;j<n;j++){
     const x=X(mx+j),here=id===place&&j===Math.floor(hero.x/W),seen=arc.cells[id+j];
     g.fillStyle=here?gold:seen?'#87ddff':'#504870';g.fillRect(x-cellW/2,y-15,cellW,cellH);
     g.fillStyle=here?'#a65332':seen?'#1c4c9b':'#141832';g.fillRect(x-cellW/2+2,y-13,cellW-4,cellH-4);
     if(here){gem(x,y,10+Math.round(1.5*Math.sin(clock*5)),cream)}
     else if(!quietStory()&&id===place&&list.some(e=>!e.dead&&Math.floor(e.x/W)===j))gem(x,y,6,red);
     else if(id==='aviary'&&j===2||id==='ossuary'&&j===2)gem(x,y,8,(id==='aviary'?arc.north:arc.south)?cold:gold);
     else if(id==='throne')gem(x,y,8,flags.won?gold:red);
     else if(id==='emporium')pix('G',x,y-7,2,gold);
     else if((id==='atrium'||id==='organ'&&arc.cleared.organ)&&j===1)pix('+',x,y-7,2,cold);
   }
   if(id==='fontaine')pix(caption,X(mx)+43,y-6,2,cold,'left');
   else {
     const x=X(mx+(n-1)/2),top=y+(id==='emporium'?-37:23);
     g.fillStyle='#080d27';g.fillRect(x-caption.length*6-4,top-3,caption.length*12+8,21);
     pix(caption,x,top,2,id===place?gold:visited.includes(id)?cream:dim)
   }
 }
 pix('Forks',X(10),183,2,dim);
 gem(X(10)-16,221,11,arc.north?gold:'#55496d');gem(X(10)+16,221,11,arc.south?gold:'#55496d');
 pix('High / Low',X(10),252,2,cold);
 line(103,291,103,216,dim,2);
 line(103,216,198,216,dim,2);
 for(let i=0;i<5;i++){
   const ok=arc.cells[['shore0','liria0','liria1','lowerBell0','loft0'][i]];
   g.fillStyle=ok?cold:'#665477';g.fillRect(92+i*30,205,26,22);
   g.fillStyle=ok?'#184ba1':ink;g.fillRect(94+i*30,207,22,18)
 }
 for(let i=0;i<4;i++){
   g.fillStyle=arc.cells[(i<2?'saltPans':'weighHouse')+i%2]?cold:'#665477';
   g.fillRect(237+i*16,166,13,13)
 }
 pix('Fort',266,187,2,arc.fort?.charter?gold:dim);
 pix('Santa Liria',153,175,2,visited.includes('liria')?cream:dim);
 pix('< West',154,243,2,dim);pix('East',X(11),417,2,dim);
 g.restore()
}
function arcadeCredits(){
 if(postRoom()){postalEnd();return}
 picture(art.title);dark(.71);box(88,84,784,558);
 pix(inStory()?'First Light':'The Long Arcade',480,137,5,gold);
 write('The next morning the organ was gone.',480,245,28,cream);
 write(which==='celia'?'In its place stood a desk with a little brass bell.':'On the desk, a key. On the key, his father’s address.',480,287,25,cold,'center',713);
 copper(348,624,168);
 const mm=Math.floor(finalTime/60),ss=String(Math.floor(finalTime%60)).padStart(2,'0');
 pix(Object.keys(arc.cells).length+(inStory()?'/104':'/42')+' cells    '+caught+' down    '+mm+':'+ss,480,398,3,cream);
 pix(coins+' G   ·   '+arc.best+' best chain   ·   '+deathCount+' falls',480,450,2,gold);
 pix(flags.harp?'Pearl heart recovered':'A spring is hidden in the Moth House',480,492,2,dim);
 btn('Title screen',480,548,365,57,true,resetTitle)
}
