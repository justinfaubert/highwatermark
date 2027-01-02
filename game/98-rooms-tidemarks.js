// The high-water marks. Brass plates let into walls all over the city, one to
// a flood, each at the height the water came to. They are the one thing in
// the game that is in every district, so they are how the districts add up:
// the same four floods, seen from a doorstep, a pulpit, a pump and a stage.
// Reading one is only standing in front of it.
//
// The names and years are proposals. So is the last plate, which is blank,
// and higher than the others, and has been polished.
const highMarks=[
 // room, x, y (world pixels in town, painting pixels in a painted place), plate, year, two lines
 ['waterside',206,706,0,'1888','To this hinge','for two days'],
 ['lucero',222,530,1,'1861','The eleventh step','of thirty-two'],
 ['azul',1216,520,2,'1861','The band went up','on the roof'],
 ['liria',424,462,3,'1888','Boats tied up','at the balconies'],
 ['coveredStairs',742,690,4,'1902','The watchman','asleep and dry'],
 ['coveredStairs3',500,676,5,'1902','One boot','Not claimed'],
 ['cisternLight',776,470,6,'1740','The first mark','Nobody cut it'],
 ['lowerBell',608,430,3,'1611','Heard from here','Not seen'],
 ['breakwater',92,392,0,'1888','Nine went in','to shut the gate'],
 ['hours',1290,352,2,'1902','Eleven hours','Not returned'],
 ['atrium',655,392,7,'1902','Row F floated','Encore refused'],
 ['farSide',300,414,0,'1902','The Dry','came up to here'],
 ['crown',2700,506,7,'','','']
];
const marksRead=()=>arc.journey?.marks||[];
function readMark(i){
 const m=marksRead(),id=highMarks[i][0];if(m.includes(id))return;
 m.push(id);beep('tink');
 if(m.length===1)recordNote('marks');
 if(id==='crown')recordNote('blank');
 if(id==='farSide')recordNote('dry')
}
// The plate close to, with the lettering cut into it.
function engrave(i,x,y,w,h){
 const [id,,,,year,a,b]=highMarks[i];
 if(viewFade>.8)readMark(i);
 const cut=(s,v,k)=>{if(!s)return;pix(s,x+w/2+1,v+1,k,'rgba(255,240,180,.30)','center',false);pix(s,x+w/2,v,k,'#1a0e04','center',false)};
 if(id==='farSide'){g.save();g.translate(x+w/2,y+h/2);g.rotate(Math.PI);g.translate(-x-w/2,-y-h/2)}
 cut(year,y+h*.30,6);cut(a,y+h*.54,2);cut(b,y+h*.62,2);
 if(id==='farSide')g.restore();
 // A cloth has been over it lately. Light runs across.
 const u=(T*.16)%1.6;if(u<1){g.save();g.beginPath();g.rect(x+w*.14,y+h*.18,w*.72,h*.62);g.clip();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,240,190,.20)';g.beginPath();const q=x-60+u*(w+120);g.moveTo(q,y);g.lineTo(q+34,y);g.lineTo(q-20,y+h);g.lineTo(q-54,y+h);g.fill();g.restore()}
}
const markSay=i=>()=>{const n=marksRead().length;return highMarks[i][0]==='crown'?'Nothing on it yet. Someone keeps it polished.':highMarks[i][0]==='farSide'?'It’s the right way up. I’m the wrong way up.':n<2?'A high-water mark. They’re on walls all over town.':'High-water marks read: '+n+' of '+highMarks.length+'.'};
function smallPlate(i,x,y){
 const img=art.floodPlates,c0=castCut.floodPlates[highMarks[i][3]];if(!img)return;
 const k=.1,w=c0[2]*k,h=c0[3]*k;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.translate(Math.round(x),Math.round(y));if(highMarks[i][0]==='farSide')g.rotate(Math.PI);
 g.drawImage(img,...c0,-w/2,-h/2,w,h);
 // The line itself runs off along the wall on both sides.
 g.fillStyle='rgba(255,214,130,.34)';g.fillRect(-w/2-26,0,24,1);g.fillRect(w/2+2,0,24,1);g.restore();
 if(!marksRead().includes(highMarks[i][0])&&Math.sin(T*1.7+i)>.93)star(x+w*.24,y-h*.2,4,cream)
}
for(const [i,[id,x,y]] of highMarks.entries()){
 const view={r:74,art:'floodPlates',cut:castCut.floodPlates[highMarks[i][3]],k:.98,say:markSay(i),over:(a,b,w,h)=>engrave(i,a,b,w,h)};
 if(paintedPlan[id]){
   const k=paintedPlan[id].k,ground=paintedPlan[id].ground.filter(([a,b,v])=>x*k>=a&&x*k<=b&&v>y*k).sort((a,b)=>a[2]-b[2])[0]?.[2]??paintedPlan[id].floor;
   folkFor(id,[{kind:'mark',x,y,i}]);paintedPlan[id].views.push({...view,x:x*k,y:ground,when:()=>abs(hero.y-ground)<150})
 }else{
   townMark(id,()=>{if(id==='crown')markPost(x,y);smallPlate(i,x,y)});
   townView(id,{...view,x,get y(){return {lucero:658,azul:632,hours:430}[id]||rooms[id]?.floor||584}})
 }
}
folkKinds.mark={paint(a){smallPlate(a.i,a.x-leftEdge(),a.y-scrollYpx)}};
// Storm Crown has no wall to let it into. It has a post of its own.
function markPost(x,y){
 const f=rooms.crown.floor;g.fillStyle='#120a22';g.fillRect(x-15,y-8,30,f-y+8);
 g.fillStyle='#6a5480';g.fillRect(x-13,y-6,26,f-y+6);g.fillStyle='#a98fc0';g.fillRect(x-13,y-6,4,f-y+6);
 g.fillStyle='#e0b25c';g.fillRect(x-18,y-12,36,6);g.fillRect(x-18,f-8,36,8)
}
// ---- bowls of water, all over town --------------------------------------------
// Nobody mentions them. They are on doorsteps and sills, they are clean, and
// they are full. Spoken of only if she asks the person whose door it is.
for(const [id,x,y,w] of [['azul',1118,632,34],['azul',1520,632,30],['liria',486,584,32],['lowerBell',372,584,30],['hours',1160,430,28],['heights',300,1848,30]])townMark(id,()=>scallop(x,y,w));
// ---- the other window -----------------------------------------------------------
// From the kitchen under the Bell you can see her balcony. Someone has been
// standing on the chair to do it, and has wet feet.
townView('lowerBell',{x:236,y:584,r:74,art:'bellKitchen',k:.34,say:()=>which==='celia'?'Alma’s back kitchen. Somebody’s been standing on the chair to see my window.':'Alma’s back kitchen. Somebody’s been standing on the chair, and their feet were wet.',
 over:(x,y,w,h,k)=>{const a=x+864*k,b=y+288*k,u=(clock*.5)%6;if(u<.5||u>.9&&u<1.4||u>1.8&&u<2)star(a,b,7,'#ffe9a8')}});
// ---- doors between town rooms and the new ones --------------------------------------
const townDoors={lucero:[{x:1058,y:658,n:'Down to the water side',tag:'stair',go:()=>enterPainted('waterside',1400,697,-1)}]};
// ---- visits from the title -------------------------------------------------------------
function visitBertas(){
 if(!selected){beginTale(0);endTale();return}
 const trip=decodeRun(pierVisits[selected]);
 if(!trip){registerNotice('Visit unavailable',true);return}
 resumeSnapshot(trip);resume();streetBook(arc.journey);skipStreet(40);
 const b=bertaBook();b.paw=0;b.out=false;enterPainted('berta',330,822,1);
 hint('The washing goes up to the roofs from the quay outside.',5)
}
function visitChain(){
 const trip=decodeRun(pierVisits[selected]);
 if(!trip){registerNotice('Visit unavailable',true);return}
 resumeSnapshot(trip);resume();streetBook(arc.journey);skipStreet(40);
 if(arc.liria)arc.liria.heard=true;plumb.shown=true;delete flags.fare;delete flags.plumb;Object.assign(plumb,{gateOn:false,gate:0,since:0,rec:null,told:false,turn:0});
 enterPainted('chainHouse',300,312,1)
}
