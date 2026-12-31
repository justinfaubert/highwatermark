'use strict';
// Reads controllers straight from the Linux kernel (evdev), the way native
// games do, and reports them as one standard gamepad. Buttons are matched by
// what the driver says they are (BTN_A, BTN_X, ...), never by the order a
// browser happens to number them in.
//
// The Steam Controller only shows up here when Steam is closed: then the
// kernel's own driver (hid-steam) presents it as a gamepad and switches off
// its mouse-and-keyboard mode as soon as this file is opened. While Steam is
// running, Steam takes the controller and turns it into a mouse and keyboard
// for every program it did not launch, so there is nothing here to read.
const fs=require('fs'),path=require('path'),EventEmitter=require('events');
const EV_SYN=0,EV_KEY=1,EV_ABS=3,SYN_REPORT=0,SYN_DROPPED=3;
// Standard gamepad order: A B X Y LB RB LT RT Back Start L3 R3 Up Down Left Right Home, then extras.
const NAMES=['A','B','X','Y','LB','RB','LT','RT','Back','Start','Stick click','Pad click','Up','Down','Left','Right','Steam','Left grip','Right grip'];
const KEYS={0x130:0,0x131:1,0x133:2,0x134:3,0x136:4,0x137:5,0x138:6,0x139:7,0x13a:8,0x13b:9,0x13d:10,0x13e:11,
 0x220:12,0x221:13,0x222:14,0x223:15,0x13c:16,0x150:17,0x151:18};
