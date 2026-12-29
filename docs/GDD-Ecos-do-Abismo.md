# REVENNENT: ECOS DO ABISMO
## Game Design Document — versão 1.2

Data: 22 de dezembro de 2026. Plataforma: navegador de computador. Tecnologia visual: Three.js. Documento de concepção e produção; os valores numéricos são propostas iniciais para prototipagem, não resultados de testes. Nome definido pelo autor: Revennent: Ecos do Abismo.

## 1. Visão do jogo

Revennent: Ecos do Abismo é uma aventura de ação em terceira pessoa, para um jogador, em um mundo de mitologia original. Um antigo guardião atravessa cidades sacrificadas pelos deuses e invade uma máquina celestial para interromper o ciclo que transforma almas humanas em energia divina.

A inspiração em God of War 1 e 2 orienta o ritmo: combate acessível com profundidade, câmera dirigida, exploração de cenários monumentais, plataformas, puzzles e chefes em várias fases. Personagens, universo, armas, música, cenários e história serão próprios.

O jogador precisa sentir força e domínio sem perder a necessidade de observar os adversários. O espetáculo vem de composição, animação e escala aparente, apoiados em áreas controladas que caibam no navegador.

A assinatura de Revennent é o **Retorno do Eco**: Iram grava um breve movimento e um golpe e projeta uma memória que os repete enquanto ele continua agindo. Combate e puzzles exploram a coordenação entre o herói presente e a marca que deixou no espaço. As seções 23 a 27 especificam essa mecânica, os mapas, os chefes, a direção visual e o protocolo de validação. Estado atual: projeto documentado, sem protótipo executado ou desempenho comprovado.

| Item | Definição proposta |
|---|---|
| Gênero | Ação e aventura, hack and slash, plataformas e puzzles |
| Campanha | 6 capítulos; aproximadamente 5–7 horas na primeira partida, a validar |
| Estrutura | Linear com desvios, atalhos e salas opcionais |
| Combate | Arma principal articulada, arma secundária pesada, 3 poderes e estado de fúria |
| Conteúdo | 8 arquétipos comuns, 2 modelos de elite, 2 encontros de minichefe e 6 chefes |
| Público | Quem aprecia ação mitológica e exploração com progressão direta |
| Tom | Sombrio e épico, com violência estilizada; intensidade ajustável |
| Modelo | Campanha completa, sem loja ou microtransações no escopo |
| Prioridade | PC com teclado/mouse e controle; toque fora da primeira versão |

## 2. Pilares e limites

**Combate legível:** cada ataque inimigo tem preparação, alcance e resposta reconhecíveis. Efeitos não podem esconder o perigo.

**Escala com propósito:** ver um colosso ao longe, atravessar suas estruturas e enfrentar seu núcleo cria continuidade. O cenário monumental deve ajudar a localizar o objetivo.

**Poderes com duas funções:** cada habilidade resolve situações de combate e de exploração, reduzindo sistemas isolados.

**Ritmo variado:** uma arena é seguida por travessia, descoberta ou puzzle. Não manter combates obrigatórios consecutivos sem mudança de situação.

**Desempenho como requisito:** materiais, módulos e animações são reutilizados desde o início. Qualidade visual depende de direção artística, não de acumular objetos.

A primeira versão não inclui mundo aberto, multiplayer, construção, geração procedural de campanha, inventário de dezenas de armas, NPCs com rotinas ou destruição física geral. Esses sistemas não são necessários para entregar a experiência central.

## 3. Universo, personagens e história

O mundo de Namar é sustentado pelo Coração Celeste, uma estrutura que aparenta conter um oceano subterrâneo. Na verdade, o Conselho dos Seis a utiliza para absorver memórias e prolongar sua existência. A cada eclipse, uma cidade desaparece sob o pretexto de um sacrifício indispensável.

**Iram, protagonista:** antigo guardião dos portões do Conselho. Abriu os portões de sua cidade acreditando que salvaria a população e permitiu o sacrifício. Seu objetivo inicial é encontrar a irmã; sua transformação consiste em assumir a responsabilidade e salvar os sobreviventes.

**Nara:** irmã de Iram e engenheira dos canais. Suas mensagens e mecanismos conduzem o jogador. No capítulo 4, descobre-se que ela está viva e organiza a evacuação; possui iniciativa própria e participa do desfecho.

**Sira:** arquivista que preserva memórias proibidas. Ajuda por projeções limitadas aos santuários. Oferece contexto, objetivos e pistas opcionais, sem acompanhar o jogador em combate.

**Arconte Veyr:** comandante dos guardiões e antigo mentor de Iram. Acredita que qualquer sacrifício é aceitável para manter a ordem. É o antagonista recorrente e penúltimo chefe.

**A Voz do Coração:** entidade formada pelas consciências absorvidas. Imita os deuses, tenta convencer Iram a ocupar o trono e constitui o chefe final.

### Arco em três atos

1. **Culpa e busca:** Iram retorna à cidade inundada, obtém os Elos de Ressonância e descobre que os sacrifícios são deliberados.
2. **Verdade e decisão:** atravessa as instalações do Conselho, encontra o trabalho de Nara e percebe que destruir a máquina sem preparação mataria os sobreviventes. Precisa abrir as comportas de evacuação antes do confronto final.
3. **Ruptura:** derrota Veyr, entra no Coração e interrompe a alimentação da entidade. Nara mantém as rotas abertas. Iram liberta as memórias e sobrevive, perdendo os poderes divinos. O final encerra o conflito central.

Existe um final principal. Colecionáveis acrescentam contexto e uma cena breve de reconstrução, sem exigir coleta total para compreender a história.

## 4. Ciclo de jogo e ritmo

O ciclo principal é: identificar um objetivo visual, atravessar uma área, enfrentar ou contornar um obstáculo, receber recursos ou informação, aplicar uma habilidade, abrir a próxima passagem e alcançar um checkpoint.

Um trecho de 15 minutos deve alternar aproximadamente: 2 minutos de apresentação e travessia; 4 de combate; 3 de puzzle; 2 de exploração opcional; 3 de encontro combinado; 1 de transição narrativa. São referências para teste de ritmo, não tempos obrigatórios.

O progresso sempre possui um objetivo imediato claro: alcançar a torre, ativar duas comportas, libertar o elevador. O diário explica o objetivo em uma frase e registra pistas já encontradas.

## 5. Controles e câmera

| Ação | Teclado e mouse | Controle padrão proposto |
|---|---|---|
| Mover | WASD | Analógico esquerdo |
| Ataque leve / pesado | Mouse esquerdo / direito | X / Y |
| Saltar | Espaço | A |
| Esquivar | Shift | B |
| Defender / aparar | Q | LB |
| Interagir / executar | E | RB |
| Usar poder | F | RT |
| Selecionar poder | 1, 2, 3 | Direcional: esquerda, cima, direita |
| Trocar arma | R | Direcional para baixo |
| Fixar alvo | Tab | Clique no analógico direito |
| Trocar alvo fixado | Roda do mouse | Analógico direito |
| Fúria | C | Clique simultâneo nos dois analógicos |
| Gravar / projetar Eco | T | LT |
| Pausa | Esc | Menu |

Todos os comandos de jogo podem ser remapeados. Ícones acompanham o dispositivo em uso. O mouse não exige câmera livre: o botão direito permanece reservado ao ataque pesado. Menus utilizam cursor normalmente.

### Câmera dirigida

Cada sala define volumes com enquadramento, alvo, distância e limites. Corredores usam trilhos; arenas usam enquadramento elevado que mantém o herói e as ameaças próximas visíveis. Transições interpolam posição e orientação e verificam paredes entre câmera e personagem.

A direção de movimento é relativa ao plano horizontal da câmera. Ao atravessar uma mudança de enquadramento, conservar a direção mundial enquanto o jogador mantém a mesma entrada; recalcular depois que soltar ou alterar significativamente o direcional. Isso evita inversões durante saltos.

Chefes usam enquadramentos próprios, sempre preservando a leitura da área atingida. Inimigos fora da tela recebem restrições para iniciar golpes e avisos de direção. Tremor, aproximações de execução e movimento de câmera podem ser reduzidos.

## 6. Movimentação e plataformas

Iram corre, salta, esquiva, sobe bordas marcadas, escala superfícies autorizadas, atravessa vigas e se balança em âncoras. A base usa controlador cinemático com cápsula, colisões simplificadas e checagem contínua nos deslocamentos rápidos.

Parâmetros iniciais: corrida de 5,5 m/s; salto com ápice em aproximadamente 0,45 s; tolerância de 100 ms após deixar uma borda; entrada de salto armazenada por 120 ms. Distâncias finais dependem do protótipo e precisam ser compatíveis com a escala dos cenários.

Bordas agarráveis possuem volumes explícitos e espaço de chegada validado. Não depender da forma visual da pedra para decidir se uma escalada é possível. Travessias especiais são estados próprios, impedindo ataques ou quedas incompatíveis durante a animação.

Quedas retornam ao último apoio seguro e removem 10% da vida máxima; não podem matar fora de combate. Após duas quedas no mesmo obstáculo, oferecer assistência opcional. Plataformas móveis usam trajetórias determinísticas e transferem seu movimento ao personagem.

## 7. Combate

### Regras fundamentais

Ataques possuem preparação, janela ativa e recuperação. O dano ocorre pela hitbox, sincronizada à animação, nunca apenas pela proximidade. Cada golpe registra os alvos já atingidos para não aplicar dano duplicado acidentalmente.

Entrada armazenada por 150 ms permite encadear golpes. Esquiva e defesa cancelam apenas janelas previstas; não devem interromper livremente todos os ataques pesados. Usar simulação em passo fixo de 60 Hz com limite de recuperação por quadro; tempos de combate são medidos em segundos, não em quadros renderizados.

Vida inicial: 100. Um inimigo básico tem 70 de vida. Golpe leve causa 12, pesado 25 e finalizador de sequência 35. Esses valores formam uma referência de balanceamento; melhorias e dificuldades usam multiplicadores centralizados em dados.

### Armas

**Elos de Ressonância:** duas massas articuladas ligadas a manoplas por segmentos de energia. Alcance útil aproximado de 3 m, ataques circulares e puxão em alvos leves. As linhas visuais dos elos são animadas; não exigem simulação física de cada segmento.

**Martelo do Limiar:** obtido no capítulo 3. Alcance de 1,8 m, ataques lentos, dano de postura elevado e capacidade de partir selos. Usa o mesmo recurso de melhoria da arma principal, mas possui apenas três níveis para conter o custo de produção.

| Sequência | Resultado | Uso e risco |
|---|---|---|
| Leve, leve, leve | Série rápida | Segura contra alvo isolado; baixo dano de postura |
| Leve, leve, pesado | Varredura | Afasta grupos; recuperação exposta |
| Pesado segurado | Ruptura | Quebra guarda; preparação longa |
| Salto e leve | Golpe aéreo | Alcança voadores baixos; não mantém voo indefinido |
| Defesa precisa e leve | Contra-ataque | Abre inimigo; exige leitura do golpe |
| Poder de elo em alvo leve | Puxão | Interrompe atirador; imunes pesados apenas recebem dano |

Não há árvore com dezenas de sequências semelhantes. A profundidade vem da escolha entre alcance, postura, controle de grupo e tempo de recuperação.

### Defesa, postura e dano

Defender reduz 80% do dano de ataques bloqueáveis. Três golpes pesados recebidos em sequência rompem a guarda; a estabilidade se recupera depois de 1,5 s sem bloquear impactos. Aparar nos primeiros 160 ms da defesa anula dano e causa postura. Ataques imparáveis têm símbolo, som e preparação próprios, sem depender apenas da cor.

A esquiva dura 0,55 s e possui 0,20 s de invulnerabilidade central. Repeti-la não remove a recuperação. Após receber um golpe, o herói ganha 0,6 s de proteção contra novos danos para evitar aprisionamento instantâneo por grupos.

Inimigos têm postura separada da vida. Ao quebrá-la, ficam vulneráveis por 3 s; alvos comuns com vida baixa permitem execução. Chefes ganham uma janela de dano ou interação específica. Execuções comuns duram até 2,5 s, protegem o jogador e oferecem variantes curtas para evitar repetição.

### Recursos e poderes

