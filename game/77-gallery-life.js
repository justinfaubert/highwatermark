// Motion in the older paintings. Work on their own parallax plane, before
// dressing the foreground, and take all phase from the world clock.
function waterMirror(pic,w,x,y,span,h){
 const k=pic.height/H;
 // A few irregular bands catch and carry the existing reflections.
 g.save();g.globalAlpha=.82;
 for(let row=0;row<h;row+=3){
   const v=Math.min(h-row,1+row%5*.28);
   const drift=Math.round((Math.sin(T*2.25+row*.39)+Math.sin(T*3.2+row*.77))*(1.3+2.8*row/h));
   g.drawImage(pic,(x-drift)*pic.width/w,(y+row)*k,span*pic.width/w,v*k,x,y+row,span,v)
 }
 g.restore()
}
function glassShoal(x,y,w,h,dir,seed){
 // Individual beats travel down the line. The shoal opens around a swimmer.
 const flow=(T*.048+seed)%1;
 const anchor=x-81+flow*(w+162);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 for(let i=0;i<17;i++){
   const t=T-i*.072,a=dir>0?anchor:x*2+w-anchor;
   let u=a-dir*(i*43%149),v=y+h*(.48+.16*Math.sin(t*.95+seed*13))+(i*53%73-35)*Math.sin(i*4.8+1.1);
   if(hero.wet){
     const d=v-hero.y+72,r=Math.hypot(u+leftEdge()-hero.x,d);
     v+=Math.sign(d)*46*clamp(1-r/152,0,1)**2
   }
   const end=Math.min(u-x,x+w-u);
   if(end<1)continue;
   const beat=Math.cos(t*11+i),k=1+i%3,tail=Math.round(k*beat);
   g.globalAlpha=clamp(end/66,0,1)*(.38+.29*Math.sin(i*14+t*1.2)**2);
   g.save();g.translate(Math.round(u),Math.round(v));g.scale(dir,1);
   g.fillStyle='#102955';g.fillRect(-k*2,-k+1,k*4,k*2);
   g.fillStyle='#5ac6d9';g.fillRect(-k*3,-k*.5,k*5,k);
   g.fillRect(-k*4,-k+tail,k,2*k);
   g.fillStyle='#cdf6f5';g.fillRect(-k,-k,3*k,1);g.fillRect(k,0,1,1);
   g.restore()
 }
 g.restore()
}
function cinder(x,y,k,hue){
 const phase=T*9+x+2*y;
 const f=1+.09*Math.sin(phase)+.05*Math.sin(phase*2.7);
 shine(x,y,k*f,hue);
 for(let i=0;i<6;i++){
   const t=(T*.51+.17*i+x*.061)%1;
   const u=x+k*.12*Math.sin(i+T*2+3*t)*t;
   g.globalAlpha=.84*(1-t);
   g.fillStyle=i%2?'#ffc05a':'#fff4c1';g.fillRect(Math.round(u),Math.round(y-k*t*.66),2,2+t*3)
 }
 g.globalAlpha=1
}
function petals(x,y,fall,seed,shade){
 for(let i=0;i<13;i++){
   const t=(T*(.12+i%4*.018)+i*.42+seed)%1;
   const u=x+Math.sin(i*16)*53+39*(Math.cos(t*6+i)-1),v=y+t*fall;
   g.globalAlpha=.82*Math.sin(t*Math.PI);
   g.fillStyle=shade;g.fillRect(Math.round(u),Math.round(v),2+3*abs(Math.cos(i+T*3)),3);
   g.fillStyle='#ffdeee';g.fillRect(Math.round(u)+1,Math.round(v),2,1)
 }
 g.globalAlpha=1
}
function choirLight(){
 // Last footfall or saber stroke ripples out along the pipes. No audio or
 // damage event here. The same impulse can be read across three screens.
 const age=Math.min(T-(hero.treadAt??-4),T-(hero.last??-4));
 for(let i=-8;i<=8;i++){
   const x=961+Math.sign(i)*[0,35,68,95,118,140,162,182,201][abs(i)];
   const high=[134,181,221,257,283,259,230,281,314][abs(i)];
   const t=age-abs(i)*.042;
   const a=t>=0&&t<.92?Math.exp(-t*4.2):0;
   const strength=.18+.19*(1+Math.cos(2.4*T+i*.51))+a*.6;
   g.globalAlpha=Math.min(1,strength);
   const y=high*.5+165;
   shine(x,y,54,'#ff962b80');line(x,high,x,334,'#ffd35366',3);
   if(a>.12)star(x,lerp(high,334,a),6*a,cream)
 }
 g.globalAlpha=1
}
function springFall(){
 for(const [x,y,base] of [[217,214,501],[718,312,504],[619,194,413]]){
  for(let i=0;i<26;i++){
   const v=(T*(.92+i%7*.058)+.375*i)%1;
   const u=x+(i*7%19)-9;
   if(x===619&&i>7)continue;
   g.fillStyle=i%3?'#85fdff69':'#e9ffff85';
   g.fillRect(u,y+(base-y-17)*v,i%3+1,5+11*v);
   g.fillStyle='#96faff99';
   g.fillRect(x+Math.sin(i)*v*27,base-26*v*(1-v),2,2)
  }
  shine(x,base,47+9*Math.sin(T*4+x),'#2cecff91')
 }
}
function galleryLife(pic,w,shift=0){
 const view=-shift;
 g.save();g.translate(shift,0);
 switch(place){
 case 'hotel':
   waterMirror(pic,w,267,376,685,81);cinder(268,265,45,'#ffc75585');break;
 case 'deep':case 'boss':
   glassShoal(230,111,670,320,-1,.24);break;
 case 'room':case 'vault':
   glassShoal(217,161,511,135,1,.31);break;
 case 'sluice':
   for(let i=0;i<5;i++){
     const t=i*rad/5+T*(flags.gate?.36:-.11);
     const x=480+Math.cos(t)*186,y=299+Math.sin(t)*184;
     shine(x,y,23,flags.gate?'#77fff589':'#ffa83782')
   }break;
 case 'well':
   petals(184,121,393,.37,'#d090ff');petals(851,88,476,.25,'#c07bea');break;
 case 'roof':
   waterMirror(pic,w,310,279,298,91);waterMirror(pic,w,105,645,603,66);break;
 case 'emporium':
   cinder(672,367,80,'#ff6f0079');waterMirror(pic,w,317,328,171,46);break;
 case 'viaduct':
   waterMirror(pic,w,12,485,w-24,84);break;
 case 'organ':
   choirLight();break;
 case 'atrium':
   for(const x of [309,964,1609])cinder(x,241,71,'#ffc2416a');break;
 case 'watch':case 'belfry':
   petals(130,83,478,.28,'#ad83ee');petals(1803,104,426,.8,'#eb9aff');break;
 case 'aviary':
   waterMirror(pic,w,526,485,905,79);petals(392,81,416,.6,'#ef8fea');petals(1557,74,481,.3,'#c691ff');break;
 case 'undertow':case 'ossuary':
   glassShoal(view-6,70,frameWidth()+12,315,place==='ossuary'?-1:1,.55);
   if(place==='ossuary')for(const x of [99,w-99])cinder(x,453,79,'#ff96354d');break;
 case 'crown':{
   // Forks high in the cloud layer. Keep this local even at the crest.
   for(const [x,t] of [[346,.34],[1538,.93],[1677,.98]]){
     const a=(T*.109+t)%1;
     if(a<.048)shine(x,207,173+64*Math.sin(a*165),'#91dcff38')
   }break
 }
 case 'court':case 'throne':{
   const x=w*.5,y=place==='court'?181:250;
   const radius=place==='court'?47:91;
   const t=T*.25;
   shine(x+radius*Math.sin(t),y+radius*Math.cos(t),100,'#ff8f373c');
   for(let i=0;i<22;i++){
     const angle=t+i*2.4;
     const r=radius+8*Math.cos(T*.93+i*.76);
     const a=clamp(Math.sin(i*7-T*.9),0,1);
     if(a>.45)star(x+Math.cos(angle)*r,y+Math.sin(angle)*r,a*3,'#ffebacaa')
   }break
 }
 case 'fontaine':
   springFall();waterMirror(pic,w,176,510,614,42);break
 }
 g.restore()
}
