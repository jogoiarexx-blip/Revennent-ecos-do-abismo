import {channel} from './namar.js'
const echo='Grave dois segundos parado sobre a placa esquerda. Caminhe até o mecanismo da direita, projete o Eco e '
const clues={
 2:['O bloco dourado e a placa turquesa fazem parte da mesma passagem.','Puxe o contrapeso à direita. Grave dois segundos na placa esquerda. Vá à grade central, projete o Eco e corra para a frente.'],
 3:['Uma roda controla a corrente. A outra precisa de alguém na trava.','Feche a roda oeste. '+echo+'puxe a roda leste. Acione o elevador no centro. A alavanca vermelha da roda oeste permite reiniciar.'],
 8:['Duas chamas afastam as raízes.','Pegue o Pulso de Cinzas no altar e use-o junto de cada braseiro. Aqui ele não consome essência.'],
 9:['Uma presença sustenta o emissor enquanto outra ajusta a lente.',echo+'interaja com o emissor.'],
 13:['O suporte central depende dos dois pesos laterais.','Interaja com os pesos nos dois lados da oficina. Depois recolha o martelo no suporte central.'],
 15:['Um golpe de martelo gira a válvula enquanto a placa está pressionada.',echo+'acerte a válvula de perto com o martelo.'],
 19:['O Véu revela anéis ocultos nos dois lados da lente.','Obtenha o Véu no centro e use-o no pedestal. Interaja com o anel da esquerda e o da direita.'],
 21:['Primeiro dê firmeza à ponte. Depois conduza a luz à porta.','Gire o prisma para a ponte prateada e use o Véu ali. '+echo+'prenda o contrapeso com o Elo. Volte ao prisma e gire a luz até a porta.'],
 26:['A guarda, o espelho e a trava dupla protegem selos independentes.','Desafie a guarda à esquerda. À direita, use o Véu, gire duas vezes o espelho e acenda-o com o Pulso. Na trava central, grave na placa esquerda e projete o Eco junto à trava direita. Derrote a Tecelã.'],
 30:['A placa não precisa do seu peso, apenas da sua presença.',echo+'ligue o receptor.'],
 31:['Cada conduto reconhece um poder diferente.','Use o Elo no conduto esquerdo, o Véu no central e o Pulso no direito. Aproxime-se de cada um antes de ativar o poder.']
}
function progress(g){
 switch(g.stage){
  case 2:return g.opened?null:+g.counter
  case 3:return !g.marketClear||g.east?null:+g.west
  case 8:return g.ready?null:+g.torch+Number(g.lamps[0])+Number(g.lamps[1])
  case 9:return g.pressure?0:null
  case 13:return g.hammer?null:g.weights
  case 15:return g.pressure?0:null
  case 19:return g.lenses===3?null:+g.veil+2*(+g.revealed)+4*g.lenses
  case 21:return g.aligned?null:g.fixed?3:g.solid?2:g.rotation===1?1:0
  case 26:return g.seals===7?null:g.seals+8*(+g.lens)+16*g.turn
  case 30:return g.dual?null:0
  case 31:return g.links===7?null:g.links
  default:return null
 }
}
function detour({stage,p:{x,s}}){
 switch(stage){
  case 2:return Math.abs(x)>7.4
  case 3:return x>channel.edge
  case 8:return Math.abs(x)>9
  case 9:return x>10
  case 13:return x< -8
  case 15:return x>9
  case 19:return x< -10
  case 21:return x>10.55
  case 30:case 31:return Math.abs(x)>7.5&&s>(stage===30?15:37)
  default:return false
 }
}
// O relógio só avança em passos ativos da campanha, nunca em menus.
export class Hints{
 stage=-1
 state=null
 ticks=0
 level=0
 step(g){
  if(g.done||g.visit||g.drill||g.stress||g.finale)return
  const state=progress(g)
  if(this.stage!==g.stage||state!==this.state){
   this.stage=g.stage;this.state=state;this.ticks=this.level=0
  }
  if(state===null||g.foes.length||g.boss||detour(g))return
  this.ticks++
  if(this.ticks===5400||this.ticks===10800){
   this.level++
   return this.level===1?'Sira tem uma pista. Abra a pausa para ler.':'Sira tem a solução. Consulte a pausa.'
  }
 }
 read(g){
  if(!this.level||this.stage!==g.stage||this.state!==progress(g)||g.foes.length||g.boss)return null
  return clues[this.stage].slice(0,this.level)
 }
}