| Recurso ou poder | Regra inicial | Uso de exploração |
|---|---|---|
| Essência | Máximo 100; recuperada por fragmentos e fontes | Não necessária para resolver puzzle |
| Elo de Atração | Custo 20; puxa leve ou atinge ponto marcado | Move trilhos e ancora balanços |
| Pulso de Cinzas | Custo 30; cone que afasta e rompe proteção | Ativa braseiros e remove raízes seladas |
| Véu de Ressonância | Custo 35; reduz velocidade de inimigos próximos por 3 s | Revela e estabiliza plataformas espectrais |
| Fúria do Eco | Barra 0–100, ativação por 8 s; +35% de dano e resistência a interrupção | Sem uso obrigatório |

Interações de puzzle usam versões contextuais gratuitas dos poderes. A redução de velocidade não afeta cronômetros essenciais nem a leitura dos avisos; chefes recebem efeito reduzido e previsível. A fúria não torna Iram invulnerável e não pode ser recarregada atacando objetos inertes.

### Pontuação de estilo

Variar golpes, aparar e atingir grupos aumenta uma classificação de C a S. Repetir a mesma sequência reduz o ganho; receber dano diminui a barra. O bônus de fragmentos tem teto de 15%, e a campanha deve ser concluível sem pontuação alta. Não atrelar progressão obrigatória à habilidade avançada.

## 8. Adversários e direção de encontros

| Arquétipo | Comportamento | Resposta esperada |
|---|---|---|
| Devoto partido | Avança e desfere sequência curta | Aprender defesa e contra-ataque |
| Sentinela de bronze | Escudo frontal e investida | Flanquear ou quebrar postura |
| Cantor vazio | Dispara e muda de posição | Aproximar ou puxar |
| Mastim de sal | Circula e salta | Esquivar lateralmente e punir aterrissagem |
| Tecelã de cinzas | Cria zona perigosa anunciada | Reposicionar e interromper |
| Carcereiro | Pesado, resistente a puxão | Ler preparação e usar martelo |
| Asa fendida | Voo baixo e mergulho | Usar ataques aéreos ou elo |
| Peregrino rachado | Corre e explode após aviso | Interromper ou afastar do grupo |

As duas elites são Sentinela Real e Tecelã do Eclipse, com silhuetas e padrões adicionais. Reutilizam esqueletos e parte das animações, mas não se distinguem apenas por mais vida.

A IA usa estados de inatividade, percepção, aproximação, preparação, ataque, recuperação, reação, atordoamento e morte. Um diretor concede permissões de ataque: como ponto de partida, dois atacantes corpo a corpo e um atirador podem pressionar simultaneamente. Os demais circulam e buscam posição sem bloquear saídas.

Encontros normais usam 4–6 inimigos ativos; máximo provisório de 8 nas arenas maiores. Ondas têm quantidade finita e entradas visíveis. Portões fecham somente após o jogador entrar completamente; reabrem se todos os adversários válidos morrerem. Um verificador detecta inimigo preso fora da área e o recoloca em ponto seguro fora da vista.

## 9. Campanha completa

Cada capítulo tem 3 arenas obrigatórias, 2 sequências principais de puzzle, 2 desvios opcionais e um chefe. Total de referência: 18 arenas, 12 puzzles principais, 12 desvios e 6 chefes. Os dois minichefes ocorrem dentro de arenas já contadas. Duração inclui exploração, tentativas e narrativa; deverá ser medida em testes.

| Capítulo | Local e duração estimada | Objetivo e novidade | Chefe |
|---|---|---|---|
| 1. A cidade que afundou | Porto de Namar, 40–55 min | Alcançar o farol; movimento, defesa, elos e primeiro poder | Vigia das Marés |
| 2. O jardim dos nomes | Jardins funerários, 45–60 min | Recuperar o mapa das comportas; Pulso de Cinzas | Mãe das Raízes |
| 3. O peso dos juramentos | Forjas suspensas, 50–65 min | Destravar o elevador celestial; martelo e postura | Ferreiro sem Rosto |
| 4. As memórias submersas | Arquivo inferior, 50–65 min | Encontrar Nara e abrir evacuação; Véu de Ressonância | Leviatã de Vidro |
| 5. A escadaria dos falsos deuses | Fortaleza vertical, 55–70 min | Desligar três selos de alimentação; combinar habilidades | Arconte Veyr |
| 6. O coração e o vazio | Interior da máquina, 55–80 min | Libertar consciências e escapar; domínio dos sistemas | Voz do Coração |

### Capítulo 1: sequência detalhada

A abertura mostra o farol acima da cidade submersa. O jogador atravessa casas inclinadas e aprende movimento em um espaço protegido. Uma praça ensina ataques com dois devotos; depois um sentinela introduz defesa e postura.

No depósito, Iram encontra os Elos e move um contrapeso para elevar uma passarela. A primeira arena completa combina três devotos e um cantor. Um desvio sinalizado leva a um fragmento de melhoria; seguir a luz do farol mantém o caminho principal claro.

O segundo puzzle usa duas comportas: uma reduz a corrente, a outra libera uma roda que move o elevador. Marcas na parede e o fluxo da água mostram o resultado de cada ação. Há uma alavanca de reinício acessível. A última arena testa troca de alvo e posicionamento antes do santuário de melhoria e do Vigia.

### Desenvolvimento dos demais capítulos

No jardim, raízes conectam braseiros e portas; o fogo abre caminhos, mas também desperta zonas inimigas. Nas forjas, o jogador controla contrapesos e vapor, aprende o martelo e enfrenta o primeiro minichefe, um Carcereiro Primaz.

No arquivo, plataformas espectrais mostram memórias de ruas que já não existem. Nara participa por janelas e mecanismos, sem exigir IA de acompanhante. A fuga de água é uma sequência delimitada com checkpoints, não inundação física de todo o mapa.

Na fortaleza, os três selos podem ser desligados em qualquer ordem dentro de uma área pequena. Cada ala reutiliza módulos com iluminação, travessia e composição diferentes. A segunda elite de minichefe protege o selo central. O Coração reinterpreta os mecanismos anteriores em duas combinações finais antes do desfecho.

## 10. Chefes e minichefes

Cada chefe tem no máximo três fases e 4–6 ações principais. A mudança de fase altera posição, combinação ou vulnerabilidade, evitando produzir um personagem inteiramente novo. O checkpoint fica antes da arena e cenas já vistas podem ser puladas.

| Chefe | Fases e regra central | Vulnerabilidade e conclusão |
|---|---|---|
| Vigia das Marés | Braços varrem cais; depois quebra duas plataformas; por fim alterna varredura e projétil | Esquivar do braço e puxar correntes expõe o núcleo; plataforma segura sempre visível |
| Mãe das Raízes | Proteção por raízes; invoca mastins; fecha parte da arena | Acender braseiros corta proteção; ataque direto nas janelas abertas |
| Ferreiro sem Rosto | Marteladas; esteiras e vapor; arma superaquecida | Atrair golpe para uma bigorna racha armadura; martelo amplia postura |
| Leviatã de Vidro | Cabeça emerge em pontos fixos; projéteis; travessia curta pelo dorso | Véu revela apoios e pontos frágeis; corpo distante é cenário animado |
| Arconte Veyr | Duelo defensivo; alterna arma e magia; combina movimentos conhecidos | Aparar golpes autorizados ou punir ataque imparável após esquiva |
| Voz do Coração | Braços de energia; ecos de padrões anteriores; núcleo aberto em ciclos | Desativar condutos com os três poderes e atacar núcleo; encerramento interativo curto |

Minichefe 1: Carcereiro Primaz ensina a quebrar armadura com martelo antes da forja final. Minichefe 2: Tecelã do Eclipse controla três zonas alternadas e exige prioridades de alvo. Ambos reutilizam bases de inimigos existentes.

Interações finais usam um comando claramente anunciado, com opção de manter pressionado e modo automático. Não exigir sequências longas de botões inéditos. Falhar causa dano ou repete uma janela curta, sem reiniciar um chefe inteiro.

## 11. Puzzles e exploração

Os puzzles seguem quatro famílias: fluxo de água ou energia; peso e contrapeso; alinhamento de emissores; plataformas reveladas. Apresentar cada regra em segurança, depois combinar com tempo ou posicionamento. Não introduzir uma regra nova durante risco de morte imediato.

Exemplo completo: no Arquivo, a porta precisa de dois receptores acesos. Um prisma gira em quatro posições; uma plataforma espectral leva ao receptor superior. Primeiro o jogador observa as duas conexões apagadas; gira o prisma para alimentar a plataforma; usa o Véu gratuitamente no pedestal; atravessa; prende um contrapeso com o Elo; retorna pelo atalho e gira o prisma para alimentar a porta. O contrapeso mantém a plataforma estável, evitando exigir tempo de reação perfeito.

Cada puzzle deve declarar entradas, estados válidos, condição de conclusão, reinício e persistência no save. Objetos essenciais não podem cair em locais inacessíveis. Sair de uma sala incompleta restaura o estado inicial; completá-la grava a solução definitiva.

Após 90 s sem progresso, Sira oferece pista ambiental opcional. Após 180 s, oferecer explicação direta. Os tempos param durante pausa, leitura e exploração de desvios.

Os 12 desvios contêm desafios curtos ou segredos ambientais. Existem 18 fragmentos de memória e 12 selos de vigor distribuídos entre rotas principais e opcionais. Três selos aumentam a vida máxima em 10, totalizando quatro melhorias. Capítulos concluídos podem ser revisitados pelo menu, sem bloquear permanentemente colecionáveis.

## 12. Progressão e economia

Fragmentos de Eco são a moeda única de combate. Inimigos comuns concedem 5–12, elites 30–50, chefes 200 e baús 40–80. A campanha deve fornecer aproximadamente 5.000 pela rota principal, incluindo os chefes; a distribuição final será ajustada por capítulo.

| Melhoria | Custo proposto | Efeito |
|---|---|---|
| Elos nível 2 / 3 / 4 | 200 / 500 / 900 | +10% de dano base por nível e uma ampliação de sequência nos níveis 2 e 4 |
| Martelo nível 2 / 3 | 350 / 700 | +12% de dano base por nível e melhor ruptura no nível 3 |
| Cada poder nível 2 | 350 cada | Melhora alcance ou duração; não reduz custo abaixo de um limite |
| Fúria aprimorada | 600 | Duração sobe de 8 para 10 s |

Todas as melhorias custam 4.300. A folga da rota principal evita depender de pontuação de estilo ou coleta perfeita. A curva precisa liberar uma compra relevante por capítulo; não basta equilibrar apenas o total final. Recursos ganhos antes de morrer permanecem apenas se já estavam no checkpoint, evitando duplicação por repetição.

Santuários restauram vida e essência e permitem compras. Não há consumíveis compráveis. Fontes e fragmentos de recuperação são posicionados antes de desafios longos. Após três mortes no mesmo encontro, o modo Assistido oferece cura adicional ou redução temporária de dano recebido, com consentimento do jogador.

## 13. Dificuldade, interface e acessibilidade

Três dificuldades iniciais: História, Guardião e Abismo. História aplica 0,65 ao dano recebido e amplia janelas de defesa; Guardião usa os valores base; Abismo aplica 1,30 ao dano recebido e reduz ajuda de recursos. Nenhum modo acelera animações sem adequar seus avisos. A dificuldade pode mudar fora de combate.

HUD: vida e essência no canto superior esquerdo; poder selecionado abaixo; fúria próxima à vida; barra de chefe no topo; comando contextual junto ao elemento interativo. Recursos e pontuação aparecem brevemente quando mudam. A interface evita textos longos durante ataques.

O Retorno do Eco possui indicador junto ao poder: disponível, gravando, memória pronta, projetando ou recarregando. Um contorno no chão mostra o ponto de origem; uma linha simples indica a trajetória registrada. O estado usa símbolo e texto curto além de cor.

Menus: iniciar, continuar, capítulos, opções e créditos. Pausa: retomar, objetivo, habilidades, controles, opções e voltar ao menu. Ao iniciar campanha com save existente, oferecer slot separado ou confirmação clara de substituição.

Opções: legendas com tamanho e fundo; identificação de falante; controles remapeáveis; tremor, flashes e desfoque reduzidos; câmera com movimento reduzido; alternância entre segurar e alternar defesa quando compatível; assistência de plataformas; execução automática; volume separado de música, efeitos e voz. Avisos usam forma, animação e som além de cor.

