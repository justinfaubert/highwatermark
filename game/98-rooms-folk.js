// The people and animals Astra drew for the painted places, at their work.
//
// Each has one thing it does that changes how the room is crossed, and one
// thing it knows. None of them explains the other shore. Everybody in Santa
// Liria has a habit to do with water, and nobody remarks on it, and somebody
// standing in a street in the evening will usually say something.
//
// A room lists who is in it with folkFor(). Positions are in painting pixels.
// They live in the room they are in and are set out again when she comes in.
// What lasts is kept in arc.journey: who has been met, and the boy's tin.
const folkBook={},folkKinds={};
const folkFor=(id,list)=>{(folkBook[id]??=[]).push(...list)};
let folkNow=null;
function folkHere(){
 const list=folkBook[place];if(!list){folkNow=null;return null}
 if(!folkNow||folkNow.place!==place||local<.02&&!folkNow.fresh){
   const k=paintedK(); // rooms that are not painted places give world pixels
   folkNow={place,fresh:true,all:list.filter(s=>!s.when||s.when()).map(s=>({...s,x:s.x*k,y:s.y*k,px:s.x*k,py:s.y*k,from:s.from!=null?s.from*k:null,to:s.to!=null?s.to*k:null,
     path:s.path&&s.path.map(([x,y])=>[x*k,y*k]),t:rnd(0,2),act:s.act||'idle',dir:s.dir||1,cool:0,hit:0,step:0}))};
 }
 if(local>.1)folkNow.fresh=false;
 return folkNow.all
}
function folkStep(dt){
 const all=folkHere();if(!all)return;
 for(const a of all){a.t+=dt;a.cool=Math.max(0,a.cool-dt);a.hit=Math.max(0,a.hit-dt);if(a.sayFor>0)a.sayFor-=dt;folkKinds[a.kind].step?.(a,hero,dt)}
}
function folkPaint(){
 const all=folkHere();if(!all)return;
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 for(const a of all)folkKinds[a.kind].paint?.(a);
 g.imageSmoothingEnabled=smooth
}
function folkOver(){
 const all=folkNow?.place===place?folkNow.all:null;if(!all)return;
 for(const a of all){folkKinds[a.kind].front?.(a);if(a.sayFor>0)folkBubble(a)}
}
function folkObjects(near){
 for(const d of townDoors[place]||[])near(d.x,d.y-74,d.n,d.tag,d.go,hero.ground,90,120);
 const all=folkHere();if(!all)return;
 for(const a of all){const t=folkKinds[a.kind].talk;if(!t||a.away)continue;
   // A door wins over whoever is standing by it, unless she goes up to them.
   near(a.x,a.y-(inPainted()?6:65),a.name||folkKinds[a.kind].name,folkKinds[a.kind].tag||'nico',()=>{hero.vx=0;if(hero.ground)hero.face=a.x<hero.x?-1:1;if(!a.still)a.dir=hero.x<a.x?-1:1;a.pause=1.2;t(a)},hero.ground||hero.wet,64,inPainted()?140:90)}
}
// One frame of a sheet, standing at the actor's feet.
function folkFrame(a,sheet,i,k,{dy=0,alpha=1,dir=a.dir,dx=0}={}){
 const img=art[sheet],c0=castCut[sheet]?.[i];if(!img||!c0)return;
 const [sx,sy,sw,sh]=c0,x=Math.round(a.x+dx-leftEdge()),y=Math.round(a.y+dy-scrollYpx),w=sw*k,h=sh*k;
 if(x<-w-60||x>frameWidth()+w+60)return;
 g.save();if(alpha<1)g.globalAlpha=alpha;g.translate(x,y);if(dir<0)g.scale(-1,1);
 g.drawImage(img,sx,sy,sw,sh,-w/2,-h,w,h);g.restore()
}
function folkShade(a,w=34){g.fillStyle='rgba(10,6,24,.42)';g.beginPath();g.ellipse(a.x-leftEdge(),a.y-1-scrollYpx,w,5,0,0,rad);g.fill()}
function folkSay(a,text,secs=2.6){a.line=text;a.sayFor=secs}
function folkBubble(a){
 const words=a.line.split(' '),rows=[''];
 for(const w of words){if((rows.at(-1)+' '+w).trim().length>26)rows.push(w);else rows[rows.length-1]=(rows.at(-1)+' '+w).trim()}
 const w=Math.max(...rows.map(r=>r.length))*12+26,h=rows.length*20+14,x=clamp(a.x,leftEdge()+w/2+8,leftEdge()+frameWidth()-w/2-8),y=a.y-(a.tall||168)-h;
 g.save();g.globalAlpha=Math.min(1,a.sayFor*3);cartouche(x-w/2,y,w,h,false);rows.forEach((r,i)=>pix(r,x,y+9+i*20,2,cream));g.restore()
}
// Is she hitting it? Once a swing, or with a round.
function folkStruck(a,w=46,h=120){
 if(a.hit>0)return false;
 const p=hero,dx=a.x-p.x,dy=(a.y-h/2)-(p.y-70);
 if(p.attack&&abs(dx)<w+88&&abs(dy)<h/2+62&&(dx*p.face>-26)){a.hit=.3;return true}
 if(airborneBlade(p)&&abs(dx)<w+50&&abs(dy)<h/2+70){a.hit=.3;return true}
 for(const b of shots)if(b.friend&&!b.dead&&abs(b.x-a.x)<w&&b.y>a.y-h-16&&b.y<a.y+16){b.dead=true;a.hit=.12;return true}
 return false
}
const journeyOf=()=>arc.journey||{};
const loop4=(t,n)=>[0,1,2,1][Math.floor(t*n)%4];
// A lantern's pool of light, drawn over the painting.
function lampPool(x,y,r,a=.3,color='255,190,90'){
 const u=x-leftEdge(),v=y-scrollYpx;g.save();g.globalCompositeOperation='lighter';
 const q=g.createRadialGradient(u,v,3,u,v,r);q.addColorStop(0,`rgba(${color},${a})`);q.addColorStop(1,`rgba(${color},0)`);g.fillStyle=q;g.fillRect(u-r,v-r,r*2,r*2);g.restore()
}
// ---- the night watch --------------------------------------------------------
folkKinds.watch={name:'The night watch',
 step(a,p,dt){
   const close=abs(p.x-a.x)<120&&abs(p.y-a.y)<60;
   if(a.pause>0){a.pause-=dt;return}
   if(close&&abs(p.vx)>430&&a.cool<=0){a.cool=7;a.whistle=1.1;beep('whistle');folkSay(a,journeyOf().watchMet?'Walk, Miss Venn.':'You! Walk!',2.2);a.dir=p.x<a.x?-1:1}
   if(a.whistle>0){a.whistle-=dt;return}
   if(close){a.dir=p.x<a.x?-1:1;return}
   a.x+=a.dir*46*dt;a.step+=dt;
   if(a.x<a.from){a.dir=1;a.pause=1.8}if(a.x>a.to){a.dir=-1;a.pause=1.8}
 },
 paint(a){
   folkShade(a);const near=abs(hero.x-a.x)<120&&abs(hero.y-a.y)<60,f=a.whistle>0?7:a.pause>0||near?3:loop4(a.step,2.5);
   folkFrame(a,'watchSheet',f,.43);
   lampPool(a.x+a.dir*(f===3?34:40),a.y-(f===3?118:52),150,.30)
 },
 talk(a){
   const j=journeyOf(),n=j.watchMet||0;j.watchMet=Math.min(4,n+1);
   const seen=arc.liria?.heard;
   say(flags.plumb?[['The night watch','Evening, '+localHero()+'.'],['The night watch','I keep two lists. I never had anyone on both.']]:
    seen?[['The night watch','You’ve looked in one, then.'],[localHero(),'In what?'],['The night watch','That’s right.']]:
    n===0?[['The night watch','Mind the bowls. People put them out for the night.'],[localHero(),which==='celia'?'I’ve lived here all my life.':'What for?'],['The night watch',which==='celia'?'Then you know to mind them.':'So that they’re out.']]:
    n===1?[['The night watch','Three went missing at the last high water. I read the names at the fountain on Sundays.'],['The night watch','Nobody comes. They all know who it was.']]:
    [['The night watch','Steps are wet. Keep to the wall side.']])
 }
};
// ---- the bailiff --------------------------------------------------------------
folkKinds.bailiff={name:'The bailiff',
 step(a,p,dt){
   const d=p.x-a.x,near=abs(d)<300&&abs(p.y-a.y)<70;
   if(a.pause>0){a.pause-=dt;return}
   if(near&&abs(d)<150&&abs(p.vx)>380&&a.cool<=0){a.cool=6;a.stop=1.2;a.dir=Math.sign(d)||1;folkSay(a,'Mind the ink!',1.8)}
   if(p.y<a.y-120&&abs(d)<60&&a.cool<=0){a.cool=8;a.point=1.4;folkSay(a,'I saw that. Venn, with two Ns.',2.4)}
   a.stop=Math.max(0,(a.stop||0)-dt);a.point=Math.max(0,(a.point||0)-dt)
 },
 paint(a){folkShade(a);folkFrame(a,'bailiffSheet',a.stop>0?3:a.point>0?1:a.pause>0?0:a.t%9<6.4?2:0,.375)},
 talk(a){
   const j=journeyOf(),watch=j.watch||0;
   if(j.markPaid===watch+1){say([['The bailiff','Paid to the next high water. I’ve written it where you can see it.']]);return}
   askLiria('The bailiff','“High water came to this step on Tuesday. That’s five gold a household, and the household signs.”',[
     ['Pay five gold',()=>{
       if(coins<5){say([['The bailiff','Then I’ll put “owing”. There’s a column for it. It’s the long one.']]);return}
       coins-=5;j.markPaid=watch+1;beep('coin');
       say([['The bailiff','Received.'],[localHero(),'Who gets it?'],['The bailiff','It goes to the water, '+(which==='celia'?'miss':'sir')+'. Where did you think it went?']])}],
     ['Who set the rate?',()=>say([['The bailiff','It’s in the first book. The first book’s wet.']])]
   ])
 }
};
// ---- the boy on the tiles -------------------------------------------------------
// He takes five gold as he goes by and runs for it along a ridge. Catch him
// and it is yours again. If he gets away, it is in a tin at the storm end.
folkKinds.cutpurse={name:'The boy',
 step(a,p,dt){
   const j=journeyOf(),d=Math.hypot(p.x-a.x,p.y-a.y);
   if(a.act==='idle'){
     a.dir=p.x<a.x?-1:1;
     if(j.boy==='caught')return;
     if(d<105&&abs(p.y-a.y)<90&&coins>0){
       a.took=Math.min(5,coins);coins-=a.took;beep('coin');float(p.x,p.y-150,'-'+a.took+' G',red);folkSay(a,'Mine!',1.1);a.act='run';a.leg=0;a.dir=1;a.head=.28
     }
     return
   }
   if(a.act==='run'){
     a.head=Math.max(0,a.head-dt);
     const next=a.path[a.leg];
     if(!next){a.act='gone';a.away=true;j.tin=(j.tin||0)+a.took;if(!j.tinHint){j.tinHint=true;folkSay(a,'',.01);hint('He’s gone over the ridge with it.',3)}return}
     const leap=abs(next[1]-a.y)>14,s=leap?330:322;
     if(a.fromX==null){a.fromX=a.x;a.fromY=a.y}
     a.x+=Math.sign(next[0]-a.x)*s*dt;a.dir=Math.sign(next[0]-a.fromX)||1;a.step+=dt;
     const u=clamp((a.x-a.fromX)/((next[0]-a.fromX)||1),0,1);
     a.y=lerp(a.fromY,next[1],u)-(leap?4*70*u*(1-u):0);a.air=leap;
     if(u>=.999||abs(next[0]-a.x)<4){a.x=next[0];a.y=next[1];a.leg++;a.fromX=null;a.air=false}
     if(!a.head&&d<50){
       a.act='caught';a.t=0;a.air=false;const back=a.took+(j.boy?0:3);coins+=back;j.boy='caught';beep('coin');float(p.x,p.y-150,'+'+back+' G',gold);folkSay(a,'All right, all right!',2)
     }
   }else if(a.act==='caught'&&a.t>1.5)a.act='idle'
 },
 paint(a){
   if(a.act==='gone')return;
   if(!a.air)folkShade(a,26);
   const near=abs(hero.x-a.x)<360;
   folkFrame(a,'cutpurseSheet',a.act==='run'?(a.air?4:1+Math.floor(a.step*9)%3):a.act==='caught'?5:near&&a.t%5<1.6?7:0,.36)
 },
 talk(a){
   const j=journeyOf();
   if(j.boy!=='caught'){say([['The boy','I’m not stopping.']]);return}
   j.boyTalk=(j.boyTalk||0)+1;
   say(j.boyTalk%3===1?[['The boy','You’re quick. Most of them just shout.'],['The boy','I never touch what’s next to a bowl. That’s not ours.'],[localHero(),'Whose is it?'],['The boy','You know. Theirs.']]:
     j.boyTalk%3===2?[['The boy','There’s a cat goes in at the green door, by the last arch. The door’s shut. I’ve watched him do it.']]:
     [['The boy','My dad’s on the list. Ma still does his shirts.']])
 }
};
// ---- a cat who knows the way ------------------------------------------------------
folkKinds.cat={
 step(a,p,dt){
   if(a.act==='sit')return;
   const d=Math.hypot(p.x-a.x,p.y-a.y);
   if(a.act==='idle'){a.dir=Math.sign((a.path[a.leg||0]?.[0]??a.x+1)-a.x)||1;if(d<230&&p.x<a.x+40)a.act='go';return}
   const next=a.path[a.leg||0];if(!next){a.act='gone';return}
   if(a.wait&&d>330){return}a.wait=false;
   const s=250,dx=next[0]-a.x,leap=abs(next[1]-a.y)>40&&abs(dx)<220;
   if(a.fromX==null){a.fromX=a.x;a.fromY=a.y}
   a.dir=Math.sign(dx)||a.dir;a.x+=a.dir*Math.min(abs(dx),s*dt);a.step+=dt;
   const u=clamp((a.x-a.fromX)/((next[0]-a.fromX)||1),0,1);a.y=lerp(a.fromY,next[1],u)-(leap?4*36*u*(1-u):0);a.air=leap;
   if(abs(next[0]-a.x)<3){a.leg=(a.leg||0)+1;a.fromX=null;a.air=false;a.wait=true}
 },
 paint(a){
   if(a.act==='gone')return;
   if(!a.air)folkShade(a,18);
   const k=.2,f=a.act==='sit'?(a.t%7<5?0:4):a.act==='idle'?0:a.wait&&Math.hypot(hero.x-a.x,hero.y-a.y)>330?4:a.air?3:Math.floor(a.step*8)%2?2:1;
   folkFrame(a,'catSheet',f,k)
 }
};
// ---- the pump warden ---------------------------------------------------------------
// He works the main. While he holds it for you the Flood Aisle lies still.
const mainHeld=()=>(journeyOf().mainOff||0)>T;
folkKinds.warden={name:'The pump warden',
 paint(a){
   const c0=a.t%15,f=mainHeld()?1:c0<6?0:c0<9?5:c0<13?2:0;
   folkShade(a,44);folkFrame(a,'wardenSheet',f,.43,{dir:-1});
   if(f===2&&Math.random()<.5)fx(a.x-92,a.y-52,rnd(-220,-120),rnd(-70,30),rnd(.2,.5),'spray','#bff0ff',rnd(1,3));
 },
 step(a,p,dt){const c0=a.t%15;if(c0>=9&&c0-dt<9&&abs(p.x-a.x)<700)beep('yardWater')},
 talk(a){
   const j=journeyOf();
   askLiria('The pump warden',mainHeld()?'He has both hands on the wheel, and nods at the aisle.':'The voice comes up out of the helmet like a voice from a well. “It pulls east. It has always pulled east.”',[
     ...(mainHeld()?[]:[['Ask him to hold the main',()=>{j.mainOff=T+50;beep('lock');say([['The pump warden','A minute, then. Any longer and the Lido gets cold feet.']])}]]),
     ...(!flags.tideCuff?[['The brass on his wrists',freight.cuff]]:[]),
     ['What’s it for?',()=>say([['The pump warden','It takes the water off the town.'],[localHero(),'Where does it put it?'],['The pump warden','Back.']])],
     ['Who’s been drinking here?',()=>say([['The pump warden','The cups in the roots? They’re full every morning. I don’t fill them.']])]
   ])
 }
};
// ---- drain eels ------------------------------------------------------------------------
// Two eyes behind a grille. They brighten, and then there is an eel.
folkKinds.eel={
 step(a,p,dt){
   const inFront=(p.x-a.x)*a.dir>-10&&(p.x-a.x)*a.dir<210&&abs(p.y-45-(a.y-44))<80;
   a.s=(a.s||0)+dt;
   if(a.act==='idle'){a.glow=inFront&&!a.cool?Math.min(1,(a.glow||0)+dt*2.2):Math.max(0,(a.glow||0)-dt*2);if(a.glow>=1){a.act='out';a.s=0;beep('claw')}return}
   if(a.act==='out'){
     const reach=a.s<.16?40:a.s<.5?150:60;
     if(folkStruck({...a,x:a.x+a.dir*reach*.7,hit:a.hit},70,90)){a.act='in';a.s=0;a.cool=6;a.glow=0;beep('hit');burst(a.x+a.dir*90,a.y-45,12,'#d6ffc8',170);if(!a.paid){a.paid=true;coins+=3;float(a.x,a.y-90,'+3 G')}return}
     if(a.s>.12&&a.s<.46&&(p.x-a.x)*a.dir>0&&(p.x-a.x)*a.dir<reach+34&&abs(p.y-50-(a.y-44))<52)damagePlayer(a.x,1);
     if(a.s>.62){a.act='in';a.s=0;a.cool=2.4;a.glow=0}
   }else if(a.s>.34)a.act='idle'
 },
 paint(a){
   const k=.52;
   if(a.act==='out'&&a.s>=.16&&a.s<.5){folkFrame(a,'eelSheet',0,k);folkFrame(a,'eelSheet',a.s<.34?2:3,.36,{dx:a.dir*96,dy:16})}
   else if(a.act==='out'||a.act==='in')folkFrame(a,'eelSheet',a.act==='in'?4:1,k,{dx:a.dir*(a.act==='in'?16:28)});
   else{folkFrame(a,'eelSheet',0,k);if(a.glow>0)lampPool(a.x+a.dir*10,a.y-38,40+30*a.glow,.5*a.glow,'190,255,170')}
 }
};
// ---- rust crabs --------------------------------------------------------------------------
// Armoured in front. Land on one and it goes over on its back, and she goes up.
folkKinds.crab={
 step(a,p,dt){
   const dx=p.x-a.x,near=abs(dx)<150&&abs(p.y-a.y)<70,top=a.y-58;
   a.s=(a.s||0)+dt;
   if(a.act==='gone'){if(a.s>14&&abs(dx)>700){a.act='idle';a.x=a.px}return}
   if(a.act==='over'){
     if(folkStruck(a,60,60)){a.act='gone';a.s=0;coins+=4;beep('coin');float(a.x,a.y-80,'+4 G');burst(a.x,a.y-30,16,'#ff9a5a',190);return}
     if(p.vy>60&&abs(dx)<62&&p.y>top-8&&p.y<top+34&&!p.ground){p.y=top;p.vy=-640;p.air=0;a.s=.2;beep('bone')}
     if(a.s>4)a.act='right',a.s=0;return
   }
   if(a.act==='right'){if(a.s>.5)a.act='idle';return}
   if(p.vy>90&&!p.ground&&!p.wet&&abs(dx)<62&&p.y>top-10&&p.y<top+36){a.act='over';a.s=0;p.y=top;p.vy=-600;p.air=0;p.launchAt=T;beep('bone');burst(a.x,top,10,'#ffc08a',150);return}
   if(near){a.dir=Math.sign(dx)||1;if(folkStruck(a,60,70)){beep('metal');burst(a.x+a.dir*50,a.y-44,6,cream,120);hero.vx=-a.dir*-160}
     if(abs(dx)<56&&abs(p.y-a.y)<44)damagePlayer(a.x,1);return}
   a.x+=a.dir*34*dt;a.step+=dt;if(a.x<a.from)a.dir=1;if(a.x>a.to)a.dir=-1
 },
 paint(a){
   if(a.act==='gone')return;const near=abs(hero.x-a.x)<150&&abs(hero.y-a.y)<70;
   folkShade(a,46);folkFrame(a,'crabSheet',a.act==='over'?3+Math.floor(a.t*5)%2:a.act==='right'?5:near?2:Math.floor(a.step*5)%2,near&&a.act==='idle'?.25:.28)
 }
};
// ---- lantern-mouths --------------------------------------------------------------------------
// A light to swim towards. It goes out just before it bites.
folkKinds.lantern={
 step(a,p,dt){
   const d=Math.hypot(p.x-a.x,p.y-60-a.y+40);a.s=(a.s||0)+dt;
   if(a.act==='idle'){
     a.x=a.px+Math.sin(a.t*.31)*(a.range||150);a.y=a.py+Math.sin(a.t*.77)*26;a.dir=Math.cos(a.t*.31)>0?1:-1;
     if(d<250&&!a.cool){a.act='dim';a.s=0;a.dir=p.x<a.x?-1:1;beep('lure')}return
   }
   if(folkStruck(a,80,120)){a.act='flee';a.s=0;a.cool=6;beep('hit');burst(a.x,a.y-50,14,'#bfefff',190);return}
   if(a.act==='dim'&&a.s>.62){a.act='bite';a.s=0;const u=p.x-a.x,v=p.y-70-(a.y-60),n=Math.hypot(u,v)||1;a.vx=u/n*520;a.vy=v/n*520;a.dir=Math.sign(u)||1;beep('snap')}
   else if(a.act==='bite'){if(a.s<.44){a.x+=a.vx*dt;a.y+=a.vy*dt;if(Math.hypot(p.x-a.x-a.dir*40,p.y-70-(a.y-60))<74)damagePlayer(a.x,1)}else{a.act='flee';a.s=0;a.cool=3}}
   else if(a.act==='flee'){a.x+=(a.px-a.x)*dt*1.4;a.y+=(a.py-a.y)*dt*1.4;if(a.s>1.7){a.act='idle';a.px=a.x-Math.sin(a.t*.31)*(a.range||150)}}
 },
 paint(a){
   const f=a.act==='idle'?0:a.act==='dim'?(a.s<.35?1:2):a.act==='bite'?(a.s<.34?3:4):5;
   folkFrame(a,'lanternSheet',f,.4);
   if(a.act==='idle')lampPool(a.x+a.dir*82,a.y-112,130+8*Math.sin(a.t*3),.42,'110,235,255')
 }
};
// ---- choir polyps --------------------------------------------------------------------------------
// They sing, and singing draws the water in.
folkKinds.polyp={
 step(a,p,dt){
   const dx=p.x-(a.x+a.dir*60),dy=p.y-70-(a.y-46),d=Math.hypot(dx,dy);a.s=(a.s||0)+dt;
   if(a.act==='shut'){if(a.s>4)a.act='idle';return}
   if(folkStruck(a,70,90)){a.act='shut';a.s=0;beep('low');burst(a.x+a.dir*40,a.y-46,10,'#e8dcff',140);return}
   if(d<330){
     if(a.act!=='sing'){a.act='sing';a.s=0;beep('high')}
     const f=(1-d/330)*260;p.vx-=dx/d*f*dt;p.vy-=dy/d*f*dt*.6;
     if(a.s>1.9){a.s=.01;beep('high')}
     if(d<58){damagePlayer(a.x+a.dir*10,1);a.act='shut';a.s=0}
   }else a.act='idle'
 },
 paint(a){
   const d=Math.hypot(hero.x-a.x,hero.y-a.y),f=a.act==='shut'?3:a.act==='sing'?(d<150?2:1):0;folkFrame(a,'polypSheet',f,.36);
   if(a.act==='sing')for(let i=0;i<4;i++){const u=1-((a.t*.8+i/4)%1);g.strokeStyle=`rgba(226,210,255,${.34*(1-u)})`;g.lineWidth=2;g.beginPath();g.ellipse(a.x+a.dir*(60+u*190)-leftEdge(),a.y-46-scrollYpx,10+u*26,26+u*70,0,0,rad);g.stroke()}
 }
};
// ---- the floor of the world ----------------------------------------------------------------------------
// Shepherds are as long as a street and mean nothing by it. Their wake carries
// a swimmer. Hunters cannot see a lamp. They hear: a hard stroke or a dash.
folkKinds.shepherd={
 step(a,p,dt){
   a.dir=a.to>a.from?1:-1;const v=44*a.dir;a.x+=v*dt;a.y=a.py+Math.sin(a.t*.23)*46;
   if(a.dir>0?a.x>a.to:a.x<a.to){a.x=a.from}
   const dx=p.x-a.x,dy=p.y-60-(a.y-110);if(abs(dx)<430&&abs(dy)<150)p.x+=v*2.6*dt*(1-abs(dy)/150)
 },
 paint(a){folkFrame(a,'shepherdSheet',loop4(a.t,.7),1.24,{alpha:.93});for(let i=0;i<4;i++)lampPool(a.x-a.dir*(190-i*70),a.y-150+Math.sin(a.t+i)*10,60,.22,'120,190,255')}
};
folkKinds.hunter={
 step(a,p,dt){
   const d=Math.hypot(p.x-a.x,p.y-60-a.y),loud=p.wet&&(Math.hypot(p.vx,p.vy)>235||p.dash>0||p.fire>0||p.attack>0);a.s=(a.s||0)+dt;
   if(a.act==='idle'){
     a.x+=a.dir*78*dt;a.y=a.py+Math.sin(a.t*.6)*40;if(a.x<a.from)a.dir=1;if(a.x>a.to)a.dir=-1;
     if(loud&&d<560&&!a.cool){a.act='hear';a.s=0;a.gx=p.x;a.gy=p.y-50;a.dir=p.x<a.x?-1:1;beep('ping')}return
   }
   if(folkStruck(a,120,70)){a.act='flee';a.s=0;a.cool=5;beep('hit');burst(a.x,a.y-30,12,'#d6c8ff',170);return}
   if(a.act==='hear'){if(loud){a.gx=p.x;a.gy=p.y-50}if(a.s>.75){a.act='strike';a.s=0;const u=a.gx-a.x,v=a.gy-a.y,n=Math.hypot(u,v)||1;a.vx=u/n*640;a.vy=v/n*640;a.dir=Math.sign(u)||1;beep('rush')}}
   else if(a.act==='strike'){a.x+=a.vx*dt;a.y+=a.vy*dt;if(Math.hypot(p.x-a.x-a.dir*120,p.y-60-a.y+40)<64)damagePlayer(a.x,1);if(a.s>.72){a.act='lost';a.s=0}}
   else if(a.act==='lost'){if(a.s>1.5){a.act='idle';a.cool=1.6;a.py=clamp(a.y,200,760)}}
   else if(a.act==='flee'){a.x-=a.dir*260*dt;if(a.s>1.4)a.act='idle'}
 },
 paint(a){const f={idle:0,hear:1,strike:2,lost:a.s<.7?3:4,flee:5}[a.act];folkFrame(a,'hunterSheet',f,.56,{dir:a.act==='flee'?-a.dir:a.dir})}
};
folkKinds.attendant={
 step(a,p,dt){const d=abs(p.x-a.x);if(a.act!=='leave')a.act=d<250?'bow':'idle';if(d<250)a.dir=p.x<a.x?-1:1;if(a.act==='bow')a.bowed=(a.bowed||0)+dt},
 paint(a){folkFrame(a,'attendantSheet',a.act==='bow'&&a.bowed<3.2?1:a.act==='bow'?0:a.t%11<2?3:0,.42,{dy:Math.sin(a.t*1.1)*5});lampPool(a.x,a.y-120,70,.26,'100,230,255')}
};
// ---- the lamp keeper ---------------------------------------------------------------------------------------
folkKinds.keeper={name:'The lamp keeper',
 paint(a){const b=1-beamDark(),dy=Math.round(Math.sin(T*1.7)*3),f=b>.9?2:b>.6?1:0;folkFrame(a,'keeperSheet',f,.4,{dy});lampPool(a.x+a.dir*(f?60:30),a.y-140+dy,190,.24+.2*b,'255,214,140')},
 talk(a){
   const j=journeyOf();j.keeper=(j.keeper||0)+1;
   say(j.keeper%3===1?[['The lamp keeper','You’ll want rowing in.'],[localHero(),'Who’s it for, the light? There’s nothing out here.'],['The lamp keeper','It goes all the way round. Half of it’s for ships.']]:
    j.keeper%3===2?[['The lamp keeper','There’s a window on Lucero lights a lamp back. Two long and one short.'],[localHero(),which==='celia'?'That’s me saying goodnight to Alma.':'I know that window.'],['The lamp keeper','Ah. Well, somebody else has been answering.']]:
    [['The lamp keeper','I had a mate. He went to see what was tugging the anchor.'],['The lamp keeper','He sends up a bottle at Christmas.']])
 }
};
// ---- wreckers and salt guards on the sea wall -------------------------------------------------------------------
// The wall belongs to the guard at low water and to the wreckers at high.
// The guard's lantern is his eyes. The wrecker wants the lamp out.
folkKinds.guard={name:'A salt guard',
 step(a,p,dt){
   const free=!!arc.fort?.charter,dx=p.x-a.x,level=abs(p.y-a.y)<70&&!p.wet,ahead=dx*a.dir>0&&abs(dx)<330;a.s=(a.s||0)+dt;
   if(a.act==='away'){a.x+=a.dir*340*dt;if(a.x>a.to+400)a.away=true;return}
   if(!free&&folkStruck(a,44,140)){a.hp=(a.hp??7)-1;beep('metal');burst(a.x,a.y-80,7,cream,130);if(a.hp<=0){a.act='away';a.dir=1;a.s=0;coins+=10;beep('coin');float(a.x,a.y-170,'+10 G');folkSay(a,'Not for salt I’m not!',2);return}if(a.act==='idle'){a.act='alert';a.s=0}}
   if(a.act==='idle'){
     if(free){if(abs(dx)<110&&a.cool<=0){a.cool=20;folkSay(a,'Evening. Mind the slime.',2)}}
     else if(level&&ahead&&!p.sneak){a.act='alert';a.s=0;beep('notice')}
     if(a.pause>0){a.pause-=dt;return}
     a.x+=a.dir*52*dt;a.step+=dt;if(a.x<a.from){a.dir=1;a.pause=1.6}if(a.x>a.to){a.dir=-1;a.pause=1.6}return
   }
   a.dir=dx<0?-1:1;
   if(a.act==='alert'&&a.s>.55)a.act='chase',a.s=0;
   else if(a.act==='chase'){
     if(!level||abs(dx)>620){a.lost=(a.lost||0)+dt;if(a.lost>1.6){a.act='idle';a.lost=0;a.pause=1;folkSay(a,'Gulls.',1.4)}return}a.lost=0;
     if(abs(dx)>112)a.x+=a.dir*250*dt,a.step+=dt;else if(a.cool<=0){a.act='thrust';a.s=0}
   }else if(a.act==='thrust'){if(a.s>.3&&a.s<.42&&level&&dx*a.dir>0&&abs(dx)<150)damagePlayer(a.x,1,a.foe??={type:'salt',x:a.x,y:a.y,w:60});if(a.s>.8){a.act='chase';a.cool=.9;a.s=0}}
 },
 paint(a){
   if(a.away)return;const f=a.act==='idle'?(a.pause>0?3:loop4(a.step,2.6)):a.act==='alert'?4:a.act==='thrust'?5:a.act==='away'?6:6;
   folkShade(a);folkFrame(a,'saltGuardSheet',f,.48);
   lampPool(a.x+a.dir*120,a.y-56,190,a.act==='idle'?.2:.3);lampPool(a.x+a.dir*30,a.y-50,80,.3)
 }
};
folkKinds.wrecker={name:'A wrecker',
 step(a,p,dt){
   const dx=p.x-a.x,level=abs(p.y-a.y)<80&&!p.wet;a.s=(a.s||0)+dt;
   if(a.act==='down'){if(a.s>.7){a.y+=420*(a.s-.7)*dt;a.x-=a.dir*60*dt}if(a.s>2)a.away=true;return}
   if(a.act!=='duck'&&folkStruck(a,44,140)){
     if((a.act==='idle'||a.act==='walk')&&Math.random()<.34){a.act='duck';a.s=0;beep('miss');return}
     a.hp=(a.hp??5)-1;beep('hit');burst(a.x,a.y-80,9,'#ffe08a',150);a.x+=p.face*12;
     if(a.hp<=0){a.act='down';a.s=0;coins+=12;beep('coin');float(a.x,a.y-170,'+12 G');journeyOf().lampKept=true;folkSay(a,'Leave it lit, then!',1.4);return}
   }
   if(a.act==='duck'){if(a.s>.5)a.act='walk';return}
   if(a.act==='swing'){if(a.s>.42&&a.s<.56&&level&&dx*a.dir>-20&&abs(dx)<128)damagePlayer(a.x,1,a.foe??={type:'salt',x:a.x,y:a.y,w:60});if(a.s>.9){a.act='walk';a.cool=1}return}
   if(level&&abs(dx)<420){a.dir=dx<0?-1:1;if(abs(dx)>104){a.x+=a.dir*124*dt;a.step+=dt;a.act='walk'}else if(a.cool<=0){a.act='swing';a.s=0}else a.act='idle'}
   else{a.act='idle';a.dir=-1}
 },
 paint(a){if(a.away)return;const f=a.act==='down'?6:a.act==='duck'?5:a.act==='swing'?(a.s<.42?4:3):a.act==='walk'?loop4(a.step,4):7;folkShade(a);folkFrame(a,'wreckerSheet',f,.39)}
};
// ---- weathercocks -------------------------------------------------------------------------------------------------
// They turn to the storm, and ring before it pushes.
folkKinds.vane={
 step(a,p,dt){const warn=place.startsWith('longRoofs')&&gust.warn>0;if(warn&&!a.rang)beep('tink');a.rang=warn},
 paint(a){const warn=place.startsWith('longRoofs')&&(gust.warn>0||gust.blow>0),c0=a.t%13,f=warn?3:c0<.5?1:c0<7?2:c0<7.5?1:0;folkFrame(a,'weathercockSheet',f,a.s||.2,{dir:1})}
};
// ---- people at home ----------------------------------------------------------------------------------------------------
// A shape behind the curtain. Who it is changes with the hour.
folkKinds.window={
 paint(a){
   const who=a.who[Math.floor(((journeyOf().watch||0)+Math.floor(T/38)))%a.who.length],f=castCut.windowSilhouettes[who],img=art.windowSilhouettes;if(!img||!f)return;
   const k=paintedK(),x=a.x-leftEdge(),y=a.y-scrollYpx,w=a.w*k,h=a.h*k,s=(a.size||1)*h/f[3];
   g.save();g.beginPath();g.rect(x-w/2,y-h,w,h);g.clip();g.globalAlpha=.66*(.94+.06*Math.sin(T*3+a.px));
   const sway=who===5?Math.sin(T*2.2)*5:who===0?Math.sin(T*3)*1.5:0;
   g.drawImage(img,...f,x-f[2]*s/2+sway,y-f[3]*s+(a.sink||0)*k,f[2]*s,f[3]*s);g.restore()
 }
};
folkKinds.shoal={
 paint(a){const d=Math.hypot(hero.x-a.x,hero.y-60-a.y);a.scare=clamp((a.scare||0)+(d<170?.08:-.01),0,1);a.x=a.px+Math.sin(a.t*.2)*90;folkFrame(a,'shrimpSheet',a.scare>.5?1:a.t%16<8?0:a.t%16<12?2:3,.3+.1*a.scare,{alpha:.85,dir:Math.cos(a.t*.2)>0?1:-1})}
};
folkKinds.glass={
 // Glass shrimp. Only a lamp shows them, so they are only ever near hers.
 paint(a){const d=clamp(1-abs(hero.x-a.px)/900,0,1);if(!d||!hero.wet)return;for(let i=0;i<4;i++){const u=a.t*(.6+i*.17)+i*1.9,q={x:hero.x+Math.cos(u)*(92+i*20),y:hero.y-44+Math.sin(u*1.4)*56,dir:Math.sin(u)>0?-1:1};folkFrame(q,'glassShrimpSheet',Math.floor(a.t*5+i)%2,.16,{alpha:.9*Math.min(1,d*2)})}}
};
// ---- lamp moths ------------------------------------------------------------------------------------------------------------
// They keep to one light. Run past and they scatter. Stand still and they
// come back, and if she has stood still long enough one will try her shoulder.
folkKinds.moths={
 step(a,p,dt){
   const k=paintedK();
   a.flock??=Array.from({length:a.n||4},(_,i)=>({a:i*1.7+a.x,r:(a.r||46)*(.5+(i*37%50)/60),x:a.x,y:a.y,ph:i*1.3,s:1,f:0}));
   const fast=Math.hypot(p.vx,p.vy)>260||p.dash>0||p.attack>0;a.calm=fast?0:(a.calm||0)+dt;
   for(const [i,m] of a.flock.entries()){
     m.a+=dt*(1.1+i*.13)*(i%2?1:-1);
     const d=Math.hypot(p.x-m.x,p.y-90-m.y);if(d<120&&fast)m.f=2.2+i*.3;m.f=Math.max(0,m.f-dt);
     const land=a.calm>5&&i===0&&d<260&&p.ground;
     const tx=land?p.x-p.face*9:a.x+Math.cos(m.a)*m.r*(1+m.f*2.4),ty=land?p.y-126:a.y+Math.sin(m.a*1.31)*m.r*.7-m.f*46;
     const u=tx-m.x,v=ty-m.y;m.x+=u*(1-Math.exp(-dt*(m.f?3.4:1.9)));m.y+=v*(1-Math.exp(-dt*(m.f?3.4:1.9)));
     m.s=lerp(m.s,land&&Math.hypot(u,v)<6?0:1,dt*3);m.h=Math.atan2(v,u);m.ph+=dt*(m.s>.3?8*rad*.5:.6)
   }
 },
 paint(a){if(!a.behindOnly)mothsPaint(a)}
};
function mothsPaint(a){
 const img=art.lampMoth;if(!img||!a.flock)return;
 for(const m of a.flock){
   const c0=mothCut[Math.floor(((m.ph/rad)%1+1)%1*32)%32+(m.s<.3?32:0)],x=m.x-leftEdge(),y=m.y-scrollYpx,z=(a.size||.62);
   if(x<-40||x>frameWidth()+40)continue;
   g.save();g.translate(Math.round(x),Math.round(y));g.rotate((m.h||0)*.35);g.scale(z,z);g.drawImage(img,c0[0],c0[1],c0[2],c0[3],c0[4],c0[5],c0[2],c0[3]);g.restore()
 }
}
// ---- who is where --------------------------------------------------------------------------------------------------------
folkFor('coveredStairs',[{kind:'watch',x:1040,y:806,from:640,to:1660},{kind:'cat',x:420,y:497,path:[[560,497],[1450,800],[1764,806]]}]);
folkFor('coveredStairs2',[{kind:'cat',x:250,y:780,path:[[640,492],[705,490],[1150,548],[1764,598]]},
 {kind:'window',x:1156,y:212,w:60,h:96,who:[1,7,6],size:1.5,sink:44}]);
