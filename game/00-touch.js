// The Rigging Loft's two-thumb layout in the actual campaign. The touch map
// belongs to the existing input layer, so a grip, a dialogue response and a
// charged pistol all run through their normal simulation paths.
;(()=>{
 const forced=new URLSearchParams(location.search).get('touch');
 const handheld=matchMedia('(pointer: coarse)').matches||
   navigator.maxTouchPoints>0&&matchMedia('(max-width: 1100px)').matches;
 if(forced===null&&!handheld)return;
 const body=document.body,css=document.createElement('style');
 // Also suppress the legacy D-pad layout when a tablet explicitly requests
 // keyboard / gamepad only. Desktop pages without the switch stay untouched.
 css.textContent=`
 body[data-hands] #touch{display:none!important}
 body[data-hands="off"] #stage{width:min(100vw - 20px, (100dvh - 58px) * var(--ratio,1.777777778))!important}
 `;
 document.head.append(css);
 if(forced==='0'){body.dataset.hands='off';return}
 wasTouch=true;
 const panel=document.createElement('aside');
 panel.id='helm';panel.setAttribute('aria-label','Touch controls');
 const art={
  brace:['Guard','M14 3C12 5 7 6 4 6q0 14 10 19Q24 20 24 6q-6-1-10-3Zm0 4v14M8 10h12'],
  grab:['Grip','M12 2v8q0 4-4 4a4 4 0 1 1 0-8c12 0 7 16 14 16a4 4 0 0 0 0-8q-5 0-5-5V2M8 9c11 0 4 16 14 16M8 17c-8 0-8-13 0-14M9 26v-7'],
  dash:['Dash','m4 20 6-7 6 2 8-8m-7 1 7-1-1 7M15 22l5-4M3 11l5-5'],
  attack:['Cut','m9 17 9-10 7-4q-2 10-14 16m-5-5 8 8m-5-4-5 5q-3 4 2 1t6-5'],
  jump:['Jump','M5 17 14 6l9 11M14 6v15M10 4l4-2 4 2M8 24h12'],
  use:['Use','M6 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0Zm10 4 9 9m-6-6-3 3m6 0-3 3M9 10h6m-3-3v6'],
  shoot:['Fire','M14 2v6m0 12v6M2 14h6m12 0h6M5 14a9 9 0 1 0 18 0 9 9 0 1 0-18 0Zm8 0h2']
 };
 panel.innerHTML=`<nav aria-label="Game actions"></nav>
 <div id="rose" role="group" aria-label="Move and climb. Stay near the centre to walk.">
  <svg viewBox="-32 -32 64 64" fill="none" stroke="currentColor" stroke-width=".55" aria-hidden="true">
   <defs><g id="needle"><path d="M0 -30L4 -9 0 -5 -4 -9Z" fill="#663441"/><path d="M0 -30L0 -5 4 -9Z" fill="#f5b466"/><circle cy="-29" r="1.55" fill="#ffdfa0"/></g></defs>
   <circle r="28" stroke-dasharray="1 1.75"/><circle r="23"/><circle r="12" stroke-dasharray=".75 1.4"/>
   ${Array.from({length:8},(_,i)=>`<use href="#needle" transform="rotate(${i*45}) scale(${i%2?.77:1})"/>`).join('')}
  </svg><i></i>
 </div><div id="thumb">${Object.entries(art).map(([key,[title,path]])=>
   `<button type="button" data-hand="${key}"><svg aria-hidden="true" viewBox="0 0 28 28"><path d="${path}"/></svg>${title}</button>`).join('')}</div>`;
 body.append(panel);
 panel.querySelector('[data-hand=shoot]').title='Tap to fire. Hold and drag to aim a charged shot.';
 css.textContent+=`
 body[data-hands=on]:not([data-pad]){
   --edge:clamp(8px,1.5vmin,22px);
   --lhs:max(var(--edge),env(safe-area-inset-left));--rhs:max(var(--edge),env(safe-area-inset-right));
   --base:max(env(safe-area-inset-bottom),var(--edge));--top:env(safe-area-inset-top,0px);
   --bar:clamp(40px,7.6dvh,53px);--foot:12px;
   --u:clamp(44px,min(13.6vw,11.3dvh),78px);
   display:flex;align-items:center;justify-content:center;
   padding-block:calc(var(--bar) + var(--top) + 5px) calc(var(--foot) + var(--base));
   background:radial-gradient(ellipse at 50% 28%,#2c203e,#110c21 82%,#090817);
 }
 body[data-hands=on][data-mode=play]:not([data-pad]){--foot:clamp(32px,13dvh,110px)}
 body[data-hands=on]:not([data-pad]) #stage{
   width:min(calc(100vw - var(--lhs) - var(--rhs)),calc((100dvh - var(--top) - var(--bar) - var(--foot) - var(--base) - 6px)*var(--ratio,1.777777778)))!important;
   margin:0!important
 }
 body[data-hands=on]:not([data-pad]) #rail{
   display:flex!important;position:fixed;z-index:8;top:var(--top);height:var(--bar);
   left:auto;right:var(--rhs);width:auto;pointer-events:none;justify-content:end
 }
 body[data-hands=on]:not([data-pad]) :is(#padtools,#info){display:none}
 body[data-hands=on]:not([data-pad]) #screen{pointer-events:auto;min-height:38px;width:40px;border:0;background:none;box-shadow:none}
 body[data-hands=on]:not([data-pad]) #screen:disabled{visibility:hidden}
 #helm{position:fixed;inset:0;pointer-events:none;z-index:7;touch-action:none}
 body:not([data-hands=on]) #helm,body[data-pad] #helm,
 body:not([data-mode=play]) #helm :is(#rose,#thumb),#helm [hidden]{display:none!important}
 #helm button,#rose{pointer-events:auto;touch-action:none}
 #helm nav{
   position:absolute;top:var(--top);left:var(--lhs);right:calc(var(--rhs) + 44px);height:var(--bar);
   display:flex;gap:clamp(2px,1vw,14px);align-items:stretch
 }
 #helm nav button{
   background:transparent;box-shadow:none;border:0;border-radius:0;
   min-width:40px;font:clamp(13px,2.3vmin,18px)/1 Georgia,serif;
   padding-inline:clamp(4px,1.7vw,20px);color:#ffe2b8
 }
 #helm nav button:last-child{
   margin-left:auto;background:linear-gradient(#692e3a70,#782a3c);border-bottom:3px solid #e5a65d
 }
 #helm nav button:active{background:#934351;color:white}
 #rose,#thumb{position:absolute;bottom:var(--base);height:calc(var(--u)*2.2)}
 #rose{left:var(--lhs);aspect-ratio:1;border-radius:50%;
   box-shadow:0 0 0 1px #3b1923,0 0 0 2px #dec289ab,0 3px 9px #0d041a63;
   background:radial-gradient(#56273dba 20%,#160d24bc 67%,#c7975bde 68%,#3a1925c4 70%)}
 #rose svg{position:absolute;inset:2%;width:96%;height:96%;color:#f1b76b;pointer-events:none}
 #rose i{position:absolute;inset:34%;border-radius:50%;pointer-events:none;
   box-shadow:inset 0 0 0 2px #431629,inset 0 0 0 3px #c38b5e,0 0 0 1px #f7c888,0 2px 8px #190e22;
   background:radial-gradient(circle at 38% 20%,#b96f50 0,#683041 40%,#2a121d 82%)}
 #rose i:before{content:'';position:absolute;inset:37%;background:#ffe9b2;box-shadow:0 0 6px #ef8326;transform:rotate(45deg)}
 #rose.live i{background:radial-gradient(circle at 40% 24%,#ffde89,#b74625 60%,#471321)}
 #thumb{right:var(--rhs);width:calc(4.2*var(--u))}
 #thumb button{
   --glow:#7a4055cf;--rim:#ffdc96;
   position:absolute;width:var(--u);height:var(--u);right:calc(var(--column)*1.1*var(--u));
   top:0;flex-direction:column;border:1px solid var(--rim);border-radius:50%;
   padding-bottom:3px;font:clamp(11px,calc(var(--u)*.225),17px)/1 Georgia,serif;
   color:#fff2d3;text-shadow:0 1px 3px #180611;
   box-shadow:0 0 0 1px #321025,0 2px 5px #17081782,inset 0 0 0 2px #2f1527,inset 0 0 0 3px #ebc18c78;
   background:radial-gradient(ellipse at 50% -15%,var(--glow),#1b1028dc 80%)
 }
 #thumb button[data-hand=shoot]{--column:3;--glow:#38578aee;--rim:#b7dcff}
 #thumb button[data-hand=brace]{--column:2}
 #thumb button[data-hand=grab]{--column:1;--glow:#25716eeb;--rim:#b0eee0}
 #thumb button[data-hand=dash]{--column:0}
 #thumb button[data-hand=use]{--column:2.45;--glow:#874b82;top:auto;bottom:0}
 #thumb button[data-hand=attack]{--column:1.35;--glow:#bf2d42;top:auto;bottom:0}
 #thumb button[data-hand=jump]{--column:.25;--glow:#ac642e;top:auto;bottom:0}
 #thumb.quiet button[data-hand=use]{--column:1.35}
 #thumb svg{width:44%;height:46%;stroke:var(--rim);stroke-width:1.8;fill:none;stroke-linejoin:round;stroke-linecap:round;pointer-events:none}
 #thumb button.live{--rim:#fff1c2;--glow:#fcb455;background:#90422e;box-shadow:inset 0 0 6px #feba6d,0 0 6px #ffd88385}
 @media(max-width:500px){
   #helm nav{gap:0}#helm nav button{font-size:13px;padding-inline:3px;min-width:34px}
 }
 @media(orientation:portrait){
   body[data-hands=on][data-mode=play]:not([data-pad]){--foot:calc(var(--u)*2.35)}
 }
 `;
 const nav=panel.querySelector('nav'),rose=panel.querySelector('#rose'),tiller=rose.querySelector('i');
 const thumb=panel.querySelector('#thumb'),buttons=[...thumb.children];
 const heldBy=new Map(),stick={};
 let view='';
 function activity(){
   if(sight.device&&sight.device!=='thumb')stowSight();
   if(!wasTouch||controller){controller=false;wasTouch=true;infoUpdate()}
   wake()
 }
 function light(){
   for(const b of buttons)b.classList.toggle('live',held(b.dataset.hand))
 }
 // Each finger owns a separate set of map entries. With one thumb on
 // the compass, the other can slide from Jump to Grip, then kick while
 // keeping the catching hand ready. Lifting one cannot cancel the other.
 function assign(finger,now){
   for(const [key,token] of finger.keys){
     if(!now.includes(key)){taps.delete(token);finger.keys.delete(key)}
   }
   for(const key of now){
     if(finger.keys.has(key))continue;
     const token={};
     finger.keys.set(key,token);taps.set(token,key);
     // Play distinguishes a deliberate jump from aiming up the stick.
     // Retain edges for the kitchen and the climbing rail.
     if(key==='town'||key==='up'&&mode==='play'&&place!=='supper'&&!inFort())continue;
     press.add(key)
   }
 }
 function steer(finger,e){
   const dx=e.clientX-stick.x,dy=e.clientY-stick.y,r=Math.hypot(dx,dy);
   const scale=stick.radius/Math.max(stick.radius,r);
   tiller.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';
   const now=[];
   if(r>stick.radius*.18){
     if(abs(dx)>.42*abs(dy))now.push(dx<0?'left':'right');
     if(abs(dy)>.49*abs(dx))now.push(dy<0?'up':'down');
     if(r<stick.radius*.60&&mode==='play')now.push('town')
   }
   assign(finger,now)
 }
 function hand(finger,key){
   finger.grip||=key==='grab';
   assign(finger,finger.grip&&key!=='grab'?['grab',key]:[key]);light()
 }
 // The ordinary shot still leaves on the press. Dragging the charging
 // thumb steers the follow-up without borrowing the movement compass.
 function aim(finger,e){
   const dx=e.clientX-finger.x,dy=e.clientY-finger.y,d=dist(dx,dy);
   if(d<11||mode!=='play')return;
   sight.device='thumb';sight.ux=dx/d;sight.uy=dy/d
 }
 function release(id,cancelled=false){
   const finger=heldBy.get(id);
   if(!finger)return;
   assign(finger,[]);heldBy.delete(id);
   if(finger.fire&&!held('shoot')){
     if(cancelled)cancelTrigger();
     if(sight.device==='thumb'){
       if(!cancelled&&hero?.charging)sight.release=[sight.ux,sight.uy];
       stowSight()
     }
   }
   if(finger.rose){
     stick.id=null;tiller.style.transform='';rose.classList.remove('live')
   }else light()
 }
 function releaseAll(){for(const id of heldBy.keys())release(id,true)}
 panel.onpointerdown=e=>{
   const b=e.target.closest('[data-hand]'),moving=rose.contains(e.target);
   if(!b&&!moving)return;
   e.preventDefault();
   if(mode==='loading'||moving&&stick.id!=null)return;
   activity();
   if(doorway.busy()){press.add('use');return}
   const finger={keys:new Map(),rose:moving};
   panel.setPointerCapture(e.pointerId);
   heldBy.set(e.pointerId,finger);
   if(moving){
     const rect=rose.getBoundingClientRect();
     Object.assign(stick,{id:e.pointerId,x:rect.x+rect.width/2,y:rect.y+rect.height/2,radius:rect.width*.34});
     rose.classList.add('live');steer(finger,e)
   }else{
     finger.slide=thumb.contains(b);
     if(b.dataset.hand==='shoot')Object.assign(finger,{fire:true,x:e.clientX,y:e.clientY});
     hand(finger,b.dataset.hand)
   }
 };
 panel.onpointermove=e=>{
   const f=heldBy.get(e.pointerId);
   if(!f)return;
   if(f.rose)steer(f,e);
   else if(f.fire)aim(f,e);
   else if(f.slide){
     const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#thumb button');
     if(b)hand(f,b.dataset.hand)
   }
 };
 panel.onpointerup=panel.onpointercancel=panel.onlostpointercapture=e=>release(e.pointerId,e.type!=='pointerup');
 addEventListener('blur',releaseAll);
 addEventListener('resize',releaseAll);
 document.addEventListener('visibilitychange',releaseAll);
 const upDown=[['up','▲'],['down','▼']],leftRight=[['left','◀'],['right','▶']];
 function actions(){
   const back=['pause','Back'],use=['use','Select'],skip=['pause','Skip'];
   switch(mode){
     case 'play':return inSwim()?[skip]:[
       ['gear','Gear'],inStory()&&['book','Journal'],
       nearView.available()?['toll','Lens']:!peaceful()&&!inSchool()&&!inFulling()&&['toll',onChoir()?'Sound':'Bell'],
       inFort()&&['register','Coin'],['pause','Menu']
     ];
     case 'title':return visitMenu.open?[...upDown,['right','Page'],back,['use','Visit']]:
       [['right','Hero'],['attack',route===4?'Visits':'Back'],currentSlot()&&['register','Continue'],['use','New Game']];
     case 'pause':return inStory()&&passageBook.show?[...leftRight,back]:
       [...upDown,use,inStory()&&['brace','World'],['pause','Resume']];
     case 'ask':case 'choice':case 'shop':case 'inspect':return [...upDown,use,back];
     case 'wardrobe':return [...leftRight,...upDown,use,back];
     case 'journal':return [...leftRight,['guide','Guide'],back];
     case 'tale':return ['turn','kitchen','supper','through','faces','liria'].includes(tale.act)?[skip]:[back];
     case 'talk':return [skip,['use','Next']];
     case 'lock':return [back,['use','Set pin']];
     case 'dead':return [['pause','Title'],['use','Retry']];
     case 'end':return [['use','Title']];
     default:return []
   }
 }
 function refresh(){
   const blocked=body.hasAttribute('data-pad')||['loading','error'].includes(body.dataset.stream);
   const signature=[blocked,mode,place,route,mode==='tale'&&tale.act,mode==='title'&&visitMenu.open,
                     mode==='title'&&!!currentSlot(),mode==='pause'&&passageBook.show].join('/');
   if(signature===view)return;
   view=signature;releaseAll();
   body.dataset.hands=blocked?'wait':'on';
   if(blocked)return;
   nav.replaceChildren();
   for(const spec of actions().filter(Boolean)){
     const [key,label]=spec,b=document.createElement('button');
     b.type='button';b.dataset.hand=key;b.textContent=label;nav.append(b)
   }
   if(mode==='play'){
     const available=new Set(['dash','jump']);
     if(!inSwim())available.add('use');
     if(!peaceful()){
       available.add('attack');
       if(!inSchool())available.add('brace');
       // In the Choir this same trigger sounds the water when submerged.
       if(!inSchool()&&!inFulling())available.add('shoot')
     }
     if(onLine()||inWood()||onDock()||onChoir())available.add('grab');
     thumb.classList.toggle('quiet',peaceful());
     for(const b of buttons)b.hidden=!available.has(b.dataset.hand);
     thumb.querySelector('[data-hand=jump]').lastChild.textContent=inSwim()?'Kick':art.jump[0]
   }
 }
 // A mode can change entirely inside one simulation tick. Refresh only
 // after it settles. Cutscenes and menus retain their direct canvas taps.
 const watch=new MutationObserver(refresh);
 watch.observe(body,{attributes:true,attributeFilter:['data-pad','data-mode','data-room','data-stream']});
 watch.observe(info,{childList:true});
})();
