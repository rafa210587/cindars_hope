(() => {
  'use strict';
  const limite=24*1024*1024;
  const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  const positive=n=>Number.isSafeInteger(n)&&n>0;
  // LZ sobre o JSON exato. As referências longas usam duas unidades UTF-16 sem
  // substitutos isolados. Distância e comprimento cabem em 15 bits.
  function compactarAndar(raw) {
    const head=new Int32Array(65536),prev=new Int32Array(raw.length);
    const out=[];
    let hash=0,end=0,literal=-1;
    for(let i=0;i<raw.length;i++){
      hash=((hash<<5)^raw.charCodeAt(i+2))&65535;
      let j=head[hash]-1;
      prev[i]=head[hash];head[hash]=i+1;
      if(i<end)continue;
      let best=3,distance=0;
      for(let n=0;j>=0&&i-j<=32768&&n<12;n++,j=prev[j]-1){
        if(raw[j+best]!==raw[i+best])continue;
        let len=0;
        while(len<32768&&i+len<raw.length&&raw[j+len]===raw[i+len])len++;
        if(len>best){best=len;distance=i-j;if(best>=256)break;}
      }
      if(distance){
        literal=-1;
        // Referências curtas locais e pares ASCII cabem em uma unidade.
        if(distance<=768&&best<=10)out.push(String.fromCharCode(49409+(best-4)*768+distance-1));
        else out.push(String.fromCharCode(256+distance,256+best));
        end=i+best;
      }else{
        const code=raw.charCodeAt(i);
        if(code<128&&literal>=0){
          out[out.length-1]=String.fromCharCode(33025+literal*128+code);literal=-1;
        }else{
          literal=code<128?code:-1;
          out.push(code<256?raw[i]:String.fromCharCode(256,257+(code>>8),257+(code&255)));
        }
      }
    }
    return out.join('');
  }
  function abrirAndares(history,parse=JSON.parse,limit=limite){
    if(!record(history.floors))throw Error('Histórico inválido');
    return Object.fromEntries(Object.entries(history.floors).map(([id,{size,packed}])=>{
      if(!positive(size)||size>limit||typeof packed!=='string'||!packed.length)throw Error('Tamanho inválido');
      limit-=size;
      const data=new Uint16Array(size);
      let pos=0;
      for(let i=0;i<packed.length;i++){
        const code=packed.charCodeAt(i);
        if(pos>=size)throw Error('Excesso de dados');
        if(code<256)data[pos++]=code;
        else if(code===256){
          const hi=packed.charCodeAt(++i)-257,lo=packed.charCodeAt(++i)-257;
          if(!(hi>=1&&hi<=255&&lo>=0&&lo<=255))throw Error('Literal inválido');
          data[pos++]=(hi<<8)|lo;
        }else if(code>=33025&&code<49409){
          if(pos+2>size)throw Error('Par incompleto');
          data[pos++]=(code-33025)>>7;data[pos++]=(code-33025)&127;
        }else{
          const short=code>=49409;
          const distance=short?(code-49409)%768+1:code-256;
          const len=short?Math.floor((code-49409)/768)+4:packed.charCodeAt(++i)-256;
          if(code>=54785)throw Error('Código inválido');
          if(!(distance<=pos&&distance<=32768&&len>=4&&len<=32768&&pos+len<=size))throw Error('Referência inválida');
          for(let j=0;j<len;j++){data[pos]=data[pos-distance];pos++;}
        }
      }
      if(pos!==size)throw Error('Andar incompleto');
      let raw='';
      for(let i=0;i<size;i+=8192)raw+=String.fromCharCode(...data.subarray(i,i+8192));
      return [id,parse(raw)];
    }));
  }

  const api={compactarAndar,abrirAndares,limite};
  globalThis.AndaresCompactos=api;
  if(typeof module!=='undefined')module.exports=api;
})();