## 14. Direção visual, animação e áudio

Visual estilizado com formas fortes, metal envelhecido, pedra úmida e energia luminosa controlada. A paleta do protagonista deve destacá-lo sobre cada ambiente. Capítulos usam acentos diferentes: turquesa no porto, verde e âmbar no jardim, laranja na forja, azul no arquivo, branco e vermelho na fortaleza, preto e dourado no Coração.

Construir seis kits ambientais a partir de uma base compartilhada: paredes, pisos, colunas, arcos, escadas, grades, pontes e adornos. Usar trim sheets e atlas; variar cor, desgaste e composição. Não criar uma textura exclusiva para cada casa ou coluna. Protagonista e chefes recebem identidade própria; inimigos compartilham materiais e esqueletos quando a silhueta permitir.

Inventário mínimo de animação do herói: idle, corrida, salto, queda, aterrissagem, esquiva, defesa, aparo, dano, morte, interação, escalada, equilíbrio, balanço, 8 golpes de Elos, 5 de martelo, 3 poderes e 3 execuções. As transições precisam ser planejadas; não basta reunir animações isoladas. Movimento base é controlado pela lógica; deslocamentos especiais são autorizados e limitados por colisão.

Impacto usa animação de reação, áudio sincronizado, breve pausa visual local e efeitos limitados. A pausa visual não pode alterar temporizadores de modo incoerente nem quebrar a simulação. Sangue estilizado pode ser reduzido ou desligado.

Música possui camadas de exploração, tensão, combate e chefe, com transições nas frases quando possível. Sinais importantes têm prioridade sobre impactos comuns. Limitar vozes simultâneas e reutilizar emissores. Áudio só inicia após uma interação do usuário; ao perder foco, pausar jogo e som. Todas as falas relevantes têm legenda.

## 15. Arquitetura para Three.js

Three.js será responsável pela representação visual; regras de combate, IA, salvamento, entrada e colisões serão módulos próprios ou integrações explicitamente escolhidas. Fixar a versão utilizada e validar os recursos antes de atualizar dependências.

| Módulo | Responsabilidade |
|---|---|
| Game / State | Inicialização e estados de menu, carregamento, jogo, pausa, morte e créditos |
| World / Rooms | Salas, conexões, portais e estados persistentes |
| Player / Movement | Locomoção, colisão e travessias |
| Combat / Damage | Golpes, hitboxes, postura, recursos e resolução de dano |
| AI / Encounters | Estados inimigos, permissões de ataque e ondas |
| Camera | Volumes, trilhos, enquadramento e proteção de leitura |
| Animation | Mistura de clipes e eventos sincronizados |
| Echo | Registro limitado de trajetória e golpe, reprodução e validação de superfícies |
| Assets | Manifestos, fila, prioridade, cache e descarte |
| UI / Input / Audio | Apresentação, mapeamento de comandos e som |
| Save | Dados versionados, validação, backup e migração |
| Debug | Telemetria local e ferramentas de inspeção |

Configurações de golpes, inimigos, salas e melhorias ficam em dados identificados por IDs estáveis. Um golpe declara duração, custo, janelas de cancelamento, eventos de hitbox, dano e efeito. Uma sala declara entradas, saídas, checkpoint, recursos, ondas e flags de puzzle. Evitar colocar toda a campanha em um arquivo de condicionais.

Modelos e animações usam glTF/GLB carregados com GLTFLoader; avaliar KTX2 para texturas e compressão de malha conforme o pipeline. O carregador oficial oferece integrações para esses formatos. A estratégia do projeto é validar visual, tamanho e custo de decodificação em um trecho real antes de converter todo o acervo.

Referência técnica primária: [documentação oficial do GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html). A referência sustenta a escolha de carregamento; os orçamentos e decisões seguintes são metas próprias do projeto.

## 16. Streaming, reaproveitamento e desempenho

O mapa é dividido em salas e setores visuais. Manter a sala atual, a anterior quando necessária e a próxima rota provável. Portas, elevadores e corredores oferecem momentos de transição; quando os recursos essenciais não estiverem prontos, mostrar carregamento com progresso real ou estado indeterminado, sem liberar queda no vazio.

Priorizar colisões, controlador, inimigos necessários e objetos de puzzle; depois acabamento e áudio secundário. A direção de movimento e o destino da câmera orientam a pré-carga. Dependências compartilhadas têm contagem de referências. Uma cache LRU remove apenas recursos sem referências ativas, com teto inicial de 256 MB estimados para itens inativos; a memória total precisa de medição separada.

Distribuir instanciação e envio de recursos à GPU em tarefas pequenas, com meta inicial de até 2 ms por quadro para trabalho incremental. Downloads assíncronos não garantem ausência de travamento: decodificação, criação de materiais e preparação gráfica também precisam ser medidos. Preparar materiais de combate durante carregamentos protegidos e conferir o primeiro uso de cada efeito.

Aplicar frustum culling, limites de distância para decoração e LOD em estruturas. Não remover colisões e gatilhos necessários ao jogador. Objetos estáticos repetidos podem ser instanciados; animações esqueléticas exigem solução específica e não entram automaticamente no mesmo lote. Fazer culling de salas com base em conexões conhecidas antes de considerar oclusão dinâmica mais cara.

Usar iluminação pré-calculada onde adequado, poucas luzes móveis e sombras limitadas à área útil. Reutilizar partículas, projéteis, marcadores e efeitos por pools. Descartar geometria, material, textura e recursos auxiliares somente após verificar referências; remover um objeto da cena não é um plano completo de liberação de memória.

| Métrica | Meta inicial no perfil Médio |
|---|---|
| Hardware de referência | GTX 1050, CPU de quatro núcleos e 8 GB de RAM, configuração exata registrada nos testes |
| Resolução | 1920×1080 de saída, com escala interna ajustável |
| Fluidez | Buscar 60 fps; modo de 30 fps estável disponível |
| Tempo de quadro | p95 até 20 ms e p99 até 33,3 ms em percurso de referência após aquecimento |
| Chamadas de desenho | Até 200 no cenário típico, incluindo passes; investigar picos acima de 300 |
| Triângulos enviados | Aproximadamente 500 mil por quadro, incluindo passes; ajuste por medição |
| Texturas | Atlas de 1K como base; 2K reservado a elementos de destaque |
| Transferência inicial | Até 25 MB comprimidos para menu e prólogo jogável |
| Recursos por capítulo | Buscar 30–60 MB comprimidos adicionais, com compartilhamento entre capítulos |
| Memória | Teto operacional provisório de 700 MB para heap e 512 MB estimados de recursos gráficos; validar separadamente |

Esses tetos não asseguram desempenho sozinhos e não devem ser somados como se fossem toda a memória do processo. Registrar navegador, sistema, drivers, resolução, aquecimento e percurso. Não prometer 60 fps antes da medição.

Perfis Baixo, Médio e Alto alteram resolução interna, sombras, partículas, distância de decoração e efeitos. Nunca alteram colisões, quantidade de inimigos obrigatórios, avisos de ataques ou solução de puzzles. Uma sessão de 60 minutos e várias trocas de capítulo devem verificar crescimento de memória e picos recorrentes.

## 17. Salvamento e recuperação

Três slots e um autosave por slot, com cópia anterior válida. Persistir capítulo, checkpoint, melhorias, recursos confirmados, colecionáveis, flags de puzzle e opções. Não salvar referências a objetos Three.js ou uma fotografia completa da simulação.

Usar armazenamento local estruturado com versão de esquema. Validar campos, IDs e limites antes de carregar. Gravar a nova versão sem destruir a última válida; em falha de quota ou indisponibilidade, informar que o progresso não foi salvo e permitir exportação manual do save. Importação valida estrutura antes de substituir qualquer slot.

Ao morrer, reconstruir o encontro a partir do checkpoint, restaurando jogador, ondas e puzzles de forma consistente. Ao mudar de aba, pausar; ao retornar, não executar todo o tempo acumulado. Se houver perda do contexto gráfico, oferecer recuperação ou recarga com o último checkpoint confirmado.

## 18. Conteúdo e pipeline de produção

Lista mínima: 1 protagonista; 5 personagens narrativos contando presenças por voz ou projeção; 8 bases de inimigos; 2 variantes de elite; 6 chefes; 2 armas; 3 poderes; 6 kits de ambiente; 12 puzzles; 18 arenas; 12 desvios; 18 memórias; 12 selos de vigor. Os 2 minichefes reutilizam bases e não adicionam famílias de modelo.

Um asset passa por conceito, bloco simples, validação em jogo, modelo final, UV, material, colisão, LOD quando necessário, animação, exportação e medição. Identificar autoria e licença de cada recurso. A arte final só começa depois de escala, câmera e alcance de combate aprovados no bloco simples.

Cada sala deve ter: objetivo legível, entrada e saída, câmera configurada, colisões, iluminação, dados de encontro ou puzzle, checkpoint quando aplicável, manifesto de recursos e um percurso de teste. O mesmo checklist vale para salas visualmente pequenas.

## 19. Plano de execução por entregas

Não há prazo fechado sem equipe e avaliação do acervo. Trata-se de um projeto de vários meses para equipe pequena; um desenvolvedor solo deve validar primeiro a fatia jogável e rever o volume de chefes e animações antes de assumir toda a campanha.

| Entrega | Trabalho | Condição para avançar |
|---|---|---|
| CP01 — Fundação | Cena, entrada, movimento, colisão, pausa e câmera | Percurso simples sem atravessar paredes ou inverter controles |
| CP02 — Combate | Elos, defesa, esquiva, dano, 2 inimigos e uma arena | Dez minutos jogáveis com feedback claro e sem dano duplicado |
| CP03 — Fatia jogável | 15–20 minutos do porto, puzzle, progressão e primeiro chefe simplificado | Jogadores externos entendem o ciclo e o desempenho cabe na referência |
| CP04 — Sistemas completos | Martelo, 3 poderes, saves, streaming e ferramentas | Poderes funcionam em combate e exploração; morte e recarga são consistentes |
| CP05 — Campanha em bloco | Todos os capítulos e chefes com arte provisória | Início, meio e fim jogáveis sem comandos de desenvolvedor |
| CP06 — Arte e som | Kits finais, animações, música, efeitos e interface | Conteúdo final substitui blocos sem ultrapassar orçamento medido |
| CP07 — Beta | Balanceamento, acessibilidade, dispositivos e sessões longas | Sem bloqueadores; problemas relevantes têm reprodução e prioridade |
| CP08 — Lançamento | Correções, build estática, créditos e documentação | Campanha completa validada, saves compatíveis e publicação verificável |

O corte de escopo, se necessário, começa por variantes cosméticas, cenas longas e desvios extras. Não remover defesa funcional, checkpoints confiáveis ou legibilidade para manter quantidade de conteúdo. Uma alternativa é lançar campanha menor e concluída com três capítulos redesenhados, com aprovação de novo escopo.

## 20. Testes e critérios de conclusão

Testes automatizados devem cobrir regras que geram falhas difíceis: um golpe não atingir duas vezes o mesmo alvo; recursos não ficarem negativos; compra exigir saldo; salvar e carregar preservar progresso; migração manter saves; conclusão de ondas liberar portas; puzzles sempre poderem ser reiniciados; pausa congelar temporizadores.

Validação manual cobre sensação de impacto, leitura dos avisos, transições de câmera, plataformas, enquadramento de chefes, remapeamento e qualidade sonora. Testar teclado e controle, perda de foco, redimensionamento, tela cheia, conexão lenta, falha de recurso e armazenamento indisponível.

Em cada capítulo, concluir uma vez pela rota principal e outra com todos os desvios; morrer em cada fase de chefe; recarregar depois de cada puzzle; retroceder entre salas; revisitar capítulo e obter coletável ausente. Na arena mais pesada, medir tempo de quadro e memória depois de aquecido e após repetidas mortes.

Primeiro teste externo: pelo menos cinco jogadores que não conheçam o documento. Metas iniciais: quatro de cinco concluem o tutorial sem instrução verbal; todos encontram o objetivo após uma transição; nenhum fica preso por falta de essência em puzzle. Registrar tempo, mortes, dúvidas e pontos de abandono. Uma amostra pequena orienta revisão e não comprova qualidade geral.

