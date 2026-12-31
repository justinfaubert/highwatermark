// A fake /sys, /dev and /proc holding one Steam Controller as hid-steam presents it.
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
function bitmap(bits){
 const max=Math.max(...bits),words=new Array(Math.floor(max/64)+1).fill(0n);
 for(const b of bits)words[Math.floor(b/64)]|=1n<<BigInt(b%64);
 return words.reverse().map(w=>w.toString(16)).join(' ')
}
function make(root,{steam=false,pad=true}={}){
 fs.rmSync(root,{recursive:true,force:true});
 const dev=path.join(root,'sys','event7','device');
 fs.mkdirSync(path.join(dev,'id'),{recursive:true});fs.mkdirSync(path.join(dev,'capabilities'),{recursive:true});
 fs.mkdirSync(path.join(root,'dev'),{recursive:true});fs.mkdirSync(path.join(root,'proc','4242'),{recursive:true});
 fs.writeFileSync(path.join(root,'proc','4242','comm'),steam?'steam\n':'bash\n');
 // A keyboard too, which must be ignored.
 const kb=path.join(root,'sys','event3','device');fs.mkdirSync(path.join(kb,'id'),{recursive:true});fs.mkdirSync(path.join(kb,'capabilities'),{recursive:true});
 fs.writeFileSync(path.join(kb,'name'),'AT Translated Set 2 keyboard\n');fs.writeFileSync(path.join(kb,'id','vendor'),'0001\n');fs.writeFileSync(path.join(kb,'id','product'),'0001\n');
 fs.writeFileSync(path.join(kb,'capabilities','key'),bitmap([1,2,3,30,57])+'\n');
 if(!pad)return root;
 fs.writeFileSync(path.join(dev,'name'),'Steam Controller\n');
 fs.writeFileSync(path.join(dev,'id','vendor'),'28de\n');fs.writeFileSync(path.join(dev,'id','product'),'1102\n');
 const keys=[0x121,0x122,0x130,0x131,0x133,0x134,0x136,0x137,0x138,0x139,0x13a,0x13b,0x13c,0x13d,0x13e,0x150,0x151,0x220,0x221,0x222,0x223];
 fs.writeFileSync(path.join(dev,'capabilities','key'),bitmap(keys)+'\n');
 fs.writeFileSync(path.join(dev,'capabilities','abs'),bitmap([0,1,3,4,0x12,0x13,0x14,0x15])+'\n');
 execSync('mkfifo '+JSON.stringify(path.join(root,'dev','event7')));
 return root
}
function ev(type,code,value){const b=Buffer.alloc(24);b.writeUInt16LE(type,16);b.writeUInt16LE(code,18);b.writeInt32LE(value,20);return b}
const syn=()=>ev(0,0,0),key=(c,v)=>ev(1,c,v),abs=(c,v)=>ev(3,c,v);
module.exports={make,ev,syn,key,abs,bitmap};
