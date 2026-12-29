// A imagem de origem é compartilhada pelo material de todas as áreas do capítulo.
export function prepareSurface(ctx, wood, software) {
  const size = software ? 256 : 768
  const image = ctx.getImageData(0, 0, size, size)
  const data = image.data
  const tile = software ? new Uint8ClampedArray(size * size) : null
  const pivot = wood ? 87 : 110
  for (let y=0; y<size; y++) {
    for (let x=0; x<size; x++) {
      const i=(y*size+x)*4
      const luma=.29*data[i]+.58*data[i+1]+.13*data[i+2]
      const level=Math.max(42,206+(luma-pivot)*(wood ? 1.67 : 1.74))
      if (software) tile[(size-1-y)*size+x]=level
      else data[i]=data[i+1]=data[i+2]=level
    }
  }
  if (!software) ctx.putImageData(image,0,0)
  return tile
}

const profiles = {
  heart:   [0x302338,0xffd380,0xffebd2,0x855745,0xffc368],
  fortress:[0xb79491,0xffe1c9,0xfff2ec,0x985457,0xfba688],
  port:    [0x879298,0xffd298,0xc0e2f7,0x9b8572,0x96dcff],
  garden:  [0x526c65,0xffd78c,0xbfead9,0x6c8067,0x87ffdf],
  forge:   [0x843c2a,0xffac67,0xc4bfdc,0xbf5932,0xff753e],
  archive: [0x67648e,0xfadfff,0xc5d8ff,0x80689d,0x83eaff]
}

// Densidade, intensidade do sol e balanço de cor no renderizador compatível.
const lighting={
 port:    [.028,3.16,[1,.99,.98]],
 garden:  [.033,2.88,[.95,1.06,.96]],
 forge:   [.032,2.94,[1.08,.95,.89]],
 archive: [.030,3.03,[.94,.99,1.09]],
 fortress:[.031,2.94,[1.03,.98,.97]],
 heart:   [.034,3.26,[1.06,.99,.94]]
}

export function lightChapter(view, game) {
  const key=game.heart?'heart':game.fortress?'fortress':game.archive?'archive':game.forge?'forge':game.garden?'garden':'port'
  const [fog,sun,sky,ground,rim]=profiles[key]
  const [haze,intensity,balance]=lighting[key]
  view.haze=haze
  view.sun.intensity=intensity
  view.scene.userData.balance=balance
  view.scene.fog.color.setHex(fog)
  view.sun.color.setHex(sun)
  view.hemi.color.setHex(sky)
  view.hemi.groundColor.setHex(ground)
  view.rim.color.setHex(rim)
  // Mesmo matiz de contorno no modo compatível, em espaço sRGB.
  view.scene.userData.rim=[(rim>>16)/255,((rim>>8)&255)/255,(rim&255)/255]
  view.rim.position.set(game.heart||game.forge?-6:7,game.fortress?4.2:2.7,game.archive?1.5:3)
  view.rim.intensity=game.forge?1.65:game.archive?1.85:1.5
  view.hemi.intensity=game.forge?1.35:1.53
  view.skyLight={region:key,sun:intensity,hemi:view.hemi.intensity,rim:view.rim.intensity}
}

// A luz mantém a direção e o centro do mapa avança em texels inteiros.
// Eixos da câmera da luz com deslocamento (-9,16,-8) e vertical Y.
const horizontal=Math.hypot(8,9),length=Math.hypot(horizontal,16)
const rx=-8/horizontal,rz=9/horizontal
const ux=16*rz/length,uy=horizontal/length,uz=-16*rx/length
export function followSun(sun,x,s){
 const z=-s-3,cam=sun.shadow.camera
 const step=(cam.right-cam.left)/sun.shadow.mapSize.x
 const right=x*rx+z*rz,top=x*ux+z*uz
 const dx=Math.round(right/step)*step-right,dy=Math.round(top/step)*step-top
 sun.target.position.set(x+rx*dx+ux*dy,uy*dy,z+rz*dx+uz*dy)
 sun.position.set(-9,16,-8).add(sun.target.position)
}

// Os mesmos três emissores mudam de intensidade conforme a posição no mapa.
// O pulso quente nas Forjas vem da luz do solo. O Véu e a arma são independentes.
const spacing={port:10,garden:13,forge:6,archive:8,fortress:12,heart:7}
export function daylight(view,p,time,arena=false){
 const {sun,hemi,rim,skyLight,scene}=view
 // A névoa depende apenas do caminho. Parado, o modo compatível reaproveita o fundo.
 const gap=.5+.5*Math.cos((p.s+p.x*.32)*Math.PI*2/spacing[skyLight.region])
 const opening=gap*gap
 scene.fog.density=view.haze*(arena?.76:1-.17*opening)
 const phase=p.s*.37+p.x*.22
 const canopy=skyLight.region==='garden'
 const hot=skyLight.region==='forge'||skyLight.region==='heart'
 const shafts=.58*Math.sin(phase+time*.24)+.42*Math.cos(p.s*.92-p.x*.6-time*.33)
 const pulse=hot?.08*Math.sin(time*3+phase)+.05*Math.sin(time*5.7):0
 // Reforça o recorte do personagem na sombra das copas e nos vãos escuros.
 const veil=arena?0:(1-opening)*(canopy?.24:.12)
 const sunScale=1-veil*.46+(arena?0:(opening-.375)*.16)+shafts*(canopy?.19:hot?.05:.095)
 sun.intensity=skyLight.sun*sunScale
 hemi.intensity=skyLight.hemi*(1+ pulse-.042*shafts)
 rim.intensity=skyLight.rim*(1+veil+.11*shafts+pulse)
 scene.userData.exposure=1+(sunScale-1)*.56+pulse*.44
}
