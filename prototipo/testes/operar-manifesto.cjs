'use strict';
// Leitura e confirmação pelos controles visíveis usados nas jornadas de campanha.
const choices="[...document.querySelectorAll('#manifest-item option')].filter(o=>o.value&&!o.disabled).map(o=>o.textContent.split(' · ').slice(0,-1).join(' · '))";
async function send({evaluate,label,until},name,quantity=1){
  if(until)await until('!document.querySelector("#shade").hidden && ('+choices+').includes('+JSON.stringify(name)+')',700);
  const selected=await evaluate(`(()=>{
    const select=document.querySelector('#manifest-item'),field=document.querySelector('#manifest-quantity');
    const index=(${choices}).indexOf(${JSON.stringify(name)});
    if(index<0)return false;
    select.value=[...select.options].filter(o=>o.value&&!o.disabled)[index].value;select.dispatchEvent(new Event('change'));
    field.value=${Number(quantity)};field.dispatchEvent(new Event('input'));
    return !document.querySelector('.manifest-send').disabled;
  })()`);
  if(!selected)throw Error('Remessa indisponível: '+name);
  await label('Confirmar envio');
}
module.exports={choices,send};