O lançamento exige: campanha e créditos alcançáveis em instalação limpa; nenhum bloqueador conhecido; checkpoints e migração validados; avisos de combate visíveis nos três perfis; controles essenciais remapeáveis; nenhuma ausência de recurso obrigatório; desempenho medido na máquina de referência; créditos e origem dos assets registrados. Uma meta não atendida deve resultar em correção ou ajuste explícito do escopo.

## 21. Riscos e decisões pendentes

**Volume de animações:** maior risco para a qualidade do combate. Prototipar transições e impacto antes da campanha. **Chefes:** seis encontros únicos são caros; construir um completo na fatia jogável para medir o esforço real. **Câmera:** validar cada sala com combate e travessia, não apenas com imagens estáticas. **Memória:** medir descarte e compartilhamento desde CP03. **Repetição:** variar composição e objetivo de arenas em vez de apenas trocar texturas.

Antes da produção de arte, confirmar: número de pessoas e disponibilidade; orçamento de modelos, animações e áudio; nível de violência; idiomas de lançamento; máquina exata de referência. O GDD assume inicialmente português brasileiro, campanha local e PC. Compatibilidade com celular e novas plataformas exige escopo e testes próprios.

## 22. Brief da primeira versão jogável

Construir o trecho do Porto de Namar com uma rota de aproximadamente 15 minutos: entrada nas ruínas, praça de tutorial, depósito com contrapeso, arena de quatro inimigos, desvio com selo, santuário e Vigia simplificado em duas fases. Usar uma arma, um poder, dois inimigos e materiais provisórios compartilhados.

Essa versão precisa demonstrar cinco coisas: o herói é agradável de controlar; os golpes têm impacto e resposta justa; a câmera ajuda a ler o espaço; o poder conecta combate e puzzle; carregar e reiniciar a área não causa falhas ou crescimento contínuo de recursos. Somente depois dessas verificações expandir para os seis capítulos.

A versão 1.2 acrescenta o Retorno do Eco a esse escopo: uma placa de memória no puzzle e uma oportunidade de flanqueamento na arena. Não produzir a campanha inteira antes de validar a utilidade e a compreensão dessa assinatura.

## 23. Identidade própria: Retorno do Eco

### Fantasia e papel narrativo

Os deuses apagam a história para manter o poder; Iram transforma o que acabou de viver em uma presença capaz de agir. O jogador deixa uma ação no mundo e coordena o próximo movimento com ela. Essa relação entre memória, espaço e responsabilidade é a identidade central de Revennent.

A projeção parece uma escultura incompleta de sal e luz, atravessada por linhas que se fecham durante o ataque. Não é um companheiro autônomo. Não escolhe alvos, não busca rotas e não constitui um segundo personagem permanente.

### Fluxo de uso

1. Pressionar T ou LT inicia uma gravação de 2 s. Iram continua totalmente controlável; o chão marca a origem.
2. Ao fim dos 2 s, a memória fica pronta por até 15 s. Uma segunda pressão durante a gravação não a interrompe; o HUD informa o tempo restante.
3. Pressionar novamente projeta um Eco na origem. Ele percorre a trajetória registrada durante 2 s, repete um golpe elegível e permanece na pose final por até 3 s.
4. Iram continua agindo durante toda a reprodução. Apenas um Eco pode existir. A recarga de 12 s começa na projeção, e uma nova gravação só é liberada depois do fim da recarga e da projeção.
5. Memória não usada expira sem recarga. Morte, troca de sala, cena ou checkpoint removem gravação e projeção; pausar congela os temporizadores.

O sistema não consome Essência nem moeda. O ganho é posição, postura e sincronização, sem obrigar o jogador a acumular recursos consumíveis para atravessar uma porta.

### Regras de combate e limites

Registrar posição, orientação e estados visuais a 20 amostras por segundo, com interpolação na reprodução. São aproximadamente 40 amostras por uso; medir custo no protótipo. Registrar apenas o primeiro golpe leve ou pesado iniciado e efetivamente ativado durante a janela. Uma gravação sem golpe ainda pode ser usada para ocupar uma placa de memória.

O golpe do Eco aplica 35% do dano de vida e 50% do dano de postura do golpe registrado, considerando o equipamento no momento da gravação e excluindo bônus de Fúria. Ele só acerta alvos presentes na posição do golpe durante a reprodução; não persegue o alvo original. Cada alvo recebe no máximo um acerto por projeção.

Não copiar poderes, projéteis, execuções, itens, recompensas, compras, dano recebido, cura ou criação de outro Eco. O Eco não gera recursos, não aciona execuções e não aumenta pontuação de estilo por conta própria. Destruir inimigos por meio dele mantém a recompensa normal de morte, concedida uma única vez pelo sistema de combate.

A projeção não recebe ataques nem bloqueia movimento; adversários continuam mirando Iram. Sua vantagem é um ataque de outro ângulo. Contra uma Sentinela, por exemplo, o jogador grava um golpe frontal, circula e projeta: o adversário precisa orientar a defesa para uma direção, deixando a outra exposta. O escudo continua sendo verificado no instante do impacto.

A trajetória usa colisão simplificada contra o cenário atual. Se uma porta fechar, o Eco para antes dela e cancela golpes posteriores que atravessariam a barreira. Não reproduzir caminhos sobre plataformas móveis, superfícies destruíveis ou travessias especiais na versão inicial; mostrar o estado indisponível antes de gravar. Superfícies válidas devem ocupar a maior parte das arenas normais.

### Puzzles de memória

Somente placas de memória, identificadas por dois arcos interrompidos, reconhecem o peso da projeção. Alavancas comuns, baús e pessoas não interagem com ela. Isso evita a expectativa de que o Eco possa repetir qualquer ação do jogo.

Exemplo introdutório: uma placa abre uma grade a 6 m. O jogador grava dois segundos parado sobre a placa, caminha até a grade e projeta. A repetição mais a pose final mantêm a abertura por até 5 s. Ao cruzar, um trinco definitivo prende a grade aberta e cria um atalho. Se falhar, a placa e a rota de volta continuam acessíveis.

Pedestais próprios de puzzles eliminam a recarga enquanto Iram está fora de combate. O jogador não precisa aguardar 12 s a cada tentativa. A assistência pode manter a grade aberta depois da primeira reprodução correta. Nunca exigir colocar dois Ecos ao mesmo tempo.

### Curva de ensino

| Capítulo | Aplicação principal | Aprendizado |
|---|---|---|
| Porto | Placa segura e Sentinela de tutorial | Separar a posição do herói da ação gravada |
| Jardim | Manter emissor aberto enquanto acende braseiro | Coordenar Eco com um poder |
| Forja | Prender mecanismo enquanto usa martelo | Preparar posição antes de agir |
| Arquivo | Trajeto entre plataformas estáveis e placa revelada | Ler superfícies válidas e tempo disponível |
| Fortaleza | Abrir janela de flanco contra formação defensiva | Usar a assinatura sob pressão |
| Coração | Sustentar receptor enquanto interrompe conduto | Combinar sistemas já aprendidos |

Chefes oferecem oportunidades de Eco, mas nenhum depende exclusivamente do dano da projeção. Bloqueios obrigatórios de memória ficam em puzzles com reinício e recarga contextual. Melhorias futuras não podem aumentar o número de projeções sem nova avaliação de legibilidade e desempenho.

## 24. Mapas esquemáticos das fases

Os desenhos representam conexões de salas, desvios e retornos; não são plantas em escala ou níveis 3D finalizados. A orientação gráfica não representa norte. As dimensões abaixo orientam o bloco simples e serão ajustadas depois dos testes de câmera, velocidade e alcance.

Legenda: **A** arena obrigatória; **P** puzzle principal; **S** segredo/desvio; **CP** checkpoint; **B** chefe. Linhas contínuas indicam passagem principal; pontilhadas indicam desvio ou atalho com condição escrita. Caminhos de segredo permitem retorno ao mesmo ponto. Cada capítulo mantém três arenas, dois puzzles e dois desvios; corredores menores estão agregados aos nós.

Checkpoints CP0, CP1, CP2 e CP3 ficam respectivamente na entrada, após o primeiro puzzle, após o segundo e antes do chefe. CP3 é santuário de restauração e melhoria; os demais salvam progresso sem restaurar recursos. Derrotar o chefe cria um save de conclusão. Morrer em uma arena não ressuscita inimigos de salas já confirmadas por checkpoint.

### 24.1 Porto de Namar

```mermaid
flowchart TD
 E["CP0: cais de chegada"] --> A1["A1: praça inundada"]
 A1 --> P1["P1: depósito e placa de Eco"]
 P1 --> C1["CP1: passarela elevada"]
 C1 --> A2["A2: mercado dos afogados"]
 A2 --> P2["P2: duas comportas"]
 P2 --> C2["CP2: casa de bombas"]
 C2 --> A3["A3: pátio do farol"]
 A3 --> C3["CP3: santuário do farol"]
 C3 --> B["B: Vigia das Marés"]
 P1 -. "parede rachada" .-> S1["S1: porão de sal"]
 S1 -. "retorno" .-> P1
 P2 -. "água drenada" .-> S2["S2: canal esquecido"]
 S2 -. "escada de volta" .-> C2
 C2 -. "trinco liberado" .-> C1
```

| Espaço | Dimensão inicial e enquadramento | Conteúdo e condição |
|---|---|---|
| Praça, mercado e pátio | 18×18, 22×18 e 24×20 m; câmera elevada | A1 ensina defesa; A2 mistura corpo a corpo e distância; A3 ensina flanco com Eco |
| Depósito | 12×16 m; câmera lateral ampla | Contrapeso cria passarela; placa ensina Eco sem perigo |
| Comportas | 18×22 m; vista dos dois canais | Abrir primeiro reduz corrente; abrir segundo alimenta elevador |
| Segredos | Porão e canal, 8×10 m cada | Selo de vigor e memória; sem poder de capítulo futuro |
| Arena do Vigia | 32×24 m, três faixas de cais | Faixa central permanece segura na transição; farol visível atrás |

O Eco é recebido no depósito depois dos Elos; o Elo de Atração é liberado antes das comportas. O atalho CP2–CP1 permite recuperar os dois segredos antes do chefe.

### 24.2 Jardins funerários

```mermaid
flowchart TD
 E["CP0: portão das lápides"] --> A1["A1: alameda dos nomes"]
 A1 --> P1["P1: braseiros e raízes"]
 P1 --> C1["CP1: capela aberta"]
 C1 --> A2["A2: jardim dos mastins"]
 A2 --> P2["P2: emissor e placa de Eco"]
 P2 --> C2["CP2: cisterna drenada"]
 C2 --> A3["A3: anel funerário"]
 A3 --> C3["CP3: santuário da seiva"]
 C3 --> B["B: Mãe das Raízes"]
 P1 -. "raiz queimada" .-> S1["S1: cripta lateral"]
 S1 -. "retorno" .-> P1
 P2 -. "emissor alinhado" .-> S2["S2: pomar petrificado"]
 S2 -. "retorno" .-> C2
 C2 -. "porta destrancada" .-> C1
```

Alamedas de 6–8 m de largura conduzem a arenas de 20×20, 24×18 e 24×24 m. P1 ocupa 16×18 m e concede o Pulso de Cinzas em um braseiro protegido antes da primeira raiz obrigatória. P2 ocupa 18×18 m: o Eco mantém uma placa enquanto Iram alinha o emissor. S1 oferece selo de vigor; S2, memória. O chefe usa círculo de 30 m de diâmetro, com quatro braseiros nas bordas e centro permanentemente transitável. A câmera preserva a visão de pelo menos duas saídas de cada zona perigosa.

### 24.3 Forjas suspensas

```mermaid
flowchart TD
 E["CP0: elevador inferior"] --> A1["A1: doca de minério"]
 A1 --> P1["P1: contrapesos da oficina"]
 P1 --> C1["CP1: oficina do martelo"]
 C1 --> A2["A2: Carcereiro Primaz"]
 A2 --> P2["P2: válvulas e trava de Eco"]
 P2 --> C2["CP2: passarela refrigerada"]
 C2 --> A3["A3: esteiras cruzadas"]
 A3 --> C3["CP3: santuário da bigorna"]
 C3 --> B["B: Ferreiro sem Rosto"]
 C1 -. "selo quebrado" .-> S1["S1: arsenal abandonado"]
 S1 -. "retorno" .-> C1
 P2 -. "vapor desligado" .-> S2["S2: galeria dos moldes"]
 S2 -. "escada de serviço" .-> C2
 C2 -. "elevador liberado" .-> C1
```

