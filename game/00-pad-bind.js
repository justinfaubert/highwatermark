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
 const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
 function wiring(p){
   const key=JSON.stringify([p.id,p.mapping,p.buttons.length,p.axes.length]);
   if(!profiles.has(key)){
     const saved=load(key),map=Array.isArray(saved)?saved:saved?.map,axes=saved?.axes;
     const axis=s=>valid(s?.a,Math.max(4,p.axes.length))&&[1,-1].includes(s.sign);
     const buttons=Array.isArray(map)&&map.length===16&&map.every(v=>
       valid(v,Math.max(16,p.buttons.length))||axis(v)&&Number.isFinite(v.rest)&&Math.abs(v.rest)<=1);
     profiles.set(key,{key,map:buttons?map:defaults,axes:Array.isArray(axes)&&axes.length===4&&axes.every(axis)?axes:sticks})
   }
   return profiles.get(key)
 }
 const desktop={key:'desktop',map:Array(16).fill(null)};
 const saved=load(desktop.key);
 if(Array.isArray(saved)&&saved.length===16&&saved.every(k=>k===null||typeof k==='string'&&/^[A-Za-z0-9]{1,32}$/.test(k)))desktop.map=saved;
 function save(wire){
   return store(wire.key,JSON.stringify(wire===desktop?wire.map:{map:wire.map,axes:wire.axes}))
 }
 function reset(wire){
   wire.map=wire===desktop?Array(16).fill(null):defaults;
   if(wire!==desktop)wire.axes=sticks;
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
 return {read,store,wiring,reset,bind,decode,desktop,hit,release,clear,mix,held,same}
})();
