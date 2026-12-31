// Cut the guest chair out of the room at its native sampling. Fill only
// its old footprint, using the next piece of wainscoting and skirting.
const guestChair=new Path2D(
 'M626 553Q629 543 638 550L653 597 657 649 658 723 648 770H634L641 714 642 656 638 611Z '+
 'M656 555Q661 543 667 552L676 604 679 659 668 659 665 597Z '+
 'M638 562Q651 550 659 568L662 583 641 581Z M649 602L666 599 667 614 649 615Z M651 627L670 624 670 634 650 635Z '+
 'M651 655Q688 644 733 651L741 659 739 676 652 678Z '+
 'M661 671H673L664 763H655Z M730 664H741L746 761H733Z '+
 'M720 659H731L732 727 738 771H725L720 726Z '+
 'M652 704H727V715H652Z M648 731H725V741H648Z');
function supperJoinery(h){
 const q=h.guest,dx=(1-q.out)*19,load=settle01((h.seat-.73)/.17);
 const dip=load*(1.4+.8*Math.sin(Math.PI*load));
 g.save();g.translate(0,460);g.scale(1280/1672,124/221);g.translate(0,-545);
 for(let i=0;i<4;i++)g.drawImage(art.supper,585,548,32,218,624+i*31,548,31,218);
 g.drawImage(art.supper,587,766,36,8,634,766,35,8);
 g.drawImage(art.supper,587,766,36,8,718,766,32,8);
 g.restore();
 g.save();g.translate(dx,0);
 g.fillStyle='#12082596';g.beginPath();g.ellipse(529,586,44,3,0,0,rad);g.fill();
 g.translate(0,586);g.scale(1280/1672,(126-dip*2)/225);g.translate(0,-770);
 g.clip(guestChair);g.drawImage(art.supper,0,0);g.restore()
}
function enamelCup(x,y,r){
 g.save();g.translate(x,y);g.rotate(r);
 g.strokeStyle='#381939';g.lineWidth=4;g.beginPath();g.ellipse(-7,-1,4,4,0,0,rad);g.stroke();
 g.strokeStyle='#e1cbab';g.lineWidth=1.2;g.stroke();
 poly([[-7,-6],[8,-6],[6,5],[-4,5]],'#130f41');
 poly([[-6,-5],[7,-5],[5,4],[-3,4]],'#3b59b7');
 poly([[-3,-5],[4,-5],[3,3],[-1,3]],'#6fa5ee');
 line(-6,-1,6,-1,'#fffcb4',1.6);line(-7,-5,7,-5,'#ffebce',1.5);
 line(-4,-4,4,-4,'#702426',1);line(-3,-3,-3,1,'#c4ffff',1);
 line(-3,4,4,4,'#ddbd62',1);
 g.restore()
}
function orangeSkin(x,y,r){
 g.save();g.translate(x,y);g.rotate(r);
 poly([[-5,-4],[5,-3],[3,4],[-4,3]],'#852514');
 poly([[-4,-3],[4,-2],[3,3],[-3,2]],'#ff9917');
 line(-3,-2,2,-2,'#ffec94',1.4);line(-2,1,-1,1,'#ff6410',1);
 g.restore()
}
function guestFire(q){
 const t=45-q.heat;
 if(t<.32){
   return
 }
 const a=settle01((t-.32)/.13)*Math.exp(-.56*(t-.32));
 if(q.heat>0){
   g.save();
   g.globalAlpha=.16*settle01(q.heat/9)+.45*a;
   shine(1006,535,194+Math.sin(T*17)*4,'#ff792b9c');
   shine(1006,535,73,'#ffde6484');
   for(let i=0;i<10;i++){
     const k=Math.sin(T*15+i*2),x=978+i*6;
     const y=532-(14+13*k)*a-4*Math.sin(T*23+i);
     poly([[x-5,551],[x-2,530],[x+4*k,y],[x+5,541],[x+3,551]],'#ffb127c0');
     poly([[x-3,551],[x+3*k,y+8],[x+4,551]],'#fff8adc7')
   }
   g.restore()
 }
 if(t<2)for(let i=0;i<39;i++){
   const k=(t-.32-(i%5)*.04)/(1.1+.31*Math.sin(i));
   if(k<0||k>1)continue;
   const x=1006+Math.sin(i*2.3)*k*79,y=548-(51+i*17%59)*k*(2.4-k*1.5);
   line(x,y,x+1,y+4*(1-k),i%3?'#ffca39':'#fffcdc',2*(1-k)+.4)
 }
}
function supperFront(h){
 const q=h.guest,w=q.work;
 if(!w&&!h.seat&&!h.seated)return;
 const s=houseFigure.figure(h);
 if(!s)return;
 if(s.cup){
   supperCloth();
   enamelCup(...s.cup);
   supperSteam(s.cup[0],s.cup[1]-7,16,T);
   return
 }
 const t=w.time,x=hero.x+s.near[4]+8*Math.cos(s.near[6]),y=hero.y+s.near[5]+8*Math.sin(s.near[6]);
 if(w.id==='flower'&&t<.78){
   g.save();g.translate(x,y+16);g.rotate(-.42*(1-settle01(t/.68)));
   g.translate(-1084,-460);supperGlass(true,true);g.restore()
 }
 if(w.id==='peel'&&q.rind&&t<3.1||w.id==='fire'&&q.rind)orangeSkin(x,y,t*1.35);
 if(w.id==='fire'&&!q.rind&&q.heat>44.68){
   const v=(45-q.heat)/.32;
   orangeSkin(1006+4*v,545+9*v-16*Math.sin(Math.PI*v),v*6)
 }
}
function supperDetail(h){
 const q=h.guest;
 supperJoinery(h);
 guestFire(q);
 if(!h.seat&&!h.seated){
   enamelCup(588,475,0);supperSteam(588,468,18,T)
 }
 if(q.rind||q.spiced){
   poly([[1125,433],[1131,431],[1132,437],[1126,438]],'#ebd699');
   line(1126,433,1130,432,'#944f24',1.4)
 }
}
function rindPortrait(h){
 const w=h.guest.work;
 if(w?.id!=='peel'||w.time<.91||!livingCelia()||!art.rind)return;
 const t=w.time,a=settle01((t-.91)/.42)*settle01((2.91-t)/.44);
 if(!a)return;
 g.save();g.globalAlpha=a;
 g.translate(40-12*(1-a),106);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const cut=r=>new Path2D('M12 '+(-r)+'H372L'+(384+r)+' 12V244L372 '+(256+r)+'H12L'+(-r)+' 244V12Z');
 g.fillStyle='#1b091f';g.fill(cut(6));g.fillStyle=ormolu(-4,264);g.fill(cut(4));
 g.fillStyle='#14092a';g.fill(cut(2));g.clip(cut(0));
 const d=settle01((t-.93)/1.97);
 g.drawImage(art.rind,-5-3*d,-3-3*d,394+9*d,263+6*d);
 g.globalAlpha=a*(.82+.15*Math.sin(T*11));shine(65,252,239,'#ff852838');
 for(let i=0;i<8;i++){
   const f=(T*.43+i/8)%1;
   g.fillStyle='#fff7bb';g.globalAlpha=a*.53*Math.sin(Math.PI*f);
   g.fillRect(13+i*37%74+4*Math.sin(T+i),252-f*197,1,2)
 }
 g.restore()
}
