// Instrument a temporary page without decoding the embedded assets. The offline
// release can exceed V8's maximum string length, even before adding the hooks.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');

module.exports=function writeGame(file,hook,{web=false,onPlay=''}={}){
 const src=fs.readFileSync(path.join(root,web?'index.html':'High-Water-Mark.html'));
 const boot=src.lastIndexOf('\nboot();');
 if(boot<0)throw Error('Game boot call missing');
 const play='function play(event,contact){';
 const at=onPlay?src.lastIndexOf(play,boot):boot;
 if(at<0)throw Error('Sound play hook missing');

 if(web)fs.symlinkSync(path.join(root,'assets'),path.join(path.dirname(file),'assets'),'dir');
 const split=onPlay?at+Buffer.byteLength(play):boot;
 fs.writeFileSync(file,src.subarray(0,split),{flag:'wx'});
 if(onPlay){
   fs.appendFileSync(file,onPlay);
   fs.appendFileSync(file,src.subarray(split,boot));
 }
 fs.appendFileSync(file,'\n'+hook);
 fs.appendFileSync(file,src.subarray(boot));
}
