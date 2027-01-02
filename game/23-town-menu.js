// The street stays visible while you talk. Write the current speaker above
// the actors, so the hands, stove, cup and expressions stay in view.
function liriaTalkBox(){
 const [speaker,text]=lines[0];
 if(place==='berta'&&afterDialog===finishDish&&(peanutAtBertas()||flags.plumb)){
   // Keep the eyes and paw free. Celia is just out of frame.
   g.save();
   const veil=g.createLinearGradient(0,566,0,720);
   veil.addColorStop(0,'#09041a00');veil.addColorStop(1,'#080321fa');
   g.fillStyle=veil;g.fillRect(-uiOrigin(),566,frameWidth(),154);
   write('“'+text+'”',480,654,27,cream,'center',793);
   pix(wasTouch?'Tap >':controller?'A >':'E >',923,651,2,cold,'right');
   g.restore();return
 }
 if(faceDialogue(speaker,text))return;
 g.save();if(place==='shore'||onRoofs()&&hero.y-scrollYpx<360||onChoir()&&underTalk())g.translate(0,396);else if(onRoofs()||onLine())g.translate(0,-30);
 box(53,103,854,189,'#070e2afa','#89bdd2');
 const cat=speaker==='Peanut'||speaker==='A brass collar';
 if(cat)paintPeanut(160,269,speaker==='Peanut'?10:8,1,.54);
 const x=cat?262:83;
 pix(speaker,x,130,3,gold,'left');prose(text,x,189,874-x,25);
 pix(wasTouch?'Tap >':controller?'A >':'E >',876,262,2,cold,'right');g.restore()
}
function liriaChoiceBox(){
 if(onChoir()&&liriaChoice.bell)return closeBell(liriaChoice);
 if(streetChoices())return;
 const m=liriaChoice;
 box(53,100,854,185,'#070e2afa','#89bdd2');
 pix(m.title,83,126,3,gold,'left');prose(m.text,83,186,791,25);
 m.options.forEach(([label],i)=>btn(label,480,310+i*58,492,46,m.index===i,()=>pickLiria(i),2))
}
function liriaHint(z){
 if(z.x<leftEdge()-40||z.x>leftEdge()+frameWidth()+40||z.tag==='east'||z.tag==='west')return;
 if(place==='shore'&&arc.liria.cup>=2&&arc.liria.cup<4)return;
 const person=['nico','inez','alma','mara','baker','tesa','baltasar','nera'].includes(z.tag);
 const y=Math.round(z.y+(person?-90:z.tag==='ferry'?-93:z.tag==='cat'?-26:-19)+3*Math.sin(clock*2+z.x));
 if(person){
   g.fillStyle='#071932';g.fillRect(z.x-15,y-10,31,17);g.fillRect(z.x-9,y+7,5,4);
   for(let i=-1;i<=1;i++){g.fillStyle=cream;g.fillRect(z.x-1+i*7,y-3,3,3)}
 }else{
   g.save();g.globalAlpha=.8;shine(z.x,y,23,'#ffa04868');gem(z.x,y,7,z.tag==='ferry'?cold:gold);g.restore()
 }
}
function liriaHUD(){
 const t=arc.liria;
 if(place==='shore'&&t.dipping){
   const ready=tideReady(t),msg=ready?(wasTouch?'Tap now':controller?'Y   Lift now':'E   Lift now'):t.misses?'Wait for high tide':'Wait for the turn';
   box(291,102,378,48,ink,ready?gold:cold);
   pix(msg,480,116,3,ready?gold:cold);return
 }
 if(place==='shore')return;
 if(t.cup===1||t.cup===2){drawCup(772,46,t.cup===2);if(t.cup===2)star(776,14,4,cold)}
}
function liriaMap(){
 const t=arc.liria;
 dark(.70);box(39,28,882,664,'#070f27fa','#78c8e5');
 pix('Santa Liria',480,56,4,gold);
 write(liriaTask(),480,116,23,cream,'center',810);line(75,148,885,148,'#525282');
 line(158,211,792,211,'#69bacd',4);line(430,211,430,297,'#69bacd',4);
 line(430,297,795,297,'#69bacd',4);
 const nodes=[['loft','Sail Loft',795,297],['shore','Outer Sea',159,211],['liria','Quay',430,211],['emporium','Gunsmith >',795,211],['lowerBell','Lower Bell',430,297]];
 for(const [id,name,x,y]of nodes){
   const here=id===place;box(x-85,y-20,170,42,here?'#174274':'#0d1737',here?gold:'#42527b');
   pix(name,x,y-6,2,here?gold:visited.includes(id)?cream:dim)
 }
 gem(place==='loft'?795:430+(place==='liria'?(hero.x-960)/15:0),place==='liria'?176:253,6,cold);
 pix('Fort Serein',630,174,2,arc.fort?.charter?gold:cold);
 if(t.fed)pix(flags.passage?'School >':'Stair',271,270,2,cold);
 pix('Peanut',t.cat?.at==='lowerBell'?428:t.cat?.act==='boat'?382:144,t.cat?.at==='lowerBell'?325:261,2,dim);pix('Nico',641,242,2,cold);
 pix('Alma  /  Inez',608,312,2,cold);pix('Ferry',503,257,2,dim);
 if(t.cup===4)pix('To Procession',166,313,2,cold);
 line(75,343,885,343,'#525282');
 pix('In your keeping',480,368,2,gold);
 const bag=[['','Chipped cup','Full cup','Place set','Guest at table'][t.cup],t.cup&&!t.batch?'Salt':'',t.picked&&!t.batch?'Oranges':'',
  t.rack&&!t.fed?'Sprat':'',t.rack&&!flags.knot?'Cord':'',t.fed&&!flags.knot?'Shuttle':'',flags.knot?'Racing knot':'',t.batch==='jar'?'Marmalade':'',t.net?'Boat share':'',flags.redTin==='carry'?'Red tin':'',flags.bakeryKey?'Stair key':''].filter(Boolean);
 const items=bag.join('  /  ');
 if(items.length>66)write(items,480,412,19,cold);else pix(items||'No provisions yet',480,405,2,cold);
 pix(hero.hp+'/'+hero.max+' HP   ·   '+coins+' G'+(t.net?'   ·   '+t.due+' G at the quay':''),480,446,2,cream);
 line(75,479,885,479,'#525282');
 write(!t.fed?'Peanut can smell the nets from the other end of town.':t.lace&&!t.lacePaid?'Nera works in the Sail Loft beside Inez. Take her the lace.':!flags.knot?'Inez can make use of that shuttle.':
    !t.batch?t.picked?'Take the salt and the oranges to Alma’s stove.':'Awnings above the cobbler lead to bitter oranges.':'Kick again underwater as the blue loop closes.',480,516,23,dim);
 ['Resume',muted?'Sound off':'Sound on','Rest','Quit','Quay'].forEach((s,i)=>btn(s,151+pauseSlot(i)*164,581,149,47,menuIndex===i,()=>actPause(i),2));
 write(['Stay in '+rooms[place].name+'.','Toggle music and effects.','Rest here and return to your point of entry.','Leave this run and return to the title.','Go back to the fishing quarter.'][menuIndex],584,660,21,dim,'center',548)
}
