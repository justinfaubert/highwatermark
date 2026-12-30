// The sail loft is one chart cell with a longer deck. Both merchants
// remember the same contract across crossings, checkpoint retries and saves.
const freightRoutes=[
 ['Salt run','Win a charter at Fort Serein.',12,24],
 ['Moth run','Open the high road through the Moth House.',20,42],
 ['Bone run','Open the low road through the Mouth of the Deep.',20,42]
];
function freightDone(i){
 const t=arc.liria;
 return (t?.freight===i&&t.docked)||!![arc.fort?.charter,arc.north||arc.cleared.aviary,arc.south||arc.cleared.ossuary][i]
}
function broker(t){
 t.known.baltasar=true;
 if(t.paid){say([['Baltasar','Did you spend it? Good. I like to think of my money seeing something of the world.']]);return}
 if(t.freight!=null){
   const [name,goal,cost,pay]=freightRoutes[t.freight];
   if(!freightDone(t.freight)){say([['Baltasar',goal+' Your share is '+pay+' G the day the ship gets home.']]);return}
   askLiria(name,'She’s in. I left your money in the toe of the captain’s boot.',[
     ['Collect   +'+pay+' G',()=>{t.paid=true;coins+=pay;recordNote('paid');prize('Passage   +'+pay+' G')}]
   ]);return
 }
 const bids=[];
 freightRoutes.forEach(([name,goal,cost,pay],i)=>{
   if(freightDone(i))return;
   bids.push([name+'    '+cost+' G',()=>askLiria(name,goal+' Put up '+cost+' G now and collect '+pay+' G here when it’s safe.',[
     ['Buy the berth',()=>{
       if(coins<cost){beep('miss');note('You need '+cost+' G');return}
       coins-=cost;t.freight=i;recordNote('run'+i);prize(name)
     }]
   ])])
 });
 if(!bids.length){say([['Baltasar','Every boat is out tonight. It used to take us six weeks to get this much salt on the water.']]);return}
 askLiria('Baltasar','I have room for one more partner. Pick a route and I’ll read you the terms.',bids)
}
function cobbler(t){
 t.known.nera=true;
 if(flags.cork){
   if(t.lace&&!t.lacePaid){
     askLiria('Nera','Here’s the fee for finding my lace. Tell your apprentice I’ll make it fish next time.',[
       ['Take his wages   +6 G',()=>{t.lacePaid=true;coins+=6;prize('Apprentice   +6 G')}]
     ]);return
   }
   say([['Nera',t.lace?'There’s the other lace. I told Inez my apprentice could fetch.':'If you hear your own feet on the salt, you’ve put them on upside down.']]);return
 }
 const cost=t.lace?12:18;
 askLiria('Nera',t.lace?'My missing lace! Six off for the apprentice. These soles will keep the salt watch from hearing you land.':'Cut from the floats of a seine. Soft landings in the fort. I can knock six off if you find my red lace.',[
  ['Fit cork soles   '+cost+' G',()=>{
   if(coins<cost){beep('miss');note('You need '+cost+' G');return}
   coins-=cost;flags.cork=true;t.lacePaid=!!t.lace;prize('Cork soles');recordNote('cork')
  }],
  ['Ask about the boots',()=>say([['Nera',t.cup===4?'Mara came by for her boots. Thirty pairs and she knew which year I’d broken a finger.':'Alma pays me to resole the same pair every year. I make a new pair and tell her I’ve done it.'],
   [localHero(),'And the old ones?'],['Nera','Look at the feet of the children in this town.']])]
 ])
}
function loftObjects(near){
 const t=arc.liria;
 near(55,501,'Lower Bell','bell',()=>arrive('lowerBell',802,584,-1),true,80,91);
 near(212,501,'Nera','nera',()=>collectForNina(t),true,105,91);
 near(641,501,'Ship’s log','log',()=>{
   recordNote('logbook');
   say([['Ships in port','Widow of July, 9 hands, 17 shadows. A consignment of mirrors, all facing in.'],
    ['Ships in port',t.paid?'One empty berth. The quay clerk has entered your name in pencil.':'The ship tied up below us is due in three days. The clerk has put a sheet over her name.']])
 },true,96,91);
 near(1076,501,'Baltasar','baltasar',()=>broker(t),true,136,91)
}
function paintLoft(){
 g.translate(-leftEdge(),0);g.drawImage(art.loft,0,0,1280,720);
 for(let i=0;i<76;i++){
   const k=T*(1+i%3)+i*41;
   if(Math.sin(k)<.45)continue;
   g.fillStyle=i%5?'#99ebff6b':'#ffb351af';
   g.fillRect(Math.round(329+i*157%612+Math.sin(k)*5),458+i*71%66,2+i%10,1)
 }
 loftLife(arc.liria);
 if(arc.journey?.shift?.exit)galleryLatch(432,566);
 for(const [x,y] of [[375,254],[510,272],[644,282],[772,268],[897,244]])shine(x,y,61+Math.sin(T*4+x)*5,'#ff994030')
}
function loftPeople(){
 for(const [i,x,dir,name] of [[0,212,1,'Nera'],[1,1076,-1,'Baltasar']]){
   const speaker=mode==='talk'?lines[0][0]:mode==='choice'?liriaChoice.title:'';
   const a=T+i*3.7,t=arc.liria;
   const hail=i&&t.freight!=null&&!t.paid&&freightDone(t.freight)&&a%7<2;
   const k=speaker===name||hail?3:a%8>5?2:Math.sin(a*2)>0?0:1;
   const dx=[68,436,816,1200][k],dy=i?515:0;
   const ox=[[215,600,980,1360],[211,586,968,1330]][i][k],oy=[[494,493,492,494],[1009,1010,1008,1009]][i][k];
   g.save();g.translate(x,566);g.scale(abs(hero.x-x)<172?Math.sign(hero.x-x)||dir:dir,1);
   g.fillStyle='#10091c98';g.beginPath();g.ellipse(0,0,31,5,0,0,rad);g.fill();
   g.imageSmoothingEnabled=true;g.drawImage(art.traders,dx,dy,325,500,Math.round((dx-ox)*.29),Math.round((dy-oy)*.29),94,145);g.restore()
 }
 drawLogbook()
}
let logStand;
function drawLogbook(){
 // The light catches the gilt edges of the leaves above the two dolphins.
 if(!logStand){
   logStand=document.createElement('canvas');logStand.width=44;logStand.height=39;
   const b=logStand.getContext('2d');
   const dot=(x,y,col,w=1,h=1)=>{b.fillStyle=col;b.fillRect(x,y,w,h)};
   const dark='#1a0a27',wood='#652539',bronze='#bf652b',leaf='#ffba4c';
   for(let i=0;i<2;i++){
     b.save();if(i){b.translate(44,0);b.scale(-1,1)}
     dot(9,36,dark,13,3);dot(11,36,bronze,10);dot(13,35,dark,9);dot(16,34,wood,6);
     dot(19,17,dark,3,18);dot(20,17,bronze,1,17);dot(21,21,leaf,1,9);
     for(let k=0;k<11;k++){
       const x=8+k,y=23+Math.round(k*k*.093);
       dot(x,y-1,dark,3,5);dot(x,y,wood,2,3);dot(x,y,bronze,2);dot(x,y+1,leaf)
     }
     dot(7,23,dark,4,3);dot(8,23,leaf,2);dot(10,25,bronze);
     dot(15,32,wood,7,3);dot(16,32,leaf,6);dot(18,33,bronze,4);
     for(let k=0;k<19;k++){
       const x=3+k,y=7+Math.floor(Math.pow((k-9)/5,2));
       dot(x,y,dark,1,15);dot(x,y+10,wood,1,4);dot(x,y+12,bronze);dot(x,y+13,leaf);
       if(k===0||k===18)continue;
       dot(x,y+1,bronze,1,10);dot(x,y+1,'#f4c474',1,8);dot(x,y+2,i?'#ffdf9b':'#fff1bf',1,6);
       dot(x,y+9,leaf);
       for(let r=0;r<3;r++)if(k>3&&k<16&&(k*r+k+r*3+i)%7>0)dot(x,y+3+r*2,r?'#9a5f54':'#a22f37')
     }
     dot(6,21,leaf,2,1);b.restore()
   }
   dot(21,20,dark,2,5);dot(22,20,leaf,1,6);
   dot(25,18,'#631335',2,9);dot(25,18,'#d53c28',1,10);dot(26,26,gold);
   for(let n=0;n<13;n++){
     const x=31+Math.round(n*.67),y=14-n;
     dot(x-1,y-1,dark,3,3);dot(x,y,bronze);
     if(n>2){dot(x-1,y-1,'#3bc1c2',2,2);dot(x+1,y,cold);dot(x,y,cream)}
   }
 }
 g.save();g.imageSmoothingEnabled=false;
 g.fillStyle='#0c0824aa';g.beginPath();g.ellipse(640,565,33,4,0,0,rad);g.fill();
 g.drawImage(logStand,596,488,88,78);logLeaf();g.restore()
}
