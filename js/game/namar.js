// Os seis índices de área continuam estáveis para o mapa, os prêmios e os saves.
export const wall={x:7.4,s:39},seal={x:14,s:41}
export const channel={edge:11,end:19,entry:59,x:16,s:63}
export const ladder={x:channel.x,s:66},winch={x:0,s:68.5}
export const lower={x:-2.5,s:49},upper={x:-4.3,s:74}
export const altar={x:0,s:87.5}
export const channelKey='ruin-mercado-leste'
const near=(p,o,r)=>Math.hypot(p.x-o.x,p.s-o.s)<r

export function restorePort(g,data,c){
 g.opened=c>=3||c===2&&data.opened===true
 g.counter=g.opened||c===2&&data.counter===true
 g.cellar=!!data.cellar||g.seal
 g.lift=c>=4||g.east&&data.lift===true
 g.pump=c>=4||g.lift&&data.pump===true
 g.shortcut=g.pump&&data.shortcut===true
 g.rearguard=g.patio||data.rearguard===true
 if(c===2&&g.opened)return 49
 if(c===3&&g.pump)return 74
 if(c===3&&g.marketClear&&g.west)return 60
 if(c===4&&g.patio)return 85
}
export function portSave(g){
 const {opened,counter,cellar,lift,pump,shortcut,rearguard}=g
 return {opened,counter,cellar,lift,pump,shortcut,rearguard}
}
export function portResume(data){
 if(data.cp===2&&data.opened)return 'Passarela elevada'
 if(data.cp===3&&data.pump)return 'Casa de bombas'
 if(data.cp===3&&data.marketClear)return 'Duas comportas'
 if(data.cp===4&&data.patio)return 'Santuário do farol'
}
export function portArea(g){
 const {x,s}=g.p
 if(g.stage===2)return x>wall.x?'Porão de sal':s>=46?'Passarela elevada':'Depósito de sal'
 if(g.stage===3&&!g.stress)return x>channel.edge?'Canal esquecido':s>=72?'Casa de bombas':g.marketClear?'Duas comportas':'Mercado dos Afogados'
 if(g.stage===4)return g.patio?'Santuário do farol':'Pátio do farol'
}

// O corredor estreito leva à sala larga. Nas quinas, deslize pela parede
// até a boca do corredor em vez de atravessá-la ou saltar para o cais.
export function portBranch(g,p){
 const salt=g.stage===2
 if(salt?!g.cellar:g.stage!==3||!g.east)return false
 const edge=salt?wall.x:channel.edge,entry=salt?wall.s:channel.entry
 if(p.x<edge-.5)return false
 if(p.x<edge+1.5){
  if(Math.abs(p.s-entry)>1.65&&p.x<edge-.2)return false
  p.s=Math.max(entry-1.65,Math.min(entry+1.65,p.s))
 }else{
  p.s=Math.max(salt?35.6:57.4,Math.min(salt?43.4:66.6,p.s))
  if(Math.abs(p.s-entry)>1.65)p.x=Math.max(edge+1.95,p.x)
 }
 p.x=Math.min(p.x,salt?15.4:channel.end-.6)
 return true
}
export function crackWall(g,a,reach){
 if(g.cellar||g.visit||!near(a,wall,reach+.3)||a.x<wall.x-reach||Math.sin(a.dir)<.1)return
 g.cellar=true
 g.pulse('fall',wall);g.check()
 g.emit('say','O sal cedeu. Há um selo no porão.')
}
export function portPrompt(g){
 const p=g.p
 if(g.stage===2){
  if(!g.seal&&g.cellar&&near(p,seal,2))return 'Pegar selo de vigor'
  if(g.shortcut&&near(p,lower,1.95))return 'Subir à casa de bombas'
 }
 if(g.stage===3&&g.east){
  if(p.x>channel.edge&&near(p,ladder,2.1))return 'Subir a escada'
  if(!g.lift&&near(p,winch,2.4))return 'Erguer elevador'
  if(g.pump&&near(p,upper,2.1))return g.shortcut?'Voltar à passarela':'Soltar trinco e descer'
 }
}
function travel(g,stage,s){
 // Sem cura por idas e voltas, sem gravações de Eco fora da sala.
 Object.assign(g.p,{x:0,s,y:0,vy:0,dir:stage===2?Math.PI:0,action:null,dodge:0,pull:0})
 g.enter(stage,false)
 g.ready=true
 g.emit('crossing')
 g.check()
}
export function portAction(g,what){
 switch(what){
  case 'Erguer elevador':
   g.lift=true;g.pulse('link',g.p,1,winch);g.check()
   g.emit('say','Elevador erguido. O canal à direita também está livre.');return true
  case 'Subir a escada':
   g.lift=true;travel(g,3,74);return true
  case 'Soltar trinco e descer':case 'Voltar à passarela':
   g.shortcut=true;travel(g,2,49)
   g.emit('say','Atalho aberto. Volte ao depósito ou use o trinco para subir.');return true
  case 'Subir à casa de bombas':
   travel(g,3,74);return true
 }
 return false
}
export function portGuide(g,touch){
 const p=g.p
 if(g.stage===2){
  if(p.x>wall.x)return [g.seal?'Volte ao depósito':'Recupere o selo',g.seal?'Volte pela abertura a oeste.':'Siga até o selo dourado e interaja.']
  if(!g.cellar&&near(p,wall,4.1))return ['Parede rachada',touch?'Vire à direita e toque no martelo.':'Olhe para a rachadura e ataque com K.']
  if(g.opened&&g.shortcut&&p.s>45)return ['Atalho do depósito','Use o trinco à esquerda da passarela ou atravesse o mercado.']
 }
 if(g.stage===3&&g.east){
  if(p.x>channel.edge)return [g.arsenal.claims.has(channelKey)?'Alcance a escada':'Recupere a memória',g.arsenal.claims.has(channelKey)?'Suba a escada ao fundo para chegar à casa de bombas.':'Quebre a caixa ao fundo e suba a escada.']
  if(p.s>=72)return [g.patio?'Volte ao santuário':'Alcance o pátio','Siga em frente ou use o trinco à esquerda para voltar ao depósito.']
  return [g.lift?'Atravesse o elevador':'Acione o elevador',g.arsenal.claims.has(channelKey)?'Siga até a plataforma central.':'O canal drenou. Entre à direita do mercado para explorar.']
 }
 if(g.stage===4&&!g.patio)return g.rearguard?['Quebre a retaguarda','Grave um ataque e projete o Eco para virar o escudo.']:['Derrote o Carrasco','Apare o corte longo e use golpes pesados contra os escudos.']
}
