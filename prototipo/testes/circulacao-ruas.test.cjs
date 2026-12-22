const test=require('node:test');
const assert=require('node:assert/strict');
require('../mundo-dados.js');
const {path,collision,places}=require('../mundo.js');
const {stalls}=require('../enderecos-cidade.js');
const point=(x,y)=>({x:x/1250,y:y/833});
function walk(from,to,density=1){
  const steps=path('town',from,to);
  assert.deepEqual(steps.at(-1),{x:to.x,y:to.y},'destino '+(to.area??JSON.stringify(to)));
  let previous=from;
  for(const step of steps){
    const n=Math.ceil(density*Math.hypot((previous.x-step.x)*1536,(previous.y-step.y)*1024));
    for(let i=0;i<=n&&n;i++)assert.ok(collision('town',previous.x+(step.x-previous.x)*i/n,previous.y+(step.y-previous.y)*i/n));
    previous=step;
  }
}
test('a trilha entre as oficinas e o curtume passa abaixo do canteiro nos dois sentidos',()=>{
  const a=point(948,452),b=point(1066,452);
  walk(a,b);walk(b,a);
  for(let x=948;x<=1066;x++)for(const y of [449,452,456])
    assert.ok(collision('town',x/1250,y/833),[x,y].join(','));
  assert.equal(collision('town',1034/1250,436/833),false);
});
test('o gramado à direita do portão sul liga diretamente a guarita à casa com estufa',()=>{
  const gate=point(645,677),house=places.town.find(p=>p.area==='door:House_Residential_1');
  for(const [from,to] of [[gate,house],[house,gate]]){
    walk(from,to);
    for(const step of path('town',from,to))assert.ok(step.y*833>=665&&step.y*833<=699);
  }
  for(let x=645;x<=684;x++)for(let y=674;y<=680;y++)
    assert.ok(collision('town',x/1250,y/833),[x,y].join(','));
  for(const [x,y] of [[661,703],[684,698],[685,670],[709,678],[731,705],[718,652]])
    assert.equal(collision('town',x/1250,y/833),false,[x,y].join(','));
});
test('a curva da viela sul aceita a diagonal nos dois sentidos sem liberar cercas e muralha',()=>{
  const curva=[[780,677],[805,665],[825,665],[844,670],[851,675],[874,681],[890,685]];
  for(const pontos of [curva,[...curva].reverse()]){
    walk(point(...pontos[0]),point(...pontos.at(-1)));
    for(let i=1;i<pontos.length;i++){
      const [x,y]=pontos[i-1],[u,v]=pontos[i],n=Math.ceil(2*Math.hypot(u-x,v-y));
      for(let j=0;j<=n;j++)assert.ok(collision('town',(x+(u-x)*j/n)/1250,(y+(v-y)*j/n)/833));
    }
  }
  for(const [x,y] of [[779,669],[799,652],[826,686],[854,668],[863,703]])assert.equal(collision('town',x/1250,y/833),false);
});
test('da praça a todas as 24 fachadas e aos marcos externos com retorno até o ponto exato',()=>{
  const origin=point(636,476);
  for(const target of places.town){walk(origin,target);walk(target,origin);}
  // A diagonal antiga cortava uma quina sólida entre dois nós da grade.
  const tavern=places.town.find(p=>p.area==='tavern');
  const archive=places.town.find(p=>p.area==='door:House_Archive');
  assert.equal(collision('town',247.557/1250,307.876/833),false);
  walk(tavern,archive,8);
  walk(archive,tavern,8);
});
test('feira permite atendimento, encontro e volta, mas impede que os pés atravessem cada banca',()=>{
  const market=places.town.find(p=>p.area==='door:House_MarketHall');
  for(const target of [point(308,399),point(318,380),point(330,395),point(373,415),point(251,394)]){
    walk(market,target);walk(target,market);
  }
  for(const outline of stalls){
    for(const [x,y] of outline)assert.equal(collision('town',x/1250,y/833),false);
  }
  // Um pé encosta no canto da bancada; logo adiante é possível contorná-lo.
  assert.equal(collision('town',314/1250,380/833),false);
  assert.equal(collision('town',316/1250,380/833),true);
});
test('lampiões deixam livres a feira, a rua sul e o acesso ao cais',()=>{
  for(const [x,y] of [[315,347],[214,433],[198,518],[606,603]]){
    assert.equal(collision('town',x/1250,y/833),false);
  }
  for(const [x,y] of [[357,347],[292,433],[630,653],[186,522],[630,603],[319.5,360],[293.5,424],[323,373],[317,373],[315,335],[357,335],[214,421],[292,421]]){
    assert.ok(collision('town',x/1250,y/833));
  }
});
test('três pedestres cruzam em paralelo o corredor da feira sem tocar bancas ou uns nos outros',()=>{
  const {passagem}=require('../corpos-mundo.js'),{scale}=require('../avenidas-cidade.js');
  const lanes=[-7.5,0,7.5];
  const at=(lane,y)=>{
    // Os três passam lado a lado entre o barril azul e a banca verde antes de voltar à diagonal.
    const turn=Math.min(1,Math.max(0,(y-374)/10)),exit=Math.min(1,Math.max(0,(y-393)/12));
    const center=335-10.7*turn-7.3*exit;
    return {x:(center+lane)*1536/1250*scale,y:y*1024/833*scale};
  };
  for(let step=0;step<74;step+=.25){
    const before=lanes.map((lane,i)=>at(lane,i===1?429-step:355+step));
    const after=lanes.map((lane,i)=>at(lane,i===1?429-step-.25:355+step+.25));
    for(const [i,p] of after.entries()){
      assert.ok(collision('town',p.x/(1536*scale),p.y/(1024*scale)));
      assert.ok(passagem(before[i],p,before.filter((_,j)=>i!==j)));
    }
  }

});
test('a entrada da feira desce a margem e alcança a peixaria; o lago diante da roda permanece fechado',()=>{
  const {fishBridge,byId}=require('../enderecos-cidade.js');
  const door=byId.Fishery,market=point(...fishBridge.access[0]);
  walk(market,door);walk(door,market);
  for(let i=1;i<fishBridge.access.length;i++){
    const a=fishBridge.access[i-1],b=fishBridge.access[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1]));
    for(let k=0;k<=n;k++){
      const x=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n;
      assert.ok(collision('town',x/1250,y/833),'sem piso em '+[x,y]);
    }
  }
  for(const [x,y] of [[270,609],[305,601],[325,601],[269,586],[303,580],[250,603]])assert.equal(collision('town',x/1250,y/833),false);
});

