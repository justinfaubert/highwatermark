// Run python3 build.py --web, then node tests/climb.cjs.
const fs=require('node:fs'), path=require('node:path');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('\nboot();','\nwindow.q=s=>eval(s);\nboot();');

function play(silvio){
 const q=window.q;
 let held='';
 function step(keys='',ticks=1){
   function send(k,type){
     const code=k==='j'?'Space':'Key'+k.toUpperCase();
     window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))
   }
   for(const k of held)if(!keys.includes(k))send(k,'keyup');
   for(const k of keys)if(!held.includes(k))send(k,'keydown');
   held=keys;
   q('for(let j=0;j<'+ticks+';j++)update(STEP);render()')
 }
 function check(condition,name){
   if(!q(condition))throw Error(name+' '+q('JSON.stringify([which,place,hero.x,hero.y,hero.climb,hero.vx,hero.vy])'))
 }
 // Play from the title with real patrols. Stop midway, descend, step off
 // beside the chest, drop through and take the rail again for a kick.
 if(silvio)step('d');
 // Running to the rail now brings a sentry to the second climb.
 step('g');step();step('sd',138);step('w',46);
 check('hero.climb&&hero.x===348&&hero.y<560&&!hero.ground','Take rail');
 const stopped=q('hero.y');
 step('',48);
 check('hero.y==='+stopped+'&&hero.vy===0','Hang');
 step('s',20);step('',16);
 check('hero.y>'+stopped+'&&hero.y<610&&hero.climb','Controlled descent');
 step('w',110);step('a',25);step('',38);
 check('!hero.climb&&hero.ground&&hero.y===409','Step onto west deck');
 step('sj');step('',60);step('d',12);step('w',107);step('j',2);
 check('!hero.climb&&hero.vx< -500&&hero.vy< -700','Kick left');
 step();

 // Isolated upper transfers in both directions. Room entry and an empty
 // watch are fixtures. All movement still comes from the keyboard.
 for(const [room,from,dir,deck] of [['saltPans',1002,'d',217],['weighHouse',1173,'a',221]]){
   q('arrive("'+room+'",'+from+',610);list=[]');
   step('w',250);step();
   check('hero.climb&&hero.y===250','Stop at finial');
   step(dir,22);step();
   check('hero.ground&&!hero.climb&&hero.y==='+deck,'High deck transfer')
 }
 q('arrive("saltPans",416,610);list=[]');
 step('w',80);step('s',112);
 check('hero.ground&&hero.y===610&&!hero.climb','Return to paving');
 step('w',70);step('d',4);
 check('!hero.climb&&!hero.ground&&hero.vx>0','Let go in midair');
 step('w',3);
 check('hero.climb&&hero.x>382','Catch on descent');
 step('j',2);
 check('hero.vx>500&&hero.vy< -700','Kick right');
 return q('which')
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
 try{
   for(const silvio of [false,true]){
     const page=await browser.newPage();
     await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
     await page.route('http://rail.test/**',route=>{
       const {pathname}=new URL(route.request().url());
       if(pathname==='/')return route.fulfill({body:html,contentType:'text/html'});
       if(pathname.startsWith('/assets/'))return route.fulfill({path:path.join(root,pathname)});
       return route.abort()
     });
     await page.goto('http://rail.test/');
     await page.waitForFunction(()=>document.body.dataset.mode==='title',null,{polling:40});
     console.log('PASS',await page.evaluate(play,silvio),'hang, descent, decks, release, catch, kicks');
     await page.close()
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
