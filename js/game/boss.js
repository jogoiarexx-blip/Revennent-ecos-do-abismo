// Só a posição do início do aviso entra na mira. Desenho e colisão
// compartilham as mesmas marcas e o mesmo relógio da mudança de fase.
export const bosses=[
 {name:'Vigia das Marés',move:'Ressaca',hint:'Saia de lado',end:'A última maré',color:0x71ede4},
 {name:'Mãe das Raízes',move:'Espinhos',hint:'Avance ou recue',end:'Raízes partidas',color:0xb6de86},
 {name:'Ferreiro sem Rosto',move:'Fundição',hint:'Afaste-se das bigornas',end:'A última forja',color:0xff9d48},
 {name:'Leviatã de Vidro',move:'Refração',hint:'Saia da diagonal',end:'O espelho se parte',color:0x83ccff},
 {name:'Arconte Veyr',move:'Veredito',hint:'Afaste-se de Veyr',end:'Fim do juramento',color:0xff8874},
 {name:'Voz do Coração',move:'Sístole',hint:'Saia dos dois círculos',end:'Silêncio no Abismo',color:0xffd775}
]
export const profile=b=>bosses[b.voice?5:b.archon?4:b.glass?3:b.smith?2:b.tree?1:0]

export function telegraph(g,b,anvils){
 const {x,s}=g.p,spots=[]
 const mark=(x,s,r)=>spots.push({x,s,r})
 if(b.smith){
  for(const a of anvils)mark(a.x,a.s,b.phase===3?3.45:2.65)
 }else if(b.archon){
  mark(b.x,b.s,b.phase===3?5.7:4.3)
 }else if(b.voice){
  mark(x,s,2.65);mark(b.x,b.s,4.2)
 }else if(b.tree){
  for(let i=-1;i<=1;i++)mark(x+i*4,s,b.phase===3?2.65:2.15)
 }else if(b.glass){
  for(let i=-1;i<=1;i++)mark(x+i*3,s+i*3,2.4)
 }else{
  for(let i=-1;i<=1;i++)mark(x,s+i*4.2,2.55)
 }
 b.special={spots,duration:b.t,style:profile(b)}
 g.emit('sound','boss')
}
export function resolveSpecial(g,b){
 const attack=b.special
 if(!attack)return
 if(b.state!=='change'){b.special=null;return}
 if(b.t>0)return
 b.special=null
 let inside=false
 for(const o of attack.spots){
  g.pulse('smash',o,0,{ground:true,radius:o.r})
  if(Math.hypot(g.p.x-o.x,g.p.s-o.s)<o.r)inside=true
 }
 if(inside&&g.p.y<.72)g.hurt(b,b.phase===3?18:13,false)
}

// Um único instante de vitória. A simulação da campanha já registrou
// o golpe fatal antes de a câmera entrar em cena.
export function finale(b,reduced){
 return {x:b.x,s:b.s,height:b.archon?1.2:b.glass?1.7:2.6,style:profile(b),
  age:0,span:reduced?.78:1.44,reduced,burst:false}
}
export function advanceFinale(g,dt,skip){
 const f=g.finale
 f.age+=dt
 // A quebra do Leviatã e a abertura do núcleo já têm animações próprias.
 if(g.shatter)g.shatter=skip||f.reduced?0:Math.max(0,g.shatter-dt)
 if(g.heart&&g.stage===35)g.elapsed=skip?1.12:g.elapsed+dt
 if(skip||f.age>=f.span){g.finale=null;return true}
 if(!f.burst&&!f.reduced&&f.age>=.36){
  f.burst=true
  g.pulse('echo',f)
  g.pulse(g.p.hammer?'crush':'sever',f,g.p.dir,{gear:g.arsenal,hammer:g.p.hammer})
 }
 return false
}