As arenas medem 22×18, 20×20 e 26×20 m, conectadas por pontes de 5 m de largura. O martelo é obtido ao concluir P1, antes de A2 e do selo de S1. P1 ocupa 16×20 m e usa pesos estáticos; P2, 20×20 m, oferece piso fixo para gravação e válvulas de vapor claramente separadas. S1 contém selo de vigor e S2 uma memória. A arena do chefe mede 30×30 m; as esteiras não atravessam os pontos seguros de preparação do Eco. O abismo é cenário: quedas retornam ao apoio seguro.

### 24.4 Arquivo inferior

```mermaid
flowchart TD
 E["CP0: cais do arquivo"] --> A1["A1: vestíbulo partido"]
 A1 --> P1["P1: lentes de memória"]
 P1 --> C1["CP1: sala de Sira"]
 C1 --> A2["A2: corredores espelhados"]
 A2 --> P2["P2: prisma e contrapeso"]
 P2 --> C2["CP2: comporta de Nara"]
 C2 --> A3["A3: fuga pelo dique"]
 A3 --> C3["CP3: santuário do espelho"]
 C3 --> B["B: Leviatã de Vidro"]
 P1 -. "Véu revela apoio" .-> S1["S1: sala sem nome"]
 S1 -. "retorno" .-> C1
 P2 -. "passarela estabilizada" .-> S2["S2: observatório submerso"]
 S2 -. "retorno" .-> C2
 C2 -. "escada antes da fuga" .-> C1
```

Arenas de 20×18, 22×22 e 28×18 m; a última termina em fuga curta depois da onda, sem novos inimigos durante a passagem estreita. O Véu é obtido no início de P1, em pedestal protegido, antes de qualquer apoio espectral obrigatório. P1 e P2 ocupam 18×18 e 22×20 m; plataformas reveladas usadas pelo Eco devem ser estabilizadas antes da gravação. S1 guarda selo; S2, memória. O chefe usa três ilhas fixas de 12×12 m em um espaço visual de 45×30 m; o dorso conecta ilhas apenas durante travessias programadas. A3 só fecha a volta depois de um aviso explícito; o menu de capítulos recupera segredos perdidos.

### 24.5 Fortaleza vertical

```mermaid
flowchart TD
 E["CP0: base da escadaria"] --> H["CP1: pátio dos três selos"]
 H --> A1["A1 e selo: ala da guarda"]
 H --> P1["P1: espelhos da ala leste"]
 P1 --> A2["A2 e selo: ala das cinzas"]
 H --> P2["P2: portão de duas presenças"]
 P2 --> A3["A3 e selo: Tecelã do Eclipse"]
 A1 --> G["CP2: três selos desligados"]
 A2 --> G
 A3 --> G
 G --> C3["CP3: santuário do juramento"]
 C3 --> B["B: Arconte Veyr"]
 A1 -. "escada lateral" .-> S1["S1: alojamento selado"]
 S1 -. "retorno" .-> H
 P1 -. "espelho secundário" .-> S2["S2: arquivo do mentor"]
 S2 -. "retorno" .-> H
 A1 -. "atalho aberto" .-> H
 A2 -. "atalho aberto" .-> H
 A3 -. "atalho aberto" .-> H
```

As três alas são acessíveis desde CP1 e concluídas em qualquer ordem. CP2 só ativa quando as três flags de selo são verdadeiras; chegar após uma ou duas alas não abre a passagem. Cada selo salva sua própria conclusão no CP1 ao retornar ao pátio. Isso impede perder duas alas ao morrer na terceira.

Pátio de 24×24 m, alas de 18×24 m, duas salas de puzzle de 16×18 m e arena de Veyr de 24×24 m. S1 oferece selo; S2, memória sobre o mentor. Visores mostram a cor e o símbolo de cada selo desligado, sem depender de ordem. A escadaria sugere grande altura, mas utiliza apenas setores locais carregados.

### 24.6 Interior do Coração

```mermaid
flowchart TD
 E["CP0: entrada da máquina"] --> A1["A1: câmara dos ecos"]
 A1 --> P1["P1: receptor de duas presenças"]
 P1 --> C1["CP1: galeria das vozes"]
 C1 --> A2["A2: condutos partidos"]
 A2 --> P2["P2: três circuitos de poder"]
 P2 --> C2["CP2: ponte das memórias"]
 C2 --> A3["A3: guardiões do núcleo"]
 A3 --> C3["CP3: último santuário"]
 C3 --> B["B: Voz do Coração"]
 B --> F["Fuga, Nara e epílogo"]
 P1 -. "placa lateral" .-> S1["S1: memória de Namar"]
 S1 -. "retorno" .-> C1
 P2 -. "conduto estabilizado" .-> S2["S2: jardim preservado"]
 S2 -. "retorno" .-> C2
 C2 -. "ponte estabilizada" .-> C1
```

Arenas de 22×22, 24×24 e 26×22 m; puzzles de 18×20 e 24×20 m; chefe em anel de 36 m de diâmetro com plataforma central fixa. S1 contém selo, S2 uma memória. Os seis selos restantes e as seis memórias restantes do total da campanha ficam na rota principal, um de cada por capítulo; portanto os desvios não concentram toda melhoria permanente.

A fuga final tem três trechos curtos e reinício local; falhar nela não repete o chefe. A conclusão da campanha só substitui o save depois do epílogo. O jogador pode voltar ao capítulo pelo menu.

### Regras comuns de implementação dos mapas

IDs seguem o padrão C01_A01, C01_P01 e C01_CP01. Cada conexão tem estado aberto, fechado por encontro, fechado por puzzle ou atalho liberado. Os gatilhos de save, câmera, streaming e combate são distintos. Não descarregar a sala anterior enquanto uma conexão em uso ainda precisar dela.

Os mapas são a base dos futuros layouts espaciais: o próximo passo de produção é posicionar salas em coordenadas, construir colisões e testar distâncias. Antes de finalizar arte, conferir que todo segredo tem ida e volta, todo bloqueio possui solução disponível e todo chefe pode ser reiniciado no CP3.

## 25. Fichas detalhadas dos chefes

Todos os tempos e danos abaixo são valores iniciais para Guardião. Dano considera vida inicial 100; ajustar após teste sem eliminar avisos. Golpes marcados **aparar** permitem defesa precisa; golpes **esquivar** são imparáveis. Ícone de ruptura, som e postura corporal diferenciam os tipos. O ponto final de uma perseguição é fixado pelo menos 0,3 s antes do impacto; ataques não corrigem instantaneamente a mira para perseguir uma esquiva bem executada.

As fases usam faixas de vida: F1 de 100% a 70%, F2 de 70% a 35%, F3 de 35% a 0%. Ao cruzar um limiar, terminar o ataque atual antes da transição, com limite de espera de 3 s. Não iniciar transição durante agarrão ou interação do jogador. Dano já aplicado é preservado; excesso de dano pode atravessar um limiar, mas não remover uma sequência indispensável de segurança ou travessia. Qualquer bloqueio temporário de vida é mostrado por escudo visível, nunca por uma barra que para sem explicação.

Transições duram até 4 s, interrompem projéteis hostis e colocam o herói em piso seguro quando a geometria mudar. Não causar dano durante uma mudança forçada de câmera. Padrões não devem gerar duas áreas inevitáveis ao mesmo tempo. O chefe seleciona somente ações compatíveis com a fase e evita repetir o mesmo ataque mais de duas vezes.

### 25.1 Vigia das Marés

Guardião colossal de bronze coberto de sal, preso à fundação do farol. A luta ocupa as três faixas do cais, enquanto o torso distante funciona como cenário animado. Vida inicial proposta: 900. A câmera mostra a mão atacante e a faixa de impacto.

| Ataque | Aviso antes do impacto | Dano e resposta | Janela de punição |
|---|---|---|---|
| Varredura baixa | Braço arrasta água; faixa riscada, 1,1 s | 18; aparar ou esquivar através da passagem do braço | Mão parada por 1,5 s |
| Punho de ancoragem | Punho ergue e corrente fica tensa, 1,3 s | 25; esquivar da área circular | Corrente exposta por 2,5 s |
| Estilhaços de sal | Ombro inclina e três marcas aparecem, 1,2 s | 10 por impacto; sair das marcas, que fixam posição antes de cair | Tronco imóvel por 1 s |
| Onda do cais | Peito ilumina e sino toca duas vezes, 1,6 s | 20; saltar a frente da onda ou usar faixa elevada indicada | Núcleo exposto por 2 s |

F1 alterna varredura e punho. Puxar a corrente com Elo após o punho abre o núcleo por 4 s; a mão também recebe dano reduzido fora dessa abertura. F2 quebra as duas pontas exteriores do cais, preserva a faixa central e adiciona estilhaços. F3 adiciona onda e encadeia no máximo dois ataques, sempre com recuperação final de 2 s.

O Eco pode repetir um golpe na mão enquanto Iram se reposiciona para puxar a corrente; não pode permanecer em uma seção de piso removida. Ao zerar a vida, uma única interação solta o contrapeso do farol. Falha repõe a janela sem nova fase de combate. Recompensa: 200 fragmentos e acesso aos jardins.

### 25.2 Mãe das Raízes

Entidade funerária com corpo de tronco e fragmentos de máscaras nas raízes, sem aparência de árvore humana comum. Vida proposta: 1.100. Quatro braseiros limitam sua proteção; o centro da arena nunca fecha completamente.

| Ataque | Aviso antes do impacto | Dano e resposta | Janela de punição |
|---|---|---|---|
| Lança de raiz | Sulco cresce no piso, 1 s | 18; esquivar lateralmente | Raiz presa por 1,5 s |
| Abraço funerário | Dois arcos convergem e há estalo grave, 1,5 s | 25; sair pelo corredor entre os arcos | Tronco inclinado por 2,5 s |
| Semeadura de cinzas | Copa contrai e mostra três círculos, 1,4 s | 12; abandonar círculos antes da germinação | Sem ataque direto por 2 s |
| Chamado dos mastins | Máscaras cantam e duas covas brilham, 2 s | Convoca até 2 mastins; nunca mais de 2 vivos | Braseiros ficam acessíveis por 3 s |

F1 apresenta lança e semeadura. Acender dois braseiros com Pulso remove a proteção por 6 s. F2 apaga braseiros uma única vez na transição, adiciona mastins e abraço. Mastins não atacam durante a preparação do abraço. F3 bloqueia dois setores alternados com raízes e mantém um caminho contínuo até dois braseiros.

Uma placa de memória sustenta um braseiro aceso enquanto Iram ativa outro, mas também é possível acendê-los em sequência pela rota curta. A proteção dura no máximo 20 s por ciclo; depois a entidade realiza um ataque que expõe o núcleo por 3 s, evitando impasse por falta de Essência. Interações de braseiro seguem a regra contextual gratuita. Ao morrer, as raízes viram uma ponte estática. Recompensa: 200 fragmentos e mapa das forjas.

### 25.3 Ferreiro sem Rosto

Construto de metal com tórax de forno e máscara lisa; sua ferramenta foi fundida ao braço. Vida proposta: 1.300. Três bigornas indestrutíveis definem pontos de ruptura.

| Ataque | Aviso antes do impacto | Dano e resposta | Janela de punição |
|---|---|---|---|
| Duas marteladas | Cotovelo recua e metal tilinta, 0,8 s para cada golpe | 16 por golpe; aparar ou esquivar duas vezes | 1,8 s após o segundo |
| Queda da bigorna | Cabeça do martelo fica branca e sombra amplia, 1,6 s | 30; esquivar; sobre uma bigorna, rompe armadura | Núcleo aberto por 4 s |
| Sopro de fornalha | Tórax abre e linha de ventilação acende, 1,4 s | 8 por pulso, máximo 3; sair do cone | Flanco livre por 2,5 s |
| Jato de vapor | Tubos apitam e grelha pisca, 1,2 s | 15; mudar de faixa de piso | 1,5 s antes da ação seguinte |

