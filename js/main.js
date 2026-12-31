import {portArea,portResume,portGuide,channelKey} from './game/namar.js'
import {revisit,passage,recover} from './game/revisit.js'
import {memories} from './game/memories.js'
import {objects as ruins} from './game/breakables.js'
function journal(back,chapter){
 const found=arsenal.collection
 const list=ruins.filter(o=>chapterOf(o.stage)===chapter&&memories.has(o.key))
 const region=['Porto de Namar','Jardins Funerários','Forjas do Abismo','Arquivo Inferior','Fortaleza do Abismo','Coração do Abismo'][chapter]
 const entries=list.map(o=>{
  const note=memories.get(o.key)
  const place=(o.key===channelKey?'Canal esquecido':areas[o.stage])+' · '+(o.type==='vase'?'Vaso':'Caixa')+(o.x<0?' à esquerda':' à direita')
  return '<article><small>'+place+'</small>'+(arsenal.claims.has(o.key)?
    '<h3>'+note.title+'</h3><p>'+note.story+'</p>':'<p>Memória ainda não encontrada.</p>')+'</article>'
 }).join('')
 panel('MEMÓRIAS DE NAMAR · '+found.notes+'/18',region,
  '<div class="chronicle"><p>Selos de vigor · '+found.vigor+'/12 &nbsp; · &nbsp; Vida máxima +'+arsenal.bonusLife+'</p><p>Cada três selos dos vasos e caixas concedem 10 de vida máxima.</p>'+entries+'</div>',
  [['Voltar ao mapa',back],['Capítulo seguinte',()=>journal(back,(chapter+1)%6)],['Capítulo anterior',()=>journal(back,(chapter+5)%6)]],back)
}
import {Hints} from './game/hints.js'
const hintsByGame=new WeakMap()
function hintMenu(g){
 const clues=hintsByGame.get(g)?.read(g)
 if(!clues)return []
 const show=i=>panel('SIRA',i?'Como resolver':'Uma pista','<p>'+clues[i]+'</p>',
  [...(!i&&clues.length===2?[['Mostrar solução',()=>show(1)]]:[]),['Retomar',resume],['Voltar',pause]],pause)
 return [['Pista de Sira',()=>show(0)]]
}
import {Attempts,nextChapter,cycle,difficulty,fighting} from './game/journey.js'
let attempts=new Attempts()
import {Timing} from './render/timing.js'
const timing=new Timing()
function reportFrames(){
 const info=view.renderer.info
 const ms=q=>timing.percentile(q)===1000?'≥1000':timing.percentile(q).toFixed(1)
 const values=timing.count?
  '<p>'+timing.count+' quadros · '+(timing.elapsed/1000).toFixed(1)+' s ativos</p>'+
  '<p>Mediana '+ms(.5)+' ms · P95 '+ms(.95)+' ms · P99 '+ms(.99)+' ms</p>'+
  '<p>Pico '+timing.peak.toFixed(1)+' ms · '+timing.spikes+' acima de 100 ms</p>':
  '<p>Jogue por mais de cinco segundos para concluir o aquecimento.</p>'
 const canvas=view.renderer.domElement
 panel('DESEMPENHO','Tempo de quadro',values+
  '<p>'+canvas.width+' × '+canvas.height+' · '+(profile())+(config.adaptive?' · Resolução automática':'')+'</p>'+
  (info?.memory&&info.render?'<p>Último quadro · '+info.render.calls+' chamadas de desenho · '+info.memory.textures+' texturas · '+info.memory.geometries+' geometrias</p>':'')+
  (config.cap30?'<p>Limite de 30 FPS · intervalo esperado de 33,3 ms por quadro.</p>':'<p>Metas em ms · Mediana 16,7 · P95 20 · P99 33,3.</p>'),
  [['Voltar',pause],['Zerar e jogar',()=>{timing.reset();resume()}]],pause)
}
import {actions as remappable,defaults,restore,layout,bind,valid,pretty} from './game/bindings.js'
import {Records,feats} from './game/feats.js'
import {entries,redeem,pending} from './game/bestiary.js'
import {featSheet} from './feats.js'
import {atlas,archives,chapterOf} from './game/atlas.js'
import {atlasSheet} from './atlas.js'
import {discoveries,objectHint} from './game/breakables.js'
import {bosses,finale,advanceFinale} from './game/boss.js'
import {duel,circuitResult} from './game/duels.js'
import {finishFocus,finishRate} from './game/motion.js'
import {timeScale} from './game/reflex.js'
import {ElementPractice,ReflexPractice,Practice,FinishPractice,ComboPractice} from './game/practice.js'
import {element} from './game/elements.js'
import {runes,runeState,setRune,upgraded,improved,evolve,upgradeCost} from './game/runes.js'
import {paths,skillPlan} from './game/skills.js'
import {Heart,validHeart} from './game/heart.js'
import {Fortress,validFortress} from './game/fortress.js'
import {attackClock,affinityLabel,chapterNumber,bossStatus,ratio,skillStatus,followUp,impactPool} from './hud.js'
import {touchControls} from './touch.js'
import {Resolution,FramePacer} from './render/resolution.js'
import {Game,width,areas,dist,weight,stone,altar,brake,west,east} from './game/game.js'
import {Garden,liveFires,plate,lens} from './game/garden.js'
import {begin,volume,sound,music} from './audio.js'
import {Arsenal,gear,forge,fitting,upgradePreview,caches,pad as prismPlate} from './game/arsenal.js'
import {Forge} from './game/forge.js'
import {Archive} from './game/archive.js'
const $=id=>document.getElementById(id)
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const key='revennent-namar-1'
function get(name,fallback){try{return JSON.parse(localStorage.getItem(key+name))||fallback}catch{return fallback}}
function set(name,data){try{localStorage.setItem(key+name,JSON.stringify(data));return true}catch{return false}}
const resolution=new Resolution(),pacer=new FramePacer()
function profile(){return config.low?'Leves':config.medium?'Médios':'Detalhados'}
let config={leftHand:false,impacts:true,adaptive:true,fps:false,audio:true,easy:false,low:false,medium:false,cap30:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,touch:navigator.maxTouchPoints>0,...get('options',{})}
config.slowDodge??=!config.reduced
let heartSave=get('heart',null)
if(!validHeart(heartSave))heartSave=null
let fortressSave=get('fortress',null)
if(!validFortress(fortressSave))fortressSave=null
let archiveSave=get('archive',null)
if(!archiveSave?.archive||!Number.isInteger(archiveSave.cp)||archiveSave.cp<18||archiveSave.cp>24)archiveSave=null
let forgeSave=get('forge',null)
if(!forgeSave?.forge||!Number.isInteger(forgeSave.cp)||forgeSave.cp<12||forgeSave.cp>17)forgeSave=null
let save=get('save',null),gardenSave=get('garden',null)
if(gardenSave&&(!Number.isInteger(gardenSave.cp)||gardenSave.cp<6||gardenSave.cp>11))gardenSave=null
if(save&&(!Number.isInteger(save.cp)||save.cp<0||save.cp>5))save=null
let game,view,mode='home',active=0,buttons=[],startMode='home',page='',clock=0,acc=0,bannerTime=0,noticeTime=0,shieldTime=0,loaded,after,loading=false,ramOnly=false
let arsenalFailed=false
const arsenal=new Arsenal(get('arsenal',{}),data=>{arsenalFailed=!set('arsenal',data)})
arsenal.restorePortions(save,gardenSave)
let recordTimer=0,recordFailed=false,featTime=0,featText=''
const records=new Records(arsenal,get('records',{}),()=>{
 if(!recordTimer)recordTimer=setTimeout(flushRecords,1500)
},f=>{
 if(pinned===f){pinned=null;set('pin',null)}
 featText='Conquista · '+f.name
 featTime=3
})
records.onDiscovery=e=>{
 featTime=3
 featText='Bestiário · '+e.name+' · Resgate em Conquistas'
}
const pinId=get('pin','')
let pinned=feats.find(f=>f.id===pinId&&!records.paid(f)&&!records.ready.has(f.id))
function flushRecords(){
 if(!recordTimer&&!recordFailed)return
 clearTimeout(recordTimer);recordTimer=0
 recordFailed=!set('records',records.totals)
}
window.addEventListener('pagehide',flushRecords)
function featOption(back){
 const n=records.ready.size+pending(records)
 return ['Conquistas'+(n?' · '+n:''),()=>showFeats(back)]
}
function showFeats(back,tab=0,message='',selectedId=''){
 flushRecords()
 records.refresh(false)
 featTime=0
 const warn=recordFailed||arsenalFailed?'Gravação bloqueada. Progresso disponível apenas nesta sessão.':''
 panel('','','',[],back,'feats')
 const pane=$('pane')
 pane.innerHTML=featSheet(records,tab,pinned,warn||message)
 const all=[...pane.querySelectorAll('button')]
 for(const b of all)b.onclick=()=>{
  const d=b.dataset
  if(d.exit!==undefined)return back()
  if(d.tab!==undefined){sound('select');return showFeats(back,Number(d.tab))}
  if(d.entry!==undefined){
   const kind=Number(d.entry),e=entries[kind],value=redeem(records,kind)
   if(value)sound('gold')
   const note=value?e.name+' · +'+value+' Ecos no arsenal.':arsenal.claims.has(e.key)?'Recompensa já recebida.':'Pista · '+e.region+' · '+e.tip
   return showFeats(back,3,note,d.entry)
  }
  const f=feats.find(o=>o.id===d.feat)
  if(!f||records.paid(f))return
  if(records.ready.has(f.id)){
   const value=records.claim(f.id)
   if(value)sound('gold')
   return showFeats(back,tab,value?f.name+' · +'+value+' Ecos no arsenal.':'')
  }
  pinned=pinned===f?null:f
  set('pin',pinned?.id||null)
  sound('select')
  showFeats(back,tab,pinned?'Acompanhando · '+f.name:'Acompanhamento removido.',f.id)
 }
 const i=all.findIndex(b=>(tab===3?b.dataset.entry:b.dataset.feat)===selectedId)
 menu(pane,[],i<0?1+tab:i,all)
 for(const b of all){b.onpointermove=b.onpointerenter;b.onpointerenter=null}
 if(i>=0)all[i].scrollIntoView({block:'nearest'})
}
let held={},pressed={},pad={},lastPad={},ignoreUntil=0,padSelect=0
const control=[['light','blade','Ataque leve'],['heavy','heavy','Ataque pesado'],['dodge','dash','Esquiva'],['guard','guard','Defesa'],['echo','sigil','Eco'],['jump','jump','Salto'],['pull','hook','Elo de Atração'],['ash','ashRune','Pulso de Cinzas'],['rage','rageRune','Fúria do Eco'],['veil','eye','Véu de Ressonância']]
$('abilities').innerHTML=control.map(([n,i,l])=>'<button class="'+n+'" data-skill="'+n+'" aria-label="'+l+'">'+icon(i)+'<small aria-hidden="true"></small></button>').join('')
$('motes').innerHTML=Array.from({length:46},()=>'<i style="left:'+Math.random()*98+'%;animation-duration:'+(5+Math.random()*10)+'s;animation-delay:-'+Math.random()*14+'s;opacity:'+Math.random()+'"></i>').join('')
for(let i=0;i<8;i++)$('floaters').insertAdjacentHTML('beforeend','<div class="foe" hidden><b></b><i aria-hidden="true"></i><span class="attackClock" aria-hidden="true"></span><em></em></div>')
for(let i=0;i<8;i++)$('impacts').insertAdjacentHTML('beforeend','<span hidden></span>')
const impacts=impactPool($('impacts').children)
function sync(){
 document.body.classList.toggle('leftHand',config.leftHand)
 if(!config.impacts)impacts.clear()
 document.body.classList.toggle('mobile',config.touch);volume(config.audio)
 $('meter').hidden=!config.fps
 if(view){
  view.reduced=config.reduced
  if(view.low!==config.low||view.medium!==config.medium||!config.adaptive&&view.auto!==1){
   view.low=config.low;view.medium=config.medium;view.auto=1;view.resize()
  }
 }
 if(game){game.easy=config.easy;game.abyss=!!config.abyss&&!game.easy}
 $('hints').innerHTML=config.touch?'':'<kbd>↑ ↓</kbd> Navegar <kbd>Enter</kbd> Selecionar'
 updateHelp()
 tools()
}
function updateHelp(){
 const movement=['up','left','down','right'].map(id=>pretty(keyNames[id])).join('')
 $('helpLine').innerHTML='<kbd>'+movement+'</kbd> Mover '+['light','heavy','guard','dodge','jump','pull','echo','ash','rage','act','veil'].map((id,i)=>'<kbd>'+pretty(keyNames[id])+'</kbd> '+['Leve','Pesado','Defender','Esquivar','Saltar','Puxar','Eco','Pulso','Fúria','Ação','Véu'][i]).join(' ')+' <kbd>I</kbd> Arsenal <kbd>Esc</kbd> Pausa'
}
function tools(){
 let full=document.fullscreenElement||document.webkitFullscreenElement
 let list=mode==='game'?[['pause','Pausar',pause]]:[[config.audio?'sound':'mute',config.audio?'Desligar som':'Ligar som',()=>{config.audio=!config.audio;apply();begin();sound('open')}]]
 if(mode!=='game'&&(document.fullscreenEnabled||document.webkitFullscreenEnabled))list.push([full?'shrink':'expand',full?'Sair da tela cheia':'Tela cheia',async()=>{try{if(full)await(document.exitFullscreen?.()||document.webkitExitFullscreen?.());else await(document.documentElement.requestFullscreen?.()||document.documentElement.webkitRequestFullscreen?.())}catch{}}])
 if(mode==='game'&&lesson)list.unshift(['outfit',lesson.exit,endPractice])
 if(mode==='game'&&!lesson&&!game?.stress)list.unshift(['outfit','Arsenal',()=>inventory(resume)])
 $('tools').replaceChildren()
 for(let [ico,label,fn] of list){let b=document.createElement('button');b.innerHTML=icon(ico);b.setAttribute('aria-label',label);b.title=label;b.onclick=fn;$('tools').append(b)}
}
function apply(){set('options',config);sync()}
function select(i,play=true){
 if(!buttons.length)return
 let prev=active;active=(i+buttons.length)%buttons.length
 buttons.forEach((b,j)=>b.classList.toggle('selected',active===j))
 if(mode==='home'){
  const heart=buttons[active]?.textContent.includes('Coração')
  $('app').classList.toggle('heartMenu',!!heart)
  const fortress=buttons[active]?.textContent.includes('Fortaleza')
  $('app').classList.toggle('fortressMenu',!!fortress)
  const archives=buttons[active]?.textContent.includes('Arquivo')
  $('app').classList.toggle('archiveMenu',!!archives)
  let foundry=buttons[active]?.textContent.includes('Forjas')
  $('app').classList.toggle('forgeMenu',!!foundry)
  let garden=buttons[active]?.textContent.includes('Jardins')
  $('app').classList.toggle('groveMenu',!!garden)
  $('chapter').lastElementChild.innerHTML=heart?'<small>CAPÍTULO VI</small>O Coração do Abismo':fortress?'<small>CAPÍTULO V</small>Fortaleza do Abismo':archives?'<small>CAPÍTULO IV</small>Arquivo Inferior':foundry?'<small>CAPÍTULO III</small>Forjas do Abismo':garden?'<small>CAPÍTULO II</small>Jardins Funerários':'<small>CAPÍTULO I</small>Porto de Namar'
 }
 if(play&&prev!==active)sound('select')
}
function menu(el,list,sel=0,include=[]){
 buttons=include
 for(let [text,fn] of list){let b=document.createElement('button');b.className='option';b.innerHTML='<span>'+text+'</span>'
 b.onclick=()=>{begin();sound('open');fn()};el.appendChild(b);buttons.push(b)}
 buttons.forEach((b,i)=>{b.onpointerenter=e=>{if(e.pointerType==='mouse'&&i!==active)select(i)};b.onfocus=()=>select(i,false)})
 select(sel,false)
}
function home(){
 attempts=new Attempts()
 timing.reset()
 mode='home';page='';game=null;$('app').classList.remove('gaming');$('overlay').hidden=true;$('hud').hidden=true;$('choices').replaceChildren()
 let items=[]
 if(save)items.push(['Continuar no porto · '+(portResume(save)||areas[save.cp]),()=>start(save)])
 items.push([save?'Novo jogo':'Iniciar jornada',()=>save?confirmNew():start(null)],[gardenSave?'Continuar nos Jardins':'Jardins Funerários',()=>gardenMenu(home)],[forgeSave?'Continuar nas Forjas':'Forjas do Abismo',()=>forgeMenu(home)],[archiveSave?'Continuar no Arquivo':'Arquivo Inferior',()=>archiveMenu(home)],[fortressSave?'Continuar na Fortaleza':'Fortaleza do Abismo',()=>fortressMenu(home)],[heartSave&&!heartSave.complete?'Continuar no Coração':'O Coração do Abismo',()=>heartMenu(home)],['Mapa da jornada',()=>openAtlas(home)],featOption(home),['Controles',()=>controls(home)],['Opções',()=>options(home)])
 menu($('choices'),items);sync()
}
function heartMenu(back,carry=null){
 const fresh=()=>start(nextChapter('heart',carry,fortressSave),false,true)
 const cancel=()=>heartMenu(back,carry)
 const items=[]
 if(heartSave){
  if(!heartSave.complete)items.push(['Retomar • '+areas[heartSave.cp],()=>start(heartSave)])
  else items.push(['Rever o epílogo',()=>epilogue(heartSave,cancel)],['Repetir a Voz',replayVoice])
  items.push(['Recomeçar capítulo VI',()=>panel('O CORAÇÃO','Voltar à entrada?', '<p>Os mecanismos e as lembranças deste capítulo serão reiniciados. O arsenal e os demais capítulos serão mantidos.</p>',[['Cancelar',cancel],['Recomeçar',fresh]],cancel)])
 }else items.push(['Entrar no Coração',fresh])
 items.push(['Voltar',back])
 panel('CAPÍTULO VI  ·  O CORAÇÃO DO ABISMO','A câmara dos ecos','<p>“Iram, ouço a mãe aqui dentro. E o velho do cais. E todo mundo que a gente enterrou sem ver.” Nara mantém a última comporta aberta. Encontre a origem das vozes.</p>',items,back)
}
function replayVoice(){start({...heartSave,cp:34,complete:false},false,true)}
function epilogue(data,back){
 const extra=data.relics===3?'<p>Na primavera, Nara planta as sementes do jardim. Iram pendura o sino de Namar no primeiro arco do cais reconstruído.</p>':''
 panel('EPÍLOGO  ·  NAMAR','Uma voz de cada vez','<p>Nara solta a amarra. Atrás da barca, milhares de luzes deixam a máquina. Do outro lado do canal, uma mulher se lembra do nome da filha e chama por ela.</p><p>Iram estende a mão. Nenhum Eco responde. Nara lhe entrega um remo. “Ainda sabe usar?” Ele ri. “Desde antes dos deuses.”</p>'+extra,back?[['Voltar',back]]:[['Concluir campanha',()=>game.conclude()]],back||resume)
}
function fortressMenu(back,carry=null){
 const fresh=()=>start(nextChapter('fortress',carry,archiveSave),false,true)
 const cancel=()=>fortressMenu(back,carry)
 const items=fortressSave?[['Retomar • '+areas[fortressSave.cp],()=>start(fortressSave)],['Recomeçar capítulo V',()=>panel('FORTALEZA','Voltar à escadaria?','<p>O progresso dos três selos será reiniciado. O arsenal e os demais capítulos serão mantidos.</p>',[['Cancelar',cancel],['Recomeçar',fresh]],cancel)]]:[['Entrar na Fortaleza',fresh]]
 items.push(['Voltar',back])
 panel('CAPÍTULO V  ·  FORTALEZA DO ABISMO','A escadaria dos falsos deuses','<p>Veyr ensinou Iram a guardar estes portões. Agora Nara precisa que ele os abra. Desligue os três selos do pátio em qualquer ordem e enfrente seu antigo mentor.</p>',items,back)
}
function archiveMenu(back,carry=null){
 const fresh=()=>start(nextChapter('archive',carry,forgeSave),false,true)
 const items=archiveSave?[['Retomar • '+areas[archiveSave.cp],()=>start(archiveSave)],['Recomeçar capítulo IV',()=>panel('ARQUIVO INFERIOR','Recomeçar o Arquivo?','<p>O capítulo IV voltará ao cais. Seu arsenal e os outros capítulos serão mantidos.</p>',[['Voltar',()=>archiveMenu(back,carry)],['Recomeçar',fresh]],()=>archiveMenu(back,carry))]]:[['Entrar no Arquivo',fresh]]
 items.push(['Voltar',back])
 panel('CAPÍTULO IV  ·  ARQUIVO INFERIOR','As memórias submersas','<p>Uma voz atravessa o vidro. Nara ainda está viva e precisa abrir a última comporta. Siga as lentes de memória até o dique.</p>',items,back)
}
function forgeMenu(back,carry=null){
 const fresh=()=>start(nextChapter('forge',carry,gardenSave),false,true)
 const options=forgeSave?[['Retomar • '+areas[forgeSave.cp],()=>start(forgeSave)],['Recomeçar capítulo III',()=>panel('FORJAS DO ABISMO','Recomeçar as forjas?','<p>Este capítulo voltará à doca. Seu arsenal será mantido.</p>',[['Voltar',()=>forgeMenu(back,carry)],['Recomeçar',fresh]],()=>forgeMenu(back,carry))]]:[['Entrar nas forjas',fresh]]
 options.push(['Voltar',back])
 panel('CAPÍTULO III  ·  FORJAS DO ABISMO','O peso dos juramentos','<p>O mapa de Nara leva às oficinas suspensas. Recupere o Martelo do Limiar e liberte o elevador celestial das mãos do Ferreiro sem Rosto.</p>',options,back)
}
function gardenMenu(back,carry=null){
 const last=gardenSave
 const fresh=()=>start(nextChapter('garden',carry,save),false,true)
 const list=last?[['Retomar • '+areas[last.cp],()=>start(last)],['Recomeçar capítulo II',()=>panel('JARDINS FUNERÁRIOS','Recomeçar os jardins?','<p>Apenas o ponto de controle do capítulo II será substituído. Seu arsenal será mantido.</p>',[['Voltar',()=>gardenMenu(back,carry)],['Recomeçar',fresh]],()=>gardenMenu(back,carry))]]:[['Entrar nos jardins',fresh]]
 list.push(['Voltar',back])
 $('app').classList.add('groveMenu')
 panel('CAPÍTULO II','O jardim dos nomes','<p>Uma mensagem de Nara conduz Iram à árvore dos mortos. Queime as raízes e recupere o mapa das forjas.</p><p>O progresso do porto fica salvo separadamente.</p>',list,back,'chapter')
}
function panel(tag,title,body,items,back,kind='panel',sel=0){
 page=kind;mode='overlay';after=back;clearInput()
 $('overlay').hidden=false;$('pane').innerHTML='<small>'+tag+'</small><h2>'+title+'</h2>'+body
 $('pane').scrollTop=0;menu($('pane'),items,sel,[...$('pane').querySelectorAll('button')]);tools()
}
function confirmNew(){panel('PORTO DE NAMAR','Recomeçar a jornada?','<p>O novo jogo substitui o ponto de controle do porto. Você mantém os itens e as melhorias do arsenal.</p>',[['Voltar',home],['Recomeçar',()=>start(null)]],home)}
function options(back,sel=0){
 let list=[['easy','Dificuldade',fighting(game)?difficulty(config)+' · Em combate':difficulty(config)],['audio','Som',config.audio?'Ligado':'Desligado'],['touch','Controles de toque',config.touch?'Ativos':'Ocultos'],['leftHand','Lado dos ataques',config.leftHand?'Esquerdo':'Direito'],['impacts','Indicadores de impacto',config.impacts?'Ativos':'Ocultos'],['low','Gráficos',profile()],['cap30','Limite de quadros',config.cap30?'30 FPS':'Livre'],['adaptive','Resolução automática',config.adaptive?'Ligada':'Desligada'],['reduced','Tremor da câmera',config.reduced?'Desligado':'Ligado'],['slowDodge','Câmera lenta na esquiva',config.slowDodge?'Ligada':'Desligada'],['fps','Mostrar FPS',config.fps?'Sim':'Não']]
 panel('REVENNENT','Opções','<div class="list">'+list.map(([name,title,val])=>'<div class="row"><span>'+title+'</span><button data-opt="'+name+'">'+val+'</button></div>').join('')+'</div>',[['Configurar teclado',()=>keyboard(()=>options(back))],['Créditos',()=>credits(()=>options(back))],['Voltar',back]],back,'options',sel)
 $('pane').querySelectorAll('[data-opt]').forEach((b,i)=>b.onclick=()=>{let name=b.dataset.opt;if(name==='easy'){
  if(fighting(game))return
  cycle(config)
 }else if(name==='low'){
  const medium=!config.low&&!config.medium
  config.low=!!config.medium
  config.medium=medium
 }else config[name]=!config[name]
 if(['low','cap30','adaptive'].includes(name)){timing.reset();resolution.streak=0;frames=0}
 apply();begin();sound('select');options(back,i)})
}
function controls(back,tab=config.touch?'touch':'pc'){
 let touch=tab==='touch',pad=tab==='pad'
 let labels=['Movimento','Ataque leve','Ataque pesado','Defesa e aparo','Esquiva','Salto','Elo de Atração','Gravar ou projetar Eco','Ação ou finalização','Pulso de Cinzas','Fúria do Eco','Véu de Ressonância','Arsenal','Pausa']
 let keys=touch?[config.leftHand?'Analógico direito':'Analógico esquerdo','Espada','Martelo','Escudo','Duas setas','Setas para cima','Gancho','Símbolo do Eco','Botão na tela','Chama','Raio','Olho','Couraça no alto','Canto superior']:pad?['Analógico esquerdo','X','Y','LB','B','A','RT','LT','RB','Direcional ←','Direcional →','R3','Exibir','Menu']:['WASD ou setas','Clique esquerdo ou J','Clique direito ou K','Manter Q','Shift','Espaço','F','T','E','R','C','V','I','Esc']
 if(!touch&&!pad){
  const names=Object.keys(remappable).map(id=>pretty(keyNames[id]))
  keys.splice(0,12,names.slice(0,4).join(' ')+' ou setas',...names.slice(4))
 }
 labels.splice(-1,0,'Conquistas')
 keys.splice(-1,0,touch||pad?'Pausa → Conquistas':'G')
 labels.splice(-1,0,'Mapa da jornada')
 keys.splice(-1,0,touch||pad?'Pausa → Mapa':'M')
 labels.splice(-1,0,'Habilidades')
 keys.splice(-1,0,touch?'Arsenal → Habilidades':pad?'Menu → Habilidades':'H')
 let next=touch?'pad':pad?'pc':'touch'
 panel('COMO JOGAR',touch?'Tela de toque':pad?'Controle':'Teclado e mouse','<div class="list">'+labels.map((l,i)=>'<div class="row"><span>'+l+'</span><span>'+keys[i]+'</span></div>').join('')+'</div><p>Os vasos com losango se quebram com um golpe. Nas caixas, use dois leves ou um pesado. Os Ecos vão direto para o arsenal. Grave dois segundos e um golpe com o Eco. Repita o comando para projetá-lo. Finalize inimigos feridos de perto. Com a barra cheia, a Fúria dá 35% de dano extra por 8 s ou 10 s após a melhoria. Segure o pesado por 0,7 s e solte para dar 50% a mais de dano. Com Elos ou Martelo a partir do nível II, segure por 1,1 s e solte para ativar raio ou fogo. Durante a carga, observe as fraquezas sobre os inimigos. O raio impede novos ataques por até 2,5 s sem runas. O fogo causa dano por 3 s. Em Arsenal → Runas, equipe uma runa por arma a partir do nível II. Com as duas equipadas, complete o combo em um inimigo em chamas ou eletrizado para causar 22 de dano em 3,2 m. Depois de acertar, toque no pesado outra vez para usar a Fenda Azul ou a Coroa de Fogo. Resgate os prêmios em Conquistas, na aba Combate. Com o Martelo equipado, use dois leves e segure o pesado para carregar o raio dos Elos. Leve e pesado lançam inimigos comuns. No ar, use leve e depois pesado para derrubar. Dois leves e um pesado fazem a Maré circular. Use um leve no salto para o Corte aéreo ou após aparar para a Resposta do Eco. Esquive pouco antes do impacto e use o leve para a Presa da maré ou o pesado para o Redemoinho.</p>',[['Voltar',back],[touch?'Ver controle':pad?'Ver teclado':'Ver toque',()=>controls(back,next)]],back,'controls')
}
// Guarde a partida inteira, inclusive combates e enigmas em andamento.
let lesson=null
function bossMenu(){
 const items=bosses.map((style,i)=>[style.name,()=>practice('duel',bossMenu,i)])
 panel('TREINO  ·  SEM CUSTO','Treinar chefes','<p>Enfrente a última fase. Saia das marcas ou salte antes do impacto. O treino não altera sua jornada nem rende Ecos.</p><p>Circuito · Seis chefes sem morrer. Recupere até 20 de vida por vitória.</p>',[['Circuito dos seis',()=>practice('duel',bossMenu,0,true)],...items,['Voltar à pausa',pause]],pause,'pause')
}
function duelResult(){
 if(lesson.circuit){
  const r=circuitResult(lesson.round,lesson.total,game)
  const recordKey=config.easy?'sixStory':config.abyss?'sixAbyss':'sixGuardian'
  const best=Number(get(recordKey,0))
  const record=r.complete&&(!best||r.time<best)
  const saved=record&&set(recordKey,r.time)
  const next=()=>{
   lesson.round=r.count;lesson.total=r.time;lesson.health=r.hp
   runPractice()
  }
  const restart=()=>{
   lesson.round=lesson.total=0;lesson.health=null;runPractice()
  }
  if(r.complete)sound('won')
  return panel('CIRCUITO DOS SEIS  ·  '+r.count+'/6',r.complete?'O silêncio dos seis':r.won?'Guardião vencido':'Fim do circuito',
   '<p>'+r.time.toFixed(1)+' s de combate'+(saved?' · Novo recorde':record?' · Não foi possível salvar':best?' · Recorde '+best.toFixed(1)+' s':'')+'</p>'+
   (r.won&&!r.complete?'<p>Próximo combate · '+bosses[r.count].name+' · '+Math.ceil(r.hp)+' de vida</p>':''),
   [r.won&&!r.complete?['Avançar',next]:['Reiniciar circuito',restart],[lesson.exit,endPractice]],endPractice,'pause')
 }
 const win=game.done!=='dead'
 const next=()=>{lesson.round=(lesson.round+1)%bosses.length;runPractice()}
 panel('TREINO  ·  '+bosses[lesson.round].name,win?'Vitória no treino':'Iram caiu',
  '<p>'+bosses[lesson.round].move+' • '+bosses[lesson.round].hint+'.</p>',
  [['Repetir luta',()=>runPractice()],['Próximo chefe',next],[lesson.exit,endPractice]],endPractice,'pause')
}
function practice(id,restore,round=0,circuit=false){
 const elements=id==='elements',finish=id==='finish',combo=id==='combo',reflex=id==='reflex'
 lesson={id,restore,game,circuit,total:0,bannerTime,noticeTime,shieldTime,hitPause,elements,finish,combo,reflex,round,duel:id==='duel',
  exit:id==='duel'?'Escolher chefe':finish||combo||reflex||elements?'Voltar à pausa':'Voltar às habilidades'}
 $('app').classList.toggle('practice',!lesson.duel)
 $('app').classList.toggle('finishing',finish)
 $('app').classList.toggle('comboPractice',combo)
 $('app').classList.toggle('elementPractice',elements)
 $('app').classList.toggle('reflexPractice',reflex)
 runPractice(!finish&&!lesson.duel)
}
function runPractice(demo=false){
 $('app').classList.toggle('demonstrating',demo)
 if(lesson.duel)game=duel(lesson.round,arsenal,config.easy,emit)
 else if(lesson.elements)game=new ElementPractice(lesson.round,demo,emit)
 else if(lesson.finish)game=new FinishPractice(arsenal,lesson.round,emit)
 else if(lesson.reflex)game=new ReflexPractice(arsenal,demo,emit)
 else if(lesson.combo)game=new ComboPractice(arsenal,demo,emit)
 else game=new Practice(arsenal,lesson.id,demo,emit)
 if(lesson.duel)game.abyss=!!config.abyss&&!config.easy
 if(lesson.circuit&&lesson.health)game.p.hp=Math.min(game.hpmax,lesson.health)
 bannerTime=noticeTime=shieldTime=hitPause=0
 view.reset();impacts.clear();resume()
 view.frame(game,0);draw(0)
}
function changeElement(){
 lesson.round=1-lesson.round
 runPractice(true)
}
function nextFinish(){
 lesson.round=game.next
 runPractice()
}
function endPractice(){
 if(!lesson)return
 const {restore}=lesson
 game=lesson.game;bannerTime=lesson.bannerTime;noticeTime=lesson.noticeTime
 shieldTime=lesson.shieldTime;hitPause=lesson.hitPause
 lesson=null
 mission.classList.remove('mastered')
 $('app').classList.remove('practice','demonstrating','finishing','comboPractice','elementPractice','reflexPractice')
 view.reset();impacts.clear();view.frame(game,0);draw(0)
 restore()
}
let journey=null
function openAtlas(back,region=chapterOf(game?.stage),stage){
 const data=atlas([save,gardenSave,forgeSave,archiveSave,fortressSave,heartSave],arsenal,game)
 if(region<0)region=0
 const canVisit=!!game&&!journey&&!game.done
 const goal=game?objective(game,false).filter(Boolean).join(' · '):''
 panel('','','',[],back,'atlas')
 const pane=$('pane')
 pane.innerHTML=atlasSheet(data,region,stage,goal,canVisit)
 const all=[...pane.querySelectorAll('button')]
 for(const b of all)b.onclick=()=>{
  sound('select')
  const d=b.dataset
  if(d.close!==undefined)return back()
  if(d.journal!==undefined)return journal(()=>openAtlas(back,region,stage),region)
  if(d.region!==undefined)return openAtlas(back,Number(d.region))
  if(d.stage!==undefined)return openAtlas(back,region,Number(d.stage))
  const point=data[region].stages.flatMap(s=>s.items).find(o=>o.visit?.id===d.visit)?.visit
  if(canVisit&&point)visit(point,back,()=>openAtlas(back,region,point.stage))
 }
 const selected=stage===undefined?all.findIndex(b=>b.dataset.region===String(region)):all.findIndex(b=>b.dataset.stage===String(stage))
 menu(pane,[],selected,all)
 // Recriar o painel sob o cursor não deve roubar a seleção do teclado.
 for(const b of all){b.onpointermove=b.onpointerenter;b.onpointerenter=null}
 const list=pane.querySelector('.itinerary'),entry=list.querySelector('.expanded')
 if(entry.offsetTop+entry.offsetHeight>list.clientHeight)list.scrollTop=entry.offsetTop
}
function visit(c,back,toMap){
 if(journey)return
 journey={game,back,toMap}
 if(c.target)game=passage(c,arsenal,emit)
 else if(c.object)game=revisit(c,arsenal,emit)
 else if(c.stage>=18){
  game=new Archive({arsenal,save:{cp:c.stage,veil:true,revealed:true,solid:true,fixed:true}},emit)
  game.visit=c;game.p.s=c.s;game.p.x=Math.sign(c.x)*(c.edge-1)
 }else{
  const Chapter=c.stage>=6?Garden:Game
  game=new Chapter({arsenal,visit:true,save:{cp:c.stage,ring:c.stage===10}},emit)
 }
 bannerTime=noticeTime=shieldTime=hitPause=0;impacts.clear()
 $('banner').textContent=areas[game.stage]
 view.reset();resume();view.frame(game,0);draw(0)
}
function returnToJourney(){
 if(!journey)return
 const {game:original,back,toMap}=journey
 game=original;journey=null
 if(game.archive&&arsenal.claims.has('a-seal'))game.mark=true
 if(game.archive&&arsenal.claims.has('a-memory'))game.record=true
 $('banner').textContent=areas[game.stage]
 view.reset();bannerTime=noticeTime=shieldTime=hitPause=0;impacts.clear();view.frame(game,0);draw(0)
 if(toMap)toMap()
 else inventory(back,2)
}
function pauseSummary(g){
 const a=g.arsenal
 const place=g.bridge?'Ponte das raízes':portArea(g)||areas[g.stage]
 const goal=g.boss?bossStatus(g).name:objective(g)[0]
 return '<section class="brief"><div><b>'+place+'</b><span>'+goal+'</span></div>'+
  '<div class="resources"><span>Vida '+Math.ceil(g.p.hp)+' / '+g.hpmax+'</span><span>Essência '+Math.floor(g.p.mana)+'</span><span>'+icon('fragment')+a.coins+'</span></div>'+
  '<div class="loadout"><span>'+icon('outfit')+(gear[a.armor]?.name||'Sem proteção')+'</span><span>'+icon('fragment')+(gear[a.charm]?.name||'Sem amuleto')+'</span></div><div class="finds">'+discoveries(g)+'</div></section>'
}
function confirmRetry(){
 panel('PONTO DE CONTROLE','Reiniciar trecho?','<p>Você voltará ao último ponto de controle. Os itens e as melhorias do arsenal serão mantidos.</p>',[['Cancelar',pause],['Reiniciar',retry]],pause)
}
function pause(){
 flushRecords()
 if(!game||game.done||loading||game.finale)return
 if(lesson?.circuit)return panel('CIRCUITO  ·  '+(lesson.round+1)+'/6',bosses[lesson.round].name,'<p>'+bosses[lesson.round].hint+'</p>',[['Retomar',resume],['Abandonar circuito',endPractice]],resume,'pause')
 if(lesson?.duel)return panel('TREINO  ·  SEM CUSTO',bosses[lesson.round].name,
  '<p>Última fase • '+bosses[lesson.round].hint+'.</p>',
  [['Retomar',resume],['Repetir luta',()=>runPractice()],[lesson.exit,endPractice]],resume,'pause')
 if(lesson)return panel('TREINO  ·  SEM CUSTO',game.skill.name,'<p>'+game.skill.detail+'</p>',
  [['Retomar',resume],['Tentar do início',()=>runPractice()],lesson.finish?['Próxima finalização',nextFinish]:['Ver demonstração',()=>runPractice(true)],...(lesson.elements?[[lesson.round?'Treinar raio':'Treinar fogo',changeElement]]:[]),[lesson.exit,endPractice]],resume,'pause')
 if(game.visit)return panel('EXPLORAÇÃO',game.visit.name,'<p>A jornada está pausada. Os achados serão guardados sem substituir o ponto de controle.</p>',[['Continuar explorando',resume],['Voltar à jornada',returnToJourney],['Controles',()=>controls(pause)]],resume,'pause')
 panel(game.heart?'O CORAÇÃO DO ABISMO':game.fortress?'FORTALEZA DO ABISMO':game.archive?'ARQUIVO INFERIOR':game.forge?'FORJAS DO ABISMO':game.garden?'JARDINS FUNERÁRIOS':'PORTO DE NAMAR','Jogo pausado',pauseSummary(game),[['Retomar',resume],...hintMenu(game),...(!game.stress?[['Mapa da jornada',()=>openAtlas(pause)],featOption(pause),['Arsenal',()=>inventory(pause)],['Habilidades',()=>inventory(pause,3)],['Treinar chefes',bossMenu],['Treinar reflexos',()=>practice('reflex',pause)],['Treinar combos aéreos',()=>practice('combo',pause)],['Treinar elementos',()=>practice('elements',pause)],['Treinar finalizações',()=>practice('finish',pause)]]:[]),['Controles',()=>controls(pause)],['Opções',()=>options(pause)],['Desempenho',reportFrames],['Reiniciar trecho',confirmRetry],['Menu principal',home]],resume,'pause')
}
function resume(){
 $('app').classList.remove('armory');mode='game';page='';$('overlay').hidden=true;clearInput();buttons=[];tools();clock=performance.now();renderedAt=measureSince=clock;frames=0;resolution.streak=0;acc=0;ignoreUntil=clock+100
}
function retry(assist=false){let data=game.stress?null:game.heart?heartSave:game.fortress?fortressSave:game.archive?archiveSave:game.forge?forgeSave:game.garden?gardenSave:save,stress=game.stress;start(data,stress,false,assist===true&&attempts.eligible(game)?attempts.key:null)}
function choose(){
 panel('SANTUÁRIO DO FAROL','Escolha uma bênção','<p>O santuário restaura sua vida. Escolha o que levar para o confronto com o Vigia.</p>',[['+30% de dano',()=>gift('forca')],['+25 de vida',()=>gift('vida')],['Voltar',resume]],resume,'shrine')
}
function gift(t){game.bless(t);resume()}
function finish(){
 flushRecords()
 let dead=game.done==='dead'
 let title=dead?'Iram caiu':game.stress?'Treino concluído':'O farol despertou'
 let desc=dead?(game.boss?'Desvie do punho, puxe a corrente e ataque o núcleo exposto.':'Defenda no instante do golpe para aparar. Use o ataque pesado contra escudos.'):game.stress?'A arena de oito inimigos está livre.':'O Vigia afundou com as correntes. Na luz do farol, Iram reconhece a marca de Nara. Ela esteve aqui.'
 if(game.garden){
  if(dead)desc=game.boss?'Acenda dois braseiros, corra até o coração e use a Fúria.':'Saia das marcas de salto e use o Elo para puxar os cantores.'
  else{title='O mapa das forjas';desc='Entre os nomes dos mortos, Iram encontrou o de Nara riscado por uma mão viva. No verso do mapa, ela escreveu “As forjas ainda respiram”.'}
 }
 if(game.forge){
  if(dead)desc=game.boss?'Atraia a Queda para uma bigorna azul e role para fora do círculo.':'Esquive das marcas e use o golpe pesado de perto contra as placas.'
  else{title='O elevador celestial';desc='A máscara do Ferreiro se parte. Sob o bronze, Iram encontra o nome do primeiro guardião apagado à força. O elevador sobe ao som de uma voz que ele reconhece. Nara ainda vive.'}
 }
 if(game.archive){
  if(dead)desc=game.boss?'Esquive da mordida, salte a cauda e ataque durante a abertura. O Véu aumenta o dano.':'Puxe as Asas Fendidas com o Elo. Um golpe leve no salto também as alcança.'
  else{title='A última barca';desc='Do alto do dique, Iram vê a barca atravessar os portões. Nara ficou junto às válvulas para manter o canal aberto. Agora ele precisa cortar a alimentação do Coração na fortaleza de Veyr.'}
 }
 if(game.fortress){
  if(dead)desc=game.boss?'Desvie da linha de investida. Quando as placas se abrirem, ataque com o martelo.':'Seus selos desligados estão salvos. Espere as lâminas baixarem antes de atravessar.'
  else{title='O último juramento';desc='“Jurei guardar o Conselho até meu último dia.” Veyr parte o próprio selo. Atrás do trono, as engrenagens param e uma porta se abre para o Coração.'}
 }
 if(!game.stress&&game.lastDrop?.n===200&&!dead)desc+=' Você recebeu 200 Fragmentos de Eco.'
 if(game.heart){
  if(dead)desc=game.boss?'Use os três condutos, evite as marcas e ataque quando o núcleo ficar azul.':'Use o martelo para quebrar a guarda e finalize os inimigos feridos.'
  else return panel('FIM DA CAMPANHA','Ecos do Abismo','<p>As memórias voltaram a Namar. Iram e Nara sobreviveram.</p><p>'+(game.lastDrop?.n===200?'200 Fragmentos de Eco recebidos. ':'')+'Os seis capítulos estão disponíveis no menu.</p>',[['Escolher capítulo',home],['Créditos',()=>credits(finish)],['Rever o epílogo',()=>epilogue(game,finish)],['Repetir a Voz',replayVoice],['Arsenal',()=>inventory(finish)],featOption(finish)],home,'finish')
 }
 let sec=Math.floor(game.time)
 panel(dead?'ECOS DO ABISMO':game.stress?'PORTO DE NAMAR':game.fortress?'FIM DO CAPÍTULO V':game.archive?'FIM DO CAPÍTULO IV':game.forge?'FIM DO CAPÍTULO III':game.garden?'FIM DO CAPÍTULO II':'FIM DO CAPÍTULO I',title,'<p>'+desc+'</p><p>'+Math.floor(sec/60)+' min '+sec%60+' s &nbsp; · &nbsp; '+game.kills+' derrotados &nbsp; · &nbsp; '+game.deaths+' quedas</p>',dead?[['Tentar novamente',retry],...(!game.stress&&attempts.eligible(game)?[['Tentar com ajuda · −30% de dano recebido',()=>retry(true)]]:[]),['Opções',()=>options(finish)],['Menu principal',home]]:game.fortress||game.archive||game.forge||game.garden?[...(game.fortress?[['Seguir para o Coração',()=>heartMenu(finish,game)]]:[]),...(game.archive?[['Seguir para a Fortaleza',()=>fortressMenu(finish,game)]]:[]),...(game.forge?[['Seguir para o Arquivo',()=>archiveMenu(finish,game)]]:[]),...(game.garden?[['Seguir para as Forjas',()=>forgeMenu(finish,game)]]:[]),['Menu principal',home],['Repetir o chefe',game.archive?()=>start({...archiveSave,beyond:false}):retry],['Arena de treino',()=>start(null,true)]]:[...(!game.stress?[['Seguir para os jardins',()=>gardenMenu(finish,game)]]:[]),['Menu principal',home],['Arena de treino',()=>start(null,true)]],home,'finish')
 if(!game.stress)menu($('pane'),[['Arsenal',()=>inventory(finish)],featOption(finish)],0,buttons)
}
function notice(msg){$('notice').textContent=msg;noticeTime=2.85}
let hitPause=0,lastStep=0,measureSince=0,frames=0
function emit(id,val){
 if(id==='sound')sound(val)
 if(id==='return'){mode='ending';queueMicrotask(returnToJourney)}
 if(id==='shield')shieldTime=2
 if(id==='stage'){impacts.clear();sound('stage');bannerTime=val===0||val===5||val===6||val===11||val===24?0:1.15;$('banner').textContent=areas[val];noticeTime=0}
 if(id==='crossing'){view.reset();bannerTime=0;notice(portArea(game))}
 if(id==='say')notice(val)
 if(id==='burn'&&config.impacts)impacts.add(val)
 if(id==='fx'){
  if(val.kind==='gold'&&val.other?.fragments&&game.arsenal===arsenal)records.refresh()
  if(config.impacts)impacts.add(val)
  if(val.kind==='fall'&&val.other?.defeated?.phase){
   game.finale=finale(val.other.defeated,config.reduced)
   clearInput()
  }
  view.fx(val)
  if(!val.other?.finish)sound(val.kind)
  if(!view.reduced&&(val.kind==='crush'||val.kind==='sever'))hitPause=val.kind==='crush'?.084:.062
  if(!view.reduced&&(val.kind==='hit'||val.kind==='parry'))hitPause=Math.max(hitPause,val.kind==='parry'?.068:val.k>1?.056:.028)
 }
 if(id==='death'&&!game.stress){
  if(!lesson&&!game.visit)attempts.lose(game)
  let slot=game.heart?heartSave:game.fortress?fortressSave:game.archive?archiveSave:game.forge?forgeSave:game.garden?gardenSave:save
  if(slot){slot.deaths=val;slot.time=game.time;ramOnly=!set(game.heart?'heart':game.fortress?'fortress':game.archive?'archive':game.forge?'forge':game.garden?'garden':'save',slot)}
 }
 if(id==='recovered'&&journey){
  const original=journey.game
  const slot=[save,gardenSave,forgeSave,archiveSave,fortressSave,heartSave][chapterOf(val.stage)]
  const old=original.hpmax
  if(recover(original,val))original.p.hp=Math.min(original.hpmax,original.p.hp+original.hpmax-old)
  if(recover(slot,val))emit('save',slot)
  return
 }
 if(id==='save'){
  if(val.heart)heartSave=val;else if(val.fortress)fortressSave=val;else if(val.archive)archiveSave=val;else if(val.forge)forgeSave=val;else if(val.garden)gardenSave=val;else save=val
  ramOnly=!set(val.heart?'heart':val.fortress?'fortress':val.archive?'archive':val.forge?'forge':val.garden?'garden':'save',val)
 }
 if(id==='move'){game.moveName=val;game.moveUntil=game.time+1.12}
 if(id==='story'){
  const [who,words]={
   sira:['Sira, a arquivista','O Conselho guardava aqui a voz de cada pessoa que entregava ao Coração. Sua irmã encontrou a lista. Gire o prisma para a ponte, use o Véu e deixe um Eco sobre a placa.'],
   memory:['A última barca','Uma criança conta os lugares vazios. Nara tira as ferramentas do banco e responde “Mais dois. A gente sempre encontra espaço para mais dois.”'],
   nara:['Nara','Iram! A barca já está no canal. Eu seguro as válvulas, você limpa o dique. Quando abrir a comporta, corra. Não espere por mim.']
  }[val]
  panel('ARQUIVO INFERIOR',who,'<p>'+words+'</p>',[['Continuar',resume]],resume)
 }
 if(id==='evacuate')panel('COMPORTA DE NARA','Liberar a água?','<p>A corrente vai fechar o caminho de volta. Corra em frente até o santuário. Você poderá rever os segredos no arsenal.</p>',[['Abrir e correr',()=>{game.arrive(23);resume()}],['Voltar',resume]],resume)
 if(id==='forgeLetter')panel('GALERIA DOS MOLDES','A carta de Nara','<p>“Iram, cada máscara guarda o nome de alguém que jurou servir. Quando o Ferreiro erguer a arma branca, leve o golpe até uma das três bigornas. A armadura dele se abrirá. Estarei acima das nuvens.”</p>',[['Guardar a carta',resume]],resume)
 if(id==='memory')panel('POMAR PETRIFICADO','A voz de Nara','<p>“Iram, o Conselho mandou gravar meu nome numa pedra. Raspei as letras e escondi o mapa do outro lado da árvore. Siga o canal até as forjas.”</p>',[['Guardar a memória',resume]],resume)
 if(id==='shrine')choose()
 if(id==='epilogue')epilogue(game)
 if(id==='finish'&&!game.finale){$('overlay').hidden=true;sound(val==='won'?'won':'fall');mode='ending';clearInput();setTimeout(finish,860)}
}
async function start(data,stress=false,fresh=false,assist=null){
 if(loading)return
 loading=true;begin();clearInput();$('overlay').hidden=true;$('shade').hidden=false
 $('shade').innerHTML='<div>'+icon('sigil')+(data?.heart?'Entrando no Coração do Abismo…':data?.fortress?'Entrando na Fortaleza do Abismo…':data?.archive?'Entrando no Arquivo Inferior…':data?.forge?'Entrando nas Forjas do Abismo…':data?.garden?'Entrando nos Jardins Funerários…':'Entrando no Porto de Namar…')+'</div>'
 await new Promise(r=>setTimeout(r,60))
 try{
 if(!view){
 let module=await import('./render/scene.js')
 view=new module.View($('world'));sync()
 }
 view.reset();impacts.clear();hitPause=0;lastStep=0
 const Chapter=data?.heart?Heart:data?.fortress?Fortress:data?.archive?Archive:data?.forge?Forge:data?.garden?Garden:Game
 featTime=0
 game=new Chapter({save:data,stress,records:stress?null:records,arsenal:stress?new Arsenal(arsenal.save()):arsenal,easy:config.easy,abyss:config.abyss},emit)
 if(!stress)hintsByGame.set(game,new Hints())
 if(fresh)attempts=new Attempts()
 if(assist){game.assist=assist;notice("Ajuda ativa neste encontro · −30% de dano")}
 if((!data||fresh)&&!stress)game.check()
 if(arsenalFailed||ramOnly)notice('Progresso disponível apenas nesta sessão.')
 $('hud').hidden=false;$('app').classList.add('gaming');view.frame(game,1/60);draw(0);resume()
 }catch(err){console.error(err);$('app').classList.remove('gaming');$('hud').hidden=true;panel('REVENNENT','Não foi possível abrir a fase','<p>Confira a conexão e tente carregar a cena novamente.</p>',[['Tentar novamente',()=>start(data,stress,fresh,assist)],['Menu principal',home]],home)}
 finally{loading=false;$('shade').hidden=true}
}
function objective(g,side=true){
 if(lesson&&!lesson.duel)return g.instructions(config.touch?'touch':pad.x!==undefined?'pad':'keyboard')
 const p=g.p,e=g.e,t=config.touch,m=(a,b)=>t?b:a
 const c=side&&g.cache
 if(g.visit&&(g.returnPrompt||g.interact==='Voltar à jornada'))return [g.visit.name,'Achado registrado. Interaja para voltar.']
 if(g.visit?.target)return [g.visit.name,(g.visit.target.x<0?'Vá à esquerda. ':'Vá à direita. ')+(g.stage===13?'Golpeie o selo de perto com o martelo.':'Interaja com o achado.')]
 if(g.visit?.object)return [g.visit.name,'Quebre o objeto à frente com um golpe pesado.']
 if(!g.visit&&!g.stress&&!g.drill&&g.stage>=2&&g.stage<=4){
  const guide=portGuide(g,t)
  if(guide)return guide
 }
 if(c&&Math.abs(p.s-c.s)<2.35&&!(g.stage===2&&p.x>1)){
  let away=p.x*Math.sign(c.x)>c.edge-.7,done=g.arsenal.owned.has(c.id)
  if(away){
   if(done)return [c.name,m('Abra o arsenal com I.','Toque na couraça no alto da tela.')+' Volte pela passarela.']
   if(c.id==='claw'&&!g.cracked)return [c.name,m('Quebre o lacre com K perto do baú.','Use o martelo perto do baú.')]
   if(c.id==='prism'&&!g.onPad){
    let tip=e.ghost?'O Eco errou a placa. Desfaça a projeção e grave de novo.':e.rec?'Fique na placa até terminar a gravação.':e.frames?m('Vá até o baú e pressione T outra vez.','Vá até o baú e toque no Eco outra vez.'):dist(p,prismPlate)<1.42?m('Pressione T e fique parado por dois segundos.','Toque no Eco e fique parado por dois segundos.'):'Grave um Eco sobre a placa turquesa.'
    return [c.name,tip]
   }
   return [c.name,'Aproxime-se do baú.']
  }
  if(!done)return [c.x>0?'Baú opcional à direita':'Baú opcional à esquerda',c.stage===0?m('Avance com W ou siga pela direita com D.','Use o analógico para avançar ou vire à direita.'):'Siga a trilha dourada ou continue em frente.']
 }
 if(g.heart||g.fortress||g.forge||g.archive)return g.guide(t)
 if(g.garden)return gardenGuide(g,t)
 if(g.stress)return ['Arena de treino','Derrote os oito guardiões.']
 switch(g.stage){
 case 0:return ['Siga em direção ao farol',m('Avance com W ou com as setas.','Use o analógico à esquerda para avançar.')]
 case 1:
 if(g.sentry&&!g.ready)return ['Rompa a guarda do sentinela',m('Apare com Q ou use K para atravessar o escudo.','Toque no escudo ao receber o golpe ou ataque com o martelo.')]
 return g.ready?['Atravesse a passarela','Siga o marcador dourado.']:['Derrote os devotos',g.elapsed<7?m('Ataque com J ou K. O alvo é escolhido automaticamente.','Use a espada para atacar e o martelo para um golpe pesado.'):m('Segure Q para defender. Pressione Shift para esquivar.','Segure o escudo para defender. Toque nas setas duplas para esquivar.')]
 case 2:
 if(!g.counter)return ['Puxe o contrapeso',dist(weight,p)>6?p.s>37?'Volte em direção ao bloco dourado, no início da sala.':'Aproxime-se do bloco marcado à direita.':m('Use F ou E para puxar o contrapeso.','Toque em Puxar contrapeso.')]
 if(g.opened)return ['Siga até o mercado',g.seal?'A memória mantém o caminho aberto.':'Uma parede rachada esconde o porão à direita do depósito.']
 if(e.ghost)return ['Passe pela grade',g.plateOpen?'Corra pelo centro enquanto o Eco segura a placa!':'Grave parado dentro do círculo iluminado.']
 if(e.rec)return ['Gravando a memória','Fique sobre a placa até terminar a gravação.']
 if(e.frames)return ['Projete o Eco junto à grade',dist(e.frames[0],stone)>1.55?m('Use T para liberar o Eco e grave sobre a placa.','Solte o Eco e grave de novo sobre a placa.'):p.s<42.5?'Saia da placa e vá até a grade ao centro.':m('Pressione T novamente e atravesse a grade.','Toque novamente no símbolo do Eco e atravesse.')]
 return ['Abra a grade com o Eco',g.onStone?m('Pressione T e fique parado por dois segundos.','Toque no símbolo do Eco e fique parado por dois segundos.'):'Pise no círculo turquesa à esquerda.']
 case 3:
 if(g.foes.some(f=>f.kind===3&&f.hp>0))return ['Silencie o cantor',m('Desvie da linha ou segure Q. Puxe o cantor com F.','Saia da linha ou segure o escudo. Use o gancho no cantor.')]
 if(g.marketClear&&!g.west)return ['Feche a comporta oeste',dist(p,west)<3?'Puxe a roda para conter a corrente.':p.s>66?'Volte até a roda da esquerda.':'Siga até a roda dourada, à esquerda do portão.']
 if(g.pressure){
 if(e.rec)return ['Grave a trava','Permaneça na placa enquanto o Eco grava.']
 if(e.ghost)return ['Solte a roda leste',g.brakeOn?m('Use F perto da roda direita antes que o Eco desapareça.','Use o gancho junto à roda da direita.'):m('Pressione T para liberar o Eco e repetir.','Toque no Eco e tente de novo.')]
 if(e.frames)return ['Leve a memória à roda leste',dist(e.frames[0],brake)>1.6?'Solte o Eco e grave parado sobre a placa.':dist(p,east)>3.75?'Atravesse até a roda da direita antes de projetar.':m('Pressione T para projetar e F para puxar a roda.','Toque no Eco e depois no gancho.')]
 return ['Mantenha a trava pressionada',dist(p,brake)<1.6?m('Pressione T e grave parado.','Toque no Eco e grave parado.'):'Grave na placa turquesa. A alavanca oeste reinicia a trava.']
 }
 return ['Liberte o mercado',shieldTime>0?'Quebre a guarda com um golpe pesado ou ataque pelas costas.':m('Puxe um devoto com F. Use T para gravar e repetir um golpe.','Use o gancho para puxar e o martelo contra escudos.')]
 case 4:
 return g.gift?['Entre no cais do Vigia','Avance ao farol ou volte à casa de bombas para explorar.']:['Receba uma bênção',dist(p,altar)<3.3?'Escolha entre vigor e força.':'Aproxime-se do santuário iluminado ao fundo.']
 default:return ['',g.boss.state==='chain'?m('Puxe a corrente com F ou E!','Puxe a corrente com o gancho!'):g.boss.state==='weak'?'Aproxime-se do Vigia e ataque o núcleo!':g.boss.state==='wind'?'':g.boss.phase===1?'Desvie do punho e use o Elo de Atração.':'Fique atento à onda e salte para evitá-la.']
 }}
