# Revennent • Ecos do Abismo

Jogo de ação 3D em Three.js. A versão 0.5 inclui o Porto de Namar, os Jardins Funerários e as Forjas do Abismo. Iram pode gravar dois segundos de movimento e um golpe para projetar um Eco, ativar mecanismos e atacar junto com ele.

[Leia o GDD completo, versão 1.2](docs/GDD-Ecos-do-Abismo.md). O documento descreve a campanha planejada. A versão jogável tem três capítulos e custos de evolução ajustados para esse percurso.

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

O navegador salva o progresso por endereço. Os três capítulos compartilham o arsenal e mantêm pontos de controle separados.

## Capítulo III · Forjas do Abismo

Entre pelo menu principal ou prossiga após os Jardins. O capítulo tem seis pontos de controle e dois segredos. Solte os dois contrapesos com E e recolha o Martelo do Limiar no centro da oficina. Durante o capítulo, J continua usando os Elos e K passa a golpear com o martelo. No celular, use o botão de martelo.

- O Carcereiro Primaz resiste ao puxão. Ataque de perto para partir as placas.
- Na câmara de vapor, grave um Eco na placa esquerda. Projete-o ao lado da válvula direita e acerte a válvula com o martelo.
- Contra o Ferreiro sem Rosto, atraia a Queda até uma bigorna azul e esquive. A abertura dura quatro segundos. Observe as esteiras, o jato de vapor e o cone de fogo.
- O martelo aceita duas melhorias de 100 e 180 fragmentos. O nível III remove duas placas por impacto.

## Testes

Com Node.js 22 ou superior, execute `node --test tests/*.test.mjs` na raiz. Os testes cobrem os percursos, os chefes, o combate, os baús e a evolução dos equipamentos.

## Licenças de terceiros

[Three.js](three-license.txt) · [Cormorant Garamond](cormorant-garamond-ofl.txt) · [Jost](jost-ofl.txt)
