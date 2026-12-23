# Revennent • Ecos do Abismo

Jogo de ação 3D em Three.js. A versão 0.4 inclui o Porto de Namar e os Jardins Funerários. Iram pode gravar dois segundos de movimento e um golpe para projetar um Eco, ativar mecanismos e atacar junto com ele.

[Leia o GDD completo, versão 1.2](docs/GDD-Ecos-do-Abismo.md). O documento descreve a campanha planejada. A versão jogável tem dois capítulos e custos de evolução ajustados para esse percurso.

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
| Arsenal ou pausa | I ou Esc |

No celular, use o analógico e os botões na tela. Abra o arsenal pelo ícone da couraça. No cais inicial, siga a passarela à direita para encontrar o primeiro baú.

O navegador salva o progresso por endereço. Os dois capítulos compartilham o arsenal e mantêm pontos de controle separados.

## Testes

Com Node.js 22 ou superior, execute `node --test tests/*.test.mjs` na raiz. Os testes cobrem os percursos, os chefes, o combate, os baús e a evolução dos equipamentos.

## Licenças de terceiros

[Three.js](three-license.txt) · [Cormorant Garamond](cormorant-garamond-ofl.txt) · [Jost](jost-ofl.txt)
