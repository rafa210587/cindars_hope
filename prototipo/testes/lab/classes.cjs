'use strict';
const classes={
  guerreiro:{ramo:'C',arma:'weapon_sword_steel',atributos:['dexterity','constitution','strength','dexterity','constitution','breath'],
    plano:[1,2,1,2,5,5,5,12,17,18,12,17,18,11,15,15,21,21,4,8,8,9,9,13,13,14,14,16,16,19,19,20,22,24],slots:[18,5,1]},
  arqueiro:{ramo:'D',arma:'weapon_bow_steel',atributos:['dexterity','constitution','dexterity','breath','constitution','dexterity'],
    plano:[1,3,6,1,3,6,10,10,17,17,20,20,22,24,24,24,22,2,5,5,12,12,11,15,15,21,21,4,8,8,9,9,13,13,14,14,16,16,18,18,19,19],slots:[1,24,20,10,6,5,3]},
  mago:{ramo:'M',arma:'weapon_staff_oak',atributos:['intelligence','constitution','dexterity','intelligence','constitution','willpower'],
    plano:[1,3,6,1,3,6,10,10,17,17,20,20,22,24,24,24,22,2,5,5,12,12,11,15,15,21,21,4,8,8,9,9,13,13,14,14,16,16,18,18,19,19],slots:[6,24,20,10,5,3,1]}
};
const personalidades={
  equilibrado:{iniciar:.66,recuar:.38,pocao:.66},
  prudente:{iniciar:.82,recuar:.5,pocao:.78},
  ousado:{iniciar:.52,recuar:.26,pocao:.52}
};
function estrategia(classe,perfil){
  if(!Object.hasOwn(classes,classe)||!Object.hasOwn(personalidades,perfil))throw Error('Classe ou personalidade inválida');
  const base=classes[classe],codigo=i=>base.ramo+String(i).padStart(2,'0');
  return {...base,...personalidades[perfil],plano:base.plano.map(codigo),slots:base.slots.map(codigo)};
}
module.exports={classes,personalidades,estrategia};
