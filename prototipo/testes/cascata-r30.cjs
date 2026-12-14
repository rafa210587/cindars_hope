'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
function observe(){
  const q=window.cascadeTest={reads:[],composites:0,finished:0,exception:[],wetOffsets:[]};
  const get=CanvasRenderingContext2D.prototype.getImageData,draw=CanvasRenderingContext2D.prototype.drawImage,raf=window.requestAnimationFrame;
  CanvasRenderingContext2D.prototype.getImageData=function(...args){
    const fromFall=new Error().stack.includes('cascataFluindo');
    try{const result=get.apply(this,args);if(fromFall)q.reads.push({w:args[2],h:args[3],result:'ok'});return result;}
    catch(err){if(fromFall)q.reads.push({w:args[2],h:args[3],result:err.name});throw err;}
  };
  CanvasRenderingContext2D.prototype.drawImage=function(...args){
    if(this.globalCompositeOperation==='copy'&&new Error().stack.includes('cascataFluindo')){
      q.composites++;if(q.wetOffsets.length<20)q.wetOffsets.push(args[2]);
    }
    return draw.apply(this,args);
  };
  window.requestAnimationFrame=function(fn){
    if(fn.name!=='frame')return raf.call(window,fn);
    return raf.call(window,t=>{try{fn(t);q.finished++;}catch(e){if(q.exception.length<3)q.exception.push(e.message);throw e;}});
  };
}
module.exports=async({load,evaluate,c,click,label,press,until,sleep,assert,errors})=>{
  const root=path.resolve(__dirname,'../..'),out=path.join(root,'prototipo/evidencia/pos-correcoes/campanha-45-r30/cascata');
  fs.mkdirSync(out,{recursive:true});
  const server=http.createServer((req,res)=>{
    const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!['prototipo','Assets'].some(d=>file.startsWith(path.join(root,d)+path.sep))||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
    const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.json':'application/json'}[path.extname(file)]||'application/octet-stream';
    res.writeHead(200,{'Content-Type':type});fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const rows=[];
  try{
    await c('Page.addScriptToEvaluateOnNewDocument',{source:'('+observe.toString()+')()'});
    for(const mode of ['file','http']){
      if(mode==='file')await load();
      else {await c('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/prototipo/index.html'});await until('document.readyState==="complete"&&!!window.Mundo');}
      await evaluate('(()=>{const s=Estado.novo();Object.assign(s,{scene:"town",x:120/1250,y:470/833,hour:12,intro:-1,tutorial:false});Estado.salvar(s,"campanha")})()');
      await click('#start');await sleep(1200);fs.writeFileSync(path.join(out,'inicio-'+mode+'.json'),JSON.stringify(await evaluate('cascadeTest'),null,2));await until('cascadeTest.reads.length>0&&cascadeTest.finished>=6');
      const before=await evaluate('cascadeTest.finished');
      await press('m','KeyM');await until('!document.querySelector("#shade").hidden');
      await label('Mercado','#panelBody button');await until('document.querySelector("#shade").dataset.panel==="market"&&!document.querySelector("#shade").hidden',400);
      await until('cascadeTest.finished>='+String(before+8));
      const result=await evaluate('({...cascadeTest,panel:document.querySelector("#shade").dataset.panel,protocol:location.protocol})');
      rows.push(result);fs.writeFileSync(path.join(out,'origens.json'),JSON.stringify(rows,null,2));
      assert.deepEqual(result.exception,[]);
      if(mode==='file'){assert.ok(result.reads.some(r=>r.result==='SecurityError'));assert.equal(result.composites,0);}
      else {assert.ok(result.reads.some(r=>r.result==='ok'));assert.ok(new Set(result.wetOffsets).size>=2);}
    }
    assert.deepEqual(errors.filter(msg=>!msg.includes('favicon.ico')),[]);
  }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
};
