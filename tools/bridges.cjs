// Installed inside the export page only. Capture the small vector links in
// the same local coordinates as the painted parts before the joints move.
module.exports=function bridges(emit){
 const original={pearlFill,pearlSkin,line,rivet,star};
 const crops=new Map(),skins=new WeakMap();
 const scale=3;
 // CanvasGradient stops aren't readable. Keep the two palettes distinct.
 pearlSkin=far=>{
   const band=original.pearlSkin(far);
   skins.set(band,far?'far':'near');return band
 };
 const stamp=(key,bounds,paint)=>{
   let part=crops.get(key);
   if(!part){
     const c=document.createElement('canvas');
     const [x,y,w,h]=bounds();
     c.width=Math.ceil((w+4)*scale);c.height=Math.ceil((h+4)*scale);
     const ctx=c.getContext('2d');
     ctx.scale(scale,scale);ctx.translate(2-x,2-y);
     paint(ctx);
     part={id:'bridge_'+crops.size,c,x:(x-2)*scale,y:(y-2)*scale};
     crops.set(key,part)
   }
   g.save();g.scale(1/scale,1/scale);
   emit(part.id,part.c,part.x,part.y);
   g.restore()
 };
 pearlFill=(d,c,edge,w=2)=>{
   original.pearlFill(d,c,edge,w);
   // Throat contours contain a moving height. Group their local positions
   // at half a drawing unit, leaving the actual bone matrix untouched.
   const path=d.replace(/-?\d+\.\d+(?:e[-+]?\d+)?/gi,n=>Math.round(+n*2)/2);
   const key=['path',path,skins.get(c)||c,edge,w].join('/');
   stamp(key,()=>{
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
     const p=document.createElementNS(svg.namespaceURI,'path');
     p.setAttribute('d',path);svg.append(p);document.body.append(svg);
     const b=p.getBBox();svg.remove();
     return [b.x,b.y,b.width,b.height]
   },ctx=>{
     const shape=new Path2D(path);
     if(edge){ctx.strokeStyle=edge;ctx.lineJoin='round';ctx.lineWidth=w;ctx.stroke(shape)}
     ctx.fillStyle=c;ctx.fill(shape)
   })
 };
 const dot=(x,y,r,c)=>{
   g.save();g.translate(x,y);g.scale(r/10,r/10);
   stamp('dot/'+c,()=>[-10,-10,20,20],ctx=>{
     ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill()
   });
   g.restore()
 };
 rivet=(x,y,r,c)=>{original.rivet(x,y,r,c);dot(x,y,r,c)};
 line=(x,y,u,v,c,w=2)=>{
   original.line(x,y,u,v,c,w);
   const length=Math.hypot(u-x,v-y);
   if(!length)return;
   g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x));g.scale(length/64,1);
   stamp('line/'+c+'/'+w,()=>[0,-w/2,64,w],ctx=>{
     ctx.fillStyle=c;ctx.fillRect(0,-w/2,64,w)
   });
   g.restore();
   if(g.lineCap==='round'){dot(x,y,w/2,c);dot(u,v,w/2,c)}
 };
 star=(x,y,r,c)=>{
   original.star(x,y,r,c);
   g.save();g.translate(Math.floor(x),Math.floor(y));
   stamp('star/'+r+'/'+c,()=>[-r,-r,2*r,2*r],ctx=>{
     ctx.fillStyle=c;ctx.fillRect(-r,-1,2*r,2);ctx.fillRect(-1,-r,2,2*r);ctx.fillRect(-2,-2,4,4)
   });
   g.restore()
 };
 return ()=>{({pearlFill,pearlSkin,line,rivet,star}=original)}
};
