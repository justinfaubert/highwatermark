// Front elevation of the Miramar's fittings. Rectangles are the ink bounds in props.png.
const propFrames={
  ledge:[41,129,917,215,1/3],
  font:[582,385,338,572,572/338],
  door:[1002,48,523,911,911/523],
  chest:[52,692,449,267,267/449],
  relic:[232,380,170,238,238/170]
};
function prop(kind,x,y,w){
  const [u,v,sw,sh,ratio]=propFrames[kind], width=Math.max(1,Math.round(w)),h=Math.max(1,Math.round(width*ratio));
  g.drawImage(propPlate(kind,width,h),Math.round(x-width/2),Math.round(y)-(kind==='ledge'?0:h));
}
// The sheet is drawn several times larger than the game uses it. Taking every
// fifth pixel made the fittings crackle beside the paintings, so each size is
// averaged down once and kept.
const propPlates=new Map();
function propPlate(kind,width,h){
  const key=kind+width;
  let q=propPlates.get(key);
  if(q)return q;
  const [u,v,sw,sh]=propFrames[kind];
  let from=art.props,a=u,b=v,m=sw,n=sh;
  while(m>width*2){
    const step=document.createElement('canvas');step.width=Math.max(width,Math.ceil(m/2));step.height=Math.max(h,Math.ceil(n/2));
    const ink=step.getContext('2d');ink.imageSmoothingEnabled=true;ink.imageSmoothingQuality='high';
    ink.drawImage(from,a,b,m,n,0,0,step.width,step.height);from=step;a=b=0;m=step.width;n=step.height
  }
  q=document.createElement('canvas');q.width=width;q.height=h;
  const ink=q.getContext('2d');ink.imageSmoothingEnabled=true;ink.imageSmoothingQuality='high';
  ink.drawImage(from,a,b,m,n,0,0,width,h);
  if(propPlates.size>48)propPlates.clear();
  propPlates.set(key,q);return q
}
// What stands on a floor darkens it.
function footShade(x,y,w){
  g.save();g.globalCompositeOperation='multiply';
  for(let i=0;i<5;i++){g.fillStyle='rgba(38,18,44,.2)';g.fillRect(Math.round(x-w/2+i*4-9),y-1+i,Math.round(w-i*8+18),2)}
  g.restore()
}