// The rear grips repeat a front button so the right thumb can stay on the
// pad: right grip jumps (A), left grip grabs (LB). Remappable in the game.
const MIRROR={17:4,18:0};
const ABS_X=0,ABS_Y=1,ABS_Z=2,ABS_RX=3,ABS_RY=4,ABS_RZ=5,ABS_HAT0X=0x10,ABS_HAT0Y=0x11,ABS_HAT2X=0x14,ABS_HAT2Y=0x15;
function bit(map,n){
 // sysfs writes capability bitmaps as hex words, most significant first.
 const words=String(map||'').trim().split(/\s+/).reverse(),w=words[Math.floor(n/64)];
 return !!w&&((BigInt('0x'+w)>>BigInt(n%64))&1n)===1n
}
class Pads extends EventEmitter{
 constructor(note,{sys='/sys/class/input',dev='/dev/input',proc='/proc'}={}){
   super();this.note=note;this.sys=sys;this.devdir=dev;this.proc=proc;
   this.dev=null;this.stream=null;this.rest=Buffer.alloc(0);
   this.status={pad:null,steam:false,seen:[]};
   this.reset();this.failed=new Map();this.pressLog=0
 }
 reset(){this.buttons=new Array(19).fill(0);this.axes=[0,0,0,0];this.hat=[0,0];this.lo={};this.hi={};this.dirty=true}
 start(){
   this.steam();this.scan();
   this.timer=setInterval(()=>{if(!this.dev)this.scan()},1500);
   this.steamTimer=setInterval(()=>this.steam(),4000)
 }
 stop(){clearInterval(this.timer);clearInterval(this.steamTimer);this.close()}
 // Is Steam running? Then it owns the Steam Controller.
 steam(){
   let found=false;
   try{for(const pid of fs.readdirSync(this.proc)){
     if(!/^\d+$/.test(pid))continue;
     let comm='';try{comm=fs.readFileSync(path.join(this.proc,pid,'comm'),'utf8').trim()}catch{continue}
     if(comm==='steam'||comm==='steamwebhelper'){found=true;break}
   }}catch{}
   if(found!==this.status.steam){this.status.steam=found;this.note('Steam '+(found?'is running':'is not running'));this.report()}
 }
 list(){
   const out=[];let names=[];
   try{names=fs.readdirSync(this.sys).filter(n=>/^event\d+$/.test(n))}catch{}
   for(const n of names){
     const d=path.join(this.sys,n,'device'),rd=f=>{try{return fs.readFileSync(path.join(d,f),'utf8').trim()}catch{return ''}};
     const keys=rd('capabilities/key'),abs=rd('capabilities/abs'),name=rd('name');
     const pad=(bit(keys,0x130)||bit(keys,0x131))&&!/motion|sensor|accel|touchpad|keyboard|mouse/i.test(name);
     out.push({node:path.join(this.devdir,n),event:n,name,vendor:rd('id/vendor'),product:rd('id/product'),pad,abs})
   }
   return out
 }
 scan(){
   const all=this.list(),pads=all.filter(d=>d.pad);
   const summary=pads.map(d=>d.event+' '+d.name+' ['+d.vendor+':'+d.product+']').join('; ')||'none';
   if(summary!==this.lastSummary){this.lastSummary=summary;this.note('Gamepads the kernel reports: '+summary);this.status.seen=pads.map(d=>d.name);this.report()}
   // Only the Steam Controller (and Deck) are read here. Xbox, PlayStation and
   // Switch pads, and Steam's own virtual pad, reach the game through the
   // browser engine with a standard mapping already.
   for(const d of pads.filter(d=>d.vendor==='28de'&&['1102','1142','1205'].includes(d.product))){
     const last=this.failed.get(d.node);if(last&&Date.now()-last<15000)continue;
     if(this.open(d))return
   }
 }
 // Non-blocking reads, polled every 4 ms: a read that waits for the next
 // event would hold a worker thread and keep the program from closing.
 open(d){
   let fd;
   try{fd=fs.openSync(d.node,fs.constants.O_RDONLY|fs.constants.O_NONBLOCK)}catch(e){
     this.failed.set(d.node,Date.now());this.note('Cannot read '+d.node+' ('+d.name+'): '+e.code+'. The system has not given this user access to the controller.');return false
   }
   this.reset();this.dev=d;this.valve=true;this.fd=fd;this.chunk=Buffer.alloc(24*64);
   this.poll=setInterval(()=>this.pump(),4);
   this.status.pad=d.name;this.note('Reading '+d.name+' from '+d.node);this.report();this.emitState(true);
   return true
 }
 pump(){
   for(let i=0;i<32&&this.fd!=null;i++){
     let n=0;
     try{n=fs.readSync(this.fd,this.chunk,0,this.chunk.length,null)}catch(e){
       if(e.code==='EAGAIN'||e.code==='EWOULDBLOCK')return;
       this.note('Lost '+(this.dev?.name||'controller')+': '+e.code);if(this.dev)this.failed.set(this.dev.node,Date.now());this.close();return
     }
     if(!n)return;
     this.data(Buffer.from(this.chunk.subarray(0,n)))
   }
 }
 close(){
   clearInterval(this.poll);this.poll=null;
   if(this.fd!=null){try{fs.closeSync(this.fd)}catch{}this.fd=null}
   if(this.dev){this.dev=null;this.status.pad=null;this.reset();this.report();this.emitState(true)}
 }
 data(chunk){
   let buf=this.rest.length?Buffer.concat([this.rest,chunk]):chunk,o=0;
   for(;o+24<=buf.length;o+=24){
     const type=buf.readUInt16LE(o+16),code=buf.readUInt16LE(o+18),value=buf.readInt32LE(o+20);
     if(type===EV_KEY)this.key(code,value);
     else if(type===EV_ABS)this.abs(code,value);
     else if(type===EV_SYN&&code===SYN_REPORT)this.emitState();
     else if(type===EV_SYN&&code===SYN_DROPPED)this.dirty=true
   }
   this.rest=buf.subarray(o)
 }
 key(code,value){
   const i=KEYS[code];if(i==null)return;
   const v=value?1:0;if(this.buttons[i]===v)return;
   this.buttons[i]=v;this.dirty=true;
   if(v&&this.pressLog<60){this.pressLog++;this.note('Pressed '+NAMES[i]+' (code 0x'+code.toString(16)+')')}
 }
 // Axis ranges: the Steam Controller's driver uses ±32767 for sticks and
 // pads and 0..255 for triggers; Xbox pads use ±32768 and 0..255 or 0..1023.
 // Anything else is learned from what it sends.
 norm(code,value,lo,hi){
   if(this.lo[code]==null||value<this.lo[code])this.lo[code]=Math.min(value,lo);
   if(this.hi[code]==null||value>this.hi[code])this.hi[code]=Math.max(value,hi);
   return [this.lo[code],this.hi[code]]
 }
 stick(code,value){
   const [lo,hi]=this.norm(code,value,this.valve?-32767:-32768,32767);
   const mid=(lo+hi)/2,half=(hi-lo)/2||1;
   return Math.max(-1,Math.min(1,(value-mid)/half))
 }
 trigger(code,value){
   const [lo,hi]=this.norm(code,value,0,255);
   return Math.max(0,Math.min(1,(value-lo)/((hi-lo)||1)))
 }
 abs(code,value){
   if(code===ABS_X)this.axes[0]=this.stick(code,value);
   else if(code===ABS_Y)this.axes[1]=this.stick(code,value);
   else if(code===ABS_RX)this.axes[2]=this.stick(code,value);
   else if(code===ABS_RY)this.axes[3]=this.stick(code,value);
   else if(code===ABS_HAT2Y||(!this.valve&&code===ABS_Z))this.buttons[6]=this.trigger(code,value);
   else if(code===ABS_HAT2X||(!this.valve&&code===ABS_RZ))this.buttons[7]=this.trigger(code,value);
   else if(code===ABS_HAT0X&&!this.valve){this.buttons[14]=value<0?1:0;this.buttons[15]=value>0?1:0}
   else if(code===ABS_HAT0Y&&!this.valve){this.buttons[12]=value<0?1:0;this.buttons[13]=value>0?1:0}
   else return;
   this.dirty=true
 }
 emitState(force=false){
   if(!this.dirty&&!force)return;
   this.dirty=false;
   const b=this.buttons.slice();
   for(const [from,to] of Object.entries(MIRROR))if(b[from])b[to]=1;
   this.emit('state',{connected:!!this.dev,id:this.dev?this.dev.name+' (native)':'',axes:this.axes.slice(),buttons:b,t:performance.now()})
 }
 report(){this.emit('status',{...this.status})}
}
module.exports={Pads,NAMES,bit};
