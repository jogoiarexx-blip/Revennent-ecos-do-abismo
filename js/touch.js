import {stickAxes} from './hud.js'

// Preserve o centro fixo para quem já toca no disco. Fora dele, o primeiro
// contato marca uma origem neutra, sem disparar uma corrida na direção do dedo.
export function stickOrigin(rect,x,y){
 const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2
 const floating=Math.hypot(x-cx,y-cy)>rect.width/2
 return {x:floating?x:cx,y:floating?y:cy,r:rect.width*.35,floating}
}

export function touchControls(surface,stick,buttons,press){
 let origin,box,owner=null
 const state={x:0,s:0,guard:false,heavy:false,reset}
 const fingers=new Map()
 const knob=stick.firstElementChild
 function center(){
  owner=null
  state.x=state.s=0
  stick.style.left=stick.style.top=knob.style.transform=''
  stick.classList.remove('active')
 }
 function reset(){
  center()
  for(const b of fingers.values())b.classList.remove('down')
  fingers.clear()
  state.guard=state.heavy=false
 }
 for(const b of buttons){
  b.onpointerdown=e=>{
   e.preventDefault()
   b.setPointerCapture(e.pointerId)
   fingers.set(e.pointerId,b)
   if(b.classList.contains('down'))return
   b.classList.add('down')
   if(b.dataset.skill==='guard'||b.dataset.skill==='heavy')state[b.dataset.skill]=true
   press(b.dataset.skill)
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
   if(fingers.get(e.pointerId)!==b)return
   fingers.delete(e.pointerId)
   for(const other of fingers.values())if(other===b)return
   b.classList.remove('down')
   if(b.dataset.skill==='guard'||b.dataset.skill==='heavy')state[b.dataset.skill]=false
  }
 }
 surface.onpointerdown=e=>{
  if(owner!==null)return
  e.preventDefault()
  surface.setPointerCapture(e.pointerId)
  owner=e.pointerId
  origin=stickOrigin(stick.getBoundingClientRect(),e.clientX,e.clientY)
  if(origin.floating){
   box=surface.getBoundingClientRect()
   stick.style.left=origin.x-box.left+'px'
   stick.style.top=origin.y-box.top+'px'
  }
  stick.classList.add('active')
  surface.onpointermove(e)
 }
 surface.onpointermove=e=>{
  if(e.pointerId!==owner)return
  // O disco flutuante acompanha arrastos longos. Inverter o rumo exige
  // percorrer apenas o raio do disco, sem voltar ao ponto do primeiro toque.
  let dx=e.clientX-origin.x,dy=e.clientY-origin.y
  if(origin.floating&&origin.r>0){
   const distance=Math.hypot(dx,dy)
   if(distance>origin.r){
    const shift=1-origin.r/distance
    origin.x=Math.max(box.left,Math.min(box.right??Infinity,origin.x+dx*shift))
    origin.y=Math.max(box.top,Math.min(box.bottom??Infinity,origin.y+dy*shift))
    stick.style.left=origin.x-box.left+'px'
    stick.style.top=origin.y-box.top+'px'
    dx=e.clientX-origin.x;dy=e.clientY-origin.y
   }
  }
  const {x,s}=stickAxes(dx,dy,origin.r)
  state.x=x;state.s=s
  knob.style.transform='translate('+x*origin.r+'px,'+(-s*origin.r)+'px)'
 }
 surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=e=>{
  if(e.pointerId===owner)center()
 }
 return state
}