F1 usa marteladas e queda. O jogador atrai a queda para uma bigorna; golpe de martelo de Iram amplia dano de postura na abertura. F2 liga uma esteira por vez e introduz vapor. F3 abre permanentemente a armadura, adiciona sopro e alterna duas faixas de perigo, sempre deixando piso fixo suficiente.

O Eco não grava trajetórias nas esteiras; três bases de pedra permitem prepará-lo com segurança. Ele pode atingir o flanco enquanto Iram se defende das marteladas. Não exigir Eco para atrair o chefe, pois a projeção não altera sua mira. Recompensa: 200 fragmentos e elevador para o arquivo.

### 25.4 Leviatã de Vidro

Serpente segmentada de vidro opaco, com memórias em seu interior. Vida proposta: 1.400. Três pontos de emergência e três ilhas fixas limitam a simulação. A parte visível do dorso tem colisão apenas na travessia autorizada.

| Ataque | Aviso antes do impacto | Dano e resposta | Janela de punição |
|---|---|---|---|
| Mordida de espelho | Cabeça recua e mandíbula abre, 1,2 s | 24; esquivar lateralmente | Presas presas no cais por 2,5 s |
| Lâminas de vidro | Placas dorsais vibram e três linhas aparecem, 1,3 s | 14; sair das linhas | Cabeça exposta por 1,5 s |
| Golpe de cauda | Som desloca para a lateral e borda ilumina, 1,5 s | 22; saltar a varredura baixa | Segmento frágil parado por 2 s |
| Olhar refratado | Olho emite feixe fino de mira, 1,8 s | 28; sair do cone após fixação | Olho aberto por 3 s |

F1 usa mordida e lâminas junto à primeira ilha. F2 trava o corpo entre duas torres e inicia uma travessia de até 20 s com apoios revelados pelo Véu contextual; uma queda repete somente a travessia. Ao alcançar a segunda ilha, adiciona cauda. F3 reúne os pontos de emergência ao redor da plataforma central e introduz o olhar, sem travessia nova.

Durante a mordida, a boca é um alvo físico visível; o Véu revela uma fraqueza adicional, mas não é a única forma de causar dano. O Eco só opera nas ilhas estáveis e permite golpear uma presa enquanto Iram evita a próxima linha de vidro. A derrota usa ruptura de um segmento e animação curta. Recompensa: 200 fragmentos e passagem para a fortaleza.

### 25.5 Arconte Veyr

Humanoide alto, protegido por placas cerimoniais abertas em forma de portão. Vida proposta: 1.200, compensada por maior mobilidade. Sua silhueta deve lembrar o antigo uniforme de Iram, com simetria e acabamento que o protagonista perdeu.

| Ataque | Aviso antes do impacto | Dano e resposta | Janela de punição |
|---|---|---|---|
| Juramento triplo | Lâmina toca o escudo, 0,7 s; três movimentos de ritmo fixo | 12 por golpe; aparar ou recuar | 1,5 s depois do terceiro |
| Investida de sentença | Ponta da arma baixa e linha surge, 1,2 s | 24; esquivar lateralmente | Arma presa por 2 s |
| Selo de expulsão | Veyr finca a arma e anel cresce, 1,4 s | 18; sair do anel | Sem guarda lateral por 2 s |
| Corte do falso deus | Placas se abrem e ícone de ruptura aparece, 1,5 s | 28; esquivar, sem aparo | Recuperação de 2,5 s |
| Guarda do mentor | Escudo cobre frente e postura fica imóvel | Não é dano; atacar frontalmente causa recuo curto | Flancos permanecem vulneráveis |

F1 alterna juramento, investida e guarda. F2 rompe duas placas e adiciona selo; duas defesas precisas bem-sucedidas em uma sequência abrem a postura por 3 s. F3 abandona guarda prolongada, adiciona corte e encadeia até duas ações antes de recuperar. Não reagir instantaneamente a toda entrada do jogador; decisões respeitam preparação e compromisso do ataque.

É o teste principal de flanqueamento com Eco. A guarda olha para Iram: gravar de um lado e circular torna possível coordenar ataques de lados opostos. Aparos e punição de investida continuam sendo alternativas completas. Ao fim, Veyr recusa abandonar o Conselho e quebra o próprio selo; a cena abre a máquina sem exigir escolha moral não prevista. Recompensa: 200 fragmentos e acesso ao Coração.

### 25.6 Voz do Coração

Núcleo suspenso dentro de costelas de arquitetura, com fragmentos de rostos que se formam e desfazem. Vida proposta: 1.600. Três condutos identificados por símbolos correspondem aos poderes já aprendidos.

| Ataque | Aviso antes do impacto | Dano e resposta | Janela de punição |
|---|---|---|---|
| Mão das vozes | Costelas apontam e mão se fecha, 1,2 s | 22; esquivar da área | Conduto mais próximo exposto por 3 s |
| Raio de lembrança | Linha fina acompanha e fixa, 1,6 s | 25; sair da linha depois da fixação | Núcleo aberto por 2 s |
| Círculo do esquecimento | Dois anéis avançam com som pulsado, 1,5 s | 16 por anel; saltar ou usar passagem elevada | Intervalo de 1,5 s entre anéis |
| Eco hostil | Silhueta opaca surge com arma erguida, 1,3 s | 18; esquivar do arco marcado | Desaparece após um golpe; não deixa inimigo persistente |
| Contração do núcleo | Centro escurece e piso sinaliza setores, 2 s | 30; entrar no setor seguro visível | Núcleo vulnerável por 5 s |

F1 apresenta mão e raio. Interagir com cada conduto usando o poder contextual correspondente remove um terço do escudo de fase. Os três pontos estão sempre acessíveis e não exigem Essência. F2 desfaz esse escudo definitivamente, introduz círculos e Eco hostil e reduz o número de efeitos decorativos durante os avisos. F3 adiciona contração, com intervalos de 5 s de dano livre ao núcleo após cada ciclo.

Uma placa de memória pode prolongar a abertura do núcleo em 2 s; o jogador escolhe preparar o Eco ou aproveitar imediatamente a janela normal. Ecos hostis têm silhueta sólida e som grave; o Eco aliado usa arcos interrompidos e som ascendente, sem depender só de cor. Não há inimigos comuns na fase final.

A interação de encerramento rompe o vínculo entre Iram e a máquina e segue para a fuga com checkpoint próprio. A recompensa é narrativa e o desbloqueio de seleção de capítulos pós-campanha; os 200 fragmentos normais são creditados no save de conclusão para revisitas.

### Minichefes e recuperação

Carcereiro Primaz: 450 de vida, duas marteladas bloqueáveis com aviso de 0,9 s e investida imparável anunciada por 1,3 s; errar a investida expõe as costas por 2 s. Ao atingir 50%, perde a placa frontal e passa a alternar os dois padrões; não aumenta velocidade.

Tecelã do Eclipse: 500 de vida, marca até dois setores com aviso de 1,4 s e lança projétil aparável anunciado por 1 s. Ao atingir 50%, alterna o setor seguro, mostrado antes de apagar o anterior. O Eco pode manter pressão enquanto Iram muda de setor; não é obrigatório para vencer.

Morrer em chefe reinicia a luta inteira em CP3, com recursos do santuário. Morrer nas travessias internas do Leviatã ou na fuga final usa recuperação local específica. Todos os resets removem projéteis, efeitos, danos pendentes e Ecos; a música e a IA também retornam ao estado correto.

## 26. Referências visuais e guia para arte

Esta seção contém referências descritivas e especificações para concept art; não substitui pranchas ilustradas ou modelos aprovados. A direção usa materiais reconhecíveis — sal cristalizado, bronze oxidado, vidro fosco, tecido naval e pedra erodida — combinados em uma linguagem própria. Evitar reproduzir rostos, tatuagens, roupas, armas ou símbolos da franquia de inspiração.

### Linguagem visual comum

O motivo principal é o **círculo interrompido por dois vãos**, símbolo de uma memória incompleta. Aparece no peitoral de Iram, nas placas de puzzle, nos Elos e nos santuários. O Conselho usa círculos fechados e superfícies simétricas. A cidade usa formas adaptadas, remendadas e assimétricas. Esse contraste deve continuar reconhecível em silhueta e em escala pequena.

| Elemento | Forma e material | Cores de referência | Regra de leitura |
|---|---|---|---|
| Iram | Ombro esquerdo protegido, casaco curto, manoplas volumosas | Tecido #243C42, bronze #8E6745, linho #C5B99D | Silhueta assimétrica, rosto visível e pernas livres |
| Eco aliado | Corpo incompleto, arcos separados, sal e luz fosca | Turquesa #66D9CC e branco #E5EEE7 | Contorno quebrado, sem explosão de brilho |
| Conselho | Placas polidas, círculos fechados, linhas verticais | Marfim #DDD4BD e dourado #B08C42 | Simetria rígida e pontos de fraqueza destacados |
| Perigo | Sulcos, setas e símbolos de ruptura | Âmbar #E9A44C e vermelho #BB4F45 | Sempre acompanhado de forma e aviso sonoro |
| Memórias | Fragmentos suspensos e imagens incompletas | Azul #759EBC e cinza #AAB6BC | Não confundir colecionável com ataque |

Os códigos de cor orientam a arte; contraste e visibilidade precisam ser avaliados nas cenas reais e nos modos de acessibilidade.

### Iram, Nara e armas

**Iram:** adulto de aproximadamente 35 anos, pele morena, cabelo escuro curto com mecha clara e barba curta. Cicatriz discreta na sobrancelha; o traço marcante é um peitoral quebrado em dois arcos, não uma tatuagem. Veste casaco de tecido naval cortado na altura da cintura, faixas utilitárias e botas de travessia. A manopla esquerda contém o foco de memória; a direita está reparada com metal de outra origem. Sua expressão transmite cansaço e atenção, evitando fúria permanente.

Prancha necessária: frente, costas e perfil ortográficos, pose neutra compatível com rig, uma vista de combate e detalhes das mãos. Validar silhueta em preto a 128 px de altura. Articulações dos ombros e cotovelos devem permitir os arcos das armas sem atravessar a roupa.

**Nara:** roupa de trabalho clara com reforços de couro escuro, bolsa de ferramentas, cabelo preso e lente de inspeção na testa. Compartilha com Iram um pequeno fecho de família com círculo aberto. Silhueta compacta e funcional; suas ferramentas comunicam sua função de engenheira.

**Elos de Ressonância:** massas de bronze em forma de meia-lua espessa, com centro vazado e três pequenos segmentos luminosos próximos às manoplas. Quando recolhidas, encaixam no antebraço. Não usar lâminas curvas presas por correntes físicas longas como elemento principal. Traços de ataque devem mostrar a massa da arma e sua trajetória com poucos segmentos.

**Martelo do Limiar:** cabeça assimétrica semelhante a um sino rachado deitado, face principal plana e núcleo de vidro leitoso. Cabo curto extensível apenas na animação de preparação. A rachadura emite luz durante ruptura de postura, com intensidade controlada.

### Silhuetas das criaturas

| Criatura | Aparência proposta | Elemento visível antes de atacar |
|---|---|---|
| Devoto Partido | Manto remendado, máscara quebrada e braços parcialmente cristalizados | Ombro se abre antes da sequência |
| Sentinela de Bronze | Corpo estreito sob escudo alto em forma de portão | Borda do escudo aponta a direção da investida |
| Cantor Vazio | Tórax oco cercado por aros e tecido pendente | Aros convergem antes do disparo |
| Mastim de Sal | Quadrúpede baixo com focinho largo e placas cristalizadas no dorso | Patas dianteiras comprimem antes do salto |
| Tecelã de Cinzas | Corpo encurvado, braços longos e fios de fuligem presos ao solo | Dedos desenham o símbolo da área perigosa |
| Carcereiro | Tronco retangular, pernas curtas e contrapeso preso às costas | Peso traseiro sobe antes da martelada |
| Asa Fendida | Criatura de duas membranas desiguais e cauda de leme | Asas se fecham em ponta antes do mergulho |
| Peregrino Rachado | Figura frágil carregando urna luminosa integrada ao peito | Urna se abre em três placas antes da explosão |

Elites recebem alteração de contorno: Sentinela Real tem dois arcos acima do escudo; Tecelã do Eclipse tem uma coroa de fios rígidos; Carcereiro Primaz tem placa frontal destacável. Isso precisa funcionar mesmo com texturas de baixa resolução.

