// Galván works one length of pipe on a sixty-second cycle. His position
// comes from the harbour watch, even if the diver is on another coast.
function potman(){
 const t=(arc.journey.home.t+240)%60;
 const depth=settle01((t-5)/13)*(1-settle01((t-27)/12));
 const run=settle01((t-1)/5)*(1-settle01((t-38)/6));
 return {x:1065-298*run+11*Math.sin(.7*t),y:1990+depth*1350+9*Math.cos(t*.63),t}
}
function bellPlate(id,x,y,w){
 const pic=seaSource('choirHands');
 if(pic)g.drawImage(pic,id%2*627,Math.floor(id/2)*627,627,627,x-w/2,y-w/2,w,w)
}
function lineWork(left,top,w){
 if(left>1470||top>3650||top+720<1740)return;
 const {x,y,t}=potman(),k=choirBook();
 // The line passes through an outrigger, clear of the return jet.
 const lip=surfaceAt(766);
 braided(766,lip,766,1750,4);braided(766,1750,x+10,y-79,4);
 clockWheel(766,1750,19,(y-1750)/18);
 const stop=t>=18&&t<27;
 if(stop){
   const r=61+12*Math.sin(T*4);
   shine(861,3522,r,'#ffa34582');star(861,3522,r/5,cream);
   line(x+77,y+79,861,3522,'#e1ad75',5)
 }
 g.save();g.translate(x,y);g.rotate(Math.sin(.62*t)*.036);
 bellPlate(2,0,0,198);
 for(let i=0;i<13;i++){
   const a=(T*.73+i/13)%1;
   g.strokeStyle='#a4deda8f';g.lineWidth=1.8;g.beginPath();
   g.arc(-64+Math.sin(29*a)*8,-38-178*a,3+i%4,0,rad);g.stroke()
 }
 shine(38,-12,46+8*Math.sin(T*4),'#ffb03a67');
 if(k.pot===1)star(91,-50,8+2*Math.sin(T*6),gold);
 if(k.pot>=2)bellPlate(3,51,69,52);
 g.restore()
}
// The tube is used for money as well as hot food. A paid account travels
// to the other kitchens. The day stamp is shared by all of them.
Object.assign(fieldNotes,{
 messTin:['The man in the little boat','Nuno made a pot for his father, who works the vertical pipe immediately west of the first kitchen. His boat comes up to the stove four times a watch.'],
 berthPay:['Galván’s money','Eighteen gold under the lid. I could use it. I could also give it to his son at the first bell.'],
 messMark:['A line of blue chalk','Nuno marked the bowls at the kitchens. One meal on the house each watch, wherever I come up.']
});
function bellMenu(picture,heading,title,text,opts){
 askLiria(title,text,opts);
 liriaChoice.bell={picture,heading}
}
function kettleTalk(){
 const k=choirBook(),t=potman().t,opts=[];
 if(k.pot===1)opts.push(['Pass him the pot',()=>{
   k.pot=2;coins+=18;beep('coin');recordNote('berthPay');
   bellMenu(0,'Widows’ Road','Galván','Count it. Eighteen. I can still buy my dinner. When you take him the lid, mind the little pile inside.',[])
 }]);
 opts.push(['Ask about the pipe',()=>{
   k.seen[choirCell(4620,2540)]=true;
   bellMenu(0,'The west riser','Galván','See the little mouths along the pipe? Roses get stuck in them. I put a ring on the sluice so I could get up to the yard and swear at the gardener.',[])
 }]);
 const words=k.pot===1?'He’s taken the shells off for me again. My tongue goes into the gap by itself. Keeps trying to count them.':
   k.pot>1?'Go on. I like the last inch of it cold.':t>17&&t<28?'Put a hand on that coupling. Can you feel it knocking? Nobody on the other end, either.':
   'That boy at the stove. All the way up the pipe I can hear him sharpening the knife. Hasn’t the sense to put a rag under the stone.';
 bellMenu(0,'The pipe boat','Galván',words,opts)
}
function feedLine(b,opts){
 const k=choirBook(),h=arc.journey.home,free=k.pot===3&&k.fed!==h.day;
 if(b.id===0&&k.pot===0)opts.push(['Make a pot for Galván',()=>{
   if(!k.bag[0]||!k.bag[1])return note('Need fennel + mussel');
   k.bag[0]--;k.bag[1]--;k.pot=1;beep('pickup');recordNote('messTin');
   bellMenu(3,'A dinner pail','Nuno','I’ve left the bread whole. He likes to tear it. Take it to the little boat on the pipe, just to the left of here.',[])
 }]);
 if(b.id===0&&k.pot===2)opts.push(['Give Nuno the 18 G',()=>{
   if(coins<18)return note('Need 18 G');
   coins-=18;k.pot=3;recordNote('messMark');beep('coin');
   bellMenu(1,'The first kitchen','Nuno','I’ll keep it for his teeth. See this blue chalk? One bowl a watch, in any kitchen on the line. Mind you take it.',[])
 }]);
 if(free)opts.push(['Take a bowl on the house',()=>{
   k.fed=h.day;heal();k.breath=1;
   bellMenu(3,reaches[reachAt(b.x)],'A blue mark',b.id?'Something rattles in the pipe. A white pot noses up through the floor. The bread’s still warm.':'He wipes the blue off the bowl with his thumb and fills it to the mark.',[])
 }]);
 return [
   'My father works the pipe just outside. Broke his teeth on a valve. Bring me a head of fennel and a mussel. I’ll make him something he can manage.',
   'His boat goes up and down the pipe to the left. You can meet him on the way or wait here for the light.',
   'Look at that lid. Dry as a bone. He licks it, you know. Did he leave you anything?',
   free?'Sit on the sack. I’m saving that chair for a man with a very sore mouth.':'Come back next watch. We’ll have the brown bread by then.'
 ][k.pot]
}
function closeBell(m){
 const {picture,heading}=m.bell;
 dark(.71);g.save();
 box(27,77,906,566,'#060f25f5','#856046');
 line(47,111,912,111,'#5e4350',2);
 line(47,608,912,608,'#5e4350',2);
 for(const u of [56,904])for(const v of [111,608])star(u,v,9,gold);
 const x=244;
 shine(x,335,253,'#97431e87');
 if(picture>=0){
   bellPlate(picture,x,337,396);
   if(picture===3)for(let i=0;i<3;i++){
     const a=(clock*.5+i/3)%1;g.globalAlpha=.25*Math.sin(a*Math.PI);
     shine(x+Math.sin(a*7)*13,238-120*a,49,cream)
   }
 }else lowRelic(-picture-1,x,551+3*Math.sin(clock),396);
 g.globalAlpha=1;
 line(69,537,416,537,'#8d5f4a',3);
 pix(heading,x,560,2,gold);
 pix(m.title,469,149,m.title.length<=23?3:2,gold,'left');
 prose(m.text,469,214,420,22);
 const nth=m.options.length>5?37:45;
 m.options.forEach(([s],i)=>btn(s,680,366+nth*i,414,nth-5,m.index===i,()=>pickLiria(i),2));
 g.restore()
}

