// Pose contínua. O instante de contato vem do mesmo relógio que resolve o dano.
const {PI,sin,cos,max,min}=Math
export const unit=x=>min(1,max(0,x))
export function ease(x){x=unit(x);return x*x*(3-2*x)}
export function swing(action,chain,side,time=action.t){
 const {impact,len,type,move}=action,heavy=type==='heavy'&&move!=='sweep',pair=!!move||heavy||chain===2||chain===4
 const enabled=pair||side===(chain%2?-1:1)
 const k=time-impact
 const sweep=ease(.5+k/(heavy?.38:.22))
 const load=ease(time/(heavy?.22:.08)),release=ease((time-impact-.06)/(len-impact-.06))
 const power=enabled?load*(1-release):0
 const radius=heavy?3.54:chain===2?3.18:3.02
 let yaw=side*(1.68-3.36*sweep)
 if(pair&&!heavy&&chain!==4)yaw*=side
 if(chain===3)yaw*=-1
 const arc=(.5-sweep)*2
 if(move==='rise'||move==='flurry'||move==='dive'){
  const reach=action.reach||3
  let x,y,z
  if(move==='rise'){
   x=side*(.28+.67*arc*arc)
   y=.23+3.08*sweep*sweep
   z=-reach+.8*arc*arc
  }else if(move==='flurry'){
   x=side*(.28+2.14*arc)
   y=1.43+.34*side+.33*arc
   z=-reach+arc*arc*1.64
  }else{
   x=side*(.25+.36*arc)
   y=.26+3.25*max(0,arc)
   z=-reach+3.05*max(0,arc)**2
  }
  return {x,y,z,power,sweep,load,release,heavy,pair,enabled}
 }
 if(action.finish&&!action.hammer){
  // O encontro das lâminas coincide com o instante de dano, inclusive no salto.
  const drop=move==='sky',reach=action.reach??2.15
  const x=side*(heavy?.22+.41*arc:arc*1.84)
  const y=drop?.99+2.32*arc:heavy?.61+3.12*max(0,arc):1.2+side*arc*.93
  const z=-reach+(heavy?2.84*max(0,arc)**2:arc*arc*.64)
  return {x,y:Math.max(.32,y),z,power,sweep,load,release,heavy,pair,enabled}
 }
 if(move==='pierce'){
  return {x:side*(.14+arc*arc*1.72),y:1.18+side*.45*arc,z:-action.reach*(1-.8*arc*arc),power,sweep,load,release,heavy,pair,enabled}
 }
 if(move==='vortex'){
  const theta=(time-impact)*PI*4.2,r=action.reach*(.65+.35*power)
  return {x:side*sin(theta)*r,y:1.15+.42*side+.26*sin(theta)*power,z:-cos(theta)*r,power,sweep,load,release,heavy:false,pair,enabled}
 }
 if(move==='sweep'){
  const theta=(time-impact)*PI*3.4
  return {x:side*sin(theta)*4.12,y:1.22+.23*side,z:-cos(theta)*4.12,power:load*(1-ease((time-.54)/.28)),sweep,load,release,heavy,pair,enabled}
 }
 if(move==='sky'||move==='riposte'){
  const y=move==='sky'?1.1+arc*2.28:1.37+arc*.25
  return {x:side*(.22+arc*1.3),y,z:move==='sky'?-3.94:-3.14,power,sweep,load,release,heavy,pair,enabled}
 }
 const x=heavy?side*(.35+.54*arc):sin(yaw)*radius
 const y=heavy?.35+3.6*max(0,arc)+.28*max(0,-arc):1.21+arc*.67+(pair?.25*side:0)
 const z=heavy?-radius+3.96*max(0,arc)**2+1.43*max(0,-arc):-cos(yaw)*radius
 return {x,y,z,power,sweep,load,release,heavy,pair,enabled}
}
export function bodyPose(a,chain){
 if(!a)return {twist:0,bend:0,drive:0,lift:0,brace:0}
 let {sweep,load,release,heavy}=swing(a,chain,1)
 let v=load*(1-release),drive=v*ease(sweep*1.88)
 // O peso passa para a perna da frente no contato e volta durante a recuperação.
 const brace=v*ease(sweep*2)*(1-ease((sweep-.5)*2))*(heavy?1:.48)
 if(a.move==='rise')return {brace,twist:.32*(2*sweep-1)*v,bend:(.38*sweep-.24*(1-sweep))*v,drive:.8*drive,lift:sweep*v}
 if(a.move==='flurry')return {brace,twist:(chain%2?1:-1)*(sweep-.5)*2.9*v,bend:-.13*v,drive,lift:.4*v}
 if(a.finish&&!a.hammer){
  const cut=!heavy&&a.move!=='sky'
  return {brace:brace*(cut?1.38:1),twist:(cut?.44:.18)*(2*sweep-1)*v,
   bend:(cut?.22:.5)*v*(.57-1.46*sweep),drive:drive*1.16,lift:v*(1-ease(sweep*1.4))}
 }
 return {brace,twist:(heavy?.13:chain===2?1.5:chain===4?.31:.96)*(2*sweep-1)*v*(chain===1?-1:1),
 bend:(heavy?.46:.19)*v*(.53-1.6*sweep),drive,lift:v*(1-ease(sweep*1.4))}
}