function gardenGuide(g,touch){
 let p=g.p,b=g.boss,e=g.e
 let cast=touch?'Toque na chama':'Aperte R',echo=touch?'Toque no Eco':'Aperte T'
 if(g.bridge)return ['Recupere o mapa das forjas','Atravesse a ponte de raízes e pegue o mapa.']
 if(b){
  return ['',b.open>0?'Ataque o coração da árvore!':liveFires(b)?'Acenda o outro braseiro antes que a chama se apague.':'Aproxime-se de dois braseiros e use o Pulso em cada um.']
 }
 if(g.stage===6)return ['Siga até a árvore dos mortos','Puxe os cantores com o Elo e esquive dos mastins.']
 if(g.foes.length){
  if(p.fury===100)return ['Limpe a arena',touch?'Toque no raio para liberar a Fúria do Eco.':'Aperte C para liberar a Fúria do Eco.']
  if(g.stage===7)return ['Defenda a alameda','Aproxime-se de inimigos feridos para finalizar.']
  return ['Limpe a arena',cast+' para romper escudos e repelir inimigos.']
 }
 if(g.stage===7)return ['Entre na capela','Siga até o altar dourado.']
 if(g.stage===8){
  if(!g.torch)return ['Receba o Pulso de Cinzas','Toque a chama no centro da capela.']
  if(!g.ready)return ['Braseiros acesos  '+g.lamps.filter(Boolean).length+' / 2',cast+' perto de cada braseiro. O uso aqui é gratuito.']
  return ['Passe pelas raízes',g.bloom?'Siga para o jardim dos mastins.':'Há um selo na cripta à esquerda.']
 }
 if(g.pressure){
  if(e.rec)return ['Gravando a trava','Fique parado na placa até a gravação terminar.']
  if(e.ghost)return ['Alinhe o emissor',g.held?'Ative o mecanismo à direita.':echo+' para desfazer e grave na placa à esquerda.']
  if(e.frames)return ['Projete a memória',dist(p,lens)<3.25?echo+' para segurar a placa.':'Vá até o emissor dourado à direita.']
  return ['Abra a cisterna',dist(p,plate)<1.67?echo+' e fique na placa por dois segundos.':'Encontre a placa turquesa à esquerda.']
 }
 if(g.stage===9)return ['Atravesse a cisterna',g.letter?'Avance para o anel funerário.':'Procure a memória de Nara à direita.']
 return ['Entre no santuário da seiva','Acenda dois braseiros para expor o coração da árvore.']
}
const skillButtons=Object.fromEntries([...$('abilities').children].map(b=>[b.dataset.skill,b]))
const veilButton=skillButtons.veil
const windup=$('windup').firstElementChild
const rageButton=document.querySelector('#abilities .rage'),ashButton=document.querySelector('#abilities .ash')
const floaters=[...$('floaters').children],mission=document.querySelector('.mission')
function label(node,value){if(node.textContent!==value)node.textContent=value}
function draw(dt){
 let g=game,p=g.p,b=g.boss,e=g.e
 const execution=$('execution')
 const finishing=p.action?.finish&&!config.reduced&&!g.finale&&!b
 if(execution.hidden===!!finishing)execution.hidden=!finishing
 if(finishing){
  execution.style.opacity=finishFocus(p.action)
  execution.classList.toggle('maul',!!p.action.hammer)
  label(execution.firstElementChild,p.action.name)
 }
 const shot=g.finale,title=$('climax'),hidden=!shot
 if(title.hidden!==hidden){
  title.hidden=hidden
  if(shot)title.style.setProperty('--tone','#'+shot.style.color.toString(16).padStart(6,'0'))
  $('app').classList.toggle('cinema',!!shot)
 }
 if(shot){
  label(title.firstElementChild,shot.style.name)
  label(title.lastElementChild,shot.style.end)
  $('act').hidden=false
  label($('act'),(config.touch?'':pad.x!==undefined?'[RB]  ':'['+pretty(keyNames.act)+']  ')+'Pular cena')
  return
 }
 noticeTime-=dt;shieldTime-=dt;bannerTime-=dt
 label($('hpText'),'Vida  '+Math.ceil(p.hp)+' / '+g.hpmax)
 label($('manaText'),'Essência  '+Math.floor(p.mana))
 $('hud').classList.toggle('critical',p.hp<=g.hpmax*.25)
 $('life').style.transform='scaleX('+ratio(p.hp,g.hpmax)+')';$('energy').style.transform='scaleX('+ratio(p.mana,100)+')'
 $('pain').style.opacity=p.flash*2.67
 $('anger').style.transform='scaleX('+(p.rage?p.rage/g.arsenal.seconds:p.fury/100)+')'
 label($('furyState'),p.rage?'Fúria   '+Math.ceil(p.rage)+' s':p.fury>=100?'Fúria pronta':'')
 const rage=rageButton,ash=ashButton
 veilButton.hidden=!g.veil
 veilButton.classList.toggle('lit',g.slow>0)
 label($('veilState'),g.slow?'Véu  '+g.slow.toFixed(1)+' s':'')
 impacts.draw(view,dt)
 const next=lesson?.elements&&(g.result||!p.action?.charge&&!p.aftershock)?null:followUp(p)
 $('hud').classList.toggle('perfect',!!p.reflex&&!g.finale)
 const timing=$('timing')
 timing.hidden=!lesson?.reflex||g.tick>=g.hitAt
 if(!timing.hidden){
  mission.classList.toggle('cue',g.cue)
  timing.firstElementChild.style.transform='scaleX('+ratio(g.tick-g.hitAt+52,52)+')'
 }else mission.classList.remove('cue')
 const follow=$('follow'),hits=$('hitCount')
 follow.hidden=!next
 follow.classList.toggle('charged',!!p.action?.charge&&!!p.action.charged)
 follow.classList.toggle('fireCombo',p.aftershock?.power.move==='vortex')
 follow.classList.toggle('arcCombo',p.aftershock?.power.move==='pierce')
 if(next){
  const light=next.skill==='light'
  const hint=p.guard?'Solte a defesa':config.touch?(light?'Espada':'Martelo'):pad.x!==undefined?(light?'X':'Y'):pretty(keyNames[light?'light':'heavy'])
  label(follow.firstElementChild,next.skill==='both'?
   next.name+' · '+(p.guard?'Solte a defesa':config.touch?'Espada / Martelo':pad.x!==undefined?'X / Y':'J / K'):hint+' · '+next.name)
  follow.lastElementChild.style.transform='scaleX('+next.left+')'
 }
 skillButtons.light.classList.toggle('primed',next?.skill==='light'||next?.skill==='both')
 skillButtons.heavy.classList.toggle('primed',next?.skill==='heavy'||next?.skill==='both')
 hits.hidden=!(p.combo>0&&p.n>1)
 if(!hits.hidden){
  label(hits.firstElementChild,p.n+' golpes')
  hits.lastElementChild.style.transform='scaleX('+ratio(p.combo,2)+')'
 }
 label($('moveName'),!next&&g.moveUntil>g.time?g.moveName:'')
 rage.hidden=p.fury<100&&!p.rage;ash.hidden=!g.torch
 if(config.touch){
  for(const k of ['light','heavy','pull','guard'])skillButtons[k].hidden=!!g.heart&&!g.counter
  skillButtons.echo.hidden=!g.counter
  const pending=g.queue?.ttl>0&&g.queue.buffered?g.queue.type:null
  skillButtons.light.classList.toggle('queued',pending==='light')
  skillButtons.heavy.classList.toggle('queued',pending==='heavy')
  const status=skillStatus(g)
  for(const key in status){
   const button=skillButtons[key]
   label(button.lastElementChild,status[key])
   button.classList.toggle('waiting',!!status[key]&&key!=='echo'||key==='echo'&&e.cd>0&&!e.ghost)
   button.classList.toggle('cost',status[key]==='30'||status[key]==='35')
  }
 }
 label($('echoState'),!g.counter?'':e.rec?'Gravando  '+(2-e.age).toFixed(1)+' s':e.ghost?'Eco ativo  '+Math.ceil(5-e.play)+' s':e.frames?'Projetar  '+Math.ceil(e.ttl)+' s':e.cd>0?'Eco em '+Math.ceil(e.cd)+' s':'Eco disponível')
 $('banner').style.opacity=bannerTime>0?1:0;$('notice').hidden=noticeTime<=0||!!b?.special
 let [task,tip]=objective(g)
 if(!config.touch&&pad.x===undefined&&tip)tip=tip.replace(/\b([WASDJKQFTERCV])\b/g,(s,k)=>pretty(keyNames[defaults['Key'+k]]))
 label($('area'),lesson&&!lesson.duel?g.skill.name:g.bridge?'Ponte das raízes':portArea(g)||areas[g.stage]);label($('goal'),task)
 label($('guide'),lesson&&!lesson.duel||b?.special?'':tip)
 if(lesson)label($('lessonTip'),tip)
 $('bossInfo').hidden=!b;mission.hidden=!!b
 if(b){
  const status=bossStatus(g)
  label($('bossName'),status.name)
  label($('phase'),(g.drill?'Treino · ':'')+status.phase)
  label($('bossPct'),Math.ceil(status.hp*100)+'%')
  label($('warning'),status.text)
  if($('bossInfo').dataset.state!==status.state)$('bossInfo').dataset.state=status.state
  $('bossFill').style.transform='scaleX('+status.hp+')'
  windup.style.transform='scaleX('+status.progress+')'
 }else{
  label($('chapterNo'),lesson?(g.demo?'Demonstração':'Treino'):g.stress?'Treino':'Cap. '+chapterNumber(g.stage))
  const n=g.foes.length
  label($('foeCount'),lesson?'':n?n+(n===1?' inimigo':' inimigos'):'')
 }
 let recent=g.lastDrop&&g.time-g.lastDrop.at<2.4
 const hint=recent||next?'':objectHint(g,config.touch?'Espada':pad.x!==undefined?'X':pretty(keyNames.light),config.touch?'Martelo':pad.x!==undefined?'Y':pretty(keyNames.heavy))
 if(featTime>0)featTime-=dt
 const tracking=g.records===records&&!b?.special
 label($('featTip'),!tracking?'':featTime>0?featText:pinned?pinned.name+' · '+records.current(g,pinned)+' / '+pinned.target:'')
 label($('objectHint'),hint)
 $('drop').hidden=!recent
 if(recent&&$('drop').dataset.at!==g.lastDrop.at+'-'+g.arsenal.coins){
  $('drop').dataset.at=g.lastDrop.at+'-'+g.arsenal.coins;$('drop').innerHTML=icon('fragment')+(g.lastDrop.rare?'Raro · ':'')+'+'+g.lastDrop.total+' Ecos · '+g.arsenal.coins
 }
 if(lesson)mission.classList.toggle('mastered',!!g.result)
 const what=lesson&&!lesson.duel&&!lesson.finish?(g.demo?'Pular demonstração':lesson.elements&&g.result?(lesson.round?'Treinar raio':'Treinar fogo'):'Repetir treino'):g.interact
 $('act').hidden=!what
 label($('act'),(config.touch?'':pad.x!==undefined?'[RB]  ':'[E]  ')+what)
 const target=what?.startsWith('Finalizar')?g.finisher:null
 floaters.forEach((node,i)=>{
 let f=g.foes[i];node.hidden=!f;if(!f)return
 const height=f.kind===5?(f.prime?4.8:3.7):f.kind===4?2:f.kind===2?2.09:f.kind===3?3.49:f.kind===6?2.5:f.kind?2.9:2.5
 let pos=view.screen(f,height+(f.y||0));node.hidden=!pos.visible||pos.y<14
 const left=attackClock(f),danger=left!==null
 if(danger){
  node.children[2].style.transform='scaleX('+left+')'
  node.classList.toggle('imminent',left<=.25)
 }
 node.classList.toggle('elite',!!f.elite)
 node.classList.toggle('danger',danger&&target!==f)
 node.classList.toggle('readyFinish',target===f)
 const effect=danger||target===f?'':affinityLabel(f,p.action)
 const tone=effect?(effect.startsWith('Resiste')?'resist':effect.includes('fogo')||effect==='Em chamas'?'flame':'shock'):''
 if(node.dataset.effect!==tone)node.dataset.effect=tone
 const timer=node.children[1]
 timer.hidden=!f.status
 if(f.status){
  timer.style.transform='scaleX('+ratio(f.status.left,f.status.duration)+')'
  timer.classList.toggle('flame',f.status.fire)
 }
 node.style.left=pos.x+'%';node.style.top=pos.y+'%';node.firstElementChild.style.width=f.hp/f.max*100+'%'
 label(node.lastElementChild,target===f?'Finalizar':effect?effect:danger&&f.specialMove?f.specialMove.warn:f.air?'No ar':danger&&lesson?.reflex?(g.cue?'Esquive!':'Prepare-se'):danger?['Defenda!','Esquive!','Salto!','Disparo!','Salto!','Esmagar!','Mergulho!','Lança!','Eclipse!'][f.kind]:f.evadeTime?'Recuo':f.elite?f.elite.name:lesson?'Alvo':f.hp<=f.max*.42?'Ferido':f.armor?'Placas '+f.armor:g.elapsed<4||f.kind>=7?['','Sentinela','Mastim de Sal','Cantor Vazio','Escaravelho','Carcereiro','Asa Fendida','Guarda Rubra','Tecelã do Eclipse'][f.kind]:'')
 })
}
let map=restore(get('keyboard',null)),binding=null
let keyNames=layout(map)
function keyboard(back,i=0,msg='Escolha uma ação e pressione a nova tecla. Teclas ocupadas serão trocadas.'){
 binding=null
 const rows=Object.entries(remappable).map(([id,name],n)=>[name+' · '+pretty(keyNames[id]),()=>{
  binding={id,n,back}
  $('keyPrompt').textContent=name+' · Pressione uma letra, número, espaço ou Shift esquerdo. Esc cancela.'
  $('keyPrompt').scrollIntoView({block:'nearest'})
 }])
 panel('OPÇÕES','Teclado','<p id="keyPrompt" aria-live="polite">'+msg+'</p>',[...rows,['Restaurar padrão',()=>saveKeys(restore(),back,0)],['Voltar',back]],back,'keyboard',i)
}
function saveKeys(next,back,i){
 map=next;keyNames=layout(map);updateHelp()
 keyboard(back,i,set('keyboard',keyNames)?'Teclas salvas.':'Alteração válida somente nesta sessão.')
 buttons[i]?.scrollIntoView({block:'nearest'})
}
function credits(back){
 panel('REVENNENT','Créditos','<p>Desenvolvimento · jogoiarexx-blip</p><p>Motor 3D · Three.js (MIT)</p><p>Tipografia · Cormorant Garamond e Jost (SIL Open Font License)</p><p>Áudio sintetizado em tempo real com Web Audio.</p>',[['Voltar',back]],back)
}
function trigger(k,v){
 if(!k)return
 if(v&&!held[k])pressed[k]=true
 held[k]=v
}
function clearInput(){held={};pressed={};touch.reset()}
function choice(key){
 if(key==='up'||key==='down'){select(active+(key==='up'?-1:1));buttons[active]?.scrollIntoView({block:'nearest'})}
 if(key==='select')buttons[active]?.click()
 if(key==='back'&&after&&mode==='overlay')after()
}
window.addEventListener('keydown',e=>{
 if(loading)return
 if(page==='keyboard'&&binding){
  e.preventDefault()
  if(e.repeat)return
  const {id,n,back}=binding
  if(e.code==='Escape')keyboard(back,n)
  else if(valid(e.code))saveKeys(bind(map,id,e.code),back,n)
  else $('keyPrompt').textContent='Tecla reservada ou indisponível. Tente outra ou pressione Esc.'
  return
 }
 if(mode==='game'){
 if(game.finale){
  if(map[e.code]==='act'||e.code==='Escape'){e.preventDefault();if(!e.repeat)pressed.act=true}
  return
 }
 if(map[e.code]||e.code==='Escape')e.preventDefault()
 if(e.repeat)return
 if(lesson&&['KeyH','KeyI'].includes(e.code))endPractice()
 else if(e.code==='KeyG'&&!game.stress&&!lesson&&!game.visit&&!game.done)showFeats(resume)
 else if(e.code==='KeyM'&&!game.stress&&!lesson&&!game.visit&&!game.done)openAtlas(resume)
 else if(e.code==='KeyH'&&!game.stress)inventory(resume,3)
 else if(e.code==='KeyI'&&!game.stress)inventory(resume)
 else if(e.code==='Escape'||e.code==='KeyP')pause()
 else trigger(map[e.code],true)
 }else if(['home','overlay'].includes(mode)&&!e.repeat){
 if(e.code==='Tab')return
 if(e.code==='KeyG'&&mode==='home'){showFeats(home);return}
 if(page==='feats'){
  if(e.code==='KeyG'){after();return}
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
   e.preventDefault()
   const tab=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')-1
   const count=buttons.filter(b=>b.dataset.tab!==undefined).length
   buttons[1+(tab+(e.code==='ArrowLeft'?count-1:1))%count].click()
   return
  }
 }
 if(e.code==='KeyM'&&mode==='home'){openAtlas(home);return}
 if(page==='atlas'){
  if(e.code==='KeyM'){after();return}
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
   e.preventDefault()
   const regions=buttons.filter(b=>b.dataset.region!==undefined)
   const chapter=regions.findIndex(b=>b.getAttribute('aria-pressed')==='true')
   regions[(chapter+(e.code==='ArrowLeft'?5:1))%6].click()
   return
  }
 }
 if((page==='arsenal'||page==='review')&&['KeyI','KeyH'].includes(e.code)){after();return}
 if(page==='arsenal'&&buttons[active]?.classList.contains('skillNode')&&['ArrowLeft','ArrowRight'].includes(e.code)){
  e.preventDefault()
  const step=e.code==='ArrowLeft'?-3:3
  const start=buttons.findIndex(b=>b.classList.contains('skillNode'))
  select(start+(active-start+step+9)%9)
  buttons[active].scrollIntoView({block:'nearest'})
  return
 }
 let k={ArrowDown:'down',KeyS:'down',ArrowUp:'up',KeyW:'up',Enter:'select',Space:'select',Escape:'back'}[e.code]
 if(k){e.preventDefault();choice(k)}
 }
})
window.addEventListener('keyup',e=>trigger(map[e.code],false))
window.addEventListener('contextmenu',e=>e.preventDefault())
$('world').onpointerdown=e=>{if(mode==='game'&&e.pointerType==='mouse')trigger(e.button===0?'light':'heavy',true)}
window.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')trigger(e.button===0?'light':'heavy',false)})
$('act').onclick=()=>{if(mode==='game')pressed.act=true}
const touch=touchControls($('move'),$('stick'),$('abilities').children,key=>{
 if(mode==='game')pressed[key]=true
})
function readPad(){
 let gp
 try{gp=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
 pad={}
 if(!gp){lastPad={};return}
 let a=gp.axes,buttons=gp.buttons,pressedAt=i=>buttons[i]?.pressed
 pad.x=Math.abs(a[0])>.2?a[0]:0;pad.s=Math.abs(a[1])>.2?-a[1]:0
 let names=['jump','dodge','light','heavy','guard','act','echo','pull','inventory','pause','','veil','up','down','ash','rage','left','right']
 names.forEach((n,i)=>{if(n)pad[n]=pressedAt(i)})
 if(mode==='game'){
 for(const n of names){
  if(!n||!pad[n]||lastPad[n])continue
  if(game?.finale){
   if(n==='act'||n==='pause')pressed.act=true
  }else if(n==='pause')pause()
  else if(n==='inventory'&&lesson)endPractice()
  else if(n==='inventory'&&!game.stress)inventory(resume)
  else pressed[n]=true
  if(mode!=='game')break
 }
 }else if(mode!=='ending'&&!loading){
 let action=pad.jump?'select':pad.dodge||pad.pause?'back':pad.up||pad.s>.6?'up':pad.down||pad.s<-.6?'down':null
 if(action&&action!==padSelect)choice(action)
 padSelect=action
 }
 lastPad=pad
}
// A simulação e o teclado continuam a 60 Hz quando o navegador atrasa o desenho.
function combatRate(){
 if(game.p.action?.finish)return config.reduced||game.boss?1:finishRate(game.p.action)
 return timeScale(game.p,config.slowDodge)
}
function simulate(t){
 let dt=Math.min(.12,Math.max(0,(t-clock)/1000));clock=t
 readPad()
 if(mode==='game'&&!loading){
 if(game.finale){
  if(advanceFinale(game,dt,pressed.act)){
   clearInput();hitPause=acc=0;view.defeats.reset()
   draw(0)
   if(game.drill)duelResult()
   else if(game.done==='won'){sound('won');finish()}
  }
  return
 }
 let heldTime=Math.min(hitPause,dt)
 hitPause-=heldTime
 acc+=dt-heldTime
 while(mode==='game'&&hitPause<=0){
 const stepTime=1/(60*combatRate())
 if(acc<stepTime)break
 // A confirmação do menu pode coincidir com o salto, mas nunca com os ataques.
 const press=t<ignoreUntil?{light:pressed.light,heavy:pressed.heavy}:pressed
 let input={x:touch.x+(pad.x||0)+Number(!!(held.right||pad.right))-Number(!!(held.left||pad.left)),s:touch.s+(pad.s||0)+Number(!!(held.up||pad.up))-Number(!!(held.down||pad.down)),guard:held.guard||touch.guard||pad.guard,heavy:held.heavy||touch.heavy||pad.heavy,press}
 if(lesson?.finish){
  if(input.press.act&&game.result&&!game.p.action){nextFinish();break}
 }else if(lesson?.elements&&!game.demo&&game.result&&input.press.act){changeElement();break}
 else if(lesson&&!lesson.duel&&(game.finished||input.press.act)){runPractice();break}
 game.step(1/60,input);pressed={};acc-=stepTime
 if(mode==='game'&&!lesson){
  const message=hintsByGame.get(game)?.step(game)
  if(message)notice(message)
 }
 if(game.finale){draw(0);break}
 if(game.drill&&game.done){duelResult();break}
 let p=game.p,step=Math.floor(p.step/Math.PI)
 if(step!==lastStep&&p.run&&p.y===0&&p.dodge===0)sound(!game.heart&&!game.fortress&&!game.garden&&width(p.s)<4?'plank':'step')
 lastStep=step
 }
 }
}
let renderedAt=0
function paint(now){
 // Durante a transição para a vitória, só a apresentação continua.
 if(mode==='ending'&&game?.done==='won'&&!loading){
  view.frame(game,Math.min(.14,(now-renderedAt)/1000))
  renderedAt=now
  return
 }
 const t=now
 if(mode==='game'&&!loading){
 if(!document.hidden&&renderedAt>0)timing.add(now-renderedAt)
 const dt=Math.min(.14,(now-renderedAt)/1000);renderedAt=now
 frames++
 if(t-measureSince>=1500){
  let fps=1000*frames/(t-measureSince)
  let soft=view.renderer.software
  const scale=config.adaptive?resolution.sample(view.auto,fps,soft,view.renderer.slow,config.cap30):1
  if(scale!==view.auto){view.auto=scale;view.resize()}
  if(config.fps){
   const canvas=view.renderer.domElement
   $('meter').textContent=Math.round(fps)+' FPS · '+(soft?'Compatível':'WebGL 2')+' · '+canvas.width+'×'+canvas.height
  }
  measureSince=t;frames=0
 }
 const motionDt=dt*combatRate()
 view.frame(game,motionDt);draw(motionDt)
 music(game.foes.length||game.boss,true)
 }
}
function frame(){
 const now=performance.now()
 simulate(now)
 if(page==='arsenal'&&mode==='overlay'&&now-portraitAt>(config.reduced?500:42)){
  view.portrait(preview||arsenal,now,portraitYaw,game.hammer);portraitAt=now
 }
 if((!view?.renderer.software||now-renderedAt>12)&&pacer.ready(now,config.cap30&&mode==='game'))paint(now)
 requestAnimationFrame(frame)
}
window.addEventListener('blur',()=>{clearInput();if(mode==='game')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){flushRecords();volume(false);if(mode==='game')pause()}else volume(config.audio)})
window.addEventListener('resize',()=>{touch.reset();view?.resize()})
document.addEventListener('fullscreenchange',tools)
window.addEventListener('pointerdown',begin,{once:true})
// Durante pausas da aba, nenhum tempo do jogo transcorre.
setInterval(()=>{
 if(mode!=='game'||loading||document.hidden)return
 const now=performance.now()
 if(now-clock>16)simulate(now)
 // No Canvas 2D, mantém o quadro atual disponível quando o navegador espaça o desenho.
 if(view.renderer.software&&now-renderedAt>=40)paint(now)
},1000/60)
home();requestAnimationFrame(frame)

