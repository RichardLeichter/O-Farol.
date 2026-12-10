# Arquitetura — A Maré que Sussurra

Este documento separa, sem fingimento, o que **já existe** nesta fundação
do que é **planejado** para a versão pública completa.

## Hoje: front-end estático

- HTML, CSS e JavaScript puros, sem dependências, sem fontes nem imagens
  externas (ilustrações são SVG inline em nanquim);
- Hospedável em qualquer serviço de arquivos estáticos;
- História como dados em `assets/js/story.js`: cenas, escolhas com custo
  de tempo em minutos, efeitos (cansaço, pistas, itens, sono), lugares do
  álbum e capítulos. Novos capítulos entram como novos conjuntos de nós;
- Motor em `assets/js/game.js`: perfis, saves, relógio, sono/alucinações,
  álbum e painéis.

### Perfis e saves atuais (limite importante)

Os perfis são **locais a cada navegador** (`localStorage`):

- Não há conta, senha, login nem verificação de identidade;
- O nome do jogador é só um nome de exibição digitado pela própria pessoa;
- Trocar de aparelho ou limpar o navegador apaga os saves;
- Duas pessoas no mesmo navegador podem ver/apagar os perfis uma da outra.

Isso é suficiente para playtest fechado, mas **não** é o sistema de
jogadores da versão pública.

## Depois: backend da versão pública

Plano em etapas, nesta ordem:

1. **API + banco de dados**
   - Tabelas mínimas: jogadores, saves (estado do jogo por jogador e
     capítulo), progresso (lugares, finais, conquistas) e feedback;
   - O front-end passa a salvar/carregar pela API, mantendo o save local
     como cache/offline;
   - Versionamento do formato de save para migrar sem apagar progresso.

2. **Verificação real pelo WhatsApp**
   - Fluxo de código de verificação enviado ao número do jogador por um
     provedor oficial (WhatsApp Business Platform ou equivalente), com
     expiração curta, limite de tentativas e proteção contra abuso;
   - O número é usado para autenticação; o nome exibido no jogo é escolhido
     pelo jogador (não expomos nome/foto do WhatsApp sem consentimento);
   - Nada de “login” simulado pedindo número sem verificação: enquanto a
     etapa não existir, a interface deixa claro que o perfil é local.

3. **Privacidade e segurança**
   - Coletar o mínimo: identificador do jogador, saves e feedback;
   - Política de privacidade e termos em linguagem simples, com exclusão
     de conta e dos saves a pedido;
   - Segredos (chaves de API, tokens do provedor) só no servidor, nunca
     neste repositório nem no front-end;
   - Rate limiting e validação de entrada na API.

4. **Coleta de feedback do playtest**
   - Formulário curto dentro do jogo ao fim de cada capítulo (nota,
     cena favorita, onde travou, bugs), gravado no banco;
   - Painel simples para o criador ler respostas por capítulo/versão;
   - Registro de versão do jogo em cada save e feedback, para comparar
     testes entre versões.

## O que falta portar do jogo completo

A versão completa atual (fora deste repositório) tem 6 capítulos, centenas
de cenas, rituais, reputação, NPCs com memória, dificuldades, sons e
retratos. A fundação aqui traz só o Capítulo I em versão curta. A portagem
deve ser feita capítulo a capítulo para o formato de `story.js`,
reaproveitando os sistemas do motor e expandindo-os conforme necessário
(rituais, reputação e memória de NPCs entram como novos tipos de efeito).
