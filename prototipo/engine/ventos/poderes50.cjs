'use strict';
// Conversão de autoria somente. Para efeitos sem magnitude na fonte, parâmetros de arena editáveis.
const especiais={
 skill_crafting_field_patch:['reparo',4,0],skill_crafting_irrigador_portatil:['rega',1,0],
 skill_crafting_marca_eficiencia:['agilidade',2,5],skill_crafting_quick_repair:['reparo',12,0],
 skill_magic_elemental_ward:['escudo',20,3],skill_ranged_marked_prey:['marca',3,6],
 skill_survival_campo_seguro:['escudo',14,6],skill_survival_instinto_sobrevivencia:['esquiva',1,3],
 skill_survival_isca_improvisada:['gelo',1,2],skill_survival_kit_emergencia:['cura',16,0],
 skill_survival_last_breath:['esquiva',1,5],skill_survival_sinal_retirada:['agilidade',2,4],
 spell_counterspell:['esquiva',1,1.5],spell_mirror_image:['esquiva',1,6],spell_haste:['agilidade',2,6],
 spell_drain_life:['dreno',9,0],spell_heal:['cura',40,0],spell_minor_heal:['cura',30,0]
};
module.exports=(id,x)=>{
 const [efeito,potencia,duracao]=especiais[id]||(
   x.heal?['cura',x.heal,0]:x.shield?['escudo',x.shield,0]:
   /chill|slow/.test(x.status)?['gelo',1,2]:
   /poison|burn|bleed/.test(x.status)?['veneno',2,3]:['dano',0,0]);
 return [efeito,potencia,x.duration||duracao];
};
