'use strict';
// Reconstruct only once, before a lens moves. Constant texel centres avoid
// swimming highlights. A small, local contrast bound keeps eaves dark and
// the bright sail free of white rings. Never feed in a gameplay-sized raster.
function nearPlate(src,texture,bedroom=false) {
  const w=src.width,h=src.height,W=w*3,H=h*3;
  const tmp=document.createElement('canvas');
  tmp.width=w;tmp.height=h;
  const ctx=tmp.getContext('2d',{alpha:false});
  ctx.drawImage(src,0,0);
  const pixels=ctx.getImageData(0,0,w,h).data;
  const across=new Uint8ClampedArray(W*h*4);
  const plate=new ImageData(W,H);
  function triplets(a,b,lines,len,lineIn,lineOut,step) {
    for(let j=0;j<lines;j++){
      for(let k=0;k<len;k++){
        const p=j*lineIn+k*step, q=j*lineOut+k*step*3;
        const prev=k?p-step:p,next=k+1<len?p+step:p,last=k+2<len?next+step:next;
        for(let c=0;c<3;c++){
          const v=a[p+c],z=a[next+c],l=a[prev+c],r=a[last+c];
          const lo=Math.min(v,z)-2,hi=Math.max(v,z)+2;
          b[q+c]=v;
          b[q+step+c]=Math.min(hi,Math.max(lo,(21*v+9*z-2*l-r)/27));
          b[q+2*step+c]=Math.min(hi,Math.max(lo,(9*v+21*z-l-2*r)/27));
        }
        b[q+3]=b[q+step+3]=b[q+2*step+3]=255;
      }
    }
  }
  triplets(pixels,across,h,w,w*4,W*4,4);
  triplets(across,plate.data,W,h,4,4,W*4);
  materials(plate,texture,bedroom);
  // Pin the coefficient centre to the middle of the original pixel.
  tmp.width=W;tmp.height=H;
  ctx.putImageData(plate,1,1);
  ctx.drawImage(tmp,1,1,1,H-1,0,1,1,H-1);
  ctx.drawImage(tmp,0,1,W,1,0,0,W,1);
  return tmp;
}

// Keep fine stone, plaster, wood and fired clay at approximately the same
// texel density as the actor. The large shapes and the light remain the
// artist's. Only the high frequencies of each material are transferred.
function materials(plate,texture,bedroom){
  const c=document.createElement('canvas');
  const w=c.width=texture.width,h=c.height=texture.height;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(texture,0,0);
  const tex=ctx.getImageData(0,0,w,h).data;
  const detail=new Float32Array(w*h);
  const a=w>>1,b=h>>1;
  for(let y=8;y<h-8;y++)for(let x=8;x<w-8;x++){
    const k=y*w+x, m=4*k;
    const luma=(tex[m]+2*tex[m+1]+tex[m+2])*.25;
    const near=(tex[m-11]+tex[m+13]+tex[m-12*w+1]+tex[m+12*w+1])*.25;
    const far=(tex[m-28*w-27]+tex[m+28*w+29]+tex[m-28*w+29]+tex[m+28*w-27])*.25;
    detail[k]=Math.max(-22,Math.min(22,(luma-.72*near-.28*far)));
  }
  function wrap(n,size){
    const u=n%(size*2);
    return (u>=size?2*size-u-1:u)+12;
  }
  const {width:W,height:H,data:p}=plate;
  const lum=new Uint8Array(W*H);
  for(let i=0;i<lum.length;i++)lum[i]=p[4*i+1];
  for(let y=4;y<H-4;y++){
    const wy=y*720/H;
    const floor=wy>(bedroom?588:571);
    const ty=wrap(y+(floor?y:0),b-24);
    const row=w*ty, low=row+b*w;
    for(let x=4;x<W-4;x++){
      const j=y*W+x,k=j*4,r=p[k],g=p[k+1],blue=p[k+2];
      const tx=wrap(x+(y>>4),a-24);
      const wx=x*1280/W;
      const far=bedroom?(wx>415&&wx<865&&wy>200&&wy<498):
         (wy>225&&wy<494&&((wx>346&&wx<883)||(wx>22&&wx<269)||(wx>973&&wx<1217)));
      const base=lum[j];
      const coarse=(lum[j-3]+lum[j+3]+lum[j-3*W]+lum[j+3*W])*.25;
      // Suppress ringing where the cartographer has already inked a contour.
      const high=Math.max(-9,Math.min(9,(base-coarse)*.62));
      let grain=0;
      if(!far){
        if(floor&&r>blue+10)grain=.63*detail[row+a+tx];
        else if(blue>r+4)grain=.62*detail[row+tx];
        else if(r>145&&g>100)grain=.47*detail[low+tx];
        else grain=.48*detail[low+a+tx];
      }
      const value=high+grain*Math.min(1,g/58,(255-r)/50);
      p[k]+=value;p[k+1]+=value;p[k+2]+=value*.95;
    }
  }
}
