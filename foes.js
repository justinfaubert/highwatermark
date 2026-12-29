// Miramar enemy atlas. Register swim / flight poses at the spine and
// swordsmen at the soles so a change of pose never moves the hurtbox.
var drawFoe=(()=>{
  // Cutout x,y,width,height, pivot y, signal x,y, optional pivot x and
  // nominal width (in source pixels). For guards, pivot y is the floor.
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
    ],
    warden:[
      [64,8,205,345,342,238,165,181],
      [411,9,292,342,341,586,164,542],
      [774,9,276,342,341,950,162,897],
      [1122,21,301,330,341,1320,167,1266],
      [45,383,290,327,700,237,526,184],
      [406,389,275,320,699,647,518,542],
      [759,363,262,346,700,982,391,899],
      [1115,399,326,311,700,1426,548,1251],
      [10,760,364,313,1058,359,883,144],
      [374,765,349,303,1056,708,999,513],
      [729,750,275,319,1058,956,860,883],
      [1102,810,338,257,1058,1286,1018,1257]
    ],
    moth:[
      [28,6,448,457,253,410,229,251,452],
      [519,63,471,393,253,929,231,769,452],
      [1057,105,450,386,254,1439,231,1278,452],
      [28,527,450,474,770,434,785,258,452],
      [540,527,450,476,770,951,787,774,452],
      [1035,603,473,374,773,1455,792,1293,452]
    ],
    regent:[
      [0,22,554,412,243,471,183,275,562],
      [557,34,573,402,267,1062,243,842,562],
      [0,470,554,407,687,455,597,275,562],
      [556,470,576,413,691,1010,671,838,562],
      [0,898,530,441,1118,427,1078,266,562],
      [504,937,641,325,1121,1066,1088,850,590]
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
    // The Regent's antler and its neighbouring tail share a narrow column.
    if(box===frames.regent[4])c.clearRect(Math.floor(501*cw/w),Math.round((1048-y)*ch/h),cw,ch);
    if(box===frames.regent[5])c.clearRect(0,0,Math.ceil(28*cw/w),Math.round((1048-y)*ch/h));
    // An opaque silhouette for hit feedback. No filters in the game loop.
    const flash=document.createElement('canvas');
    flash.width=cw;flash.height=ch;
    const f=flash.getContext('2d');
    f.drawImage(canvas,0,0);
    f.globalCompositeOperation='source-in';
    f.fillStyle='#fffbe1'; f.fillRect(0,0,cw,ch);
    if(box.length>7){
      // Against sunlit viaducts, give the new silhouettes a one-pixel ink edge.
      const rim=document.createElement('canvas');
      rim.width=cw;rim.height=ch;
      const a=rim.getContext('2d');
      a.drawImage(canvas,0,0);
      a.globalCompositeOperation='source-in';
      a.drawImage(canvas,0,0);
      a.fillStyle='#090321de';a.fillRect(0,0,cw,ch);
      c.globalCompositeOperation='destination-over';
      c.drawImage(rim,1,0);c.drawImage(rim,-1,0);
      c.drawImage(rim,0,1);c.drawImage(rim,0,-1);
    }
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
  const sheets={pike:'shoal',ray:'shoal',boss:'cantor',warden:'warden',moth:'moth',regent:'regent'};
  const widths={pike:110,ray:125,boss:300,warden:112,moth:136,regent:355};
  const textureWidths={pike:86,ray:92,boss:190,moth:109,regent:245};
  function duelist(o,p,t){
    switch(o.phase){
      case 'dead':return p<.21?10:11;
      case 'hurt':return 10;
      case 'wind':return p<.45?5:6;
      case 'rush':return p<.19?7:p<.84?8:9;
      case 'rest':return p<.31?9:0;
      case 'guard':return 5;
    }
    const speed=Math.abs(o.vx??95);
    return speed<9?0:1+(Math.floor(t*Math.min(10,Math.max(5,speed/16)))&3);
  }
  // A small baked plate per colourway. Avoid readback so the unpacked
  // game still runs from disk. Only the cutout gets the reflected light.
  const enamelCache=new WeakMap();
  function enamel(base,livery){
    if(!enamelCache.has(base))enamelCache.set(base,[]);
    const plates=enamelCache.get(base);
    if(plates[livery])return plates[livery];
    const plate=document.createElement('canvas');
    plate.width=base.width;plate.height=base.height;
    const c=plate.getContext('2d'),verdigris=livery===1;
    c.filter=verdigris?'hue-rotate(142deg) saturate(1.28)':'hue-rotate(-66deg) saturate(1.18)';
    c.drawImage(base,0,0);
    c.filter='none';c.globalCompositeOperation='source-atop';
    const wash=c.createLinearGradient(0,0,plate.width*.35,plate.height);
    wash.addColorStop(0,verdigris?'#abffed42':'#ffecd641');
    wash.addColorStop(.4,verdigris?'#16789729':'#d64e8521');
    wash.addColorStop(1,verdigris?'#10276050':'#39165044');
    c.fillStyle=wash;c.fillRect(0,0,plate.width,plate.height);
    return plates[livery]=plate
  }
  return function drawFoe(ctx,art,o){
    const {type='pike',x,y,face=1,time=0,phase='idle',progress=0,angle=0}=o;
    const guard=type==='warden',moth=type==='moth',regent=type==='regent';
    const boss=type==='boss'||regent,ray=type==='ray',w=o.w||widths[type];
    const image=art[sheets[type]];
    if(!image||!image.width)return;
    const p=Math.min(1,Math.max(0,progress));
    const wind=phase==='wind',rush=phase==='rush',hurt=phase==='hurt',dead=phase==='dead';
    const cycle=Math.floor(time*(regent?1.8:boss?4.5:moth?11:ray?6:9))&3;
    let idx;
    if(guard)idx=duelist(o,p,time);
    else if(moth){
      idx=[0,1,2,1][cycle];
      if(wind)idx=p<.38?3:4;
      if(rush||phase==='rest'&&p<.16)idx=5;
      if(hurt||dead)idx=2;
    }else{
      idx=(regent?[0,1,0,2]:boss?[0,2,1,2]:[0,3,1,3])[cycle];
      if(wind)idx=boss?(p<.28?2:p<.68?3:4):2;
      if(rush)idx=boss?5:3;
      if(hurt||dead)idx=boss?3:2;
    }
    const box=frames[type][idx];
    const [sx,sy,sw,sh,spine,gx,gy,cx=sx+sw*.5,unit=sw]=box;
    const {canvas,flash}=sprite(image,box,guard?Math.round(sw*.4):textureWidths[type]);
    const k=guard?(o.h||160)/320:w/unit;
    const dx=Math.round((sx-cx)*k),dy=Math.round((sy-spine+(guard?160:0))*k);
    const dw=Math.round(sw*k),h=Math.round(sh*k),ex=dx+(gx-sx)*k,ey=dy+(gy-sy)*k;
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));ctx.scale(face<0?-1:1,1);
    if(angle&&!guard)ctx.rotate(angle);
    if(dead){ctx.globalAlpha*=1-p;if(!guard)ctx.rotate(p*.45)}
    if(guard){
      ctx.fillStyle='#08062181';ctx.beginPath();
      ctx.ellipse(0,160*k,rush?58:38,6,0,0,2*Math.PI);ctx.fill();
    }
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(o.livery&&!boss?enamel(canvas,o.livery):canvas,dx,dy,dw,h);
    if(guard&&o.livery&&idx<6&&!dead&&!hurt){
      // The same shield bosses are used for every stride.
      const bands=o.livery===1?2:3;
      ctx.fillStyle=o.livery===1?'#daffff':'#ffdfa7';
      for(let j=0;j<bands;j++)ctx.fillRect(Math.round(ex+5*(j-(bands-1)*.5)),Math.round(ey-4),2,8)
    }
    if(hurt||dead||wind){
      ctx.save();
      ctx.globalAlpha*=(hurt||dead)?Math.pow(1-p,2)*.88:
         .024+p*p*(.083+.073*Math.cos(51*p));
      ctx.drawImage(flash,dx,dy,dw,h);
      ctx.restore();
    }
    if(!dead&&!hurt){
      const isMouth=boss&&wind&&idx>=3;
      const color=moth?'#ff285c':regent?'#ff861d':guard?'#ffcd51':ray||isMouth&&idx===3?'#4ef4ff':'#ff991f';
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
      }else if(guard&&rush){
        // Follow the moving sword point, then let the gleam die off.
        glint(ctx,ex,ey,3+6*(1-p),'#ffec99',true);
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
