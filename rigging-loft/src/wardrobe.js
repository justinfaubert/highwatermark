'use strict';
// Keep every full-size WebP available to draw, but let the browser choose which
// decoded surfaces stay hot. Never bring up the stage with a missing exposure.
async function dressLoft(library,sprites,progress){
  const art=library.art;
  const prefix='data:image/webp;base64,';
  const binary=typeof Uint8Array.fromBase64==='function' && typeof URL.createObjectURL==='function';
  function load(f,i){
    return new Promise((resolve,reject)=>{
      const image=new Image();
      image.decoding='sync';
      let url;
      // A short-lived object URL avoids retaining a second copy of a long
      // base64 string in the image element. Older browsers use the data URL.
      if(binary&&f.src.startsWith(prefix)){
        const bytes=Uint8Array.fromBase64(f.src.slice(prefix.length));
        url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
      }
      image.onload=image.onerror=e=>{
        if(url)URL.revokeObjectURL(url);
        image.onload=image.onerror=null;
        if(e.type==='error'||!image.complete||image.naturalWidth!==f.w||image.naturalHeight!==f.h){
          reject(new Error('Unable to prepare Celia’s frame '+i));
          return;
        }
        sprites[i]=image;
        resolve();
      };
      image.src=url||f.src;
      delete f.src;
    });
  }
  const batch=48;
  for(let k=0;k<art.length;k+=batch){
    progress(Math.floor(k/art.length*100));
    await Promise.all(art.slice(k,k+batch).map((f,j)=>load(f,k+j)));
  }
  progress(100);
}
