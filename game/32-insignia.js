// Fort Serein. The equipment and the watch share the same enamels, felt and gold.
const saltBadges=(()=>{
 const colors={
  k:'#100923',v:'#302244',i:'#5d557f',u:'#9996bd',c:'#c9c9e6',s:'#e2edff',w:'#fff9de','*':'#ffffff',
  d:'#172254',b:'#204685',a:'#1874bd',t:'#48b6df',l:'#95e5fa',
  g:'#592032',h:'#994531',o:'#d17a37',y:'#ffb841',f:'#ffe47e',
  x:'#480d33',m:'#801043',r:'#bd113e',p:'#f12546',q:'#ff7168',n:'#ffc1b5'
 };
 // Render the hand-pixelled rows once. A dark keyline keeps small silhouettes
 // legible against moonlit salt or the light edge of a chest.
 function tile(...layers){
  const image=document.createElement('canvas');
  image.width=image.height=38;
  const brush=image.getContext('2d');
  for(const [left,top,rows,tint={}] of layers){
   for(const edge of [true,false]){
    brush.fillStyle=colors.k;
    rows.forEach((row,y)=>{
     for(let x=0;x<row.length;x++){
      const p=row[x];
      if(p==='.')continue;
      if(edge)brush.fillRect(left+x-1,top+y-1,3,3);
      else{
       brush.fillStyle=colors[tint[p]||p];
       brush.fillRect(left+x,top+y,1,1)
      }
     }
    })
   }
  }
  return image
 }
 const eye=[
  '....u.....c',
  '.....cc...sc',
  '..u..csc..csccu',
  '...ccssscssssssc',
  '....cswwss*wwsssccc',
  '.uscssw***wwwsswwscc',
  '..cssswwsscscccuuussi',
  '...usccuiiogghhhgicssu',
  '.ccsccivhoyfffyyohgussc',
  '..ccuivgyfw*ffyofohitsc',
  '...iivhywghggggoyyohvscu',
  '.uucvgfygrqqqqprgfoogisc',
  '..cuvoogqnnnqqpprgyhgvwsc',
  '..uvgygrn**nqpprrmghgvswsu',
  '..ivgogrn**nqpprmmoygkw*wsu',
  '.cuvhogqnqnqprrmmxoygkwswwsu',
  '..ivhoogqpprrrmmmxohkvwsswwsu',
  '.uiioghgrprrmmxmxgohkiwscsswsu',
  '.vivuogogrrmmxxmgohgkuwsccsswsu',
  'ivuiigfoogmmrprghogyvsscucucsswu',
  '.iviugoyfogggggfohgvsscuiiuuccssu',
  '..vvighoyffyyyoohgvccuvvvviiuccssu',
  '.ivvgvghogghhhggvvuuvvvviiviiviuuc',
  '.vhygiviogvvviiikkkkiiiiiiivvvviucu',
  '.iyfviiighogvkkk....kkvvviiiiiivviuc',
  '.vokuuuiivghhyogkk......kkvvviiiviuc',
  '..kiuucuuuivgohhyyogkk......kkkviicu',
  '..viccsssccuuvvghooyyyoogkk....kkvui',
  '...iuicsswwssccuuvvghooyyyhogkk...vv',
  '...viuccsccsswwsscciuuvvhhofohhgg..v',
  '....viiucccccscsswwssccuuuvvvhgyoo',
  '.....viiiuiuiuuccccssswwssscuuuui',
  '.......vvviiiivviiiuiuucccssccuv',
  '..........vvvvvvviiivvvvvviiiv',
  '.........................vvv'
 ];
 const felt=[
  '...........vvviiiiivv',
  '........vviusswssscuug',
  '......viisscsiuuvuuug',
  '.......vicuiuivvviug',
  '......itaaatssttuuugd',
  '.....itltlattaabtubd',
  '.....iattatbaaaabbd',
  '......vaatatbabbaad',
  '.......vattaaaaabdd',
  '.......ibbbabaabbdd',
  '.......gyyyoogggghgd',
  '.......vhotyffityogd',
  '.......itadtbogphod',
  '......vttattayhhadd',
  '......iyoygaabtabbd',
  '.....giafhgaaaabbbd',
  '....iuyyhogbbaabbdd',
  '...vtttghbabdbbbbdd',
  '..iltattaabbddbbddd',
  '.itltataaaabbbdbddd',
  'vtttatabbbdbddbabbd',
  'iataaabbbbdbaabbbbd',
  'ibbabbbbdddddkddddk',
  'kcccccuuuuivvkiiuuk',
  'kwscscccuuivkkcuuck',
  'viiivviiiivv..viivv'
 ];
 const mantle=[
  '..........goyfffy',
  '.........ofyyoogx',
  '........gyyhmxkkk',
  '.......vfhgrmxkkk',
  '.....vcwoogprmxkk',
  '....uw*ssrhqpmxkk',
  '...cwwscswwhrpmxx',
  '..cwsuscscwsohrmg',
  '.usccswiuwsvcggyf',
  '..sicsccsuuurhofp',
  '.uciucvuwcvmygyqn',
  '.icvscisuvgpfgoqp',
  '.uikcvuupghogmhom',
  'ivkcvihgyfqogrmyf',
  '..gimxhrppyogpmxo',
  '..xmrgyppqygprxmk',
  '.xrryopqqpygrmxmk',
  '.xprygrpppygrmxmk',
  '.mrrhgrppoygrmxmk',
  '.xrogrrpqfogpmxmk',
  '.xygrprqfygrrmxmk',
  'mogprpppygrpmmxmk',
  'mygrpproygrprmxmk',
  'ygrpppgygrrrxmxmk',
  'hqppyoygrpmmxmxmk',
  'yyrgyygpxmrmxmxmk',
  'fyyogprxmmgrxmxmk',
  'oogrmrxgrpxhmxgmg',
  '..xxmgopyxgpgxgoh',
  '....xgoyxmrpyxko',
  '...mgoyxmrgyxk',
  '..xgoyxmgoyx',
  '..goyx.goyx',
  '..oy..goy',
  '..g..gy'
 ];
 const salt=[
  '...............lw',
  '.........c....l*wc..lt',
  '.........cl..ls*wc.lwt',
  '...........ls*wwssllt',
  '.......tabblssscucaattl',
  '......tlltaauddtaalttabd',
  '.......baaaltbbltatalbd',
  '.........taabbbbaabbd',
  '.........goyyfyyyoog',
  '......goohhhooyyfwwfog',
  '.....hoogyfwyyoogggooh',
  '.....ooyohgoghttttyhhog',
  '.....oggogoaattatbhhgog',
  '....vggoybbltatbbddfoygb',
  '...dblaydbltltabbdadbdbba',
  '...batlogtltltaaswtadbdbb',
  '..daltygblttatbs**wibbbdba',
  '..btalhballtacswwwscabbbdb',
  '.baalhabtlttatswsscubbbabdd',
  '.btlbybbtltaltsccuiaabbbddd',
  '.attfogtaattawtcuaaatttabbd',
  'daabhybaatta*wlaaatwtaabtbbd',
  'btabgbatatlw**wbat**wttbabdd',
  'baatbaatawswsswcl**switabddd',
  'bbataaataascusucasscuabbbddd',
  'bbaattaaatcuuuiabuuuaaadbddd',
  'baabbbbbbaauiaaaabaabbbbbddd',
  '.bbaabbabbbbbtttaabbbddbbdd',
  '.dbaaaabbbaaaabbbbdabbdbdd',
  'dvdbbaaabbdabbbbbbdabbbdddv',
  'dibbabbbdddbbdddddbbbdddiiv',
  '.viidddddddbdddvvdddddvvi',
  '...vviiivvvvvvvviiiiivvv',
  '.......vvvvvvvvvvvvv'
 ];
 const bell=[
  '..............ghoog',
  '.............hffyyoh',
  '............gyoggoyo',
  '............ofg..gfo',
  '............gyh..goh',
  '..........ggoffffffoggo',
  '........ghoywwyyyoyyyoohh',
  '.......gofyffyyoooooooogho',
  '......goyfyyoohhhhhhooooghh',
  '......gyyyohhggooooohhggohh',
  '......oyhggyffwwyyyooyyogoh',
  '......gohoywwffyyoohhhhhhgg',
  '.....goofyffyhhgghhhooohhogg',
  '.....hoywyhoofffyyoohhoooghg',
  '.....gyfhoygwfgyooghhhhooohh',
  '.....hoyffoywghgoyohhhohoohg',
  '.....oywffoyfgfggoohoghghoog',
  '....ghywffoywgygohhgghogghog',
  '....goywffoyfyghohggghogghoh',
  '....goywfyyffyhohhgggoghgohh',
  '....hoyffyoffyoohgggghoghgoh',
  '...gyofyyhoyfyohgggghhoggooh',
  '...gfyyohghooohggghhhoogyohg',
  '..ghhhggofyffyyyyyyoooohggohg',
  '..gooyffwfyohhhgggggggghoyfyh',
  '.gywwwffyhhoyyyffffyyyohhhgooh',
  'goyfyoyyffwffyoyhhoohhooyyyogoh',
  'owfyyffyyooohhgghhhgggggghohhyo',
  'hyohhhghgkkkgggooooggkkkghgggog',
  '.ggggggggkkkkghhoyhgkkkkkggggg',
  '............gyyohog',
  '............oyyfyoog',
  '.............offyoh',
  '..............hohg'
 ];
 const coin=[
  '...........viiucccccuiiv',
  '.........viusss*****sssucv',
  '.......vius**wwclllcccsssuvv',
  '......vcs*ssliiiviiiuuuccsiiv',
  '.....ic*scuivuuuscccuiiiiussuv',
  '....vs*suivcsccuuuuiuuiiviuuuci',
  '...vs*subucuuuuuiiiiiiiuuiviuusv',
  '...ucsuvcsuiiuuvvviiiiiiviivccuv',
  '..iscuiusiivvvviivviiviiiiiivuciv',
  '..usuuucsiviiiiiiiiiiiiiiiiivuciv',
  '.vscvucuviiiiiivviiiiiiiiiiiivuuci',
  '.isciuciviiiiiiiviiiiiiiiiiiiiucui',
  '.vccvuciiiviiiiiviiiiiiiiiiiviuiui',
  '.vscvuciviiiviiiiiiiviivviiiivucui',
  'vscivuciiiiiiiiiiiiiiiiiiiiiviuuic',
  'vcuivuciiiiiiiiiiiiiiiiiiiiiiiuuic',
  'vscivucviiiviiiiiiiiiiiiiiiiivuuic',
  'vscivuciiiiiviiiiiiiiiiiiiiiivuuic',
  'vcuiiuuviiiiiiiiiiiiiiiiiiiiiicuci',
  'vcuivucviiiviiiiiiiviiiiiiiviuuici',
  '.vciivcuiviiiiiiiiiiiiiiiiiivcuiui',
  '.icivvuuiviiiviiiiiiiiiiiviivcuuci',
  '.icivvucuviiiiiiiiiiiiiiiiivucivui',
  '.vcuiivuuuiiiiiiiiiiiiiiiivuucvuii',
  '..icivvuccuiiiiiiiiuuuuuuucciivui',
  '..vcuivvcuuccuuuuuuuccccsscuivici',
  '...vciivviuuccsssssssssccuivciiv',
  '...ivuiiiivviiuuccccuuiiiiviiics',
  '....viuucuiiivvvvvvvvivviiiicus',
  '.....iiiucuuuuuiiiiuuuccusscuv',
  '......viivuucsssssssscccuiiiv',
  '.......vviiiiuuucccuuiiiiiv',
  '.........vviiiiiiiiiiiiiv',
  '...........vviiiiiiiivv'
 ];
 const moon=[
  '........uuccsss*',
  '......ucs**wwsi',
  '....vu**wssccv',
  '...vs**wssuci',
  '..ic*wwssuci',
  '..c*wwscuck',
  '.uw*wwscci',
  '.swwssccuv',
  '.cswwscuui',
  'uswwssccuv',
  'ucwwssccuv',
  'ucwssccuui',
  '.uwssccuui',
  '.usscccuucv',
  '.vuscccuuuuiv......iu',
  '..vcccccuuuucuiiiucc',
  '...vuuscccssss***wc',
  '....viuccccssssccu',
  '.....viuuccccccuv',
  '.......viiiuuuvv',
  '..........vvv'
 ];
 const star=[
  '...s',
  '...w',
  '..cwc',
  'uw***ws',
  '..cwc',
  '...w',
  '...s'
 ];
 const shade={w:'s',s:'c',c:'u',u:'i',i:'v',l:'t',t:'a',a:'b',f:'y',y:'o',o:'h',h:'g'};
 const farBoot=felt.map(row=>[...row.padEnd(22,'.')].reverse().join(''));
 const cloak=mantle.map(row=>{
  const half=row.padEnd(17,'.');
  return half+[...half].reverse().join('')
 });
 return {
  eye:tile([1,1,eye]),
  felt:tile([13,3,farBoot,shade],[2,9,felt]),
  mantle:tile([2,1,cloak]),
  salt:tile([5,2,salt]),
  coin:tile([2,2,coin],[9,8,moon],[22,12,star]),
  bell:tile([3,2,bell])
 }
})();
function saltIcon(kind,x,y,k=1){
 const badge=saltBadges[kind];
 if(!badge)return;
 const n=Math.round(38*k);
 g.save();
 g.imageSmoothingEnabled=false;
 g.drawImage(badge,Math.round(x-n/2),Math.round(y-n/2),n,n);
 g.restore()
}
