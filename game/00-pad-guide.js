// Steam Input may deliver a virtual pad, keyboard events, or both.
// Keep physical wiring separate from game actions. A jump also confirms
// in menus, so a learned button must work before a save has been loaded.
const padGuide=(()=>{
 const get=id=>document.getElementById('pad-'+id);
 const panel=get('fit'),openKey=get('open'),signal=get('signal'),name=get('name');
 const choices=[...get('options').querySelectorAll('button')];
 const faces=[...get('figure').children];
 const names=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','Up','Down','Left','Right'];
 const actions=['Jump','Dash','Saber','Use / Grab','Fire','Bell','Off hand','Main hand','Coin','Map','Change grip','Guard','Up','Down','Left','Right'];
 const defaults=names.map((_,i)=>i),profiles=new Map();
 const read=k=>{try{return localStorage.getItem('hwm.pad.'+k)}catch{return null}};
 const store=(k,v)=>{
   try{localStorage.setItem('hwm.pad.'+k,v);return true}catch{return false}
 };
 let grab=read('lb')!=='fire',enterJump=read('enter')==='jump';
 let profile=null,slot=null,learn=null,previous=[],drain=false,stick=0;
 const down=(b,i)=>!!b&&(b.pressed||(i===6||i===7)&&b.value>.32);
 // A reconnect can move the same controller into a new browser slot.
 function wiring(p){
   const key=JSON.stringify([p.id,p.mapping,p.buttons.length,p.axes.length]);
   if(!profiles.has(key)){
     let map;
     try{map=JSON.parse(read(key))}catch{}
     const valid=Array.isArray(map)&&map.length===16&&new Set(map).size===16&&
       map.every(i=>Number.isInteger(i)&&i>=0&&i<Math.max(16,p.buttons.length));
     profiles.set(key,{key,map:valid?map:defaults})
   }
   return profiles.get(key)
 }
 function show(){
   const map=profile?.map??defaults;
   get('lb').firstElementChild.textContent=grab?'Grab':'Fire';
   get('enter').firstElementChild.textContent=enterJump?'Jump':'Use / Grab';
   get('learn').firstChild.nodeValue=learn?'Cancel ':'Learn face buttons ';
   get('learn').firstElementChild.textContent=learn?(learn.length+1)+' / 4':'A · B · X · Y';
   for(const key of choices)key.disabled=!!learn&&key!==get('learn');
   for(const [i,face] of faces.entries()){
     face.classList.toggle('wait',learn?.length===i);
     const ix=learn?learn[i]:profile?map[i]:null;
     face.querySelector('small').textContent=ix==null?'—':'#'+ix
   }
 }
 const notify=msg=>{signal.textContent=msg;show()};
 const testHint=()=>profile?'Press any button to check its action.':'Press a button on your controller. In Steam Input, choose Gamepad.';
 function highlight(delta){
   const i=choices.indexOf(document.activeElement);
   choices[(i+delta+choices.length)%choices.length].focus()
 }
 function open(){
   if(!['title','pause','play'].includes(mode))return;
   if(mode==='play')pauseGame();
   flush();wake();panel.showModal();get('learn').focus();
   if(!profile)name.textContent='Waiting for pad';
   notify(testHint())
 }
 function close(){
   learn=null;panel.close();flush();drain=!!profile&&(previous.some(Boolean)||stick!==0);c.focus({preventScroll:true})
 }
 function back(){
   if(learn){learn=null;notify('Cancelled. Your previous layout is unchanged.')}
   else close()
 }
 function learned(){
   if(!learn.length)return 'Press your A button for Jump. On a pad without letters, use the bottom face button.';
   return 'Press '+names[learn.length]+' for '+actions[learn.length]+'.   '+['','Right','Left','Top'][learn.length]+' on an unlabelled pad.'
 }
 function capture(ix){
   if(learn.includes(ix)){notify('Already used. '+learned());return}
   learn.push(ix);
   if(learn.length<4){notify(learned());return}
   // Apply the complete set in one step. Swapping displaced assignments
   // preserves the shoulder action if a face arrived on its index.
   const map=defaults.slice();
   for(const [i,n] of learn.entries()){
     const old=map.indexOf(n);
     if(old!==-1)map[old]=map[i];
     map[i]=n
   }
   profile.map=map;learn=null;
   const ok=store(profile.key,JSON.stringify(map));
   notify((ok?'Saved. ':'Session only. ')+'Try A to jump and Y to grab, then choose Done.')
 }
 openKey.onclick=open;
 panel.oncancel=e=>{e.preventDefault();back()};
 get('learn').onclick=()=>{
   if(learn){back();return}
   learn=[];get('learn').focus();notify(learned())
 };
 get('lb').onclick=()=>{
   grab=!grab;
   const ok=store('lb',grab?'grab':'fire');
   notify((ok?'':'Session only. ')+(grab?'Hold LB to catch a vine. Jump with A. Y still works.':'LB fires again. Hold Y to grab a vine.'))
 };
 get('enter').onclick=()=>{
   enterJump=!enterJump;
   const ok=store('enter',enterJump?'jump':'use');
   notify((ok?'':'Session only. ')+'Enter now '+(enterJump?'jumps':'interacts')+' in play. E always interacts.')
 };
 get('reset').onclick=()=>{
   grab=true;enterJump=false;
   let ok=store('lb','grab');ok=store('enter','use')&&ok;
   if(profile){profile.map=defaults;ok=store(profile.key,JSON.stringify(defaults))&&ok}
   notify((ok?'':'Session only. ')+'Restored default controls.')
 };
 get('close').onclick=close;
 // While testing the pad no key should start a route, trigger an import
 // dialog, or switch camera modes underneath this panel.
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.code==='F3'){
     e.preventDefault();e.stopImmediatePropagation();
     if(!e.repeat){if(panel.open)close();else open()}
     return
   }
   if(!panel.open)return;
   e.stopImmediatePropagation();
   if(e.code==='Tab')return;
   e.preventDefault();
   if(e.repeat)return;
   if(e.code==='Escape')back();
   else if(e.code==='Enter'||e.code==='NumpadEnter'){
     if(learn&&learn.length===0){
       learn=null;enterJump=true;
       const ok=store('enter','jump');
       notify((ok?'':'Session only. ')+'A sent Enter. Enter now jumps in play. E grabs. For full controls choose Gamepad in Steam Input.')
     }else notify('Keyboard · Enter · '+(enterJump?'Jump':'Use / Grab')+'. If this was A, choose Learn face buttons and press A.')
   }else if(!learn&&e.code==='Space')document.activeElement.click();
   else if(!learn&&e.code.startsWith('Arrow'))highlight(['ArrowDown','ArrowRight'].includes(e.code)?1:-1);
   else notify('Keyboard · '+e.code+'. If this came from a controller, choose Gamepad in Steam Input.')
 },true);
 panel.addEventListener('pointerdown',e=>{
   if(learn&&e.pointerType==='mouse'&&!e.target.closest('button'))notify('Mouse click received. Choose Gamepad in Steam Input, then try again.')
 });
 function listen(p,device){
   if(device!==slot){
     const lost=slot!==null;
     slot=device;profile=device?.wire;previous=[];stick=0;
     if(lost){learn=null;drain=false}
     name.textContent=p?'Pad '+(device.index+1)+'  ·  '+(p.mapping==='standard'?'Standard':'Raw'):'Waiting for pad';
     name.title=p?.id||'';
     if(panel.open)notify(learn?learned():testHint());
     if(!p)faces.forEach(face=>face.classList.remove('on'))
   }
   if(!p)return null;
   const raw=p.buttons;
   const buttons=profile.map===defaults?raw:profile.map.map(i=>raw[i]);
   if(drain){
     if(!raw.some(down)&&!p.axes.slice(0,2).some(v=>abs(v)>.35))drain=false;
     previous=[];return null
   }
   if(!panel.open){
     if((mode==='title'||mode==='pause')&&buttons[10]?.pressed&&!pads.has('swap')){
       controllerInput();open();previous=raw.map(down);return null
     }else return {axes:p.axes,buttons}
   }
   const fresh=[];
   for(let i=0;i<raw.length;i++){
     const on=down(raw[i],i);
     if(on&&!previous[i])fresh.push(i);
     previous[i]=on
   }
   for(const [i,face] of faces.entries())face.classList.toggle('on',!!buttons[i]?.pressed);
   const dir=abs(p.axes[1])>.57?Math.sign(p.axes[1]):0;
   const step=dir!==stick?dir:0;
   stick=dir;
   if(fresh.length||step)controllerInput();
   if(learn){
     if(fresh.includes(8))back();
     else if(fresh.length===1)capture(fresh[0]);
     else if(fresh.length>1)notify('Multiple inputs. Release them and try again.')
     return null
   }
   const k=profile.map.indexOf(fresh[0]);
   if(k===8)back();
   else if(k===9)document.activeElement.click();
   else if(k>=12||step)highlight(step||(k===12||k===14?-1:1));
   else if(fresh.length)notify('Button #'+fresh[0]+'   ·   '+(k<0?'Unassigned':names[k]+'   ·   '+(k===4&&grab?'Grab':actions[k])));
   return null
 }
 return {listen,wiring,get grab(){return grab},get enterJump(){return enterJump},get visible(){return panel.open}}
})();
