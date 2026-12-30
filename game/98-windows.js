// The shell on the shutter controls the festival electrician's test circuit.
// Three strings, one float. Leave it on and follow it back up the hill.
function shellDance(h){
 h.lido=true;recordNote('blueTide');
 askLiria('The Lido','The bass comes up through your boots. A shell on the gate controls the lights outside.',[
   [h.dance?'Switch off the lamps':'Turn the shell',()=>{
     if(h.high.loss===2){say([['Teo','They’re bringing the shoemaker down. Give them a minute.']]);return}
     setHighPower(h,h.dance?'lift':h.high.loan?'both':'lights');beep('open');
     if(h.dance)say([['Teo',h.high.loan?'Both! Even the lift.':'The lift up on Calle del Aire just stopped. Turn it back when you’re through.'],['Teo','That’s the test. First the quay, then here. Follow it uphill.'],
       ['Teo','If it gets to Berta before you do, tell her it’s working.']])
   }],
   ['Go inside',()=>{beep('open');arrive('lido',153,604)}],
   ['Wait for the dance',()=>skipStreet(53)],
   ['Listen at the gate',()=>say([['Behind the grille','Two quick steps. A slide. A glass breaks. A few men clap.']])]
 ])
}
function atTable(p,hor,dt){
 const h=arc.journey.home;
 if(!h.seated&&h.seat<=0)return false;
 if(hor||hit('jump')||hit('dash'))h.seated=false;
 h.seat=clamp(h.seat+dt*(h.seated?1.9:-2.45),0,1);
 p.vx=p.vy=0;p.face=1;p.stride=null;
 return true
}
function chairPose(p,m,near,far,hand,other){
 const h=arc.journey.home,k=m.k,s=settle01(h.seat),b=Math.sin(T*2.1),bend=Math.sin(Math.PI*s);
 const lift=h.shared&&h.meal===h.day?Math.max(0,Math.cos(T*1.52))**3:0;
 m.s={...m.s,steel:0};m.sideways=1;
 climbSpine(m,(-3-5*bend)/k,-65/k,.14+.28*bend+.037*b,.02+.12*lift-.03*b,s);
 for(const [leg,i] of [[near,0],[far,1]]){
   placeLimb(m,leg,!!i,true,(i?44:20)/k,-7/k,.02,s);
   leg[2]=lerp(leg[2],(i?39:32)/k,s);
   leg[3]=lerp(leg[3],(i?-56:-52)/k,s)
 }
 placeLimb(m,other,true,false,45/k,-99/k,0,s);
 placeLimb(m,hand,false,false,(28-10*lift)/k,(-63-52*lift+b)/k,.16,s)
}
function paintSitting(p){
 return place==='supper'&&arc.journey.home.seat>0&&driveFigure(p,chairPose)
}
function castShade(x,y,w=34){
 g.fillStyle='#0a061f98';g.beginPath();g.ellipse(x,y+1,w,5,0,0,rad);g.fill()
}
function streetPaz(h,y){
 if(h.at!==place)return;
 drawStreetPaz(h,y)
}
function drawStreetPaz(h,y){
 if(h.high.amparo.act==='dance'&&h.t>=56&&h.t<65)return dancePaz(h.x,y,h.t-56);
 castShade(h.x,y);
 nightKeeper({...h,cleared:true,look:0,wait:h.action==='walk'?0:1},y)
}
function paintLineStreet(j){
 const h=j.home;
 // Recessed stair beside the press, with a strip of the same festival silk.
 g.drawImage(art.cable,1060,499,436,483,2483,659,182,202);
 for(let i=0;i<24;i++){
   const u=2499+i*6.2,y=664+Math.sin(i*.134)*19+Math.sin(i*.36+T*3)*3;
   line(u,y,u+6,y+1,'#590d29',17);line(u,y,u+6,y+1,'#bd2631',12);line(u,y+5,u+6,y+6,gold,1)
 }
 shine(2574,729,83,'#fa6d223f');
 nightClock(2305,860,.54);
 if(h.t<0)nightKeeper(j.shift);
 else streetPaz(h,860)
}
function neighbour(h,teo){
 const f=teo?h.at==='azul'&&h.t<65&&h.t>=56?3:[0,1,2,1,0,1,2,2][Math.floor(T*3.3)%8]:
   h.at==='lucero'&&h.t>=21&&h.t<29?h.t>24?2:1:[0,0,3,0,1,0][Math.floor(T*.68)%6];
 const i=f+(teo?4:0),u=[0,445,891,1332,1774],x=teo?465:411,y=teo?632:658;
 const anchor=[244,670,1094,1538,207,641,1076,1503][i];
 castShade(x,y,40);
 g.save();g.translate(x,y);g.scale(teo?-.35:.35,.35);
 const breath=1+Math.sin(T*2.8+x)*.006;
 g.scale(1,breath);
 g.drawImage(art.neighbors,u[f],teo?444:0,u[f+1]-u[f],443,u[f]-anchor,-432,u[f+1]-u[f],443);
 g.restore()
}
function lampString(h,bank,x,y,w,drop,count){
 if(!h?.dance)return;
 const tide=.5-.5*Math.cos(T*rad/50),live=clamp((tide-bank*.31)*3.24,0,1);
 let a=x,b=y;
 for(let i=0;i<=count;i++){
   const t=i/count,u=x+t*w,v=y+4*drop*t*(1-t)+Math.sin(t*7+T)*2;
   if(i)line(a,b,u,v,'#251331',2);
   a=u;b=v;
   if(!i||i===count)continue;
   const lit=t<live;
   g.save();g.translate(u,v);g.rotate(.13*Math.sin(T*2.53+i));
   line(0,0,0,44,'#32153a',2);
   const col=['#fd456b','#59ede2','#ffbc3a'][i%3];
   if(lit)shine(0,21,54,col+'6b');
   g.fillStyle=lit?col:'#583756';g.beginPath();g.ellipse(0,20,10,14,0,0,rad);g.fill();
   for(const d of [-1,1]){
     line(d*3,7,d*6,20,'#34122577',2);line(d*6,20,d*3,33,'#34122577',2)
   }
   if(lit)shine(0,20,11,'#fff9aaef');
   for(const k of [6,34])line(-5,k,5,k,lit?gold:'#432038',3);
   g.restore()
 }
}
function bayDetail(azul){
 const x=azul?790:998,y=azul?506:507;
 for(let i=0;i<74;i++){
   const pulse=Math.sin(T*(2+i%5)+i*4);
   if(pulse<.1)continue;
   g.fillStyle=i%4?'#a1ceff70':'#ffc86dbb';
   g.fillRect(x-177+i*97%351+pulse*4,y-54+i*73%70,i%11+1,1.4)
 }
 distantSkiff(x,y,151,.197);
 for(let i=0;i<23;i++){
   const u=x-235+(i*97%476),v=27+i*57%206;
   if(Math.cos(T+i)*Math.sin(i*32)<.62)continue;
   shine(u,v,5,'#b8deff94');g.fillStyle='#ffefdd';g.fillRect(u,v,2,2)
 }
}
function streetAir(azul){
 for(let i=0;i<36;i++){
   const k=(T*(.068+i%6*.011)+i*.371)%1;
   const x=(azul?330:1470)+i*431%447+Math.sin(i+k*17)*18-k*117;
   const y=(azul?175:114)+k*500;
   g.save();g.translate(x,y);g.rotate(i+k*14);g.globalAlpha=Math.min(1,(1-k)*6,k*12);
   g.fillStyle=azul?'#dfadff':'#ff6092';g.fillRect(-3,-1,6,Math.sin(i+k*22)*3);g.restore()
 }
 if(!azul)for(let i=0;i<8;i++){
   const k=(T*.18+i/8)%1;
   shine(76+Math.sin(k*9)*15,149-k*155,12+k*27,'#b7a4ce21')
 }
}
function paintWard(){
 const h=arc.journey.home,b=h.belen;
 if(place==='relay')return paintRelay(h);
 if(place==='lido')return paintLido(h);
 if(place==='sixth')return paintSix(h);
 if(place==='heights')return paintHeights(h);
 if(place==='supper')return paintSupper(h);
 if(place==='patio')return paintPatio(h);
 if(place==='alcove')return paintAlcove(h);
 const a=place==='azul',y=a?632:658,d=wardDusk(h);
 g.save();g.translate(-leftEdge(),0);g.imageSmoothingEnabled=true;
 g.drawImage(art[place],0,0,span(),a?800:720);
 bayDetail(a);
 const shade=g.createLinearGradient(0,0,0,720);
 shade.addColorStop(0,'rgba(10,7,57,'+(.03+.34*d)+')');
 shade.addColorStop(.55,'rgba(23,11,59,'+(.04+.30*d)+')');
 shade.addColorStop(1,'rgba(6,5,38,'+(.28+.16*d)+')');
 g.fillStyle=shade;g.fillRect(0,0,span(),720);
 for(const x of a?[84,426,1064,1284,1560]:[104,298,1370,1664]){
   shine(x,a?449:405,110+5*Math.sin(T*3.12+x),'#ff902c56');
   shine(x,y+14,64,'#ffac4541')
 }
 if(a){
   plazaLights(h);plazaSteps(h);quaySign(h);
   if(h.room.key&&h.room.lamp)shine(1473,564,71,'#ffbe407e');
   lidoSign(h);
   lampString(h,1,494,306,1004-494,62,12)
 }else{
   lampString(h,2,704,285,557,60,13);
   laundryBalcony(h.high);
   if(b.at===place){castShade(b.x,y);drawBelen(b.x,y,b.face,b.action,b.walk)}
 }
 neighbour(h,a);streetPaz(h,y);streetAir(a);g.restore()
}
// Ambient remarks run on the street clock and never capture input.
const murmurs=[
 [1,6,'Paz','One more. Then we go down.',0],[7,10,'Paz','There. Mind the stair.',0],
 [21,24.6,'Berta','Which end do you want?',411],[24.6,29,'Paz','Both of them.',0],
 [38,42,'Belén','You’ll wake him.',1477],[42,46,'Paz','I wish I could.',0],
 [56,60,'Teo','How’s your counting?',465],[60,65,'Paz','I get to three. Then I dance.',0],
 [74,77,'Paz','Lift it a little.',0],[87,91,'Paz','Your chair’s by the window.',0],
 [170,173,'Berta','Same again tonight?',411]
];
function overheard(){
 if(!onLine()&&!inWard())return false;
 const j=arc.journey,h=j.home;
 if(h.at!==place)return false;
 for(const [a,b,name,text,spot] of murmurs){
   if(h.t<a||h.t>=b)continue;
   if(a>=38&&a<46&&h.belen.at==='hours'||a===87&&h.seated)continue;
   const u=spot||h.x,left=leftEdge();
   const later=h.day%2===0;
   const phrase=h.high.knew&&h.high.amparo.act==='dance'&&a===56?'Mind the onions.':
     h.high.knew&&h.high.amparo.act==='dance'&&a===60?'Somebody told you.':
     later&&a===21?'Leave the heels on?':later&&a===24.6?'Save them for the soup.':
     later&&a===38?'Paz. Your collar.':later&&a===42?'Oh. Thank you.':
     later&&a===56?'One, two, three.':later&&a===60?'One, two, sorry.':text;
   if(u<left||u>left+frameWidth()||abs(hero.x-u)>530)return false;
   const y=(onLine()?860:rooms[place].floor)-228;
   const w=Math.max(172,phrase.length*12+44),x=clamp(u,left+12+w/2,left+frameWidth()-12-w/2);
   g.save();g.globalAlpha=clamp(Math.min(h.t-a,b-h.t)*5,0,1);
   cartouche(x-w/2,y-46,w,68,false,'#b78756');
   pix(name,x,y-36,2,gold);pix(phrase,x,y-9,2,cream);
   poly([[u-8,y+21],[u+7,y+21],[u,y+29]],gold);
   g.restore();return true
 }
 return false
}
function wardChart(j){
 if(onDock()||place==='sixth')return lockChart(j.home);
 if(place==='heights'||place==='relay')return highChart(j.home);
 const h=j.home;
 const marks=[['loftway','Mill',133,319],['lucero','Lucero',353,319],['azul','Plaza',615,319],['liria','Quay',825,319],
   ['patio','Rose yard',353,203],['supper','Blue door',615,203],['alcove',h.room.key?'Your room':'To let',615,414],['heights','Aire',825,203],['lido','Lido',405,414],['arsenal','Arsenal',825,414]];
 for(const [i,k] of [[0,1],[1,2],[2,3],[1,4],[2,5],[2,6],[2,7],[2,8],[2,9]]){
   const [,,x,y]=marks[i],[,,u,v]=marks[k];line(x,y,u,v,'#5ba3b8',3)
 }
 for(const [id,name,x,y] of marks){
   const here=id===place,lit=visited.includes(id);
   cartouche(x-76,y-24,152,48,here,here?gold:'#63759a');
   pix(name,x,y-7,2,here?gold:lit?cream:dim)
 }
 pix(place==='lido'?'The Lido   /   West end of the plaza':place==='azul'?'The diving stair is by the sea wall.':'Paz   /   '+(h.at==='supper'?'Blue door':rooms[h.at].name),480,469,2,cold);
 write(streetTask(),480,511,21,cream,'center',775)
}

