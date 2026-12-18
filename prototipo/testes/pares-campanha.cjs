'use strict';
const G=require('../grimorio');
// Abertura e resposta vêm do kit do jogo e das quatro técnicas reais do piloto.
// Abjuração não tem finalizador de dupla no catálogo. Use cobertura ofensiva.
function pair(npc,reason,start){
 const key='npc_'+npc,kit=G.kits.get(key);
 if(!kit)throw new Error('Companheiro ausente '+key);
 if(start){
   const link=[kit,kit.previous].find(k=>k?.start===start);
   if(!link)throw new Error('Abertura inválida '+key+' '+start);
   reason=G.catalog[start].name+' → '+G.catalog[link.finish].name+'. '+reason;
 }
 return {key,name:kit.name,reason};
}
const pairs={
 paladin:pair('alaric','Protege a aproximação do martelo.','A1'),
 blood:pair('gruta','Cura ajuda a sustentar o custo de vida.','A4'),
 rage:pair('alaric','O escudo cobre o berserker ferido.','A1'),
 // O Duelista usa espada de uma mão sem C06. Nenhum kit fecha L1, C18, L2 ou L3.
 duelist:pair('yael','Alterna pressão à distância e golpes curtos.'),
 assassin:pair('yael','Abertura de sombra para o golpe de perto.','L3'),
 dancer:pair('yael','Prepara a sequência de cortes leves.','L3'),
 hunter:pair('zrix','A marca favorece o disparo contra a presa.','D01'),
 sniper:pair('mara','Mantém a pressão de arco à distância.','D01'),
 moon:pair('gurd','A linha de frente dá tempo para disparar a chuva.','C13'),
 pyro:pair('orlan','O breu reage ao fogo.','O11'),
 ice:pair('nymiriano','Combina água e gelo.','E1'),
 storm:pair('nimble','A condução fortalece a descarga.','O13'),
 pack:pair('liora','A proteção sustenta o invocador.','A4'),
 blade:pair('velorin','Marca o alvo para os mísseis antes da aproximação.','D01'),
 rift:pair('nymiriano','Prepara o controle em área do vórtice.','M13'),
 legion:pair('sylveth','Raízes retêm a presa na poça com os mortos.','S08'),
 reaper:pair('sylveth','A poça envenena o alvo para o toque.','S08'),
 plague:pair('sylveth','Mantém a presa na zona tóxica.','S08'),
 priest:pair('brumdar','O martelo pressiona a postura enquanto o sacerdote cura e protege.'),
 monk:pair('zrix','O arco cobre alvos distantes enquanto o monge usa selo e prisma.'),
 bastion:pair('thalindra','O vórtice e os raios fornecem dano ofensivo sob as barreiras.'),
 druid:pair('eiran','O lobo pressiona os alvos nos espinhos.','J1'),
 medic:pair('eiran','A invocação mantém pressão durante as curas.','J1'),
 warden:pair('eiran','Concentra alvos na zona de controle do bosque.','J1'),
 siege:pair('vaalara_wanderer_01','Prepara o terreno para a cadeia de minas.','S03'),
 alchemist:pair('tovin','A estaca conduz a descarga elétrica.','O13'),
 smith:pair('brumdar','Pressiona a postura enquanto o herói repara a arma.','P1')
};
function join(s,id){
 const pair=pairs[id];
 if(!pair)throw new Error('Especialização sem dupla '+id);
 const v=s.village??={};
 v.party=[pair.key];
 (v.companionXp??={})[pair.key]=12*(s.level-1)**2;
 s.adv.allyMode='pair';
 return pair;
}
module.exports={pairs,join};
