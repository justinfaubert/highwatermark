// Same appointment clock as Paz. His first two kettles are for the bar.
// The bath order is a separate load, and disappears from the stair after
// Lidia rigs her line. A delivery can buy him a permanent place in the band.
Object.assign(fieldNotes,{
 copperHire:['The second pan','The copper pans are hired by the night. Four gold. At Berta’s, past the orange tree, a kettle of water up to Lidia pays exactly that.'],
 lateSet:['The late set','Tomasín sits in after his round. Go by the orange tree to wait. Vera says if I keep time for eight steps he’ll answer me.']
});
const porter=(()=>{
 const stops=[
   [66,81,'lucero',440,1920],[81,83.6,'azul',5,259],
   [84.5,88.2,'lido',96,440],[89,93,'lidoGallery',110,465]
 ];
 const playing=h=>!!h.porter?.band&&h.t>=99&&h.t<153;
 function valid(h){
   const p=h.porter;
   return p===undefined||!!(p&&h.lidoNight?.freight?.line&&
     Number.isSafeInteger(p.day)&&p.day>0&&p.day<=h.day&&
     ['miss','washed'].every(k=>typeof p[k]==='boolean')&&(!p.miss||!p.washed)&&
     typeof p.band==='boolean'&&typeof p.duet==='boolean'&&(!p.duet||p.band))
 }
 function position(h,t=h.t){
   for(const [a,b,id,x,y] of stops){
     if(t<a||t>=b)continue;
     if(id==='lidoGallery'&&h.lidoNight.freight?.line&&!(h.porter?.day===h.day&&h.porter.miss))return;
     const walk=(t-a)/(b-a)*(y-x);
     return {id,x:x+walk,walk,fade:Math.min(1,(t-a)*4,(b-t)*4)}
   }
 }
 function berta(h){
   const f=h.lidoNight.freight;
   if(h.porter?.band)return say([['Berta','He’s moved his bed away from the wall. Says I can hear him practising through the plaster.'],
     [localHero(),'Can you?'],['Berta','He’s in the room below me.']]);
   say(f?.line?[
     ['Berta','Tomasín. He carries two for the bar. Lidia pays another four to get hers up the line.'],
     ['Berta','Want the work? Past the orange tree, at the sea wall. Let her catch it. You’ll knock her bloody teeth out if you send it up too fast.']
   ]:[['Berta','My nephew. Take a seat under the orange tree and wait for him. He goes all the way up to the baths when the tap runs cold.'],
     ['Berta','A spoon in each pocket. One for soup and one to beat time with. He used to do both with the same one.']])
 }
 function meet(h){
   const f=h.lidoNight.freight;
   say(h.porter?.band?[['Tomasín','My uncle came on Tuesday. Stayed till they put the chairs up.'],
     [localHero(),'Did he like it?'],['Tomasín','He never said. I got my breakfast in bed.']]:
     [['Tomasín','Walk with me. If I stop, I can’t get them going again.'],
      [localHero(),which==='celia'?'You’re spilling it all the way down your leg.':'Do you carry them like this every night?'],
      ['Tomasín',f?.line?'Two for the bar. Lidia’s goes over the roofs now. She pays four at the sea wall, back by the orange tree.':
        'Two for the bar. When the baths go cold I do the stair again. Lidia’s been up there costing rope.'],
      ['Tomasín','You know the low sound when the dancers turn? I can do that. Four gold to hire the pans for a try.']])
 }
 function order(h){
   if(!h.lidoNight.freight?.line)return;
   recordNote('copperHire');
   const served=h.porter?.day===h.day;
   const opts=served?[]:[['Send the water   /   4 G',()=>waterLine.begin(false)]];
   opts.push(['Try with cold water',()=>waterLine.begin(true)]);
   if(h.porter?.band&&(!playing(h)||h.t>138))opts.push(['Wait for the late set',()=>skipStreet(99)]);
   askLiria('At the sea wall',served?(h.porter.miss?'Tomasín has to take the stair. Next order next watch.':h.porter.washed?'An empty pail and a damp towel. Next order next watch.':'Lidia kept you a basin upstairs. One delivery each watch.'):'Hold to haul. Let go early to brake. Land three quarters gently in ten seconds. One hot try per watch. Practise for free.',opts)
 }
 function bath(h){
   const p=h.porter;
   return p?.day===h.day&&(p.miss?'cold':p.washed?'spent':'warm')
 }
 function wash(h){
   const p=h.porter;
   if(bath(h)==='cold'){
     say([['Lidia','Somebody sent me a handle. I’m still waiting for the water.'],
       [localHero(),'I’ll ask Tomasín.'],['Lidia','I already have. He came up to borrow a towel.']]);return
   }
   askLiria('Lidia','You got it up here hot. I’ve kept a basin for you. Just the one till the watch turns.',[
     ['Wash   /   restore health',()=>{
       if(bath(h)!=='warm')return;
       p.washed=true;heal();SFX.play('yardWater');
       say([['Lidia','I kept the good towel back. You can see where I took his initials out.','bath0'],
          [localHero(),which==='celia'?'My mother could do that without leaving a hole.':'Was it a long name?'],
          ['Lidia',which==='celia'?'I used a fork.':'Long enough.']])
     }]
   ])
 }
 function settle(win){
   const h=arc.journey.home;
   if(!h.lidoNight.freight?.line||h.porter?.day===h.day)return;
   h.porter={day:h.day,miss:!win,washed:false,band:!!h.porter?.band,duet:!!h.porter?.duet};
   if(!win){note('No wages   /   Tomasín takes the stair',3);return}
   coins+=4;beep('coin');
   if(h.porter.band){note('Hot water   /   +4 G   /   Basin upstairs',3);return}
   say([['Berta','Four for you. Here, they’re hot. I had them on the stove.'],
     [localHero(),'What’s he drumming on in there?'],
     ['Berta','My cake tins. They want him to try out at the Lido. He has to bring his own pans. Four gold for the hire.']],()=>{
     askLiria('Berta','Lidia kept you a basin upstairs. The four coins are yours. If he gets the job the band will pay from tomorrow.',[
       ['Hire the pans for Tomasín   /   4 G',()=>{
         if(h.porter.band||coins<4)return;
         coins-=4;h.porter.band=true;recordNote('lateSet');beep('open');
         say([['Berta','I’ll tell him they were your father’s.'],
           [localHero(),which==='celia'?'He’d remember my father.':'I’m a long way from home, Berta.'],
           ['Berta','Well, I’ll tell him something. I’d like my tins back.']],()=>setTime(h))
       }],
       ['Keep the four gold',()=>note('Hot water   /   +4 G   /   Basin upstairs',3)]
     ])
   })
 }
 function setTime(h){
   const now=playing(h)&&h.t<138;
   const go=()=>{h.lido=true;arrive('lido',625,604,-1)};
   askLiria('The late set',now?'The floorboards carry the drums all the way up the street.':'He plays after the kettle round. You can also wait at the orange tree.',[
     [now?'Go down to the Lido':'Wait and walk down to the Lido',()=>{if(!now)skipStreet(99);go()}]
   ])
 }
 function objects(at,h){
   if(!['lucero','azul','lido','lidoGallery'].includes(place))return;
   if(place==='lucero'&&h.lidoNight.freight?.line)at(874,'Kettle line','kettleHaul',()=>order(h),81);
   if(place==='lido'&&playing(h))at(526,'Tomasín','lateSet',()=>say(h.porter.duet?[
     ['Tomasín','I thought you’d miss the eighth one. I did.'],[localHero(),'I heard.']
   ]:[['Tomasín','They gave me a drawer for my things. See the bit of paper with my name on it?'],
     ['Tomasín','Try eight on the heel plates. I’ll come in on the last four.']]),43);
   const p=position(h);
   // Let the player reach fixed doors, people and the working handle even
   // when he passes in front of them.
   if(p?.id===place&&p.fade>.55&&!({
     lucero:[411,522,630,722,874,1516,1782],azul:[259],lido:[96,274,440],lidoGallery:[114,315,465]
   })[place].some(x=>abs(x-p.x)<46))at(p.x,'Tomasín','kettleMan',()=>meet(h),50)
 }
 function answer(h,d){
   if(!playing(h))return;
   if((d.count-1)%8===0)d.lateStart=d.count;
   if(d.lateStart===undefined||d.count-d.lateStart<4)return;
   d.reply=T;
   SFX.play('spoonNote',{side:-.32});
   if(d.count-d.lateStart===7&&!h.porter.duet){
     h.porter.duet=true;coins+=3;beep('coin');note('The band splits the hat   /   +3 G',3)
   }
 }
 // Whole paintings. Each pair of footfalls advances with street distance.
 // Each kettle has its own painted swing. Register to the nearer sole.
 const centres=[159,156,153,150,161,157,156,157,156,155,155,153];
 const feet=[407,408,410,408,409,409,409,409,410,410,412,410];
 function paint(h){
   if(!['lucero','azul','lido','lidoGallery'].includes(place))return;
   const p=position(h),wall=place==='lucero'&&h.lidoNight.freight?.line;
   if(!wall&&p?.id!==place)return;
   g.save();g.translate(-leftEdge(),0);g.imageSmoothingEnabled=true;
   if(wall){
     line(874,541,874,592,'#40162a',4);line(874,541,874,592,gold,1.5);
     // Iron eye in the left flower pier. The far sheave sits on the
     // right balcony. Keep the skyline clear of unattached ends.
     for(const [dy,c,w] of [[2,'#2e1427',4],[0,'#e2ad64',1.4]]){
       line(790,551+dy,874,541+dy,c,w);
       line(874,541+dy,1373,226+dy,c,w)
     }
     for(const [x,y] of [[790,551],[874,541],[1373,226]])waterLine.wheel(x,y,8,.1);
     g.save();g.translate(874,581);g.rotate(.033*Math.sin(T*1.9));waterLine.pail(55);g.restore()
   }
   if(p?.id===place){
     const i=Math.floor(p.walk/9.2)%12,x=p.x,y=rooms[place].floor-6,k=(place==='lidoGallery'?225:place==='lido'?143:137)/405;
     g.globalAlpha=p.fade;castShade(x,y,35);g.translate(x,y);g.scale(k,k);
     const sx=Math.round(i%4*313.5);
     g.drawImage(art.porterWalk,sx,Math.floor(i/4)*418,313,418,-centres[i],-feet[i],313,418)
   }
   g.restore()
 }
 function drummer(h,b){
   if(!playing(h))return;
   const seq=[0,2,1,1,2,0,3,4,1,2,0,2,1,3,4,4];
   const d=lidoTurn(h),answer=d&&T-d.reply<.18;
   const i=answer?4:seq[Math.floor(b*2)%seq.length],x=[264,764,1277,262,760][i],y=i<3?500:1010;
   g.save();g.translate(535,543);castShade(0,0,47);
   if(answer)shine(0,-56,89,'#ffc6447d');
   g.scale(.255,.255);g.drawImage(art.porterDrum,512*(i%3),i<3?0:512,512,512,512*(i%3)-x,(i<3?0:512)-y,512,512);g.restore()
 }
 function sounds(h,old,sound){
   if(!['lucero','azul','lido','lidoGallery'].includes(place))return;
   const p=position(h),prev=position(h,old);
   if(p?.id===place&&prev?.id===place&&Math.floor(p.walk/55.2)!==Math.floor(prev.walk/55.2))sound('eveningStep',p.x,!!(Math.floor(p.walk/55.2)%2))
 }
 return {valid,berta,objects,position,paint,playing,drummer,sounds,settle,answer,bath,wash}
})();
