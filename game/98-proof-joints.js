// Paint through each bend, preserving the radius and texture of the joint.
// The outside of the elbow closes as its inside opens. Remap these two
// sectors independently. Outside them the fingers and bones move rigidly.
// Only the exposed strip is sampled, never the head, bodice, legs or set.
const proofSkin=new WeakMap();
function proofArm(m,image,angle,tilt){
 const x0=538,y0=253,width=486,height=475;
 let sheet=proofSkin.get(image);
 if(!sheet){
   const patch=document.createElement('canvas');
   patch.width=width;patch.height=height;
   const ctx=patch.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(image,-x0,-y0);
   ctx.clearRect(0,287,width,height-287);
   const src=ctx.getImageData(0,0,width,height).data;
   const dst=ctx.createImageData(width,height);
   sheet={patch,ctx,src,dst};
   proofSkin.set(image,sheet)
 }
 const {patch,ctx,src,dst}=sheet,rgba=dst.data;
 const twist=tilt-angle;
 const [ex,ey]=m.elbow,[wx,wy]=m.wrist;
 const ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(twist),st=Math.sin(twist);
 function bend(centre,turn,inner,outer){
   const phi=centre+turn*.5;
   const l=inner+turn*.5,r=outer-turn*.5;
   return {c:Math.cos(phi),s:Math.sin(phi),l,r,a:Math.tan(l),b:Math.tan(r)}
 }
 const elbow=bend(m===proofPlayers.celia?-1.42:-1.37,angle,.46,1.17);
 const wrist=bend(-1.94,twist,1.21,.69);
 function fraction(x,y,b){
   const v=y*b.c-x*b.s,u=x*b.c+y*b.s;
   const bound=u>0?b.a*u:-b.b*u;
   if(v<=-bound)return 0;
   if(v>=bound)return 1;
   return .5+.5*Math.atan2(v,Math.abs(u))/(u>0?b.l:b.r)
 }
 const tip=proofJoint(m.wrist,m.elbow,angle);
 const right=Math.min(width,Math.ceil(tip[0]-x0+175)),bottom=Math.min(height,Math.ceil(Math.max(tip[1]+85,ey+75)-y0));
 rgba.fill(0);
 // Inverse coordinates keep the interior solid even at slow-motion speeds.
 for(let row=0;row<bottom;row++){
   // Outside the arm's projected band even the far hand cannot reach.
   const run=row+y0<Math.min(ey,tip[1])-97?Math.min(right,176):right;
   for(let col=0,i=4*row*width;col<run;col++,i+=4){
     const x=col+x0-ex,y=row+y0-ey;
     let u=x,v=y;
     if(x>70&&Math.abs(x*Math.sin(angle-.66)-y*Math.cos(angle-.66))>188)continue;
     const e=col<25||x<0&&y< -130?0:fraction(x,y,elbow);
     if(e){
       const c=e===1?ca:Math.cos(e*angle),s=e===1?sa:Math.sin(e*angle);
       u=c*x+s*y;v=c*y-s*x
     }
     if(e===1&&u>wx-ex-90){
       const a=ex+u-wx,b=ey+v-wy;
       const k=fraction(a,b,wrist);
       if(k){
         const c=k===1?ct:Math.cos(k*twist),s=k===1?st:Math.sin(k*twist);
         u=wx-ex+c*a+s*b;v=wy-ey+c*b-s*a
       }
     }
     const sx=ex+u-x0,sy=ey+v-y0;
     if(sx<0||sy<0||sx>=width-1||sy>=height-1)continue;
     const left=Math.floor(sx),top=Math.floor(sy),j=4*(top*width+left),b=j+4*width;
     if(!(src[j+3]|src[j+7]|src[b+3]|src[b+7]))continue;
     const dx=sx-left,dy=sy-top;
     for(let t=0;t<4;t++)rgba[i+t]=lerp(lerp(src[j+t],src[j+4+t],dx),lerp(src[b+t],src[b+4+t],dx),dy)
   }
 }
 ctx.putImageData(dst,0,0);
 g.drawImage(patch,x0,y0)
}
