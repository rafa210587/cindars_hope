'use strict';
// Sessão interativa. Apenas teclado, ponteiro e texto visível, sem ler o save.
const fs=require('node:fs'),readline=require('node:readline');
module.exports=async({c,load,evaluate,press,sleep,viewport,errors})=>{
  const dir=fs.mkdtempSync('Library/semana-jogavel-');
  const input=readline.createInterface({input:process.stdin,terminal:false});
  let n=0;
  async function tela(){
    await sleep(450);
    const nome=dir+'/'+(++n)+'.jpg';
    fs.writeFileSync(nome,Buffer.from((await c('Page.captureScreenshot',{format:'jpeg',quality:86})).data,'base64'));
    const texto=await evaluate('document.body.innerText');
    fs.writeFileSync(nome+'.txt',texto);
    console.log(nome,texto.slice(-550),errors.slice(-1));
  }
  await viewport(1280,800);await load();await tela();
  for await(const linha of input){
    if(linha.trim()==='fim')break;
    fs.appendFileSync(dir+'/passos.txt',linha+'\n');
    for(const passo of linha.trim().split(';')){
      const [k,x,y]=passo.trim().split(' ');
      if(k==='tela')await viewport(+x,+y);
      else if(k==='reabrir')await load();
      else if(k==='esperar')await sleep(+x);
      else if(k==='foto')await tela();
      else if(k==='ver'){
        const alvo=passo.trim().slice(4);
        let ok=false;
        for(let i=0;i<50&&!ok;i++){
          ok=await evaluate('document.body.innerText.includes('+JSON.stringify(alvo)+')');
          if(!ok)await sleep(300);
        }
        if(!ok){console.log('Não apareceu',alvo);break;}
      }
      else if(k==='clique'||k==='botao'){
        let ponto={x:+x,y:+y};
        if(k==='botao'){
          const nome=passo.trim().slice(6);
          ponto=await evaluate(`(()=>{
            const texto=${JSON.stringify(nome)};
            const b=[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&!b.closest('[inert]')&&!b.disabled&&
              [b.innerText,b.title,b.getAttribute('aria-label')].some(t=>t?.trim().startsWith(texto)));
            if(!b)return null;
            b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
            const r=b.getBoundingClientRect();
            return {x:r.x+r.width/2,y:r.y+r.height/2};
          })()`);
          if(!ponto){console.log('Botão ausente',nome);break;}
        }
        for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...ponto,button:'left',clickCount:1});
      }else if(k){
        const code=k.length===1?'Key'+k.toUpperCase():k;
        if(x){
          await c('Input.dispatchKeyEvent',{type:'keyDown',key:k,code});
          await sleep(+x);
          await c('Input.dispatchKeyEvent',{type:'keyUp',key:k,code});
        }else await press(k,code);
      }
      await sleep(240);
    }
    await tela();
  }
  input.close();
};
