// The instrumented HTML is too large for a single Chromium protocol message.
// Serve its original bytes on loopback and keep normal, same-origin asset loads.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
module.exports=async function serveGame(page,root,body){
 const server=http.createServer((req,res)=>{
   if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(body);return}
   if(!/^\/assets\/(bg|hero|concept|foes|sound)\/[\w.-]+\.(png|webp|mp3)$/.test(req.url)){
     res.writeHead(404);res.end();return
   }
   res.setHeader('Content-Type',req.url.endsWith('.webp')?'image/webp':req.url.endsWith('.png')?'image/png':'audio/mpeg');
   fs.createReadStream(path.join(root,req.url)).on('error',()=>{res.writeHead(404);res.end()}).pipe(res)
 });
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 page.once('close',()=>server.close());
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
}