function bookRose(x,y){
 g.save();g.translate(x,y);g.rotate(-.44);
 line(0,0,78,10,'#a1884b',2);
 for(const i of [-1,1]){
   const x=34-i*11;
   poly([[x,4],[x+9,i*13],[x+26,i*15],[x+17,i*6]],i<0?'#ab9141':'#7a772e');
   line(x,4,x+20,i*12,'#deaf49',1)
 }
 for(let i=0;i<12;i++){
   g.rotate(2.41);
   const r=23-i*1.42;
   g.fillStyle=['#d5924b','#ffdb8c','#f5bc6b','#fff1bc'][i%4];
   g.beginPath();g.ellipse(0,-r*.55,r*.63,r*.56,0,0,rad);g.fill()
 }
 g.restore()
}

function plazaLights(h){
 const t=h.t;
 // A stripe across the threshold and a passing shadow in the lit panes.
 const open=clamp(Math.min((t-74.3)*1.6,(78-t)*1.9),0,1)+clamp(Math.min((t-148)*1.6,(151-t)*1.9),0,1);
 if(open){
   const w=34*open;
   poly([[1172,610],[1172,460],[1172+w,464],[1172+w,610]],'#ffc861');
   poly([[1172,610],[1172+w,610],[1172+w*2,660],[1150,660]],'#ffe59069');
   shine(1174,543,110,'#ffbb4599')
 }
 if(t<77||t>150)return;
 const dim=clamp(Math.min(t-77,150-t),0,1);
 g.save();g.globalAlpha=dim;
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   const x=1244+18*i,y=175+25*j;
   const shadow=abs(x-lerp(1213,1330,clamp((t-78)/5,0,1)));
   g.fillStyle=shadow<25?'#9f4d38d0':'#ffab50e8';g.fillRect(x,y,12,20);
   if(shadow>24)shine(x+5,y+7,17,'#ffeb808b')
 }
 shine(1273,202,92,'#ffb53760');shine(1170,547,88,'#ffa52666');g.restore()
}
function lidoSign(h){
 const live=h.dance;
 for(let i=0;i<4;i++){
   const a=(i-1.5)*.285,x=260+Math.sin(a)*106,y=446-106*Math.cos(a);
   g.save();g.translate(x,y);g.rotate(a);
   shine(0,0,33,live?'#ff498e9f':'#d8406660');
   pix('LIDO'[i],0,-10,3,live?'#ffe5d1':'#ff9b93');g.restore()
 }
 for(let i=0;i<7;i++){
   const t=(T*1.8+i*.42)%7,u=207+i*18;
   g.fillStyle=live?'#ff5b9399':'#ff739135';
   g.fillRect(u+Math.cos(t)*4,617+i*4,3+i%4*2,2)
 }
}
