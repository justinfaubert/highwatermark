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
  g.drawImage(art.props,u,v,sw,sh,Math.round(x-width/2),Math.round(y)-(kind==='ledge'?0:h),width,h);
}
