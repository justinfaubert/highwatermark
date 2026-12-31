// The Outer Sea. The pier is a place to jump off. Below the deck there is
// real water, eight metres of it, down to the bed the old pier stood on.
// The painting above stays exactly as it was: the camera only leaves it when
// a swimmer goes down. The deep half is drawn here until a painting of it
// exists (shoreDeep below is the one function to replace).
const shoreBed=1392,shoreLine=652,shoreLip=104;
Object.assign(rooms.shore,{s:shoreLine,height:1440,west:null});
rooms.shore.platforms=[[shoreLip,960,584]];
function shoreCamera(dt){
 // On the deck and at the surface the view is the painting. It follows a
 // diver down once the feet are well under.
 const want=hero.wet?clamp((hero.y-700)*1.35,0,rooms.shore.height-H):0;
 trackY=clamp(dt?lerp(trackY,want,1-Math.exp(-dt*4.2)):want,0,rooms.shore.height-H);
 scrollYpx=snap(trackY)
}
// The planks are solid from below. A swimmer comes up beside the pier and the
// hands take the edge of the deck by themselves.
function shoreStep(p){
 if(place!=='shore')return;
 if(p.wet&&p.x>shoreLip-22&&p.y<706){p.y=706;if(p.vy<0)p.vy=0}
 if(!p.wet||p.grip||p.hurt||p.dash||p.x>shoreLip-20||p.x<shoreLip-78||p.y>764)return;
 const hor=Number(held('right'))-Number(held('left')),ver=Number(held('down'))-Number(held('up'));
 if(hor<=0&&ver>=0&&p.vy>-420)return;
 const lip=banks('shore').find(([,,f])=>f===1);
 if(!lip)return;
 p.wet=false;SFX.wet?.(false);splash(p.x,-300);catchBank(p,lip)
}
const shoreKelp=Array.from({length:26},(_,i)=>({x:(i*173+37)%960,h:120+(i*97)%210,w:5+i%4,p:i*1.31}));
function shoreDeep(){
 const t=arc.liria;
 g.save();g.imageSmoothingEnabled=false;
 // The painting's water thickens into the deep, with no line between them.
 const veil=g.createLinearGradient(0,shoreLine+4,0,H);
 veil.addColorStop(0,'rgba(9,14,42,0)');veil.addColorStop(1,'#090e2a');
 g.fillStyle=veil;g.fillRect(0,shoreLine+4,W,H-shoreLine-4);
 shorePiles(shoreLine+4);
 if(scrollYpx<=0){g.restore();return}
 const sea=g.createLinearGradient(0,H,0,rooms.shore.height);
 sea.addColorStop(0,'#090e2a');sea.addColorStop(.35,'#081433');sea.addColorStop(1,'#030718');
 g.fillStyle=sea;g.fillRect(0,H-1,W,rooms.shore.height-H+3);
 // Lamplight from the deck comes down between the planks.
 g.globalCompositeOperation='screen';
 for(let i=0;i<9;i++){
   const x=150+i*91,sway=Math.sin(T*.31+i)*22,a=.055+.03*Math.sin(T*.7+i*1.9);
   const ray=g.createLinearGradient(0,shoreLine,0,H+470);
   ray.addColorStop(0,'rgba(255,196,128,0)');ray.addColorStop(.22,`rgba(255,196,128,${a})`);ray.addColorStop(1,'rgba(60,110,170,0)');
   g.fillStyle=ray;g.beginPath();g.moveTo(x,shoreLine);g.lineTo(x+16,shoreLine);g.lineTo(x+70+sway,H+470);g.lineTo(x-24+sway,H+470);g.fill()
 }
 g.globalCompositeOperation='source-over';
 // Far down, once the cup has been filled, the lights of the other town.
 if(t?.cup>=2)for(let i=0;i<64;i++){
   const row=i%6,x=(i*61+row*23)%930+12,y=1196+row*17+(i*7)%9,k=Math.sin(T*.9+i*2.3);
   g.globalAlpha=.16+.16*Math.max(0,k);g.fillStyle=i%5?'#ffb765':'#ffe9ad';g.fillRect(x,y,2,3)
 }
 g.globalAlpha=1;
 // Two shoals turn together against the dark.
 for(let s=0;s<2;s++)for(let i=0;i<17;i++){
   const d=s?-1:1,u=((T*(17+s*7)*d+i*13+s*420)%1180+1180)%1180-110,v=(s?1010:842)+Math.sin(i*2.1+T*.8)*24+Math.cos(i*.7+T*.5)*13;
   g.fillStyle=i%4?'#31507b':'#7fb3cf';g.fillRect(Math.round(u),Math.round(v),7,2);g.fillRect(Math.round(u)-d*2,Math.round(v)-1,2,4)
 }
 // The piles go down into weed and shell. The bed is stone and old rope.
 shorePiles(H-1);
 g.fillStyle='#050817';g.fillRect(0,shoreBed-4,W,rooms.shore.height-shoreBed+8);
 for(let x=0;x<W;x+=6){const h=6+Math.round(5*Math.sin(x*.021)+4*Math.sin(x*.063+1));g.fillStyle='#0d1530';g.fillRect(x,shoreBed-h,6,h+4);g.fillStyle='#22355a';g.fillRect(x,shoreBed-h,6,1)}
 for(const k of shoreKelp){
   const n=Math.round(k.h/9);
   for(let j=0;j<n;j++){
     const q=j/n,x=k.x+Math.sin(T*.8+k.p+q*2.6)*(4+22*q*q);
     g.fillStyle=j%3?'#123a3d':'#1d5a52';g.fillRect(Math.round(x),shoreBed-j*9-9,Math.max(2,Math.round(k.w*(1-q*.6))),10);
     if(j%4===2){g.fillStyle='#2b7560';g.fillRect(Math.round(x)+(j%8===2?k.w:-7),shoreBed-j*9-6,7,3)}
   }
 }
 g.restore()
}
function shorePiles(from){
 for(const x of [123,349,575,801]){
   g.fillStyle='#07091c';g.fillRect(x,from,29,shoreBed-from+4);
   g.fillStyle='#39335a';g.fillRect(x,from,4,shoreBed-from-16);
   g.fillStyle='#1c2144';g.fillRect(x+18,from,2,shoreBed-from-30);
   for(let y=684;y<shoreBed-10;y+=17)if(y>from){g.fillStyle=(y*7+x)%3?'#33415a':'#66787f';g.fillRect(x+3+(y*13+x)%19,y,3+(y%3),2)}
 }
}
// The sea in front of whoever is in it, in the night's own colours.
const shoreWater={water:{top:'rgba(24,24,66,.26)',deep:'rgba(6,9,36,.62)',hi:'#ffc995c0',lo:'#7a5aa680',edge:'rgba(5,5,20,.55)',depth:420},k:1};
function shoreFront(){
 if(scrollYpx<surface+110)paintedWater(shoreWater);
 else{g.fillStyle='rgba(6,9,36,.5)';g.fillRect(leftEdge(),scrollYpx,frameWidth(),H)}
}
