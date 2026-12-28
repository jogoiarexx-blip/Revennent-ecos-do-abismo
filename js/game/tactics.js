import {shotSpeed,shotRadius} from './elites.js'
import {affinity} from './affinity.js'
const shocked=f=>f?.status?.fire===false

// Tempos em segundos da simulação. O salto do escaravelho faz parte do aviso.
const {abs,sin,cos,min,max,PI,hypot}=Math
const flight=kind=>kind===2?.39:kind===6?.32:0
const attacking=f=>f.mode==='warn'||f.mode==='leap'||f.mode==='dive'
const bearing=f=>f.ix%2?1:-1

// O Véu afeta apenas os inimigos próximos no Arquivo e todos nos outros mapas.
function untilImpact(game,f,delay){
 if(!game.slow||!f||game.archive&&hypot(f.x-game.p.x,f.s-game.p.s)>=9)return delay
 return delay+min(game.slow,delay/.42)*.58
}

// O aviso do cantor termina no lançamento. O contato ocorre depois do voo.
function arrival(game,f,delay){
 const wait=untilImpact(game,f,delay)
 if(f?.kind!==3||!game.p)return wait
 return wait+max(0,hypot(f.x-game.p.x,f.s-game.p.s)-shotRadius)/shotSpeed
}

// Interseção da trajetória com o raio de contato. Ignora tiros de passagem
// e aqueles que expiram antes de alcançar a posição atual de Iram.
function incoming(game,impact){
 if(!game.shots?.length)return false
 for(const shot of game.shots){
  const dx=game.p.x-shot.x,ds=game.p.s-shot.s
  const speed2=shot.vx**2+shot.vs**2
  const along=dx*shot.vx+ds*shot.vs
  if(along<=0||!speed2)continue
  const delta=shotRadius**2*speed2-(dx*shot.vs-ds*shot.vx)**2
  if(delta<=0)continue
  const hit=max(0,(along-Math.sqrt(delta))/speed2)
  if(hit<=shot.life&&abs(hit-impact)<(game.easy?.48:.32))return true
 }
 return false
}

export function canWindUp(game,period,kind,unit){
 if(shocked(unit))return false
 const b=game.boss
 // A matilha ocupa os intervalos da Mãe, sem interromper a abertura do núcleo.
 if(b?.tree&&(b.state!=='rest'||b.open>0||b.bloom>0||b.t<=.32))return false
 let active=0
 const impact=arrival(game,unit,period+flight(kind))
 if(incoming(game,impact))return false
 for(const ally of game.foes){
  if(ally.hp<=0||!attacking(ally))continue
  if(++active>=(game.easy?1:2))return false
  const warning=ally.mode==='warn'
  if(warning&&ally.period-ally.t<.32)return false
  const remaining=ally.t+(warning?flight(ally.kind):0)
  if(abs(arrival(game,ally,remaining)-impact)<.28)return false
 }
 return true
}

// Quando chega a vez da Mãe, o salto anunciado termina primeiro.
// Sem novos avisos durante a espera, o chefe nunca fica preso na fila.
export function packBusy(game){
 return game.foes.some(f=>f.hp>0&&f.kind===2&&
  (attacking(f)||f.mode==='recover'&&f.t>.86))
}

// Verifica os limites reais do capítulo e o espaço ocupado pelos aliados.
// Usado somente ao escolher uma manobra, sem alterar o personagem.
function room(game,f,heading,length){
 const dx=sin(heading)*length,ds=cos(heading)*length
 const target={x:f.x+dx,s:f.s+ds}
 game.limit(target)
 if(hypot(target.x-f.x-dx,target.s-f.s-ds)>.12)return -1
 let space=2.5
 for(const ally of game.foes){
  if(ally===f||ally.hp<=0)continue
  space=min(space,hypot(ally.x-target.x,ally.s-target.s))
 }
 return space
}

// Compara os dois lados do corredor em vez de seguir a ordem de surgimento.
export function flank(foes,f,dir,d){
 if(d>7.5||d<1.4)return 0
 const x=sin(dir),s=cos(dir)
 let pressure=0,blocked=false
 for(const ally of foes){
  if(ally===f||ally.hp<=0)continue
  const dx=ally.x-f.x,ds=ally.s-f.s
  const ahead=x*dx+s*ds,lateral=s*dx-x*ds
  if(ahead<-.2||ahead>min(3.5,d-.55)||abs(lateral)>1.7)continue
  blocked=true
  pressure+=lateral/(1+abs(ahead))
 }
 if(!blocked)return 0
 const side=abs(pressure)<.08?bearing(f):-Math.sign(pressure)
 return side*(f.kind===1||f.kind===5?.5:.83)
}

