# Revennent • Ecos do Abismo

Jogo de ação 3D em Three.js. A versão 0.9.39 inclui o Porto de Namar, os Jardins Funerários, as Forjas do Abismo, o Arquivo Inferior, a Fortaleza do Abismo e o Coração do Abismo. Iram pode gravar dois segundos de movimento e um golpe para projetar um Eco, ativar mecanismos e atacar junto com ele.

[Leia o GDD completo, versão 1.2](docs/GDD-Ecos-do-Abismo.md). O documento descreve a campanha planejada. O protótipo condensa os seis capítulos em percursos curtos. Os tempos de campanha do GDD são metas de produção.

[Jogar no GitHub Pages](https://jogoiarexx-blip.github.io/Revennent-ecos-do-abismo/)

## 0.9.39 — As passagens de Namar

O capítulo I segue o percurso da seção 24.1 do GDD. Os quatro marcos são o cais de chegada, a passarela elevada, a casa de bombas e o santuário do farol. As ondas e os mecanismos também têm salvamentos intermediários. No menu, **Continuar no porto** indica o ponto de retorno.

1. Na praça inundada, enfrente os dois devotos. Apare o corte do sentinela e responda com um ataque leve, ou rompa a guarda com um pesado.
2. No depósito, puxe o contrapeso para elevar a passarela. Grave dois segundos sobre a placa turquesa e projete o Eco junto à grade. À direita, um golpe pesado na parede rachada abre o porão de sal. O selo concede 10 pontos de vida máxima.
3. No Mercado dos Afogados, evite os disparos do cantor. Feche a comporta oeste, grave na trava e projete o Eco junto à roda leste. Acione a manivela central para elevar a plataforma ou siga pela direita do mercado. No canal drenado, a caixa guarda a memória **A roda**. A escada leva à casa de bombas.
4. O trinco à esquerda da casa de bombas abre um atalho de ida e volta até a passarela. É possível voltar do santuário para buscar segredos antes de entrar no cais do Vigia.
5. No pátio, derrote o Carrasco e a segunda onda. Quando o golpe do Eco atingir o escudo de um sentinela em movimento, ataque pelo flanco. Escolha uma bênção no santuário antes da luta em duas fases contra o Vigia.

O selo do antigo píer e a memória da antiga caixa do mercado conservam as chaves originais. Quem já os coletou mantém os prêmios. O mapa continua usando os mesmos seis índices do Porto e as 40 áreas da campanha. As salas laterais, o elevador e a ponte usam a geometria e os materiais do cenário, sem downloads de novos recursos gráficos.

## 0.9.38 — Marés e lava

A espuma avança e recua no Porto e nos Jardins. Ondas cruzadas fragmentam os reflexos no WebGL detalhado. Nas Forjas, a lava circula entre placas escuras com fissuras luminosas. O modo Leve dispensa as ondulações e a granulação finas. O renderizador compatível reutiliza a tabela de ondas.

## 0.9.37 — Luz e vento nos seis capítulos

As lajes recebem gradientes de luz e sombra nas margens. A luz de contorno ganha força sob as copas. Rajadas percorrem a vegetação do Porto e dos Jardins. Pétalas, brasas e cinzas seguem trajetórias distintas, com bruma ao fundo na cor de cada capítulo.

## 0.9.36 — Guardas e finalizações

Insígnias nos peitorais, aletas nos elmos e novas guardas nas espadas. A recuperação parte da pose de contato e o recuo acompanha o peso e o lado do golpe. Corte duplo, Ruptura, Sentença do Limiar e Queda prismática têm quedas distintas, desativadas com movimento reduzido.

## 0.9.35 — Acabamento de Iram

As couraças recebem metal escovado, escamas e trama com três texturas WebGL de 32 × 32 geradas uma vez. Os Elos e o Limiar ganham reflexos mais concentrados. Iram tem olhos âmbar, nariz remodelado e mechas laterais. A capa acompanha os passos e o movimento reduzido desativa a ondulação livre do tecido.

## 0.9.34 — Movimento de Iram

Iram articula as botas ao correr, ajusta os braços na subida e na descida do salto e flexiona os joelhos ao pousar. As botas ganharam biqueiras e as caneleiras receberam detalhes em bronze. A flexão do pouso não atrasa o próximo comando.

As correntes se curvam na recuperação e ficam tensas no impacto. Os Elos voltam à posição de repouso ao fim do golpe. O Eco interpola as viradas pelo caminho mais curto entre as poses gravadas.

## 0.9.33 — Absorção de Ecos e trilhas de habilidades

Os fragmentos convergem para o peito de Iram. Recompensas raras ou de pelo menos 100 Ecos fazem uma espiral dourada em sentido inverso. O saldo é creditado imediatamente, mesmo com movimento reduzido. A luz de combate tem prioridade sobre a coleta.

Abra Habilidades com H ou pelo Arsenal. Cada trilha mostra o progresso e cada técnica ainda não aprendida mostra o custo e o requisito ou saldo que falta. Selecione a técnica para ver os detalhes e treinar gratuitamente. Na Forja, a evolução dos Elos e do Martelo realça a arma no retrato de Iram.

## 0.9.32 — Comandos e avisos de combate

Toque fora do disco na área de movimento para usar o analógico flutuante. Em arrastos longos, o centro acompanha o dedo. Um toque rápido no escudo vale por um passo da simulação, mesmo quando começa e termina entre quadros.

Nos últimos 320 ms de um ataque comum, o jogo aceita o próximo golpe. Uma marca no botão de toque confirma o comando. O último ataque escolhido substitui o anterior. Defender durante a recuperação ou esquivar cancela essa sequência.

A barra sobre a vida do inimigo diminui até o ataque. Nos saltos e mergulhos, ela acompanha o voo até o pouso. Para cantores, indica o lançamento do disparo.

## 0.9.31 — Táticas de combate

Antes de atacar, o grupo estima quando os disparos dos cantores vão alcançar a posição atual de Iram. Sair da trajetória libera a vez de outro atacante. Nos modos Guardião e Abismo, os perseguidores podem cortar caminho quando Iram corre de lado. Guardas encurralados tentam esquivar para a lateral se houver espaço.

Após a primeira sequência da segunda fase, o Vigia pode varrer o cais caso Iram fique perto após o Punho. A Mãe das Raízes e o Leviatã variam a resposta quando o alvo distante provocaria duas sequências iguais. A escolha ocorre antes do aviso e mantém o tempo de preparação do golpe escolhido.

## 0.9.30 — Ritmo das finalizações

A câmera desacelera o giro no contato e aproxima menos em telas verticais. O corte dos Elos cruza o alvo em duas passadas. Os Elos pesados giram junto ao chão e o Martelo produz duas ondas de tamanhos diferentes. A Queda prismática acompanha o alvo de cima para baixo.

O nível da arma altera o rastro e a luz do impacto respeita a runa equipada. Com movimento reduzido, os arcos ficam fixos e desaparecem sem giro ou recuo da câmera.

## 0.9.29 — Luz entre as ruínas

Nos seis capítulos, a luz se intensifica e a névoa se abre em trechos do caminho. Durante os confrontos com chefes, a névoa permanece mais fina para facilitar a leitura dos ataques.

No Porto, procure os pilares fraturados entre as luminárias. As ondas quebram em duas faixas de espuma no cais e nos Jardins. Na água, os reflexos acompanham a direção da luz de cada região. As Forjas conservam o fluxo de lava.

## 0.9.28 — Armaduras e reações de combate

Os inimigos agora reagem ao lado de onde veio o golpe. Os guardas ganharam novos detalhes nos elmos e escudos. Nas Forjas, cada placa que o Martelo arranca do Carcereiro solta estilhaços. O Martelo III pode romper duas placas no mesmo golpe.

A queda varia com o peso do golpe e o tipo de inimigo. Observe as asas da Asa Fendida, as máscaras da Mãe das Raízes e os painéis do Arconte. Com movimento reduzido, as peças ficam presas à pose e os estilhaços são desativados.

## 0.9.27 — Armas e movimentos de combate

Em **Arsenal → Runas**, equipe uma runa e gire Iram para observar a gravação do Martelo e os núcleos dos Elos. Tormenta usa violeta, Maré Alta usa verde-água, Carvão Vivo usa vermelho e Aurora usa dourado. O nível II intensifica o brilho. As cores acompanham os rastros e a luz da arma durante os golpes. A Coroa de Fogo leva a cor da runa do Martelo aos Elos.

Iram flexiona os joelhos para carregar o ataque e absorver o impacto. Os rastros dos Elos afinam na cauda e o rastro do Martelo acompanha a cabeça até o chão. Com movimento reduzido, as armas mantêm as cores sem a pulsação das runas nem os rastros.

## 0.9.26 — Sobrecarga e runas de nível II

Abra **Pausa → Treinar elementos** para praticar com armas e runas emprestadas. Segure o ataque pesado por 1,1 s, solte e toque no pesado outra vez após acertar. Se o segundo golpe atingir um inimigo eletrizado ou em chamas, a Sobrecarga causa 22 de dano em um raio de 3,2 m.

Na campanha, equipe uma runa em cada arma para combinar fogo e raio. As duas gratuitas já funcionam. Acertar uma carga de elemento oposto ao efeito ativo também dispara a explosão. Cada sequência permite uma única explosão. Chefes ficam imunes ao dano extra.

Em **Arsenal → Runas**, equipe a runa e selecione **Evoluir**. Cada melhoria custa 40 Ecos uma única vez. Os bônus de nível II substituem os anteriores.

| Runa | Bônus no nível II |
| --- | --- |
| Tormenta | +1 s de eletrificação |
| Maré Alta | +2 m por salto do raio |
| Carvão Vivo | +4 de dano por segundo de queimadura |
| Aurora | +1,6 m no raio da Brasa Sísmica |

## 0.9.25 — Runas das armas

Na campanha, abra **Pausa → Arsenal → Runas** ou pressione **I** e selecione **Runas**. Evolua a arma ao nível II na Forja para liberar o encaixe. Os Elos e o Martelo podem usar uma runa cada. Selecione a runa ativa para removê-la. Após a compra, você pode trocar de runa quantas vezes quiser sem gastar mais Ecos.

| Arma | Runa | Bônus | Custo |
| --- | --- | --- | ---: |
| Elos | Tormenta | +0,6 s de eletrificação | Grátis |
| Elos | Maré Alta | +1,2 m em cada salto do raio | 35 Ecos |
| Martelo | Carvão Vivo | +2 de dano por segundo de queimadura | Grátis |
| Martelo | Aurora | +1 m no raio da Brasa Sísmica | 35 Ecos |

Segure o ataque pesado por 1,1 s e solte. Use Maré Alta e Aurora contra grupos dispersos ou Tormenta e Carvão Vivo contra alvos vulneráveis. Se trocar durante a carga, vale a runa equipada no impacto. Chefes e alvos resistentes mantêm suas imunidades aos efeitos prolongados.

## 0.9.24 — Elites do Abismo

O losango dourado identifica as elites. Elas têm 25% mais vida e alternam o ataque especial com um golpe comum. A primeira vitória sobre cada uma concede um troféu e Ecos extras automaticamente. Em **Conquistas → Bestiário**, consulte a ficha do inimigo comum correspondente. O prêmio de 10 Ecos da ficha continua separado.

| Elite | Local | Como reagir | Troféu | Ecos extras |
| --- | --- | --- | --- | ---: |
| Carrasco do Farol | Santuário do farol | Apare o corte longo ou saia do arco. | Lâmina de âmbar | 25 |
| Voz do Luto | Jardim dos Mastins | Interrompa o canto ou desvie das três faixas. | Sino de jade | 30 |
| Sentinela de Vidro | Vestíbulo partido | Salte antes do impacto ou saia do círculo. | Escudo de cristal | 35 |

Os troféus são colecionáveis. Se já passou por esses trechos, reencontre as elites ao rejogar os capítulos.

## 0.9.23 — Bestiário

Abra **Conquistas → Bestiário** no menu principal ou na pausa. No teclado, pressione **G** durante a campanha e use a seta para a esquerda na aba Jornada. Selecione uma ficha selada para receber uma pista.

Ao derrotar um tipo de inimigo pela primeira vez, você libera a ficha com o número de abates, as afinidades elementais e uma dica de combate. Selecione **Resgatar** para receber 10 Ecos por ficha, até 90 no total. Os golpes do Eco e a queimadura também contam. Os treinos e as demonstrações ficam de fora.

O histórico anterior guarda apenas o total de abates. A contagem individual começa na v0.9.23 e mantém os totais e o arsenal já salvos.

## 0.9.22 — Fraquezas e resistências

Abra **Pausa → Treinar elementos** para comparar as duas armas contra a Sentinela. Na campanha, evolua a arma até o nível II na Forja. Segure o pesado por 1,1 s (**K**, **Y** no controle ou o martelo na tela) e observe o aviso sobre o alvo. Solte quando a carga estiver pronta. Com o Martelo equipado, dê dois ataques leves antes de segurar o pesado para usar o raio dos Elos.

| Elemento | Inimigos vulneráveis | Efeito |
| --- | --- | --- |
| Raio dos Elos | Sentinela, Escaravelho, Carcereiro e Guarda Rubra | Retarda o avanço e impede novos ataques e esquivas por 2,5 s |
| Fogo do Martelo | Mastim de Sal, Cantor Vazio, Asa Fendida e Tecelã do Eclipse | Causa 6 de dano por segundo durante 3 s |

Cada grupo resiste ao outro elemento. O bônus sobre a carga comum varia de 5% contra um alvo resistente a 25% contra um vulnerável. Alvos neutros recebem 15% de bônus e sofrem 2 s de eletrificação ou 4 de dano por segundo de queimadura. Os chefes conservam as regras de cada fase e ficam imunes aos efeitos prolongados.

Se um inimigo tentar sair do grupo durante a carga, solte o golpe antes que ele escape do alcance. A barra sob a vida indica o tempo restante do efeito. Os alertas de perigo e de finalização continuam com prioridade.

## 0.9.21 — Combos e finalizações

Em **Pausa → Treinar elementos**, experimente os Elos II e o Martelo II com armas emprestadas. Segure o pesado por 1,1 s, solte e acerte o alvo. Quando aparecer o nome do combo, toque no pesado outra vez. A janela dura 1,6 s a partir do primeiro impacto. O treino aceita teclado, controle e toque. Use a ação para trocar de arma após completar o combo.

Na campanha, abra **Conquistas → Combate** para acompanhar e resgatar os três novos desafios.

| Desafio | Objetivo | Ecos |
| --- | --- | ---: |
| Dois vereditos | Faça duas finalizações no mesmo trecho. | 25 |
| Fenda Azul | Acerte a estocada que sucede o raio dos Elos. | 35 |
| Coroa de Fogo | Acerte o giro que sucede a brasa do Martelo. | 40 |

As quatro finalizações têm enquadramentos próprios e uma breve desaceleração no impacto. Com o tremor da câmera desligado, a câmera e a velocidade permanecem normais. O treino e a demonstração preservam o saldo, as armas e as conquistas da campanha.

## 0.9.20 — Armas elementais

Abra a Forja com **I** e use fragmentos de Eco para evoluir as armas. A partir do nível II, segure o ataque pesado (**K**, **Y** no controle ou o botão do martelo no celular). Aos 0,7 s o ataque ganha 50% de dano. Aos 1,1 s aparece o aviso para soltar e o impacto ganha mais 15% sobre a carga comum.

- **Arco da Tempestade** — Os Elos conduzem um raio até 1, 2 ou 3 inimigos extras nos níveis II, III e IV. Cada salto alcança 4,5 m. Com o Martelo equipado, dê dois ataques leves e segure o pesado para eletrificar a Maré circular.
- **Brasa Sísmica** — O Martelo espalha fogo ao redor do alvo atingido. O alcance passa de 4,3 m no nível II para 5,2 m no III.

Armas já melhoradas recebem os poderes automaticamente. O Eco repete a carga comum. A opção de movimento reduzido mantém os avisos e dispensa as partículas elementais.

## 0.9.19 — Relatório de desempenho

O [laboratório](tests/desempenho.html) aceita os três perfis e oferece um relatório local ao terminar ou interromper a sessão. O jogo reinicia a medição ao trocar de perfil, limite ou resolução automática. A pausa mostra o intervalo de 33,3 ms quando o limite de 30 FPS está ativo.

## 0.9.18 — Gráficos médios e limite de quadros

Em Opções, alterne entre Detalhados, Médios e Leves. Médios preserva a geometria completa com sombras projetadas e até 921.600 pixels internos. Em uma tela 1920 × 1080 isso equivale a 1280 × 720 antes do ajuste automático. O limite opcional de 30 FPS atua no desenho da partida e preserva a simulação. A resolução automática reduz a escala após duas janelas abaixo de 27 FPS em WebGL com limite ativo. A validação em GTX 1050 continua pendente.

## 0.9.17 · A Guarda do Espelho

Na Fortaleza, o espelho desperta um cavaleiro e uma conjuradora. Interrompa o feitiço com o Elo e ataque a guarda com o martelo. No Coração, defenda o receptor e abra caminho pela galeria após desligar os condutos. Saves anteriores preservam as portas abertas.

O teste `node --test tests/campaign.test.mjs` começa com o arsenal vazio e simula a campanha até o epílogo. Verifica as 40 áreas, 18 arenas, seis recompensas de chefe e a leitura dos pontos de controle. O teste roda sem vídeo ou menus.

## 0.9.16 · Desvios da campanha

O mapa agora permite voltar também ao píer do Mercado, à cripta e ao pomar dos Jardins, à oficina e à galeria das Forjas e às duas lembranças do Coração. Aproxime-se na direção indicada e interaja. Na oficina, quebre o selo com o martelo. As duas lembranças do último capítulo liberam um trecho adicional ao rever o epílogo.

## 0.9.15 · Recuperar achados

Durante a campanha, abra Pausa → Mapa da jornada. Escolha um trecho já percorrido, use Visitar ao lado do objeto e quebre o vaso ou a caixa. Interaja para voltar ou use Voltar à jornada na pausa. Os inimigos e o ponto de controle originais permanecem suspensos durante a visita. A coleta é permanente.

## 0.9.14 · Memórias de Namar

Em Mapa da jornada → Memórias, leia as lembranças de cada capítulo. Quebre vasos e caixas para recuperar 18 fragmentos narrativos e 12 selos de vigor. A cada três selos, Iram ganha 10 de vida máxima, até 40 adicionais. O jogo reconhece os objetos já quebrados em saves anteriores. As memórias são independentes dos fragmentos usados como moeda.

## 0.9.13 · Pistas de Sira

Se ficar preso em um enigma por 90 segundos de jogo ativo, abra Pausa → Pista de Sira. Aos 180 segundos, a opção Mostrar solução revela os passos. Combates, desvios e menus suspendem a contagem. Avançar no enigma reinicia o relógio.

## 0.9.12 · Dificuldades e continuidade

Em Opções, alterne entre Guardião, Abismo e História fora de combate. Abismo aumenta o dano recebido em 30% e reduz a regeneração passiva de essência em 25%. História reduz o dano recebido em 35% e amplia o aparo de 170 para 250 ms. Depois de três derrotas no mesmo encontro, escolha Tentar com ajuda para reduzir o dano recebido em 30% naquela tentativa. Voltar ao menu principal zera a contagem.

A bênção e o selo do Porto acompanham a passagem entre capítulos. Uma nova entrada pelo menu herda os dados do capítulo anterior. Retomar usa o próprio ponto de controle.

## 0.9.11 · Porto de Namar

Na Praça inundada, enfrente dois devotos e depois o sentinela. O jogo salva a troca de onda. No Mercado, saia da linha do cantor ou defenda o disparo. A roda oeste tem uma alavanca vermelha para reiniciar a trava antes de liberar a roda leste. O selo e as recompensas permanecem.

## 0.9.10 · Medições no jogo

Em Pausa → Desempenho, escolha Zerar e jogar. Após cinco segundos de aquecimento, o jogo acumula os tempos de quadro até voltar ao menu principal. A pausa fica fora da medição. Compare o mesmo trajeto em cada perfil e registre a resolução e o hardware. O painel mostra a resolução do último quadro, que pode variar com o ajuste automático.

## 0.9.9 · Dueto

Aprenda Sintonia na trilha do Eco. Grave um golpe e ataque o mesmo alvo até 0,28 s antes ou depois da projeção. O segundo impacto recebe 35% de bônus e consome a combinação. O HUD mostra Dueto junto ao dano total desse golpe.

## 0.9.8 · Circuito dos seis

Pause a campanha e abra Treinar chefes → Circuito dos seis. Vença as seis fases finais sem morrer. Cada vitória recupera até 20 de vida. O relógio soma o tempo de simulação e o recorde é separado por dificuldade. A campanha fica suspensa.

## 0.9.7 · Acessibilidade

Em Opções → Configurar teclado, escolha uma ação e a nova tecla. Esc cancela. As setas e o Shift direito continuam disponíveis. Créditos em Opções e no fim da campanha.

## Estrutura

- `index.html` inicia o jogo na raiz do site.
- `js/` contém a interface e o áudio, `js/game/` reúne as regras e capítulos e `js/render/` monta as cenas 3D.
- `css/` contém os estilos. Imagens, texturas e fontes ficam em `assets/`.
- `vendor/three/` contém o Three.js local. As licenças ficam em `licenses/`.
- `tests/` reúne os testes, incluindo a verificação dos caminhos relativos do Pages.

## Conquistas e desafios

Abra **Conquistas** no menu inicial, na pausa ou nos resultados da campanha. No teclado, **G** abre ou fecha o painel e as setas laterais alternam entre Jornada, Combate e Estatísticas. No celular, toque no cartão da meta.

- **Acompanhar** fixa uma meta na tela. O painel exibe a melhor marca e o indicador durante a partida acompanha a tentativa atual.
- **Resgatar** adiciona o prêmio ao arsenal. As 15 conquistas rendem até 530 Ecos. O saldo e o registro do resgate são salvos juntos, uma vez por conquista.
- **Jornada** reconhece os objetos quebrados, baús, habilidades e chefes registrados no arsenal, inclusive de partidas anteriores.
- **Combate** registra combos, aparos, esquivas perfeitas, acertos do Eco, finalizações e abates em até 12 segundos. Os desafios por trecho recomeçam ao mudar de trecho ou reiniciar a tentativa.
- **Estatísticas** reúne os resultados de combate da campanha desde a versão 0.9.6. Treinos, demonstrações e visitas opcionais não geram pontos de combate.

Os dados ficam no navegador atual. A gravação das estatísticas agrupa os eventos de combate a cada 1,5 segundo e também ocorre ao pausar, consultar conquistas, ocultar ou sair da página. Os dados anteriores da campanha permanecem nos mesmos espaços de salvamento.

## Mapa da jornada na versão 0.9.5

Abra **Mapa da jornada** no menu inicial ou na pausa. No teclado, **M** abre e fecha o mapa durante a campanha. As setas laterais alternam capítulos. Selecione uma ilha e um trecho para ver o objetivo, as pistas e os achados que ainda faltam. A simulação fica pausada durante a consulta.

A rota liga seis capítulos e 40 trechos. A contagem inclui quatro baús, 11 relíquias e troféus e 30 objetos quebráveis. O mapa separa a exploração do avanço da história. Ele lê os dados do arsenal e os pontos de controle existentes. Selos e memórias que dependem da partida acompanham o salvamento daquele capítulo.

Durante a campanha, **Visitar** leva a baús e desvios do Arquivo ainda pendentes em trechos já ultrapassados. Selecione **Voltar à jornada** para retornar ao mapa e depois feche-o para continuar no mesmo ponto. A consulta pelo menu inicial não inicia uma visita.

O mapa usa os ícones do jogo e uma ilustração vetorial construída ao abrir a tela. Não usa novas texturas nem atualizações por quadro.

## Objetos quebráveis na versão 0.9.4

Procure o losango dourado nos vasos e nas caixas. O primeiro vaso fica à esquerda no cais. Use **J** para partir um vaso. As caixas cedem com dois golpes leves ou um pesado (**K**). O Eco projetado também pode completar a quebra. No controle, use **X** ou **Y**. No celular, use os botões de ataque.

Os seis capítulos têm 30 objetos que rendem até 270 Ecos. Vasos comuns valem 5 e caixas comuns valem 8. Cada capítulo esconde um objeto raro de 18 Ecos. A pausa mostra a contagem do capítulo. Cada recompensa é salva no arsenal no impacto e só pode ser recebida uma vez por progresso.

Os objetos usam três modelos compartilhados e até duas malhas visíveis. Madeira e cerâmica reutilizam o lote de partículas do combate. A quebra gera até dez estilhaços, cinco no modo Leve ou compatível e nenhum com redução de movimento.

## Cenários na versão 0.9.3

O vento movimenta a vegetação das margens do Porto e dos Jardins. A espuma acompanha o contorno dos cais e das passarelas dos baús. As lanternas do Porto refletem na água. Nos seis capítulos, a iluminação varia ao longo do caminho, com luz filtrada nos Jardins e reflexos quentes nas Forjas.

Em **Opções → Gráficos → Leves**, a vegetação próxima é atualizada até 15 vezes por segundo. O lote de pétalas e brasas diminui de 42 para 14 elementos e cai para 4 durante os avisos de ataques de chefes. A simulação do combate continua a 60 passos por segundo. Com o tremor da câmera desligado, a vegetação fica parada, o lote é ocultado e a maré desacelera.

## Esquiva perfeita na versão 0.9.2

Entre em **Pausa → Treinar reflexos**. Observe a demonstração e esquive quando a barra chegar à faixa dourada. O treino avisa se você saiu cedo, se demorou ou se deixou passar o contra-ataque. Uma nova tentativa começa sozinha após um erro. Use **E** para pular a demonstração ou repetir. A campanha e os Ecos ficam preservados.

| Ação | Teclado | Controle | Toque |
| --- | --- | --- | --- |
| Esquivar pouco antes do impacto | Shift | B | Duas setas |
| Presa da maré, golpe direto com os Elos | J | X | Espada |
| Redemoinho, ataque em volta de Iram | K | Y | Martelo |

Inicie a esquiva cerca de 0,03 a 0,2 segundo antes de receber o golpe inimigo. A barra turquesa indica a oportunidade de usar um dos golpes, inclusive durante o rolamento. Os golpes têm alcance limitado. Em **Opções**, você pode desligar **Câmera lenta na esquiva** sem perder os contra-ataques.

## Equipamento e combate na versão 0.9.1

Abra **Arsenal → Inventário** e selecione o **olho** ao lado de uma proteção ou de um amuleto para ver a peça em Iram. A prévia funciona inclusive com recompensas que você ainda não encontrou. Use **Girar Iram** para conferir as costas e os ombros. O olho encerra a prévia. **Buscar** mostra onde encontrar a peça e **Usar** equipa um item obtido.

- A Couraça da Vigília tem ombreiras de bronze, a Malha de sal tem aletas e escamas, e o Manto de Nara acompanha a corrida e a esquiva. O Eco compartilha as malhas do herói.
- Iram transfere o peso entre as pernas ao atacar. A mão livre protege o tronco nos golpes simples. Guardiões e sentinelas agora avançam o ombro ao golpear.
- Uma única luz acompanha o Elo ativo e a cabeça do Martelo. Desligar **Tremor da câmera** mantém a luz estável. Os gráficos leves reduzem os detalhes das três proteções durante a partida.

## Chefes na versão 0.9.0

Em **Pausa → Treinar chefes**, escolha um dos seis adversários para jogar a última fase da luta. O treino usa uma cópia do arsenal. Vitória e derrota permitem repetir, avançar ao próximo chefe ou voltar à seleção. A campanha mantém a vida, a posição e os Ecos.

Nas mudanças de fase, observe a barra abaixo da vida do chefe. O ataque atinge os círculos marcados quando a barra se esgota. Saia das marcas, esquive ou salte no momento do impacto. Mesmo em círculos sobrepostos, o ataque só acerta uma vez.

| Chefe | Ataque | Como escapar |
| --- | --- | --- |
| Vigia das Marés | Ressaca | Saia de lado. |
| Mãe das Raízes | Espinhos | Avance ou recue. |
| Ferreiro sem Rosto | Fundição | Saia de perto das três bigornas. |
| Leviatã de Vidro | Refração | Cruze a diagonal marcada. |
| Arconte Veyr | Veredito | Recue para fora do alcance de Veyr. |
| Voz do Coração | Sístole | Afaste-se do núcleo e da sua posição inicial. |

A cena de vitória permite pular com **E**, **Esc**, **RB** ou o botão **Pular cena**. Desligue **Tremor da câmera** nas opções para uma cena mais curta, sem o movimento de aproximação. Os objetivos após cada luta permanecem os mesmos.

## Combos aéreos na versão 0.8.9

Entre em **Pausa → Treinar combos aéreos** para assistir à demonstração e praticar sem gastar Ecos ou alterar a campanha. Use **E** para pular a demonstração ou repetir.

- Segure **K** por 0,7 s e solte quando a barra ficar dourada. O golpe carregado dos Elos ou do Martelo ganha 50% de dano direto. A carga é liberada automaticamente após 1,4 s.
- Para lançar um inimigo comum, use o golpe carregado ou **J → K** (Ascensão). O alvo precisa sobreviver ao impacto. Chefes, Carcereiros, Asas Fendidas e alvos com armadura resistem ao lançamento.
- Com o alvo no ar, pressione **J** para subir e cortar. Use **J** mais uma vez se quiser prolongar o combo e finalize com **K** (Queda da maré).
- **J → J → K** continua ativando a Maré circular. No controle, use **X** para o ataque leve e **Y** para o pesado. Na tela de toque, use os botões de ataque leve e pesado.

## Finalizações e armas na versão 0.8.8

Na campanha, aproxime-se de um inimigo comum com até 42% de vida. O losango dourado indica qual alvo está ao alcance. Pressione **E**, **RB** no controle ou toque em **Finalizar**. A arma e o tipo de inimigo determinam o golpe. A Queda prismática é exclusiva dos inimigos voadores do Arquivo.

Em **Pausa → Treinar finalizações**, use a ação para executar o golpe, depois use-a outra vez para passar ao próximo alvo. A sequência inclui Corte duplo com Elos II, Ruptura com Elos IV e Sentença do Limiar com Martelo III. **H** ou a couraça leva de volta à pausa. O treino não altera a campanha.

Os Elos passam do turquesa ao azul, violeta e dourado. O Martelo ganha tons de brasa no segundo nível e dourado no terceiro. O Eco conserva a cor espectral. A câmera acompanha a direção da finalização. Desligue **Tremor da câmera** para remover a aproximação, a pausa de impacto e o deslocamento da queda.

## Treino de habilidades na versão 0.8.7

Durante a partida, abra **Habilidades** com **H** ou pelo menu de pausa. Escolha uma técnica e selecione **Treinar sem gastar Ecos**. As nove técnicas podem ser testadas, inclusive as bloqueadas. O treino usa uma cópia do equipamento, com a trilha escolhida até a técnica em teste. Para o Martelo e o Eco, o treino empresta o recurso necessário.

1. Observe a demonstração curta ou pule com **E**, **RB** no controle ou o botão da tela.
2. Repita a sequência indicada no alto da tela. O painel mostra o resultado do golpe. Use o mesmo botão para reiniciar ou abra **Pausa → Ver demonstração**.
3. Pressione **H**, use **Exibir** no controle ou toque na couraça para voltar à árvore. Feche o arsenal para continuar a campanha.

O treino usa o cenário do Mercado afogado e os mesmos efeitos da partida. Os alvos recuperam a vida após cada golpe e não concedem recompensas. Treinar não grava nada na campanha. Para aprender a habilidade em definitivo, cumpra os requisitos e confirme a compra na árvore.

## Habilidades e coleta de Ecos na versão 0.8.6

Pressione **H** durante a partida ou abra **Pausa → Habilidades**. No celular, também é possível tocar na couraça e escolher **Habilidades**. Escolha uma técnica para consultar o efeito, o custo e o saldo restante antes de confirmar. As trilhas são independentes e cada uma avança de cima para baixo.

| Trilha | Primeira técnica | Segunda técnica | Terceira técnica |
| --- | --- | --- | --- |
| Elos | Corte celeste · 20 | Ressaca · 70 | Revide · 120 |
| Martelo | Brasa viva · 60 | Sentença · 100 | Abalo · 140 |
| Eco | Sintonia · 40 | Retorno · 80 | Vínculo vital · 120 |

Os custos são em Fragmentos de Eco, a mesma moeda da Forja. O martelo e a projeção precisam estar disponíveis para as respectivas trilhas. Cada compra vale para todos os capítulos do mesmo navegador. O treino não altera o arsenal.

Ao receber uma recompensa inédita, fragmentos dourados e turquesa voam até Iram. O crédito ocorre antes da animação. Os fragmentos reutilizam o lote de 120 partículas, com quatro pares de luz e rastro no modo Leve ou compatível. Desligar o tremor da câmera substitui o voo por faíscas curtas.

## Personagens e luz na versão 0.8.6

- O casaco de Iram ganhou uma rosa dos ventos de latão com pedra turquesa e bordados nas faixas. O escudo das sentinelas recebeu um relevo central.
- Os rastros dos Elos e do Martelo do Limiar perdem brilho até a ponta. A mesma luz acompanha os ataques e ilumina as peças próximas ao impacto. Desligar o tremor da câmera também reduz as variações dessa luz.
- Em **Opções → Gráficos → Leves**, Iram, o Eco e os guardas do Porto usam versões simplificadas das peças arredondadas. Os modelos compartilham as malhas e o Arsenal conserva o retrato detalhado. As sombras de Iram e dos guardas seguem a direção do sol também sem mapa de sombras.
- Na comparação com a v0.8.5, o modo Leve passou de 722.776 para 649.560 triângulos nas 24 amostras da campanha e de 211.892 para 186.446 nas quatro amostras do treino. Medição com o renderizador compatível em 320 × 180, nas posições inicial e a 4, 9 e 16 unidades adiante, com redesenho completo após dois quadros. O teste em `tests/visual.test.mjs` compara os modos na mesma cena para controlar a variação da decoração. A contagem mede a carga geométrica. A taxa de quadros depende do aparelho.

## Combate e controles na versão 0.8.5

- Duas espadadas leves abrem a janela da Maré circular. Use o golpe pesado antes que a linha turquesa termine. Após um aparo perfeito, solte a defesa e use o ataque leve para a Resposta do Eco. O botão correspondente acende na tela de toque.
- A linha dourada mostra o tempo restante da sequência de acertos. Os números indicam a vida retirada, com arredondamento. Impactos fortes aparecem em dourado, e os do Eco, em turquesa. Para ocultar os números e o aviso de aparo, desative **Opções → Indicadores de impacto**.
- Em **Opções → Lado dos ataques**, escolha **Esquerdo** para usar o analógico com a mão direita. Dentro do disco, toque na direção desejada. Fora dele, na região de movimento, toque e arraste a partir da nova posição. Ao soltar, o disco volta ao lugar.
- Os contatos são independentes. É possível andar, manter a defesa e saltar ao mesmo tempo. A pausa e a mudança de tamanho da tela liberam os comandos de toque.
- As preferências ficam salvas no navegador. A atualização mantém os pontos de controle e as regras de combate.

## Táticas de combate na versão 0.8.4

- Em Guardião, um guarda comum ou um integrante da Guarda Rubra pode recuar ao perceber um golpe pesado. Apenas um reage por golpe. Ele precisa de espaço livre e continua vulnerável durante a esquiva. Em História, os guardas não esquivam.
- Inimigos procuram espaço para contornar aliados e os combatentes à distância recuam quando Iram se aproxima. O cálculo do intervalo entre avisos considera a duração restante do Véu. Os avisos de salto e mergulho continuam visíveis até a aterrissagem.
- Nos Jardins, a Mãe espera os mastins pousarem antes do próximo ataque. O chamado sinaliza só os locais de invocação. O Vigia, a Mãe e o Leviatã ajustam as marcas nas bordas das arenas.
- Em Guardião, o Ferreiro troca o vapor quando Iram está fora das faixas, Veyr pode encurtar a distância com a investida e a Voz usa a mão contra alvos distantes. O painel conta as marteladas, os pulsos do sopro e os golpes do Juramento.
- Os valores de dano, vida, recompensas e o formato dos salvamentos foram mantidos.

## Cenários e iluminação na versão 0.8.3

- O Porto e os Jardins ganharam plantas nas margens, ruínas costeiras e trepadeiras. As Forjas têm grelhas e chaminés iluminadas. O Arquivo ganhou cristais nas arcadas, a Fortaleza recebeu ciprestes e janelas, e o Coração ganhou adornos suspensos.
- A luz refletida nas lajes é calculada uma vez na montagem do cenário. A densidade da névoa varia entre os capítulos e diminui nos confrontos com chefes. Desligar o tremor da câmera também desativa a paralaxe lateral do panorama.
- As praças do Porto são agrupadas por trecho. O piso compartilha duas geometrias e os desenhos circulares usam anéis planos. A vegetação integra as malhas existentes.
- No modo compatível, o total de triângulos enviados para desenho caiu 20,7% em 24 amostras. O teste em `tests/visual.test.mjs` usa resolução de 320 × 180, quatro posições por capítulo (entrada e deslocamentos de 4, 9 e 16 unidades) e redesenho completo após dois quadros de preparação. O resultado mede a carga de geometria. A taxa de quadros depende também da resolução e do dispositivo.

## Inimigos e chefes na versão 0.8.2

- Os nove tipos de inimigo ganharam detalhes de armadura, máscara ou silhueta e novas poses de preparação e impacto. Nas Forjas, a mão acompanha o cabo do martelo.
- Ao zerar a vida, o inimigo deixa de participar do combate. A cena reaproveita a última pose para mostrar a queda, com até quatro animações simultâneas. A opção de movimento reduzido evita os giros das quedas.
- O Leviatã afunda em segmentos. As máscaras da Voz se soltam e o núcleo continua disponível para romper o vínculo. O Porto e a Fortaleza mostram a queda do chefe durante a transição de vitória.
- Os tempos de dano, recompensas e pontos de controle permanecem iguais.

## Personagens e combate na versão 0.8.1

- Iram ganhou gola bordada, ombreiras e braçadeiras detalhadas. Os guardas receberam novos detalhes no peito e no escudo. O jogo e o retrato do arsenal continuam compartilhando a geometria do personagem.
- No golpe pesado, os braços acompanham o cabo do Martelo do Limiar. A fita de luz segue a curva da arma, que retorna às costas na recuperação. O instante de dano e o alcance continuam os mesmos.
- O Eco e o Pulso agora produzem partículas em espiral. Durante os avisos dos chefes, a quantidade e o brilho dos pontos de luz diminuem. Desligar **Tremor da câmera** em **Opções** também desativa o clarão adicional de impacto e as espirais.
- A cena pula a atualização dos grupos invisíveis. No Porto, as chamas são agrupadas por trecho. Nas entradas dos seis capítulos, a contagem de chamadas de `updateMatrix` por quadro caiu de 1.117–1.354 para 99–205 no renderizador compatível. Medição com Iram parado após dois quadros de preparação. Esse contador mede apenas uma parte do trabalho da CPU.

## Cenários na versão 0.6.9

- O Porto ganhou blocos de contenção e rochas de basalto. Nos Jardins há novas folhas e ramos pendentes. As Forjas têm tubulações, grelhas e lava em movimento. No Arquivo, arcadas de pedra e cristal acompanham as passarelas.
- Uma única superfície de 12.800 triângulos acompanha a câmera no WebGL. A água e a lava também funcionam no modo compatível, com as mesmas paletas por capítulo. Os novos detalhes usam os materiais existentes.
- O perfil leve limita as partículas ambientais a 240 pontos. Desligar o tremor da câmera também desacelera as ondas e interrompe a oscilação dessas partículas.

## Luz e combate na versão 0.6.8

- Iram, seus equipamentos e os guardas usam acabamentos distintos para tecido, armadura e metal polido. O retrato do arsenal reutiliza esses materiais.
- A iluminação lateral acompanha a paleta de cada capítulo. A sombra de contato suaviza durante os saltos. Em gráficos detalhados com WebGL, a luz segue o jogador em passos alinhados à resolução do mapa de sombras.
- No WebGL, as faíscas visíveis compartilham uma malha instanciada de até 120 elementos. O modo compatível mantém a renderização por CPU. Desligar o tremor da câmera também reduz o volume de partículas e remove os ricochetes.

## Arsenal e pausa na versão 0.6.7

- Pressione I ou toque na couraça. Na Forja, escolha uma melhoria disponível para comparar os atributos e conferir o saldo final. Só o botão Forjar desconta fragmentos.
- Em Inventário, use Só obtidos para filtrar a coleção. O texto indica qual peça será substituída. Selecione a peça equipada para removê-la.
- A pausa mostra local, objetivo, recursos e equipamento. Reiniciar um trecho agora pede confirmação.

## Interface na versão 0.6.6

- A HUD mostra vida e essência em números, capítulo, objetivo e inimigos restantes.
- Nas lutas contra chefes, acompanhe a fase, a vida em porcentagem e a barra de preparação do golpe. O aviso indica como reagir e quando atacar.
- Nos controles de toque, os botões mostram o tempo de recarga ou o custo em essência quando ela falta. Uma pequena zona neutra no centro do analógico evita movimentos acidentais.

## Inimigos e chefes na versão 0.6.5

Os guardas contornam aliados e procuram espaço para atacar. Em Guardião, os guardas sem escudo podem recuar ao ver a preparação de um golpe pesado. A esquiva tem recarga de 4,5 segundos e não dá invulnerabilidade. Em História, eles não esquivam.

Inimigos comuns coordenam os avisos de ataque, incluindo saltos e mergulhos. O limite é um por vez em História e dois em Guardião. Chefes e projéteis já lançados ficam fora dessa contagem. Os chefes podem substituir golpes fora de alcance antes do aviso. A Mãe das Raízes pula o chamado se já houver dois mastins vivos.

## Efeitos de combate na versão 0.6.4

Os rastros dos Elos ganham intensidade no contato. Um anel dourado indica bloqueio e um anel turquesa indica defesa perfeita. A queda do Ferreiro usa a posição e o raio da área de dano. Para desativar a breve aproximação da câmera nos impactos, desligue **Tremor da câmera** em **Opções**. Os gráficos leves e o modo compatível emitem menos partículas.

## Movimento e combate na versão 0.6.3

A passada acompanha a distância percorrida no chão. Mantenha Q para recuar ou andar de lado em guarda. Iram flexiona as pernas no impacto e ao terminar uma esquiva. O Eco acompanha a direção das passadas e espera o início da rolagem gravada. Inimigos atingidos reagem ao impacto e os guardas recuperam a postura após o ataque.

## Acabamento visual da versão 0.6.2

Os quatro capítulos usam iluminação e névoa próprias. Pedra e madeira recebem sombreamento lateral. As faixas de Iram ganharam bordados e as viseiras dos guardas têm cores distintas. No modo compatível, cada superfície usa uma amostra de 256 × 256 em escala de cinza. No WebGL 2, a mesma textura fornece cor e relevo.

## Desempenho na versão 0.6.1

Em **Opções**, a resolução automática reduz a resolução interna após 3 segundos de baixo desempenho e recupera a nitidez em etapas após 4,5 segundos de desempenho alto. Desligue essa opção para manter a resolução do perfil gráfico escolhido. **Mostrar FPS** exibe também o modo de renderização e as dimensões internas da cena.

## Jogar localmente

Na raiz do projeto, execute `python -m http.server 8000` e abra [localhost:8000](http://localhost:8000). As dependências, texturas e fontes já estão incluídas. Para usar o GitHub Pages, selecione a branch `main` e a pasta `/ (root)` em Settings → Pages.

## Controles

| Ação | Tecla |
|---|---|
| Mover | WASD ou setas |
| Golpe leve ou pesado | J ou K |
| Defender ou esquivar | Q ou Shift |
| Saltar | Espaço |
| Interagir ou finalizar | E |
| Puxar com o Elo | F |
| Gravar ou projetar o Eco | T |
| Pulso de Cinzas ou Fúria | R ou C |
| Véu de Ressonância | V, botão do olho ou R3 no controle |
| Arsenal ou pausa | I ou Esc |

No celular, use o analógico e os botões na tela. Abra o arsenal pelo ícone da couraça. No cais inicial, siga a passarela à direita para encontrar o primeiro baú.

O navegador salva o progresso por endereço. Os seis capítulos compartilham o arsenal e mantêm pontos de controle separados.

## Capítulo VI · O Coração do Abismo

Entre pelo menu ou avance após a vitória sobre Veyr. O capítulo usa um salvamento próprio. Recomeçar o capítulo reinicia os mecanismos e os dois segredos locais.

1. Grave com T por dois segundos na placa azul à esquerda. Vá ao receptor dourado, projete com T e ative com E. Há um selo opcional à esquerda da saída.
2. Na galeria, use o Elo à esquerda (F), o Véu no centro (V) e o Pulso à direita (R), em qualquer ordem. E ou o botão contextual também acionam o poder indicado, sem gastar essência. Procure a memória à direita antes de avançar.
3. Derrote os guardiões e interaja com o santuário. Desligue os três condutos da arena para romper o escudo da Voz. Ataque o núcleo azul, salte os dois anéis e entre na faixa dourada ao ver a contração. Um Eco na placa atrás do núcleo prolonga a próxima abertura em dois segundos.
4. Rompa o vínculo com E. Atravesse as três fendas pela faixa dourada ou pelo salto. Uma queda reinicia apenas o trecho atual. Na barca, fale com Nara e selecione **Concluir campanha**.
5. Os dois segredos juntos acrescentam um trecho ao epílogo em texto. A primeira conclusão rende 200 fragmentos. O menu do capítulo permite rever o epílogo ou repetir a luta.

## Capítulo V · A escadaria dos falsos deuses

Entre por **Fortaleza do Abismo** no menu ou escolha **Seguir para a Fortaleza** depois de sair do Arquivo. O capítulo tem cinco pontos de controle. Cada selo desligado é salvo separadamente no progresso do pátio.

1. Suba os degraus pelo tapete vermelho. Salte as lâminas ou aguarde até que se recolham.
2. No pátio, resolva as três alas em qualquer ordem. À esquerda, interaja com o brasão e enfrente a Guarda Rubra. À direita, revele o espelho com V, gire-o duas vezes com E e use R. O espelho dispensa o custo de essência.
3. Na frente do portão duplo, grave dois segundos de imobilidade na placa esquerda com T. Vá à trava da direita, pressione T novamente e interaja com E. Puxe a Tecelã do Eclipse com F e evite o círculo de ataque.
4. Cruze o portão central e a segunda escadaria. Interaja com o altar para enfrentar o Arconte Veyr. Apare o Juramento, contorne a guarda, saia da linha da investida e ataque quando as placas se abrirem. Nas fases seguintes, recue do anel de expulsão e esquive do corte.
5. A primeira vitória sobre Veyr rende 200 fragmentos. Escolha **Seguir para o Coração** para iniciar o capítulo final.

No celular, use os botões das habilidades ou a ação contextual junto aos mecanismos.

## Capítulo IV · As memórias submersas

Escolha **Arquivo Inferior** no menu ou siga pelo elevador no fim das Forjas. O capítulo tem sete pontos de controle. Quem entra direto começa com o Martelo do Limiar. Os arquivos salvos das versões anteriores continuam em seus próprios capítulos.

- **Vestíbulo** — Ao ver a marca do mergulho da Asa Fendida, saia do círculo e puxe a criatura com o Elo. O primeiro combate começa ao avançar pela ponte.
- **Lentes** — Recolha o Véu no pedestal, revele as duas lentes e alinhe cada uma. Uma ponte à esquerda leva ao selo de memória, que dá mais 15 de vida neste capítulo.
- **Prisma** — Ouça Sira. Gire o prisma em direção à passarela e use o Véu. Grave dois segundos sobre a placa esquerda. Ao lado do peso direito, projete o Eco e puxe com o Elo. Volte ao prisma e aponte a luz para a porta. A galeria à direita guarda a memória da última barca.
- **Dique** — Ajude Nara, elimine os guardiões e confirme a abertura da comporta. Corra em frente. Se a onda alcançar Iram, a fuga recomeça. Os segredos perdidos ficam disponíveis na aba de exploração do arsenal.
- **Leviatã de Vidro** — Desvie da mordida e das três linhas. Use o Véu para revelar o dorso e atravesse em até 20 segundos. Na segunda ilha, salte a cauda quando a faixa mudar de cor. Na última fase, espere a mira do olhar parar de seguir Iram e saia do cone. Aproveite as aberturas para atingir a cabeça. A vitória rende 200 fragmentos na primeira vez. O capítulo termina no círculo de saída.

O Véu custa 35 de essência em combate, dura três segundos e desacelera os inimigos próximos. Contra o Leviatã, também aumenta o dano causado. Usar o Véu nas passagens é gratuito.

### Combate em todos os capítulos

| Movimento | Como executar |
|---|---|
| Maré circular | Dois ataques leves e um pesado (J, J, K) para afastar quem estiver ao redor. |
| Corte aéreo | Salte e use o ataque leve no ar. |
| Resposta do Eco | Defenda no instante do impacto, solte a defesa e use o leve em até 0,75 s. |
| Finalizações | Aproxime-se de um inimigo com até 42% de vida e pressione E. Asas Fendidas recebem a Queda prismática. Com o martelo equipado, sentinelas e carcereiros recebem a Sentença do Limiar. |

## Capítulo III · Forjas do Abismo

Entre pelo menu principal ou prossiga após os Jardins. O capítulo tem seis pontos de controle e dois segredos. Solte os dois contrapesos com E e recolha o Martelo do Limiar no centro da oficina. Durante o capítulo, J continua usando os Elos e K passa a golpear com o martelo. No celular, use o botão de martelo.

- O Carcereiro Primaz resiste ao puxão. Ataque de perto para partir as placas.
- Na câmara de vapor, grave um Eco na placa esquerda. Projete-o ao lado da válvula direita e acerte a válvula com o martelo.
- Contra o Ferreiro sem Rosto, atraia a Queda até uma bigorna azul e esquive. A abertura dura quatro segundos. Observe as esteiras, o jato de vapor e o cone de fogo.
- O martelo aceita duas melhorias de 100 e 180 fragmentos. O nível III remove duas placas por impacto.

## Testes

[Laboratório de desempenho](https://jogoiarexx-blip.github.io/Revennent-ecos-do-abismo/tests/desempenho.html) · Escolha 90 segundos para conferir as cenas ou 60 minutos para o teste prolongado. O perfil é temporário e não escreve no armazenamento. Use a mesma resolução e mantenha a aba ativa. O teste percorre o início de cada capítulo, os seis duelos e o Mercado com oito inimigos, num único renderizador. A cada troca há uma pausa curta. O histograma exclui o aquecimento inicial de cinco segundos e as pausas. As contagens de recursos WebGL não equivalem a bytes de memória. Para testar menus, áudio e saves, use o jogo normal.

Com Node.js 22 ou superior, execute `node --test tests/*.test.mjs` na raiz. Os testes cobrem os percursos, os chefes, o combate, os baús e a evolução dos equipamentos. A simulação do Leviatã usa comandos a 60 Hz. Para conferir a taxa de renderização no seu aparelho, ative **Opções → Mostrar FPS** e experimente **Gráficos → Leves**.

## Licenças de terceiros

[Three.js](licenses/three-license.txt) · [Cormorant Garamond](licenses/cormorant-garamond-ofl.txt) · [Jost](licenses/jost-ofl.txt)
