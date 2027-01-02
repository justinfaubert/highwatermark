// The room and the tests share the same clip indices and contact metadata.
// No need to load the 2,004 WebP images to run a headless bout.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const text=fs.readFileSync(path.join(__dirname,'../assets/library.js'),'utf8');
const start='const library=',end=';document.currentScript.remove();';
if(!text.startsWith(start)||!text.trimEnd().endsWith(end)) throw Error('Invalid Loft library');
module.exports=JSON.parse(text.slice(start.length,text.lastIndexOf(end)));
