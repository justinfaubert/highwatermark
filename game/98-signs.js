// Santa Liria. A tradesperson, their door and what they make can carry
// the same mark. Each stamp is small enough to read on a 720-line display.
const streetEnamel={
 lamp:[
  '......yg','.....w..g','.....g..o','......fg','....gyfygo','..ywyggggggo',
  '...ogrrrroo','...yrfyfrgy','...yfywyfgy','...yfwwwfgy','...gfwfwfgg',
  '...ogyfygoo','..yfyggggggo','....oygyo','......fg'
 ],
 bread:[
  '..........fyy','........fyowfy','......wyyggyfyg','....fwygoyyyyyg',
  '..fwgyyfggyyygo','.fyyogyfyggyyo','fwyyggyfyyggoo','fffyyogygyggo',
  'yfyygyyggoo','gyfyygggo','ogyyggo','.ogoo'
 ],
 rose:[
  '.....ppprr','...nrpwnpprpp','..nwpprrrpprpp','.pnrrnpmnpprrpp',
  '.nnprnrnrrppmrp','ppnpprrnprpmmrp','rprnpprrprmmrp','.rpnppppmmrprr',
  '..mrpnrrrppmr','..l.mrrrrrm..t','..lt..mmmg.lt','.eltta..ytlte',
  '...eelt.lee','.....a.l','......l'
 ],
 cat:[
  '.g..........g','.fg........gf','.yog.fygyg.gf','.gnoygogogyog',
  '.ogfyygygyygo','ogggfogogogggo','.fgklltggllkgf','.yooykgwggkoo',
  'gfyggfwprwygfy','..wwfoymyofww','.gooyyffyyyoog','..ogywfffygo',
  '....ogfygo','......yy'
 ],
 orange:[
  '.......og..lllt','...lt..g.lltte','..ttttagltte','....aeege',
  '...yyfygyyy','..yfffyygyyg','.yfwwfyfyyygg','.yfwyyfyyyygg',
  '.yfyyyyyyygyg','.yyyyyyyygygo','.gyyyyfyygggo','..gggyyygggo',
  '...oggggggo','.....oooo'
 ],
 bowl:[
  '...c...a','..t...t...c','...c...c...t','....a...t.a','.fyyyyffffyy',
  'wwycggrrgyywc','ctwfffffffcct','abbcaccccabba','tcbbwwawwbbct',
  '.atcaawaatca','..atcwwccta','...taaaabb','...ffyyggg'
 ],
 jar:[
  '.....fyg','....cyyyc','..cccwwwcccb','..tbbaabbbaa','...cwacwaba',
  '..wctccccatb','.wcwttataatab','.wctbttcttabb','.ccbwfbfybcba',
  '.tcbbfffgbbca','.atcbafgbbcta','.baacccccatbb','..baaattabbk','...wwccctbb'
 ],
 shell:[
  '....cg..wf','..wfcgyfcfyfw','.fcwwffccbctfc','wccatcyfcawctcc','cctctybfbyctccs',
  'fwcctcbfbytcwfg','gyfatbyfybtcfyg','.gyccbyfybcffg','..yycbyfybcfg','...gggyfyggg',
  '.....oyfyog','....wfgygyfg','...yfgoooogyg'
 ],
 fish:[
  '......tlt..','.....cctbbb','.....tbbba','.w..wwccctta','.ctcccwctccct',
  '..tttctctctkyt','...aatctcttwttc','...ttattttaaaa','..tacaataaaab',
  '.ctbb..tabb','.ab.....ab'
 ],
 key:[
  '..........fyy','.........fgyyg','........yg..fy','........fg..yg',
  '.........yfygg','.......wfxggg','......wyg.o','.....wyg',
  '....wyg','...wyfgg','..wygyygo','.wygy..g','fygyg','gg..o'
 ],
 door:[
  '.....ffffy','...fygggggyg','..yggttttagg','.ygtttccttabg',
  '.ygtaaccaatbg','.ygcaaccaatbg','.ygcaattbatbg','.ygcaawfgatbg',
  '.ygtabyygbabg','.ygtaattbabgg','.ygtaattbatbg','.ygtabbabbbgg',
  '.gyyygggyyggg','fwwffyyyyyygggo'
 ],
 stair:[
  '.........fyygg','.........cbbba','.........tbbb','......wwccc',
  '......ccabb','......cab','...wwcct','...cttb','...taa',
  'ffyyyyg','cccttaa','taaaabb','bbaabbb'
 ],
 bell:[
  '.....fy','....g..y','.....yf','...yfyygg','..yfwwfgyg','..yfyyggyg',
  '..gfyygggo','..gfyygggo','.yffyyggggo','ffwwfffyyygg','gggoooooooog',
  '..ooyyygoo','....fygo'
 ],
 sail:[
  '..........pppp','.........gf','........wfg','.......wfyg',
  '.....wwffyg','....wwfycgg','..wwwffycgg','.fwffyyyggg',
  '....oooooog..g','yygggggyyyyygo','.ooyyyyyyggo','..oooooooggo',
  '...ttacctta','.accta...acccc'
 ],
 moon:[
  '.....ttcw','...tcwtt','..twww','..cwcc....y','.cwwc.....f',
  '.twwc...fywff','.twwc.....f','.twwc.....g','.atcw','..tcww',
  '..atcww....c','...atccwwcc','.....atcct'
 ],
 coil:[
  '....wwcctt','..wwccaattab','.cctaafyaabb','.taafyyogba','tbaafyggg..aa',
  't..fyyyygg..a','a.yyggfffyo.a','a...ggfyg..at','aa...yyg.aaba',
  '.ab.yyg.ttba','.baaygaccta','..bagtccaa','...gtabb'
 ],
 paper:[
  '....ffffffffff','...ffwccccccfy','...fwcccccwfg','...gyyyyyyyo',
  '...fwwwwwwyg','...fgooofwyo','...fwfffffyo','...foooofyyo',
  '..ywwffffyyo','..yfwwprrpyo','..ffgyrrmygo','.yyggyygpyo','oooogo.r.p'
 ],
 shears:[
  '.w...........w','.cc.........tc','..ct.......ta','..wct.....tt',
  '...cct...tta','....ttt.ttb','.....ttytb','......tft',
  '.....yybgy','..ffyg...oyyg','.yf..yg..yg.yg','.yg..fg..yg.fg',
  '.gg..yo..go.yo','..yygg....yyg'
 ],
 sand:[
  'ffwwffffyyygg','gggggggggggoo','.tcca....ata','.tacggyyyata',
  '..tcyfyygta','...ctffgta','....ctyta','.....cya',
  '....ctyca','...ct.y.ca','..ct..y..ta','.tt..ffyg.ta',
  '.ttfyyfyygta','ffwwffffyyygg','gggggggggggoo'
 ],
 wheel:[
  '.......y','...gfyyfwyyg','..yfgggggggyg','.yfgf..y..gyyg','.yg..y.y.y..yg',
  '.yg...fyg...yo','.yy..gfygg..yo','ffyygfwyfgyyyyg','.fy..yyyg...go',
  '.yg..gyyyg..go','.yg.g..g..g.go','.oggy..g..yggg','..ogygggggygo','...ggygygggo','.......g'
 ],
 eye:[
  '.....cyyyyyc','...ccttattttcc','..cctbbbabbtttc','.cwwbbtlltabtcc',
  'fwcwbtwllltbtcw','..wwbllklltbcw','...wtallltatc','....ccaaabbt',
  '.....ctttta','.......ta'
 ]
};
const streetGlaze={
 k:'#130a2b',w:'#fffdea',f:'#ffe799',y:'#ffbe47',g:'#df7735',o:'#812f32',
 n:'#ffcbac',p:'#ff6367',r:'#e7234e',m:'#831045',l:'#aff670',e:'#287358',
 c:'#b5f6ff',t:'#49cfe1',a:'#2375b7',b:'#123e94'
};
const streetStamps={
 kettleMan:'jar',kettleHaul:'coil',lateSet:'shell',amadeo:'shell',hotTap:'jar',kettleLine:'bread',lidia:'rose',inspector:'wheel',letterHatch:'felt',
 regulars:'eye',weighSalt:'wheel',bathStair:'stair',privateRoom:'key',freightGate:'coil',
 proofDoor:'eye',proofLine:'coil',roque:'shell',divingBell:'fish',
 paz:'lamp',homePaz:'lamp',wick:'lamp',signalLamp:'lamp',belen:'rose',yardDoor:'rose',
 yardRose:'rose',rose:'cream',rosa:'shuttle',wash:'shuttle',washingDay:'shuttle',
 whistle:'cat',cat:'cat',cats:'cat',tree:'orange',peel:'orange',waitHome:'sand',
 rest:'moon',blueView:'eye',balcony:'eye',yardSea:'eye',yardFish:'fish',nets:'fish',
 nico:'fish',yardTools:'shears',inez:'shears',blueJar:'jar',cup:'jar',
 grate:'orange',blueGlass:'cream',sketch:'sail',chair:'bowl',eat:'bowl',alma:'bowl',mara:'bowl',stove:'bowl',bowls:'bowl',
 arsenalStair:'sail',sail:'sail',coil:'coil',baker:'bread',berta:'bread',lido:'shell',teo:'shell',luna:'moon',homeDoor:'moon',
 redDoor:'moon',lodging:'key',blueDoor:'door',redGate:'red',clock:'wheel',brake:'wheel',
 lineBrake:'wheel',whistleBell:'bell',bell:'bell',ferry:'sail',return:'sail',loft:'sail',
 fortPier:'sail',baltasar:'sail',shoes:'felt',nera:'felt',tesa:'bell',soundDoor:'stair',
 stair:'stair',underpass:'stair',line:'stair',returnRoad:'stair',backStair:'stair',
 eastCage:'key',freight:'key',lift:'key',nightCage:'key',fulling:'door',washing:'door',
 highStair:'stair',lowStair:'stair',cage:'key',hoist:'wheel',feed:'coil',coldRoom:'felt',
 paperBird:'paper',flats:'felt',pulley:'wheel',tinBoat:'sail',saint:'moon',tiles:'sail',
 amp:'coil',relayDoor:'door',switchDesk:'coil',powerBox:'coil',viewScope:'eye'
};
function streetStamp(id){
 if(streetStamps[id])return streetStamps[id];
 if(/relay|switch|power|spark|cable|fuse|light|coil|line|feed|wire/i.test(id))return 'coil';
 if(/door|entrance|exit|gate/i.test(id))return 'door';
 if(/stair|climb|steps|ladder|height/i.test(id))return 'stair';
 if(/lift|lever|wheel|brake/i.test(id))return 'wheel';
 return 'paper'
}
function paintStamp(id,x,y){
 if(id==='felt'){saltIcon('felt',x,y,.88);return}
 if(id==='shuttle'){wardrobeTile('shuttle',x,y);return}
 const palette=id==='red'?{a:'r',c:'n',t:'p',b:'m'}:id==='cream'?{n:'w',p:'f',r:'y',m:'g'}:{};
 const rows=streetEnamel[id==='red'?'door':id==='cream'?'rose':id];
 const u=x-Math.max(...rows.map(row=>row.length)),v=y-rows.length;
 for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].length;j++){
   const ch=rows[i][j];if(ch==='.')continue;
   g.fillStyle=streetGlaze[palette[ch]||ch];g.fillRect(u+j*2,v+i*2,2,2)
 }
}

