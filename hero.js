/* Miramar character atlas. The planted foot and the chest register each pose.
   Swimming frames also specify an angle to level the swimmer in still water. */
var drawHero = (() => {
  const poses = {
    // pivotX, pivotY, standing height, skullX, skullY
    celia: [
      [181,287,253,183,53], [488,283,251,494,60],
      [788,283,249,810,65], [1107,285,257,1131,63],
      [178,598,250,204,378], [481,596,245,509,378],
      [789,600,256,824,372], [1100,589,258,1125,348],
      [164,908,250,165,689], [464,896,250,534,755],
      [765,907,234,768,700], [1052,901,245,1095,739],
      [168,1104,239,231,1070], [478,1110,233,543,1063],
      [783,1217,246,738,1002], [1102,1226,257,1084,987]
    ],
    silvio: [
      [178,292,262,182,47], [491,288,261,491,50],
      [796,287,260,813,54], [1098,286,265,1136,59],
      [173,602,263,206,372], [487,594,253,512,371],
      [790,601,260,811,370], [1094,598,263,1122,349],
      [179,899,257,180,676], [456,887,252,522,733],
      [764,905,237,776,704], [1056,893,253,1091,719],
      [157,1097,236,209,1056], [465,1102,249,553,1051],
      [790,1212,247,735,999], [1101,1219,253,1092,983]
    ],
    tide: [
      [182,291,261,183,52], [495,291,261,496,52],
      [809,291,261,810,52], [1123,291,261,1124,52],
      [184,625,279,180,365], [497,625,279,493,365],
      [811,625,279,807,365], [1125,625,279,1121,365],
      [159,803,253,228,754,.22], [485,803,253,560,757,.20],
      [802,798,253,872,743,.36], [1106,805,253,1170,754,.28],
      [170,1108,266,234,1065,.23], [496,1106,266,569,1063,.27],
      [803,1096,266,870,1041,.44], [1104,1095,266,1172,1051,.32]
    ]
  };
  // Pixel art glass. Keep a thin, broken rim so the player's profile stays visible.
  const glass = [];
  function bubble(t){
    const key = ((t*7|0)%16+16)%16;
    if(glass[key])return glass[key];
    const size=45, c=document.createElement('canvas');
    c.width=c.height=size;
    const d=c.getContext('2d');
    const dot=(x,y,color)=>{d.fillStyle=color;d.fillRect(22+x,22+y,1,1)};
    for(let y=-21;y<=21;y++) for(let x=-21;x<=21;x++) {
      let r=Math.hypot(x,y);
      if (r>21.1)continue;
      if (r>20.08) dot(x,y, x+y<-9?'#e6ffff':'#92daffba');
      else if(r>18.8)dot(x,y, x+y<-9?'#9be1ffcc':'#98ceff44');
      else if(r>17)dot(x,y,'#8edafd30');
      else if(x+y<-8)dot(x,y,'#a2ecff18');
      if(x<0 && y<-8 && -18<x && x<-6 && r<17.95 && r>15.2)
         dot(x,y,x<-8 && x>-14?'#faffff':'#cefbffc8');
      if(y>9 && x>4 && x<12 && r>15.7 && r<17.4)dot(x,y,'#d1fbfff2');
    }
    const a=14-key,b=11+(key%4<2?0:1);
    dot(b,a,'#caf4ffe0');dot(b-1,a-1,'#fff');dot(15,3-key,'#fafcffb0');
    dot(-4,-16,'#fff');dot(-16,-5,'#efffff');dot(9,-15,'#d5f8ff');
    return glass[key]=c;
  }
  // Attachments are registered at individual shoulder and heel joints in atlas space.
  // Angles follow the bone when a swimmer turns or a boot leaves the ground.
  const sockets={
    celia:[
      [170,84,0,146,269,0], [477,90,.15,424,265,.45],
      [788,101,.29,770,267,.16], [1100,97,.37,1019,251,.96],
      [177,413,.48,62,544,.97], [484,410,.42,423,579,.14],
      [803,404,.26,746,577,.26], [1110,381,.38,1058,560,.98],
      [144,722,.15,149,880,.85], [502,780,.95,360,882,.25],
      [749,722,.01,711,888,.12], [1071,761,.5,953,884,.14],
      [201,1097,1.2,42,1104,1.13], [510,1086,1.05,403,1134,1.42],
      [751,1034,-.36,751,1196,.37], [1090,1026,-.07,1051,1207,.08]
    ],
    silvio:[
      [161,82,0,144,272,0], [478,86,.1,413,268,.22],
      [792,89,.21,771,268,.15], [1113,87,.33,1010,250,.94],
      [183,406,.43,57,543,.96], [488,409,.37,459,579,.12],
      [791,400,.23,733,576,.19], [1101,383,.34,1045,565,.97],
      [164,709,.1,149,865,1.02], [490,756,.80,346,865,1.04],
      [759,731,-.06,682,887,.25], [1077,752,.55,952,876,.19],
      [183,1082,1.2,50,1115,1.09], [521,1075,1.05,376,1121,1.2],
      [749,1024,-.34,724,1189,.32], [1091,1016,-.04,1049,1196,.11]
    ],
    tide:[
      [172,87,0,151,271,0], [485,87,0,464,271,0],
      [798,87,0,777,271,0], [1112,87,0,1091,271,0],
      [163,405,0,147,604,0], [476,405,0,460,604,0],
      [790,405,0,774,604,0], [1104,405,0,1088,604,0],
      [200,788,1.15,42,816,1.1], [524,783,1.23,376,815,1.1],
      [844,775,1.12,697,838,1.1], [1141,784,1.08,985,833,1.1],
      [199,1096,1.17,44,1134,1.08], [535,1083,1.13,382,1138,1.15],
      [839,1071,.96,703,1127,1.77], [1138,1082,1.1,986,1155,1]
    ]
  };
  // Small hand-pixelled armature pieces use sea glass and pearl set in brass.
  function tiny(rows,palette){
    const c=document.createElement('canvas');c.width=Math.max(...rows.map(r=>r.length));c.height=rows.length;
    const d=c.getContext('2d');
    for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
      const tint=palette[rows[y][x]];
      if(tint){d.fillStyle=tint;d.fillRect(x,y,1,1)}
    }
    return c;
  }
  const shells=[];
  function shell(sil){
    const s=+sil;
    if(shells[s])return shells[s];
    const gold=['#130c23','#582437','#b26428','#eba235','#ffd866','#fffdb2','#ffffff'];
    const silver=['#130c23','#322357','#7256a7','#b99adf','#dbcfea','#edfcff','#ffffff'];
    return shells[s]=tiny([
      '    #######',
      '  ##5WWWW5543###',
      ' #5W4433345W5543##',
      ' #W32b22233345WW53#',
      '#5W2b434522333345W53#',
      '#553b3554523334534W53#',
      '#4W32b35545233445345W3#',
      '#45W42b3544523344534W5#',
      '#34WW42b3454523344535W3#',
      '#24W5W42b354452333453W5#',
      ' #25W4W43b354452333454W#',
      ' #235W4WW43b4544333444W#',
      '  #235W55WW43334433#45W#',
      '  #b335WW554WW333##W##5#',
      '   #b2335WWW5554#WTTCB#',
      '    #b223455WW44#TCCCB#',
      '     #bb23345544#CCBBB#',
      '      ##bb3334543#BBB#',
      '        ##bb233334###',
      '          ##bb23342#',
      '            ##bb22#',
      '              ####'
    ],Object.assign(Object.fromEntries([...('#b2345W')].map((v,i)=>[v,(s?silver:gold)[i]])),{
      T:'#b3ffff',C:'#0be6f0',B:'#005899'
    }));
  }
  let spur;
  function attachments(ctx,fig,key,cx,cy,k,sil,o){
    const [sx,sy,rot,ax,ay,foot]=sockets[fig][key];
    if(o.spurs){
      if(!spur)spur=tiny([
        'W*',
        ' *W+*',
        '  C*WW+*',
        '   UCW+W***',
        ' *W*+CC*Wg#',
        '   W++CCgWg#',
        '     CUgWg#',
        '        #'
      ],{W:'#fffeec','*':'#a9f9ff','+':'#45ddfb',C:'#0688de',U:'#0a4595',g:'#ed982c','#':'#48284d'});
      ctx.save();ctx.translate((ax-cx)*k,(ay-cy)*k);ctx.rotate(foot);
      ctx.drawImage(spur,-20*k,-12*k,26*k,17*k);ctx.restore();
    }
    if(o.bell){
      ctx.save();ctx.translate((sx-cx)*k,(sy-cy)*k);ctx.rotate(rot);
      ctx.drawImage(shell(sil),-36*k,-26*k,54*k,49.5*k);
      ctx.restore();
      if(o.state==='toll'){
        ctx.save();ctx.translate((sx-cx+37)*k,(sy-cy-1)*k);ctx.scale(-1,1);
        ctx.drawImage(shell(sil),-36*k,-26*k,54*k,49.5*k);
        ctx.restore();
      }
    }
  }
  const mod1=v=>v-Math.floor(v);
  return function drawHero(ctx,art,o) {
    const sil=o.hero==='silvio', name=sil?'silvio':'celia', pic=art[name+'Sheet'];
    if(!pic||!pic.width)return;
    const time=o.time||0,p=o.progress||0,h=o.h||150;
    let frame=0;
    const jet=o.state==='dash'&&o.wet;
    const swimming=o.state==='swim'||jet;
    switch(o.state){
      case 'run': frame=1+Math.floor(mod1(time*2.3)*6);break;
      case 'jump':frame=7;break;
      case 'fall':frame=8;break;
      case 'dash':frame=jet?12:9;break;
      case 'attack':frame=p<.21?10:p<.82?11:0;break;
      case 'swim':frame=mod1(time*1.55)<.68?12:13;break;
      case 'hurt':frame=14;break;
      case 'toll':frame=15;break;
    }
    const tide=art.tideSheet&&art.tideSheet.width&&(o.state==='swim'||frame===0);
    if(tide){
      const phase=mod1(time*(swimming ? 1.52 : o.wet ? .77 : 1.20));
      const key=swimming?(phase<.38?0:phase<.52?1:phase<.78?2:3):Math.floor(phase*4);
      frame=(swimming?8:0)+(sil?4:0)+key;
    }
    const [cx,cy,basis,hx,hy,slope]=poses[tide?'tide':name][frame];
    const k=h/basis, face=o.face<0?-1:1;
    let sx=Math.round((frame%4)*313.5),sy=Math.round((frame>>2)*313.5);
    // The front boot of Silvio's lunge extends two pixels into the previous cell.
    if(!tide&&frame===11)sx=919;
    const sw=tide?313:frame===10?286:frame===11?335:313;
    const targetY=o.y-(swimming?h*.5:0);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(Math.round(o.x),Math.round(targetY));
    ctx.scale(face,1);
    if(swimming)ctx.rotate((o.angle||0)+(slope||(frame===12 ? .135 : .37)));
    ctx.drawImage(tide?art.tideSheet:pic,sx,sy,sw,313,(sx-cx)*k,(sy-cy)*k,sw*k,313*k);
    if(!!o.wet!==sil){
      const r=k*38;
      ctx.drawImage(bubble(time),(hx-cx)*k-r,(hy-cy)*k-r,r*2,r*2);
    }
    if(o.spurs||o.bell)attachments(ctx,tide?'tide':name,frame,cx,cy,k,sil,o);
    ctx.restore();
  };
})();
