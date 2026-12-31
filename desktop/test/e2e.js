// Runs inside the app's main process (HWM_TEST). Drives the fake controller
// and reads the game's state from the page.
const fs=require('fs'),path=require('path'),{key,syn,abs}=require('./fake.js');
module.exports=({app,win,pads,note})=>{
 const out=(...a)=>{fs.appendFileSync(process.env.HWM_OUT,a.join(' ')+'\n')};
 const js=s=>win.webContents.executeJavaScript(s);
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 win.webContents.once('did-finish-load',async()=>{
   try{
     for(let i=0;i<120;i++){if(await js("document.body&&document.body.dataset.mode")==='title')break;await wait(500)}
     out('mode',await js("document.body.dataset.mode"));
     const fifo=path.join(process.env.HWM_FAKE,'dev','event7');
     if(fs.existsSync(fifo)){
       const w=fs.openSync(fifo,'w');
       await wait(400);
       out('pads',await js("JSON.stringify(navigator.getGamepads().map(p=>p&&{id:p.id,mapping:p.mapping,n:p.buttons.length}))"));
       fs.writeSync(w,Buffer.concat([key(0x130,1),syn()]));await wait(300);
       fs.writeSync(w,Buffer.concat([key(0x130,0),syn()]));await wait(1500);
       out('after A',await js("JSON.stringify(document.body.dataset)"));
       fs.writeSync(w,Buffer.concat([abs(0,32767),syn()]));await wait(800);
       out('stick right',await js("JSON.stringify(navigator.getGamepads()[0].axes)"));
       fs.writeSync(w,Buffer.concat([abs(0,0),syn()]));
     }
     await wait(500);
     out('banner',await js("[...document.querySelectorAll('div')].map(d=>d.style.zIndex==='2147483647'?d.textContent:'').join('')"));
     out('contextmenu blocked',await js("(()=>{const e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});document.body.dispatchEvent(e);return e.defaultPrevented})()"));
     win.webContents.sendInputEvent({type:'keyDown',keyCode:'F3'});win.webContents.sendInputEvent({type:'keyUp',keyCode:'F3'});await wait(600);
     out('panel open',await js("document.getElementById('pad-fit').open"),await js("document.getElementById('pad-name').textContent"));
     out('panel options',await js("['enter','source','keys','learn','all'].map(id=>id+':'+(document.getElementById('pad-'+id).hidden?'hidden':'shown')).join(' ')"));
   }catch(e){out('ERROR',e.stack)}
   app.quit()
 });
};
