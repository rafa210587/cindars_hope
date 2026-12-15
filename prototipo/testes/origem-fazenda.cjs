'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function(c,until){
    const root=fs.realpathSync(path.join(__dirname,'..'));
    const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png',
      '.webp':'image/webp','.jpg':'image/jpeg','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'};
    const server=require('node:http').createServer((req,res)=>{
      try{
        const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
        if(name==='/favicon.ico'){res.writeHead(204);res.end();return;}
        const file=fs.realpathSync(path.join(root,name));
        if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error();
        res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
        fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
      }catch{res.writeHead(404);res.end();}
    });
    await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
    server.unref();
    const load=async()=>{
      await c('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/index.html'});
      await until('document.readyState==="complete" && !!globalThis.Mundo');
    };
    return {server,load};
};