let portraitAt=0,portraitYaw=0,preview=null
const numerals=['','I','II','III','IV']
function inventory(back,tab=0,sel=0,msg='',ownedOnly=false,trial=''){
 if(!game||game.stress||loading)return
 const a=arsenal,app=$('app'),pane=$('pane'),prev=page==='arsenal'?pane.querySelector('.armBody')?.scrollTop||0:0
 if(page!=='arsenal'&&page!=='review'||preview&&!trial)portraitYaw=0
 preview=trial?fitting(a,trial):null
 if(trial)portraitYaw=trial==='leaves'?Math.PI:0
 function close(){
  app.classList.remove('armory')
  view.frame(game,0);draw(0);back()
 }
 const actions=[]
 const button=(cls,html,fn,extra='')=>{
  let idx=actions.length
  actions.push(()=>fn(idx));return '<button class="'+cls+'" '+extra+'>'+html+'</button>'
 }
 const row=(ico,title,text,cost)=>'<i>'+icon(ico)+'</i><span><b>'+title+'</b><em>'+text+'</em></span><strong>'+cost+'</strong>'
 const exit=button('leave','‹ &nbsp; Voltar',close)
 const rotate=button('turn',icon('turn')+' Girar Iram',()=>{portraitYaw+=Math.PI*.5;portraitAt=0})
 const tabs=['Forja','Inventário','Exploração','Habilidades','Runas'].map((name,i)=>button('tab',name,index=>inventory(back,i,index),'aria-pressed="'+(i===tab)+'"')).join('')
 let list='',hint=''
 const icons={hammer:'heavy',elos:'sigil',rage:'rageRune',ash:'ashRune'}
 if(tab===0){
  hint='Escolha uma melhoria para comparar os atributos antes de gastar fragmentos.'
  function review(f,idx){
   const plan=upgradePreview(a,f.id),power=element(f.id,plan.level+1)
   const cancel=()=>{inventory(back,tab,idx);pane.querySelector('.armBody').scrollTop=prevScroll}
   const prevScroll=pane.querySelector('.armBody').scrollTop
   const confirm=()=>{
    if(page!=='review')return
    if(a[f.id]!==plan.level||!a.upgrade(f.id))return cancel()
    view.forgePulse(f.id,performance.now())
    sound('gold')
    inventory(back,tab,idx,f.name+' · Nível '+numerals[a[f.id]]+' alcançado.')
    pane.querySelector('.armBody').scrollTop=prevScroll
   }
   panel('FORJA  ·  '+numerals[plan.level]+' → '+numerals[plan.level+1],f.name,
    '<div class="compare">'+plan.rows.map(([label,from,to])=>'<div><span>'+label+'</span><span class="before">'+from+'</span><b>→ '+to+'</b></div>').join('')+
    '<div><span>Fragmentos</span><span class="before">'+a.coins+'</span><b>→ '+plan.balance+'</b></div></div>'+
    (power?'<p class="imbue"><b>'+power.name+'</b> · '+power.detail+'<br>Pesado por 1,1 s · +5% a +25% conforme o alvo. Após acertar, toque de novo para o combo.</p>':''),
    [['Cancelar',cancel],['Forjar por '+plan.cost,confirm]],cancel,'review')
  }
  for(const f of forge){
   const lv=a[f.id],plan=upgradePreview(a,f.id)
   const lock=f.id==='ash'&&!game.torch&&!gardenSave?.torch&&!(gardenSave?.cp>8)?'Encontre a chama na Capela das Cinzas.':
    f.id==='hammer'&&!a.claims.has('limiar')&&!game.hammer?'Encontre o martelo nas Forjas do Abismo.':''
   const ready=!lock&&plan&&plan.balance>=0
   const name=f.name+' <small class="rank">'+numerals[lv]+' / '+numerals[f.cost.length+1]+'</small>'
   const cost=lock?'Fechado':plan?icon('fragment')+plan.cost:'Máximo'
   const power=element(f.id,lv)||element(f.id,lv+1)
   const detail=lock||f.tips[lv-1]+(power?'<br>'+(lv===1?'Libera '+power.name:power.name)+' · 1,1 s':'')+(plan?.balance<0?' · Faltam '+(-plan.balance):'')
   list+=button('gearRow '+(ready?'ready':''),row(icons[f.id],name,detail,cost),idx=>{
    if(ready)return review(f,idx)
    inventory(back,tab,idx,lock||(!plan&&power?power.name+' · '+power.detail+'. Segure o pesado por 1,1 s.':!plan?'Nível máximo alcançado.':'Faltam '+(-plan.balance)+' fragmentos.'))
   })
  }
 }else if(tab===4){
  hint='Sobrecarga · Duas runas e um combo em alvo eletrizado ou em chamas.'
  for(const r of runes){
   const weapon=r.weapon==='elos'?'Elos':'Martelo',state=runeState(a,r)
   const status={locked:weapon+' II',active:'Remover',owned:'Equipar',buy:icon('fragment')+r.cost,short:icon('fragment')+r.cost}
   const tier2=upgraded(a,r.id)
   const name=r.name+(tier2?' II':' I')+' <small class="rank">'+weapon+'</small>'
   list+=button('gearRow rune '+(state==='active'?'worn':state==='buy'?'ready':''),
    row(icons[r.weapon],name,tier2?improved[r.id]:r.detail,status[state]),idx=>{
     const scroll=pane.querySelector('.armBody').scrollTop
     const restore=text=>{
      inventory(back,tab,idx,text)
      pane.querySelector('.armBody').scrollTop=scroll
     }
     if(state==='locked')return restore('Evolua '+weapon+' até o nível II na Forja.')
     if(state==='short')return restore('Faltam '+(r.cost-a.coins)+' Ecos para liberar '+r.name+'.')
     const equip=()=>{
      if(!setRune(a,r.id,state==='buy'))return restore('Confira o saldo e a arma.')
      sound(state==='buy'?'gold':'select')
      restore(r.name+(state==='active'?' removida.':' equipada '+(r.weapon==='elos'?'nos Elos.':'no Martelo.')))
     }
     if(state!=='buy')return equip()
     const cancel=()=>restore('')
     panel('RUNAS · '+weapon,r.name,'<p>'+r.detail+'. A compra é permanente. Trocas são gratuitas.</p>'+
      '<div class="compare"><div><span>Saldo após a compra</span><b>'+(a.coins-r.cost)+' Ecos</b></div></div>',
      [['Cancelar',cancel],['Comprar e equipar por '+r.cost,equip]],cancel,'review')
    },'style="--rune:'+r.color+'" aria-pressed="'+(state==='active')+'"')
   if(state==='active'&&!tier2){
    list+=button('gearRow compact rune',row('forge','Evoluir '+r.name,improved[r.id],icon('fragment')+upgradeCost),idx=>{
     const scroll=pane.querySelector('.armBody').scrollTop
     const restore=(text,offset=0)=>{
      inventory(back,tab,idx-offset,text)
      pane.querySelector('.armBody').scrollTop=scroll
     }
     if(a.coins<upgradeCost)return restore('Faltam '+(upgradeCost-a.coins)+' Ecos para evoluir.')
     const cancel=()=>restore('')
     panel('RUNAS · '+weapon,r.name+' II','<p>'+r.detail+' → '+improved[r.id]+'. A evolução é permanente.</p>'+
      '<div class="compare"><div><span>Saldo após evoluir</span><b>'+(a.coins-upgradeCost)+' Ecos</b></div></div>',
      [['Cancelar',cancel],['Evoluir por '+upgradeCost,()=>{
       if(!evolve(a,r.id))return cancel()
       sound('gold')
       restore(r.name+' evoluiu para o nível II.',1)
      }]],cancel,'review')
    },'style="--rune:'+r.color+'"')
   }
  }
 }else if(tab===3){
  hint='Escolha uma habilidade para ver o efeito e o custo. Aprenda de cima para baixo.'
  function reviewSkill(id,index){
   const {path,skill,state,reason}=skillPlan(a,id,game)
   const scroll=pane.querySelector('.armBody').scrollTop
   const restore=msg=>{
    inventory(back,3,index,msg)
    pane.querySelector('.armBody').scrollTop=scroll
   }
   const cancel=()=>restore('')
   const actions=[[state==='ready'?'Cancelar':'Voltar',cancel],['Treinar sem gastar Ecos',()=>practice(id,cancel)]]
   if(state==='ready')actions.push(['Aprender por '+skill.cost,()=>{
    if(page!=='review'||!a.learn(id,game))return
    if(a===arsenal)records.refresh()
    sound('gold')
    restore(skill.name+' aprendida. Saldo de '+a.coins+' fragmentos.')
   }])
   const cost=state==='owned'?'Aprendida':icon('fragment')+skill.cost
   const balance=state==='ready'?a.coins+' → '+(a.coins-skill.cost):a.coins
   panel('HABILIDADES  ·  '+path.name.toUpperCase(),skill.name,
    '<div class="compare skillReview"><p>'+skill.detail+'</p><div><span>Custo</span><b>'+cost+'</b></div>'+
    '<div><span>Saldo de fragmentos</span><b>'+balance+'</b></div></div>'+
    (reason?'<p>'+reason+'</p>':''),actions,cancel,'review')
  }
  list='<div class="skillTree">'
  for(const path of paths){
   const learned=path.steps.filter(s=>a.skills.has(s.id)).length
   list+='<section class="skillPath"><h3>'+path.name+' <small>'+learned+'/'+path.steps.length+'</small></h3>'
   for(const skill of path.steps){
    const {state,reason}=skillPlan(a,skill.id,game)
    const missing=skill.cost-a.coins
    const prior=path.steps[path.steps.indexOf(skill)-1]
    const need=prior&&!a.skills.has(prior.id)?'Exige '+prior.name:path.id==='hammer'?'Exige o Martelo':'Desperte o Eco'
    const status=state==='owned'?'✓ Aprendida':icon('fragment')+skill.cost
    const note=state==='short'?(missing===1?'Falta 1':'Faltam '+missing):state==='locked'?need:state==='ready'?'Disponível':''
    list+=button('skillNode '+state,'<i>'+icon(skill.icon)+'</i><b>'+skill.name+'</b><span>'+status+'</span>'+
     (note?'<small>'+note+'</small>':''),idx=>reviewSkill(skill.id,idx),
     'aria-label="'+skill.name+' · '+(state==='owned'?'Aprendida':skill.cost+' Ecos · '+(reason||note))+'"')
   }
   list+='</section>'
  }
  list+='</div>'
 }else if(tab===1){
  hint='Use o olho para experimentar. Selecione uma peça em uso para removê-la.'
  list+=button('filterGear','Obtidos · '+a.owned.size+' / '+Object.keys(gear).length+' <b>'+(ownedOnly?'Mostrar todos':'Só obtidos')+'</b>',idx=>inventory(back,tab,idx,'',!ownedOnly),'aria-pressed="'+ownedOnly+'"')
  for(let slot of ['armor','charm']){
   if(ownedOnly&&!Object.keys(gear).some(k=>gear[k].slot===slot&&a.owned.has(k))){
    list+='<div class="groupLabel">'+(slot==='armor'?'Nenhuma proteção obtida':'Nenhum amuleto obtido')+'</div>'
    continue
   }
   list+='<div class="groupLabel">'+(slot==='armor'?'Proteção':'Amuleto')+'</div>'
   for(let id in gear){
    let item=gear[id]
    if(item.slot!==slot)continue
    const has=a.owned.has(id),using=a[slot]===id
    if(ownedOnly&&!has)continue
    const effect=id==='prism'&&a.skills.has('resonance')?'Com Sintonia, o Eco repete 95% do dano.':item.effect
    const detail=has?effect+(!using&&a[slot]?' Substitui '+gear[a[slot]].name+'.':''):item.where
    const showing=trial===id
    list+='<div class="fittingRow'+(showing?' trying':'')+'">'
    list+=button('gearRow compact '+(using?'worn':''),row(slot==='armor'?'outfit':'fragment',item.name,detail,using?'Em uso':has?'Usar':'Buscar'),idx=>{
     if(!has){inventory(back,2,4,item.name+'  ·  '+item.where);return}
     a.wear(id);sound('open');inventory(back,tab,idx,item.name+(using?' saiu do conjunto.':' agora está em uso.'),ownedOnly)
    })
    const action=showing?'Encerrar prévia':'Experimentar '+item.name
    list+=button('tryOn',icon('eye'),idx=>{
     const text=showing?'':('Prévia · '+item.name+' • '+effect)
     inventory(back,1,idx,text,ownedOnly,showing?'':id)
    },'aria-label="'+action+'" title="'+action+'" aria-pressed="'+showing+'"')+'</div>'
   }
  }
 }else{
  hint='Use Visitar para voltar a um desvio sem perder seu progresso. Cada recompensa é única.'
  list+='<div class="groupLabel">Baús encontrados &nbsp; '+caches.filter(c=>a.owned.has(c.id)).length+' / 4</div>'
  for(let c of caches){
   let found=a.owned.has(c.id)
   const slot=c.stage>=6?gardenSave:save
   const canVisit=!journey&&!found&&slot?.cp>c.stage
   if(canVisit)list+=button('gearRow compact ready',row('chest',c.name,c.hint,'Visitar'),()=>visit(c,back))
   else list+='<div class="gearRow compact '+(found?'worn':'')+'">'+row('chest',c.name,found?gear[c.id].name:c.hint,found?'Aberto':icon('fragment')+c.reward)+'</div>'
  }
  list+='<div class="groupLabel">Memórias do Arquivo</div>'
  for(const c of archives){
   const found=a.claims.has(c.id)
   if(!journey&&!found&&archiveSave?.cp>c.stage)list+=button('gearRow compact ready',row('eye',c.name,c.hint,'Visitar'),()=>visit(c,back))
   else list+='<div class="gearRow compact">'+row('eye',c.name,c.hint,found?'Obtida':'—')+'</div>'
  }
  list+='<div class="groupLabel">Troféus de combate</div>'
  for(let [k,v] of [['scales','Derrote a Sentinela no Mercado dos Afogados.'],['ember','Derrote o Cantor no Jardim dos Mastins.']])
   list+='<div class="gearRow compact">'+row('blade',gear[k].name,v,a.owned.has(k)?'Obtido':'—')+'</div>'
 }
 const stats=tab===3?'<div class="armStats"><span>'+icon('sigil')+a.skills.size+' / 9 aprendidas</span><span>'+icon('fragment')+'Saldo compartilhado com a Forja</span></div>':'<div class="armStats"><span>'+icon('blade')+'Elos '+Math.round(a.damage*100)+'%</span><span>'+icon('hook')+a.chain+' golpes</span><span>'+icon('rageRune')+a.seconds+' s de Fúria</span></div>'
 const title='<div class="armTitle"><div><small>ECOS DO ABISMO &nbsp; · &nbsp; V0.9.39</small><h2>'+(tab===3?'Habilidades':'Arsenal')+'</h2></div><div class="wallet">'+icon('fragment')+'<div>'+a.coins+'<em>Fragmentos de Eco</em></div></div></div>'
 const body='<div class="portraitControls">'+exit+rotate+'</div><div class="armSheet">'+title+stats+'<div class="armTabs">'+tabs+'</div><div class="armBody">'+list+'</div><div role="status" class="armHint '+(msg?'response':'')+'">'+(arsenalFailed?'O navegador bloqueou a gravação. Progresso apenas nesta sessão.':msg||hint)+'</div></div>'
 app.classList.add('armory')
 panel('','','',[],close,'arsenal')
 pane.innerHTML=body
 let all=[...pane.querySelectorAll('button')]
 all.forEach((b,i)=>b.onclick=()=>{begin();sound('select');actions[i]()})
 menu(pane,[],sel||tab+2,all)
 if(sel>=7)pane.querySelector('.armBody').scrollTop=prev
 portraitAt=0;view.portrait(preview||a,performance.now(),portraitYaw,game.hammer)
}
