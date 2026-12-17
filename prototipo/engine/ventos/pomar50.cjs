'use strict';
const pecas=require('../../fazenda-componentes-dados');
module.exports=()=>{
 const linhas=[];
 const por=(id,n,x=0,y=0,s=1)=>{
   const {u,v,w,h}=pecas[n],largura=Math.round(w*s),altura=Math.round(h*s);
   linhas.push([id,'pecas',u,v,w,h,Math.round((x-y)*46-largura/2),Math.round((x+y)*24-altura),largura,altura]);
 };
 por('nogueira',2,0,0,1.6);por('macieira',3,0,0,1.6);por('copa',4,0,0,1.65);por('pinheiro',7,0,0,1.35);por('pedreira',22,0,0,1.7);
 for(const [x,y,n] of [[2,6,3],[3,12,1],[4,14,7],[1,8,26],[6,14,27],[2,4,6],[15,4,7],[16,5,1],[14,10,2],[13,9,3],[14,12,7],[9,2,1],[12,2,6],[14,3,2],[16,9,26],[9,15,4]])por('@farm',n,x,y,1.4);
 for(const [x,y,n] of [[7,5,17],[5,5,8],[3,8,20],[5,8,10],[3,10,11],[8,5,12],[13,6,18],[10,5,21],[11,8,13],[8,10,9],[5,10,8],[11,10,14],[13,13,25],[9,10,9],[8,13,16],[6,12,14],[9,4,22],[10,7,9],[11,6,10],[2,9,8],[4,7,8]])por('@farm',n,x-.3,y+.45,.97);
 for(let i=0;i<9;i++){por('@south',i%7,i+1,2,1.4);por('@south',26,i+2,13,1.3)}
 return linhas;
};