// Stepped brasswork on a narrow strip of blue glass. Raise the rim against
// a bright sky as well as the dark side of a door. All edges on whole pixels.
function lacquerStrip(x,y,w,h,lit=true){
 const half=h/2;
 g.save();g.translate(x,y);
 const brass=ormolu(-half,h);
 function cut(n,fill){
   const r=half-n;
   g.fillStyle=fill;
   g.fillRect(9+n,-r,w-18-n*2,h-n*2);
   for(let i=0;i<3;i++)g.fillRect(6+n-3*i,-r+3+i*3,w-2*(6+n-3*i),2*(r-3-i*3))
 }
 g.translate(0,3);cut(-2,'#09051eb9');g.translate(0,-3);
 cut(-2,'#130824');cut(0,brass);cut(2,'#602447');cut(3,lit?'#ffbd58':'#987768');
 cut(4,enamel(-half+4,h-8,lit?['#3867a0','#142b62','#0a1941','#0a1438','#1b2858','#2a426d']:['#202344','#090e28','#13182f']));
 for(const side of [1,-1]){
   const t=side<0?-half+5:half-6;
   g.fillStyle=side<0?'#92caf491':'#8293db77';
   g.fillRect(14,t,w-28,1);
   for(let i=0;i<8;i++){
     const u=10+4*i;
     g.fillRect(u,t-side*2,2,1);g.fillRect(w-2-u,t-side*2,2,1)
   }
 }
 g.restore()
}
function streetCameo(id,x,y){
 g.save();g.translate(x,y);
 // Perforations in the rim and three little fans on the crown.
 for(let d of [1,-1]){
   g.save();g.scale(1,d);
   for(const i of [-1,0,1]){
     const u=i*9,v=i?-25:-28;
     poly([[u-5,v+8],[u-2,v-2],[u,v-4],[u+2,v-2],[u+5,v+8]],'#100922');
     poly([[u-3,v+5],[u,v-2],[u+3,v+5]],'#ffbd57');
     line(u,v,u,v+4,i?'#c8613a':'#ffffba',2)
   }
   g.restore()
 }
 for(const [r,c] of [[26,'#0b081f'],[24,ormolu(-24,48)],[22,'#6d2a3d'],[20,ormolu(-20,40)],[19,'#050e26'],[17,enamel(-17,34,['#18335c','#081939','#1b4e65'])]]){
   g.fillStyle=c;
   for(let j=-r;j<r;j+=2){
     const span=Math.round(Math.sqrt(r*r-(j+1)**2));g.fillRect(-span,j,span*2,2)
   }
 }
 for(let i=0;i<32;i++){
   const t=rad*i/32;
   g.fillStyle=i%2?'#eea346':'#ffefbc';
   g.fillRect(Math.round(Math.cos(t)*21)-1,Math.round(Math.sin(t)*21)-1,2,2)
 }
 paintStamp(id,0,0);g.restore()
}
function streetLabel(name,x,y,k=2,color=cream){
 // Keep accents on local names, including Belén. The status font has
 // separate capitals, so add the accent in the air above the cap height.
 const plain=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 pix(plain,x,y,k,color,'left');
 g.fillStyle=color;
 for(const [i,letter] of [...name].entries())if(/[áéíóú]/i.test(letter)){
   g.fillRect(x+(i*6+3)*k,y-3*k,k,k);
   g.fillRect(x+(i*6+2)*k,y-2*k,k,k)
 }
}
function enamelSign(id,label,x,y,key){
 const touch=key==='USE',button=touch?48:27,chars=12*label.length-2;
 const w=streetSignWidth(label,key);
 g.save();g.translate(Math.round(x),Math.round(y));g.imageSmoothingEnabled=false;
 lacquerStrip(23,0,w-23,38);
 // Ivory letters have a warm reflection from the bottom edge.
 streetLabel(label,58,-7,2,enamel(-7,14,['#fdfdea','#fffbcf','#ffd696']));
 const u=58+chars+13;
 for(const [n,color] of [[-2,'#040922'],[0,ormolu(-13,26)],[2,'#693346'],[3,enamel(-11,21,['#fff9c7','#ffd979','#ec8f32'])]]){
   g.fillStyle=color;
   g.fillRect(u+n,-10+n,button-2*n,20-2*n);
   g.fillRect(u+3+n,-13+n,button-6-2*n,26-2*n)
 }
 pix(key,u+button/2,-7,2,'#200f38','center',false);
 streetCameo(id,26,0);g.restore()
}
function streetSignWidth(label,key){return 12*label.length+(key==='USE'?128:107)}
function nameOnGlass(z,id){
 const key=wasTouch?'USE':controller?'Y':'E',w=streetSignWidth(z.n,key);
 const left=leftEdge(),top=scrollYpx,right=left+frameWidth();
 if(nearView.available()){
   const {z:scale,dx,dy}=nearView.lens();
   if(scale>1){
     const sx=clamp(z.x*scale+dx-w/2,12,frameWidth()-w-12);
     const sy=clamp(hero.y*scale+dy-180*scale-39,90,612);
     g.save();g.translate((sx-dx)/scale,(sy-dy)/scale);g.scale(1/scale,1/scale);
     enamelSign(id,z.n,0,0,key);g.restore();return
   }
 }
 const bottom=Math.min(z.y+65,hero.y);
 const high=['rose','sketch','yardTools','yardFish','wick','switchDesk','powerBox'].includes(z.tag);
 let x=z.x-w/2,y=bottom-(high?282:224)-150*(freight.lens()-1);
 // Give a high ledge room for a standing figure, the status bar and
 // a discovery notice. Avoid covering the face when the sky runs out.
 const need=(toastTime>0||noticeTime>0)&&abs(z.x-left-frameWidth()/2)<270?220:111;
 const above=y>=top+need;
 if(!above){
   x=hero.x-left<frameWidth()/2?hero.x+84:hero.x-w-84;
   y=Math.max(top+need,bottom-78)
 }
 x=clamp(Math.round(x),left+12,right-12-w);y=clamp(Math.round(y),top+82,top+631);
 if(above){
   const u=Math.round(clamp(z.x,x+48,x+w-27));
   poly([[u-10,y+18],[u,y+32],[u+10,y+18]],'#0b071f');
   poly([[u-7,y+17],[u,y+28],[u+7,y+17]],'#ffc958');
   poly([[u-4,y+18],[u,y+23],[u+4,y+18]],'#994536')
 }
 enamelSign(id,z.n,x,y,key)
}