// A passada acompanha a distância percorrida. A direção é relativa ao tronco.
export function stride(p,dx,ds,dt){
 const distance=Math.hypot(dx,ds)
 const speed=distance/Math.max(dt,1e-6)
 if(distance>0){
  p.forward=(dx*sin(p.dir)+ds*cos(p.dir))/distance
  p.side=(dx*cos(p.dir)-ds*sin(p.dir))/distance
 }
 const target=unit(speed/5.8)
 p.gait=p.dodge||p.stun||p.y>0?0:(p.gait||0)+(target-(p.gait||0))*(1-Math.exp(-dt*21))
 if(p.run&&p.y===0)p.step+=distance*11/5.8
}

// A flexão no pouso é apenas visual. Não prende comandos, inclusive um novo salto.
export function landingPose(remaining){
 if(!remaining||remaining<=0)return 0
 const age=.18-remaining
 return ease(age/.054)*(1-ease((age-.054)/.126))
}

export function rollPose(p){
 if(!p.dodge)return {dir:p.dir,turn:0,tuck:0,settle:0}
 const u=unit(1-p.dodge/.55)
 const delta=(p.roll??p.dir)-p.dir
 const face=ease(u/.15)*(1-ease((u-.7)/.3))
 return {dir:p.dir+Math.atan2(sin(delta),cos(delta))*face,
  turn:-2*PI*ease((u-.06)/.79),tuck:sin(PI*ease(u)),
  settle:sin(PI*ease((u-.72)/.28))}
}

// O impacto é curto mesmo quando o atordoamento se prolonga.
export function flinch(f){
 return f.mode==='stun'?ease((f.flash||0)/.14):0
}

// Antecipação e recuperação usam o mesmo instante de impacto da arma.
// Também funciona na reprodução do Eco, sem guardar o quadro anterior.
export function combatStance(a,chain){
 const heavy=a.type==='heavy',side=chain%2?-1:1
 const load=ease(a.t/Math.min(.18,a.impact*.7))
 const advance=ease((a.t-a.impact*.58)/(a.impact*.42))
 const recover=ease((a.t-a.impact)/(a.len-a.impact))
 const rear=load*(1-advance),front=advance*(1-recover)
 const counter=side*(rear-front)
 // Flexão na preparação, absorção do peso e retorno após o contato.
 const settle=Math.sin(Math.PI*ease((a.t-a.impact)/Math.min(.22,a.len-a.impact)))
 const tension=heavy?(a.charge||(a.charged?1:0))*(1-advance):0
 return {
  hip:counter*(heavy?.19:.34),
  shift:counter*(heavy?.048:.064),
  crouch:rear*(heavy?.066:.032)+.055*tension+settle*(heavy?.062:.025),
  lead:side*(.14*rear+.24*front),
  cover:heavy||a.move||chain===2||chain===4?0:load*(1-recover),
  follow:side*(Math.sin(Math.PI*recover)*(heavy?.06:.22)+.095*tension-.085*settle)
 }
}

// A aproximação e a desaceleração usam o mesmo relógio do golpe.
export function finishFocus(a){
 if(!a?.finish)return 0
 return ease(a.t/(a.impact*.84))*ease((a.len-a.t)/(a.len-a.impact-.06))
}
export function finishRate(a){
 if(!a?.finish)return 1
 return 1-.56*ease((a.t-a.impact+.16)/.13)*ease((a.impact+.19-a.t)/.15)
}
