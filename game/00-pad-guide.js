// F3 is always available, even if the player rebinds both menu buttons.
// Input goes through the same decoder here, on the title and in the water.
const padGuide=(()=>{
 const get=id=>document.getElementById('pad-'+id);
 const panel=get('fit'),signal=get('signal'),name=get('name'),values=get('values');
 const options=[...get('options').querySelectorAll('button')];
 const tiles=[...get('figure').children];
 const names=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','Up','Down','Left','Right','Move X','Move Y','Aim X','Aim Y'];
 const actions=['Jump','Dash','Saber','Use / Grab','Grab','Bell','Guard','Fire','Save / Coin','Map','Not used in play','World chart','Up','Down','Left','Right','Stick right','Stick down','Stick right','Stick down'];
 const {read,store,wiring,desktop,held}=padBindings;
 let grab=read('lb')!=='fire',enterJump=read('enter')==='jump';
 let emulate=read('emulate')!=='off';
 let slot=null,wire=null,layout=desktop,learn=null,previous=[],stick=0,rest=[],away=[],drain=false,blocked=false;
 const checked=new Set();
 // In the desktop program the controller is read natively, so the panel is
 // about the controller only: no keyboard or mouse layout mixed in.
 const native=!!window.hwmNative;
 const freshButton=b=>!!b&&(b.pressed||b.value>.5);
 const keyName=k=>k.replace(/^Key(?=[A-Z]$)|^Digit/,'').replace(/^Mouse/,'Click ');
 const label=k=>k==null?'—':typeof k==='string'?keyName(k):typeof k==='number'?'#'+k:'Axis '+k.a+(k.sign===1?'+':'−');
 const action=i=>i===4&&!grab?'Fire':actions[i];
 const testHint=()=>wire?'Press a control to test it or select a tile to change it.':native?'No controller yet. Press a button on it.':
   'No gamepad signal yet. Press a button. Steam sending keys or clicks? Choose Learn face buttons.';
 const notice=ok=>ok?'Saved. ':'Session only. ';
 const target=()=>learn?.order[learn.at];
 for(let i=4;i<names.length;i++){
   const tile=document.createElement('button');
   tile.innerHTML='<b>'+names[i]+'</b><span></span><small></small>';
   tile.id='pad-bind-'+i;
   get('grid').appendChild(tile);tiles.push(tile)
 }
 function show(){
   name.textContent=wire&&native?slot.name:wire?'Pad '+(slot.index+1)+' · '+(slot.mapping==='standard'?'Standard':'Raw')+' · '+slot.count+' buttons · '+slot.axes+' axes':
     blocked?'Gamepad blocked · Keys available':'Keyboard / mouse';
   name.title=slot?.name||'';
   const keys=layout===desktop;
   get('lb').firstElementChild.textContent=action(4);
   const enter=desktop.map.indexOf('Enter');
   get('enter').firstElementChild.textContent=enter<0?(enterJump?'Jump':'Use / Grab'):action(enter);
   get('source').firstElementChild.textContent=keys?'Keys + clicks':'Pad '+(slot.index+1);
   get('reset').firstElementChild.textContent=keys?'Keys':'Pad';
   get('all').firstElementChild.textContent=keys?'16 actions':'20 controls';
   panel.classList.toggle('learning',!!learn);
   get('keys').firstElementChild.textContent=emulate?'On':'Off';
   get('skip').hidden=!learn;
   get('close').firstChild.nodeValue=learn?'Cancel ':'Done ';
   for(const button of options)button.disabled=!!learn&&button!==get('close')&&button!==get('skip');
   get('source').disabled=!!learn||!wire;
   get('keys').disabled=!!learn||!desktop.map.some(Boolean);
   for(const [i,tile] of tiles.entries()){
     const value=learn?.edits.get(i)??(i<16?layout.map[i]:layout.axes?.[i-16]);
     tile.disabled=!!learn;
     tile.classList.toggle('wait',target()===i);
     tile.querySelector(i<4?'small':'span').textContent=label(value);
     if(i>=4)tile.querySelector('small').textContent=i>=12&&i<16?'D-pad':action(i);
     tile.title=names[i]+' · '+action(i)+' · '+label(value);
     if(i>=16&&keys)tile.hidden=true;else tile.hidden=false
   }
   if(native)for(const id of ['enter','source','keys'])get(id).hidden=true;
   get('help').textContent=learn?'Release between presses · Skip keeps a control · F3 cancels':
     'D-pad or arrows to move · Menu or Space to choose · View or F3 to close';
 }
 function notify(msg){signal.textContent=msg;show()}
 function highlight(delta){
   const choices=[...options,...tiles].filter(b=>!b.disabled&&!b.hidden);
   const i=choices.indexOf(document.activeElement);
   choices[(i+delta+choices.length)%choices.length].focus()
 }
 function open(){
   if(!['title','pause','play'].includes(mode))return;
   if(mode==='play')pauseGame();
   flush();padBindings.clear();wake();panel.showModal();get('learn').focus();
   layout=wire??desktop;
   notify(testHint())
 }
 function close(){
   learn=null;panel.close();padBindings.clear();flush();
   drain=!!wire&&(previous.some(Boolean)||stick!==0);
   c.focus({preventScroll:true})
 }
 function back(){
   if(!learn){close();return}
   learn=null;notify('Cancelled. Previous bindings kept.');get('learn').focus()
 }
 function prompt(){
   if(learn?.check)return learn.check.builtin+' found. Press A.'+(learn.last!=null&&learn.last.a==null?
     '   ·   That was button #'+learn.last+'. If that was A, press it again and set up each button.':'');
   const i=target(),how=i>=16?'Push the '+(i<18?'movement':'aim')+' stick '+(i%2?'down':'right')+'.':
     'Press your '+names[i]+' button for '+action(i)+'.'+(i<4?' '+['Bottom','Right','Left','Top'][i]+' face.':'');
   return (learn.at+1)+' / '+learn.order.length+'   ·   '+how
 }
 function start(order){
   learn={order,at:0,source:null,edits:new Map()};
   notify(prompt());get('skip').focus()
 }
 function next(prefix=''){
   if(++learn.at<learn.order.length){notify(prefix+prompt());return}
   const {edits,source}=learn;
   learn=null;
   if(!edits.size)notify('No bindings changed.');
   else{
     let ok=padBindings.bind(source,edits);
     if(source===desktop&&!emulate){emulate=true;ok=store('emulate','on')&&ok}
     notify(notice(ok)+'Test your controls here. Choose Done when ready.')
   }
   get('learn').focus()
 }
 function capture(key,source){
   // One press checks a built-in layout. A where the layout expects it
   // keeps the layout. The same other button twice means A is elsewhere:
   // learn the whole pad, starting from that A.
   if(learn.check){
     const w=learn.check;
     if(key===w.map[0]){learn=null;notify(notice(padBindings.adopt(w))+w.builtin+' ready. A jumps, B dashes. Press Start to play.');get('close').focus();return}
     if(key?.a!=null||key!==learn.last){learn.last=key;notify(prompt());return}
     start(names.map((_,i)=>i));learn.source=layout=source;learn.edits.set(0,key);next(label(key)+' → '+action(0)+'. ');return
   }
   const i=target();
   if(learn.source&&source!==learn.source)return;
   if(i>=16&&key?.a==null){notify('A stick axis is needed. '+prompt());return}
   for(const [used,value] of learn.edits){
     if(padBindings.same(key,value)||key?.a!=null&&key.a===value.a&&(used>=16||i>=16)){
       notify('Already used by '+names[used]+'. '+prompt());return
     }
   }
   layout=learn.source=source;
   if(source===desktop)learn.order=learn.order.filter(n=>n<16);
   learn.edits.set(i,key);
   const prefix=(source===desktop?'Keyboard / mouse · ':'')+label(key)+' → '+action(i)+'. ';
   next(prefix)
 }
 for(const [i,tile] of tiles.entries())tile.onclick=()=>start([i]);
 get('open').onclick=open;
 panel.oncancel=e=>{e.preventDefault();back()};
 get('learn').onclick=()=>start([0,1,2,3]);
 get('all').onclick=()=>start(names.map((_,i)=>i));
 get('skip').onclick=()=>next();
 get('lb').onclick=()=>{
   grab=!grab;
   const ok=store('lb',grab?'grab':'fire');
   notify(notice(ok)+(grab?'LB takes a vine from the ground. Jump with A.':'LB fires. Y takes a vine from the ground.'))
 };
 get('enter').onclick=()=>{
   const i=desktop.map.indexOf('Enter');
   if(i>=0){enterJump=i!==0;desktop.map[i]=null}
   else enterJump=!enterJump;
   const ok=store('enter',enterJump?'jump':'use')&&padBindings.bind(desktop,[]);
   notify(notice(ok)+'Enter now '+(enterJump?'jumps':'interacts')+' in play.')
 };
 get('source').onclick=()=>{
   layout=layout===desktop?wire:desktop;
   notify(layout===desktop?'Keys and clicks share one layout. Steam can send these instead of a pad.':testHint())
 };
 get('keys').onclick=()=>{
   emulate=!emulate;padBindings.clear();
   notify(notice(store('emulate',emulate?'on':'off'))+(emulate?'Mapped keys and clicks are live.':'Original keyboard and mouse active. Bindings kept.'))
 };
 get('reset').onclick=()=>{
   grab=true;enterJump=false;
   let ok=store('lb','grab');ok=store('enter','use')&&ok;
   ok=padBindings.reset(layout)&&ok;
   notify(notice(ok)+'Restored '+(layout===desktop?'keyboard and mouse':'gamepad')+' defaults.')
 };
 get('close').onclick=back;
 function consume(e){e.preventDefault();e.stopImmediatePropagation()}
 function overButton(e){
   const [x,y]=pointer(e);
   return choiceRects.some(([l,t,w,h])=>x>=l&&x<=l+w&&y>=t&&y<=t+h)
 }
 function desktopPress(e,key){
   // The desktop program reads the controller itself. A key is a key: never
   // a controller binding, even when the controller also sends it.
   if(native)return;
   const i=desktop.map.indexOf(key);
   if(!panel.open){
     if(!emulate||i<0||mode==='loading')return;
     consume(e);if(!e.repeat){wake();padBindings.hit(key)}
     return
   }
   consume(e);if(e.repeat)return;
   if(learn){
     if(learn.source===wire&&wire){notify('Keep using the same pad. '+prompt());return}
     capture(key,desktop);return
   }
   if(i>=0&&emulate){held.add(key);layout=desktop}
   const text=(key.startsWith('Mouse')?'Mouse':'Keyboard')+' · '+label(key);
   notify(text+(i>=0&&emulate?' · '+action(i):key==='Enter'?' · '+(enterJump?'Jump':'Use / Grab')+'. Select Learn face buttons if this was A.':' · Select a tile to bind this input.'));
 }
 window.addEventListener('keydown',e=>{
   if(e.code==='F3'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     consume(e);if(!e.repeat){if(panel.open)back();else open()}
     return
   }
   if(e.metaKey||!e.code||e.code==='Unidentified')return;
   if(!panel.open){
     if((e.ctrlKey||e.altKey)&&!held.has('ControlLeft')&&!held.has('ControlRight')&&!held.has('AltLeft')&&!held.has('AltRight')&&!/^(Control|Alt)/.test(e.code))return;
     desktopPress(e,e.code);return
   }
   if(!learn&&emulate){
     const k=desktop.map.indexOf(e.code);
     if(k===8||k===9||k>=12){
       consume(e);if(e.repeat)return;
       if(k===8)back();
       else if(k===9)document.activeElement.click();
       else highlight(k===12||k===14?-1:1);
       return
     }
     // Escape and Space can be the user's actual B and X. Let them
     // check the whole set after calibration without closing the panel.
     if(k>=0){desktopPress(e,e.code);return}
   }
   if(e.code==='Escape'&&(!learn||learn.source!==desktop&&!(layout===desktop&&learn.order.length===1))){
     consume(e);if(!e.repeat)back();return
   }
   if(!learn&&e.code==='Tab'){e.stopImmediatePropagation();return}
   if(!learn&&(e.code==='Space'||e.code.startsWith('Arrow'))){
     consume(e);
     if(e.repeat)return;
     if(e.code==='Space')document.activeElement.click();
     else highlight(['ArrowDown','ArrowRight'].includes(e.code)?1:-1);
     return
   }
   desktopPress(e,e.code)
 },true);
 window.addEventListener('keyup',e=>{
   if(held.has(e.code)){padBindings.release(e.code);consume(e)}
 },true);
 // A Steam trackpad click often arrives without a Gamepad object. While
 // learning, ignore the pointer location except over Skip and Cancel.
 window.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='mouse')return;
   if(panel.open){
     const button=e.target.closest('button');
     if(button&&!button.disabled&&e.button===0)return
   }else if(e.target!==c)return;
   // A click aimed at a menu button is a click, even when the Steam
   // layout also sends clicks for a pad button.
   else if(pointerLive()&&overButton(e))return;
   desktopPress(e,'Mouse'+e.button)
 },true);
 window.addEventListener('pointerup',e=>{
   const key='Mouse'+e.button;
   if(e.pointerType==='mouse'&&held.has(key)){consume(e);padBindings.release(key)}
 },true);
 window.addEventListener('contextmenu',e=>{if(panel.open)e.preventDefault()},true);
 window.addEventListener('blur',padBindings.clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)padBindings.clear()});
 function axes(p){
   let edge=null,largest=.52;
   for(let a=0;a<p.axes.length;a++){
     const v=p.axes[a];
     // A stick may be at full travel when it wakes a browser slot.
     if(!learn&&Math.abs(v)<.12&&!away[a])rest[a]=0;
     const d=v-rest[a],mag=Math.abs(d);
     if(!away[a]&&mag>largest&&Math.abs(v)<=1){
       edge={a,sign:Math.sign(d),rest:rest[a]};largest=mag
     }
     if(mag>.52)away[a]=true;
     if(mag<.22)away[a]=false
   }
   return edge
 }
 function diagnostics(p,logical){
   const keys=layout===desktop;
   for(const [i,tile] of tiles.entries()){
     const on=keys?held.has(desktop.map[i]):i<16?freshButton(logical.buttons[i]):Math.abs(logical.axes[i-16]??0)>.18;
     if(tile.classList.contains('on')!==on)tile.classList.toggle('on',on)
   }
   const text=p?'Axes   '+Array.from(p.axes,(v,i)=>i+' '+(v>=0?'+':'')+v.toFixed(2)).join('   '):
     'Keys and clicks only  ·  Choose Gamepad in Steam Input for analog sticks';
   if(values.textContent!==text)values.textContent=text
 }
 function listen(p,device,unavailable){
   blocked=unavailable;
   if(device!==slot){
     const lost=slot!==null;
     slot=device;wire=device?.wire??null;previous=[];stick=0;
     rest=p?Array.from(p.axes,v=>p.mapping!=='standard'&&Math.abs(v)>.95&&Math.abs(v)<=1?v:0):[];away=[];
     if(lost&&learn?.source&&learn.source!==desktop)learn=null;
     if(lost)drain=false;
     if(learn?.source!==desktop)layout=wire??desktop;
     if(panel.open)notify(learn?prompt():testHint())
     // A pad with a built-in layout gets one check the first time it shows
     // up on the title or the pause screen. Woken by A where the layout
     // expects it, the layout is kept and A goes on to do its job.
     if(wire?.builtin&&!wire.saved&&!checked.has(wire.key)&&(mode==='title'||mode==='pause')&&!panel.open){
       checked.add(wire.key);
       const held=p?p.buttons.map((b,i)=>freshButton(b)?i:-1).filter(i=>i>=0):[];
       if(held.length===1&&held[0]===wire.map[0])padBindings.adopt(wire);
       else{
         controllerInput();open();previous=p?Array.from(p.buttons,freshButton):[];
         learn={order:[0],at:0,source:null,edits:new Map(),check:wire,last:null};notify(prompt())
       }
     }
   }
   const logical=p?padBindings.decode(p,wire):null;
   if(drain&&p){
     if(!p.buttons.some(freshButton)&&!logical.axes.slice(0,2).some(v=>Math.abs(v)>.35))drain=false;
     previous=[];return null
   }
   if(!panel.open){
     const output=padBindings.mix(logical);
     // L3 on the title or the pause screen, or the Steam / Home button
     // anywhere, opens this panel.
     if(((mode==='title'||mode==='pause')&&output?.buttons[10]?.pressed&&!pads.has('swap'))||
       (['title','pause','play'].includes(mode)&&output?.buttons[16]?.pressed)){
       controllerInput();open();previous=p?Array.from(p.buttons,freshButton):[];return null
     }
     return output
   }
   diagnostics(p,logical);
   if(!p)return null;
   const fresh=[];
   for(let i=0;i<p.buttons.length;i++){
     const on=freshButton(p.buttons[i]);
     if(on&&!previous[i])fresh.push(i);
     previous[i]=on
   }
   const axis=axes(p),dir=Math.abs(logical.axes[1])>.57?Math.sign(logical.axes[1]):0;
   const step=dir!==stick?dir:0;
   stick=dir;
   if(fresh.length||step){controllerInput();if(!learn&&layout!==wire){layout=wire;show()}}
   if(learn){
     // Some triggers emit both a moving axis and, slightly later, a
     // button. Wait for neutral before listening for the next action.
     if(learn.release){
       if(!previous.some(Boolean)&&!away.some(Boolean))learn.release=false;
       return null
     }
     if(fresh.length||axis)learn.release=true;
     if(fresh.length>1)notify('Several buttons pressed. Release and try again. '+prompt());
     else if(fresh.length===1)capture(fresh[0],wire);
     else if(axis)capture(axis,wire);
     return null
   }
   const k=fresh.length?wire.map.indexOf(fresh[0]):axis?wire.map.findIndex(v=>padBindings.same(v,axis)):-1;
   if(k===8)back();
   else if(k===9)document.activeElement.click();
   else if(k>=12||step)highlight(step||(k===12||k===14?-1:1));
   else if(fresh.length)notify('Button #'+fresh[0]+'   ·   '+(k<0?'Unassigned':names[k]+'   ·   '+action(k)));
   else if(axis)notify(label(axis)+' · '+(k>=0?names[k]+' · '+action(k):'Stick movement'));
   return null
 }
 return {listen,wiring,get locked(){return !!learn?.source},get grab(){return grab},get enterJump(){return enterJump},get visible(){return panel.open}}
})();
