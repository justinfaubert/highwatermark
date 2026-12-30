// Peanut's gait covers the width of one paving stone per cycle. The bob
// comes from the drawings. Each frame uses the actual planted paw as datum.
const peanutSoles=[189,189,189,189,413,413,414,412,711,710,710,709,995,984,984,984];
const peanutPivots=[208,209,208,204,204,207,208,206,194,194,194,194,191,184,184,182];
function peanutWalk(){
 const pause=arc.liria?.catPause;
 const now=T-(Number.isFinite(pause)&&pause>=0&&pause<=T?pause:0);
 const t=now%9,dir=now%18<9?1:-1;
 const f=t<.5?t*t:t<4.5?t-.25:t<5?4.5-(5-t)**2:4.5;
 return {x:dir>0?304+40*f:484-40*f,dir,dist:f*40,rest:t>=5}
}
function liriaCatX(){
 const t=arc.liria;
 if(t?.cat)return t.cat.x;
 if(!t?.fed)return peanutWalk().x;
 // Finish eating in the exact spot where the player handed him the sprat.
 const from=t.fishX??315;
 return from+Math.sign(315-from)*clamp((T-(t.meal??-15)-2.1)*52,0,abs(315-from))
}
function paintPeanut(x,y,cel,dir=1,scale=.274){
 const row=cel>>2,col=cel%4,top=[0,214,434,734][row],h=[211,217,298,290][row];
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,1);
 g.fillStyle='#10072075';g.beginPath();g.ellipse(0,0,cel<8||cel>=13?34:26,4,0,0,rad);g.fill();
 g.imageSmoothingEnabled=true;
 g.drawImage(art.peanut,col*384,top,384,h,Math.round(-peanutPivots[cel]*scale),
   Math.round((top-peanutSoles[cel])*scale),Math.round(384*scale),Math.round(h*scale));
 g.restore()
}
function drawLiriaCat(x,y,fed){
 const t=arc.liria,walk=peanutWalk(),close=abs(hero.x-x)<138;
 const since=T-(t.meal??-15),stroke=T-(t.stroke??-15);
 const blink=T%4.4,watching=blink<.11?9:blink<.24?10:blink<.34?9:8;
 let frame=watching,dir=1;
 if(!fed&&!walk.rest){
   dir=walk.dir;frame=Math.floor(walk.dist/5.8)%8
 }else if(!fed&&close&&T%3.8<.55)frame=11;
 else if(fed&&since<2.1)frame=15;
 else if(fed&&abs(x-315)>.5){frame=Math.floor(since*9)%8;dir=Math.sign(315-x)}
 else if(fed&&stroke<2.7)frame=10;
 else if(fed&&!close&&T%14>6)frame=T%14>7.1?14:13;
 else if(fed&&T%8>.5&&T%8<1.6)frame=12;
 if(mode==='choice'&&liriaChoice?.title==='Peanut')frame=11;
 if(mode==='talk'&&lines[0]?.[0]==='Peanut'&&stroke<2.7)frame=10;
 paintPeanut(x,y,frame,dir)
}
