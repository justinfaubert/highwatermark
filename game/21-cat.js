// One crossing lasts eight seconds, including a stop to investigate the paving.
function liriaCatX(){
 const t=T%8;
 const d=t<.5?t*t:t<5?t-.25:t<5.5?5-(5.5-t)**2:5;
 return T%16<8?290+40*d:490-40*d
}

// One source pixel per game pixel. Cache the fur, bib, eyes and porcelain separately
// so the paws, tail, head and expression can move at their own rates.
const liriaCatArt=(()=>{
 const colors={k:'#0b0618',b:'#171123',s:'#28213f',v:'#453b63',l:'#75638c',
  i:'#a9a3c1',w:'#e7ded8',f:'#fff9df',a:'#852341',r:'#eb4146',p:'#fd8f85',
  y:'#ffcb4e',u:'#374fbb',t:'#56daca'};
 function tile(rows){
  const c=document.createElement('canvas');
  c.width=Math.max(...rows.map(r=>r.length));c.height=rows.length;
  const d=c.getContext('2d');
  rows.forEach((row,y)=>{
   for(let x=0;x<row.length;x++){
    const ink=colors[row[x]];
    if(ink){d.fillStyle=ink;d.fillRect(x,y,1,1)}
   }
  });
  return c
 }
 const head=tile([
  '..kk..............k',
  '..kvkk...........kk',
  '..ksrskk.......kkpk',
  '..kspaaskkkkkkkbaak',
  '..ksappsbvllvvsbpbk',
  '..kbbaasvvvvvssbbbk',
  '...ksbbvsssbsbbbbbk',
  '...kbssvssbbbbbbbbbk',
  '..kkbssbbbbbbbwbbbbk',
  '.kbsbsbbbbbbbwfwbbbk',
  '..kbsbbbbbbbiwffwbbk',
  '..kbbbbiwbbwwffwwbbk',
  '.kbbbwiiiwwfffaffwwk',
  '..kbbwiwwfffappakfffk',
  '...kbbiwwffffakffffk',
  '....kbiwwffkkwkkffk',
  '.....kiwwwwwffffwk',
  '......kkiwwwwwwik',
  '........kkkiiikk'
 ]);
 const eyes=tile(['.kkkk....kkk','kyfytk..kyfy','ktyktk..ktyk','.kktk....ktt']);
 const shut=tile(['k...k...k..k','.kkk.....kk']);
 const flank=tile([
  '......kkkkkkkkk............kkkkkkkkkk',
  '....kkvllllvvvskkkkkkkkkkkkvvsbbbbbsbk',
  '...kvvvvsssssbbsvvlllllllvssbbbbbbbiik',
  '..kvvssbbbbbbbbssvvvvvvvssbbbbbbbiwwfk',
  '.kvssbbbbbbbbbbbbssssssbbbbbbbbbiwwffk',
  '.ksvsssbbbbbbbbbbbbbbbbbbbbbbbbiwwfffk',
  'kvssssssbbbbbbbbbbbbbbbbbbbsbbiwwwffwk',
  'kvssbbbbbbbbbbbbbbbbbbbbbbsssbiwwwffk',
  'kssbbbbbbbbbbbbbbbbbbbbbbbssbiwwfffwk',
  'ksbbbbbbbbbbbbbbbbbbbbbbbsbbbiwwffwk',
  'kbbbbbbbbbbbbbbbbbbbbbbbbbbbiwwffwwk',
  'kbbbbbbbbbbbbbbbbbbbbbbbbbbbiwfffwk',
  'kbbbbbbbbbbbbbbbbbbbbbbbbbiwwfffwk',
  '.kbbbbbbbbbbbbbbbbbbbbbbiiwwfffwk',
  '.kbbbbbbbbbbbbbbbbiwiiiwwwwwwwik',
  '..kbbbbbbbbkkkiiiwwwwwwwwwwiikk',
  '...kkbbbbkk...kkkkkkiiiiiikk',
  '.....kkkk...........kkkkkk'
 ]);
 const bib=tile([
  '.....kkkkkkkkkkk',
  '...kksbiwwwwwibskk',
  '..kvbbiwwffffwibbvk',
  '..ksbbiwffffffwibsk',
  '.kvsbiwwffffffwibsvk',
  '.ksbbiwwfffffwwibbsk',
  '.ksbbiwwffffwwiibbsk',
  '.kbbbiiwwwwwwiibbbbk',
  '.kbbbbiwwffwwibbbbbk',
  '..kbbbiwwwwiibbbbbk',
  '..kbbbbiiwiibbbbbbk',
  '...kbbbbiwibbbbbbk',
  '...kbbbbbibbbbbbbk',
  '...kbbbbbbbbbbbbbk',
  '....kbbbbbbbbbbbk',
  '......kkkkkkkkk'
 ]);
 const haunch=tile([
  '................kkkkkkkkkkk',
  '..............kkvssbbbbbbwfk',
  '.............kvssbbbbbbbiwwfk',
  '............kvssbbbbbbbiwwffk',
  '...........kvssbbbbbbbiwffffk',
  '..........kvssbbbbbbbbiwwfffk',
  '.........kvsbbbbbbbbbiwwfffwk',
  '........kvssbbbbbbbbbiwwffwk',
  '.......kvssbbbbbbbbbiwwfffwk',
  '......kvssbbbbbbbbbbiwfffwk',
  '.....kvssbbbbbbbbbbiwwfffwk',
  '....kvssbbbbbbbbbbbiwfffwwk',
  '...kvssbbbbbbbbbbbbiwwffiwk',
  '...ksbbbbbbbbbsbbbbiwwfiibk',
  '..kvbbbbssvvssbbbbbiwwibbbk',
  '..ksbbbsvssbbbsbbbbiwibbbbk',
  '.kvbbsbssbbbbbsbbbbiibbbbk',
  '.ksbbsbbbbbbbbsbbbbbbiwwik',
  '.ksbsbbbbbbbbbsbbbbbbiwwik',
  'kvssbbbbbbbbbbsbbbbbkiwwik',
  'kssbbbbbbbbbbbsbbbbbkifwik',
  'ksbbbbbbbbbbbsbbbbbbkifwik',
  'ksbbbbbbbbbbbsbbbbbkkifwik',
  'ksbbbbbbbbbbbsbbbbbkkifwik',
  'kbbbbbbbbbbbsbbbbbbkkifwik',
  '.kbbbbbbbbbsbbbbbbkkkifwfwk',
  '.kbbbbbbbbbbiwwwik..kiwffwwk',
  '..kkkkkkkkkiwffffwk.kiwfwfwk',
  '..........kiwwfwfwk..kkkkkk',
  '...........kkkkkkk'
 ]);
 const collar=tile(['ka.........k','krrak.....ka','.krrraaaarrk','..karrrprrak','....kkkaakk','......kyyk','......kfyk','.......kk']);
 const paw=tile(['..kkk..','.kfffk.','kfwfwfk','kwfwfwk','kiwwwik','.kiiik.','..kkk..']);
 const saucer=tile([
  '....kkkkkkkkkkkkkkk',
  '..kiwwwwffwwiiiiiiwik',
  '.kwuuvvvvvvvvvvvvuuwwk',
  'kwfwwwwwwwwfffffwwwwiik',
  '.kutuuuuuutuuuutuuuuvk',
  '...kituuituuuuituivk',
  '.....kkvuuuuuuuvkk',
  '.......kkkkkkkk'
 ]);
 return {colors,head,eyes,shut,flank,bib,haunch,collar,saucer,paw}
})();

