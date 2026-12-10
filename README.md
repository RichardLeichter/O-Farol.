# A Maré que Sussurra

Visual novel de terror cósmico por escolhas, inspirada no espírito de
H. P. Lovecraft: uma vila de pescadores, um farol de pedra negra e uma
maré que coleciona nomes.

**Criado por r_leichter**

## Versão pública 1.0 — jogo completo

Este repositório guarda a **versão pública completa** do jogo: site
estático sem dependências externas, pronto para a Vercel (ou qualquer
hospedagem estática). Todo o conteúdo foi exportado fielmente da versão
original (v8.0.1) e roda a partir dos dados em `data/`:

- **6 capítulos** completos — 305 cenas, 22 finais (incluindo o final
  especial de loucura aos 120h acordado), 38 pistas, 21 itens, 29
  entradas de Codex, 31 conquistas, 9 rituais e 22 lugares de álbum;
- Capítulos liberados em sequência por jogador, sem título nem spoiler
  dos bloqueados; NPCs que lembram favores, mentiras e promessas;
- Perfis locais (até 8) com nome personalizado, saves automáticos e
  manuais nomeados, progresso permanente por perfil (Codex, álbum,
  conquistas, galeria de finais sem spoiler) e New Game+;
- Relógio analógico/digital com dia, maré e lua; custo de tempo por
  ação exibido e aplicado (conversar sobre o clima = 5 min; ler um
  texto antigo = 20 min; catalogar = 1h…);
- Sistema de sono balanceado: dormir exige cansaço, tem recarga,
  recuperação por qualidade do lugar, dívida de sono, sonhos proféticos,
  eventos de sono arriscado e alucinações progressivas;
- Dificuldades **História / Maré / Abismo**;
- Qualidade de vida de visual novel: histórico de diálogos, pular texto
  já lido, modo automático (pausa nas escolhas), fonte ajustável,
  resumo “anteriormente…” e diário de objetivo;
- Ilustrações em nanquim preto sobre papel envelhecido (SVG — ver
  [`docs/MIDIA.md`](docs/MIDIA.md)) e paisagem sonora sintetizada por
  WebAudio (mar, vento, abismo e sussurros), sem arquivos de áudio.

Limite honesto desta versão: perfis e saves ficam **neste navegador,
neste aparelho** (`localStorage`). Não há contas, login nem saves na
nuvem — o plano para isso está em
[`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## Como rodar localmente

O jogo carrega os dados via `fetch`, então sirva a pasta por HTTP:

```bash
python3 -m http.server 8000
# ou
npx serve .
```

Depois acesse `http://localhost:8000` (no celular, troque `localhost`
pelo IP da máquina na mesma rede). Abrir `index.html` direto do disco
(`file://`) não funciona, porque o navegador bloqueia o `fetch` dos JSONs.

## Testes

```bash
node tests/smoke.js
```

Simula partidas em todos os capítulos e verifica contagens, destinos,
finais alcançáveis, sono, rituais, alucinações e o final de 120h.

## Estrutura

```text
index.html               página única do jogo
vercel.json              headers de cache para a Vercel
data/catalog.json        catálogo exportado (capítulos, Codex, rituais…)
data/assets.json         inventário de mídia e receitas de som exportadas
data/chapter-1..6.json   as 305 cenas exportadas, capítulo a capítulo
assets/css/styles.css    interface (menu, HUD, cenas, painéis)
assets/js/engine.js      motor genérico (regras, sono, finais) — testável
assets/js/game.js        interface, perfis, saves e painéis
assets/js/soundscape.js  paisagem sonora WebAudio
assets/img/*.svg         ilustrações em nanquim (cenas, retratos, emblema)
tools/generate_media.py  gerador das ilustrações SVG
tests/smoke.js           teste de fumaça da engine
docs/ARQUITETURA.md      arquitetura, limites e próximos passos
docs/PLAYTEST.md         roteiro de playtest e perguntas
docs/MIDIA.md            mapa imagem original → SVG e receitas de som
```

## Créditos

Jogo criado por **r_leichter**.
