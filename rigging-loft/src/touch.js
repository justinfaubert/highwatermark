'use strict';
// The same 120 Hz input path as keyboard and pad. Pointer events only say
// what the player is holding. No touch-only movement, jumps or auto parries.
function loftTouch({active,action,playable}){
 const $=s=>document.querySelector(s);
 const choice=new URLSearchParams(location.search).get('touch');
 const enabled=choice!==null?choice!=='0':matchMedia('(pointer: coarse)').matches||(navigator.maxTouchPoints>0&&matchMedia('(max-width: 1100px)').matches);
 if(!enabled)return {enabled:false,clear(){},held(){return false}};
 document.documentElement.classList.add('handheld');

 const circle=$('#windrose'),stick=$('#tiller'),hands=$('#hands');
 const buttons=[...hands.querySelectorAll('button')],heldBy=new Map();
 let axis,owner=null;
 const input={enabled:true,x:0,y:0,held,clear,status};
 function held(key){
   for(const thumb of heldBy.values())
     if(thumb.key===key||key==='KeyE'&&thumb.grip)return true;
   return false;
 }
 function light(){
   for(const b of buttons)b.classList.toggle('live',held(b.dataset.press));
 }
 function clear(){
   owner=null;input.x=input.y=0;stick.style.transform='';
   circle.classList.remove('live');heldBy.clear();light();
 }
 function steer(e){
   const dx=(e.clientX-axis.x)/axis.r,dy=(e.clientY-axis.y)/axis.r;
   const radius=Math.hypot(dx,dy),amp=Math.min(1,radius);
   // The dotted inner ring is the walk band. Deliberately widen the
   // vertical spoke for climbing, so small tremors don't pump the rope.
   input.x=Math.abs(dx)<.35*Math.abs(dy)?0:Math.max(-1,Math.min(dx,1));
   input.y=Math.abs(dy)<.41*Math.abs(dx)?0:Math.max(-1,Math.min(dy,1));
   const scale=axis.r*amp/(radius||1);
   stick.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';
 }
 circle.onpointerdown=e=>{
   e.preventDefault();
   if(owner!==null||!playable())return;
   circle.setPointerCapture(owner=e.pointerId);
   const box=circle.getBoundingClientRect();
   axis={x:box.x+box.width/2,y:box.y+box.height/2,r:box.width*.34};
   circle.classList.add('live');active();steer(e);
 };
 circle.onpointermove=e=>{if(owner===e.pointerId)steer(e)};
 circle.onlostpointercapture=circle.onpointerup=circle.onpointercancel=e=>{
   if(owner!==e.pointerId)return;
   owner=null;input.x=input.y=0;stick.style.transform='';
   circle.classList.remove('live');
 };
 function press(id,key){
   const old=heldBy.get(id);
   if(old?.key===key)return;
   // Slide Grip → Jump (or Cut) to kick from a rope without dropping it
   // one frame too early. The same thumb can reach again until it lifts.
   heldBy.set(id,{key,grip:key==='KeyE'||!!old?.grip});
   active(key);light();
 }
 hands.onpointerdown=e=>{
   e.preventDefault();
   const b=e.target.closest('button');
   if(!b||!playable())return;
   hands.setPointerCapture(e.pointerId);
   press(e.pointerId,b.dataset.press);
 };
 hands.onpointermove=e=>{
   if(!heldBy.has(e.pointerId))return;
   const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-press]');
   if(b)press(e.pointerId,b.dataset.press);
 };
 hands.onpointercancel=hands.onpointerup=hands.onlostpointercapture=e=>{
   if(heldBy.delete(e.pointerId))light();
 };
 $('#rail [data-go=full]').hidden=!document.fullscreenEnabled;
 const watch=$('#rail [data-go=demo]'),prompt=$('#prompt');
 function status(hint,demo){
   if(prompt.textContent!==hint)prompt.textContent=hint;
   if(watch.getAttribute('aria-pressed')!==String(demo))watch.setAttribute('aria-pressed',String(demo));
 }
 for(const b of document.querySelectorAll('[data-go]')){
   b.onclick=()=>action(b.dataset.go);
 }
 // Suppress the synthetic left mouse click after a tap on bare scenery.
 $('canvas').addEventListener('pointerdown',e=>{if(e.pointerType==='touch')e.preventDefault()});
 $('figure').addEventListener('contextmenu',e=>e.preventDefault());
 return input;
}