### Cenários e chefes como referência de composição

| Região | Referência material e composição | Marco de orientação |
|---|---|---|
| Porto | Pedra úmida, madeira salgada, cordas e fachadas inclinadas; vias apontam para cima | Farol com círculo incompleto |
| Jardim | Raízes atravessando lápides verticais e canais cerimoniais | Árvore funerária de copa em anel |
| Forja | Bronze escuro, cerâmica refratária e passarelas industriais | Forno suspenso acima das bigornas |
| Arquivo | Vidro fosco, estantes de pedra e lâminas de água rasas | Lente monumental visível entre salas |
| Fortaleza | Pedra clara, portas gigantes e placas simétricas | Três selos vistos do pátio |
| Coração | Costelas arquitetônicas, condutos e fragmentos de rostos | Núcleo pulsante visível por aberturas |

Para cada chefe, produzir uma vista geral com Iram ao lado para escala, frente e perfil do alvo atingível, quatro poses de aviso e uma prancha de fase. O Vigia precisa comunicar peso; a Mãe, expansão lateral; o Ferreiro, compressão; o Leviatã, curvas longas; Veyr, simetria; a Voz, vazio central. Não depender de adicionar mais partículas para distinguir as fases.

### Entregáveis de arte e aprovação

Antes do capítulo 1 final: prancha de Iram, prancha de armas e Eco, folha com oito silhuetas, estudo do Vigia e quadro de composição do porto. Antes dos demais capítulos: uma composição por região e uma folha de avisos por chefe. Todas começam como rascunhos; a aprovação exige leitura na câmera real, proporção funcional, materiais reutilizáveis e compatibilidade com o orçamento do capítulo.

Estado nesta versão: direção visual escrita concluída; concept art ilustrada, modelagem e validação em jogo pendentes. Não tratar descrições como imagens já produzidas.

## 27. Protocolo de validação do protótipo

### Estado e evidência exigida

**Estado em 0.9.38** — Campanha implementada em formato compacto e coberta por testes de simulação. A validação humana e a medição no hardware de referência permanecem pendentes. Os critérios abaixo são metas de aprovação.

O protótipo de CP03 terá 15–20 minutos, o trecho inicial do porto, dois inimigos, Elos, Elo de Atração, Retorno do Eco, um puzzle, uma arena de stress separada e Vigia simplificado. A validação do chefe completo de três fases ocorrerá antes de CP05. A arena de stress é ferramenta de teste e não aumenta a contagem de arenas da campanha.

Registrar por execução: data, identificador da build/commit, navegador e versão, sistema, CPU, GPU, RAM, resolução, perfil, dispositivo de entrada, estado do cache e passos exatos. Vídeos e logs devem indicar a mesma build. O relatório distingue defeito reproduzido, percepção do participante e hipótese técnica.

### Matriz de aprovação

| Área | Procedimento | Critério inicial | Estado |
|---|---|---|---|
| Dano | Repetir 30 golpes isolados e 10 projeções, com alvo entrando e saindo da hitbox | Nenhum dano duplicado por golpe; valores coincidem com a configuração | Pendente |
| Defesa | Aplicar ataques programados antes, dentro e depois da janela de aparo | Resultado depende do tempo de simulação e corresponde ao aviso | Pendente |
| Independência de fps | Repetir salto, esquiva, golpe e Eco a 30, 60 e 120 fps | Mesma sequência de estados; eventos com diferença de até 1 passo de simulação | Pendente |
| Eco funcional | Testar expiração, recarga, mudança de sala, barreira fechada e morte | Uma projeção no máximo; sem cópia de recursos; sem atravessar barreira | Pendente |
| Eco compreensível | Cinco participantes recebem apenas o tutorial do jogo | Pelo menos 4 de 5 resolvem a placa e explicam a gravação sem ajuda verbal | Pendente |
| Eco em combate | Após tutorial, observar 3 encontros por participante | Pelo menos 3 de 5 tentam flanquear espontaneamente; registrar utilidade percebida | Pendente |
| Câmera | Cruzar 20 vezes cada transição correndo, saltando e em esquiva | Sem inversão involuntária, perda de apoio visível ou parede cobrindo o herói | Pendente |
| Chefe | Testar todos os ataques e as duas fases do Vigia simplificado | Avisos completos; área segura alcançável; morte e reinício consistentes | Pendente |
| Puzzle | Repetir solução, abandono, erro, morte e recarga | Nenhum bloqueio permanente e nenhuma exigência de Essência consumível | Pendente |
| Save | Salvar, recarregar, simular quota cheia e arquivo inválido | Última versão válida preservada e falha informada ao jogador | Pendente |
| Input | Completar trecho com teclado/mouse e com controle, incluindo remapeamento | Todas as ações alcançáveis e ícones corretos, sem comando essencial em conflito | Pendente |

Cinco participantes servem para encontrar problemas e orientar revisão; não demonstram aceitação de todo o público. Se o Eco não for compreendido, revisar primeiro tutorial, feedback e intervalo de gravação antes de expandir conteúdo.

### Desempenho e estabilidade

Na máquina de referência, executar três percursos de 10 minutos após aquecimento no perfil Médio, sem ferramentas de desenvolvimento abertas durante a captura de tempo de quadro. Medir separadamente primeira carga com cache vazio e revisita com cache preparado. Para investigar memória, usar uma execução própria com ferramentas adequadas e registrar as limitações das estimativas de GPU.

Metas de aceitação do percurso: mediana de tempo de quadro até 16,7 ms, p95 até 20 ms e p99 até 33,3 ms. Não chamar isso de 60 fps fixos; se o resultado falhar, ajustar perfil ou cenário e repetir. O modo opcional de 30 fps usa orçamento próprio e não substitui silenciosamente a meta do Médio.

Executar 20 ciclos idênticos de entrada e saída das salas e 20 mortes no chefe. Após aquecimento, contagens de geometrias, texturas, materiais rastreados e instâncias de Eco precisam retornar ao patamar esperado. Investigar crescimento monotônico de heap; coleta automática pode provocar oscilações e uma única leitura não comprova vazamento.

Em sessão de 60 minutos, alternar exploração, combate, pausa e reinício. Nenhuma falha, save perdido ou bloqueio de entrada é aceitável. Registrar picos de quadro acima de 100 ms e sua causa; excluir telas de carregamento apenas se estiverem marcadas explicitamente no relatório. Pré-carga não pode liberar sala sem chão, inimigo ou objeto essencial.

### Relatório e decisão de produção

| Campo do relatório | Preenchimento obrigatório |
|---|---|
| Build e configuração | Identificador real e máquina usada |
| Resultado | Aprovado, reprovado ou não executado, por item |
| Evidência | Vídeo, log ou registro manual rastreável |
| Defeito | Reprodução, frequência, gravidade e impacto |
| Correção | Alteração realizada e build de reteste |
| Conclusão | Avançar, repetir testes ou reduzir escopo |

CP03 só é aprovado se não houver bloqueador, o Eco puder ser entendido, o percurso tiver combate e câmera funcionais, e a medição de desempenho estiver registrada. Falha em qualquer uma dessas condições bloqueia produção de arte e chefes em massa. Nesta revisão, todos os campos de resultado permanecem **não executados**.


## Registro de implementação

0.9.7 · Remapeamento de 15 ações de jogo no teclado, persistência local e créditos no menu e no encerramento. A medição na GTX 1050 e a avaliação externa da seção 20 permanecem pendentes.

0.9.8 · Circuito dos seis na pausa. As arenas são carregadas uma por vez e usam uma cópia do arsenal. O resultado não concede recursos da campanha.

0.9.9 · Dueto recompensa a sincronização do Retorno do Eco com os Elos ou o Martelo. A janela de 280 ms usa o relógio de simulação. O aviso combina texto, acorde e luz ciano. O modo sem tremor dispensa o clarão.

0.9.10 · Pausa → Desempenho mostra mediana, p95, p99, pico e contagem acima de 100 ms. Histograma de 0,1 ms com saturação a partir de 1 s e pico independente. O painel não mede memória em bytes. Validação externa e percurso de referência ainda pendentes.

0.9.11 · Praça em duas ondas com checkpoint antes e depois do sentinela. No Mercado, o cantor se junta aos três devotos e ao escudeiro que guarda a armadura. Ele usa o mesmo aviso de 1,12 s e o mesmo disparo dos Jardins. A alavanca oeste cancela a gravação e reabre a comporta antes da solução. Os dois novos inimigos rendem, uma única vez, 40 e 32 fragmentos respectivamente. Saves antigos que já passaram do Mercado conservam os saldos.

0.9.12 · Três dificuldades conforme a seção 13. O Abismo conserva os avisos e reduz em 25% a regeneração passiva de essência. A ajuda de 30% é opcional e vale para uma tentativa no encontro em que ocorreram três derrotas. Treinos e visitas não entram na contagem. A bênção e o selo do Porto são transferidos juntos, sem misturar o estado da partida em andamento com o de um save anterior.

0.9.13 · Pistas opcionais aos 90 e 180 s em 11 encontros com mecanismos nos seis capítulos. O acompanhamento é local à tentativa. O teste automatizado de resistência cobre 216 mil passos de lógica a 60 Hz, com reinícios de treino e duelos. Não mede memória gráfica nem substitui uma sessão real de 60 minutos. A versão 0.9.12 passou nos 246 testes de CI. No navegador, o save do Porto foi retomado na segunda onda após derrota e a entrada do depósito foi alcançada. A amostra de 270 quadros da versão 0.9.10 no cais a 1280 × 720 teve mediana de 16,7 ms, p95 de 17,0 e p99 de 17,1. Trata-se de uma observação curta fora da configuração de referência.

0.9.14 · As 18 memórias e os 12 selos de coleção compartilham os 30 vasos e caixas já presentes nos capítulos. O mapa identifica cada conteúdo. O leitor de memórias preserva a ordem narrativa, inclusive após revisitas. Os selos de coleção concedem quatro aumentos permanentes de 10 de vida, cumulativos com as bênçãos e recompensas de fase existentes. A migração usa os identificadores persistentes dos objetos, sem pagamento retroativo de moeda.

0.9.15 · Os 30 objetos com memórias ou selos possuem visitas de recuperação pelo mapa. Apenas trechos anteriores ao checkpoint daquele capítulo ficam disponíveis. Durante a visita, somente o alvo selecionado recebe golpes. O retorno restaura a mesma instância da campanha. A visita não substitui checkpoints nem inicia combates.

0.9.16 · O mapa permite revisitar 13 desvios em trechos já percorridos, além dos 30 recipientes. Quatro baús, dois desvios do Arquivo e sete achados de história usam o cenário da própria fase. A recuperação dos sete atualiza somente a escolha ou o item correspondente no save daquele capítulo. O retorno limpa os avisos da visita e restaura a localização original.

0.9.17 · A Guarda do Espelho completa os três confrontos do Pátio. No Coração, a defesa do receptor e a resistência na galeria antecedem os guardiões da ponte. A saída abre quando o combate termina. Nos dois novos encontros, o save distingue mecanismo ativado de arena vencida. Saves antigos preservam a passagem liberada.

O teste contínuo do perfil Guardião parte do arsenal vazio, obtém a bênção de força, compra os dois níveis do martelo com o saldo da campanha e termina com 2.768 fragmentos. Os 416,3 segundos simulados cobrem 40 áreas, 18 arenas e seis chefes até o epílogo, sem editar a vida ou a posição dos atores. O teste representa as confirmações de menu por chamadas de jogo e exclui renderização e leitura de textos. A campanha permanece condensada em relação às estimativas da seção 9. A duração humana não foi medida.


## 0.9.18 — Gráficos médios e limite de quadros

Em Opções, alterne entre Detalhados, Médios e Leves. Médios preserva a geometria completa com sombras projetadas e até 921.600 pixels internos. Em uma tela 1920 × 1080 isso equivale a 1280 × 720 antes do ajuste automático. O limite opcional de 30 FPS atua no desenho da partida e preserva a simulação. A resolução automática reduz a escala após duas janelas abaixo de 27 FPS em WebGL com limite ativo. A validação em GTX 1050 continua pendente.


## 0.9.19 — Relatório de desempenho

