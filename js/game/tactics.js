// Coordena o início dos avisos. Ataques já anunciados mantêm a mira e o tempo.
const flight=kind=>kind===2?.39:kind===6?.32:0
export function canWindUp(game, period, kind) {
  let active=0
  for(const ally of game.foes){
    if(ally.hp<=0)continue
    if(ally.mode==='warn'){
      if(ally.period-ally.t<.32 || Math.abs(ally.t+flight(ally.kind)-period-flight(kind))<.28)return false
    }else if(ally.mode!=='leap' && ally.mode!=='dive')continue
    if(++active>=(game.easy?1:2))return false
  }
  return true
}

// Se outro inimigo ocupa a mesma linha, contorne pelo lado livre.
export function flank(foes,f,dir,d) {
  if(d>6.5||d<1.5)return 0
  const x=Math.sin(dir),s=Math.cos(dir)
  for(const ally of foes){
    if(ally===f||ally.hp<=0)continue
    const dx=ally.x-f.x,ds=ally.s-f.s
    const ahead=x*dx+s*ds,lateral=s*dx-x*ds
    if(ahead<-.15||ahead>Math.min(3,d-.65)||Math.abs(lateral)>1.5)continue
    const side=Math.abs(lateral)<.08?(f.ix%2?1:-1):-Math.sign(lateral)
    return side*(f.kind===1?.5:.83)
  }
  return 0
}

// Só reage à preparação visível de um golpe pesado. Não concede invulnerabilidade.
export function evade(game,f,d,dir,dt) {
  const p=game.p,a=p.action
  if(game.easy||f.kind!==0)return false
  if(!f.evadeTime&&game.time>=(f.evadeReady||0)&&d>2.55&&d<4.1&&
     a?.type==='heavy'&&!a.move&&!a.finish&&a.t>=.1&&a.impact-a.t>.13&&
     Math.cos(p.dir-dir)<-.75){
    f.evadeTime=.23
    f.evadeReady=game.time+4.5
    f.evadeDir=dir+Math.PI+(f.ix%2?1:-1)*.66
  }
  if(!f.evadeTime)return false
  const step=Math.min(dt,f.evadeTime)*5.4
  f.x+=Math.sin(f.evadeDir)*step
  f.s+=Math.cos(f.evadeDir)*step
  f.evadeTime=Math.max(0,f.evadeTime-dt)
  f.step+=dt*11
  f.run=1
  f.wait=Math.max(f.wait,.22)
  return true
}