// Avanço dos combatentes e circulação de quem aguarda sua vez.
export function approach(game,f,dir,d,dt,speed,orbit=false){
 if(shocked(f))speed*=.65
 else if(scatter(game,f,dt,speed))return
 // Intercepta apenas corrida lateral observada, sem ler comandos ou corrigir a mira.
 const p=game.p
 if(!orbit&&!game.easy&&!shocked(f)&&f.kind!==3&&f.kind!==8&&d>3&&d<9&&
    p.run&&p.gait>.35&&!p.dodge&&!p.action&&!p.guard){
  const lead=sin(p.dir-dir)*min(1,p.gait)*min(1,(d-3)/1.5,(9-d)/1.5)
  dir+=lead*.24
 }
 const offset=flank(game.foes,f,dir,d)
 let turn=orbit?(Math.sign(offset)||bearing(f))*PI/2:offset
 if(turn){
  // Conserva o lado escolhido quando há espaço para continuar a manobra.
  if(!f.turnUntil||game.time>=f.turnUntil||f.orbit!==orbit){
   const left=room(game,f,dir+turn,1.15),right=room(game,f,dir-turn,1.15)
   if(right>left+.1)turn=-turn
   if(max(left,right)<0)turn=0
   f.turn=turn;f.turnUntil=game.time+.27;f.orbit=orbit
  }
  turn=f.turn
 }else f.turnUntil=0
 if(orbit&&!turn){f.run=0;return}
 f.run=orbit?.54:1
 const step=dt*speed*f.run
 f.x+=sin(dir+turn)*step;f.s+=cos(dir+turn)*step
 f.step+=dt*(f.kind<2?6.4:8)*f.run
}

// Só um guarda reage a cada preparação visível. O dano segue a posição real.
export function evade(game,f,d,dir,dt){
 const p=game.p,a=p.action
 if(shocked(f)||game.easy||f.mode!=='walk'||f.kind!==0&&f.kind!==7){f.evadeTime=0;return false}
 if(!f.evadeTime&&game.time>=(f.evadeReady||0)&&a?.type==='heavy'&&
    !a.move&&!a.finish&&!a.hit&&a.t>=.1&&a.impact-a.t>.13&&
    game.lastEvaded!==a&&d>(a.hammer?1.6:2.55)&&d<(a.hammer?3.1:4.1)&&cos(p.dir-dir)<-.75){
  const back=dir+PI,side=bearing(f),angle=f.kind===7?.94:.66
  let first=room(game,f,back+side*angle,1.242)
  let second=room(game,f,back-side*angle,1.242)
  // Encurralado, pode dar um passo lateral, mas nunca atravessa um aliado.
  let arc=angle
  if(max(first,second)<1.12){
   arc=PI/2
   first=room(game,f,back+side*arc,1.242)
   second=room(game,f,back-side*arc,1.242)
   if(max(first,second)<1.12)return false
  }
  f.evadeSide=first>=second?side:-side
  f.evadeDir=back+f.evadeSide*arc
  f.evadeTime=.23
  f.evadeReady=game.time+4.5
  game.lastEvaded=a
 }
 if(!f.evadeTime)return false
 const step=min(dt,f.evadeTime)*5.4
 f.x+=sin(f.evadeDir)*step;f.s+=cos(f.evadeDir)*step
 f.evadeTime=max(0,f.evadeTime-dt)
 f.step+=dt*11;f.run=1
 f.wait=max(f.wait,.22)
 if(f.kind===7)f.t=max(f.t,.22)
 return true
}

// No centro da arena a formação é a original. Perto da borda, gira a
// formação para dentro e conserva o aviso central na posição de Iram.
export function salvo(game,aim,skew){
 const candidates=[]
 // Tenta primeiro a linha diagonal, depois direções em passos de 22,5°.
 for(let i=-2;i<16;i++){
  const dx=i<0?(i===-2?-4:4):4*sin(i*PI/8)
  const ds=i<0?(i===-2?-skew:skew):4*cos(i*PI/8)
  const x=aim.x+dx,s=aim.s+ds,spot={x,s}
  game.limit(spot)
  if(hypot(x-spot.x,s-spot.s)>.15)continue
  for(const other of candidates){
   if(hypot(other.x-spot.x,other.s-spot.s)>=3.5)return [aim,other,spot]
  }
  candidates.push(spot)
 }
 return [aim,...candidates.slice(0,1)]
}

// Um aliado tenta sair da área anunciada. O inimigo mais perto de Iram
// mantém a pressão e os ataques já anunciados seguem até o impacto.
function scatter(game,f,dt,speed){
 const a=game.p.action
 if(game.easy||!a?.element||!a.charged||a.released||f.mode!=='walk'||game.foes.length<2)return false
 if(game.spreadAction!==a){
  game.spreadAction=a
  game.flanker=null
  const lead=game.nearest()
  if(!lead||lead===game.boss)return false
  let best=0
  for(const ally of game.foes){
   if(ally===lead||ally.hp<=0||ally.mode!=='walk'||ally.air||shocked(ally)||ally.evadeTime)continue
   const weakness=affinity(ally,a.hammer)
   const distance=hypot(lead.x-ally.x,lead.s-ally.s)
   if(weakness<0||distance>a.element.radius)continue
   const heading=Math.atan2(ally.x-lead.x,ally.s-lead.s)
   const space=room(game,ally,heading,1.2)
   if(space<1)continue
   const score=weakness*8+distance+space
   if(score>best){
    game.flanker=ally;game.spreadHeading=heading;best=score
   }
  }
 }
 if(game.flanker!==f)return false
 const step=dt*speed
 f.x+=sin(game.spreadHeading)*step;f.s+=cos(game.spreadHeading)*step
 f.step+=dt*7;f.run=1
 return true
}
