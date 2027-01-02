// The same catch bag in the sea, at Roque’s and in the club. Nothing to
// reconcile when a save is made halfway through carrying a consignment.
function nightSaltCount(){return arc?.journey?.choir?.bag[2]??0}
function takeNightSalt(n=1){
 if(!Number.isSafeInteger(n)||n<1||n>nightSaltCount())return false;
 choirBook().bag[2]-=n;
 return true
}
function landSalt(n){
 const k=choirBook(),before=k.bag[2];
 k.bag[2]=Math.min(1e6,before+n);
 if(k.bag[2])recordNote('saltPocket');
 if(k.bag[2]>=2)recordNote('twoSalts');
 if(!looseSalt(before)&&looseSalt(k.bag[2])){
   recordNote('saltLoad');
   note('Loose salt   /   Faster air loss. Shrouds hear the sack.',3.5)
 }else if(before<3&&saltSleeve.filled())note('Salt sleeve   /   Third pocket sealed',2.4)
}
// A retrieval can lift the sealed pockets. A diver who swims out
// under their own power keeps the loose cargo too.
function saltRescue(toPier){
 const extra=looseSalt();
 if(extra<=0)return false;
 const revive=()=>{
   if(!takeNightSalt(extra))return;
   if(toPier)arrive('arsenal',166,1160);
   else{
     const p=arc.spawn;
     arrive(p.id,p.x,p.y,p.face,true)
   }
   note('Loose night salt lost   /   '+extra,3.1)
 };
 if(mode==='dead')revive();
 else{
   const loose=extra===1?'one loose measure':extra+' loose measures';
   askLiria('The recovery line','The sling holds '+saltLimitWord()+' sealed pockets. You’ll lose '+loose+'. Swim out to keep the lot.',[
     [toPier?'Take the sling to the pier':'Return to your last stop',revive]
   ]);
   // The standard back action and the default selection agree.
   liriaChoice.options[1][0]='Keep swimming';liriaChoice.index=1
 }
 return true
}
Object.assign(fieldNotes,{
 saltComb:['The salt comb','Left of Nuno’s stove, dive round the shelf. Sound under the teeth. Catch the falling salt in order. A fresh crop each watch.'],
 twoSalts:['The going rate','Two night salts. Roque will fit the coil or pay twenty-two. The Lido offers thirty for the pair. I have to get it in myself.'],
 saltLoad:['The loose sack','Loose salt rattles. Shrouds hear it. I use more air at depth. The sling saves two if I drown or call for the pier. Three with the sleeve.'],
 saltEar:['Night salt','I could hear a fish changing its mind. Then I had to sit under the bell with both hands on my knees and wait for the air to come back.',
   'The whole sea laid out on wires. The boy had to undo the neck of my shirt. He kept saying my name.']
});