folkFor('coveredStairs3',[{kind:'bailiff',x:640,y:792,dir:-1},{kind:'cat',x:330,y:792,path:[[900,792],[1764,792]]},
 {kind:'window',x:1110,y:336,w:200,h:92,who:[0,0,7],size:2.1,sink:96}]);
folkFor('coveredStairs4',[{kind:'cat',x:776,y:666,act:'sit',dir:-1},
 {kind:'window',x:908,y:508,w:112,h:150,who:[2,1,7,6],size:1.16,sink:40},{kind:'window',x:906,y:196,w:100,h:170,who:[5,0,3],size:.9}]);
folkFor('longRoofs',[{kind:'vane',x:655,y:360,s:.19}]);
folkFor('longRoofs2',[{kind:'cutpurse',x:430,y:548,path:[[680,548],[900,692],[1080,692],[1300,748],[1420,838],[1600,838],[1764,838]]},{kind:'vane',x:1160,y:330,s:.17}]);
folkFor('longRoofs4',[{kind:'cutpurse',x:960,y:607,path:[[1540,607],[1640,697],[1764,697]]},{kind:'vane',x:1262,y:170,s:.16}]);
folkFor('cisternRoots',[{kind:'eel',x:1600,y:812,dir:-1},{kind:'crab',x:1380,y:619,from:1340,to:1420},{kind:'shoal',x:1020,y:800}]);
folkFor('cisternPump',[{kind:'warden',x:1158,y:690,still:true,dir:-1},{kind:'eel',x:330,y:842,dir:1}]);
folkFor('cisternLight',[{kind:'crab',x:1260,y:602,from:1150,to:1390},{kind:'shoal',x:520,y:780},{kind:'eel',x:1690,y:800,dir:-1}]);
folkFor('cisternFlood',[{kind:'crab',x:1030,y:597,from:950,to:1110},{kind:'eel',x:560,y:724,dir:1}]);
folkFor('seaCave',[{kind:'shoal',x:900,y:520},{kind:'lantern',x:2700,y:560,range:190},{kind:'polyp',x:2556,y:400,dir:1},{kind:'polyp',x:3378,y:650,dir:-1},
 {kind:'lantern',x:4700,y:640,range:160},{kind:'polyp',x:4786,y:470,dir:1},{kind:'glass',x:6200,y:400},{kind:'lantern',x:5900,y:420,range:220},{kind:'polyp',x:6184,y:410,dir:1},{kind:'polyp',x:6306,y:660,dir:1},{kind:'lantern',x:6660,y:600,range:160}]);