// The moon sign is bolted to the post where the two stairs part.
function moonMosaic(x,y){
 g.save();g.translate(x,y);
 for(const [n,col] of [[-2,'#211037'],[0,ormolu(-17,34)],[2,'#28529b'],[3,'#a2e6f5'],[4,'#163477']]){
   g.fillStyle=col;g.fillRect(-17+n,-17+n,34-2*n,34-2*n)
 }
 g.scale(.75,.75);paintStamp('moon',0,0);g.restore()
}
function brassGleam(x,y,k,phase){
 const v=.5+.5*Math.cos(T*2.4+phase);
 shine(x,y,k*(19+9*v),'#ffb53573');
 g.fillStyle='#ffffcb';g.fillRect(x-2,y-2,4,4);
 if(v<.55)return;
 const s=Math.ceil(9*k*(v-.55)*2);
 star(x,y,s,'#fffad6');
 if(s>5){g.fillStyle='#ffefa1';g.fillRect(x+5,y-5,2,2);g.fillRect(x-6,y+4,2,2)}
}
function brightSill(x,y,w,tint,strength){
 // Light on the floor narrows to a sliver in the gap under a door.
 const s=.83+.17*Math.sin(T*2.3+x);
 g.save();g.translate(x,y);g.globalAlpha=s*strength;g.globalCompositeOperation='lighter';
 const sheen=g.createLinearGradient(0,0,0,28);
 sheen.addColorStop(0,tint+'7a');sheen.addColorStop(.5,tint+'29');sheen.addColorStop(1,tint+'00');
 poly([[-w/2,0],[w/2,0],[w*.67,28],[-w*.67,28]],sheen);
 g.fillStyle=tint;g.fillRect(-w/2,0,w,2);
 g.fillStyle='#fff8bea0';
 for(let i=0;i<5;i++){
   const length=w*(.54-.08*i);
   g.fillRect(Math.round((w-length)*.36*Math.cos(x+T*2+i)-length/2),i*4+3,length,1)
 }
 g.restore()
}
// Positions relative to the interaction point, measured from the painting.
// A glint belongs to the blade, knocker or cork. Keep it away from faces.
const polishedSpots={
 peel:[-7,-90],grate:[-1,32],blueGlass:[-4,-76],
 blueDoor:[-21,-43],lodging:[-4,-49],lido:[-4,-41],redDoor:[42,-36],
 wick:[11,-63],blueJar:[-2,-26],rest:[82,-29],balcony:[0,-17],
 yardFish:[-5,-156],yardRose:[-6,-80],yardTools:[18,-162],yardSea:[28,-76],
 peel:[-22,-84],chair:[-30,-59],sketch:[36,-169],cats:[21,-63],
 washingDay:[-14,-30],waitHome:[-31,-56],blueView:[-8,-37],
 whistleBell:[1,-6],clock:[57,-64],agreement:[-9,-21],roster:[-4,-7],
 envelope:[-5,-55],lineBrake:[22,-11],shoes:[-2,-39],tree:[0,-33],
 ferry:[-84,-55],fortPier:[0,-98],nets:[-8,-27],cup:[-1,-22],
 bowls:[2,-16],stove:[9,-16],log:[2,-50],wash:[0,2],brake:[-21,-19]
};
const sillWidths={
 highStair:68,lowStair:68,lift:64,flats:64,relayDoor:76,coldRoom:76,
 yardDoor:94,blueDoor:96,lodging:66,redGate:104,homeDoor:90,redDoor:78,
 lido:119,soundDoor:51,fulling:69,freight:72,eastCage:80,washing:90,
 nightCage:74,backStair:65,returnRoad:72,line:66,bell:66,loft:48
};
function glintInStreet(z,active){
 const {tag,x,y}=z;
 const k=clamp(1-abs(hero.x-x)/375,0,1);
 if(tag==='luna'){
   moonMosaic(635,480);
   if(k)brassGleam(644,469,k,1);
   return
 }
 if(sillWidths[tag]){
   const floor=y+65;
   let u=x,v=floor-24;
   if(place==='loftway'||place==='hours'||place==='loft')v=floor-4;
   if(place==='alcove')v=586;
   if(place==='patio')v=544;
   if(place==='supper')v=553;
   if(tag==='lido'){u=259;v=605}
   const cool=tag==='blueDoor'||tag==='lowStair'||tag==='relayDoor'||tag==='soundDoor';
   brightSill(u,v,sillWidths[tag],cool?'#6ae8ff':tag==='lido'?'#ff548a':'#ffad37',.48+.48*k)
 }
 if(!k||active)return;
 if(tag==='rose'){
   if(!arc.journey.home.picked)brassGleam(493,364,k,3);
   return
 }
 if(tag==='yardDoor'&&place==='lucero'){brassGleam(1493,558,k,4);return}
 const q=polishedSpots[tag];
 if(!q&&!['cage','hoist','feed','paperBird','pulley','tinBoat','saint','tiles','amp','switchDesk','powerBox','viewScope'].includes(tag))return;
 g.save();g.globalAlpha=.32+.68*k;
 const dx=q?.[0]||0,flip=(tag==='lineBrake'||tag==='brake')&&arc.journey.brake;
 brassGleam(Math.round(x+(flip?-dx:dx)),Math.round(y+(q?.[1]||0)),.72+.38*k,x);
 g.restore()
}
function streetScene(){
 return onDock()||inWard()||onLine()||place==='heights'||place==='relay'||place==='liria'||place==='lowerBell'||place==='loft'||place==='hours'
}
function streetMarker(z,sel){
 if(!streetScene())return false;
 if(place==='heights'&&z.tag==='hoist'&&arc.journey.home.high.loss===2&&arc.journey.home.high.y!==1848)return true;
 if(!sel&&(z.x<leftEdge()-112||z.x>leftEdge()+frameWidth()+112||z.y<scrollYpx-105||z.y>scrollYpx+898))return true;
 g.save();
 if(z.tag==='eat'&&sel){
   const q=arc.journey.home.guest;
   g.globalAlpha*=q.beat?0:1-settle01((q.rest-1.9)/.56)
 }
 if(sel&&(z.n!=='Gaspar'||!livingCelia()||hero.gait?.still>.4&&T%haulCycle>3.38))nameOnGlass(z,streetStamp(z.tag));
 else glintInStreet(z,false);
 g.restore();return true
}

