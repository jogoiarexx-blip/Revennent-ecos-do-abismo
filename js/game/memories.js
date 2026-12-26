// As chaves dos destroços são estáveis desde a introdução dos objetos quebráveis.
const notes=[
 ['cais','A barca de Nara','Nara pintou um olho na proa. Disse que, se a neblina nos cegasse, a barca ainda saberia voltar.'],
 ['praca-oeste','A feira','Antes dos sinos, o vendedor de figos cantava os preços. Hoje me lembro da melodia, mas esqueci o rosto dele.'],
 ['sal-leste','Sal azul','O sal guardou duas pegadas iguais. Dei um passo e ouvi o outro par de botas um instante depois.'],
 ['mercado-leste','A roda','Trabalhávamos aos pares. Depois que meu irmão sumiu, sua sombra ainda segurou a trava por alguns segundos.'],
 ['farol-oeste','Noite sem lua','No alto do farol, Nara apagou a chama por três batidas. Era o nosso sinal de perigo.'],
 ['lapides','Pedra lisa','Trouxe flores para a minha mãe. Alguém raspou o nome da lápide. Reconheci o lugar pela raiz torta.'],
 ['capela','Brasas','Um jardineiro escondia nomes em carvão. Para lê-los bastava aproximar as mãos do fogo.'],
 ['anel','A muda','Nara guardou sementes na bainha da túnica. Queria que o jardim sobrevivesse longe das raízes da Mãe.'],
 ['doca','A remessa','Os caixotes chegaram sem minério. Dentro, ouvi crianças recitando a mesma lista de ruas.'],
 ['prisao','O molde','O Primaz me pediu um molde do rosto do Ferreiro. Quando terminei, não havia mais rosto para comparar.'],
 ['vapor','A carta molhada','O vapor apagou quase tudo. Restou uma linha na letra de Nara. “Procure o lugar onde guardam os nomes.”'],
 ['vestibulo','Prateleira vazia','Sira deixou um espaço entre os livros. Ali cabia a história inteira do Porto, se alguém a trouxesse de volta.'],
 ['espelhos','A outra margem','Vi Nara atrás do vidro. Ela contava nos dedos o intervalo entre duas ondas e me pedia para correr.'],
 ['prisma','Luz desviada','Girei o prisma e uma rua apareceu no ar. Na janela do andar de cima, meu pai remendava uma rede.'],
 ['patio','A guarda','A cada turno jurávamos esquecer um rosto. Um soldado gravou o de sua filha no lado de dentro do escudo.'],
 ['juramento','A rasura de Veyr','Sob a assinatura do Arconte havia um juramento mais antigo. A primeira palavra ainda se lia. “Proteger.”'],
 ['galeria','O coro','Separei uma voz das outras. Era a minha, no dia em que prometi a Nara que nunca a deixaria sozinha.'],
 ['santuario','Uma voz por vez','Nara deixou duas marcas no banco da barca. Uma para quem rema. Outra para quem escuta.']
]
export const memories=new Map(notes.map(([key,title,story])=>['ruin-'+key,{title,story}]))
export const seals=new Set(['praca-leste','sal-oeste','mercado-oeste','farol-leste','nomes','cisterna','oficina','lentes','escada','selos','camara','ponte'].map(k=>'ruin-'+k))
export function collection(claims){
 let notes=0,vigor=0
 for(const key of claims){
  if(memories.has(key))notes++
  else if(seals.has(key))vigor++
 }
 return {notes,vigor}
}