// Nuno’s comb hangs from the first long shelf. The first note always
// comes from the nearer end, so both directions are playable. One ringing
// shakes out three loose crystals. Until the first catch it can be retried.
const saltComb={x:1353,y:3795,gap:425,beat:.83,fall:.87};
function validSalt(k,t){
 const c=k.comb;
 return (k.saltAt===undefined||Number.isFinite(k.saltAt)&&k.saltAt>=0&&k.saltAt<=t+.01)&&
   (c===undefined||c&&Number.isFinite(c.at)&&c.at>=0&&c.at<=t+.01&&
     (c.dir===1||c.dir===-1)&&Number.isInteger(c.day)&&c.day>0&&c.day<=1e8&&
     Number.isInteger(c.caught)&&c.caught>=0&&c.caught<8)
}
function combAge(k){
 return k.comb?T-k.comb.at:Infinity
}
function combSpent(k){
 return !!k.comb?.caught&&k.comb.day===arc.journey.home.day
}
const combEnd=.37+2*saltComb.beat+saltComb.fall;
function ringComb(s){
 const k=choirBook(),c=saltComb;
 if(combSpent(k)||combAge(k)<combEnd+.7||abs(s.x-c.x)>660||s.y<c.y||s.y>c.y+488)return;
 k.comb={at:T,dir:s.x<=c.x?1:-1,day:arc.journey.home.day,caught:0};
 recordNote('saltComb')
}
// Shares analytic fall and lip position between physics and paint.
// Roll each note out of its socket, pause, then drop fast into the silt.
function combTooth(k,i){
 const c=saltComb,age=combAge(k),s=k.comb;
 const order=s?.dir===-1?2-i:i;
 const u=(age-.37-order*c.beat)/c.fall;
 const t=clamp(u,0,1),x=c.x+(i-1)*c.gap;
 return {u,x:x+24*Math.sin(t*4+i)*t,y:c.y+98+110*t+242*t*t,
   gone:!!(s?.caught&(1<<i)),root:x}
}
function catchComb(k,p,dt){
 const age=combAge(k);
 if(age>combEnd+.3||!p.wet)return;
 if(age>=combEnd&&age-dt<combEnd&&abs(p.x-saltComb.x)<850){
   if(!k.comb.caught)note('The salt broke up   /   Sound again',2);
   else if(k.bag[2]<saltCapacity())note('Fresh crystals next watch',2)
 }
 for(let i=0;i<3;i++){
   const q=combTooth(k,i);
   if(q.gone||q.u<0)continue;
   const pan=clamp((q.x-p.x)/645,-1,1);
   if(q.u*saltComb.fall<dt&&abs(p.x-q.x)<1000){
     SFX.hydro?.('metal',pan,.55);
     ring(q.x,q.y,64,'#dab6fe',.35)
   }
   if(q.u>=1){
     if((q.u-1)*saltComb.fall<dt)burst(q.x,q.y,18,cold,120);
     continue
   }
   if(!p.hurt&&dist(q.x-p.x,q.y-p.y+70)<82){
     if(!k.comb.caught)k.comb.day=arc.journey.home.day;
     k.comb.caught|=1<<i;landSalt(1);
     float(q.x,q.y-85,'Night salt +1',cream);
     ring(q.x,q.y,92,gold,.31);burst(q.x,q.y,14,'#ffdeb6',162);
     SFX.hydro?.('bell',pan,.64);
     // The sound travels from the point of capture. Kick before the
     // bonewright below the shelf can align its claw for a second shot.
     soundBeasts(q.x,q.y,.86)
   }
 }
}

const saltRush=24,saltDebt=14;
const saltAge=k=>k.saltAt===undefined?Infinity:T-k.saltAt;
function saltKitchen(k,b){
 const count=saltLimitWord(),heading=worn('saltSleeve')?'Three sealed pockets':'Two sealed pockets';
 const heavy=(worn('saltSleeve')?'That felt pocket buys you one more.':'Two in the bag. Roque can sew another into a sleeve.')+
   ' Anything loose rattles. Shrouds hear it. You breathe harder. The sling saves '+count+'.';
 const age=saltAge(k),busy=age<saltRush+saltDebt;
 const first=combSpent(k)?'The whole row comes away at once. I’ll show you where it grows back next watch. Keep '+count+' in the sealed pockets.':
   'Left of the stove. Dive round the shelf. Ring the glass under one end and swim after the salt. The sling can only save '+count+'.';
 const where=b.id?'The night catch':'Nuno';
 const plate=b.id?-1:1;
 const after=age<saltRush?'You keep looking under the table. It’s my father. He can be halfway to the bottom and I can still hear him chewing.':
   'Sit. You’re short of air. That tapping’s your spoon. Let me take it.';
 const opts=[
   ['Ask about hauling it',()=>bellMenu(plate,heading,where,heavy,[])],
   ['Ask what it does',()=>{
     bellMenu(plate,'Night salt',where,
     'You hear a fish’s heart miss a beat. Cut then. When it wears off you’ll need air in a hurry. My last cook drowned six yards from his chair.',
     nightSaltCount()&&!busy?[['Taste it   /   1 salt',()=>{
       if(!takeNightSalt())return;
       k.saltAt=T;recordNote('saltEar');SFX.hydro?.('bell',0,.65);
       note('Listen for the hearts   /   Cut on gold',3)
     }]]:[]);
     liriaChoice.index=liriaChoice.options.length-1
   }]
 ];
 recordNote('saltComb');
 bellMenu(plate,'The salt comb',where,!b.id&&busy?after:first,opts)
}
function tickSalt(k,p,air,dt){
 catchComb(k,p,dt);
 const extra=looseSalt(k.bag[2]);
 if(extra&&!air&&p.wet&&Math.floor(T/1.72)!==Math.floor((T-dt)/1.72)){
   // Ordinary hunting behaviour. Shrimp beds can still mask the rattle.
   choirNoise(p.x,p.y-70,Math.min(.9,.65+.085*(extra-1)));
   ring(p.x,p.y-70,120,'#d9abff',.53)
 }
 const a=saltAge(k);
 if(a<saltRush&&p.wet){
   for(const e of list){
     if(e.dead||e.type==='psalter'||dist(e.x-p.x,e.y-p.y+70)>800)continue;
     if(e.phase!=='wind'&&e.phase!=='turn'&&e.phase!=='inhale')continue;
     // A cut spends this opening. Preserve the longer parry window.
     if(e.hitAt!==undefined&&T-e.hitAt<=e.age)continue;
     if(e.openUntil<=T)SFX.hydro?.('bone',clamp((e.x-p.x)/530,-1,1),.52);
     e.openUntil=Math.max(e.openUntil,T+.34)
   }
 }else if(a>=saltRush&&a-dt<saltRush){
   note('The salt turns   /   Get to air',3);
   SFX.hydro?.('knock',0,.8)
 }
}
function saltCost(k){
 const a=saltAge(k);
 const cargo=Math.min(1,looseSalt(k.bag[2])*.28);
 return 1+cargo+(a>=saltRush&&a<saltRush+saltDebt?.64:0)
}