// The title badge stays with the person or machine that opened the menu.
// Keep the button centres, order and callbacks for keyboard, pad and touch.
function streetChoices(){
 if(!streetScene())return false;
 const m=liriaChoice,id=streetStamp(interaction().active?.tag||'');
 g.save();
 const body=796,size=24;
 g.font='bold '+size+'px Georgia,"Liberation Serif","Noto Serif",serif';
 let lineText='',count=1;
 for(const word of m.text.split(' ')){
   if(g.measureText(lineText+' '+word).width>body){count++;lineText=word}
   else lineText+=lineText?' '+word:word
 }
 const height=95+count*31,top=91;
 const portrait=faceDialogue(m.title,m.text,true);
 if(!portrait){
 lacquerStrip(53,top+height/2,854,height,false);
 const y=top+39;
 streetCameo(id,94,y);
 streetLabel(m.title,136,y-10,3,enamel(y-10,21,['#fff5d1','#ffdd78','#fa9452']));
 const start=152+18*m.title.length;
 if(start<837){
   const ruling=g.createLinearGradient(start,0,886,0);
   ruling.addColorStop(0,'#ffdb84');ruling.addColorStop(.5,'#946765');ruling.addColorStop(1,'#dba559');
   for(const d of [-1,1]){
     const v=y+d*3;
     line(start,v,875,v,ruling,1);
     for(let i=0;i<4;i++){
       const x=862-i*10;
       line(x,v,x-5,v+d*5,ruling,2);line(x-5,v+d*5,x-9,v,ruling,1)
     }
   }
   star(878,y,7,'#ffe897')
 }
 prose(m.text,82,top+86,body,size);
 }
 const length=Math.max(...m.options.map(([s])=>s.length));
 const w=clamp(12*length+104,492,844),x=480-w/2;
 const first=portrait?305:Math.max(top+height+32,284);
 m.options.forEach(([label],i)=>{
   const active=m.index===i,v=first+i*51;
   lacquerStrip(x,v,w,42,active);
   if(active){
     for(const d of [-1,1]){
       const a=480+(w/2-22)*d;
       for(let j=0;j<2;j++){
         const b=a-d*(j*7+1);
         line(b,v-7,b-6*d,v,cream,2);line(b-6*d,v,b,v+7,gold,2)
       }
     }
   }else{
     for(const d of [-1,1])star(480+(w/2-21)*d,v,3,'#805e5f')
   }
   const available=w-90;
   g.save();g.translate(480,v);
   const scale=Math.min(1,available/(label.length*12-2));
   g.scale(scale,1);
   streetLabel(label,1-label.length*6,-7,2,active?'#fffad8':'#cad6ec');g.restore();
   choiceRects.push([x,v-22,w,44,()=>pickLiria(i)])
 });
 g.restore();return true
}
