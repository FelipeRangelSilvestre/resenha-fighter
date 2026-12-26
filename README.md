# Resenha Fighter

Jogo da resenha: luta 2D em pixel art, no estilo dos anos 90, com 30 lutadores da turma.

**Jogar no PC ou no iPhone:** https://feliperangelsilvestre.github.io/resenha-fighter/

**Android:** [baixar o APK](https://feliperangelsilvestre.github.io/resenha-fighter/resenha-fighter.apk). Abra o arquivo no celular e permita instalar desta fonte. Depois disso ele se atualiza sozinho.

![Capa](icones/capa.jpg)

## O que tem

- Torneio com história e um final para cada lutador, que salva sozinho no meio do caminho
- Dupla e trio, com ajuda, troca e golpe combinado
- Dois jogadores no mesmo teclado ou com controles
- Online, um contra um ou em equipe, com código de sala
- Contra a CPU, sobrevivência e treino

## Como é feito

HTML, Canvas 2D e JavaScript puro, sem framework e sem etapa de build. Basta abrir a pasta em um servidor local:

```
python3 -m http.server 8000
```

| Arquivo | O que faz |
| --- | --- |
| `js/dados.js` | ficha de cada lutador e força dos golpes |
| `js/motor.js` | regras da luta, 60 quadros por segundo |
| `js/equipe.js` | regras de dupla e trio |
| `js/ia.js` | CPU |
| `js/rede.js` | modo online: conexão direta e sincronia por quadros |
| `js/desenho.js`, `js/cenarios.js`, `js/finais.js` | tudo que aparece na tela |
| `js/som.js` | efeitos e músicas gerados na hora |
| `sw.js`, `versao.json` | cópia para jogar sem internet e atualização do aplicativo |
| `resenha-fighter.apk` | aplicativo para Android, com o jogo inteiro dentro |

## Créditos

Fontes [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) (modificada) e [Jersey 15](https://fonts.google.com/specimen/Jersey+15), licença OFL. Conexão do modo online com [PeerJS](https://peerjs.com), licença MIT. Os textos completos estão em `licencas.txt`. O código do jogo está sob a licença MIT (`LICENSE`).
