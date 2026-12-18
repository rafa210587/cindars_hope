'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./mapamina52.js');
const salvo=require('./evidencia/51-partida-cave.json');
function andar(){
 const original=salvo.adv.visited['1-1'],rows=original.terrain.mine.rows,w=rows[0].length,h=rows.length;
 const pos=a=>Math.floor(a.x*w)+Math.floor(a.y*h)*w;
 return {original,w,h,piso:rows.join(''),entrada:51*w+16,saida:14*w+80,pos:pos(salvo),
   inimigos:original.enemies.map(e=>({i:pos(e),hp:e.hp,tipo:e.type,chefe:e.boss})),
   recursos:original.nodes.map(o=>({i:pos(o),quantidade:o.remaining}))};
}
test('Mapa importado · todas as células são acessíveis pelo minimapa, inclusive as bordas',()=>{
 const q=andar();
 assert.equal(q.piso.length,96*64);
 for(let i=0;i<q.w*q.h;i++){
   const x=397+(i%q.w+.5)*1.5,y=185+(Math.floor(i/q.w)+.5)*1.5;
   assert.equal(M.celula(q,x,y),i);
 }
});
test('Mapa importado · câmera acompanha posição, distingue alvos e rejeita margem',()=>{
 const q=andar();
 for(const e of [...q.inimigos,...q.recursos]){
   q.pos=e.i;
   assert.equal(M.celula(q,275,145),e.i);
   assert.equal(M.celula(q,275,164),e.i+q.w);
   assert.equal(M.celula(q,256,145),e.i-1);
 }
 q.pos=0;
 for(const [x,y] of [[0,0],[275,125],[550,145],[275,290],[NaN,0],[396,200]])assert.equal(M.celula(q,x,y),-1);
});
test('Mapa importado · desenho não muda o andar, mostra trilho, luzes e remove alvos esgotados',()=>{
 const q=andar(),antes=structuredClone(q);
 const cores=[],g={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},stroke(){cores.push(this.strokeStyle)},
   fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite));cores.push(this.fillStyle)},createRadialGradient(){return {addColorStop(){}}}};
 M.desenhar(g,q,1);
 assert.deepEqual(q,antes);
 for(const c of ['#c4b199','#ffe19b','#9653a7','#5cfff1','#f09074'])assert.ok(cores.includes(c),c);
 for(const e of q.inimigos)e.hp=0;
 for(const r of q.recursos)r.quantidade=0;
 cores.length=0;M.desenhar(g,q,1);
 for(const c of ['#9653a7','#5cfff1','#f09074'])assert.ok(!cores.includes(c),c);
});
