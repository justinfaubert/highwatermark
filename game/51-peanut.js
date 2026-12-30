// Peanut keeps his own address and a local clock. No warping to the player
// when the camera turns. His feet have to reach the boat before it leaves.
function catPlan(p,act,target=p.x){
 p.act=act;p.age=0;p.to=target;
 if(target!==p.x)p.dir=Math.sign(target-p.x)
}
function catCross(t,out){
 const p=t.cat;
 if(out&&p?.act==='boat'){
   p.at='lowerBell';p.x=880;p.visits++;p.played=false;p.ate=false;
   catPlan(p,'ashore',779);beep('cup');
   return true
 }
 if(!out&&p?.at==='lowerBell'){
   // A cat still in the kitchen stays there for the next crossing.
   if(p.act!=='home')return false;
   p.at='liria';p.x=898;p.called=false;
   catPlan(p,'ashore',802);
   return true
 }
 return false
}
function takeSkiff(t,out){
 const aboard=catCross(t,out);
 beep('buoy');
 if(out)arrive('lowerBell',858,584,-1);else arrive('liria',960,584,1);
 if(aboard)hint(out?'Inez   /   Oh, look who’s come to work.':'Nico   /   Another hard night at sea, I see.',4);
 else if(!out&&t.cat?.at==='lowerBell')hint('Peanut is still under the bell. He waits by the ferry when he’s done.',4)
}
function peanutStep(t,dt){
 if(peanutMoment())return;
 if(!t.fed||!t.cat&&T-t.meal<7.5&&!(place==='liria'&&hero.x>590&&T-t.meal>2.1))return;
 const p=t.cat??={x:liriaCatX(),to:315,dir:1,at:'liria',age:0,act:'rest',visits:0,steps:0};
 const here=p.at===place,quay=p.at==='liria';
 p.age+=dt;
 const a=p.age,near=here&&abs(hero.x-p.x)<130;
 // A new watch draws him to the ferry. A boot coming down nearby
 // interrupts his nap. These can change his plans without another pet.
 if(quay&&arc.journey?.rung){
   if(p.watch!=null&&p.watch!==arc.journey.watch)p.called=true;
   p.watch=arc.journey.watch
 }
 if(quay&&near&&p.act==='sleep'&&(hero.dash>0||hero.land>.08)){
   p.dir=hero.x<p.x?-1:1;catPlan(p,'alert')
 }
 if(quay&&here&&hero.x>604&&hero.x<1110&&!p.visits)p.called=true;
 if(p.act==='boat'){
   if(a>22&&here&&abs(hero.x-960)>400){p.called=false;catPlan(p,'ashore',804)}
   return
 }
 if(p.act==='home')return;
 if(p.act==='alert'&&!p.called){
   if(a>1.6)catPlan(p,'walk',flags.redTin==='home'?596:1244);
   return
 }
 if(p.act==='leap'||p.act==='ashore'){
   if(a>=.62){
     p.x=p.to;
     if(p.act==='leap'){
       catPlan(p,'boat');p.dir=1;
       if(here)hint('Peanut has booked passage. Take the ferry beside him.',3)
     }else if(quay)catPlan(p,'walk',p.visits%2?132:1384);
     else catPlan(p,'walk',t.batch==='jar'||t.cup>=3?394:633)
   }
   return
 }
 if(quay&&p.called&&p.act!=='run'){catPlan(p,'run',804);return}
 if(p.act==='walk'||p.act==='run'){
   const d=p.to-p.x,step=Math.min(abs(d),dt*(p.act==='run'?231:near?67:103)*clamp(a*6,.16,1));
   p.x+=step*Math.sign(d);p.steps+=step;
   if(abs(d)>step)return;
   p.x=p.to;
   if(p.act==='run')catPlan(p,'leap',898);
   else if(!quay)catPlan(p,p.x===633?'thread':p.x===394?'bowl':'home');
   else catPlan(p,p.x===132?'sleep':'sniff');
   return
 }
 if(!quay){
   if(p.act==='thread'){
     p.dir=1;
     if(a>1.18&&!p.played){
       p.played=true;
       if(!t.lace){
         t.lace=true;recordNote('lace');if(here){beep('open');hint('Inez   /   A red lace! Take that to Nera in the Sail Loft.',5)}
       }else if(here)hint('Inez   /   Don’t you dare. I need that one.',3)
     }
     if(a>3.1)catPlan(p,'walk',p.ate?864:394)
   }else if(p.act==='bowl'){
     p.dir=-1;
     if(a>.6&&!p.ate){
       p.ate=true;
       if(here)hint(t.cup===4?'Mara   /   He knows my whistle.':'Alma   /   For heaven’s sake. Set another place.',3)
     }
     if(a>3.5)catPlan(p,'walk',p.played?864:633)
   }
   return
 }
 if(near)p.dir=hero.x<p.x?-1:1;
 if(a>(p.act==='sleep'?7:near?6:2.7)){
   // The nets, the bakehouse and the warm patch outside the cobbler's.
   const target=p.x<230?(flags.redTin==='home'?598:1260):p.x>=1200?315:p.x===598?1260:t.net?1540:132;
   catPlan(p,'walk',target)
 }
}
function pounceFrame(x,y,i,d){
 const top=Math.floor(i/4)*341,s=.266;
 const soles=[274,274,273,279,634,577,630,631,957,957,957,961];
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(d,1);g.imageSmoothingEnabled=true;
 g.drawImage(art.pounce,(i%4)*384,top,384,341,-51,Math.round((top-soles[i])*s),102,91);
 g.restore()
}
function peanutActor(t){
 if(peanutMoment()){drawPeanutMoment(t.paws);return}
 const p=t.cat;
 if(!p){if(place==='liria')drawLiriaCat(liriaCatX(),584,t.fed);return}
 if(p.at!==place)return;
 const a=p.age,d=p.dir,x=p.x;
 if(p.act==='alert'){pounceFrame(x,584,a<.16?2:a<.48?9:0,d);return}
 if(T-(t.stroke??-20)<.85&&abs(hero.x-x)<110&&p.act!=='run'){paintPeanut(x,584,10,d);return}
 if(p.act==='walk'||p.act==='run'){paintPeanut(x,584,Math.floor(p.steps/7)%8,d);return}
 if(p.act==='leap'||p.act==='ashore'){
   const u=clamp((a-.12)/.42,0,1),h=p.act==='leap'?u:1-u;
   pounceFrame(lerp(x,p.to,u),584-h*53-76*4*u*(1-u),a<.12?2:a>.54?7:3+Math.min(3,Math.floor(u*4)),d);return
 }
 if(p.act==='thread'){
   const u=a%1.5,k=Math.min(1,abs(u-1.13)*4);
   const end=663+k*19,tip=557-k*17+Math.sin(a*8)*6;
   line(698,501,end,tip,'#5c1229',5);line(698,501,end,tip,'#ff7260',2);
   star(end,tip,3,gold);
   pounceFrame(x,584,u<.45?8:u<.97?9:u<1.3?10:11,d);return
 }
 if(p.act==='bowl'){
   g.fillStyle='#cbfcff';g.fillRect(359,576,21,6);
   g.fillStyle='#397cd1';g.fillRect(362,580,15,4)
 }
 if(p.act==='bowl'||p.act==='sniff'){pounceFrame(x,584,Math.floor(a*3)%3===2?8:1,d);return}
 const boat=p.act==='boat';
 paintPeanut(x,boat?531+Math.sin(2*T)*3:584,p.act==='sleep'?14:a%3<.22?10:8,d)
}