O [laboratório](../tests/desempenho.html) aceita os três perfis e oferece um relatório local ao terminar ou interromper a sessão. O jogo reinicia a medição ao trocar de perfil, limite ou resolução automática. A pausa mostra o intervalo de 33,3 ms quando o limite de 30 FPS está ativo.

## 0.9.20 — Armas elementais

A Forja libera a carga elemental ao evoluir cada arma ao nível II. A carga normal aos 0,7 s e a liberação automática aos 1,4 s continuam disponíveis. Aos 1,1 s, o dano direto recebe um multiplicador de 1,15 sobre a carga normal. A projeção do Eco preserva o golpe carregado sem repetir o elemento.

O Arco da Tempestade percorre até 1, 2 ou 3 alvos extras em saltos de até 4,5 m, com 18, 24 ou 30 de dano por salto. A Brasa Sísmica causa 26 ou 36 de dano em 4,3 ou 5,2 m do impacto. Os efeitos secundários exigem um acerto direto e excluem chefes e vítimas já atingidas pelo golpe ou pelo Abalo. O jogador pode carregar os Elos mesmo após obter o Martelo usando a Maré circular.

O desenho reutiliza as 120 partículas e os anéis dos impactos. O perfil Leve e o renderizador por software usam 4 segmentos por raio e 10 brasas por erupção. Com movimento reduzido, o aviso textual continua ativo sem esses efeitos.

## 0.9.21 — Combos e finalizações

Um impacto elemental direto abre uma janela de 1,6 s para um novo toque no ataque pesado. Os Elos executam a Fenda Azul, uma estocada de 6,1 m. O Martelo prepara a Coroa de Fogo, um giro dos Elos de 4,4 m. Dano recebido, salto, esquiva, troca de trecho ou outro ataque encerram a oportunidade. O segundo golpe só pontua uma vez, mesmo com vários alvos. O treino empresta ambas as armas e mostra os dois combos com os comandos da campanha.

O painel de combate permite acompanhar e resgatar Dois vereditos (25 Ecos), Fenda Azul (35) e Coroa de Fogo (40). Cada resgate grava a chave do desafio e o novo saldo em conjunto.

A câmera acompanha o tipo de finalização e a simulação mantém passos fixos de 1/60 s. A velocidade mínima é 44% no impacto. O enquadramento especial fica inativo contra chefes e com movimento reduzido. Nas finalizações com armas evoluídas, os segmentos de raio e as brasas substituem parte das faíscas comuns dentro do orçamento anterior.

## 0.9.22 — Afinidades elementais

Sentinela, Escaravelho, Carcereiro e Guarda Rubra são vulneráveis ao raio e resistentes ao fogo. Mastim de Sal, Cantor Vazio, Asa Fendida e Tecelã do Eclipse têm a combinação inversa. A carga elemental acrescenta 5%, 15% ou 25% ao golpe carregado conforme a resistência, neutralidade ou fraqueza. A propagação varia em 25% para baixo ou para cima e os combos elementais variam em 20%. A projeção do Eco e o Abalo conservam seu dano físico.

Um acerto válido renova ou substitui o efeito ativo. A resistência impede a aplicação daquele efeito. A queimadura causa três pulsos, um por segundo, de 4 de dano em alvos neutros ou 6 nos vulneráveis. Pode derrotar inimigos e gerar recompensas, sem somar golpes ao combo ou interferir em finalizações. A eletrificação impede novas preparações de ataque e esquivas e reduz em 35% a velocidade de aproximação por 2 s ou 2,5 s. Chefes preservam suas fases e ficam imunes a ambos os efeitos.

Fora do modo fácil, um aliado por carga pode se afastar do inimigo mais próximo de Iram a partir de 0,7 s. A escolha considera a distância, a vulnerabilidade e o espaço disponível. O movimento não cancela avisos de ataque. As faíscas usam apenas espaços livres do lote de 120 partículas e são desativadas com movimento reduzido.

## 0.9.23 — Bestiário

As nove fichas de inimigos comuns ficam no painel de Conquistas. A primeira derrota de cada tipo na campanha libera nome, afinidades, dica e contagem. Uma ficha fechada oferece uma pista de localização e estratégia. Os chefes continuam nos treinos próprios. A recompensa de 10 Ecos por descoberta é opcional e gravada junto ao saldo do arsenal. Os contadores por tipo começam na v0.9.23 e usam o salvamento das estatísticas de combate. O painel reutiliza os ícones e estilos das conquistas.

## 0.9.24 — Elites do Abismo

Os trechos 4, 9 e 18 promovem um guarda, um cantor e uma sentinela, respectivamente, mantendo o tamanho dos grupos. Cada elite ganha 25% de vida com arredondamento e alterna preparações especiais e comuns. O Corte longo alcança 3,65 m após 1,16 s. O Canto triplo lança três projéteis com separação de 0,34 radiano após 1,48 s. A Onda de vidro cobre 3,8 m ao redor da sentinela após 1,54 s e pode ser evitada com salto a partir de 0,72 m de altura. A primeira derrota concede um troféu persistente no arsenal e 25, 30 ou 35 Ecos adicionais, inclusive por queimadura.

## 0.9.25 — Runas das armas

Cada arma possui um encaixe a partir do nível II. Tormenta prolonga a eletrificação em 0,6 s e Carvão Vivo soma 2 de dano em cada um dos três pulsos de queimadura. As alternativas de alcance custam 35 Ecos cada. Maré Alta amplia cada salto de 4,5 para 5,7 m e Aurora amplia o raio da Brasa Sísmica para 5,3 ou 6,2 m conforme o nível. A compra grava a chave de desbloqueio, o saldo e a seleção juntos. O arsenal anterior inicia com os encaixes vazios. As cores das runas reutilizam as partículas elementais e respeitam o movimento reduzido.

## 0.9.26 — Sobrecarga e runas de nível II

A evolução de uma runa equipada custa 40 Ecos e persiste ao remover ou trocar a runa. Tormenta II prolonga a eletrificação em 1 s. Carvão Vivo II acrescenta 4 de dano por pulso. Maré Alta II amplia cada salto em 2 m e Aurora II amplia o raio da brasa em 1,6 m.

Com uma runa em cada arma, uma carga direta do elemento oposto ou um segundo golpe sobre um alvo com efeito ativo detona a Sobrecarga. A primeira vítima elegível define o centro. O raio de 3,2 m causa 22 de dano por inimigo comum ou de elite. A explosão ignora chefes e alvos em finalização, preserva as recompensas de derrota e não aumenta o combo. Dois anéis reutilizados sinalizam o impacto, exceto no modo de movimento reduzido.

## 0.9.27 — Apresentação das armas

Os perfis de cor das runas são compartilhados pelo retrato e pela campanha. A projeção do Eco preserva sua cor espectral. Os relevos fazem parte das malhas das armas. A gravação ativa do Martelo usa uma malha compartilhada entre retrato e combate. Os rastros reutilizam as faixas existentes de 16 segmentos. A postura usa o tempo de preparação, contato e recuperação da ação, preservando a simulação do combate e o instante de dano.

## 0.9.28 — Armaduras e reações de combate

O lado do acerto é calculado no instante de dano, sem alterar a mira nem os avisos de ataque. Os adornos são incorporados às malhas na montagem. A ruptura de placas e algumas derrotas convertem parte das faíscas em estilhaços dentro do limite de 120 partículas. A queda reutiliza até quatro poses e as geometrias já carregadas. As peças destacáveis partem da matriz local capturada no último quadro do personagem vivo. A redução de movimento conserva a pose original dessas peças.

## 0.9.29 — Luz entre as ruínas

Nos seis capítulos, a luz se intensifica e a névoa se abre em trechos do caminho. Durante os confrontos com chefes, a névoa permanece mais fina para facilitar a leitura dos ataques.

No Porto, procure os pilares fraturados entre as luminárias. As ondas quebram em duas faixas de espuma no cais e nos Jardins. Na água, os reflexos acompanham a direção da luz de cada região. As Forjas conservam o fluxo de lava.

## 0.9.30 — Ritmo das finalizações

A câmera desacelera o giro no contato e aproxima menos em telas verticais. O corte dos Elos cruza o alvo em duas passadas. Os Elos pesados giram junto ao chão e o Martelo produz duas ondas de tamanhos diferentes. A Queda prismática acompanha o alvo de cima para baixo.

O nível da arma altera o rastro e a luz do impacto respeita a runa equipada. Com movimento reduzido, os arcos ficam fixos e desaparecem sem giro ou recuo da câmera.

## 0.9.31 — Táticas de combate

Antes de atacar, o grupo estima quando os disparos dos cantores vão alcançar a posição atual de Iram. Sair da trajetória libera a vez de outro atacante. Nos modos Guardião e Abismo, os perseguidores podem cortar caminho quando Iram corre de lado. Guardas encurralados tentam esquivar para a lateral se houver espaço.

Após a primeira sequência da segunda fase, o Vigia pode varrer o cais caso Iram fique perto após o Punho. A Mãe das Raízes e o Leviatã variam a resposta quando o alvo distante provocaria duas sequências iguais. A escolha ocorre antes do aviso e mantém o tempo de preparação do golpe escolhido.

## 0.9.32 — Comandos e avisos de combate

Toque fora do disco na área de movimento para usar o analógico flutuante. Em arrastos longos, o centro acompanha o dedo. Um toque rápido no escudo vale por um passo da simulação, mesmo quando começa e termina entre quadros.

Nos últimos 320 ms de um ataque comum, o jogo aceita o próximo golpe. Uma marca no botão de toque confirma o comando. O último ataque escolhido substitui o anterior. Defender durante a recuperação ou esquivar cancela essa sequência.

A barra sobre a vida do inimigo diminui até o ataque. Nos saltos e mergulhos, ela acompanha o voo até o pouso. Para cantores, indica o lançamento do disparo.

## 0.9.33 — Absorção de Ecos e trilhas de habilidades

Os fragmentos convergem para o peito de Iram. Recompensas raras ou de pelo menos 100 Ecos fazem uma espiral dourada em sentido inverso. O saldo é creditado imediatamente, mesmo com movimento reduzido. A luz de combate tem prioridade sobre a coleta.

Abra Habilidades com H ou pelo Arsenal. Cada trilha mostra o progresso e cada técnica ainda não aprendida mostra o custo e o requisito ou saldo que falta. Selecione a técnica para ver os detalhes e treinar gratuitamente. Na Forja, a evolução dos Elos e do Martelo realça a arma no retrato de Iram.

## 0.9.34 — Movimento de Iram

Iram articula as botas ao correr, ajusta os braços na subida e na descida do salto e flexiona os joelhos ao pousar. As botas ganharam biqueiras e as caneleiras receberam detalhes em bronze. A flexão do pouso não atrasa o próximo comando.

As correntes se curvam na recuperação e ficam tensas no impacto. Os Elos voltam à posição de repouso ao fim do golpe. O Eco interpola as viradas pelo caminho mais curto entre as poses gravadas.

## 0.9.35 — Acabamento de Iram

As couraças recebem metal escovado, escamas e trama com três texturas WebGL de 32 × 32 geradas uma vez. Os Elos e o Limiar ganham reflexos mais concentrados. Iram tem olhos âmbar, nariz remodelado e mechas laterais. A capa acompanha os passos e o movimento reduzido desativa a ondulação livre do tecido.

## 0.9.36 — Guardas e finalizações

Insígnias nos peitorais, aletas nos elmos e novas guardas nas espadas. A recuperação parte da pose de contato e o recuo acompanha o peso e o lado do golpe. Corte duplo, Ruptura, Sentença do Limiar e Queda prismática têm quedas distintas, desativadas com movimento reduzido.

## 0.9.37 — Luz e vento nos seis capítulos

As lajes recebem gradientes de luz e sombra nas margens. A luz de contorno ganha força sob as copas. Rajadas percorrem a vegetação do Porto e dos Jardins. Pétalas, brasas e cinzas seguem trajetórias distintas, com bruma ao fundo na cor de cada capítulo.

## 0.9.38 — Marés e lava

A espuma avança e recua no Porto e nos Jardins. Ondas cruzadas fragmentam os reflexos no WebGL detalhado. Nas Forjas, a lava circula entre placas escuras com fissuras luminosas. O modo Leve dispensa as ondulações e a granulação finas. O renderizador compatível reutiliza a tabela de ondas.
