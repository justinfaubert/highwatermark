// Lake fauna. Each frame is registered to the fish's spine so the stroke
// moves its fins and jaw without making the hitbox jump between poses.
var drawFoe=(()=>{
  // Cutout x,y,width,height, spine y, signal x,y (in source pixels).
  const frames={
    pike:[
      [32,99,425,205,220,363,210], [513,125,436,202,228,852,221],
      [58,466,400,230,586,355,568],[496,511,474,144,601,875,592]
    ],
    ray:[
      [32,800,416,298,981,351,1004],[514,855,428,307,978,841,998],
      [15,1191,445,363,1363,356,1386],[506,1265,461,212,1367,864,1387]
    ],
    boss:[
      [21,94,525,316,278,490,259],[565,96,549,322,283,1054,263],
      [4,490,542,354,677,484,651],[556,490,558,369,678,1033,685],
      [4,920,542,396,1116,456,1122],[546,959,592,267,1119,1078,1104]
    ]
  };
  const cache=new WeakMap();
  function sprite(img,box,cw){
    if(!cache.has(img))cache.set(img,new Map());
    const atlas=cache.get(img);
    if(atlas.has(box))return atlas.get(box);
    const [x,y,w,h]=box,ch=Math.round(cw*h/w);
    const canvas=document.createElement('canvas');
    canvas.width=cw;canvas.height=ch;
    const c=canvas.getContext('2d');
    c.imageSmoothingQuality='high';
    c.drawImage(img,x,y,w,h,0,0,cw,ch);
    // An opaque silhouette for hit feedback. No filters in the game loop.
    const flash=document.createElement('canvas');
    flash.width=cw;flash.height=ch;
    const f=flash.getContext('2d');
    f.drawImage(canvas,0,0);
    f.globalCompositeOperation='source-in';
    f.fillStyle='#fffbe1'; f.fillRect(0,0,cw,ch);
    const value={canvas,flash};
    atlas.set(box,value);
    return value;
  }
  function glint(c,x,y,r,color,flare){
    c.save();c.translate(Math.round(x),Math.round(y));
    c.globalCompositeOperation='lighter';
    if(flare){
      const aura=c.createRadialGradient(0,0,1,0,0,r*2.6);
      aura.addColorStop(0,color+'ab');aura.addColorStop(.4,color+'4c');
      aura.addColorStop(1,color+'00');
      c.fillStyle=aura;c.fillRect(-3*r,-3*r,6*r,6*r);
    }
    const n=Math.ceil(r);
    c.fillStyle=color;
    c.fillRect(-n,-1,2*n,2);c.fillRect(-1,-n,2,2*n);
    if(flare){
      c.fillStyle='#fff7d4';
      const s=Math.ceil(r*.29);
      c.fillRect(-s,-s,2*s,2*s);
    }
    c.restore();
  }
  return function drawFoe(ctx,art,o){
    const {type='pike',x,y,face=1,time=0,phase='idle',progress=0,angle=0}=o;
    const boss=type==='boss',ray=type==='ray',w=o.w||(boss?300:ray?125:110);
    const image=art[boss?'cantor':'shoal'];
    if(!image||!image.width)return;
    const p=Math.min(1,Math.max(0,progress));
    const wind=phase==='wind',rush=phase==='rush',hurt=phase==='hurt',dead=phase==='dead';
    const cycle=Math.floor(time*(boss?4.5:ray?6:9))&3;
    let idx=(boss?[0,2,1,2]:[0,3,1,3])[cycle];
    if(wind)idx=boss?(p<.28?2:p<.68?3:4):2;
    if(rush)idx=boss?5:3;
    if(hurt||dead)idx=boss?3:2;
    const box=frames[type][idx];
    const [sx,sy,sw,sh,spine,gx,gy]=box;
    const {canvas,flash}=sprite(image,box,boss?190:ray?92:86);
    const k=w/sw,dx=Math.round(-w/2),dy=Math.round((sy-spine)*k);
    const h=Math.round(sh*k),ex=dx+(gx-sx)*k,ey=dy+(gy-sy)*k;
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));ctx.scale(face<0?-1:1,1);
    if(angle)ctx.rotate(angle);
    if(dead){ctx.globalAlpha*=1-p;ctx.rotate(p*.45)}
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(canvas,dx,dy,Math.round(w),h);
    if(hurt||dead||wind){
      ctx.save();
      ctx.globalAlpha*=(hurt||dead)?Math.pow(1-p,2)*.88:
         .035+p*p*(.14+.13*Math.cos(51*p));
      ctx.drawImage(flash,dx,dy,Math.round(w),h);
      ctx.restore();
    }
    if(!dead&&!hurt){
      const isMouth=boss&&wind&&idx>=3;
      const color=ray||isMouth&&idx===3?'#4ef4ff':'#ff991f';
      if(wind){
        const radius=(boss?6:3)+(boss?19:10)*p;
        // A tiny ring of light drawn inward as the attack charges.
        ctx.save();
        ctx.globalCompositeOperation='lighter';
        ctx.fillStyle=color;
        for(let i=0;i<(boss?12:7);i++){
          const t=(p*2+i*.37)%1,a=i*2.4+p*1.6;
          const d=(1-t)*w*.33;
          const s=t<.3?1:boss?3:2;
          ctx.fillRect(Math.round(ex+Math.cos(a)*d),Math.round(ey+Math.sin(a)*d),s,s);
        }
        ctx.restore();
        glint(ctx,ex,ey,radius*(.88+.12*Math.sin(46*p)),color,true);
      }else{
        // A quick glint between blinks keeps the amber iris visible.
        const pulse=.5+.5*Math.cos(time*5);
        if(ray||pulse>.89){
          ctx.globalAlpha*=ray ? .25 + .32*pulse : (pulse-.89)*6;
          glint(ctx,ex,ey,(ray?3:boss?2:1.5)*pulse,color,false);
        }
      }
    }
    ctx.restore();
  }
})();
