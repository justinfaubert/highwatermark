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
  function attachments(ctx,fig,key,cx,cy,k,sil,o,scale=1,joints){
    const [sx,sy,rot,ax,ay,foot]=joints||sockets[fig][key];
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
      ctx.scale(scale,scale);ctx.drawImage(spur,-20*k,-12*k,26*k,17*k);ctx.restore();
    }
    if(o.bell){
      ctx.save();ctx.translate((sx-cx)*k,(sy-cy)*k);ctx.rotate(rot);
      ctx.scale(scale,scale);
      ctx.drawImage(shell(sil),-36*k,-26*k,54*k,49.5*k);
      ctx.restore();
      if(o.state==='toll'&&!o.wet){
        ctx.save();ctx.translate((sx-cx+37)*k,(sy-cy-1)*k);ctx.scale(-1,1);
        ctx.drawImage(shell(sil),-36*k,-26*k,54*k,49.5*k);
        ctx.restore();
      }
    }
  }
  // Registration keys for each new animation frame. Coordinates in sheet pixels:
  // pivot x/y, standing scale, head x/y, leading shoulder x/y/radians,
  // rear heel x/y/radians. The pistol sights share (.60,-.805) at release.
  const actions = {
    celiaCombat: [
      [178,262,247,183,52,169,89,0,129,246,.17],
      [522,261,243,527,62,514,97,-.24,467,244,.33],
      [852,261,242,886,63,875,94,.28,795,240,.45],
      [1220,260,248,1271,84,1257,121,.69,1123,239,.34],

      [164,538,246,219,387,202,418,.62,106,522,.36],
      [502,536,246,542,368,532,401,.45,435,520,.39],
      [854,536,245,884,345,865,378,.22,790,515,.42],
      [1215,536,244,1243,343,1239,377,.16,1152,517,.31],

      [171,803,247,177,593,157,625,.1,110,782,.44],
      [503,801,249,551,626,523,657,.43,412,780,.45],
      [824,802,247,878,640,870,670,.56,723,782,.5],
      [1204,801,248,1233,620,1215,653,.43,1115,781,.43],

      [169,1084,247,176,864,161,899,.02,123,1066,.28],
      [487,1085,247,500,864,498,892,.07,444,1066,.26],
      [855,1084,247,830,873,840,907,-.31,806,1068,.33],
      [1208,1085,247,1210,864,1197,901,.11,1165,1067,.24]
    ],
    silvioCombat: [
      [174,262,245,183,57,160,92,.11,111,245,.35],
      [525,262,244,538,59,519,86,-.16,459,241,.36],
      [857,262,244,885,64,864,90,.13,801,244,.35],
      [1219,259,248,1283,93,1265,126,.61,1128,239,.32],

      [168,535,251,207,374,170,404,.49,104,521,.2],
      [504,534,251,531,365,512,397,.32,449,518,.55],
      [863,535,244,880,334,873,363,.17,801,516,.3],
      [1234,535,250,1237,334,1239,365,.07,1168,515,.21],

      [166,802,243,171,596,150,628,.08,109,783,.33],
      [504,802,249,532,617,500,646,.43,425,781,.49],
      [829,802,246,885,626,873,656,.38,734,782,.52],
      [1203,802,248,1216,610,1192,639,.37,1144,782,.53],

      [170,1091,247,175,871,155,902,.02,117,1073,.27],
      [491,1091,248,510,870,493,903,.05,455,1073,.27],
      [860,1091,250,833,874,838,909,-.25,808,1072,.31],
      [1222,1091,248,1230,870,1212,904,.05,1170,1074,.21]
    ],
    celiaMotion: [
      [173,300,269,209,65,188,101,.52,60,244,.97],
      [500,290,270,532,66,511,104,.46,436,209,1.27],
      [803,290,269,841,65,820,100,.49,758,210,1.33],
      [1110,290,271,1151,60,1124,94,.5,1023,267,.57],

      [181,619,270,218,379,200,409,.45,58,541,1.12],
      [499,601,269,534,378,512,413,.5,443,539,1.21],
      [816,601,272,846,373,827,407,.43,763,515,1.19],
      [1111,605,278,1145,362,1124,399,.47,1062,576,.83],

      [167,926,265,196,735,176,765,.36,133,905,.23],
      [472,917,274,505,681,486,716,.38,401,881,.91],
      [772,892,268,798,678,773,711,.51,770,801,.76],
      [1081,926,271,1107,704,1085,737,.23,1075,854,1.12],

      [159,1218,271,228,1097,190,1113,.92,95,1194,1.46],
      [475,1220,267,524,1054,491,1083,.79,418,1197,.41],
      [760,1218,271,850,1053,815,1086,1.15,656,1197,.55],
      [1075,1203,266,1185,1051,1157,1077,1.1,966,1168,1.14]
    ],
    silvioMotion: [
      [178,303,275,211,59,184,91,.33,52,241,1.26],
      [497,293,272,520,56,495,90,.36,422,218,1.29],
      [795,293,272,829,56,804,92,.36,738,213,1.28],
      [1104,293,272,1142,55,1119,89,.41,1023,271,.42],

      [177,622,274,212,378,185,407,.36,47,547,1.04],
      [494,609,274,526,378,500,410,.38,447,527,1.31],
      [808,609,274,841,376,805,410,.38,745,522,1.24],
      [1112,609,282,1150,366,1127,399,.38,1039,585,.42],

      [165,922,270,199,711,165,747,.42,114,899,.38],
      [459,921,276,493,686,462,718,.44,383,884,1.08],
      [771,900,271,793,677,770,706,.36,790,817,.8],
      [1090,922,270,1111,698,1084,729,.28,1091,888,.99],

      [145,1213,271,220,1080,176,1106,.79,58,1192,.17],
      [456,1211,271,526,1036,491,1069,.87,361,1195,.39],
      [769,1212,268,858,1058,824,1082,1.06,657,1174,1.07],
      [1085,1205,268,1195,1057,1159,1084,1.17,972,1159,1.17]
    ]
  };
  for(const [name,frames] of Object.entries(actions)){
    poses[name]=frames.map(f=>f.slice(0,5));
    sockets[name]=frames.map(f=>f.slice(5));
  }
  // The gilded saber follows the actual curvature of each player's blade.
  // Entries contain the point beyond the guard, control and tip of the blade.
  const blades={
    celia:[
      [217,95,233,54,263,16], [521,26,561,27,603,55],
      [957,69,977,44,1014,17], [1314,186,1353,222,1385,258],
      [139,477,86,530,51,534], [601,449,643,451,677,449],
      [948,328,968,305,990,283], [1291,391,1321,370,1356,357],
      [187,660,226,628,271,605], [521,681,573,680,620,682],
      [960,669,1007,666,1049,668], [1303,665,1350,663,1385,664]
    ],
    silvio:[
      [197,105,219,50,249,29], [538,29,591,35,620,68],
      [956,80,992,48,1004,16], [1322,198,1354,239,1386,247],
      [115,484,71,529,51,531], [585,466,637,478,661,465],
      [965,326,994,309,1006,281], [1296,406,1347,392,1362,373],
      [231,648,275,634,291,608], [518,669,581,653,615,656],
      [976,660,1022,657,1050,659], [1308,658,1348,656,1378,657]
    ],
    celiaDive:{
      6:[376,454,403,415,433,405], 7:[884,505,970,509,998,498],
      8:[1396,554,1450,585,1490,596], 9:[284,732,361,745,403,769],
      10:[885,699,981,700,1023,697], 11:[1392,691,1440,657,1490,636]
    },
    silvioDive:{
      6:[376,453,411,406,430,400], 7:[882,510,969,516,999,503],
      8:[1406,557,1456,588,1495,600], 9:[279,740,351,753,394,778],
      10:[886,704,954,703,1010,702], 11:[1393,695,1448,654,1486,642]
    }
  };
  function edge(ctx,fig,key,cx,cy,k,progress,tint){
    const [x0,y0,m,n,x1,y1]=blades[fig][key];
    const len=Math.ceil(Math.hypot(x1-x0,y1-y0)*k);
    const shine=mod1(progress*1.32);
    ctx.save();
    ctx.translate(-cx*k,-cy*k);
    // Hand-sized pixel highlights never obscure the dark outer outline.
    for(let j=0;j<len;j++){
      const u=j/len,v=1-u;
      const x=Math.round(k*(v*v*x0+2*u*v*m+u*u*x1));
      const y=Math.round(k*(v*v*y0+2*u*v*n+u*u*y1));
      ctx.fillStyle=tint==='salt'?'#be54ff':'#ffac27';ctx.fillRect(x-1,y-1,3,3);
      ctx.fillStyle=Math.abs(shine-u)<.10?'#fff':tint==='salt'?'#f8d9ff':'#fff7a3';ctx.fillRect(x-1,y-1,2,2);
    }
    if(progress>.20&&progress<.86){
      const x=Math.round(k*x1),y=Math.round(k*y1);
      ctx.fillStyle='#ffce64';ctx.fillRect(x-3,y-1,7,3);ctx.fillRect(x-1,y-3,3,7);
      ctx.fillStyle='#fffeed';ctx.fillRect(x-4,y,9,1);ctx.fillRect(x,y-4,1,9);
    }
    ctx.restore();
  }
  // Nonuniform frame holds let the tip pause a beat at full extension.
  // The two cuts share a passing frame, with reversed arcs and guards.
  const combos=[
    [[.10,0],[.245,1],[.40,2],[.53,11],[.80,3],[.92,5],[1,7]],
    [[.205,4],[.365,5],[.49,11],[.63,2],[.83,6],[.925,0],[1,8]],
    [[.09,8],[.24,9],[.355,11],[.74,10],[.86,11],[1,8]]
  ];
  // Keep a foot on the floor through each reversal. An upward third
  // leaves that pivot deliberately as the simulation supplies the lift.
  const highCuts=[
    [[.08,0],[.19,1],[.42,2],[.64,6],[.85,0],[1,7]],
    [[.16,4],[.31,11],[.46,2],[.73,6],[.88,1],[1,0]],
    [[.16,9],[.33,11],[.54,2],[.77,6],[.9,1],[1,8]]
  ];
  const lowCuts=[
    [[.1,1],[.21,2],[.37,11],[.59,3],[.84,5],[1,4]],
    [[.14,4],[.37,5],[.55,3],[.71,11],[.86,2],[1,7]],
    [[.13,9],[.3,11],[.53,3],[.77,5],[.9,4],[1,7]]
  ];
  const finishers=[
    [[.11,4],[.19,5],[.31,11],[.46,2],[.72,6],[.83,1],[.93,0],[1,7]],
    [[.09,4],[.17,9],[.28,11],[.63,10],[.74,11],[.87,3],[.93,5],[1,7]],
    [[.1,1],[.22,2],[.32,11],[.5,3],[.69,5],[.8,4],[.92,9],[1,7]]
  ];
  function meleeFrame(o,p){
    const set=o.cut<0?highCuts:o.cut>0?lowCuts:combos;
    return step(o.finish?finishers[1+(o.cut||0)]:set[(o.combo||1)-1]||set[0],p)
  }
  const pistol=[[.305,13],[.54,14],[.685,13],[.845,12],[1,15]];
  function step(seq,p){
    for(let i=0;i<seq.length;i++)if(p<seq[i][0])return seq[i][1];
    return seq[seq.length-1][1];
  }
  const mod1=v=>v-Math.floor(v);
  // Diver registration: centre, angle to level the spine, head, shoulder,
  // heel. Nominal standing height is 352 pixels in these two sheets.
  const divers={
    celiaDive:[
      [240,106,.20,362,53,311,92,108,130],
      [750,104,.26,877,55,836,86,605,157],
      [1255,109,.18,1378,54,1340,92,1111,145],
      [229,313,.22,355,266,296,292,76,351],
      [744,308,.13,859,267,812,296,576,353],
      [1253,312,.14,1374,265,1343,299,1098,361],
      [193,512,.14,318,467,286,499,63,554],
      [692,517,.13,819,469,778,503,562,554],
      [1229,519,.11,1351,466,1313,494,1096,554],
      [208,714,.17,333,663,278,688,63,755],
      [681,716,.12,807,667,772,695,552,756],
      [1223,720,.12,1344,666,1300,702,1096,757],
      [239,915,.12,373,880,329,904,57,942],
      [751,909,.18,876,884,816,881,641,928],
      [1226,915,.17,1350,844,1322,889,1104,968]
    ],
    silvioDive:[
      [239,107,.20,357,53,304,86,100,133],
      [749,101,.26,871,51,825,86,603,151],
      [1250,110,.18,1375,53,1333,89,1112,141],
      [226,314,.22,353,266,295,299,86,354],
      [731,313,.13,855,269,804,301,579,354],
      [1250,315,.14,1372,268,1333,304,1096,360],
      [189,515,.14,313,470,274,504,59,557],
      [689,520,.13,818,471,769,503,557,559],
      [1225,520,.11,1347,473,1308,503,1089,558],
      [202,719,.17,331,669,274,691,56,753],
      [679,718,.12,806,668,759,700,549,757],
      [1219,724,.12,1342,670,1298,702,1085,759],
      [237,917,.12,370,876,324,906,54,947],
      [750,912,.18,874,886,819,889,642,935],
      [1225,917,.17,1348,845,1320,890,1093,973]
    ]
  };
  for(const [id,frames] of Object.entries(divers)){
    sockets[id]=frames.map(([, , , , ,sx,sy,ax,ay],i)=>
      [sx,sy,i===13?.98:1.18,ax,ay,i===13?1.78:1.28]);
  }
  const swimCut=[
    [[.13,11],[.33,6],[.52,7],[.78,8],[.91,9],[1,11]],
    [[.14,9],[.34,8],[.51,7],[.78,6],[.92,11],[1,9]],
    [[.21,9],[.34,7],[.74,10],[.88,7],[1,11]]
  ];
  const swimShot=[[.30,4],[.59,5],[.75,4],[1,3]];
  // A swimmer rests between kicks, stroking slowly enough to stay afloat.
  // The chest keeps moving when the player stops giving directions.
  const scull=[[.25,0],[.45,2],[.63,0],[.92,1],[1,0]];
  const crawl=[[.28,12],[.45,2],[.66,0],[.88,1],[1,2]];
  const diveRows=[0,211,393,611,799,1024];
  function drawDiver(ctx,pic,fig,sil,o,time,p,h,face){
    const k=h/352,still=Math.sin(time*2.7),turn=Math.sin(time*4.3);
    let i=0,roll=0,rise=0,recoil=0;
    switch(o.state){
      case 'dash':i=12;break;
      case 'shoot':i=step(swimShot,p);recoil=i===5?-.037:0;break;
      case 'aim':i=4;break;
      case 'attack':
        i=step(swimCut[(o.combo||1)-1]||swimCut[0],p);
        if(o.combo!==3){
          // Let the torso follow the tip on the two sweeping cuts.
          roll=(o.combo===2?-1:1)*(o.links===2?.24:.17)*Math.sin((p-.41)*5.65);
        }else if(o.finish){
          recoil=.076*Math.sin(p*Math.PI)-.036*Math.sin(p*Math.PI*2);
          roll=.12*Math.sin((p-.4)*6);
        }
        break;
      case 'hurt':i=13;roll=.12;recoil=-.035;break;
      case 'toll':
        i=p<.16?0:p<.35?13:p<.93?14:2;
        roll=p<.35?.08:-.12*Math.sin(p*Math.PI);
        break;
      case 'swim':case 'run':{
        const phase=o.finPhase??mod1(time*1.49);
        i=o.stroke>.22?0:o.stroke>.075?12:o.stroke>0?2:step(crawl,phase);roll=.047*Math.sin(phase*6.283);
        rise=.013*Math.sin((phase-.22)*6.283);
        break;
      }
      default:i=step(scull,mod1(time*.49));rise=still*.024;roll=turn*.039;
    }
    const manual=!!o.aim;
    if(manual){
      // In water there is no ground to brace against. The torso follows the
      // barrel, the feet trail the turn, then the kick straightens the legs.
      i=4;roll=0;
      if(o.state==='shoot'){
        const back=Math.sin(Math.min(1,p*1.6)*Math.PI)*Math.exp(-2.2*p);
        recoil=-back*(o.heavy?.094:.052);
        roll=-back*(o.heavy?.15:.086)
      }
    }
    let [cx,cy,slope,hx,hy]=divers[fig][i];
    // Keep the muzzle on the bullet origin through the live frame; only
    // the swimmer rotates under the weapon during a long charge.
    if(i===4){
      slope+=.016*still;
      const cs=Math.cos(slope),sn=Math.sin(slope);
      cx=(sil?990:1004)-352*(.74*cs+.04*sn);
      cy=(sil?293:288)-352*(.04*cs-.74*sn);
    }
    if(manual){
      slope=0;cx=(sil?990:1004)-352*.74;cy=sil?293:288
    }
    const angle=manual?o.angle:Math.max(-1.21,Math.min(1.21,o.angle||0));
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(Math.round(o.x),Math.round(o.y-h*.5));
    ctx.scale(face,1);ctx.rotate(angle);ctx.translate(recoil*h,rise*h);
    ctx.rotate(slope+roll);
    // The longest blade extends two pixels past its cell.
    const row=Math.floor(i/3),col=i%3;
    const x=col*512+(i===11?3:0),y=diveRows[row],w=512+(i===10?3:i===11?-3:0),b=diveRows[row+1]-y;
    // Flex around the belt. The leg stroke continues independently through
    // saber wind-up, recovery and a long held shot. The atlas still supplies
    // each hand-drawn silhouette, grip, hair, sash and every kick pose.
    const draw=()=>ctx.drawImage(pic,x,y,w,b,(x-cx)*k,(y-cy)*k,w*k,b*k);
    if((i>=3&&i<12)||i<3){
      const phase=(o.finPhase??mod1(time*1.4))*6.283;
      const px=(divers[fig][i][0]-cx-22)*k,py=(divers[fig][i][1]-cy+8)*k;
      const ebb=Math.sin(phase)*.084+.032*turn;
      const fin=ebb-(o.stroke>0?.17*Math.sin(o.stroke/.32*Math.PI):0)
         + (manual?.064*Math.sin(o.angle*2):o.state==='attack'?.1*Math.sin(p*6.283):0);
      // Overlap at the pivot keeps a continuous silhouette at pixel scale.
      ctx.save();ctx.beginPath();ctx.rect(px-3,-h,h*2,2*h);ctx.clip();draw();ctx.restore();
      ctx.save();ctx.translate(px,py);ctx.rotate(fin);ctx.translate(-px,-py);
      ctx.beginPath();ctx.rect(px-2*h,-h,h*2+3,h*2);ctx.clip();draw();
      if(o.spurs)attachments(ctx,fig,i,cx,cy,k,sil,{spurs:true},1.34);
      ctx.restore();
      if(o.bell)attachments(ctx,fig,i,cx,cy,k,sil,{bell:true},1.18)
    }else{
      draw();
      if(o.spurs||o.bell)attachments(ctx,fig,i,cx,cy,k,sil,o,1.34)
    }
    if(o.state==='idle'&&!o.wet&&(o.cork||o.knot)){
      // Painted rest poses share their anchors with the fitting mirror.
      const s=h/259;
      ctx.save();ctx.scale(s,s);
      if(o.cork)for(const d of [-1,1]){
        ctx.save();ctx.translate(d*26-3,d<0?-18:-13);ctx.rotate(.41);
        ctx.fillStyle='#064339';ctx.fillRect(-10,-9,20,8);
        ctx.fillStyle='#72f4d2';ctx.fillRect(-9,-8,18,4);
        ctx.fillStyle='#ffde7e';ctx.fillRect(4,-9,4,5);ctx.restore()
      }
      if(o.knot){
        ctx.translate(-13,-126);ctx.rotate(.43+.11*Math.sin(time*4));
        ctx.fillStyle='#137ce8';ctx.fillRect(-6,0,5,19);
        ctx.fillStyle='#8cffff';ctx.fillRect(1,-2,5,15);
        ctx.fillStyle='#c1fffb';ctx.fillRect(-5,-4,8,7)
      }
      ctx.restore()
    }
    if(o.saber&&o.state==='attack')edge(ctx,fig,i,cx,cy,k,p,o.saber);
    if(!sil){
      const r=k*(52+still*.6);
      ctx.drawImage(bubble(time),(hx-cx)*k-r,(hy-cy)*k-r,2*r,2*r);
    }
    ctx.restore();
  }
  const atlasKeys={celia:'celiaSheet',silvio:'silvioSheet',tide:'tideSheet'};
  // The widest poses extend past the regular column edge into the clear space.
  const motionColumns=[0,338,627,941,1254], originalColumns=[0,314,627,919,1254];
  function paint(ctx,img,fig,key,x,y,k){
    const row=key>>2, col=key%4;
    const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
    const cols=fig.endsWith('Motion')?motionColumns:(row===2&&fig==='silvio')?originalColumns:null;
    const l=cols?cols[col]:Math.round(col*iw/4),r=cols?cols[col+1]:Math.round((col+1)*iw/4);
    const t=Math.round(row*ih/4),b=Math.round((row+1)*ih/4);
    ctx.drawImage(img,l,t,r-l,b-t,(l-x)*k,(t-y)*k,(r-l)*k,(b-t)*k);
  }
  // The planted leg, tunic and independent gun arm share a belt and a
  // shoulder pivot. The boots keep cycling while the player fires backwards.
  const hips={
    celia:[[191,139],[511,138],[813,139],[1124,135],[193,454],[502,457],[811,455],[1123,437],[183,787],[486,756],[772,746],[1086,775]],
    silvio:[[180,143],[492,142],[806,142],[1113,143],[181,459],[498,462],[804,460],[1110,458],[180,787],[470,765],[776,751],[1090,777]]
  };
  // A blackened twin bore with brass fish scales over the breech.
  // Group each horizontal run by ink once, off the animation path.
  const shroud=(()=>{
    const ink={k:'#160e24',b:'#343054',s:'#5c6590',l:'#a9c6df',w:'#fff7d6',
      r:'#6b2f2c',o:'#aa5529',g:'#ed9b39',y:'#ffdc7e'};
    const runs=new Map();
    [
      '..kkk..............kk...',
      '.koygkkk..........kygkk.',
      '.kgwogrykkkkkkkkkkkrrrok',
      'kkgyggywslllllwwlsygbsbk',
      'kyoyogolbbbbbbbbbrgokbk',
      'kgwogyokkkkkkkkkkkroksk',
      'kogyoggbbbbbbbbbsrogkbl',
      'krgoorkkkkkkkkkkkkgoobk',
      '.kogykyolssssslwlsrookk',
      '..kogrkggogrogrogorkkk.',
      '...kkkkrrokkorkkrkk....',
      '.......kkk..kk..kk.....'
    ].forEach((row,j)=>{
      for(const m of row.matchAll(/([a-z])\1*/g)){
        if(!runs.has(m[1]))runs.set(m[1],[]);
        runs.get(m[1]).push([m.index*2-46,j*2-12,m[0].length*2])
      }
    });
    return Array.from(runs,([key,run])=>[ink[key],run])
  })();
  // A moving guard uses the same walking hips as a moving shot.
  // The facing stays on the opponent as the planted foot retreats.
  function drawStride(ctx,art,o,sil,name,h,frame,bob){
    const motion=name+'Motion',[wx,wy]=hips[name][frame];
    // Register the belt of each stride to the jacket. The sheet's jump
    // and fall cells are also safe to sample between the two footfalls.
    const belt=sil?.578:.599,ratio=h/poses[motion][frame][2];
    ctx.save();ctx.translate(0,-h*belt+bob);
    ctx.beginPath();
    const edge=sil?10:11;
    ctx.moveTo(-h,edge);ctx.lineTo(-23,edge);ctx.lineTo(-13,-3);
    ctx.lineTo(10,-3);ctx.lineTo(21,edge+5);ctx.lineTo(h,edge+5);
    ctx.lineTo(h,h);ctx.lineTo(-h,h);ctx.closePath();ctx.clip();
    paint(ctx,art[motion],motion,frame,wx,wy,ratio);
    if(o.spurs)attachments(ctx,motion,frame,wx,wy,ratio,sil,{spurs:true});
    ctx.restore()
  }
  function drawGunner(ctx,art,o,sil,name,face,h,t){
    const combat=name+'Combat',img=art[combat];
    const [cx,cy,basis,hx,hy]=poses[combat][13],k=h/basis;
    const hand=sil?532:499,shoulder=sil?906:897,tipX=sil?640:635,tipY=sil?890:887;
    const moving=Math.abs(o.vx)>43||!o.ground;
    // Ease the articulated arm down to the hip after a shot. Keep the same
    // moving legs and give a fresh shot the muzzle back on its first tick.
    const heading=Math.atan2(o.aim[1],face*o.aim[0]),lower=o.lowerGun||0;
    const turn=heading+(1.16-heading)*lower*lower*(3-2*lower);
    const recovery=o.state==='shoot'?Math.sin(Math.min(1,t*1.54)*Math.PI)*Math.exp(-1.8*t):0;
    const kick=(o.heavy?.19:.115)*recovery;
    const frame=o.ground?Math.floor(mod1(o.walk*(face*o.vx<0?-1:1)*1.84)*8):o.vy>180?11:o.vy< -320?9:10;
    const stride=moving&&o.ground?Math.sin((frame+.5)*Math.PI/2)*.014:0;
    const shift=-h*(.035*recovery+.012*Math.sin(turn)),bob=h*stride;

    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(Math.round(o.x),Math.round(o.y));ctx.scale(face,1);
    if(moving)drawStride(ctx,art,o,sil,name,h,frame,bob);
    ctx.translate(shift,bob);
    const x=(hand-cx)*k,y=(shoulder-cy)*k;
    // Re-aim at the exact muzzle even at the top of a stride. Silvio holds
    // his pistol in his far hand, so the arm passes behind the cuirass.
    const ax=h*.60*Math.cos(turn)-shift-x,ay=h*(.60*Math.sin(turn)-(o.hip?.59:.77))-bob-y;
    const length=Math.hypot(tipX-hand,tipY-shoulder);
    function arm(){
      ctx.save();ctx.translate(x,y);
      ctx.rotate(Math.atan2(ay,ax)-Math.atan2(tipY-shoulder,tipX-hand)-kick);
      ctx.scale(Math.max(.76,Math.min(1.65,Math.hypot(ax,ay)/(length*k)))-recovery*.047,1);
      ctx.scale(k,k);ctx.beginPath();
      ctx.moveTo(-10,-7);ctx.lineTo(9,-10);ctx.lineTo(25,-10);ctx.lineTo(46,-9);
      ctx.lineTo(57,-34);ctx.lineTo(156,-34);ctx.lineTo(156,18);
      ctx.lineTo(-10,18);ctx.closePath();ctx.clip();
      paint(ctx,img,combat,13,hand,shoulder,1);
      if(o.sidearm){
        // Finned brass shroud and second tube, fixed to the same muzzle
        // as the simulation. The lever closes as the spring loads.
        ctx.translate(tipX-hand,tipY-shoulder);
        const slide=Math.round(8*(o.state==='aim'?t:1-recovery));
        for(const [ink,run] of shroud){
          ctx.fillStyle=ink;
          for(const [x,y,w] of run)ctx.fillRect(x,y,w,2)
        }
        ctx.fillStyle='#29b7d4';ctx.fillRect(-28+slide,-1,7,3);
        ctx.fillStyle='#d7ffff';ctx.fillRect(-28+slide,-1,3,1)
      }
      ctx.restore()
    }
    if(sil)arm();
    ctx.save();
    if(moving){
      ctx.beginPath();ctx.rect(-h,-h*1.2,2*h,h*(sil?.665:.649));ctx.clip()
    }
    ctx.beginPath();
    ctx.moveTo(-h,-1.3*h);ctx.lineTo(x+k*(sil?14:26),-1.3*h);
    ctx.lineTo(x+k*(sil?9:21),y-11*k);ctx.lineTo(x+k*(sil?6:18),y);
    ctx.lineTo(x+k*(sil?6:18),y+17*k);
    ctx.lineTo(h,y+17*k);ctx.lineTo(h,0);ctx.lineTo(-h,0);ctx.closePath();ctx.clip();
    paint(ctx,img,combat,13,cx,cy,k);ctx.restore();
    if(!sil)arm();
    if(sil){
      const r=38*k;ctx.drawImage(bubble(o.time),(hx-cx)*k-r,(hy-cy)*k-r,2*r,2*r)
    }
    if(o.spurs&&!moving)attachments(ctx,combat,13,cx,cy,k,sil,{spurs:true});
    if(o.bell)attachments(ctx,combat,13,cx+(sil?0:8),cy-(sil?0:6),k,sil,{bell:true},.8);
    ctx.restore()
  }
  function drawFigure(ctx,art,o) {
    const sil=o.hero==='silvio', name=sil?'silvio':'celia';
    const time=o.time||0,p=o.progress||0,h=o.h||150,face=o.face<0?-1:1;
    const dive=name+'Dive';
    if(o.wet&&art[dive]?.width)return drawDiver(ctx,art[dive],dive,sil,o,time,p,h,face);
    if(o.aim&&!o.wet)return drawGunner(ctx,art,o,sil,name,face,h,p);
    const jet=o.state==='dash'&&o.wet, swimming=o.state==='swim'||jet;
    const motion=name+'Motion', combat=name+'Combat';
    let frame=0, fig=name;
    switch(o.state){
      case 'run':
        fig=motion;frame=Math.floor(mod1(time*1.84)*8);
        break;
      case 'jump':
        fig=motion;frame=o.vy < -783?8:o.vy > -174?10:9;
        break;
      case 'wall':fig=motion;frame=11;break;
      case 'fall':
        if(o.vy>551){frame=8}
        else {fig=motion;frame=o.vy<115?10:11}
        break;
      case 'land':
        fig=motion;frame=p<.42?12:p<.78?13:8;
        break;
      case 'dash':
        if(jet)frame=12;
        else {fig=motion;frame=p<.15?13:p<.36?14:p<.81?15:14}
        break;
      case "aim":
        fig=combat;frame=13;
        break;
      case 'shoot':
        fig=combat;frame=step(pistol,p);
        break;
      case 'guard':
        fig=combat;
        frame=o.blockAge<.084?(o.blockLine<0?2:o.blockLine>0?5:7):
              o.blockAge<.154?8:p<.46?9:p<.84?8:0;
        break;
      case 'attack':
        fig=combat;frame=meleeFrame(o,p);
        break;
      case 'hurt':frame=14;break;
      case 'toll':frame=15;break;
      case 'swim': {
        const phase=mod1(time*1.52);
        fig='tide';frame=(sil?12:8)+(phase<.35?0:phase<.52?1:phase<.79?2:3);
        break;
      }
      default:
        fig='tide';frame=(sil?4:0)+Math.floor(mod1(time*(o.wet ? .77 : 1.2))*4);
    }
    const pic=art[atlasKeys[fig]||fig];
    if(!pic||!pic.width)return;
    const [cx,cy,basis,hx,hy,slope]=poses[fig][frame];
    const k=h/basis;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(Math.round(o.x),Math.round(o.y-(swimming?h*.5:0)));
    ctx.scale(face,1);
    if(o.state==='guard'){
      const recoil=Math.max(0,1-o.blockAge/.17);
      if(!frame&&Math.abs(o.vx)>43){
        // Stay on the support foot. Omit the airborne run cells.
        const cycle=[1,2,5,6][Math.floor(mod1(o.walk*(face*o.vx<0?-1:1)*2.61)*4)];
        const bob=h*.014*Math.sin((cycle+.5)*Math.PI/2);
        drawStride(ctx,art,o,sil,name,h,cycle,bob);
        ctx.translate(0,bob);
        ctx.beginPath();ctx.moveTo(-h,-h*1.2);ctx.lineTo(h,-h*1.2);
        ctx.lineTo(h,-h*.603);ctx.lineTo(h*.11,-h*.603);ctx.lineTo(h*.085,-h*.535);
        ctx.lineTo(-h,-h*.535);ctx.closePath();ctx.clip()
      }
      ctx.translate(Math.round(-10*recoil),0);
      ctx.rotate(.012*Math.sin(time*3.7)-.073*recoil)
    }
    if(o.state==='attack'){
      const drive=Math.sin(p*Math.PI)-.5*Math.sin(p*Math.PI*2);
      ctx.translate(Math.round(drive*(o.finish?10:o.combo===3?5:3)),0);
    }
    if(o.state==='run'){
      // Lift between contacts, ease the new leading foot onto a ledge.
      // Offset at the soles. Never move the simulation or stretch a sprite.
      const beat=mod1(time*3.68),rise=Math.sin(beat*Math.PI);
      ctx.translate(0,-Math.round(rise*rise*3));
      if(o.land>0)ctx.rotate(.07*Math.sin(Math.PI*o.land/.098))
    }
    if(o.state==='wall'){
      // The back hand braces against the wall as the cloak lifts.
      const lean=.14+.025*Math.sin(time*9);
      const handX=sil?990:993,handY=741;
      ctx.beginPath();ctx.rect(-32,-h*1.35,h*2,h*1.75);ctx.clip();
      ctx.translate(-32-k*((handX-cx)*Math.cos(lean)-(handY-cy)*Math.sin(lean)),0);
      ctx.rotate(lean);
    }
    if(swimming)ctx.rotate((o.angle||0)+(slope||.135));
    paint(ctx,pic,fig,frame,cx,cy,k);
    if(o.state==='idle'&&!o.wet&&(o.cork||o.knot)){
      // Painted rest poses share their anchors with the fitting mirror.
      const s=h/259;
      ctx.save();ctx.scale(s,s);
      if(o.cork)for(const d of [-1,1]){
        ctx.save();ctx.translate(d*26-3,d<0?-18:-13);ctx.rotate(.41);
        ctx.fillStyle='#064339';ctx.fillRect(-10,-9,20,8);
        ctx.fillStyle='#72f4d2';ctx.fillRect(-9,-8,18,4);
        ctx.fillStyle='#ffde7e';ctx.fillRect(4,-9,4,5);ctx.restore()
      }
      if(o.knot){
        ctx.translate(-13,-126);ctx.rotate(.43+.11*Math.sin(time*4));
        ctx.fillStyle='#137ce8';ctx.fillRect(-6,0,5,19);
        ctx.fillStyle='#8cffff';ctx.fillRect(1,-2,5,15);
        ctx.fillStyle='#c1fffb';ctx.fillRect(-5,-4,8,7)
      }
      ctx.restore()
    }
    if(o.saber&&o.state==="attack")edge(ctx,name,frame,cx,cy,k,p,o.saber);
    if(!!o.wet!==sil){
      const r=k*38;
      ctx.drawImage(bubble(time),(hx-cx)*k-r,(hy-cy)*k-r,r*2,r*2);
    }
    if(o.spurs||o.bell)attachments(ctx,fig,frame,cx,cy,k,sil,o);
    ctx.restore();
  }
  drawFigure.shroud=shroud;
  drawFigure.roadGear=(ctx,cx,cy,k,sil,o,joints,time)=>{
    if(sil){
      const x=(joints[6]-cx)*k,y=(joints[7]-cy)*k,r=k*38;
      ctx.drawImage(bubble(time),x-r,y-r,r*2,r*2)
    }
    if(o.spurs||o.bell)attachments(ctx,null,0,cx,cy,k,sil,o,1,joints)
  };
  return drawFigure;
})();