test('cais da peixaria permite passar o figurante e Sael pelos dois braços da plataforma original',()=>{
  const {width,height}=require('../avenidas-cidade.js'),{passagem}=require('../corpos-mundo.js');
  const toWorld=([x,y])=>({x:x*width/1250,y:y*height/833});
  const fishers=[[168.5,583],[175.7,584]].map(toWorld);
  const path=[[236.5,568],[229,572],[216,570],[206,563],[195,554],[191,558],[176,568],[184,575],
    [193,582],[205,589],[220,600],[232,606],[235,609]].map(toWorld);
  for(let i=1;i<path.length;i++){
    const from=path[i-1],to=path[i],n=Math.ceil(Math.hypot(from.x-to.x,from.y-to.y));
    assert.ok(passagem(from,to,fishers));
    for(let k=0;k<=n;k++){
      const x=from.x+(to.x-from.x)*k/n,y=from.y+(to.y-from.y)*k/n;
      assert.ok(collision('town',x/width,y/height));
    }
  }
  // Giro e cruzamento diante da porta, com as botas apoiadas em todo o retângulo.
  for(let y=568;y<=585;y++)for(let x=209;x<=242;x++)assert.ok(collision('town',x/1250,y/833),[x,y].join(','));
  const esquerda=toWorld([214,575]),direita=toWorld([238,575]),outro=toWorld([226,582]);
  assert.ok(passagem(esquerda,direita,[outro]));
});

test('o canteiro da escada, a água e os objetos de amarração bloqueiam os pés',()=>{
  for(const [x,y] of [[198,482],[204,546],[207,612],[225,622],[243,610],[215,614],[254,611]]){
    assert.equal(collision('town',x/1250,y/833),false,[x,y].join(','));
  }
  for(const [x,y] of [[176,500],[191,547],[208,604],[235,609]]){
    assert.equal(collision('town',x/1250,y/833),true,[x,y].join(','));
  }
});

test('três viajantes cruzam a rua das oficinas, com soleiras abertas e guias sólidas',()=>{
  const {workshopStreet,byId}=require('../enderecos-cidade.js'),bodies=require('../corpos-mundo.js');
  const {width,height}=require('../avenidas-cidade.js');
  function at(x,lane){
    const [top,bottom]=workshopStreet[x];
    return {x:x*width/1250,y:((top+bottom)/2+lane*4.5)*height/833};
  }
  for(let i=0;i<89;i++){
    const before=[at(815+i,-1),at(904-i,0),at(815+i,1)];
    const after=[at(816+i,-1),at(903-i,0),at(816+i,1)];
    for(const [index,actor] of after.entries()){
      assert.ok(collision('town',actor.x/width,actor.y/height));
      assert.ok(bodies.passagem(before[index],actor,before.filter((_,j)=>j!==index)));
    }
  }
  assert.equal(collision('town',882/1250,workshopStreet[882][1]/833),false);
  walk(byId.AlchemyLab,byId.Workshop);walk(byId.Workshop,byId.AlchemyLab);
});


test('jardins, cercas e torres seguram os pés, com passagem pelas aberturas reais',()=>{
  const clear=(x,y)=>collision('town',x/1250,y/833);
  for(const [x,y] of [[529,343],[701,314],[551,420],[703,420],[690,569],[720,567],
    [1050,566],[977,441],[307,229],[340,242],[660,703],[760,704]])assert.equal(clear(x,y),false,x+','+y);
  for(const [x,y] of [[530,356],[630,452],[704,562],[740,562],[1108,566],[630,705],
    [704,566],[740,566],[943,417],[944,425],[952,432],[328,240],
    [728,673],[827,640],[798,676]])assert.ok(clear(x,y),x+','+y);
  const gate=places.town.find(p=>p.area==='door:House_GateKeeper');
  const house=places.town.find(p=>p.area==='door:House_Residential_1');
  walk(gate,house);walk(house,gate);
});