// Prisms grow down from three of the lintel’s buttresses. Their faces
// keep strata and inclusions as the central shard comes free and turns.
function saltPrism(x,y,width,len,spin,slant,live){
 const side=[],tip=[x+slant,y+len];
 for(let i=0;i<6;i++){
   const a=spin+i*rad/6;
   side.push([x+width*Math.cos(a),y+width*.39*Math.sin(a)])
 }
 for(let i=0;i<6;i++){
   const a=side[i],b=side[(i+1)%6],d=spin+(i+.5)*rad/6;
   if(Math.sin(d)<0)continue;
   const face=p=>[p[0]+slant*.76,p[1]+len*.72];
   const u=face(a),v=face(b),lit=Math.cos(d);
   const j=lit<-.65?0:lit<-.08?1:lit<.63?2:3;
   const shade=g.createLinearGradient(x,y,x+.45*len,y+.76*len);
   const dark=['#2a3263','#1f4163','#111934','#101429'][j];
   const mid=['#7fb5bf','#9687b5','#574689','#453763'][j];
   const high=['#dbfbef','#be9ee7','#937ec8','#74669a'][j];
   shade.addColorStop(0,dark);shade.addColorStop(.21,mid);
   shade.addColorStop(.27,high);shade.addColorStop(.35,mid);
   shade.addColorStop(.62,dark);shade.addColorStop(.76,mid);
   shade.addColorStop(1,live?'#fffccb':high);
   poly([a,b,v,u],shade);
   poly([u,v,tip],['#dce3ff','#9ac5ff','#6953b2','#413679'][j]);
   line(a[0],a[1],u[0],u[1],live?'#ffdef6':'#a6acdc82',live?1.8:1);
   line(u[0],u[1],tip[0],tip[1],live?'#ffffff':'#cabaff80',1.2);
   if(live){
     for(const t of [.18,.42,.45,.66,.81,.87]){
       line(lerp(a[0],u[0],t),lerp(a[1],u[1],t),lerp(b[0],v[0],t),lerp(b[1],v[1],t),'#f6ffffa2',1)
     }
   }
 }
 if(live){
   poly(side,'#8b77ab');
   line(x+slant*.32,y+len*.28,x+slant*.74,y+len*.68,'#ffffec',1.3);
   star(x+slant*.34,y+len*.34,3,cream)
 }
}
function paintSaltComb(left,top,w){
 const k=choirBook(),c=saltComb,y=c.y;
 if(left>c.x+620||left+w<c.x-620||top+H<y-65||top>y+550)return;
 const age=combAge(k),busy=age<combEnd+.7,spent=combSpent(k);
 const cuff=worn('tideCuff');
 for(let i=0;i<3;i++){
   const q=combTooth(k,i),x=q.root,t=q.u;
   const attached=busy?t<0:!spent;
   const lit=busy&&t>-.67&&t<1&&!q.gone;
   const loose=lit&&t>=0;
   const light=lit?settle01(1+t*1.5):0;
   const pulse=.5+.5*Math.sin(T*2.3+i);
   if(x<left-100||x>left+w+100)continue;
   shine(x,y+33,103,'#6826ae46');
   for(let j=-7;j<=7;j++){
     const h=46+14*Math.cos(j*7.1+i*8)+60*(1-abs(j)/7);
     const turn=Math.sin(j*3.7+i);
     const d=j*4.8+turn*3;
     saltPrism(x+d,y-8-abs(j)*2,6+2*turn,h,j*2.25,d*(.75+light*.31),false)
   }
   // Salt crust over old mortar, with darker crumbs at the join.
   for(let j=0;j<90;j++){
     const dx=Math.cos(j*11.395+i*.73)*Math.sin(j*5.74)*53, p=j%3;
     const dy=22*(1-abs(dx)/58)+23*Math.sin(j*1.86+i)-12;
     const u=x+dx,v=y+dy;
     g.fillStyle='#0e0e28';g.fillRect(u-1,v-2,p+3,p+4);
     g.fillStyle=['#45446b','#68495d','#3c5472','#272444'][j%4];
     g.fillRect(u,v-1,p+2,p+2);
     g.fillStyle=['#a06b52','#d2b191','#76aea5','#d8ac95'][j%4];
     g.fillRect(u,v-2,p+1,1.4)
   }
   if(attached||loose){
     const u=loose?q.x:x,v=loose?q.y:y+98;
     const z=1+light*.7;
     if(loose){
       for(let j=1;j<14;j++){
         const dy=(j*9+T*69)%115,y1=v-dy;
         if(y1<y+80)continue;
         star(u+11*Math.sin(i+j+T*3),y1,2,'#bdeefaba')
       }
     }
     shine(u,v,(68+pulse*17)*z,lit?'#f378ed9d':'#754af489');
     saltPrism(u,v-35,15+(loose?4:0),69,loose?5*t+i+.2:i+.2,Math.sin(3*(loose?t:0)+i)*5,true);
     star(u+5,v+31,3+4*pulse,cream);
     if(cuff&&busy&&t>-.78){
       // The location and time at which this drop will shatter.
       const target=y+450,a=Math.max(0,t);
       for(let n=0;n<7;n++){
         const d=v+(target-v)*(n+1)/8;
         star(x+9*Math.sin(d*.08),d,1.7,'#ffeaba9f')
       }
       // The free brass weight meets the pin when the crystal breaks.
       const hand=rad*(.75-a);
       g.beginPath();g.arc(x,target,19,0,rad);
       g.fillStyle='#103e4da8';g.fill();g.strokeStyle='#321528';g.lineWidth=3;g.stroke();
       g.strokeStyle=gold;g.beginPath();g.arc(x,target,17,-Math.PI*.5,hand);g.stroke();
       const tx=x+17*Math.cos(hand),ty=target+17*Math.sin(hand);
       line(x,target,tx,ty,'#f5ae51',2);
       star(x,target-17,3,cream);gem(tx,ty,5,cream);gem(x,target,4,'#67eadc')
     }
   }
 }
}
// A school of nested travelling lines. Bend them around actual living
// sources, using the same impulse to reveal the direction to the next
// heart. Nothing is sampled from the canvas, even on the file edition.
function saltVoices(left,top,w){
 const k=choirBook(),a=saltAge(k);
 if(!hero.wet||a>=saltRush+saltDebt)return;
 const rise=settle01(a/1.26),end=settle01((saltRush+saltDebt-a)/2);
 const rush=rise*settle01((saltRush-a)/2),debt=end*settle01((a-saltRush)/2);
 const x=hero.x,y=hero.y-70;
 g.save();g.globalAlpha=rise*end;
 const d=g.createRadialGradient(x,y,55,x,y,650);
 d.addColorStop(0,'#37154803');
 d.addColorStop(1,a<saltRush?'#64288482':'#44122670');
 g.fillStyle=d;g.fillRect(left,top,w,H);
 if(rush>0){
   const voices=[];
   for(const e of list)if(!e.dead&&abs(e.x-left-w*.5)<w*.5+195&&abs(e.y-top-360)<580){
     voices.push([e.x,e.y,e.type==='psalter'?'#b6faf1':e.openUntil>T?'#ffda87':'#fd91b6',e.clock*.92+e.id])
   }
   for(const b of choirBells)if((b.id!==5||k.cracked)&&abs(b.x-left-w*.5)<w*.5+210&&abs(b.y-top-360)<595)
     voices.push([b.x,b.y,'#7efaff',T*.68+b.id]);
   for(const [u,v,col,phase] of voices){
     g.globalAlpha=rush;
     shine(u,v,96,col+'46');
     for(let i=0;i<4;i++){
       const z=(phase+i*.25)%1;
       g.globalAlpha=.73*rush*(1-z);
       g.lineWidth=i===0?2.6:1.6;g.strokeStyle=col;g.beginPath();
       for(let j=0;j<=80;j++){
         const t=rad*j/80;
         const r=55+z*154+Math.cos(7*t+T*2.8)*9+Math.sin(17*t+T)*3;
         g.lineTo(u+r*1.12*Math.cos(t),v+r*.79*Math.sin(t))
       }
       g.stroke()
     }
   }
   g.globalCompositeOperation='lighter';
   for(let j=Math.ceil((top-70)/53);j<=(top+H+70)/53;j++){
     const mid=53*j,j0=j*1.7;
     const zig=(u)=>{
       let v=mid+10*Math.cos(j0+u/119+T*1.9)+4*Math.sin(u*.034+j0-T*1.62);
       for(const [a,b] of voices){
         if(abs(a-u)>234||abs(b-mid)>172)continue;
         const amp=settle01((234-abs(a-u))/198)*settle01((172-abs(b-mid))/145);
         v+=amp*42*Math.sin((u-a)*.058-T*4)
       }
       return v
     };
     g.globalAlpha=.2*rush;g.strokeStyle=j%3?'#78e8ff':'#ef9dd8';g.lineWidth=1.44;
     g.beginPath();
     for(let u=Math.floor(left/6)*6;u<=left+w+6;u+=6)g.lineTo(u,zig(u));
     g.stroke();
     for(let i=0;i<5;i++){
       const r=(j*18+i*239+T*108)/1240;
       const u=left+1240*(r-Math.floor(r));
       g.globalAlpha=.49*rush;star(u,zig(u),2,'#ffe8ba')
     }
   }
 }else if(debt>0){
   g.globalAlpha=.49*debt;g.lineWidth=2;
   for(let i=0;i<6;i++){
     const t=(T*.46+i/6)%1;
     g.strokeStyle='#9e4f59';g.beginPath();
     g.ellipse(x,y,96+t*t*w,74+t*t*H,.17,.5,rad-.6);g.stroke()
   }
 }
 g.restore()
}
function saltDial(k,w){
 if(!hero.wet)return;
 const age=saltAge(k),p=hero,deep=p.y-70>=3400;
 const leak=looseSalt(k.bag[2]);
 const hear=age<saltRush,debt=!hear&&age<saltRush+saltDebt;
 if(deep||k.breath<.99){
   // Twelve little valves obey the actual tank, including the air coil.
   const x=67,y=77;
   g.save();
   for(let i=0;i<12;i++){
     const h=7+2*(i%3===0),u=x+i*13,a=clamp(k.breath*12-i,0,1);
     g.fillStyle='#090a27';g.fillRect(u-2,y-h-2,15,h+4);
     g.fillStyle='#415166';g.fillRect(u,y-h,11,h);
     g.fillStyle=k.breath<.31?'#f68b73':debt?'#b28ad1':cold;
     g.fillRect(u,y-h,11*a,h);g.fillStyle=cream;g.fillRect(u,y-h,11*a,1.5)
   }
   if(leak)pix('Loose '+leak,x+161,y-13,2,'#ffca80','left');
   else if(saltSleeve.filled())pix('3 sealed',x+161,y-13,2,cold,'left');
   g.restore()
 }
 if(hear||debt){
   const u=w-155,v=98;
   pix((hear?'Night salt  ':'Short wind  ')+Math.ceil((hear?saltRush:saltRush+saltDebt)-age),u,v,2,hear?gold:'#ffbaa2','center')
 }
 if(abs(p.x-saltComb.x)<660&&p.y-70>=saltComb.y&&p.y-70<=saltComb.y+488&&combAge(k)>combEnd+.7&&!combSpent(k)){
   const key=wasTouch?'Bell':controller?'RB':'V';
   pix(key+'   /   Sound below the teeth. Swim through the falling salt.',w/2,643,2,cream);
   pix('Rescue saves '+saltLimitWord()+' measures',w/2,666,2,gold)
 }
}
