// A small tile font for status and lettering, with a separate dialogue typeface.
const font={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e','?':'0e110102040004','!':'04040404040004',':':'00040000000400','.':'00000000000606','+':'0004041f040400','/':'01020204080810','-':'0000001f000000','·':'00000004000000',"'":'04040800000000','>':'00080402040800','<':'00020408040200','[':'0e08080808080e',']':'0e02020202020e','%':'19190204081313','=':'00001f001f0000'
};
function pix(s,x,y,k=3,col=cream,align='center',shadow=true){
 s=String(s).toUpperCase().replaceAll('’',"'");
 let w=(s.length*6-1)*k;
 x=Math.round(x-(align==='center'?w/2:align==='right'?w:0));y=Math.round(y);
 if(shadow)pix(s,x+Math.max(1,k*.45),y+Math.max(1,k*.75),k,'#070822','left',false);
 g.fillStyle=col;
 for(let ch of s){
   if(ch==='Á'||ch==='É'||ch==='Ó'){
     g.fillRect(x+3*k,y-3*k,k,k);g.fillRect(x+2*k,y-2*k,k,k);ch=ch==='Á'?'A':ch==='Ó'?'O':'E'
   }
   if(font[ch])for(let j=0;j<7;j++){let bits=parseInt(font[ch].slice(j*2,j*2+2),16);for(let n=0;n<5;n++)if(bits&(16>>n))g.fillRect(x+n*k,y+j*k,k,k)}
   x+=6*k
 }
}
function box(x,y,w,h,fill='#060c23f5',stroke='#c49859'){
 g.fillStyle='#060616ed';g.fillRect(x-4,y-4,w+8,h+8);
 g.fillStyle=stroke;g.fillRect(x,y,w,h);
 g.fillStyle=fill;g.fillRect(x+2,y+2,w-4,h-4);
 for(let u of [x,x+w-5])for(let v of [y,y+h-5]){g.fillStyle='#ffdf92';g.fillRect(u,v,5,5)}
 if(w>=540&&h>=130)scrollFrame(x,y,w,h)
}
function write(s,x,y,size=24,col=cream,align='center',width=890,weight='bold'){
 g.save();g.textAlign=align;g.textBaseline='middle';g.font=weight+' '+size+'px Georgia,"Liberation Serif","Noto Serif",serif';
 g.fillStyle='#00051b';g.fillText(s,x+1,y+2,width);g.fillStyle=col;g.fillText(s,x,y,width);g.restore()
}
function prose(s,x,y,width=780,size=27){
 g.save();g.font='bold '+size+'px Georgia,"Liberation Serif","Noto Serif",serif';let line='';
 for(let wd of s.split(' ')){
  if(g.measureText(line+' '+wd).width>width){write(line,x,y,size,cream,'left',width);y+=size*1.28;line=''}
  line+=(line?' ':'')+wd
 }
 write(line,x,y,size,cream,'left',width);g.restore()
}
function btn(s,x,y,w,h,active,fn,k=3){
 const left=x-w/2;cartouche(left,y,w,h,active);
 pix(s,x,y+h/2-k*3.5,k,active?cream:dim);
 if(active&&w-s.length*6*k>=61){pix('>',left+14,y+h/2-7,2,gold);pix('<',x+w/2-14,y+h/2-7,2,gold)}
 choiceRects.push([left,y,w,h,fn])
}
function dark(a=.54){g.fillStyle='rgba(1,3,19,'+a+')';g.fillRect(-uiOrigin(),0,frameWidth()+uiOrigin(),H)}
function poly(points,col){
 g.beginPath();for(let [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=col;g.fill()
}
function line(x,y,u,v,col,n=2){
 g.strokeStyle=col;g.lineWidth=n;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function star(x,y,r,col){
 x=Math.floor(x);y=Math.floor(y);g.fillStyle=col;g.fillRect(x-r,y-1,r*2,2);g.fillRect(x-1,y-r,2,r*2);g.fillRect(x-2,y-2,4,4)
}
function shine(x,y,r,col){
 g.save();g.globalCompositeOperation='lighter';let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function gem(x,y,r,col=gold){
 poly([[x,y-r-2],[x+r*.76+2,y],[x,y+r+2],[x-r*.76-2,y]],'#040822');
 poly([[x,y-r],[x+r*.76,y],[x,y+r],[x-r*.76,y]],col);
 poly([[x,y-r*.68],[x+r*.44,y],[x,y+r*.68],[x-r*.44,y]],'#20244e');
 g.fillStyle='#fff4d7';g.fillRect(x-2,y-2,4,4)
}
function picture(img){
 g.imageSmoothingEnabled=true;g.drawImage(img,0,0,W,H);g.imageSmoothingEnabled=false
}
function hud(){
 const p=hero;
 if(inFulling()&&list[0]?.duel){boutScore(list[0]);return}
 if(place!=='berta'||!quietStory()||p.hp<p.max)headInlay(p);
 if(flags.cup&&hero.wet&&mode==='play')cupHud();
 if(sector())galleryHUD();
 else if(place==='boss'&&list[0]&&!list[0].dead)bossGauge(list[0],'The Cantor');
 if((mode==='play'||!inLiria())&&toastTime>0&&!(hero.y-scrollYpx<315&&hero.x-cam>220&&hero.x-cam<740&&mode==='play')){
   g.save();g.globalAlpha=clamp(toastTime*2.3,0,1);let w=toast.length*18+50;
   box(480-w/2,86,w,47);pix(toast,480,99,3,gold);g.restore()
 }
 if(noticeTime>0&&mode==='play'&&(!postRoom()||toastTime<=0)){const w=Math.max(290,notice.length*12+36);box(480-w/2,148,w,36);pix(notice,480,159,2,cold)}
 if(tipTime>0&&mode==='play'&&!(place==='shore'&&arc.liria.dipping)){
   let w=Math.min(910,tip.length*12.7+43);
   box(480-w/2,656,w,45);write(tip,480,679,23,cream,'center',w-24)
 }
}
function marker(z,sel){
 // Birdy climbs the line above this basket. Leave her path and the
 // player's hands clear by lettering the water below the quay.
 if(place==='waterside'&&sel&&z.tag==='pulley'){
   const key=wasTouch?'USE':controller?'Y':'E';
   enamelSign('wheel',z.n,z.x-streetSignWidth(z.n,key)/2,z.y+56,key);
   return
 }
 if(place==='berta'){
   if(seaView.gesture())return;
   if(sel&&tipTime<=0&&(arc.journey.guide||local>.6&&abs(hero.vx)<85||z.tag==='door'))nameOnGlass(z,streetStamp(z.tag));
   return
 }
 if(place==='waterside'&&!arc.journey.guide){
   if(sel&&tipTime<=0)nameOnGlass(z,streetStamp(z.tag));
   return
 }
 if(onRoofs()&&z.tag==='toyShip'){if(sel&&abs(hero.vx)<74)nameOnGlass(z,'wheel');return}
 if(onRoofs()&&z.tag==='rope'){if(sel)watchRope.prompt(arc.journey);return}
 if(streetMarker(z,sel))return;
 const cam=leftEdge();
 // The command appears on the plinth, so the runner and strings stay clear.
 if(inWood()&&z.tag?.startsWith('wire')){
   if(sel){
     if(flags.lastHarp===Number(z.tag.at(-1))&&T-flags.struckAt<2.1)return;
     const msg=(wasTouch?'USE':controller?'Y':'E')+'  '+z.n,w=msg.length*12+54;
     cartouche(z.x-w/2,z.y+87,w,44,true);
     pix(msg,z.x,z.y+102,2,cream)
   }
   return
 }
 if(inSchool()&&list[0]?.practising||inFulling()&&!sel&&z.tag==='yield')return;
 if(!sel&&onLine()&&z.tag==='paz')return;
 if(!sel&&onRoofs()&&(z.tag==="tesa"||z.tag==="rope"&&arc.journey.lesson))return;
 if(inFort()&&(!sel||hero.bind||quietTarget()))return;
 if(place==='shore'&&(arc.liria.dipping||vesperRising()))return;
 let y=Math.round(z.y+Math.sin(clock*3.45)*3);
 if(inLiria()&&!sel){liriaHint(z);return}
 if(sel){
   let x=clamp(z.x,cam+102,cam+frameWidth()-105),msg=(wasTouch?'USE':controller?'Y':'E')+' '+z.n;
   let w=msg.length*12+31;x=clamp(x,cam+w/2+10,cam+frameWidth()-10-w/2);
   y=clamp(Math.min(y-64,hero.y-hero.h-48),scrollYpx+79,scrollYpx+602);
   // Keep a ceiling switch prompt beside the face, clear of the top HUD.
   const side=inFort()&&hero.y<271;
   if(side){
     x=hero.x+(hero.x-cam<480?1:-1)*(w/2+81);
     y=hero.y-79
   }
   box(x-w/2,y-8,w,32,'#091535',gold);pix(msg,x,y+1,2,cream);
   if(!side)poly([[x-6,y+25],[x+6,y+25],[x,y+32]],gold)
 }else{
   if(sector()&&['west','east','seal','fork'].includes(z.tag))return;
   g.save();g.globalAlpha=.91;shine(z.x,y,23,'#fbbb4766');gem(z.x,y,12,z.n.includes('first')||z.n.includes('Needs')?'#d68d75':gold);g.restore()
 }
}
function renderWater(){
 if(surface<0||surface-scrollYpx>780||surface-scrollYpx< -70)return;
 let y0=surface;
 g.save();
 for(let i=L;i<=R;i++){
  let y=Math.round(y0+heights[i]+1.5*Math.sin(i*.31+T*2.6)+Math.sin(i*.09-T*2)),x=i*4;
  let shimmer=Math.sin(3*T+i*.28)+Math.cos(i*.55-T*2);
  g.fillStyle=shimmer>.25?'#ceffffab':'#4cd4ed70';g.fillRect(x,y,4,2);
  if(shimmer>1.15){g.fillStyle='#7af7f98e';g.fillRect(x,Math.round(y0+9+heights[i]*.57),5,2)}
  if(abs(heights[i])>2){g.fillStyle='#239fd481';g.fillRect(x,y+2,4,Math.max(2,5-heights[i]));g.fillStyle='#eaf9ff';g.fillRect(x,y,4,2)}
 }
 g.restore()
}
function scenery(){
 picture(art[place]);
 galleryLife(art[place],W);
 if(place==='deep'||place==='room'||place==='vault'||place==='boss'){
  g.save();g.globalCompositeOperation='screen';
  for(let j=0;j<4;j++){
    let x=482+j*54+32*Math.sin(T*.39+j),w=j%2?37:87;
    let q=g.createLinearGradient(x,0,x,512);q.addColorStop(0,'#76faf413');q.addColorStop(1,'#509fc800');
    poly([[x,0],[x+w,0],[x+w-185,550],[x-305,550]],q)
  }g.restore()
 }
 let s=4+3*Math.sin(T*4);
 if(place==='room'&&!flags.spurs)star(856,370,s,gold);
 if(place==='roof'&&!flags.bell){shine(818,334,53,'#ffdc5faa');star(835,322,s+2,cream)}
 if(place==='well'&&!flags.harp){
    for(let i=0;i<5;i++){let t=(i*.3+T*.8)%1;g.fillStyle=cream;g.fillRect(485+9*Math.sin(T+i*7),675-t*89,2,3)}
 }
 if(place==='sluice'){
   if(flags.gate){
     g.fillStyle='#0bbeb7';g.beginPath();g.ellipse(479,310,10,14,0,0,rad);g.fill();shine(479,309,135,'#3affda95');star(479,307,9,cold)
   }else{shine(479,309,48,'#ff364e87');star(478,303,s+1,'#fff0bd')}
 }
 if(place==='boss'&&flags.won){shine(479,386,117,'#f8ab2777');gem(480,386+7*Math.cos(T*3),32,gold)}
 renderWater()
}
