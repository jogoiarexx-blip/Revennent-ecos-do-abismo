// As placas acompanham os braços. A capa tem duas articulações na cintura.
// Só as três malhas da proteção escolhida ficam visíveis.
const {sin,cos,abs,PI}=Math
export function wardrobe(chest,arms,bake,{group,box,bud,cyl,tor,light,bronze,iron}){
 const sets={}
 function piece(id,parent,key,build,x=0,y=0,z=0){
  const node=group(parent,x,y,z)
  node.name='gear'+id+key
  if(!bake.has(node.name))build(node)
  bake(node,node.name)
  node.visible=false
  sets[id]??=[]
  sets[id].push(node)
  return node
 }
 for(const id of ['shell','scales']){
  const gold=id==='shell',edge=gold?0xffd382:0xace7df
  const base=gold?0x7e3d24:0x124459,mid=gold?0xc17a39:0x29878d
  piece(id,chest,'',g=>{
   // Plastrão de bronze com chevrons, ou escamas de sal sobrepostas.
   for(const face of [-1,1]){
    for(const d of [-1,1]){
     for(let j=0;j<4;j++){
      const x=d*(.159-j*.012),y=.36-j*.103
      const panel=box(g,j%2?base:mid,x,y,face*.266,.326-j*.024,.135,.08)
      panel.rotation.z=d*(.32-j*.036)
      if(gold){
       box(g,j%2?bronze:edge,x,y-.032,face*.311,.32-j*.024,.025,.019).rotation.z=panel.rotation.z
      }else for(let k=0;k<3;k++){
       const flake=bud(g,(k+j)%2?0x4aa3a6:0x79c8be,x+d*(k-1)*.085,y-.019+.023*(k-1),face*.316,.062,.088,.029)
       flake.userData.fullOnly=k===1
      }
     }
     box(g,edge,d*.195,.422,face*.277,.362,.042,.103).rotation.z=d*.32
    }
    bud(g,iron,0,.224,face*.349,.126,.258,.04)
    bud(g,edge,0,.224,face*.38,.076,.195,.023)
    bud(g,gold?0xb34325:0x1a6570,0,.223,face*.404,.047,.096,.015)
   }
  })
  for(let i=0;i<2;i++){
   const d=i?1:-1
   piece(id,arms[i].arm,'Arm'+i,g=>{
    if(gold){
     for(let j=0;j<3;j++){
      const y=.167-.092*j,r=.245+.022*j
      cyl(g,j===1?base:mid,d*.061,y,0,r-.064,r,.114,9)
      cyl(g,edge,d*.061,y-.055,0,r,r,.023,9)
     }
     bud(g,edge,d*.091,.23,0,.087,.114,.193)
     for(const k of [-1,1])bud(g,edge,d*.224,.05,k*.189,.045,.066,.041)
    }else{
     // Aletas inclinadas para trás, como as do elmo de um mergulhador.
     cyl(g,mid,d*.04,.053,0,.18,.285,.205,9)
     cyl(g,base,d*.047,-.077,0,.289,.245,.074,9)
     for(let j=0;j<4;j++){
      const feather=bud(g,j%2?edge:0x48969f,d*(.106+j*.048),.171-.044*j,.046,.089,.1,.355-j*.03)
      feather.rotation.set(-.41,.25*d,.4*d)
     }
     bud(g,edge,d*.05,.153,-.177,.124,.094,.1)
    }
   })
  }
 }
 const deep=0x15483c,jade=0x368064
 piece('leaves',chest,'',g=>{
  for(const d of [-1,1]){
   for(let i=0;i<5;i++){
    const x=d*(.189+i*.068),y=.46-i*.012
    for(const f of [-1,1]){
     const leaf=bud(g,i%2?jade:deep,x,y,.191*f,.118,.205,.12)
     leaf.rotation.z=d*(.7-i*.095)
     const vein=bud(g,i===4?light:0x99b866,x,y,.294*f,.021,.145,.018)
     vein.rotation.z=d*(.7-i*.095)
     vein.userData.fullOnly=true
    }
   }
   box(g,light,d*.156,.312,-.314,.357,.027,.033).rotation.z=d*.47
  }
  bud(g,light,0,.236,-.359,.099,.156,.041)
  bud(g,jade,0,.236,-.395,.059,.092,.02)
 })
 const panels=[-1,1].map(d=>piece('leaves',chest,'Cape'+d,g=>{
  for(let j=0;j<6;j++){
   const h=1.34-.015*j*j,angle=d*(.012+.036*j),x=d*j*.071
   const fold=group(g,x,0,.021*cos(j*PI))
   fold.rotation.z=angle
   box(fold,j%2?deep:0x27664c,0,-h*.49,0,.102,h,.06)
   box(fold,j%2?0xc3aa58:light,0,-h+.068,.037,.1,.034,.018)
   bud(fold,jade,0,-h+.026,0,.055,.107,.04)
   if(j===5)box(fold,light,d*.038,-h*.48,.036,.025,h*.94,.018)
  }
  for(let j=0;j<3;j++){
   bud(g,light,d*(.108+.059*j),-.4-.142*j,.078,.042,.18,.02).rotation.z=-d*.76
  }
 },d*.035,.436,.351))
 for(const id of ['claw','ember','prism']){
  const color=id==='claw'?0xffb970:id==='ember'?0xff5b15:0x74fff6
  piece(id,chest,'',g=>{
   for(const d of [-1,1]){
    const z=d<0?-.359:.358
    if(id==='prism'){
     box(g,light,d*.23,-.041,z,.18,.18,.041).rotation.z=PI/4
     bud(g,color,d*.23,-.041,z+d*.035,.089,.151,.062)
     bud(g,0xe8fffb,d*.23,-.041,z+d*.096,.026,.079,.012)
     continue
    }
    tor(g,light,d*.23,-.041,z,.11,.14,PI*2,10)
    if(id==='ember'){
     bud(g,color,d*.23,-.041,z,.105,.161,.075)
     bud(g,0xffcf64,d*.23,-.069,z+d*.055,.055,.073,.039)
     continue
    }
    for(let j=-1;j<=1;j++){
     const fang=cyl(g,color,d*.23+j*.057,-.114,z,.031,.003,.178-.049*abs(j),5)
     fang.rotation.z=j*.32
    }
   }
  })
 }
 let lastArmor,lastCharm
 return (o,t,run,pose,tuck,side,reduced)=>{
  const a=o.gear
  if(lastArmor!==a?.armor||lastCharm!==a?.charm){
   lastArmor=a?.armor;lastCharm=a?.charm
   for(const id in sets)for(const part of sets[id])part.visible=id===lastArmor||id===lastCharm
  }
  if(lastArmor!=='leaves')return
  const flow=.76*run+.39*pose.drive+.44*tuck+.19*Math.min(1,o.y||0)
  for(let i=0;i<2;i++){
   const d=i?1:-1,flutter=reduced?0:sin(t*5+d*.51)+.55*run*sin((o.step||0)-d*.8)+.35*sin(t*9+d)
   panels[i].rotation.set(-.24-flow+(.034+.07*run)*flutter-.16*pose.lift,
    -.25*pose.twist-.15*side,d*(.018+.087*flow)+.049*flutter-.1*side)
  }
 }
}
