// Keep the print on a separate plane. The lattice applies once, after
// the actor, trailing rigging, glass and all the light in the water.
const seaPrint=(()=>{
 let mode=1,plate,ctx,lut;
 try{mode=clamp(Number(localStorage.getItem('hwm.seaGrid')??1),0,2)}catch{}
 const rgb=['050617','090f24','0c1735','102445','1d3054','263658','37466d','485884',
  '566697','7789aa','9daabd','cccddd','082837','0a3744','134652','0d575b',
  '126b71','36848b','54a2a7','70c8c0','9be9d3','caffef','133b61','234e78',
  '256c99','3997c2','50b8da','95e8ff','220e2a','381744','552557','914676',
  '492031','782737','a33533','cf4233','f46731','ff9948','ffc664','ffe392',
  'fff7d9','462837','5b3e48','795665','997571','ba877a','e9ab7a','ffe3ae',
  'e2bda9','000000','9a4c2f','1e5e7a','602f8a','614850','1d1e5a','ab7a75',
  '722f27','744ec3','ef914f','ad77c8','322aaa','cc6933','40222a','17122b'].map(h=>parseInt(h,16));
 function table(){
   const t=new Uint32Array(32768);
   for(let i=0;i<t.length;i++){
     const r=(i>>10)*8+4,v=(i>>5&31)*8+4,b=(i&31)*8+4;let cost=Infinity;
     for(const k of rgb){
       const red=k>>16,green=k>>8&255,blue=k&255;
       const d=2*(red-r)**2+4*(green-v)**2+3*(blue-b)**2;
       if(d<cost){cost=d;t[i]=red|green<<8|blue<<16|255<<24}
     }
   }
   return t
 }
 const grain=[-4,0,-3,1,2,-2,3,-1,-3,1,-4,0,3,-1,2,-2];
 function paint(){
   if(!mode)return;
   const w=frameWidth()/2;
   if(!plate||plate.width!==w){
     plate=document.createElement('canvas');plate.width=w;plate.height=360;
     ctx=plate.getContext('2d',{alpha:false,willReadFrequently:mode===2})
   }
   ctx.drawImage(c,0,0,w,360);
   if(mode===2){
     lut??=table();
     let im;
     try{im=ctx.getImageData(0,0,w,360)}catch{mode=1;note('Palette needs the offline edition');return}
     const d=im.data,out=new Uint32Array(d.buffer);
     for(let i=0;i<out.length;i++){
       const z=grain[((i/w&3)<<2)+(i&3)];
       const a=clamp(d[i*4]+z,0,255)>>3,b=clamp(d[i*4+1]+z,0,255)>>3,v=clamp(d[i*4+2]+z,0,255)>>3;
       out[i]=lut[a<<10|b<<5|v]
     }
     ctx.putImageData(im,0,0)
   }
   g.save();g.imageSmoothingEnabled=false;g.drawImage(plate,0,0,w*2,H);g.restore()
 }
 function cycle(){
   mode=(mode+1)%3;plate=null;
   try{localStorage.setItem('hwm.seaGrid',mode)}catch{}
   note(['Native','One Grid','One Grid   64'][mode])
 }
 return {paint,cycle,get style(){return mode}}
})();
window.addEventListener('keydown',e=>{
 if(e.code==='KeyP'&&e.altKey&&!e.ctrlKey&&!e.repeat&&mode==='play'&&onChoir()){e.preventDefault();seaPrint.cycle()}
});
function choirFinish(active){
 seaPrint.paint();
 if(mode!=='play')return;
 const w=frameWidth(),k=choirBook();
 if(active){
   const s=(wasTouch?'':controller?'Y   ':'E   ')+active.n;
   const width=s.length*12+39;
   const x=clamp(hero.x-leftEdge(),width*.5+6,w-width*.5-6);
   const y=clamp(hero.y-scrollYpx+35,193,650);
   g.fillStyle='#040a20de';g.fillRect(x-width/2,y-10,width,34);
   pix(s,x,y,2,cream)
 }
 if(T<choirLabelUntil||arc.journey.guide){
   g.save();g.globalAlpha=arc.journey.guide?1:clamp((choirLabelUntil-T)*2.75,0,1);
   const name=reaches[lastChoirReach]+'   /   '+strata[lastChoirBand];
   pix(name,w/2,25,2,cream);
   g.restore()
 }
 if(local<9&&hero.x<685&&!active){
   const s=controller?'RB sound   /   Y use   /   Start chart':wasTouch?'Bell to sound   /   Menu for chart':'V sound   /   E use   /   Tab chart';
   pix(s,w/2,661,2,cream)
 }
 if(k.breath<.32&&hero.wet){
   const b=choirBells.filter(o=>o.id!==5||k.cracked).sort((a,b)=>dist(hero.x-a.x,hero.y-a.y)-dist(hero.x-b.x,hero.y-b.y))[0];
   const a=Math.atan2(b.y-hero.y+70,b.x-hero.x);
   g.save();g.translate(hero.x-leftEdge(),hero.y-scrollYpx-70);g.rotate(a);
   for(let i=0;i<3;i++){g.beginPath();g.arc(128+18*i,0,i+3,0,rad);g.strokeStyle='#deffef';g.lineWidth=2;g.stroke()}
   g.restore()
 }
}
function choirChart(){
 const k=choirBook(),a=reachAt(hero.x),h=arc.journey.home;
 const X=x=>78+x/57.6,Y=y=>204+y/25;
 const now=choirBand(hero.y-70);
 pix(reaches[a]+'  /  '+strata[now],480,151,2,gold);
 for(let i=0;i<12;i++){
   const x=X(i*3840);
   pix(i+1,x+33,180,2,i===a?cream:'#628aaf');line(x,202,x,436,'#18294a',1)
 }
 for(let i=0;i<8;i++)for(let m=0;m<48;m++){
   const b=k.seen[i*48+m],y=i*720,x=m*960;
   g.fillStyle=b?['#99523b','#25717a','#264769','#352e58','#50396b'][choirBand(y+360)]:'#0e1930';
   g.fillRect(X(x),Y(y),16,28)
 }
 for(const [x,y,r,b] of choirStone)if(k.seen[choirCell(x,y)]||k.seen[choirCell(r,b)]){
   g.fillStyle='#928baf';g.fillRect(X(x),Y(y),(r-x)/57.6,(b-y)/25)
 }
 line(78,Y(surface),878,Y(surface),'#67dcce',1);
 for(const x of choirJets)if(k.seen[choirCell(x,surface)])line(X(x),Y(surface)-4,X(x),Y(surface)+14,cream,2);
 for(const b of choirBells)if(k.lodged[b.id]||k.seen[choirCell(b.x,b.y)])gem(X(b.x),Y(b.y),5,k.lodged[b.id]?gold:cold);
 for(const [x,y] of choirDoors)if(k.seen[choirCell(x,y)]||x===97)star(X(x),Y(y),7,gold);
 for(const [i,x] of highLamps.entries())if(k.stops&(1<<i)||k.seen[choirCell(x,267)])star(X(x),Y(267),5,k.stops&(1<<i)?gold:cold);
 for(const [i,[x,y]] of glassFry.entries())if(k.seen[choirCell(x,y)])gem(X(x),Y(y),7,k.scales&(1<<i)?gold:cream);
 if(k.pot===1){const b=potman();star(X(b.x),Y(b.y),7,gold)}
 gem(X(hero.x),Y(hero.y-70),10,cream);
 const ebb=Math.cos((h.t-10)*rad/240)>0;
 pix((dryChapel()?'Low water':ebb?'Ebb':'Flood')+'    /    '+Object.keys(k.lodged).length+' bells    /    '+coins+' G',480,460,2,cream);
 pix('Fennel '+k.bag[0]+'   ·   Mussels '+k.bag[1]+'   ·   Salt '+k.bag[2],480,491,2,cold);
 write(hero.y<1550?'Ride a plume up. Reach right to catch the hawser.':'A hollow note means air. Rest inside a bell to mark your return.',480,539,22,cream)
}
