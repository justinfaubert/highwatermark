// The bind pose lives in the original Step paintings. Each part has a local
// frame whose origin is a joint, with +x towards the next joint. Near and
// far limbs use the same textile, lit differently. Never sample the moving
// outline of a neighbouring limb. Coordinates are in the master painting.
const costumeCuts={
 celia:{
  front:[793,158,0,0,'M769 124L776 104 783 96 806 98 817 114 813 134 806 155 814 161 767 161 778 145Z','Vault'],
  quarter:[483,160,0,0,'M462 131L467 108 479 91 493 91 508 112 508 135 493 156 473 157Z','Vault'],
  gaze:[795,101,0,0,'M751 70L769 37 813 38 828 86 808 91 794 101 770 90 744 83Z','Vault'],
  glance:[481,96,0,0,'M435 63L457 34 512 42 508 92 488 101 471 89 437 85Z','Vault'],
  rear:[510,148,0,0,'M491 132L489 105 507 93 527 103 541 122 531 136 530 153 492 155Z','Reel'],
  back:[511,104,0,0,'M487 60L506 39 583 45 619 82 609 117 553 121 514 101 498 98Z','Reel'],
  mane:[196,76,0,0,'M58 27L209 27 179 64 169 79 165 93 131 102 110 114 95 133 58 128Z'],
  face:[199,90,0,0,'M149 39L180 25 238 25 240 73 230 97 209 98 198 97 187 89 154 88 133 69Z'],
  body:[493,773,0,0,'M489 726L483 707 495 698 510 703 509 709Q538 727 515 742L510 755 508 776 490 767 487 753Z'],
  belt:[493,774,0,0,'M489 750Q501 751 510 761L511 778 496 771 486 775Z'],
  train:[469,768,0,0,'M350 770Q427 759 465 753L466 782 461 790 468 805 463 814 438 827 426 863 345 867Z'],
  upper:[480,720,477,752,'M468 718C471 701 500 697 494 725L488 735 485 753Q476 758 468 755Z'],
  lower:[477,752,480,798,'M468 753Q478 741 485 750Q491 759 486 779L488 789C505 820 462 820 469 794L472 783Q465 766 468 753Z'],
  thigh:[177,181,233,174,'M162 178Q185 154 222 154C251 154 254 178 233 185L216 178Q179 210 158 194Z'],
  knee:[494,837,0,0,'M479 826Q493 815 508 823Q515 845 499 852L483 849 476 842Z'],
  greave:[492,842,477,901,'M474 847L502 855 501 862 489 892Q490 911 471 910L469 902 471 867Z'],
  shoe:[477,901,0,0,'M470 892L485 894 497 902 519 912 515 930 464 927 463 909Z']
 },
 silvio:{
  front:[785,150,0,0,'M758 100L768 85 788 70 813 88 813 119 805 149 807 156 761 156 762 122Z','Vault'],
  quarter:[491,153,0,0,'M464 99L482 79 509 79 521 115 508 137 500 153 461 143Z','Vault'],
  gaze:[786,90,0,0,'M741 59L764 34 800 30 832 78 802 84 785 91 762 83 742 75Z','Vault'],
  glance:[501,88,0,0,'M445 53L473 27 532 36 538 84 521 90 493 88 469 74Z','Vault'],
  rear:[522,146,0,0,'M495 116L501 89 524 84 543 88 553 116 542 149 501 149Z','Reel'],
  back:[519,97,0,0,'M497 46L515 38 587 39 632 82 618 106 559 106 513 92 501 85Z','Reel'],
  mane:[186,69,0,0,'M28 17L206 17 183 48 179 78 148 81 126 90 65 118 31 115Z'],
  face:[189,82,0,0,'M145 40L187 23 224 24 220 69 215 86 192 88 179 80 143 84 123 66Z'],
  body:[488,770,0,0,'M477 703L491 688 500 694 501 700Q524 716 509 739L504 769 475 766 472 751 480 732Z'],
  belt:[488,771,0,0,'M474 755L503 759 501 770 494 772 483 794 477 787 487 768 475 768Z'],
  train:[451,772,0,0,'M348 773L425 769 446 761 448 775 455 790Q415 811 429 849L412 843 406 871 340 873Z'],
  upper:[466,718,459,757,'M445 728C443 692 484 688 484 726L476 743 470 762Q455 777 447 758Z'],
  lower:[459,756,469,804,'M451 750Q459 744 470 753L475 794Q488 824 465 826L454 818 459 797Z'],
  thigh:[182,180,231,176,'M174 177Q186 147 228 157C251 159 252 188 229 191L208 188Q177 205 164 191Z'],
  knee:[506,1148,0,0,'M491 1134L515 1130Q528 1155 514 1167L492 1166 489 1150Z'],
  greave:[487,846,478,901,'M474 862L499 862 490 901Q486 915 467 908L469 897 469 870Z'],
  shoe:[478,901,0,0,'M468 891L487 894 501 904 517 909 521 925 462 925 463 902Z']
 }
};
const costumeCache=new Map();
// The painted lower arm ends in a fist. For unarmed travel keep the cuff
// and draw a relaxed palm with the index finger extended, tapering down to
// the fingertips. Bake it at the same resolution as the rest of the suit.
function freeGauntlet(c,sil){
 c.save();c.translate(15,6);
 const palette=sil?['#3a1121','#924024','#ca723d','#f5ab69','#ffe3b5']:
   ['#3b1621','#8f3a08','#d07411','#ffbd32','#fff8b5'];
 const patch=(id,d)=>{c.fillStyle=palette[id];c.fill(new Path2D(d))};
 patch(0,'M-8 -3L7 -3Q9 1 13 9Q14 13 11 12L9 11 10 21Q10 26 6 23Q4 27 1 24Q-2 25 -4 21Q-7 21 -8 17L-9 8Z');
 patch(1,'M-7 -2L6 -2 11 9 11 10 7 7 8 21 6 20 4 23 -4 20 -7 16 -8 7Z');
 patch(2,'M-7 0L6 0 10 9 6 7 7 18 5 16 3 11 -2 13 -5 10Z');
 patch(3,'M-2 0L5 0 8 8 6 7 6 12 3 9 0 10Z');
 patch(4,'M1 0L4 0 5 5 2 6Z');
 patch(3,'M5 11L7 11 8 21 6 20ZM0 12L2 12 4 22 2 22ZM-4 12L-2 12 0 20 -2 19Z');
 patch(0,'M-9 -5L9 -5 9 -1 -9 1Z');
 patch(3,'M-8 -4L8 -4 8 -2 -8 0Z');
 c.restore()
}
function tailor(who){
 const suite=costumeCache.get(who)||{};
 const needBack=!peaceful()||mode==='wardrobe';
 if(suite.mane&&(suite.back||!needBack))return suite;
 if(!art[who+'Step']?.width)return;
 for(const [name,[x,y,u,v,outline,source='Step']] of Object.entries(costumeCuts[who])){
   if(source==='Reel'&&!needBack)continue;
   const img=art[who+source];
   if(suite[name]||!img?.width)continue;
   // Only build each painted part once. Leave a round overlap below the
   // trim at the joints to keep elbows and knees closed under flexion.
   const length=u?Math.hypot(u-x,v-y):0,angle=u?Math.atan2(v-y,u-x):0;
   const path=new Path2D(outline);
   const bounds=outline.match(/[\d.]+/g).map(Number);
   const xs=bounds.filter((_,i)=>!(i%2)),ys=bounds.filter((_,i)=>i%2);
   const l=Math.min(...xs)-1,t=Math.min(...ys)-1;
   const s=document.createElement('canvas');
   s.width=Math.max(...xs)-l+1;s.height=Math.max(...ys)-t+1;
   const h=s.getContext('2d');
   h.translate(-l,-t);h.clip(path);h.drawImage(img,0,0);
   function layer(sprite){
     const far=document.createElement('canvas');far.width=s.width;far.height=s.height;
     const f=far.getContext('2d');f.drawImage(sprite,0,0);
     f.globalCompositeOperation='source-atop';f.fillStyle='#180d3860';f.fillRect(0,0,sprite.width,sprite.height);
     return {s:sprite,far,x:l-x,y:t-y,angle,length}
   }
   suite[name]=layer(s);
   if(name==='lower'){
     const open=document.createElement('canvas');open.width=s.width;open.height=s.height;
     const ctx=open.getContext('2d');ctx.drawImage(s,0,0);
     ctx.clearRect(0,(who==='silvio'?792:790)-t,s.width,s.height);
     suite.loose=layer(open);
     const glove=document.createElement('canvas');glove.width=30;glove.height=34;
     freeGauntlet(glove.getContext('2d'),who==='silvio');
     suite.palm={...layer(glove),x:-15,y:-6}
   }
 }
 costumeCache.set(who,suite);return suite
}
function pinPart(part,x,y,angle=0,w=1,h=1,far=false){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h);
 g.drawImage(far?part.far:part.s,part.x,part.y);g.restore()
}
function bonePart(part,x,y,u,v,width,far){
 const a=Math.atan2(v-y,u-x);
 g.save();g.translate(x,y);g.rotate(a);
 g.scale(Math.hypot(u-x,v-y)/part.length,width);g.rotate(-part.angle);
 g.drawImage(far?part.far:part.s,part.x,part.y);g.restore()
}
function rivet(x,y,r,col){
 g.beginPath();g.arc(x,y,r,0,rad);g.fillStyle=col;g.fill()
}
// Two rigid bones solve for a fixed wrist or ankle. The elbow bends
// opposite the knee. Only a nearly straight leg can stretch slightly.
function hinge(x,y,u,v,a,b,sign){
 const dx=u-x,dy=v-y,len=Math.max(.1,Math.hypot(dx,dy));
 // Ease into the reach limit. A hard clamp makes the last few degrees
 // of extension snap to zero, especially on a long stride towards camera.
 const excess=len-a-b;
 if(excess>-5){
   const extension=excess<5?(excess+5)**2/20:excess;
   const scale=1+extension/(a+b);
   a*=scale;b*=scale
 }
 const along=clamp((a*a-b*b+len*len)/(2*len),0,a);
 const across=sign*Math.sqrt(Math.max(0,a*a-along*along));
 return [x+(along*dx+across*dy)/len,y+(along*dy-across*dx)/len]
}
function paintLeg(s,leg,far,sil){
 let [x,y,kx,ky,u,v,angle,,profile=1]=leg;
 // Reflect the painted greave and toe together about the hip. Keep the
 // ankle registered and shorten the projected toe in a head-on view.
 if(profile<0){
   g.save();g.translate(2*x,0);g.scale(-1,1);
   kx=2*x-kx;u=2*x-u
 }
 const col=sil?(far?'#191735':'#292349'):(far?'#402043':'#643159');
 const width=sil?.857:.825;
 rivet(x,y,17*width,col);
 // Continue the fabric right inside the turned-down boot. In a deep
 // crouch the cuff can swing back a right angle relative to the thigh.
 const seamX=lerp(kx,u,.35),seamY=lerp(ky,v,.35);
 g.save();g.lineCap='round';
 line(kx,ky,seamX,seamY,far?'#180d24':'#291833',29*width);
 line(kx,ky,seamX,seamY,col,26*width);g.restore();
 rivet(kx,ky,15*width,col);
 bonePart(s.thigh,x,y,kx,ky,width,far);
 const bend=Math.atan2(ky-y,kx-x)-Math.PI*.5;
 pinPart(s.knee,kx,ky,bend,width,width,far);
 bonePart(s.greave,kx,ky,u,v,width,far);
 rivet(u,v,9*width,sil?'#aa8384':'#bb6411');
 const widthAtToe=.58+.38*abs(profile);
 pinPart(s.shoe,u,v,angle,widthAtToe,1,far);
 if(!far&&worn('cork')){
   g.save();g.translate(u,v);g.rotate(angle);g.scale(widthAtToe/.96,1);g.fillStyle='#124f50';g.fillRect(-7,17,42,4);
   g.fillStyle='#8bfcd6';g.fillRect(-7,17,41,1.6);g.restore()
 }
 if(profile<0)g.restore()
}
function paintArm(s,arm,far,sil,loose){
 const [x,y,kx,ky,u,v]=arm;
 const width=sil?.81:.776;
 rivet(kx,ky,9*width,sil?'#ae5640':'#aa6724');
 bonePart(s.upper,x,y,kx,ky,width,far);
 bonePart(loose?s.loose:s.lower,kx,ky,u,v,width,far);
 if(loose){
   // When the arm sweeps forwards, the palm trails the bracer. Rest it
   // closer to the thigh on the return. Only the cuff covers that joint.
   const dx=u-kx,dy=v-ky;
   const a=Math.atan2(-dx,dy),bend=.38*Math.sin(-a);
   const t=sil?.73:.812;
   pinPart(s.palm,kx+t*dx,ky+t*dy,a+bend,width*1.12,sil?.98:.91,far)
 }
}

