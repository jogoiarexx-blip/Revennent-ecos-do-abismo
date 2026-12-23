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
 if(!a)return {twist:0,bend:0,drive:0,lift:0}
 let {sweep,load,release,heavy}=swing(a,chain,1)
 let v=load*(1-release),drive=v*ease(sweep*1.88)
 return {twist:(heavy?.13:chain===2?1.5:chain===4?.31:.96)*(2*sweep-1)*v*(chain===1?-1:1),
 bend:(heavy?.46:.19)*v*(.53-1.6*sweep),drive,lift:v*(1-ease(sweep*1.4))}
}