// The glass fry feed on a vibration and scatter on contact. Catch their
// reflection, then try the rhythm yourself on the long dive home.
const glassFry=[[35040,3680],[39920,5180],[44440,3140]];
fieldNotes.glassFish=['The fish in the mirror','Beyond the Houses, a ring of fish closed on my echo. Sound close and kick through its middle while it shines. Look in the Black Vein, the Long Ear and East Lantern.'];
fieldNotes.fryBreath=['Gills of silver','All three shoals left a white dust in the seams of my clothes. On a long dive I can now recover a little air with each kick on the beat.'];
function schooling(k,x,y){
 if(x<33200||y<1570)return;
 for(const [i,[cx,cy]] of glassFry.entries()){
   const d=dist(x-cx,y-cy);
   if(d>495||k.scales&(1<<i))continue;
   if(!arc.journey.notes.includes('glassFish')){
     recordNote('glassFish');note('Sound. Kick through the silver ring.',3)
   }
   const s=k.ping;
   if(!s||d>119||T-s.at<dist(cx-s.x,cy-s.y)/1470||T-(hero.strokeAt??-1)>.41||dist(hero.vx,hero.vy)<360)continue;
   k.scales|=1<<i;k.breath=1;coins+=12;
   burst(cx,cy,37,cold,210);ring(cx,cy,270,cream);SFX.hydro?.('air');
   if(k.scales===7){recordNote('fryBreath');prize('Gills of silver   /   Kick in time for air')}
   else prize('Silver scales   +12 G')
 }
}
function shoals(left,top,w){
 const k=choirBook();
 for(const [j,[x,y]] of glassFry.entries()){
   if(abs(x-left-w*.5)>w*.5+530||abs(y-top-360)>760)continue;
   const caught=k.scales&(1<<j),s=k.ping;
   const tone=s?settle01((T-s.at-dist(s.x-x,s.y-y)/1470+.15)*4)*settle01((1.4-T+s.at)*3):0;
   const u=settle01(dist(hero.x-x,hero.y-70-y)/350);
   const pull=caught?0:Math.max(.5*(1-u),tone);
   g.save();g.translate(x,y);
   if(!caught)shine(0,0,286+70*pull,'#57dddd30');
   for(let i=0;i<84;i++){
     const a=i*2.4-T*(.37+.015*(i%16)+.12*Math.sin(i*7));
     const r=132+(1-pull)*(30+(i*37)%228)+16*Math.sin(T*2+i),dx=r*Math.cos(a);
     const dy=r*Math.sin(a)*(.44+.56*pull)+13*Math.sin(i+T*2.6);
     const size=1+(i%4)*.39,t=3*Math.sin(i+T*8);
     g.save();g.translate(dx,dy);g.rotate(a-1.57);g.scale(size,size);
     g.globalAlpha=(caught?.3:.66+.34*tone)*(.82+.18*Math.cos(i+T*5));
     poly([[-6,0],[-11,t-3],[-11,t+3]],'#7bb5de');
     poly([[-8,0],[2,-2],[7,0],[3,2]],i%4?'#8ff0f8':cream);
     line(-5,0,4,-1,tone>.36?cream:'#cef8fd',1.4);
     g.restore()
   }
   g.restore()
 }
}
