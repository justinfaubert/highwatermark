// Sharp scaling. A painting drawn larger than its file is first doubled
// with whole pixels, then smoothed over the small remainder, as emulators
// do. The art stays crisp without the uneven columns of plain nearest
// neighbour. Only big source areas qualify (plates, not sprite frames),
// and only when they are enlarged by about 1.15 or more.
const sharpScale=(()=>{
 const raw=g.drawImage.bind(g),cache=new Map(),keep=3;
 let on=true,hits=0;
 function doubled(img){
   let c=cache.get(img);
   if(c){cache.delete(img);cache.set(img,c);return c}
   const w=img.naturalWidth||img.videoWidth||img.width,h=img.naturalHeight||img.videoHeight||img.height;
   if(!w||!h||w*h>4.2e6)return null;
   c=document.createElement('canvas');c.width=w*2;c.height=h*2;
   const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(img,0,0,w*2,h*2);
   cache.set(img,c);
   while(cache.size>keep)cache.delete(cache.keys().next().value);
   return c
 }
 g.drawImage=function(img,...a){
   if(on&&(a.length===2||a.length===4||a.length===8)&&!(img instanceof HTMLVideoElement)){
     const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
     const [sx,sy,sw,sh,dx,dy,dw,dh]=a.length===8?a:a.length===4?[0,0,iw,ih,...a]:[0,0,iw,ih,a[0],a[1],iw,ih];
     const m=g.getTransform(),s=Math.hypot(m.a,m.b)*Math.abs(dw/sw);
     if(sw>=600&&s>=1.15&&Number.isFinite(s)){
       const d=doubled(img);
       if(d){
         const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;
         raw(d,sx*2,sy*2,sw*2,sh*2,dx,dy,dw,dh);
         g.imageSmoothingEnabled=smooth;hits++;return
       }
     }
   }
   return raw(img,...a)
 };
 // Alt+S compares the old smoothing with sharp scaling while playing.
 window.addEventListener('keydown',e=>{if(e.altKey&&e.code==='KeyS'){on=!on;e.preventDefault()}});
 return {get on(){return on},set on(v){on=!!v},get hits(){return hits},cache}
})();