folkFor('hadalNave',[{kind:'hunter',x:1300,y:430,from:700,to:1900},{kind:'shepherd',x:2600,y:520,from:900,to:6700},{kind:'hunter',x:3000,y:560,from:2400,to:3600},
 {kind:'attendant',x:4300,y:668,dir:-1},{kind:'attendant',x:4620,y:690,dir:-1},{kind:'hunter',x:5900,y:470,from:5300,to:6700},{kind:'glass',x:2600,y:400}]);
folkFor('lightship',[{kind:'keeper',x:292,y:548,dir:1,still:true}]);
folkFor('breakwater',[{kind:'guard',x:1250,y:462,from:760,to:1560,dir:-1,when:()=>!tideHigh()},{kind:'crab',x:740,y:690,from:640,to:840,when:()=>!tideHigh()},
 {kind:'wrecker',x:1180,y:462,dir:-1,when:()=>tideHigh()&&!journeyOf().lampKept}]);
// The boy's tin is under a loose tile at the storm end.
paintedPlan.longRoofs5.doors.push({x:Math.round(1480*townK),y:Math.round(560*townK),n:'The boy’s tin',tag:'vow',r:60,when:()=>journeyOf().tin>0,
 go:()=>{const j=journeyOf(),n=j.tin;coins+=n;j.tin=0;prize('+'+n+' G');say([['In the tin',n+' gold, a whistle, and a drawing of a man in a boat. On the back, “so you know him”.']])}});
