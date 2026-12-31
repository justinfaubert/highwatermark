'use strict';
// Runs inside the game page before the game. Hands the game the controller
// read by the main process as a standard gamepad, and switches off the
// browser habits that have no place in a game: the right-click menu, the
// middle-click scroller, dropping files onto the window.
const {ipcRenderer}=require('electron');
let pad=null,status=null;
const button=v=>({pressed:v>.5,touched:v>0,value:v});
ipcRenderer.on('pad',(e,s)=>{pad=s});
ipcRenderer.on('padStatus',(e,s)=>{status=s;tell()});
window.hwmNative={get status(){return status},get pad(){return pad}};

const engine=navigator.getGamepads?navigator.getGamepads.bind(navigator):()=>[];
// Xbox-style pads that Chromium leaves unmapped (Steam's virtual pad,
// 28de:11ff, is one) arrive in the kernel's xpad order: A B X Y LB RB Back
// Start Guide LS RS, axes LX LY LT RX RY RT HatX HatY. Turn them into the
// standard layout, the same way Chromium maps a real Xbox 360 pad.
const xstyle=p=>/x-?box|xinput|11ff|028e|steam/i.test(p.id)&&p.buttons.length>=10&&p.axes.length>=6;
function standard(p){
 const B=i=>{const b=p.buttons[i];return b?{pressed:b.pressed,touched:b.touched,value:b.value}:button(0)};
 const T=i=>button(Math.max(0,((p.axes[i]??-1)+1)/2));
 const hx=p.axes[6]??0,hy=p.axes[7]??0;
 const buttons=[B(0),B(1),B(2),B(3),B(4),B(5),T(2),T(5),B(6),B(7),B(9),B(10),
   button(hy<-.5?1:0),button(hy>.5?1:0),button(hx<-.5?1:0),button(hx>.5?1:0),B(8)];
 return {id:p.id,index:p.index,connected:p.connected,mapping:'standard',timestamp:p.timestamp,
   axes:[p.axes[0]??0,p.axes[1]??0,p.axes[3]??0,p.axes[4]??0],buttons,vibrationActuator:p.vibrationActuator||null}
}
Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{
 if(pad&&pad.connected)return [{id:pad.id,index:0,connected:true,mapping:'standard',timestamp:pad.t,
   axes:pad.axes.slice(),buttons:pad.buttons.map(button),vibrationActuator:null}];
 // Every pad goes through. Unmapped Xbox-style pads are given the standard
 // layout; anything else is left for the controller panel (F3) to learn.
 // The game itself follows whichever pad is being pressed.
 return Array.from(engine()).map(p=>!p?null:p.mapping==='standard'?p:xstyle(p)?standard(p):p)
}});

for(const type of ['contextmenu','dragover','drop'])window.addEventListener(type,e=>e.preventDefault(),true);
window.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()},true);
window.addEventListener('auxclick',e=>e.preventDefault(),true);
// No on-screen notices from the program. What it finds goes to
// controller-log.txt beside the program, nowhere else.
function tell(){}
