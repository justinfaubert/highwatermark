'use strict';
// The High-Water Mark as a desktop program: its own window, no browser menus,
// and the Steam Controller read straight from the kernel (see pads.js).
const {app,BrowserWindow,Menu,ipcMain}=require('electron');
const path=require('path'),fs=require('fs');
const {Pads}=require('./pads.js');

const here=process.env.HWM_HOME||path.dirname(app.getPath('exe'));
const logFile=path.join(here,'controller-log.txt');
let lines=[];
function note(line){
 const t=new Date().toISOString().replace('T',' ').slice(0,23);
 lines.push(t+'  '+line);if(lines.length>500)lines=lines.slice(-400);
 try{fs.writeFileSync(logFile,lines.join('\n')+'\n')}catch{}
}
note('The High-Water Mark '+app.getVersion()+' · Electron '+process.versions.electron+' · Chromium '+process.versions.chrome+' · '+process.platform);

// Record every input and USB device the system knows, for diagnosis.
try{note('--- /proc/bus/input/devices ---\n'+fs.readFileSync('/proc/bus/input/devices','utf8'))}catch(e){note('input devices: '+e.code)}
try{const u='/sys/bus/usb/devices',r=(d,f)=>{try{return fs.readFileSync(path.join(u,d,f),'utf8').trim()}catch{return ''}};
 note('--- USB ---\n'+fs.readdirSync(u).map(d=>r(d,'idVendor')?d+' '+r(d,'idVendor')+':'+r(d,'idProduct')+' '+r(d,'manufacturer')+' '+r(d,'product'):'').filter(Boolean).join('\n'))}catch(e){note('usb: '+e.code)}
Menu.setApplicationMenu(null);
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');

function gameFile(){
 const exe=path.dirname(app.getPath('exe'));
 for(const p of [path.join(exe,'High-Water-Mark.html'),path.join(exe,'..','High-Water-Mark.html'),path.join(__dirname,'High-Water-Mark.html')])
   if(fs.existsSync(p))return p;
 return null
}

let win=null,pads=null;
app.whenReady().then(()=>{
 win=new BrowserWindow({width:1600,height:900,fullscreen:!process.env.HWM_WINDOWED,backgroundColor:'#000000',
   title:'The High-Water Mark',autoHideMenuBar:true,show:false,
   webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:false,nodeIntegration:false,sandbox:false,
     backgroundThrottling:false,spellcheck:false}});
 win.once('ready-to-show',()=>win.show());
 const wc=win.webContents;
 // Faults the game survived, and any that stopped it, go to play-log.txt.
 const playLog=path.join(here,'play-log.txt');let faults=0;
 const fault=t=>{if(faults++<400)try{fs.appendFileSync(playLog,new Date().toISOString().replace('T',' ').slice(0,19)+'  '+t+'\n')}catch{}};
 fault('started, version '+app.getVersion());
 wc.on('console-message',(e,level,message)=>{
   const m=message??e?.message,l=level??e?.level;
   if(typeof m==='string'&&(m.startsWith('[hwm]')||l===3||l==='error'))fault(m.slice(0,900))
 });
 wc.on('render-process-gone',(e,d)=>fault('the game stopped: '+d.reason+' '+d.exitCode));
 wc.on('unresponsive',()=>fault('the game stopped answering'));
 wc.on('will-navigate',e=>e.preventDefault());
 wc.setWindowOpenHandler(()=>({action:'deny'}));
 // Keys a browser would take for itself do nothing here. F11 toggles
 // fullscreen, Ctrl+Q quits.
 wc.on('before-input-event',(e,input)=>{
   if(input.type!=='keyDown')return;
   const k=input.key.toLowerCase();
   if(input.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault();return}
   if(input.control&&k==='q'){app.quit();return}
   if((input.control||input.meta)&&['r','w','p','s','f','g','u','j','n','t','o','h','+','-','=','0','i'].includes(k))e.preventDefault();
   if(input.key==='F5'||input.key==='F12'||(input.alt&&(input.key==='ArrowLeft'||input.key==='ArrowRight')))e.preventDefault()
 });
 const file=gameFile();
 if(!file){
   note('High-Water-Mark.html was not found beside the program.');
   win.loadURL('data:text/html,'+encodeURIComponent('<body style="background:#000;color:#eee;font:20px sans-serif;padding:3em">High-Water-Mark.html is missing from this folder.</body>'));
   return
 }
 note('Game: '+file);
 win.loadFile(file);
 pads=new Pads(note,process.env.HWM_FAKE?{sys:path.join(process.env.HWM_FAKE,'sys'),dev:path.join(process.env.HWM_FAKE,'dev'),proc:path.join(process.env.HWM_FAKE,'proc')}:{});
 pads.on('state',s=>{if(!wc.isDestroyed())wc.send('pad',s)});
 pads.on('status',s=>{if(!wc.isDestroyed())wc.send('padStatus',s)});
 wc.on('did-finish-load',()=>{wc.send('padStatus',pads.status);pads.emitState(true)});
 pads.start();
 if(process.env.HWM_TEST)require(process.env.HWM_TEST)({app,win,pads,note});
});
app.on('window-all-closed',()=>{pads?.stop();app.quit()});
