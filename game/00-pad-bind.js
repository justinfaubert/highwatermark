// Turn each browser's wiring into the game's 16 buttons and two sticks.
// Store indices, never Gamepad objects. Chromium can change a device's
// slot or replace its Gamepad object while Steam keeps the layout.
const padBindings=(()=>{
 const defaults=Array.from({length:16},(_,i)=>i);
 const sticks=[0,1,2,3].map(a=>({a,sign:1}));
 const profiles=new Map();
 function read(k){
   try{return localStorage.getItem('hwm.pad.'+k)}catch{return null}
 }
 function load(key){try{return JSON.parse(read(key))}catch{return null}}
 function store(k,v){
   try{localStorage.setItem('hwm.pad.'+k,v);return true}catch{return false}
 }
 const same=(a,b)=>a===b||(a?.a!=null&&a.a===b?.a&&a.sign===b.sign);
 // Device layouts saved before 0.32 are set aside. A half-finished
 // calibration could keep the wrong buttons in every later build, because
 // every copy of the game opened from disk shares one browser store.
 const VERSION='2';
 // Layouts for pads the browser has no standard mapping for. Linux browsers
 // read joydev, which numbers a pad's keys in kernel order. The Steam
 // Controller's own driver (hid-steam, used when Steam is not running) lists
 // the two trackpad touches first, so A arrives as #2, X as #4, the bumpers
 // as #6 and #7, and the D-pad clicks last as #17 to #20. Its triggers are
 // axes 7 (left) and 6 (right), resting at -1. A standard map read over this
 // makes X and Y act as shoulder buttons and leaves the D-pad dead.
 function builtin(p){
   if(p.mapping==='standard')return null;
   const id=String(p.id).toLowerCase();
   if(!/28de|steam controller/.test(id))return null;
   if(p.buttons.length===21&&p.axes.length===8)return {name:'Steam Controller',
     map:[2,3,4,5,6,7,{a:7,sign:1,rest:-1},{a:6,sign:1,rest:-1},10,11,13,14,17,18,19,20],
     axes:[0,1,2,3].map(a=>({a,sign:1}))};
   return null
 }
 const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
 function wiring(p){
   const key=VERSION+JSON.stringify([p.id,p.mapping,p.buttons.length,p.axes.length]);
   if(!profiles.has(key)){
     const saved=load(key),map=Array.isArray(saved)?saved:saved?.map,axes=saved?.axes;
     const axis=s=>valid(s?.a,Math.max(4,p.axes.length))&&[1,-1].includes(s.sign);
     const buttons=Array.isArray(map)&&map.length===16&&map.every(v=>
       valid(v,Math.max(16,p.buttons.length))||axis(v)&&Number.isFinite(v.rest)&&Math.abs(v.rest)<=1);
     const known=builtin(p),base=known?{map:known.map,axes:known.axes}:{map:defaults,axes:sticks};
     profiles.set(key,{key,base,builtin:known?.name??null,saved:buttons,
       map:buttons?map:base.map,axes:Array.isArray(axes)&&axes.length===4&&axes.every(axis)?axes:base.axes})
   }
   return profiles.get(key)
 }
 const desktop={key:'desktop',map:Array(16).fill(null)};
 const saved=load(desktop.key);
 if(Array.isArray(saved)&&saved.length===16&&saved.every(k=>k===null||typeof k==='string'&&/^[A-Za-z0-9]{1,32}$/.test(k)))desktop.map=saved;
 function save(wire){
   if(wire!==desktop)wire.saved=true;
   return store(wire.key,JSON.stringify(wire===desktop?wire.map:{map:wire.map,axes:wire.axes}))
 }
 function reset(wire){
   wire.map=wire===desktop?Array(16).fill(null):wire.base?.map??defaults;
   if(wire!==desktop)wire.axes=wire.base?.axes??sticks;
   return save(wire)
 }
 // Swap displaced actions. Binding e.g. A to physical X never leaves
 // the saber permanently unbound, and a face edit preserves the sticks.
 function bind(wire,edits){
   const map=wire.map.slice(),axes=wire.axes?.slice();
   for(const [index,value] of edits){
     if(index<16){
       const old=map.findIndex(other=>same(other,value));
       if(old!==-1)map[old]=map[index];
       map[index]=value
     }else{
       const old=axes.findIndex(other=>other.a===value.a);
       if(old!==-1)axes[old]=axes[index-16];
       axes[index-16]={a:value.a,sign:value.sign}
     }
   }
   wire.map=map;
   if(axes)wire.axes=axes;
   return save(wire)
 }
 // A raw trigger may start at -1, +1 or 0. Rescale pressure before the
 // existing attack/charge hysteresis; preserve small stick corrections.
 function button(p,b){
   if(typeof b==='number')return p.buttons[b];
   const value=Math.min(1,Math.max(0,((p.axes[b.a]??b.rest)-b.rest)*b.sign/Math.max(.2,1-b.sign*b.rest)));
   return {value,pressed:value>.5}
 }
 function decode(p,wire){
   if(wire.map===defaults&&wire.axes===sticks)return p;
   return {buttons:wire.map.map(b=>button(p,b)),axes:wire.axes.map(v=>
     wire.map.some(b=>b?.a===v.a)?0:(p.axes[v.a]??0)*v.sign)}
 }
 // Steam desktop layouts send ordinary keys or clicks instead of gamepad
 // packets. A fast tap between frames still deserves one polling cycle.
 const held=new Set(),pulse=new Set();
 const pressed={pressed:true,value:1};
 function hit(code){held.add(code);pulse.add(code)}
 function release(code){held.delete(code)}
 function clear(){held.clear();pulse.clear()}
 let last=false;
 function mix(p){
   if(!last&&!held.size&&!pulse.size)return p;
   const buttons=p?Array.from(p.buttons):[];
   last=!!(held.size||pulse.size);
   for(const [i,key] of desktop.map.entries())if(key&&(held.has(key)||pulse.has(key)))buttons[i]=pressed;
   pulse.clear();
   return {buttons,axes:p?.axes??[0,0,0,0]}
 }
 return {read,store,wiring,reset,bind,decode,desktop,hit,release,clear,mix,held,same,adopt:save}
})();
