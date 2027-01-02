'use strict';
// Run against miniature games. Never launch the user's app or use its profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const find=require('../game-file.js');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'hwm update '));
const src=path.join(root,'build'),desktop=path.join(src,'desktop');
const install=path.join(root,'Play','High-Water-Mark'),app=path.join(install,'resources','app');
const name='High-Water-Mark.html',nested=path.join(install,name),browser=path.join(root,'Play',name);
const version=require('../package.json').version;
const page=v=>'<html><head>'+(v?'<meta name="hwm-version" content="'+v+'">':'')+'<title>The High-Water Mark</title></head></html>';
function update(...args){
 const r=spawnSync('python3',[path.join(desktop,'update.py'),install,...args],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr)
}
try{
 fs.mkdirSync(app,{recursive:true});
 fs.writeFileSync(path.join(install,'high-water-mark'),'launcher');
 fs.cpSync(path.resolve(__dirname,'..'),desktop,{recursive:true});
 const staged=path.join(src,name),notes=[];
 const pick=()=>find(install,app,n=>notes.push(n));
 fs.writeFileSync(staged,page(version));
 fs.writeFileSync(nested,page('0.34.0'));
 fs.writeFileSync(browser,page('0.35.0'));
 assert.equal(pick().file,nested,'standalone ignores files outside the package');
 update('--pair');
 assert.equal(fs.readFileSync(nested,'utf8'),page(version));
 assert.equal(pick().file,nested);
 assert.equal(fs.realpathSync(browser),nested);
 const backup=path.join(install,fs.readdirSync(install).find(n=>n.startsWith('previous-builds-')));
 assert.equal(fs.readFileSync(path.join(backup,'desktop-'+name),'utf8'),page('0.34.0'));
 assert.equal(fs.readFileSync(path.join(backup,'browser-'+name),'utf8'),page('0.35.0'));
 update();
 assert.equal(notes.length,0);
 // Simulate manually replacing a link, both before and after version tags.
 fs.unlinkSync(browser);
 fs.writeFileSync(nested,page());
 fs.writeFileSync(browser,page());
 fs.utimesSync(nested,1,1);
 assert.equal(pick().file,browser);
 fs.writeFileSync(nested,page('0.9.0'));
 fs.writeFileSync(browser,page('0.10.0'));
 fs.utimesSync(browser,1,1);
 assert.equal(pick().file,browser,'newer pass wins over timestamps');
 fs.writeFileSync(nested,page('0.35.0'));
 assert.equal(pick().file,nested);
 fs.writeFileSync(browser,page('9.0.0').slice(0,-6));
 assert.equal(pick().file,nested,'partial newer file ignored');
 fs.writeFileSync(browser,'unrelated page');
 assert.equal(pick().file,nested);
 assert.throws(()=>update(),/Unrecognized game/);
 assert.equal(fs.readFileSync(browser,'utf8'),'unrelated page');
 fs.writeFileSync(browser,page('9.0.0'));
 assert.throws(()=>update(),/refusing to downgrade/);
 fs.writeFileSync(browser,page('0.35.0'));
 fs.writeFileSync(staged,page(version).slice(0,-6));
 assert.throws(()=>update(),/Incomplete build/);
 assert.equal(fs.readFileSync(nested,'utf8'),page('0.35.0'));
 console.log('PASS desktop migration, browser link, split launcher, version selection and failed updates')
}finally{fs.rmSync(root,{recursive:true,force:true})}
