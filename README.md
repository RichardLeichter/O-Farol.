# A Maré que Sussurra

Visual novel de terror cósmico por escolhas, inspirada no espírito de
H. P. Lovecraft: uma vila de pescadores, um farol de pedra negra e uma
maré que coleciona nomes.

**Criado por r_leichter**

## Estado atual

Este repositório guarda a **fundação da versão pública / playtest** do jogo:
um protótipo web estático, sem dependências externas, pronto para evoluir
e para hospedagem estática.

O que já funciona nesta fundação:

- Menu polido e original, com botões customizados e rodapé
  “Criado por r_leichter”;
- Cenas simples em preto e branco, como desenhos em nanquim sobre papel
  de mapa de tesouro (SVG inline, sem imagens externas);
- **Capítulo I — “O Farol de Pedra Negra”** jogável, com abertura original,
  mais de 12 nós de escolha e **2 finais**;
- Perfis locais de jogador com nome personalizado e save por perfil
  (`localStorage`, neste navegador);
- Relógio analógico e digital mostrando a hora do jogo, com dia, período
  e maré;
- Custo de tempo por ação, exibido no botão e aplicado ao relógio
  (ex.: conversar sobre o clima = 5 min; ler um texto antigo = 20 min);
- Cansaço, sono em lugar seguro/inseguro e alucinações progressivas;
- Álbum de lugares visitados, com descrição;
- Capítulos futuros bloqueados, sem título nem spoiler.

O que **ainda não existe** (e não é fingido na interface): contas de
jogador, login, verificação pelo WhatsApp, saves na nuvem e os capítulos
II–VI completos. O plano para isso está em
[`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## Como rodar localmente

Não precisa instalar nada. Opção mais simples: abra `index.html` no
navegador.

Para testar como site (recomendado, igual à hospedagem):

```bash
# na raiz do repositório, escolha um:
python3 -m http.server 8000
# ou
npx serve .
```

Depois acesse `http://localhost:8000` no celular ou no computador
(na mesma rede, troque `localhost` pelo IP da máquina para testar no celular).

## Estrutura

```text
index.html              página única do jogo
assets/css/styles.css   interface (menu, HUD, cenas, painéis)
assets/js/story.js      dados da história (cenas, escolhas, lugares)
assets/js/game.js       motor (perfis, saves, relógio, sono, álbum)
docs/ARQUITETURA.md     arquitetura planejada e limites atuais
docs/PLAYTEST.md        roteiro de playtest fechado e perguntas
```

## Próximos passos

1. Playtest fechado com poucas pessoas usando
   [`docs/PLAYTEST.md`](docs/PLAYTEST.md) e coleta de feedback;
2. Portar os capítulos e sistemas do jogo completo, capítulo a capítulo,
   para a estrutura de dados de `assets/js/story.js`;
3. Backend com banco de dados, saves por jogador na nuvem e verificação
   real pelo WhatsApp (ver `docs/ARQUITETURA.md`);
4. Hospedagem pública com domínio próprio e página de feedback.

## Créditos

Jogo criado por **r_leichter**.
