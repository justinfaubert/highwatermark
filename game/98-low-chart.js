// Keep the print on a separate plane. The lattice applies once, after
// the actor, trailing rigging, glass and all the light in the water.
const seaPrint=(()=>{
 let mode=0,plate,ctx,lut;
 try{mode=clamp(Number(localStorage.getItem('hwm.seaPrint31')??0),0,2)}catch{}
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
   try{localStorage.setItem('hwm.seaPrint31',mode)}catch{}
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
   const area=lastBasin?.[2],road=reaches[lastChoirReach];
   const name=area===road?road:road+'   /   '+area;
   pix(name,w/2,25,2,cream);
   g.restore()
 }
 if(local<9&&hero.x<685&&!active){
   const s=controller?'RB sound   /   Y use   /   Start chart':wasTouch?'Bell to sound   /   Menu for chart':'V sound   /   E use   /   Tab chart';
   pix(s,w/2,661,2,cream)
 }
 saltDial(k,w);
 if((k.breath<.32||worn('tideCuff')&&k.breath<.8)&&hero.wet){
   const b=choirBells.filter(o=>o.id!==5||k.cracked).sort((a,b)=>dist(hero.x-a.x,hero.y-a.y)-dist(hero.x-b.x,hero.y-b.y))[0];
   const a=Math.atan2(b.y-hero.y+70,b.x-hero.x);
   g.save();g.translate(hero.x-leftEdge(),hero.y-scrollYpx-70);g.rotate(a);
   for(let i=0;i<3;i++){g.beginPath();g.arc(128+18*i,0,i+3,0,rad);g.strokeStyle='#deffef';g.lineWidth=2;g.stroke()}
   g.restore()
 }
}
// Draw the actual openings between courses. The large cut shows ten
// screens, with the full length immediately underneath for orientation.
function bathymetry(k,x,y,w,h,l,r,small=false){
 const X=u=>Math.round(x+(u-l)*w/(r-l)),Y=v=>Math.round(y+v*h/5760);
 const here=onChoir(),visible=(u,v)=>k?.seen[choirCell(u,v)];
 const sea=here?surface:1260;
 const tones={East:'#705472',Dusk:'#7a4946',Reef:'#236f72',Drowned:'#1c4266',Nave:'#265585',
   Vault:'#3c3764',Abyss:'#633976',Foundry:'#26534d'};
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 g.fillStyle='#0b152b';g.fillRect(x,y,w,h);
 const paint=(known)=>{
   for(let i=0;i<seaTiers.length;i++){
     const [t,group]=seaTiers[i],a=i===1?sea:t,b=!i?sea:seaTiers[i+1]?.[0]||5760;
     for(const [j,[u,key]] of group.entries()){
       const v=group[j+1]?.[0]||choirWidth;
       if(u>r||v<l)continue;
       const focus=here&&hero.x>=u&&hero.x<v&&hero.y-70>=a&&hero.y-70<b;
       g.fillStyle=known?tones[key]:focus?'#1e3653':'#162444';
       g.fillRect(X(u),Y(a),X(v)-X(u),Y(b)-Y(a));
       g.strokeStyle=known?'#99c4d961':'#35436a';g.lineWidth=1;
       g.strokeRect(X(u)+.5,Y(a)+.5,X(v)-X(u)-1,Y(b)-Y(a)-1)
     }
   }
 };
 paint(false);
 g.save();g.beginPath();
 if(k)for(let i=0;i<384;i++)if(k.seen[i]){
   const a=(i%48)*960,b=Math.floor(i/48)*720;
   g.rect(X(a),Y(b),X(a+960)-X(a),Y(b+720)-Y(b))
 }
 g.clip();paint(true);g.restore();
 for(const [a,b,v] of choirTops)if(b>l&&a<r)
   line(X(a),Y(v),X(b),Y(v),visible((a+b)*.5,v)?'#ffd791':'#86726c',small?1:3);
 for(const block of choirStone){
   const [u,v,end,b,kind]=block;
   if(u>r||end<l||kind==='sluice'&&k?.mains&(1<<block[5])||kind==='sieve'&&k?.gone.master||kind==='shell'&&k?.cracked)continue;
   const known=visible(u,v)||visible(end,b),closed=['sluice','shell','sieve'].includes(kind);
   g.fillStyle=closed&&known?'#eb8373':'#040a1c';
   const ww=Math.max(1,X(end)-X(u)),hh=Math.max(1,Y(b)-Y(v));
   g.fillRect(X(u),Y(v),ww,hh);
   if(!small){
     g.strokeStyle=known?'#a59bbb':'#48537a';g.lineWidth=1;
     g.strokeRect(X(u)+.5,Y(v)+.5,ww-1,hh-1)
   }
 }
 line(x,Y(sea),x+w,Y(sea),'#58c5d5',1);
 if(!small){
   for(const u of choirJets)if(u>=l&&u<=r){
     const a=Y(sea);
     line(X(u),a-7,X(u),Y(choirJetBed.get(u)),visible(u,sea)?cold:'#536d8d',2);
     poly([[X(u),a-10],[X(u)-3,a-5],[X(u)+3,a-5]],cold)
   }
   if(l<5100){
     g.save();g.setLineDash([4,3]);g.beginPath();
     for(const [u,v] of serviceLine)g.lineTo(X(u),Y(v));
     g.strokeStyle='#eeac57';g.lineWidth=2;g.stroke();g.restore()
   }
   for(const [i,u] of highLamps.entries())if(k.stops&(1<<i)||visible(u,267))star(X(u),Y(267),6,k.stops&(1<<i)?gold:cold);
   if(here&&arc.journey.notes.includes('saltComb')&&!combSpent(k))
     for(let i=-1;i<=1;i++)gem(X(saltComb.x+i*saltComb.gap),Y(saltComb.y+145),6,'#daa4ff');
   for(const [i,[u,v]] of glassFry.entries())if(visible(u,v))gem(X(u),Y(v),6,k.scales&(1<<i)?gold:cream);
   if(k.pot===1||k.lodged[0]){const b=potman();star(X(b.x),Y(b.y),5,gold)}
 }
 for(const [i,{x:u,y:v,out}] of seaMains.entries()){
   const open=k?.mains&(1<<i);
   if(!open&&small)continue;
   line(X(u),Y(v),X(u),Y(out),open?cold:'#c37b46',small?1:2);
   if(!small)clockWheel(X(u),Y(v),9,open?clock:0)
 }
 for(const b of choirBells){
   if(b.id===5&&!k?.cracked||!k?.lodged[b.id]&&!visible(b.x,b.y)&&b.id!==0)continue;
   const u=X(b.x),v=Y(b.y);
   g.fillStyle=k?.lodged[b.id]?gold:'#a9c6ea';
   const size=small?1:3;
   g.fillRect(u-size,v-size,2*size+1,2*size+1);
   if(!small&&arc.spawn?.id==='lowChoir'&&arc.spawn.x===b.x){
     g.strokeStyle=gold;g.strokeRect(u-6,v-6,12,12)
   }
 }
 for(const [u,v] of [...choirDoors,tailraceMouth])if(visible(u,v)||u===97||u===4620&&k?.rose||u===45040&&k?.east||u===8760&&k?.race)
   star(Math.max(x+3,X(u)),Y(v),small?4:7,gold);
 if(here){
   const u=X(hero.x),v=Y(hero.y-70);
   g.beginPath();g.arc(u,v,small?4:7+Math.cos(clock*4),0,rad);g.fillStyle='#fffbe8';g.fill();g.strokeStyle='#100522';g.lineWidth=2;g.stroke()
 }
 g.restore()
}
function choirChart(){
 const k=choirBook(),a=reachAt(hero.x),h=arc.journey.home;
 const span=9600,l=clamp(Math.round((hero.x-span/2)/480)*480,0,choirWidth-span);
 const name=basinAt(hero.x,hero.y-70)[2];
 pix(name===reaches[a]?name:reaches[a]+'   /   '+name,480,147,2,gold);
 bathymetry(k,80,176,800,226,l,l+span);
 bathymetry(k,80,417,800,47,0,choirWidth,true);
 g.strokeStyle=cream;g.lineWidth=2;g.strokeRect(80+800*l/choirWidth,415,800*span/choirWidth,51);
 const ebb=Math.cos((h.t-10)*rad/240)>0;
 pix((dryChapel()?'Low water':ebb?'Ebb':'Flood')+'   /   '+Object.keys(k.lodged).length+' bells   /   '+coins+' G',480,478,2,cream);
 pix('Fennel '+k.bag[0]+'   ·   Mussels '+k.bag[1]+'   ·   Salt '+k.bag[2]+'   ·   Sealed '+Math.min(k.bag[2],saltCapacity())+'/'+saltCapacity(),480,502,2,looseSalt()?'#ffc183':cold);
 write(seaBearing(),480,544,21,cream,'center',796)
}