function drawLiriaCat(x,groundY,fed){
 const art=liriaCatArt,{colors}=art;
 const {round,sin,cos,PI}=Math;
 const time=T%8,walking=!fed&&time<5.5;
 const facing=fed||T%16<8?1:-1;
 const turn=fed?1:Math.min(1,time/.35,(8-time)/.35);
 const breadth=Math.max(.5,turn);
 const pace=(facing===1?x-290:490-x)/25;
 const bob=walking?round(sin(pace*4*PI)):0;
 function dot(ink,x,y,w=1,h=1){
  g.fillStyle=colors[ink];g.fillRect(round(x),round(y),w,h)
 }
 function draw(pic,x,y){g.drawImage(pic,round(x),round(y))}
 function limb(x1,y1,x2,y2,r,ink){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))));
  for(let j=0;j<=n;j++)dot(ink,x1-r+(x2-x1)*j/n,y1-r+(y2-y1)*j/n,2*r+1,2*r+1)
 }
 function leg(front,near){
  // The planted foot travels backwards at street speed. Lift it on the return stroke.
  const u=walking?(pace+(front?.34:0)+(near?0:.5))%1:.31;
  const lift=u>.6?turn*5*sin((u-.6)*PI/.4):0;
  const root=(front?11:-13)*breadth;
  const foot=root+turn*(walking?7.5-25*u+Math.max(0,u-.6)*62.5:near?-3:3);
  const y=round(-3-lift),knee=(root+foot)/2+(front?-1:-3);
  limb(root,-14+bob,knee,y-4,front?2:3,'k');limb(knee,y-4,foot,y,2,'k');
  limb(root,-15+bob,knee,y-4,2,near?'b':'s');limb(knee,y-4,foot,y,1,'i');
  dot('k',foot-2,y-1,7,4);dot(near?'w':'i',foot-1,y-1,4,3);
  dot(near?'f':'w',foot,y,4,2);dot('i',foot+2,y+1)
 }
 function tail(){
  // A little white hook at the tip leads each swish.
  for(let pass=0;pass<3;pass++)for(let j=0;j<31;j++){
   const u=j/30,wave=sin(T*3.3-u*2),curl=Math.max(0,u-.6)*2.5;
   const dx=fed?-11-22*u:turn*(-16-13*u+u*u*4*wave-4*curl);
   const dy=fed?-3-3*(1-u)**3-(3+3*wave)*u**4:-20+bob-(11+8*turn)*sin(u*1.85)+2*u*wave+5*curl**3;
   if(pass===2){if(j<29)dot(j>23?'f':'v',dx-1,dy-2,2);continue}
   const r=pass===0?3:2,ink=pass===0?'k':j>23?'w':'b';
   dot(ink,dx-r+1,dy-r,2*r-1,2*r+1);
   dot(ink,dx-r,dy-r+1,2*r+1,2*r-1)
  }
 }
 g.save();
 g.translate(round(x),round(groundY));g.scale(facing,1);g.imageSmoothingEnabled=false;
 g.fillStyle='#120c367a';g.fillRect(-21,-1,42,2);
 g.fillRect(-17,-2,35,1);g.fillRect(-17,1,35,1);
 if(fed){g.fillRect(20,-1,21,3);draw(art.saucer,19,-7)}
 tail();
 const wash=T%5.7,lick=fed&&wash<1.74,rub=fed&&wash>=1.74&&wash<3.02;
 const lickBeat=lick?.5-.5*cos(wash*PI*6/1.74):0;
 const stroke=rub?sin((wash-1.74)/1.28*PI):0;
 const sniff=!fed&&time>5.8&&time<7.4?sin((time-5.8)*PI/1.6):0;
 if(fed)draw(art.haunch,-16,-30);
 else{
  leg(false,false);leg(true,false);
  // Turn through a front-facing pose while the tail crosses behind the body.
  const half=round(19*breadth);
  if(turn>.48)g.drawImage(art.flank,-half,-26+bob,2*half,18);
  leg(false,true);leg(true,true);
  if(turn<=.48)draw(art.bib,-11,-25+bob)
 }
 const hx=fed?1-stroke:18*turn-11+sniff*2;
 const hy=fed?-46+lickBeat*3+stroke:-38+bob+sniff*7;
 draw(art.collar,hx+1,hy+15);
 draw(art.head,hx,hy);
 const shut=lickBeat>.48||rub||sniff>.92||T%4.7<.15||T%6.8>6.68;
 draw(shut?art.shut:art.eyes,hx+8,hy+(shut?10:8));
 dot('w',hx+1,hy+13,6);dot('i',hx-1,hy+15,6);dot('w',hx+20,hy+13,5);dot('i',hx+21,hy+15,5);
 if(fed){
  // Lick three times, wash behind the ear, rest both forepaws on the step.
  const lift=Math.min(1,Math.max(0,(3.42-wash)/.4,(wash-5.3)/.4));
  const px=3+11*lift-5*stroke,py=-3-20*lift-14*stroke+lickBeat;
  const elbow=-12-9*stroke;
  limb(0,-17,1,elbow,3,'k');limb(1,elbow,px,py,2,'k');
  limb(0,-17,1,elbow,2,'b');limb(1,elbow,px,py,1,'s');
  draw(art.paw,px-3,py-4);
  if(lickBeat>.55){dot('a',hx+14,hy+16,3,4);dot('p',hx+15,hy+16,2,3)}
 }
 g.restore()
}
