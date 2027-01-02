// Gallery paintings scroll on a slower plane than the cut-stone platforms.
// The view in a long gallery drifts slower than the walk, as a view does. The
// balustrade underfoot belongs to the walk: it is laid again at the room's own
// speed, turned over at each join, so a boot stays where it was put.
function galleryFloor(bg,w,cam,width){
 const y=rooms[place].floor-2,sy=y*bg.height/H,sh=bg.height-sy;
 for(let i=Math.floor(cam/w);i*w<cam+width;i++){
   const x=i*w-cam;
   if(i%2){g.save();g.translate(x+w,0);g.scale(-1,1);g.drawImage(bg,0,sy,bg.width,sh,0,y,w,H-y);g.restore()}
   else g.drawImage(bg,0,sy,bg.width,sh,x,y,w,H-y)
 }
}
function panorama(){
 if(inPainted()){paintPainted();return}
 const cam=leftEdge(),width=frameWidth();
 const r=rooms[place],bg=art[waveRoom()?'belfry':place];
 const u=waveRoom()?.5:cam/Math.max(1,r.wide-width),w=Math.round(H*bg.width/bg.height);
 g.imageSmoothingEnabled=true;g.drawImage(bg,-Math.round((w-width)*u),0,w,H);
 if(r.wide>w&&!waveRoom())galleryFloor(bg,w,cam,width);g.imageSmoothingEnabled=false;
 if(inSchool()){schoolLights();glassShoal(206,203,547,149,1,.07);return}
 galleryLife(bg,w,-Math.round((w-width)*u));
 if(surface<0){
   for(let j=0;j<5;j++){
     const x=(j*280-cam*.27+34*Math.sin(T*.36+j)+1400)%1400-64;
     let lamp=g.createLinearGradient(x,0,x-100,420);
     lamp.addColorStop(0,'#71f9fb1c');lamp.addColorStop(1,'#54e1fe00');
     poly([[x,0],[x+55,0],[x-54,440],[x-237,440]],lamp)
   }
 }else{
   for(let j=0;j<56;j++){
     const x=Math.floor(((j*193.34+T*(6+j%5)-cam*.27)%width+width)%width);
     const y=Math.floor((j*73+T*(3+j%8))%530);
     g.fillStyle=j%3?'#ffebb7a9':'#f0bcff9d';g.fillRect(x,y,j%2+1,2);
     if(Math.sin(T*2+j*16)>.991)star(x,y,3,cream)
   }
 }
}
function fittings(a){
 const cam=leftEdge();
 if(inFort()){fortFittings(a);return}
 for(const [x,y,w] of rooms[place].ledges)if(x+w>cam&&x-w<cam+frameWidth()){
   if(place==='liria')quayBalcony(x,y,w);else prop('ledge',x,y,w)
 }
 for(let z of a){
  const x=z.x,y=z.y+74;
  if(x<cam-90||x>cam+frameWidth()+90)continue;
  switch(z.tag){
   case 'mailHatch':case 'freight':drawMailDoor(z);break;
   case 'soundDoor':
     if(inLiria()){
       // The tile catches light from below, leaving the cobbler's wall intact.
       shine(x,y-7,53,'#28bcf5cd');
       for(let d=-1;d<=1;d++)line(x-27,d*3+y-8,x+27,d*3+y-8,d?cold:cream,d?1:2);
       break
     }
     footShade(x,y,104);prop('door',x,y,108);break;
   case 'high':case 'low':case 'shortcut':case 'shopdoor':case 'home':
     footShade(x,y,104);prop('door',x,y,108);break;
   case 'pier':if(place==='undertow')seaPassageMouth(x,y);break;
   case 'font':footShade(x,y,64);prop('font',x,y,80);shine(x,y-72,40,'#60eeff40');break;
   case 'chest':case 'heart':prop(z.tag==='heart'&&flags.harp?'font':'chest',x,y,83);break;
   case 'fork':case 'seal':
     const bob=Math.sin(T*3)*6;
     shine(x,y-80,80,countLeft()?'#fa546950':'#feea7369');
     prop('relic',x,y-38+bob,54);star(x+10,y-107+bob,6,cream);break;
   case 'east':case 'west':
     if(inSchool())break;
     if(place==='shore'&&vesperRising())break;
     const dir=z.tag==='east'?1:-1;
     g.save();g.translate(x,y-62);g.scale(dir,1);
     for(let i=0;i<2;i++){
       let k=16*i+Math.round(Math.sin(T*4)*4);
       for(let [size,color] of [[10,ink],[5,z.n==='Sealed'||z.n.includes('watch')?red:gold]]){
         line(k-10,-13,k+2,1,color,size);line(k+2,-1,k-10,13,color,size)
       }
     }g.restore();break;
  }
 }
}
function galleryHUD(){
 if(onChoir()||inWard()||onLine()||onRoofs()||inWood()||inMill()||inFulling())return;
 if(inSchool()){schoolHUD();return}
 if(inFort()){fortHUD();return}
 if(inLiria()){liriaHUD();return}
 if(postRoom()){postHUD();return}
 const boss=list.find(e=>e.type==='regent'&&!e.dead);
 if(boss)bossGauge(boss,'Regent of Glass');
 else if(!quietStory()&&(span()>960||waveRoom())){
   let x=337,y=27,w=286,scale=w/span();
   g.fillStyle='#030620bd';g.fillRect(x-7,y-10,w+14,21);
   line(x,y,x+w,y,'#847796');
   for(let j=0;j<=span()/W;j++)line(x+W*scale*j,y-5,x+W*scale*j,y+5,dim);
   line(x+leftEdge()*scale,y+8,x+(leftEdge()+frameWidth())*scale,y+8,cold);
   for(const e of list)if(!e.dead){g.fillStyle='#ff5a5a';g.fillRect(x+Math.round(e.x*scale)-3,y-4,7,9)}
   gem(x+hero.x*scale,y,8,gold);
   const label=(waveRoom()?'Wave '+arc.wave+'   /   ':'')+ (countLeft()?countLeft()+' on watch':place==='atrium'?'Forks '+(Number(arc.north)+Number(arc.south))+'/2':'All clear');
   g.fillStyle='#040619b8';const width=label.length*12+12;g.fillRect(480-width/2,43,width,23);pix(label,480,47,2,cream)
 }
 if(!quietStory()&&comboLeft>0&&comboHits>1){
   const y=80;
   pix(comboHits+' hits',21,y,3,comboHits>9?gold:cold,'left');
   g.fillStyle=ink;g.fillRect(21,y+26,112,5);g.fillStyle=gold;g.fillRect(22,y+27,110*comboLeft/2.25,3)
 }
}
function bossGauge(b,title){
 box(235,22,488,19);g.fillStyle='#ca3451';g.fillRect(240,27,478*b.hp/b.max,9);g.fillStyle='#ff9c6f';g.fillRect(240,27,478*b.hp/b.max,3);
 pix(title,480,49,2,gold)
}
function paintRound(b){
 const big=b.heavy&&!b.small,k=big?15:b.small?5:8,r=big?103:54,col=big?gold:cold;
 g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(Math.atan2(b.vy,b.vx));
 shine(0,0,k*3,col+'c0');
 poly([[-r,0],[-k,-k],[k,0],[-k,k]],col);
 line(-r*.72,0,k,0,'#ffffff',k*.55);
 if(big)for(let s of [-1,1])line(-90,s*11,-23,s*8,cream,2);
 star(0,0,k,cream);g.restore()
}
function muzzle(p){
 if(!p.charging&&!p.flash)return;
 let aim=p.fire||heroPose(p).state==='aim'||(!oldExposures&&(!p.wet||dressed())&&p.charging&&!p.attack&&!p.dash&&!p.toll&&!p.hurt),f=p.face;
 const free=!p.attack&&!p.dash&&!p.toll&&!p.hurt&&poseAim(p);
 let x=p.x+f*p.h*(aim?.6:.19),y=p.y-p.h*(aim?.805:.54);
 if(p.wet){[x,y]=swimPoint(p,aim?.74:.23,.04)}
 if(free)[x,y]=barrel(p,free);
 if(p.flash){
   let q=p.flash/.094;
   shine(x,y,q*61,'#fbc657b2');star(x,y,Math.round(q*26),cream);
   g.save();g.translate(x,y);
   if(free)g.rotate(Math.atan2(free[1],free[0]));
   else{g.scale(f,1);if(p.wet)g.rotate(p.angle)}
   poly([[0,-q*11],[72*q,0],[0,q*11]],'#fff9bc');g.restore()
 }
 if(p.charging&&p.hold>.11){
   const q=p.hold,ready=q>=.97,r=ready?12+2*Math.sin(T*30):4+6*q,col=ready?gold:cold;
   shine(x,y,r*3,col+'88');star(x,y,Math.floor(r),cream);
   g.lineWidth=3;g.strokeStyle=col;g.beginPath();g.arc(x,y,19,-rad/4,rad*q-rad/4);g.stroke();
   for(let j=0;j<4;j++)star(x+Math.cos(T*8+j*1.57)*21,y+Math.sin(T*8+j*1.57)*21,2,col)
 }
}