// Lamp moths, wherever Astra hung a lamp that has nobody under it.
folkFor('waterside',[{kind:'moths',x:66,y:650,n:3,r:34},{kind:'moths',x:1450,y:506,n:4,r:40},{kind:'moths',x:758,y:424,n:2,r:22}]);
folkFor('coveredStairs2',[{kind:'moths',x:862,y:410,n:3,r:36}]);
folkFor('coveredStairs3',[{kind:'moths',x:664,y:350,n:3,r:34},{kind:'moths',x:1222,y:560,n:3,r:40}]);
folkFor('coveredStairs4',[{kind:'moths',x:130,y:196,n:3,r:40},{kind:'moths',x:1516,y:350,n:4,r:40}]);
folkFor('farSide',[{kind:'moths',x:136,y:230,n:5,r:52}]);
folkFor('aviary',[{kind:'moths',x:430,y:330,n:6,r:120,size:.8},{kind:'moths',x:1180,y:280,n:7,r:150,size:.8},{kind:'moths',x:1980,y:320,n:6,r:130,size:.8},{kind:'moths',x:2600,y:300,n:6,r:110,size:.8}]);
// The old city to the east keeps ushers. They were ushers when the Orpheum
// had an audience, and there is the same theatre, with the same ushers, at
// the bottom of the sea.
folkFor('organ',[{kind:'attendant',x:610,y:580,dir:1},{kind:'attendant',x:1700,y:580,dir:-1},{kind:'attendant',x:2690,y:580,dir:-1}]);
folkFor('belfry',[{kind:'vane',x:806,y:240,s:.24},{kind:'vane',x:1790,y:282,s:.24}]);
folkFor('crown',[{kind:'vane',x:791,y:338,s:.26},{kind:'vane',x:2041,y:393,s:.26}]);
folkFor('viaduct',[{kind:'vane',x:2150,y:408,s:.24},{kind:'moths',x:1130,y:330,n:4,r:60}]);
// On Sundays the night watch reads the year's names at the fountain.
folkFor('azul',[{kind:'watch',x:760,y:632,from:600,to:960}]);
folkFor('harbourCrossing',[{kind:'moths',x:1280,y:412,n:4,r:40},{kind:'shoal',x:700,y:900},{kind:'shoal',x:1700,y:1010},{kind:'shoal',x:2240,y:800},
 {kind:'attendant',x:1760,y:1310,dir:1},{kind:'attendant',x:2420,y:1316,dir:-1},{kind:'eel',x:60,y:1240,dir:1}]);
