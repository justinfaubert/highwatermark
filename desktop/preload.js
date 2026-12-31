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
Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{
 if(pad&&pad.connected)return [{id:pad.id,index:0,connected:true,mapping:'standard',timestamp:pad.t,
   axes:pad.axes.slice(),buttons:pad.buttons.map(button),vibrationActuator:null}];
 // Without the native reader, let standard pads through (Xbox, PlayStation,
 // Switch, Steam's virtual pad). A raw Valve device is never passed on.
 return Array.from(engine()).map(p=>p&&p.mapping==='standard'&&!/28de|steam controller/i.test(p.id||'')?p:null)
}});

for(const type of ['contextmenu','dragover','drop'])window.addEventListener(type,e=>e.preventDefault(),true);
window.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()},true);
window.addEventListener('auxclick',e=>e.preventDefault(),true);

// One line at the top of the screen when the controller situation changes.
let shown='',hideAt=0,box=null;
function tell(){
 if(!status)return;
 let text='',stay=false;
 if(status.pad)text=status.pad+' connected.';
 else if(status.steam){
   text='Steam is running, so it has taken the Steam Controller and turns it into a mouse and keyboard. Quit Steam (Steam menu → Exit), then press any button.';stay=true
 }
 if(!text||text===shown){if(!text&&box){box.remove();box=null;shown=''}return}
 shown=text;
 const put=()=>{
   if(!box){box=document.createElement('div');
     box.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483647;max-width:min(92vw,900px);'+
       'padding:10px 18px;background:rgba(6,9,14,.9);color:#f4ead4;font:600 17px/1.35 system-ui,sans-serif;border:1px solid #c9a24a;border-radius:6px;pointer-events:none;text-align:center';
     document.documentElement.appendChild(box)}
   box.textContent=text;hideAt=stay?0:performance.now()+4000
 };
 if(document.documentElement)put();else addEventListener('DOMContentLoaded',put,{once:true})
}
setInterval(()=>{if(box&&hideAt&&performance.now()>hideAt){box.remove();box=null}},500);
