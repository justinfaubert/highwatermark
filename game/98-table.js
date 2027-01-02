// The floor stays at 584. Adult chair seats are 45 px off the tile and the
// table is another 31 px above them. The artist's plate includes both chairs,
// so restore the neighbouring timber and painted frieze behind their feet.
const kitchenSet={top:508,cupX:599,slide:19};
const tableCloth=new Path2D(
 'M755 582Q759 577 780 579H957Q973 578 976 584L997 642 983 655 977 653 '+
 '968 686 951 662 942 657 933 664 913 669 887 675 862 679 823 674 788 663 '+
 '781 662 766 686 755 667 754 653 748 653 738 642Z');
const tableWare=new Path2D(
 'M845 523H883L882 530Q900 522 889 546L885 552Q890 561 880 575L877 584H851L848 575Q838 555 848 546L853 540 851 529Z');
const tableBowls=new Path2D(
 'M785 565H827L820 580 813 584H796Z M906 565H948L940 581 936 584H917Z');
const tableFeet=new Path2D(
 'M783 656H803V688L798 731 802 739 799 748 801 755 797 770H784L785 752 783 745 787 731Z '+
 'M934 656H954L948 732 952 738 949 749 952 754 949 770H937L935 750 933 742 939 730Z');
const guestChair=new Path2D(
 'M626 553Q629 543 638 550L653 597 657 649 658 723 648 770H634L641 714 642 656 638 611Z '+
 'M656 555Q661 543 667 552L676 604 679 659 668 659 665 597Z '+
 'M638 562Q651 550 659 568L662 583 641 581Z M649 602L666 599 667 614 649 615Z M651 627L670 624 670 634 650 635Z '+
 'M651 655Q688 644 733 651L741 659 739 676 652 678Z '+
 'M661 671H673L664 763H655Z M730 664H741L746 761H733Z '+
 'M720 659H731L732 727 738 771H725L720 726Z '+
 'M652 704H727V715H652Z M648 731H725V741H648Z');

function tableLayer(path){
 g.save();g.translate(660,kitchenSet.top);
 if(path===tableWare)g.scale(.57,.59);
 else g.scale(.684,path===tableBowls?.59:78/185);
 g.translate(-866,-582);g.clip(path);
 g.imageSmoothingEnabled=true;
 g.drawImage(art.supper,734,519,264,253,734,519,264,253);g.restore()
}
function supperCloth(){tableLayer(tableCloth)}
function supperJoinery(h){
 const q=h.guest;
 const img=art.supper;
 // The jug's neck crosses the tile band. Sample the next complete tile in
 // the same row, keeping its painted borders and the room's three depths.
 g.save();g.scale(1280/1672,460/545);
 g.drawImage(img,690,496,83,49,825,496,85,49);
 g.restore();
 g.save();g.translate(0,460);g.scale(1280/1672,124/221);g.translate(0,-545);
 const boards=[[585,39],[1120,49],[590,32],[1124,35]];
 for(let i=0,x=620;x<1118;i++){
   const [src,w]=boards[i%boards.length],width=Math.min(w,1118-x);
   g.drawImage(img,src,545,width,221,x,545,width+1,221);
   x+=width
 }
 g.restore();
 for(const x of [633,719,779,926,994,1064])
   g.drawImage(img,587,766,42,7,x*1280/1672,584,42*1280/1672,5);
 const halo=g.createRadialGradient(663,466,0,663,452,160);
 halo.addColorStop(0,'#ff973b73');halo.addColorStop(1,'#ea630000');
 g.fillStyle=halo;g.fillRect(489,301,347,282);
 const load=settle01((h.seat-.73)/.17),paz=h.at==='supper'?settle01(Math.min(h.t-102,142-h.t)/.56):0;
 function chair(x,dir,weight){
   const dip=weight*(1.2+.7*Math.sin(Math.PI*weight));
   g.save();g.translate(x,586);g.scale(dir,1);
   g.fillStyle='#12082596';g.beginPath();g.ellipse(0,0,34,3,0,0,rad);g.fill();
   // As the chair comes away from the table its back intercepts the lamp.
   // Project that shadow onto the boards, keeping the feet on the tile.
   const throwX=(660-x)*dir*.075;
   g.save();g.transform(.48,0,throwX/223,(85-1.9*dip)/223,0,0);g.translate(-692,-770);
   g.fillStyle='#170f2c54';g.fill(guestChair);g.restore();
   g.scale(.48,(89-1.9*dip)/223);g.translate(-692,-770);
   g.clip(guestChair);g.drawImage(img,623,543,126,231,623,543,126,231);g.restore()
 }
 chair(530+(1-q.out)*kitchenSet.slide,1,load);chair(792,-1,paz);
 const dark=g.createLinearGradient(0,510,0,584);
 dark.addColorStop(0,'#0f081fe0');dark.addColorStop(1,'#12062409');
 poly([[585,515],[735,515],[749,584],[571,584]],dark);
 g.fillStyle='#130e2875';g.beginPath();g.ellipse(662,586,66,3,0,0,rad);g.fill();
 tableLayer(tableFeet);supperCloth();tableLayer(tableWare);tableLayer(tableBowls)
}
function enamelCup(x,y,r,turn=0){
 g.save();g.translate(x,y);g.rotate(r);g.scale(.88,.88);
 g.strokeStyle='#381939';g.lineWidth=4;g.beginPath();g.ellipse(-7+4*turn,-1+3*turn,4-turn,4,0,0,rad);g.stroke();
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
   supperCloth();jugLight(h);
   if(s.glass){
     const [x,y,angle,t]=s.glass;
     g.save();g.imageSmoothingEnabled=true;
     if(t>.85){
       g.globalAlpha=settle01((t-.85)/.15);line(hero.x+x,hero.y+y,602,503,'#5b1d29',1.7);line(hero.x+x,hero.y+y-1,602,502,'#ffbe65',.8);g.globalAlpha=1
     }
     proofShell(hero.x+x,hero.y+y,12,angle);
     g.restore()
   }
   const cup=quayWear.enabled()&&w?.id==='tea'?quayWear.tea(w.time).cup:s.cup;
   enamelCup(...cup);
   supperSteam(cup[0],cup[1]-7,16,T);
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
   enamelCup(kitchenSet.cupX,kitchenSet.top-5,0);supperSteam(kitchenSet.cupX,kitchenSet.top-12,18,T)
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
