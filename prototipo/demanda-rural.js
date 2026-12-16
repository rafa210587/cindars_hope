// Todas as qualidades da mesma cultura dividem a demanda. O preço do dia
// usa apenas dias já encerrados, inclusive quando a caixa é paga de manhã.
(()=>{
  'use strict';
  const special=['sunbell','sunpepper','vale_pumpkin','frost_turnip'];
  const family=id=>id.replace(/_(gold|silver|senya[123])$/,'');
  const season=day=>Math.floor((day-1)/28)%4;
  const crops=new Map();
  function register(rows){
    for(const [id,c] of Object.entries(rows))if(id!=='item_seed_lunar_orchid')crops.set(c.output,c);
  }
  function valid(v){
    const rows=v.cropSales;
    return (rows===undefined||Array.isArray(rows)&&rows.length<=8&&rows.every((r,i)=>
      r&&Number.isSafeInteger(r.day)&&r.day>0&&(!i||rows[i-1].day<r.day)&&
      r.sold&&typeof r.sold==='object'&&!Array.isArray(r.sold)&&
      Object.entries(r.sold).every(([key,q])=>crops.has(key)&&Number.isSafeInteger(q)&&q>0)))&&
      Array.isArray(v.plots??[])&&(v.plots??[]).every(p=>p&&
        (p.progress===undefined||!!p.seed&&Number.isInteger(p.progress)&&p.progress>=0&&p.progress<100)&&
        (p.mutation===undefined||typeof p.seed==='string'&&[1,2,3].includes(p.mutation)&&crops.has(p.seed.replace('item_seed_','item_crop_'))));
  }
  function record(v,day,id,n){
    const key=family(id);
    if(n<=0||!crops.has(key))return;
    const rows=v.cropSales??=[];
    while(rows.length&&rows[0].day<day-7)rows.shift();
    if(rows.at(-1)?.day!==day)rows.push({day,sold:{}});
    const r=rows.at(-1).sold;
    r[key]=(r[key]||0)+n;
  }
  function quote(s,id){
    const key=family(id),c=crops.get(key);
    if(!c)return {rate:1,text:''};
    const d=s.day,k=season(d),hot=key==='item_crop_'+special[k];
    const bonus=hot?(d%28===0?25:10):c.seasons.includes(k)?0:12;
    const volume=(s.village.cropSales||[]).reduce((n,r)=>n+(r.day>=d-7&&r.day<d?r.sold[key]||0:0),0);
    // Os primeiros 24 mantêm a mesma faixa. A rebrota abastece o mercado sem replantio.
    const discount=c.regrow&&volume>=24
      ?Math.min(35,5+5*Math.floor((volume-24)/12))
      :Math.min(20,5*Math.floor(volume/24));
    const reason=hot?'Procura local':bonus?'Entressafra':'Preço da estação';
    return {rate:(100+bonus-discount)/100,volume,discount,bonus,
      text:reason+(bonus?' +'+bonus+'%':'')+' · '+volume+' un. nos últimos 7 dias'+(discount?' · excesso −'+discount+'%':'')};
  }
  function bulletin(s){
    const id='item_crop_'+special[season(s.day)];
    return 'Procura em alta · '+globalThis.Aldeia.label(id)+' +'+(s.day%28===0?25:10)+'% · Entressafra +12%. Últimos 7 dias · −5% a cada 24 unidades até 20%. Com rebrota, −5% nas primeiras 24 e a cada 12 adicionais até 35%.';
  }
  const api={register,quote,valid,record,bulletin};
  globalThis.DemandaRural=api;
  if(typeof module!=='undefined')module.exports=api;
})();