// Narrow occluded areas of the tunic are visible when the near arm rises.
// Continue the bodice and the cloth around the pivot, underneath the trim.
function wrapTorso(m,sil){
 g.save();g.translate(m.hx,m.hy-4);g.rotate(m.pitch);g.scale(sil?.89:.765,1);
 const coat=g.createLinearGradient(-23,0,9,0);
 const colours=sil?['#14142b','#34314c','#272246','#343054']:['#552640','#ab6d38','#f7cc7a','#bb7344'];
 for(let i=0;i<4;i++)coat.addColorStop(i/3,colours[i]);
 g.beginPath();g.moveTo(-20,6);g.quadraticCurveTo(-15,-27,-25,-51);
 g.bezierCurveTo(-28,-75,-5,-75,7,-77);
 g.lineTo(12,1);g.closePath();g.strokeStyle='#241127';g.lineWidth=2.5;g.stroke();
 g.fillStyle=coat;g.fill();
 for(const i of [-15,-9]){
   const thread=sil?'#8a6765':'#784322';
   line(i,-8,i-3,-48,thread,1.5);line(i+1,-9,i-1,-44,sil?'#484169':'#ffd973',1.4)
 }
 g.restore()
}
function wrapHip(m,sil){
 g.save();g.translate(m.hx,m.hy-4);g.rotate(.38*m.pitch);g.scale(sil?.91:.81,.86);
 const low=sil?'#0c3248':'#731736',mid=sil?'#07849c':'#c32d43',high=sil?'#3cf6ed':'#ff7856';
 for(const [col,y,w] of [[low,1,18],[mid,0,14],[high,-4,2],[low,2,2],[high,5,1.7]]){
   g.beginPath();g.moveTo(-21,1+y);g.quadraticCurveTo(-13,-8+y,11,1+y);
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 rivet(-21,0,7,low);rivet(-20,-2,5,mid);rivet(-19,-4,2,high);
 g.restore()
}
