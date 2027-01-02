'use strict';
const fs=require('fs'),path=require('path');
const name='High-Water-Mark.html';

// Read just the header, even for an offline game hundreds of MB long.
function inspect(file){
 let fd;
 try{
   fd=fs.openSync(file,'r');
   const stat=fs.fstatSync(fd);
   if(!stat.isFile())return null;
   const buf=Buffer.alloc(4096),n=fs.readSync(fd,buf,0,buf.length,0);
   const head=buf.toString('utf8',0,n);
   if(!head.includes('<title>The High-Water Mark'))return null;
   // An interrupted manual installation may have copied only the first bytes.
   const tail=Buffer.alloc(Math.min(128,stat.size));
   if(fs.readSync(fd,tail,0,tail.length,stat.size-tail.length)!==tail.length||
      !tail.toString('utf8').trimEnd().endsWith('</html>'))return null;
   const version=head.match(/<meta name="hwm-version" content="(\d+\.\d+\.\d+)">/)?.[1];
   return {file,version,stat}
 }catch{return null}
 finally{if(fd!==undefined)fs.closeSync(fd)}
}

module.exports=function gameFile(exe,resources,note){
 const installed=inspect(path.join(exe,name));
 const paired=fs.existsSync(path.join(resources,'paired'));
 // A standalone copy in Downloads must not be displaced by a neighbour.
 if(installed&&!paired)return installed;
 const sibling=inspect(path.join(exe,'..',name));
 if(!installed)return sibling||inspect(path.join(resources,name));
 if(!sibling||installed.stat.dev===sibling.stat.dev&&installed.stat.ino===sibling.stat.ino)return installed;
 // A manual rename can replace the browser link. Prefer a higher pass even
 // when the older file was copied more recently. Time only breaks ties.
 const order=(sibling.version||'0').localeCompare(installed.version||'0','en',{numeric:true});
 const chosen=(order||sibling.stat.mtimeMs-installed.stat.mtimeMs)>0?sibling:installed;
 note('Split installation detected. Run desktop/update.py --pair to restore the link.');
 return chosen
};
