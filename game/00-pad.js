// Steam Input may expose its virtual pad alongside an idle physical
// device. Listen for an intentional edge instead of trusting slot zero.
// The browser can also leave holes when a Bluetooth device goes away.
const playerPad=(()=>{
 const badge=document.getElementById('device'),previous=new Map();
 let active=null,unavailable=false;
 function status(label,hint){
   badge.textContent=label;badge.title=hint;
   badge.setAttribute('aria-label',hint)
 }
 function release(){
   if(pads.has('shoot'))cancelTrigger();
   if(sight.device==='pad')stowSight();
   sight.left=[0,0];sight.dpad=false;sight.triggers=sight.locked=0;
   lbGrab=null;
   for(const k of pads)press.delete(k);
   pads.clear()
 }
 function disconnect(){
   active=null;release();status('','');
   if(!controller)return;
   controller=false;
   if(mode==='play'||mode==='lock'){
     pauseGame();registerNotice('Pad lost   /   Reconnect or use keys',true)
   }else infoUpdate()
 }
 function select(){
   let devices;
   try{devices=navigator.getGamepads?.()||[]}
   catch{
     if(active)disconnect();
     if(!unavailable)status('PAD ?','Gamepad access blocked. Try opening the game in its own window.');
     unavailable=true;return null
   }
   if(unavailable){status('','');unavailable=false}
   let current=null,next=null,pick=null,priority=-1;
   for(const record of previous.values())record.seen=false;
   for(let i=0;i<devices.length;i++){
     const p=devices[i];
     if(!p||p.connected===false)continue;
     const index=p.index??i;
     let slot=previous.get(index);
     if(!slot||slot.name!==p.id||slot.mapping!==p.mapping||slot.axes!==p.axes.length||slot.count!==p.buttons.length){
       slot={name:p.id,index,mask:0,rest:Array.from(p.axes),mapping:p.mapping,axes:p.axes.length,count:p.buttons.length,wire:padGuide.wiring(p)};
       previous.set(index,slot)
     }
     slot.seen=true;
     if(active===slot)current=p;
     const logical=padBindings.decode(p,slot.wire);
     let mask=0;
     // Only buttons actually used by this game count. A gyro, rear grip
     // or Steam menu button must not claim control of a second device.
     for(let n=0;n<16;n++){
       const b=logical.buttons[n];
       if(b?.pressed||((n===6||n===7)&&b?.value>.32))mask|=1<<n
     }
     // A built-in layout not yet checked: any button wakes the pad, so the
     // check can find out where A really is.
     if(slot.wire.builtin&&!slot.wire.saved&&p.buttons.some(b=>b?.pressed))mask|=262144;
     // During setup, let an otherwise unused raw button wake a pad.
     if(padGuide.visible){
       if(p.buttons.some((b,n)=>n>=16&&b?.pressed))mask|=262144;
       // Expose an idle device so calibrating an axis has a neutral
       // sample before its first movement. A real edge always wins.
       if(!active&&!next){next=p;pick=slot}
       if(p.axes.some((v,n)=>n>=4&&Math.abs(v-(slot.rest[n]??0))>.52))mask|=524288
     }
     const [x=0,y=0,u=0,v=0]=logical.axes;
     if(dist(x,y)>(!active||active===slot ? .14:.35))mask|=65536;
     if(dist(u,v)>.26)mask|=131072;
     const fresh=mask&~slot.mask;
     slot.mask=mask;
     if(!fresh)continue;
     const score=(fresh&65535?4:0)+(p.mapping==='standard'?2:0)+(slot===active?1:0);
     if((!padGuide.locked||slot===active)&&score>priority){next=p;pick=slot;priority=score}
   }
   for(const [i,s] of previous)if(!s.seen)previous.delete(i);
   if(active&&!current){disconnect();return null}
   if(next&&next!==current){
     if(active)release();
     active=pick;
     current=next;
     status('PAD '+(active.index+1),'Controller '+(active.index+1)+(next.mapping==='standard'?' · Standard gamepad':active.wire?.builtin?' · '+active.wire.builtin:' · F3 sets up its buttons'))
   }
   return current
 }
 return ()=>{const p=select();return padGuide.listen(p,active,unavailable)}
})();
