// "A Maré que Sussurra" — Capítulos I a VII (arco final nos Capítulos V e VI;
// o Capítulo VII, "A Maré Baixa", é o epílogo acrescentado na v9.0).
// História original de terror cósmico escrita para este jogo.
// v9.0 (aditiva, sem tocar no conteúdo existente): Capítulo VII (epílogo que
// reage ao final do Capítulo VI e à memória da vila), 12 páginas do diário de
// Tobias escondidas nos capítulos I–VI como interações opcionais novas
// (DIARY_PAGES + nós pagina_tobias_*; coletar todas libera um lugar secreto
// do álbum) e os Contos da Vila (NPC_TALES: histórias curtas de Silas, Odete,
// Inês, Marta, Anselmo e Lívia, lidas fora das partidas).
// Cada nó é uma cena; cada escolha tem duração própria em minutos (conversa
// breve sobre o clima: 5 min; ler um texto antigo: 20 min; catalogar
// registros: 60 min), exibida antes da escolha e aplicada ao relógio.
// Dormir não é botão livre: sono completo/cochilo exigem cansaço real e têm
// recarga; ficar acordado escala por estágios até o final especial de
// loucura aos 120h (5 dias), que não conclui capítulo nem desbloqueia outro.
// Vinte e um finais de capítulo + esse final especial.
// Capítulos são desbloqueados por perfil ao concluir o capítulo anterior.

export type SceneKey =
  | "hero"
  | "porto"
  | "arquivo"
  | "abismo"
  | "cidade"
  | "casa"
  | "farol"
  | "pensao"
  | "capela"
  | "praia"
  | "lente"
  | "nomes"
  | "mare-alta"
  | "caverna"
  | "barco"
  | "mare-parada"
  | "mecanismo"
  | "rua-final"
  | "olho-final";

export type Faction = "pescadores" | "arquivo" | "culto";

export const FACTIONS: Record<Faction, string> = {
  pescadores: "Pescadores do cais",
  arquivo: "Arquivo da vila",
  culto: "Culto da Maré Baixa",
};

export interface Effects {
  /** Tensão mental: positivo fere a clareza, negativo restaura. */
  strain?: number;
  /** Cansaço: positivo cansa, negativo descansa. */
  fatigue?: number;
  /** Dívida de sono: positivo aumenta (café/vigília), nunca é apagada por atalhos. */
  sleepDebt?: number;
  knowledge?: number;
  clue?: string;
  item?: string;
  items?: string[];
  removeItem?: string;
  removeItems?: string[];
  flag?: string;
  codex?: string;
  reputation?: { faction: Faction; amount: number };
  achievement?: string;
}

export type SleepQuality = "seguro" | "improvisado" | "perigoso";

export interface SleepSpec {
  hours: number;
  quality: SleepQuality;
  place: string;
}

export interface Choice {
  label: string;
  /**
   * Duração da ação em minutos de relógio, coerente com o que acontece:
   * conversa breve 5, pergunta 10, deslocamento 12–25, ler texto antigo 20,
   * investigação longa 30–60, vigília 150. Em escolhas de sono, é horas×60.
   */
  minutes: number;
  hint?: string;
  next: string;
  effects?: Effects;
  requiresItem?: string;
  requiresClue?: string;
  requiresKnowledge?: number;
  requiresReputation?: { faction: Faction; min: number };
  /** Só aparece se o jogador tiver esta flag. */
  requiresFlag?: string;
  /** Some da lista se o jogador tiver esta flag (ex.: já visitou). */
  hideIfFlag?: string;
  /**
   * Janela de horário em que a ação está disponível (horas 0–23; pode
   * atravessar a meia-noite). Fora dela, a escolha aparece bloqueada com o
   * motivo — NPCs dormem, arquivos fecham, a maré manda.
   */
  requiresHour?: { from: number; to: number; reason: string };
  /** Dormir: o motor avança o relógio, restaura cansaço e rola eventos/sonhos. */
  sleep?: SleepSpec;
}

/** Texto alternativo quando o jogador carrega uma flag/histórico (memória dos NPCs). */
export interface NodeVariant {
  flag?: string;
  history?: string;
  speaker?: string;
  text: string;
}

export interface StoryNode {
  id: string;
  scene: SceneKey;
  location: string;
  speaker?: string;
  text: string;
  variants?: NodeVariant[];
  next?: string;
  choices?: Choice[];
  onEnter?: Effects;
  /**
   * Minutos que a transição "continuar" até esta cena consome (chegar, ler,
   * observar). Escolhas usam o próprio `minutes`; voltar de um interlúdio
   * (sonho, evento, ritual) custa 0 — o tempo já foi pago.
   */
  minutes: number;
  ending?: { id: string; title: string; subtitle: string };
}

export const CLUES: Record<string, string> = {
  carta: "A carta de Tobias",
  ultima_noite: "A última noite do faroleiro",
  escamas: "Escamas no casco do barco",
  diario: "O diário de Tobias",
  tabuas: "Tábuas de maré impossíveis",
  retratos: "Retratos de olhos riscados",
  canto: "O canto da maré baixa",
  mecanismo: "O mecanismo da lente",
  relogio_parado: "O relógio parado às 3h33",
  lista_nomes: "A lista de nomes do arquivo",
  sino: "O sino que toca sozinho",
  pegadas: "Pegadas na areia exposta",
  sal_negro: "Sal negro na soleira",
  foto_molhada: "A fotografia molhada",
  vigilia: "A regra da vigília",
  ruas_submersas: "As ruas da cidade submersa",
  diario_final: "A última página do diário",
  sino_submerso: "O sino da capela submersa",
  nome_na_porta: "O nome riscado na porta",
  indice_nomes: "O índice do Arquivo dos Nomes",
  data_do_nome: "A data ao lado do seu nome",
  pagina_tobias: "A página de Tobias, riscada e reescrita",
  coro_nomes: "O coro dos nomes lidos em voz alta",
  mare_que_nao_baixa: "A maré que não baixa",
  carta_de_volta: "A carta devolvida pelo mar",
  correntes_caverna: "As correntes da caverna",
  lua_no_poco: "A lua no poço da caverna",
  canto_invertido: "O canto invertido do culto",
  mare_parada: "A maré parada como vidro",
  relogios_333: "Todos os relógios às 3h33",
  quatro_ancoras: "As quatro âncoras de Porto Cinzento",
  pegadas_vidro: "Pegadas sobre o mar de vidro",
  engrenagem_faltando: "A engrenagem que falta no mecanismo",
  intervalo_333: "O intervalo entre 3h33 e 3h34",
  nome_da_lua: "O nome que a lua não tem",
  ultima_carta_tobias: "A última carta de Tobias",
  ceu_de_olhos: "O céu de olhos",
  sino_quatro: "O quarto toque do sino",
};

export const CLUE_DETAILS: Record<string, string> = {
  carta: "Úmida, sem selo, com cheiro de querosene. Tobias pediu: não acenda a luz, feche a porta por fora, não responda à maré.",
  ultima_noite: "A luz girou ao contrário três voltas e parou apontada para a vila. A porta estava fechada por dentro; Tobias, em lugar nenhum.",
  escamas: "Escamas negras crescendo para dentro da madeira do barco, mornas ao toque, como pálpebras prestes a abrir.",
  diario: "“A lente não amplia a luz. Ela concentra o olhar. Quem fica diante dela vira uma fechadura.”",
  tabuas: "As marés de Tobias não seguem a lua: os intervalos encolhem ano a ano, como uma respiração acelerando.",
  retratos: "Dois séculos de faroleiros com os olhos riscados. Atrás da moldura de Tobias, uma lista — seu nome era o último.",
  canto: "O canto da praia não é uma oração: é uma contagem regressiva. O farol precisa de um novo olho.",
  mecanismo: "“A lente é uma fechadura. O faroleiro é a chave.” Tobias sabia que você viria.",
  relogio_parado: "Todos os relógios da pensão pararam às 3h33 na noite em que Tobias sumiu. Dona Odete não deixa ninguém dar corda neles.",
  lista_nomes: "Inês registra todos que a maré já chamou pelo nome, com datas. Algumas datas ainda não chegaram.",
  sino: "O sino da capela toca sozinho quando a maré recua além do possível. Quem ouve deve contar os toques — e nunca passar de três.",
  pegadas: "Pegadas descalças e fundas demais na areia exposta, indo da água até a vila. Nenhuma voltando.",
  sal_negro: "Uma linha de sal enegrecido na soleira indica que algo tentou entrar durante a noite — e foi lembrado de que o mar já foi só mar.",
  foto_molhada: "Uma fotografia encharcada de um faroleiro antigo diante da lente. Atrás dele, na chama, um olho aberto.",
  vigilia: "Em Porto Cinzento, quem fica acordado depois do sino vê mais — e é visto de volta. Dormir é uma forma de esconderijo.",
  ruas_submersas: "Quando a maré recua além do possível, ruas inteiras aparecem no fundo exposto. As casas ainda têm cortinas. Algumas janelas têm luz.",
  diario_final: "“A cidade não afundou. Ela foi guardada. Quem desce precisa deixar um nome na porta — ou levar um de volta.”",
  sino_submerso: "A capela submersa tem um sino menor, do tamanho de uma xícara. Ele toca quando algo anda nas ruas — e cala quando algo escuta.",
  nome_na_porta: "Na porta da casa de Tobias, na cidade submersa, há nomes riscados de dentro para fora. O último risco ainda estava fresco.",
  indice_nomes: "O índice não lista livros: lista pessoas, em ordem de chamada. Cada nome tem uma data — a noite em que a maré o disse pela primeira vez. Algumas datas ainda não chegaram.",
  data_do_nome: "Ao lado do seu nome, uma data e um horário: hoje, 3h33. A tinta ainda estava úmida, como se o arquivo tivesse acabado de decidir.",
  pagina_tobias: "A página de Tobias foi riscada e reescrita dezenas de vezes, em caligrafias diferentes. A última linha, na letra dele: “Quem risca um nome precisa escrever outro no lugar. Eu escolhi o meu.”",
  coro_nomes: "Ler os nomes em voz alta não os liberta: os reúne. Anselmo jura que o sino toca sozinho para não deixar o coro começar — três toques de aviso, nunca o quarto.",
  mare_que_nao_baixa: "As tábuas novas de Inês mostram o impossível: a maré subiu e esqueceu de baixar. Cada dia, a água nas ruas ganha alguns centímetros — como se o mar estivesse se mudando para dentro da vila.",
  carta_de_volta: "A carta de Tobias voltou pelo mar, dentro de uma garrafa selada com cera. A letra é a dele, mas a data é de amanhã: “Se a maré não baixar, não a empurre. Ancore-a, atravesse-a ou fique.”",
  correntes_caverna: "Correntes grossas como troncos prendem a rocha sob o farol, elo a elo, com nomes gravados no ferro. Não seguram um barco: seguram a própria maré, há dois séculos.",
  lua_no_poco: "No poço da caverna, a lua se reflete mesmo com o céu nublado — e o reflexo mostra a maré como ela era: baixa, distante, apenas mar. Encher uma garrafa ali é guardar essa lembrança.",
  canto_invertido: "Marta ensina o canto ao contrário: em vez de chamar a maré para perto, cada verso a lembra do caminho de volta. Cantado errado, porém, ele chama duas vezes.",
  mare_parada: "Três dias depois da maré alta, o mar parou: superfície lisa como vidro, barcos imóveis, ondas congeladas no meio do gesto. Não é calma. É uma respiração presa — de algo grande demais para caber na baía.",
  relogios_333: "Todos os relógios de Porto Cinzento voltaram a marcar 3h33, mas os ponteiros dos segundos andam para trás, devagar, como quem desce uma escada de costas. Só o seu relógio de bolso — e o do jogo — ainda contam o tempo para a frente.",
  quatro_ancoras: "Farol, cidade submersa, arquivo dos nomes e correntes da caverna não são quatro lugares: são quatro âncoras de uma única máquina, construída por gerações para fazer uma atenção imensa piscar — e esquecer a costa entre uma piscada e outra.",
  pegadas_vidro: "Pegadas descalças sobre o mar parado, indo da cidade submersa até o farol. Sob o vidro da superfície, outras pegadas andam no sentido contrário, por baixo, acompanhando as suas.",
  engrenagem_faltando: "No mecanismo sob a lente falta uma engrenagem do tamanho de um prato. No lugar dela, sal cristalizado em forma de dentes. Alguém tirou a peça para parar a máquina — ou a máquina a cuspiu para não terminar o que começou.",
  intervalo_333: "Entre 3h33 e 3h34 há um minuto que não pertence a relógio nenhum. Tobias não sumiu: ele ficou segurando esse minuto aberto, como quem segura uma porta contra o vento. Quem entra no intervalo pode fechar a porta — ou ficar segurando.",
  nome_da_lua: "No registro dos nomes há uma página para a lua, com uma data e um espaço em branco. A maré chama pessoas pelo nome; a lua, ela chama pelo reflexo. Escrever um nome ali seria dar à maré um endereço novo.",
  ultima_carta_tobias: "A última carta de Tobias não foi escrita para você: foi escrita para quem estivesse segurando o intervalo. “Se você está lendo isto, eu já virei um minuto. Não me tire daqui sem pôr outra coisa no lugar. E, aconteça o que acontecer, escolha acordado.”",
  ceu_de_olhos: "Na última noite, as estrelas sobre Porto Cinzento piscaram em intervalos regulares — todas, menos uma. Não era o céu que tinha olhos. Era a atenção, finalmente olhando de frente, sem precisar do mar para isso.",
  sino_quatro: "Anselmo contou a vida inteira até três. Na última noite, o sino tocou a quarta vez — e o som não chamou ninguém pelo nome. Chamou todo mundo, de uma vez, pelo nome da vila.",
};

export const ITEMS: Record<string, string> = {
  amuleto: "Amuleto de sal",
  chave: "Chave de latão",
  lanterna: "Lanterna de vigia",
  chave_pensao: "Chave do quarto da pensão",
  vela: "Vela de sebo",
  moeda: "Moeda antiga do fundo do mar",
  cafe: "Café forte da Dona Odete",
  sal_grosso: "Sal grosso consagrado",
  sino_menor: "Sino menor da capela",
  mapa_submerso: "Mapa das ruas submersas",
  chave_ferro: "Chave de ferro da casa",
  chave_arquivo: "Chave do Arquivo dos Nomes",
  pagina_em_branco: "Página em branco do registro",
  tinta_mare: "Tinta de maré de Inês",
  cera_ouvidos: "Cera para os ouvidos",
  chave_caverna: "Chave da grade da caverna",
  corda_barco: "Corda do barco de Silas",
  garrafa_mare: "Garrafa com água do poço da lua",
  chave_mecanismo: "Chave do mecanismo do farol",
  engrenagem_sal: "Engrenagem de sal",
  frasco_eco: "Frasco com um eco guardado",
  // v9.0: as 12 páginas do diário de Tobias, colecionáveis escondidos nos
  // capítulos I–VI (uma entrada de Codex por página; todas juntas liberam
  // um lugar secreto no álbum).
  pagina_tobias_1: "Página do diário de Tobias (1 de 12)",
  pagina_tobias_2: "Página do diário de Tobias (2 de 12)",
  pagina_tobias_3: "Página do diário de Tobias (3 de 12)",
  pagina_tobias_4: "Página do diário de Tobias (4 de 12)",
  pagina_tobias_5: "Página do diário de Tobias (5 de 12)",
  pagina_tobias_6: "Página do diário de Tobias (6 de 12)",
  pagina_tobias_7: "Página do diário de Tobias (7 de 12)",
  pagina_tobias_8: "Página do diário de Tobias (8 de 12)",
  pagina_tobias_9: "Página do diário de Tobias (9 de 12)",
  pagina_tobias_10: "Página do diário de Tobias (10 de 12)",
  pagina_tobias_11: "Página do diário de Tobias (11 de 12)",
  pagina_tobias_12: "Página do diário de Tobias (12 de 12)",
};

export interface CodexEntry {
  id: string;
  title: string;
  category: string;
  body: string;
}

export const CODEX: CodexEntry[] = [
  {
    id: "porto-cinzento",
    title: "Porto Cinzento",
    category: "Lugares",
    body: "Vila de pescadores encravada entre falésias, onde as casas se inclinam como se escutassem o mar. Não aparece em mapas recentes. Quem nasce aqui aprende cedo: depois do sino da meia-noite, não se responde a vozes vindas da água.",
  },
  {
    id: "farol",
    title: "O Farol de Pedra Negra",
    category: "Lugares",
    body: "Erguido sobre rocha vulcânica, o farol não guia navios — nenhum navio passa por estas águas há décadas. Sua luz gira para dentro, para a vila, como um olho que vigia os próprios sonhos dos moradores.",
  },
  {
    id: "tobias",
    title: "Tobias Vane",
    category: "Pessoas",
    body: "Faroleiro de Pedra Negra por quarenta anos e tio do protagonista. Escrevia cartas longas e bem-humoradas — até a última, curta e tremida, pedindo que ninguém acendesse a luz em seu lugar.",
  },
  {
    id: "selo-de-sal",
    title: "O Selo de Sal",
    category: "Rituais",
    body: "Círculo de sal grosso e cinza desenhado ao redor da lente do farol. Os antigos diziam que o sal lembra o mar de quando ele ainda era apenas mar — e que certas coisas não suportam essa lembrança.",
  },
  {
    id: "culto",
    title: "O Culto da Maré Baixa",
    category: "Facções",
    body: "Moradores que descem à praia nas noites sem lua para cantar de costas para a vila, de frente para o escuro. Não adoram um deus: negociam. Cada canto compra uma noite de peixes — e cobra outra coisa em troca.",
  },
  {
    id: "mare",
    title: "A Maré que Sussurra",
    category: "Fenômenos",
    body: "Em certas noites, a maré recua além do possível e o fundo exposto sussurra nomes. Quem escuta o próprio nome deve tapar os ouvidos e voltar para casa sem olhar para trás. Nem todos voltam.",
  },
  {
    id: "olho",
    title: "O Olho Submerso",
    category: "Entidades",
    body: "Não é um deus, nem um monstro. É uma atenção. Algo imenso e antigo que, de tempos em tempos, volta o olhar para a costa — e a costa, por instinto, constrói faróis para olhar de volta e não piscar primeiro.",
  },
  {
    id: "pensao",
    title: "A Pensão da Dona Odete",
    category: "Lugares",
    body: "A única hospedagem de Porto Cinzento. Odete serve café forte, tranca as portas duas vezes e mantém uma linha de sal em cada soleira. Dormir sob o teto dela é o sono mais seguro da vila — o que, aqui, é um elogio modesto.",
  },
  {
    id: "sino",
    title: "O Sino da Capela",
    category: "Fenômenos",
    body: "O sino toca sozinho quando a maré recua além do possível. Três toques avisam; o quarto, dizem, chama alguém pelo nome. O sineiro Anselmo jura que nunca ouviu o quarto. Ele também dorme com cera nos ouvidos.",
  },
  {
    id: "vigilia",
    title: "A Vigília e as Alucinações",
    category: "Fenômenos",
    body: "Quem não dorme em Porto Cinzento atravessa estágios que a vila reconhece: 18–24h de cansaço; 24–48h de sussurros; 48–72h de figuras na borda da visão e moradores desconfiados; 72–96h de vozes que respondem e microssonos que roubam tempo; 96–120h de colapso iminente. Aos 120h — cinco dias — a vigília vira morada: um final especial de loucura, que não conclui capítulo nenhum. Dormir também tem regra: sono completo só com cansaço real e recarga de 12h; cochilo curto só depois de horas acordado, uma vez por período longo, com ressaca ao acordar. Café e rituais empurram o limite cobrando dívida maior depois — nunca apagam a conta.",
  },
  {
    id: "sonhos",
    title: "Sonhos da Maré",
    category: "Fenômenos",
    body: "Dormir em lugar seguro não garante descanso: os sonhos aqui são cartas que a maré escreve. Alguns revelam o que os arquivos escondem. Outros cobram o favor depois, em noites futuras.",
  },
  {
    id: "livia",
    title: "Lívia, a filha do pescador",
    category: "Pessoas",
    body: "Filha de Silas, remenda redes e faz perguntas que os adultos evitam. É a única pessoa da vila que fala de Tobias no presente — como se ele só estivesse atrasado para o jantar.",
  },
  {
    id: "cidade-submersa",
    title: "A Cidade Submersa",
    category: "Lugares",
    body: "Porto Cinzento já foi maior. Quando a maré recua além do possível, a parte antiga da vila aparece no fundo exposto: ruas, uma capela, casas com cortinas. Os moradores fingem que ela não existe. As pegadas na lama contam outra história.",
  },
  {
    id: "casa-tobias",
    title: "A Casa de Tobias",
    category: "Lugares",
    body: "Na rua mais funda da cidade submersa fica a casa onde Tobias nasceu. A porta tem nomes riscados de dentro para fora. Dizem que quem entra precisa deixar um nome — ou levar um de volta.",
  },
  {
    id: "rituais-vila",
    title: "Rituais da Vila",
    category: "Rituais",
    body: "Selos de sal, vigílias de vela, oferendas de moedas antigas: os rituais de Porto Cinzento usam o que cabe no bolso. Cada um consome tempo do relógio — e a maré presta atenção em quem ritualiza.",
  },
  {
    id: "memoria-vila",
    title: "A Memória da Vila",
    category: "Fenômenos",
    body: "Em Porto Cinzento, ninguém esquece um favor — nem uma mentira. Silas, Odete, Inês e Marta guardam cada palavra sua, e cobram ou recompensam quando a maré baixa. O diário registra o que a vila lembra de você.",
  },
  {
    id: "arquivo-nomes",
    title: "O Arquivo dos Nomes",
    category: "Lugares",
    body: "Sob o arquivo da vila há um salão que não consta da planta: estantes até onde a lanterna alcança, um registro gigante sobre a mesa e água rasa no chão refletindo tudo. Ali ficam os nomes que a maré já chamou — e os que ela ainda vai chamar, com datas.",
  },
  {
    id: "ines",
    title: "Inês, a arquivista",
    category: "Pessoas",
    body: "Guardiã dos registros de Porto Cinzento e, em segredo, do Arquivo dos Nomes. Inês cataloga pessoas como quem cataloga livros: com carinho, precisão e a certeza de que alguns volumes se leem sozinhos à noite.",
  },
  {
    id: "anselmo",
    title: "Anselmo, o sineiro",
    category: "Pessoas",
    body: "Toca o sino da capela há cinquenta anos e dorme com cera nos ouvidos. Anselmo conta os toques como quem conta respirações: três avisam, o quarto chama. Ele nunca ouviu o quarto. Ele também nunca dorme sem a cera.",
  },
  {
    id: "album-lugares",
    title: "O Álbum de Lugares",
    category: "Fenômenos",
    body: "Quem anda por Porto Cinzento carrega os lugares consigo: o cais, a pensão, o farol, as ruas submersas. O álbum guarda cada lugar visitado em desenho de nanquim sobre papel de mapa — porque, aqui, lembrar de um lugar é uma forma de ele lembrar de você.",
  },
  {
    id: "mare-alta",
    title: "A Maré Alta",
    category: "Fenômenos",
    body: "Depois do Arquivo dos Nomes, a maré fez o contrário do costume: subiu e não baixou. As ruas viraram canais, os telhados viraram calçadas e a vila aprendeu a viver com água nos tornozelos — enquanto decide se ancora o mar, atravessa-o ou fica.",
  },
  {
    id: "caverna-farol",
    title: "A Caverna sob o Farol",
    category: "Lugares",
    body: "Sob a rocha do farol há uma caverna de escadas de pedra, correntes com nomes gravados e um poço onde a lua se reflete mesmo sem céu. Os antigos diziam que o farol não foi construído sobre a caverna: foi construído para tampá-la.",
  },
  {
    id: "mare-parada",
    title: "A Maré Parada",
    category: "Fenômenos",
    body: "Depois de subir e não baixar, a maré fez o que nenhuma tábua previa: parou. Superfície de vidro, barcos imóveis, ondas presas no meio do gesto. Os pescadores dizem que o mar está segurando a respiração. Ninguém pergunta de quem é o pulmão.",
  },
  {
    id: "quatro-ancoras",
    title: "As Quatro Âncoras",
    category: "Fenômenos",
    body: "O farol olha, a cidade guarda, o arquivo nomeia e as correntes seguram. Quatro âncoras de uma só máquina, erguida por gerações que nunca se conheceram — cada uma achando que construía apenas a sua parte. A máquina não foi feita para vencer a atenção. Foi feita para fazê-la piscar.",
  },
  {
    id: "mecanismo-farol",
    title: "O Mecanismo do Farol",
    category: "Lugares",
    body: "Sob a sala da lente, engrenagens do tamanho de rodas de carroça giram ligadas às correntes da caverna e ao sino da capela por cabos que ninguém admite ter instalado. A lente não é a máquina. É só a parte que se vê de longe.",
  },
  {
    id: "intervalo",
    title: "O Intervalo",
    category: "Fenômenos",
    body: "Entre 3h33 e 3h34 existe um minuto fora dos relógios, onde o tempo da vila fica guardado como água numa represa. Faroleiros antigos chamavam-no de intervalo. Quem o segura, segura Porto Cinzento inteiro — e não pode dormir.",
  },
  {
    id: "tobias-intervalo",
    title: "Tobias, o Minuto",
    category: "Pessoas",
    body: "Tobias Vane não morreu nem fugiu. Na última noite, ele entrou no intervalo e ficou segurando a porta entre o minuto e o mundo, para a atenção não passar. As cartas que voltam pelo mar são ele, escrevendo de dentro de um minuto que nunca termina de passar.",
  },
  {
    id: "olho-nao-pisca",
    title: "O Olho que Não Pisca",
    category: "Entidades",
    body: "A atenção voltou o olhar para a costa uma vez, há dois séculos, e a costa respondeu construindo um farol para olhar de volta. Desde então é um concurso de quem pisca primeiro. A vila inteira — ruas, nomes, correntes, sino — é o esforço de gerações para não perder.",
  },
  {
    id: "carta-de-volta",
    title: "A Carta de Volta",
    category: "Fenômenos",
    body: "Cartas jogadas ao mar em Porto Cinzento às vezes voltam, seladas em garrafas, com datas que ainda não chegaram. A de Tobias voltou com um conselho de três verbos: ancorar, atravessar ou ficar. Nenhum deles é fugir.",
  },
  {
    id: "mare-baixa",
    title: "A Maré Baixa",
    category: "Fenômenos",
    body: "Depois da última noite, a maré fez o que as tábuas nunca previram: baixou de verdade, devagar, como um animal velho deitando para dormir. Na maré baixa, Porto Cinzento mostra o que guardava debaixo da água — e as pessoas, por fim, mostram o que guardavam umas das outras.",
  },
  // v9.0: as 12 páginas do diário de Tobias (colecionável dos Capítulos I–VI).
  {
    id: "pagina-tobias-1",
    title: "Diário de Tobias — Página I",
    category: "Diário de Tobias",
    body: "“Primeiro dia. Cheguei a Pedra Negra com uma mala, um relógio de bolso e a certeza de que faroleiro é quem não tem para onde ir. A vila inteira veio ver a luz acender. Quando o facho girou, girou para dentro — para as casas, para os rostos. Anotei no relatório: defeito na lente. Não era defeito. Era costume.”",
  },
  {
    id: "pagina-tobias-2",
    title: "Diário de Tobias — Página II",
    category: "Diário de Tobias",
    body: "“A luz não ilumina o mar. Ilumina a vila, para que alguma coisa, do fundo, possa ver quem está acordado. Os faroleiros antigos sabiam: a gente não acende o farol para os navios. Acende para a costa parecer menor do que o olhar que a mede. Apaguei às três. Reacendi às três e um. Medo também é um tipo de vigília.”",
  },
  {
    id: "pagina-tobias-3",
    title: "Diário de Tobias — Página III",
    category: "Diário de Tobias",
    body: "“Nasci na casa que hoje dorme embaixo do mar. Minha mãe pendurava as cortinas do lado de dentro das janelas que davam para a água, 'para a maré não aprender o caminho de volta'. Aprendi a ler nas tábuas de maré do meu pai. A primeira lição: o mar não sobe nem desce. Ele se aproxima e se afasta — como uma atenção.”",
  },
  {
    id: "pagina-tobias-4",
    title: "Diário de Tobias — Página IV",
    category: "Diário de Tobias",
    body: "“O sino tocou três vezes sem vento e sem mão. Anselmo jura que o quarto toque existe e chama pelo nome — e que é por isso que ele dorme com cera nos ouvidos: não por medo do som, mas por educação. 'Não se responde a quem chama de dentro da água', ele diz. Anselmo é o homem mais sensato desta costa. Que Deus nos ajude.”",
  },
  {
    id: "pagina-tobias-5",
    title: "Diário de Tobias — Página V",
    category: "Diário de Tobias",
    body: "“Desci ao Arquivo dos Nomes a convite de Inês — ninguém desce sem convite, nem o faroleiro. Vi meu nome no registro, com data. Não era a data da minha morte: era a data em que a maré ia chamar. Escrevi ao lado, a lápis, bem pequeno: 'estarei ocupado'. Inês fingiu não ver. Arquivistas fingem não ver as coisas mais importantes. É a forma deles de guardar.”",
  },
  {
    id: "pagina-tobias-6",
    title: "Diário de Tobias — Página VI",
    category: "Diário de Tobias",
    body: "“Anselmo me contou, falando do clima como sempre, que o pai dele ouviu o quarto toque e desceu à praia de madrugada, descalço, com a rede no ombro — como quem vai trabalhar. Voltou três dias depois, seco, sem rede e sem sombra, e viveu mais quarenta anos sem nunca mais olhar o mar de frente. 'O sino não matou meu pai', disse Anselmo. 'Só chamou ele para um serviço. Ele foi. Voltou aposentado de um jeito que ninguém entende.'”",
  },
  {
    id: "pagina-tobias-7",
    title: "Diário de Tobias — Página VII",
    category: "Diário de Tobias",
    body: "“Desci à caverna sob o farol com uma lamparina e uma corda, e encontrei as correntes: elos do tamanho de punhos, nomes gravados um a um — gerações de vigias que seguraram a maré pelo pulso. No fim da fileira, um elo em branco, ainda quente do forno. Entendi sem ninguém me dizer: a corrente não estava esperando um nome. Estava esperando uma mão. A minha servia.”",
  },
  {
    id: "pagina-tobias-8",
    title: "Diário de Tobias — Página VIII",
    category: "Diário de Tobias",
    body: "“Odete me emprestou dinheiro uma vez, em segredo, e anotou no caderninho: 'Tobias — uma dívida e meia'. A meia, ela explicou, era pelo café que eu nunca pagava. Devolvi tudo em peixes durante um inverno inteiro, e ela riscou a dívida com uma linha só, torta, de propósito: 'Para você lembrar que quitação também se anota'. Se um dia eu não voltar, é ela quem vai saber primeiro. Ela sempre sabe primeiro.”",
  },
  {
    id: "pagina-tobias-9",
    title: "Diário de Tobias — Página IX",
    category: "Diário de Tobias",
    body: "“Na casa onde nasci, debaixo do mar, o espelho continua pendurado — e reflete a sala como ela era, com a mesa posta e a lamparina acesa, como se a casa esperasse a família voltar para o jantar. Não toquei no espelho. Há portas que a gente atravessa uma vez só, e há espelhos que são portas que aprenderam a fingir. Deixei a página que faltava debaixo do relógio parado. Quem me procurar, procure direito.”",
  },
  {
    id: "pagina-tobias-10",
    title: "Diário de Tobias — Página X",
    category: "Diário de Tobias",
    body: "“A máquina tem quatro âncoras e nenhuma é de ferro: um olhar que não pisca (o farol), um lugar que guarda (a cidade), um livro que nomeia (o arquivo) e um peso que segura (as correntes). Fui eu que juntei as peças, em quarenta anos de vigília, uma por noite. Se você está lendo isto, sobrinho, a máquina está quase pronta — e eu já estou a caminho do único lugar de onde um faroleiro não volta para o jantar: o intervalo entre um minuto e outro.”",
  },
  {
    id: "pagina-tobias-11",
    title: "Diário de Tobias — Página XI",
    category: "Diário de Tobias",
    body: "“A última noite está marcada e eu não tenho medo — tenho pena. Pena da vila, que vai precisar segurar o minuto comigo ou no meu lugar. Pena de Lívia, que fala de mim no presente e vai ter razão por um tempo e depois não. E pena de quem vier depois: faroleiro não é quem acende a luz. É quem fica. Escrevi a carta. Que o mar a entregue com a data errada, como sempre — a data certa assustaria demais.”",
  },
  {
    id: "pagina-tobias-12",
    title: "Diário de Tobias — Página XII",
    category: "Diário de Tobias",
    body: "“Última página, escrita para quem juntar as outras onze: o diário não era um diário. Era um mapa. Cada página marca um lugar onde eu escondi uma parte do que sabia, porque saber tudo de uma vez é o que enlouquece os vigias. Se você leu até aqui, sabe o bastante para ficar — e ficar é o verbo mais perigoso de Porto Cinzento. Guarde este diário no meu quarto, no farol, atrás da lente. E quando a maré baixar de verdade, desça à praia e não responda se chamarem o seu nome. Responda se chamarem o meu. — T.V.”",
  },
  // v9.0: registros liberados ao ler cada Conto da Vila até o fim.
  {
    id: "conto-silas",
    title: "Conto — A Rede de Silas",
    category: "Contos da Vila",
    body: "Silas remenda a mesma rede há anos porque a rede é de seu pai — e porque, numa noite de maré impossível, ele pescou nela uma coisa que devolveu ao mar sem contar a ninguém. O conto 'A Rede de Silas' guarda o que ele nunca disse no cais: o que a rede trouxe, e por que ele a remenda em vez de queimá-la.",
  },
  {
    id: "conto-odete",
    title: "Conto — O Caderninho de Odete",
    category: "Contos da Vila",
    body: "Dona Odete anota favores, mentiras e dívidas num caderninho que ninguém lê. O conto 'O Caderninho de Odete' conta a primeira linha que ela escreveu — o nome de um hóspede que chegou sem sombra numa noite de maré baixa — e por que ela nunca mais hospedou ninguém sem sal na soleira.",
  },
  {
    id: "conto-ines",
    title: "Conto — A Página de Inês",
    category: "Contos da Vila",
    body: "Inês cataloga pessoas como livros e sabe que alguns volumes se leem sozinhos à noite. O conto 'A Página de Inês' conta a noite em que ela encontrou, no registro, uma página com o próprio nome escrito duas vezes — uma com a data de nascimento, outra sem data nenhuma — e a decisão que ela tomou com a tinta de maré.",
  },
  {
    id: "conto-marta",
    title: "Conto — O Canto de Marta",
    category: "Contos da Vila",
    body: "Marta aprendeu o canto do culto com a mãe, que aprendeu com a avó, de costas para a vila e de frente para o escuro. O conto 'O Canto de Marta' conta a noite em que ela cantou ao contrário pela primeira vez — e o que a maré devolveu, no dia seguinte, na porta da Rua das Redes.",
  },
  {
    id: "conto-anselmo",
    title: "Conto — A Cera de Anselmo",
    category: "Contos da Vila",
    body: "Anselmo toca o sino há cinquenta anos e dorme com cera nos ouvidos. O conto 'A Cera de Anselmo' conta o dia em que ele, ainda menino, ouviu o sino tocar quatro vezes — e por que a quarta foi a última que ele ouviu sem cera, embora o som continue voltando, de leve, nos dias de nevoeiro.",
  },
  {
    id: "conto-livia",
    title: "Conto — A Pergunta de Lívia",
    category: "Contos da Vila",
    body: "Lívia faz as perguntas que os adultos evitam e fala de Tobias no presente. O conto 'A Pergunta de Lívia' conta a tarde em que ela perguntou ao mar, em voz alta, onde o tio Tobias estava — e a resposta que veio escrita em pegadas, na lama, no sentido contrário ao das ondas.",
  },
];

export interface Achievement {
  id: string;
  title: string;
  description: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "primeira-pista", title: "Primeira pista", description: "Encontre sua primeira pista em Porto Cinzento." },
  { id: "colecionador", title: "Diário cheio", description: "Reúna 6 pistas numa única partida." },
  { id: "noite-inteira", title: "Noite inteira acordado", description: "Atravesse a meia-noite sem dormir." },
  { id: "sono-perigoso", title: "Sono em lugar errado", description: "Durma num lugar inapropriado e arque com as consequências." },
  { id: "sonho-profetico", title: "Sonho da maré", description: "Receba um sonho profético ao dormir." },
  { id: "alucinacao-grave", title: "A voz responde", description: "Alcance o nível mais grave de alucinação por falta de sono." },
  { id: "cinco-dias-acordado", title: "Cinco dias de vigília", description: "Fique 120 horas contínuas acordado e perca-se na própria loucura (final especial; não desbloqueia capítulo)." },
  { id: "reputacao", title: "Nome conhecido na vila", description: "Alcance reputação 3 com alguma facção de Porto Cinzento." },
  { id: "primeiro-final", title: "Primeiro final", description: "Complete o Capítulo I pela primeira vez." },
  { id: "todos-finais", title: "Todos os finais", description: "Descubra os cinco finais do Capítulo I." },
  { id: "codex-completo", title: "Arquivo completo", description: "Desbloqueie todos os registros do Codex." },
  { id: "primeiro-ritual", title: "Primeiro ritual", description: "Realize um ritual usando itens do inventário pelo diário." },
  { id: "confessou-mentira", title: "Verdade tardia", description: "Confesse uma mentira para quem você enganou — e arque com a reação." },
  { id: "cidade-submersa", title: "A cidade submersa", description: "Chegue ao Capítulo II: A Cidade Submersa." },
  { id: "final-cap2", title: "Final do Capítulo II", description: "Complete o Capítulo II pela primeira vez." },
  { id: "todos-finais-cap2", title: "Todos os finais da cidade", description: "Descubra os três finais do Capítulo II." },
  { id: "arquivo-dos-nomes", title: "O Arquivo dos Nomes", description: "Chegue ao Capítulo III: O Arquivo dos Nomes." },
  { id: "final-cap3", title: "Final do Capítulo III", description: "Complete o Capítulo III pela primeira vez." },
  { id: "todos-finais-cap3", title: "Todos os finais dos nomes", description: "Descubra os três finais do Capítulo III." },
  { id: "album-lugares", title: "Álbum de lugares", description: "Visite 8 lugares diferentes de Porto Cinzento e arredores." },
  { id: "conversa-clima", title: "Cinco minutos de conversa", description: "Converse com alguém sobre o clima — a ação mais curta da vila." },
  { id: "mare-alta", title: "A maré alta", description: "Chegue ao Capítulo IV: A Maré Alta." },
  { id: "final-cap4", title: "Final do Capítulo IV", description: "Complete o Capítulo IV pela primeira vez." },
  { id: "todos-finais-cap4", title: "Todos os finais da maré alta", description: "Descubra os três finais do Capítulo IV." },
  { id: "mare-parada", title: "O mar segurou a respiração", description: "Chegue ao Capítulo V, depois de concluir o Capítulo IV." },
  { id: "quatro-ancoras", title: "As quatro âncoras", description: "Descubra como farol, cidade, arquivo e correntes se ligam." },
  { id: "final-cap5", title: "Final do Capítulo V", description: "Complete o Capítulo V pela primeira vez." },
  { id: "todos-finais-cap5", title: "Todos os desfechos da maré parada", description: "Descubra os três desfechos do Capítulo V." },
  { id: "olho-nao-pisca", title: "A última noite", description: "Chegue ao Capítulo VI, depois de concluir o Capítulo V." },
  { id: "final-cap6", title: "O fim da história", description: "Complete o Capítulo VI e feche a história de Porto Cinzento." },
  { id: "todos-finais-cap6", title: "Todos os finais do abismo", description: "Descubra os quatro finais do Capítulo VI." },
  { id: "mare-baixa", title: "A maré baixou", description: "Chegue ao Capítulo VII: A Maré Baixa, o epílogo depois de qualquer final do Capítulo VI." },
  { id: "final-cap7", title: "Depois da última noite", description: "Complete o Capítulo VII e feche o diário de Porto Cinzento." },
  { id: "paginas-de-tobias", title: "O diário recomposto", description: "Encontre as 12 páginas do diário de Tobias escondidas pelos capítulos I a VI." },
  { id: "contos-da-vila", title: "Histórias da vila", description: "Leia os seis Contos da Vila: Silas, Odete, Inês, Marta, Anselmo e Lívia." },
];

export interface SleepEventDef {
  id: string;
  nodeId: string;
  weight: number;
  qualities: SleepQuality[];
  requiresItem?: string;
  requiresKnowledge?: number;
}

// Eventos aleatórios ao dormir fora de lugar seguro. O nó do evento volta
// para o nó de "acordar" guardado em returnNodeId.
export const SLEEP_EVENTS: SleepEventDef[] = [
  { id: "roubo", nodeId: "evento_roubo", weight: 3, qualities: ["improvisado", "perigoso"], requiresItem: "lanterna" },
  { id: "observado", nodeId: "evento_observado", weight: 4, qualities: ["improvisado", "perigoso"] },
  { id: "mare-sobe", nodeId: "evento_mare", weight: 3, qualities: ["perigoso"] },
  { id: "visita", nodeId: "evento_visita", weight: 2, qualities: ["improvisado", "perigoso"] },
  { id: "pescador", nodeId: "evento_pescador", weight: 3, qualities: ["improvisado", "perigoso"] },
  { id: "outro-lugar", nodeId: "evento_outro_lugar", weight: 2, qualities: ["perigoso"] },
];

// Sonhos possíveis ao dormir em lugar seguro (ou improvisado, raramente).
export const DREAM_NODES = ["sonho_biblioteca", "sonho_tobias", "sonho"];

export const TOTAL_ENDINGS = 23;
/** Final especial de loucura aos 120h acordado: registra, mas não conclui capítulo. */
export const MADNESS_ENDING_ID = "loucura-vigilia-120";
export const CAP1_ENDING_IDS = ["fuga", "guardiao", "olho", "loucura", "sino"];
export const CAP2_ENDING_IDS = ["cidade-selada", "vigia-submerso", "sino-submerso"];
export const CAP3_ENDING_IDS = ["nome-apagado", "arquivista-dos-nomes", "coro-dos-nomes"];
export const CAP4_ENDING_IDS = ["mare-contida", "travessia-da-mare", "ancora-de-porto-cinzento"];
export const CAP2_START_NODE = "c2_inicio";
export const CAP3_START_NODE = "c3_inicio";
export const CAP4_START_NODE = "c4_inicio";
export const CAP5_ENDING_IDS = ["vigia-da-mare-parada", "carta-para-o-amanha", "coro-ao-contrario"];
export const CAP6_ENDING_IDS = ["amanhecer-comum", "novo-intervalo", "nome-ao-mar", "olho-que-nao-pisca"];
export const CAP5_START_NODE = "c5_inicio";
export const CAP6_START_NODE = "c6_inicio";
export const CAP7_ENDING_IDS = ["mare-baixa"];
export const CAP7_START_NODE = "c7_inicio";

export const START_NODE = "carta1";

export const NODES: Record<string, StoryNode> = {
  carta1: {
    id: "carta1",
    scene: "hero",
    location: "A carta",
    minutes: 10,
    text: "A carta chegou sem selo, úmida, com cheiro de maresia e querosene. A letra era do seu tio Tobias, faroleiro de Pedra Negra havia quarenta anos — mas tremia como a de um homem escrevendo dentro de um barco em tempestade.",
    next: "carta2",
    onEnter: { clue: "carta", codex: "tobias" },
  },
  carta2: {
    id: "carta2",
    scene: "hero",
    location: "A carta",
    minutes: 15,
    speaker: "Carta de Tobias",
    text: "“{nome}, se eu sumir, não acenda a luz em meu lugar. Venha, sim — alguém precisa fechar a porta do farol por fora. Mas não olhe para a lente quando ela olhar para você. E se a maré sussurrar seu nome, não responda.”",
    next: "chegada",
  },
  chegada: {
    id: "chegada",
    scene: "porto",
    location: "Porto Cinzento",
    minutes: 20,
    text: "O ônibus o deixou na estrada de terra ao entardecer. Porto Cinzento se inclinava sobre o cais, casas tortas, gaivotas imóveis demais. Nenhum barco balançava: o mar estava liso como vidro escuro, esperando.",
    onEnter: { codex: "porto-cinzento", item: "lanterna" },
    choices: [
      {
        label: "Falar com o pescador no cais",
        minutes: 10,
        hint: "Ele finge consertar a mesma rede há muito tempo.",
        next: "silas1",
      },
      {
        label: "Examinar o barco encalhado",
        minutes: 15,
        hint: "Há marcas estranhas no casco.",
        next: "barco1",
      },
      {
        label: "Ir direto ao arquivo da vila",
        minutes: 12,
        hint: "Procurar registros do seu tio.",
        next: "arquivo_porta",
      },
      {
        label: "Procurar a pensão da Dona Odete",
        minutes: 15,
        hint: "Um teto, café forte e uma cama segura para a noite.",
        next: "pensao1",
      },
    ],
  },
  silas1: {
    id: "silas1",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Silas, o pescador",
    text: "“Você tem os olhos do Tobias. Pena.” O velho não levantou a cabeça da rede. “Ele era o único aqui que dormia de costas para o mar. O resto de nós dorme de frente, pra ver o que vem.”",
    choices: [
      {
        label: "“O que aconteceu na última noite dele?”",
        minutes: 10,
        next: "silas_tio",
      },
      {
        label: "“Por que o farol continua aceso?”",
        minutes: 10,
        next: "silas_farol",
      },
      {
        label: "Conversar sobre o clima e a maré",
        minutes: 5,
        hint: "Cinco minutos de conversa fiada. Silas repara em quem tem pressa — e em quem não tem.",
        next: "silas_clima",
      },
      {
        label: "Ajudar Silas a remendar a rede",
        minutes: 45,
        hint: "Mãos ocupadas soltam línguas.",
        next: "silas_rede",
      },
      {
        label: "Mentir: “Tobias deixou um recado para você”",
        minutes: 8,
        hint: "Uma mentira gentil. Silas vai lembrar dela.",
        next: "silas_mentira",
      },
    ],
  },
  silas_tio: {
    id: "silas_tio",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Silas, o pescador",
    text: "“Na última noite, a luz girou ao contrário. Três voltas. Depois parou apontada pra vila, como um olho aberto. De manhã, a porta do farol estava fechada por dentro — e o Tobias, em lugar nenhum.”",
    onEnter: { clue: "ultima_noite" },
    next: "rua",
  },
  silas_farol: {
    id: "silas_farol",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Silas, o pescador",
    text: "“Acesa? Rapaz, ninguém acende aquilo. Ela acende sozinha quando a maré baixa demais. O farol não é pra guiar navio nenhum. É pra gente saber onde o escuro está olhando.”",
    onEnter: { knowledge: 1, codex: "farol" },
    next: "rua",
  },
  silas_clima: {
    id: "silas_clima",
    scene: "porto",
    location: "O cais",
    minutes: 5,
    speaker: "Silas, o pescador",
    text: "“Tempo fechando”, disse Silas, olhando um céu sem nuvens. “Quando o mar fica liso assim, é porque ele está escutando. Amanhã a maré baixa mais do que devia. Anota aí: quem fala do clima aqui, no fundo, está falando de outra coisa.”",
    onEnter: { achievement: "conversa-clima" },
    choices: [
      {
        label: "“O que aconteceu na última noite dele?”",
        minutes: 10,
        next: "silas_tio",
      },
      {
        label: "Ajudar Silas a remendar a rede",
        minutes: 45,
        hint: "Mãos ocupadas soltam línguas.",
        next: "silas_rede",
      },
      {
        label: "Seguir para a Rua das Redes",
        minutes: 8,
        next: "rua",
      },
    ],
  },
  barco1: {
    id: "barco1",
    scene: "porto",
    location: "O cais",
    minutes: 15,
    text: "O barco estava encalhado na lama, cercado de sal grosso em círculo perfeito. No casco, fileiras de escamas negras cresciam para dentro da madeira, como se algo tivesse tentado nascer através dele.",
    choices: [
      {
        label: "Tocar nas escamas",
        minutes: 5,
        hint: "Elas estão mornas. Isso é o pior.",
        next: "barco_tocar",
      },
      {
        label: "Afastar-se sem tocar",
        minutes: 5,
        next: "rua",
        effects: { clue: "escamas" },
      },
    ],
  },
  barco_tocar: {
    id: "barco_tocar",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    text: "Sob seus dedos, as escamas se abriram como pálpebras. Por um instante, você ouviu — de dentro da madeira — uma respiração lenta, paciente, do tamanho de uma caverna. Você recuou tropeçando no círculo de sal.",
    onEnter: { strain: 10, clue: "escamas", knowledge: 1 },
    next: "rua",
  },
  rua: {
    id: "rua",
    scene: "porto",
    location: "Rua das Redes",
    minutes: 12,
    text: "Na rua estreita, uma velha de xale preto o esperava como quem espera um trem atrasado. “{nome}”, disse ela, sem que você tivesse dito seu nome. “Seu tio me devia um favor. Vou cobrar de você: aceite isto.”",
    choices: [
      {
        label: "Aceitar o que ela oferece",
        minutes: 10,
        next: "marta",
      },
      {
        label: "Recusar e seguir para o arquivo",
        minutes: 12,
        hint: "Ninguém aqui oferece nada de graça.",
        next: "arquivo_porta",
        effects: { reputation: { faction: "culto", amount: -1 }, flag: "mem_recusou_marta" },
      },
      {
        label: "“Como você sabe o meu nome?”",
        minutes: 8,
        next: "marta_nome",
      },
    ],
  },
  marta: {
    id: "marta",
    scene: "porto",
    location: "Rua das Redes",
    minutes: 10,
    speaker: "Marta, a viúva",
    text: "Ela colocou em sua mão um amuleto de sal prensado, frio como gelo. “Se a luz olhar para você, mostre isto. O sal lembra o mar de quando ele era só mar.” Depois entrou numa casa sem número e fechou a porta duas vezes.",
    onEnter: {
      item: "amuleto",
      flag: "mem_aceitou_amuleto",
      codex: "selo-de-sal",
      strain: -5,
      reputation: { faction: "culto", amount: 1 },
    },
    next: "arquivo_porta",
  },
  arquivo_porta: {
    id: "arquivo_porta",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    text: "O arquivo da vila cheirava a papel velho e vela. Atrás da mesa, uma mulher de óculos redondos lia um livro sem título. “Família do Tobias”, afirmou ela. “Sente-se. Os mortos aqui têm pressa, os vivos nem tanto.”",
    speaker: "Inês, a arquivista",
    next: "arquivo_busca",
  },
  arquivo_busca: {
    id: "arquivo_busca",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    text: "Inês apontou três pilhas sobre a mesa. “Ele deixou coisas espalhadas de propósito, para quem viesse depois juntar. Escolha por onde começar — o resto a noite cobra.”",
    choices: [
      {
        label: "Ler o diário do seu tio",
        minutes: 20,
        next: "diario",
      },
      {
        label: "Estudar as tábuas de maré",
        minutes: 30,
        next: "tabuas",
      },
      {
        label: "Olhar os retratos antigos",
        minutes: 15,
        next: "retratos",
      },
      {
        label: "Perguntar a Inês sobre o sono da vila",
        minutes: 12,
        hint: "Ela boceja como quem não dorme há dias — ou anos.",
        next: "ines_sono",
        hideIfFlag: "falou_sono",
      },
    ],
  },
  diario: {
    id: "diario",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 20,
    speaker: "Diário de Tobias",
    text: "“A lente não amplia a luz. Ela concentra o olhar. Quem fica diante dela vira uma espécie de fechadura — e eu sinto a chave girando um pouco mais a cada ano. Se eu sumir, foi porque a porta finalmente abriu para dentro.”",
    onEnter: { clue: "diario", knowledge: 1 },
    next: "arquivo_mais",
  },
  tabuas: {
    id: "tabuas",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 30,
    text: "As tábuas de maré de Tobias não seguiam a lua. Seguiam outra coisa: os intervalos encolhiam ano a ano, como uma respiração acelerando. Na última página, uma única anotação: “Ele está acordando mais rápido.”",
    onEnter: { clue: "tabuas", knowledge: 1, codex: "mare" },
    next: "arquivo_mais",
  },
  retratos: {
    id: "retratos",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    text: "Retratos de faroleiros de dois séculos, todos com os olhos riscados a tinta. No último, o do seu tio, os riscos ainda estavam frescos. Atrás da moldura, alguém escondera uma lista de nomes — o seu era o último.",
    onEnter: { clue: "retratos", strain: 5 },
    next: "arquivo_mais",
  },
  arquivo_mais: {
    id: "arquivo_mais",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Inês, a arquivista",
    text: "“A noite está caindo e o sino vai tocar”, disse Inês, apagando a vela com os dedos. “Leve uma última coisa daqui, {nome}. Escolha bem: neste lugar, até as gavetas têm opinião.”",
    choices: [
      {
        label: "Revirar a gaveta da mesa",
        minutes: 15,
        hint: "Algo de metal tilinta lá dentro.",
        next: "gaveta",
      },
      {
        label: "Abrir o livro sem título",
        minutes: 20,
        hint: "Inês não tenta impedir você. Isso assusta mais.",
        next: "livro",
      },
      {
        label: "Não levar nada e sair",
        minutes: 8,
        next: "noite",
        effects: { strain: -5 },
      },
      {
        label: "Ajudar Inês a catalogar os registros",
        minutes: 60,
        hint: "Uma hora entre papéis. Ela nota quem ajuda.",
        next: "catalogar",
        hideIfFlag: "catalogou",
      },
      {
        label: "Dormir na poltrona do arquivo",
        minutes: 240,
        hint: "Improvisado: Inês vigia, mas as gavetas têm opinião. (sono de 4h)",
        next: "acorda_arquivo",
        sleep: { hours: 4, quality: "improvisado", place: "a poltrona do arquivo" },
      },
    ],
  },
  gaveta: {
    id: "gaveta",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    text: "Na gaveta, entre pregos tortos e dentes de tubarão, uma chave de latão pesada, com um olho gravado no cabo. Inês assentiu, como quem vê uma peça de xadrez se mover sozinha.",
    onEnter: { item: "chave" },
    next: "noite",
  },
  livro: {
    id: "livro",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 20,
    text: "O livro não tinha palavras — tinha desenhos do mesmo olho, página após página, cada vez maior, cada vez mais perto da superfície do papel. Na última página, o olho estava fechado. Você teve a certeza de que ele fingia.",
    onEnter: { knowledge: 2, strain: 10, codex: "olho" },
    next: "noite",
  },
  noite: {
    id: "noite",
    scene: "porto",
    location: "A noite cai",
    minutes: 15,
    text: "O sino da capela tocou uma vez, embora faltasse muito para a meia-noite. Da praia, subiu um canto grave, em muitas vozes, numa língua feita só de vogais. A luz do farol, lá no alto, começou a girar — devagar, para o lado errado.",
    choices: [
      {
        label: "Seguir o canto até a praia",
        minutes: 20,
        hint: "Saber é uma forma de armadura. Ou de isca.",
        next: "procissao",
      },
      {
        label: "Voltar à pensão e dormir em segurança",
        minutes: 420,
        hint: "Cama, sal na soleira e a Dona Odete de vigia. (sono de 7h)",
        next: "acorda",
        sleep: { hours: 7, quality: "seguro", place: "o quarto da pensão" },
      },
      {
        label: "Dormir encostado no barco encalhado",
        minutes: 300,
        hint: "Perigoso: a maré sobe, e nem tudo que anda na praia é gente. (sono de 5h)",
        next: "acorda_cais",
        sleep: { hours: 5, quality: "perigoso", place: "o barco encalhado" },
      },
      {
        label: "Ficar acordado vigiando a rua e o sino",
        minutes: 150,
        hint: "Quem vigia vê mais — e é visto de volta. O cansaço cobra.",
        next: "vigilia_rua",
        effects: { fatigue: 14 },
      },
      {
        label: "Subir direto ao farol",
        minutes: 25,
        hint: "Fechar a porta por fora, como ele pediu.",
        next: "farol_base",
      },
    ],
  },
  procissao: {
    id: "procissao",
    scene: "praia",
    location: "A praia",
    minutes: 25,
    text: "Na areia exposta pela maré impossível, dezenas de moradores cantavam de costas para a vila. Diante deles, o fundo do mar descoberto brilhava com poças que refletiam um céu com estrelas erradas.",
    onEnter: { strain: 10, clue: "canto", codex: "culto", knowledge: 1 },
    choices: [
      {
        label: "Escutar até o fim do canto",
        minutes: 35,
        hint: "Cada verso ensina. Cada verso cobra.",
        next: "procissao_fim",
      },
      {
        label: "Fugir para o farol",
        minutes: 20,
        next: "farol_base",
      },
      {
        label: "Juntar-se ao canto, de costas para a vila",
        minutes: 30,
        hint: "Marta e os dela reconheceriam você. O culto também.",
        next: "canto_junto",
        requiresReputation: { faction: "culto", min: 1 },
      },
      {
        label: "Esconder-se e observar as pegadas",
        minutes: 20,
        hint: "Contar quem desceu — e quem não voltou.",
        next: "pegadas_praia",
      },
    ],
  },
  procissao_fim: {
    id: "procissao_fim",
    scene: "praia",
    location: "A praia",
    minutes: 15,
    text: "No último verso, todos pararam ao mesmo tempo — e viraram a cabeça para você, sem virar o corpo. O canto não era uma oração. Era uma contagem regressiva, e você acabara de entender para quê: o farol precisava de um novo olho.",
    onEnter: { strain: 15, knowledge: 2 },
    next: "farol_base",
  },
  sonho: {
    id: "sonho",
    scene: "abismo",
    location: "O sonho",
    minutes: 30,
    text: "Você sonhou com o fundo do mar como uma catedral afundada, e com algo imenso dormindo entre as colunas, respirando marés. Ele abriu um olho do tamanho de uma lua e, com infinita gentileza, sussurrou seu nome.",
    onEnter: { strain: 6, codex: "sonhos", knowledge: 1, achievement: "sonho-profetico" },
    next: "__return__",
  },
  acorda: {
    id: "acorda",
    scene: "pensao",
    location: "A pensão",
    minutes: 10,
    text: "Você acordou com o sino da meia-noite e areia molhada nos pés, embora tivesse trancado a porta. Na janela, a luz do farol parou apontada para o seu quarto. Não havia mais amanhã para adiar.",
    next: "farol_base",
  },
  farol_base: {
    id: "farol_base",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 15,
    text: "A trilha de pedra negra terminava numa porta de ferro, fechada — como Tobias pedira — por fora. Acima, a luz girava para o lado errado, e cada volta fazia as sombras da vila se moverem um instante atrasadas.",
    onEnter: { codex: "farol" },
    choices: [
      {
        label: "Abrir com a chave de latão",
        minutes: 5,
        requiresItem: "chave",
        next: "escada",
      },
      {
        label: "Escalar pela janela quebrada",
        minutes: 15,
        hint: "Vidro, vento e uma queda longa.",
        next: "janela",
      },
      {
        label: "Bater na porta e chamar seu tio",
        minutes: 8,
        hint: "Ele pediu para não responder a vozes. Não disse nada sobre chamar.",
        next: "bater",
      },
      {
        label: "Descansar encostado na pedra negra",
        minutes: 120,
        hint: "Perigoso: dormir aos pés do farol é dormir sob o olhar dele. (sono de 2h)",
        next: "acorda_farol",
        sleep: { hours: 2, quality: "perigoso", place: "a pedra negra do farol" },
        hideIfFlag: "descansou_farol",
      },
    ],
  },
  janela: {
    id: "janela",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 10,
    text: "Você escalou a pedra negra com as mãos sangrando e entrou pela janela quebrada. Lá dentro, o ar cheirava a ozônio e a algo doce demais, como fruta apodrecendo no escuro.",
    onEnter: { strain: 5 },
    next: "escada",
  },
  bater: {
    id: "bater",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 10,
    text: "Você bateu três vezes. Do outro lado, depois de um silêncio enorme, alguém bateu três vezes de volta — com o ritmo exato do seu coração. A fechadura girou sozinha.",
    onEnter: { strain: 10, knowledge: 1 },
    next: "escada",
  },
  escada: {
    id: "escada",
    scene: "farol",
    location: "A escada do farol",
    minutes: 20,
    text: "A escada em espiral subia mais degraus do que a torre comportava. Nas paredes, gerações de faroleiros haviam riscado contagens de dias — todas terminavam de repente, no meio de uma semana qualquer.",
    choices: [
      {
        label: "Subir contando os degraus",
        minutes: 20,
        hint: "Números são uma âncora.",
        next: "lampada",
        effects: { strain: -5 },
      },
      {
        label: "Subir sem olhar para as paredes",
        minutes: 15,
        next: "lampada",
      },
      {
        label: "Ler as últimas inscrições",
        minutes: 20,
        hint: "A caligrafia piora conforme sobe.",
        next: "inscricoes",
      },
      {
        label: "Sentar num degrau e cochilar um pouco",
        minutes: 60,
        hint: "Perigoso: a escada tem mais degraus quando você acorda. (sono de 1h)",
        next: "acorda_escada",
        sleep: { hours: 1, quality: "perigoso", place: "um degrau da escada do farol" },
        hideIfFlag: "cochilou_escada",
      },
    ],
  },
  inscricoes: {
    id: "inscricoes",
    scene: "farol",
    location: "A escada do farol",
    minutes: 20,
    text: "A última inscrição, na letra do seu tio, dizia: “A lente é uma fechadura. O faroleiro é a chave. Se você está lendo isto, a fechadura já escolheu a próxima chave. Desculpe, {nome}.” Ele sabia. Ele sempre soube que você viria.",
    onEnter: { clue: "mecanismo", knowledge: 1, strain: 5 },
    next: "lampada",
  },
  lampada: {
    id: "lampada",
    scene: "lente",
    location: "A sala da lente",
    minutes: 15,
    text: "A lente ocupava a sala inteira: anéis de vidro e latão ao redor de uma chama que não queimava — pulsava. E no centro da chama, como uma pupila, algo olhou para você de muito, muito longe. O mar inteiro prendeu a respiração.",
    onEnter: { strain: 10, codex: "olho" },
    next: "voz",
  },
  voz: {
    id: "voz",
    scene: "lente",
    location: "A sala da lente",
    minutes: 10,
    speaker: "A voz na chama",
    text: "“{nome}.” A voz era do seu tio e de todas as marés ao mesmo tempo. “A porta precisa de um olho para continuar fechada. O meu cansou. Escolha depressa: a maré está contando.”",
    choices: [
      {
        label: "Apagar a chama e fugir",
        minutes: 15,
        hint: "Fechar a porta por fora. Para sempre, talvez.",
        next: "final_fuga1",
      },
      {
        label: "Completar o Selo de Sal ao redor da lente",
        minutes: 40,
        hint: "O sal lembra o mar de quando ele era só mar.",
        requiresItem: "amuleto",
        next: "final_guardiao1",
      },
      {
        label: "Usar o que aprendeu para selar a lente",
        minutes: 30,
        hint: "Conhecimento também é um ritual.",
        requiresKnowledge: 4,
        next: "final_guardiao1",
      },
      {
        label: "Olhar dentro do olho",
        minutes: 10,
        hint: "Saber, finalmente, o que está do outro lado.",
        next: "final_olho1",
      },
      {
        label: "Responder com o quarto toque do sino",
        minutes: 5,
        hint: "Contar os toques — e passar de três, de propósito.",
        requiresClue: "sino",
        next: "final_sino1",
      },
    ],
  },
  final_fuga1: {
    id: "final_fuga1",
    scene: "lente",
    location: "A sala da lente",
    minutes: 15,
    text: "Você apagou a chama com as mãos nuas. O escuro que se seguiu não era ausência de luz — era presença de outra coisa, recuando devagar, decepcionada. Você desceu a escada correndo, sem contar os degraus, e trancou a porta por fora.",
    next: "final_fuga2",
  },
  final_fuga2: {
    id: "final_fuga2",
    onEnter: { flag: "cap1_fuga" },
    scene: "porto",
    location: "Porto Cinzento, ao amanhecer",
    minutes: 15,
    text: "Ao amanhecer, a maré voltou ao normal e os moradores fingiram que nada acontecera, com a prática de quem finge há séculos. Você partiu sem olhar para trás. Mas em noites de lua cheia, seu reflexo em qualquer vidro demora um instante a mais para piscar.",
    ending: {
      id: "fuga",
      title: "Final I — A Luz Apagada",
      subtitle: "Você fechou a porta. Ela continua lá.",
    },
  },
  final_guardiao1: {
    id: "final_guardiao1",
    scene: "lente",
    location: "A sala da lente",
    minutes: 15,
    text: "Você desenhou o selo ao redor da lente, sal e cinza, verso e contagem, enquanto a chama pulsava cada vez mais devagar. A voz do seu tio, por um instante, foi só a voz do seu tio: “Obrigado. Agora descanse por mim — e não deixe a luz olhar sozinha.”",
    next: "final_guardiao2",
  },
  final_guardiao2: {
    id: "final_guardiao2",
    onEnter: { flag: "cap1_guardiao" },
    scene: "hero",
    location: "Farol de Pedra Negra",
    minutes: 15,
    text: "A luz voltou a girar para o lado certo. Porto Cinzento dormiu uma noite inteira pela primeira vez em décadas. Você ficou — não preso, mas de vigia, como todos os faroleiros antes de você. Nas noites calmas, escreve cartas. Cartas longas e bem-humoradas.",
    ending: {
      id: "guardiao",
      title: "Final II — O Novo Guardião",
      subtitle: "Alguém precisa olhar de volta. Agora é você.",
    },
  },
  final_olho1: {
    id: "final_olho1",
    scene: "abismo",
    location: "Do outro lado",
    minutes: 15,
    text: "Você olhou. E o que estava do outro lado — imenso, antigo, indiferente como o fundo do oceano — olhou de volta, e nesse olhar cabiam todos os faroleiros, todas as marés, todos os nomes sussurrados. Você entendeu tudo. Esse foi o problema.",
    onEnter: { strain: 25 },
    next: "final_olho2",
  },
  final_olho2: {
    id: "final_olho2",
    onEnter: { flag: "cap1_olho" },
    scene: "abismo",
    location: "Do outro lado",
    minutes: 15,
    text: "Encontraram você ao amanhecer na praia, sorrindo para o horizonte, repetindo coordenadas de estrelas que não existem em nenhum catálogo. Às vezes, quando a maré baixa, você canta. Os moradores escutam de longe, com respeito — e com medo de entender.",
    ending: {
      id: "olho",
      title: "Final III — O Olho Aberto",
      subtitle: "Você sabe. Agora não consegue mais não saber.",
    },
  },
  final_loucura: {
    id: "final_loucura",
    onEnter: { flag: "cap1_loucura" },
    scene: "abismo",
    location: "A maré interior",
    minutes: 15,
    text: "Em algum ponto, a sua mente fez o que a costa faz diante de uma onda grande demais: cedeu. A maré entrou e não saiu mais. Dizem que você ainda anda pelas ruas de Porto Cinzento, tapando os ouvidos, fugindo de um nome que só você escuta.",
    ending: {
      id: "loucura",
      title: "Final IV — A Maré Interior",
      subtitle: "Sua clareza se apagou. A maré, não.",
    },
  },
  // --- Pensão da Dona Odete ---
  pensao1: {
    id: "pensao1",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 15,
    speaker: "Dona Odete",
    text: "A pensão cheirava a café forte e sal. Dona Odete, de avental impecável e olhar de quem já viu o mar fazer coisas, mediu você da cabeça aos pés. “Sobrinho do Tobias. Ele me devia três meses e um segredo. O quarto do fundo é seu — se prometer trancar a porta duas vezes.”",
    onEnter: { codex: "pensao" },
    choices: [
      {
        label: "Perguntar pelos relógios parados",
        minutes: 12,
        hint: "Todos marcam 3h33. Todos.",
        next: "pensao_relogios",
        hideIfFlag: "viu_relogios",
      },
      {
        label: "Aceitar o café e a chave do quarto",
        minutes: 15,
        hint: "Café forte espanta o sono — por um tempo.",
        next: "pensao_cafe",
        hideIfFlag: "pegou_chave_pensao",
      },
      {
        label: "Mentir sobre o motivo da visita",
        minutes: 8,
        hint: "“Só vim vender a casa.” Odete vai lembrar.",
        next: "pensao_mentira",
      },
      {
        label: "Seguir para o arquivo da vila",
        minutes: 12,
        next: "arquivo_porta",
      },
      {
        label: "Voltar para a Rua das Redes",
        minutes: 10,
        next: "rua",
      },
    ],
  },
  pensao_mentira: {
    id: "pensao_mentira",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "“Vender a casa”, repetiu Odete, devagar, como quem prova um peixe estragado. “Seu tio dizia que você mentia mal desde criança, {nome}.” Ela não discutiu. Só anotou alguma coisa num caderninho atrás do balcão — e o caderninho, você percebeu, já tinha seu nome na capa.",
    onEnter: { flag: "mem_mentiu_odete" },
    choices: [
      {
        label: "Aceitar o café e a chave do quarto",
        minutes: 15,
        next: "pensao_cafe",
        hideIfFlag: "pegou_chave_pensao",
      },
      { label: "Seguir para o arquivo da vila", minutes: 12, next: "arquivo_porta" },
      { label: "Voltar para a Rua das Redes", minutes: 10, next: "rua" },
    ],
  },
  silas_mentira: {
    id: "silas_mentira",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Silas, o pescador",
    text: "Você inventou um recado — “ele disse que a rede aguenta mais um inverno” — e viu os ombros do velho baixarem, aliviados. “Aguenta”, repetiu Silas, quase sorrindo. A mentira funcionou. É exatamente por isso que ela vai pesar: em Porto Cinzento, ninguém esquece uma palavra dita no cais.",
    onEnter: {
      flag: "mem_mentiu_silas",
      reputation: { faction: "pescadores", amount: 1 },
    },
    next: "rua",
  },
  pensao_relogios: {
    id: "pensao_relogios",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "“Pararam todos às três e trinta e três, na noite em que seu tio sumiu. Não deixo ninguém dar corda. Relógio que anda, aqui, chama atenção de quem conta o tempo do outro lado.” Ela serviu café sem você pedir. “Durma sob meu teto, {nome}. Na rua, o sono tem dono.”",
    onEnter: { clue: "relogio_parado", flag: "viu_relogios", knowledge: 1 },
    choices: [
      {
        label: "Aceitar o café e a chave do quarto",
        minutes: 15,
        next: "pensao_cafe",
        hideIfFlag: "pegou_chave_pensao",
      },
      { label: "Seguir para o arquivo da vila", minutes: 12, next: "arquivo_porta" },
      { label: "Voltar para a Rua das Redes", minutes: 10, next: "rua" },
    ],
  },
  pensao_cafe: {
    id: "pensao_cafe",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    text: "O café era amargo como remédio e quente como um aviso. A chave do quarto pesava mais do que devia. “Sal na soleira, porta trancada duas vezes, e se ouvir seu nome do corredor, não responda”, recitou Odete. “Regras da casa.”",
    onEnter: {
      item: "chave_pensao",
      items: ["cafe"],
      flag: "pegou_chave_pensao",
      fatigue: -12,
      clue: "sal_negro",
    },
    choices: [
      { label: "Seguir para o arquivo da vila", minutes: 12, next: "arquivo_porta" },
      { label: "Voltar para a Rua das Redes", minutes: 10, next: "rua" },
    ],
  },
  // --- Silas e Lívia ---
  silas_rede: {
    id: "silas_rede",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Lívia",
    text: "Você remendou a rede em silêncio, e o silêncio fez o trabalho. Uma moça de trança escura sentou-se ao lado com outra rede. “Sou Lívia. Meu pai não fala, mas eu falo: quando o sino toca sozinho, conte os toques. Três avisam. O quarto chama alguém pelo nome.” Silas grunhiu — o que, nele, era aprovação.",
    onEnter: {
      reputation: { faction: "pescadores", amount: 2 },
      clue: "sino",
      codex: "livia",
      flag: "mem_ajudou_silas",
    },
    next: "rua",
  },
  marta_nome: {
    id: "marta_nome",
    scene: "porto",
    location: "Rua das Redes",
    minutes: 12,
    speaker: "Marta, a viúva",
    text: "“Seu nome estava na lista do arquivo antes de você nascer, {nome}. Não fui eu que aprendi seu nome — foi a vila que decorou.” Ela estendeu o amuleto de novo, paciente como a maré. “Aceite. Quem recusa presente aqui, recebe visita depois.”",
    onEnter: { strain: 5, knowledge: 1, clue: "lista_nomes" },
    choices: [
      { label: "Aceitar o amuleto", minutes: 5, next: "marta" },
      {
        label: "Recusar mesmo assim",
        minutes: 5,
        next: "arquivo_porta",
        effects: { reputation: { faction: "culto", amount: -1 }, flag: "mem_recusou_marta" },
      },
    ],
  },
  // --- Inês e o sono da vila ---
  ines_sono: {
    id: "ines_sono",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    speaker: "Inês, a arquivista",
    text: "“Preste atenção, porque isto salva vidas: aqui, o relógio é uma arma. Fique acordado demais e começa a ouvir seu nome em lugares vazios. Depois vê figuras na borda da visão. Depois conversa com elas — e elas respondem coisas que você não devia saber.” Inês bocejou. “Dormir é esconderijo. Mas durma em lugar seguro, ou o sono cobra pedágio.”",
    onEnter: { clue: "vigilia", codex: "vigilia", flag: "falou_sono" },
    choices: [
      {
        label: "“E a lista de nomes que a maré chamou?”",
        minutes: 15,
        next: "ines_lista",
      },
      {
        label: "Agradecer e voltar às pilhas de registros",
        minutes: 10,
        next: "arquivo_busca",
        effects: { reputation: { faction: "arquivo", amount: 1 } },
      },
    ],
  },
  ines_lista: {
    id: "ines_lista",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    speaker: "Inês, a arquivista",
    text: "Inês abriu um caderno de capa preta. Nomes e datas, séculos deles. Perto do fim, o nome do seu tio — e depois, com tinta ainda fresca, o seu. A data ao lado ainda não tinha chegado. “Eu registro. Não explico”, disse ela, fechando o caderno depressa demais.",
    onEnter: { clue: "lista_nomes", strain: 5, knowledge: 1 },
    next: "arquivo_busca",
  },
  catalogar: {
    id: "catalogar",
    scene: "arquivo",
    location: "Arquivo da vila",
    text: "Você passou uma hora catalogando registros de faroleiros mortos, e Inês, aos poucos, parou de vigiar suas mãos. Entre duas fichas, uma fotografia encharcada: um faroleiro antigo diante da lente — e atrás dele, na chama, um olho aberto. Inês fingiu não ver você guardar a foto.",
    minutes: 60,
    onEnter: {
      reputation: { faction: "arquivo", amount: 2 },
      clue: "foto_molhada",
      flag: "catalogou",
    },
    next: "noite",
  },
  acorda_arquivo: {
    id: "acorda_arquivo",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    text: "Você acordou na poltrona com o pescoço duro e a sensação de ter sido lido enquanto dormia. Inês colocou uma xícara ao seu lado sem dizer nada. Lá fora, a noite já era dona da rua — e o canto subia da praia.",
    choices: [
      { label: "Seguir o canto até a praia", minutes: 20, next: "procissao" },
      {
        label: "Ir à pensão dormir de verdade",
        minutes: 360,
        hint: "Sono seguro de 6h, sob o teto da Dona Odete.",
        next: "acorda",
        sleep: { hours: 6, quality: "seguro", place: "o quarto da pensão" },
      },
      { label: "Subir direto ao farol", minutes: 25, next: "farol_base" },
    ],
  },
  acorda_cais: {
    id: "acorda_cais",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    text: "Você acordou encostado no barco encalhado, com a roupa úmida e o coração disparado, sem saber quanto tempo o escuro tinha ficado olhando. A luz do farol girava para o lado errado, cada vez mais depressa.",
    choices: [
      { label: "Subir ao farol agora", minutes: 25, next: "farol_base" },
      { label: "Seguir o canto até a praia", minutes: 20, next: "procissao" },
      {
        label: "Procurar a pensão e dormir em segurança",
        minutes: 360,
        hint: "Sono seguro de 6h, sob o teto da Dona Odete.",
        next: "acorda",
        sleep: { hours: 6, quality: "seguro", place: "o quarto da pensão" },
      },
    ],
  },
  // --- Vigília na rua ---
  vigilia_rua: {
    id: "vigilia_rua",
    scene: "porto",
    location: "Rua das Redes, de madrugada",
    minutes: 20,
    speaker: "Anselmo, o sineiro",
    text: "Você vigiou a rua vazia até o sino tocar sozinho — uma, duas, três vezes. Na quarta badalada que não veio, um velho de cera nos ouvidos saiu da capela. “Anselmo. Eu cuido do sino, e o sino cuida de não chamar ninguém.” Ele olhou suas olheiras. “Vá dormir, {nome}. Quem vigia demais começa a ser vigiado.”",
    onEnter: { clue: "sino", codex: "sino", strain: 5 },
    choices: [
      { label: "Seguir o canto até a praia", minutes: 20, next: "procissao" },
      {
        label: "Obedecer e dormir na pensão",
        minutes: 360,
        hint: "Sono seguro de 6h, sob o teto da Dona Odete.",
        next: "acorda",
        sleep: { hours: 6, quality: "seguro", place: "o quarto da pensão" },
      },
      {
        label: "Continuar acordado, vigiando o farol",
        minutes: 150,
        hint: "O cansaço vai cobrar — em alucinações.",
        next: "vigilia_farol",
        effects: { fatigue: 16 },
      },
      { label: "Subir ao farol", minutes: 25, next: "farol_base" },
    ],
  },
  vigilia_farol: {
    id: "vigilia_farol",
    scene: "farol",
    location: "Rua das Redes, antes do amanhecer",
    minutes: 20,
    text: "A luz do farol parou apontada para você por tempo demais. Na borda da sua visão, uma figura alta demais atravessou a rua — e quando você virou a cabeça, só havia pegadas molhadas no calçamento seco. Seu nome, sussurrado de uma janela fechada, soou quase gentil.",
    onEnter: { strain: 8, knowledge: 1, clue: "pegadas" },
    choices: [
      { label: "Subir ao farol antes que piore", minutes: 25, next: "farol_base" },
      {
        label: "Correr para a pensão e dormir",
        minutes: 360,
        hint: "Sono seguro de 6h, sob o teto da Dona Odete.",
        next: "acorda",
        sleep: { hours: 6, quality: "seguro", place: "o quarto da pensão" },
      },
    ],
  },
  canto_junto: {
    id: "canto_junto",
    scene: "praia",
    location: "A praia",
    minutes: 20,
    text: "Você cantou com eles, vogais sem língua, de costas para a vila. Marta apertou seu ombro como quem reconhece um parente. No último verso, você entendeu a contagem — e entendeu também que o culto não serve ao olho: eles negociam com ele, noite após noite, para que ele olhe para outro lugar.",
    onEnter: {
      knowledge: 2,
      strain: 10,
      clue: "canto",
      flag: "mem_cantou_culto",
      reputation: { faction: "culto", amount: 2 },
    },
    next: "farol_base",
  },
  pegadas_praia: {
    id: "pegadas_praia",
    scene: "praia",
    location: "A praia",
    minutes: 20,
    text: "Escondido atrás de um barco, você contou as pegadas na areia exposta: dezenas descendo para o canto — e, entre elas, pegadas descalças e fundas demais subindo da água em direção à vila. Nenhuma voltando. Algo tinha aceitado o convite do canto.",
    onEnter: { clue: "pegadas", knowledge: 1, strain: 5 },
    choices: [
      { label: "Correr para o farol", minutes: 15, next: "farol_base" },
      {
        label: "Ficar e escutar o fim do canto",
        minutes: 35,
        hint: "Cada verso ensina. Cada verso cobra.",
        next: "procissao_fim",
      },
    ],
  },
  acorda_farol: {
    id: "acorda_farol",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 10,
    text: "Você acordou encostado na pedra negra com a nuca gelada, como se algo tivesse respirado sobre ela por horas. A porta do farol continuava fechada. A luz, acima, girava devagar — paciente, como quem esperou você acordar.",
    onEnter: { flag: "descansou_farol" },
    next: "farol_base",
  },
  acorda_escada: {
    id: "acorda_escada",
    scene: "farol",
    location: "A escada do farol",
    minutes: 10,
    text: "Você acordou num degrau que não lembrava de ter alcançado, com contagens de dias riscadas na parede na altura dos seus olhos — e a última contagem, fresca, tinha o seu nome ao lado. A escada parecia mais longa do que antes.",
    onEnter: { flag: "cochilou_escada", strain: 5 },
    choices: [
      { label: "Continuar subindo até a sala da lente", minutes: 15, next: "lampada" },
      { label: "Voltar a examinar a escada", minutes: 15, next: "escada" },
    ],
  },
  // --- Sonhos proféticos ---
  sonho_biblioteca: {
    id: "sonho_biblioteca",
    scene: "nomes",
    location: "O sonho",
    minutes: 30,
    text: "Você sonhou com um arquivo infinito, estantes descendo até o fundo do mar. Numa prateleira com seu nome, um único livro: a lista de todos que a maré chamou. Na última página, uma anotação na letra de Inês: “Ele não quer um servo. Quer uma testemunha que descanse.”",
    onEnter: {
      knowledge: 1,
      clue: "lista_nomes",
      codex: "sonhos",
      achievement: "sonho-profetico",
    },
    next: "__return__",
  },
  sonho_tobias: {
    id: "sonho_tobias",
    scene: "hero",
    location: "O sonho",
    minutes: 30,
    speaker: "Tobias, no sonho",
    text: "Tobias estava jovem no sonho, de costas para o mar, como Silas dissera. “Dormir é o truque, {nome}. Faroleiro que não dorme vira janela. Faroleiro que dorme em lugar errado vira porta.” Ele sorriu, triste. “Escolha ser parede.”",
    onEnter: {
      knowledge: 1,
      strain: 4,
      codex: "sonhos",
      achievement: "sonho-profetico",
    },
    next: "__return__",
  },
  // --- Eventos aleatórios de dormir em lugar inapropriado ---
  evento_roubo: {
    id: "evento_roubo",
    scene: "porto",
    location: "Durante o sono",
    minutes: 20,
    text: "Você acordou no meio do sono com a certeza de mãos vasculhando seus bolsos. Não havia ninguém — mas sua lanterna de vigia tinha sumido, e no lugar dela, arrumadas em fila, três conchas ainda molhadas. Alguém tinha pago pelo roubo.",
    onEnter: { removeItem: "lanterna", strain: 5 },
    next: "__return__",
  },
  evento_observado: {
    id: "evento_observado",
    scene: "porto",
    location: "Durante o sono",
    minutes: 20,
    text: "Um frio na nuca acordou você. Ao redor do lugar onde dormia, pegadas descalças e fundas demais formavam um círculo completo na terra úmida — como se algo tivesse andado em volta de você por horas, decidindo. O círculo estava aberto num único ponto: o lado do mar.",
    onEnter: { clue: "pegadas", strain: 8 },
    next: "__return__",
  },
  evento_mare: {
    id: "evento_mare",
    scene: "porto",
    location: "Durante o sono",
    text: "A água gelada nos tornozelos acordou você: a maré tinha subido além do possível e cercado seu lugar de dormir. Você saiu tropeçando pela água escura, com a roupa encharcada e a certeza de que a maré sabia exatamente onde você estava.",
    minutes: 90,
    onEnter: { fatigue: 15, strain: 5, removeItem: "vela" },
    next: "__return__",
  },
  evento_visita: {
    id: "evento_visita",
    scene: "abismo",
    location: "Durante o sono",
    minutes: 20,
    text: "Você sonhou — ou não sonhou — com uma figura sentada ao seu lado, paciente, esperando você acordar para ir embora. Ao abrir os olhos, havia uma moeda antiga do fundo do mar sobre seu peito e uma linha de sal enegrecido ao redor de onde você dormia.",
    onEnter: { item: "moeda", knowledge: 1, strain: 8, clue: "sal_negro" },
    next: "__return__",
  },
  evento_pescador: {
    id: "evento_pescador",
    scene: "porto",
    location: "Durante o sono",
    minutes: 20,
    speaker: "Silas, o pescador",
    text: "Um chute leve na bota acordou você. Silas olhava de cima, com a rede no ombro e nenhuma paciência. “Dormir aqui é pedir pra maré te adotar, rapaz. Da próxima vez, ela assina os papéis.” Ele foi embora sem esperar resposta.",
    onEnter: {
      reputation: { faction: "pescadores", amount: -1 },
      fatigue: 10,
    },
    next: "__return__",
  },
  evento_outro_lugar: {
    id: "evento_outro_lugar",
    scene: "farol",
    location: "Pedra negra",
    minutes: 20,
    text: "Você acordou deitado sobre pedra negra e molhada, sem nenhuma lembrança de ter andado até ali. Seus pés estavam cheios de areia. Acima, a luz do farol girava para o lado errado — e parou, por um instante, apontada para você.",
    onEnter: { strain: 10, knowledge: 1 },
    next: "__return__",
  },
  // --- Alucinações por falta de sono ---
  alucinacao_moderada: {
    id: "alucinacao_moderada",
    scene: "porto",
    location: "Na borda da visão",
    minutes: 10,
    text: "Na borda da sua visão, uma figura alta demais ficou parada tempo demais. Quando você virou a cabeça, não havia ninguém — só o seu nome, sussurrado de um lugar vazio, com a sua própria voz. O cansaço estava abrindo janelas.",
    choices: [
      {
        label: "Esfregar os olhos e seguir",
        minutes: 5,
        hint: "Não é real. Provavelmente.",
        next: "__return__",
        effects: { strain: 3 },
      },
      {
        label: "Falar com a figura",
        minutes: 10,
        hint: "Ela pode responder coisas que você não devia saber.",
        next: "alucinacao_fala",
      },
    ],
  },
  alucinacao_fala: {
    id: "alucinacao_fala",
    scene: "abismo",
    location: "Na borda da visão",
    minutes: 10,
    speaker: "A figura",
    text: "“Você está acordado há tempo demais, {nome}. É assim que a gente entra: pela vigília.” A figura tinha o rosto do seu tio, mas os olhos eram poças refletindo estrelas erradas. Quando piscou, sumiu — deixando uma certeza nova e indesejada na sua cabeça.",
    onEnter: { knowledge: 1, strain: 8, clue: "vigilia" },
    next: "__return__",
  },
  alucinacao_grave: {
    id: "alucinacao_grave",
    scene: "abismo",
    location: "A voz",
    minutes: 10,
    speaker: "A voz do seu tio",
    text: "“{nome}.” A voz vinha de dentro da sua própria cabeça, com o ritmo exato do seu coração. As paredes respiravam devagar. Uma escolha que não existia brilhava na sua mente, insistente: responder. O sono que você não dormiu estava cobrando a conta.",
    onEnter: { achievement: "alucinacao-grave" },
    choices: [
      {
        label: "Tapar os ouvidos e não responder",
        minutes: 5,
        hint: "Ele pediu: se a maré sussurrar seu nome, não responda.",
        next: "__return__",
        effects: { strain: 5 },
      },
      {
        label: "Responder à voz",
        minutes: 5,
        hint: "Saber tem preço. Sempre teve.",
        next: "alucinacao_resposta",
      },
    ],
  },
  alucinacao_resposta: {
    id: "alucinacao_resposta",
    scene: "abismo",
    location: "A voz",
    minutes: 10,
    text: "Você respondeu. O silêncio que se seguiu foi pior: algo, muito longe e muito perto, registrou sua voz como quem anota um nome numa lista. Em troca, uma compreensão fria se instalou — o olho não caça quem dorme. Caça quem vigia.",
    onEnter: { strain: 12, knowledge: 2, clue: "vigilia", flag: "mem_respondeu_voz" },
    next: "__return__",
  },
  desmaio: {
    id: "desmaio",
    scene: "abismo",
    location: "O apagão",
    minutes: 180,
    text: "O mundo inclinou, escureceu pelas bordas e apagou. Você acordou horas depois, caído onde estava, com a boca seca e a sensação de ter sido observado durante todo o apagão. O corpo tinha cobrado o sono à força — no pior lugar possível.",
    onEnter: { strain: 5 },
    next: "__return__",
  },
  microssono: {
    id: "microssono",
    scene: "abismo",
    location: "O microssono",
    minutes: 25,
    text: "Você piscou — e o mundo pulou um pedaço. Vinte e cinco minutos tinham sumido sem deixar recibo: a luz estava noutro lugar, sua boca tinha gosto de sal e alguém, muito perto, tinha acabado de parar de sussurrar o seu nome. Microssonos não descansam, {nome}. Eles só mostram quanto tempo a vigília já roubou de você — e quanto ainda pode roubar, se você insistir.",
    onEnter: { strain: 3 },
    next: "__return__",
  },
  // --- Final especial: 120h contínuas acordado (não conclui capítulo) ---
  vigilia_colapso_1: {
    id: "vigilia_colapso_1",
    scene: "abismo",
    location: "Cinco dias acordado",
    minutes: 5,
    text: "Na quinta noite sem dormir, o cansaço parou de doer — e foi isso que devia ter assustado você, {nome}. A dor era o corpo pedindo socorro; o silêncio que veio depois era o corpo desistindo de pedir. As ruas de Porto Cinzento respiravam no ritmo do seu coração, as janelas piscavam quando você piscava, e cada relógio da vila marcava uma hora diferente, todas elas a sua. Você tinha atravessado os avisos um a um: os sussurros, as figuras, as vozes, os microssonos, o colapso anunciado. Restava só a vigília, pura e sem margem — uma janela aberta dos dois lados, com você parado exatamente no vão.",
    variants: [
      {
        flag: "cap6_started",
        text: "Na última noite, você escolheu não dormir — e depois escolheu de novo, e de novo, até a última noite virar cinco. O céu de olhos piscava em intervalos regulares sobre o vidro, todos menos um, e o que não piscava tinha aprendido o seu ritmo, {nome}. A subida final esperava, a máquina esperava, Tobias esperava dentro do minuto dele — mas quem segurava a porta agora não era ele. Era você, acordado há cento e vinte horas, com a mão na maçaneta e a certeza crescente de que a porta, afinal, sempre tinha sido o seu próprio crânio.",
      },
      {
        flag: "cap5_started",
        text: "O mar parado segurava a respiração há dias; você, há cinco noites, segurava a sua junto. Sobre o vidro, seu reflexo tinha começado a se atrasar — depois a se adiantar — até andar por conta própria, um passo à frente, mostrando o caminho como quem guia um sonâmbulo. As quatro âncoras da máquina rangiam em algum lugar sob a superfície, {nome}, e cada rangido dizia o seu nome com uma sílaba a menos, como uma contagem que não precisava mais fingir ser maré.",
      },
      {
        flag: "cap4_started",
        text: "A maré alta tinha tomado as ruas, os telhados e, por fim, o seu sono — cinco dias dele, um por um, como quem cobra uma dívida antiga em moedas pequenas. A água nos canais refletia uma lua a mais a cada noite sem dormir, {nome}, até o céu da vila inundada ter luas demais e nenhuma ser a certa. As correntes sob o farol rangiam com nomes gravados no ferro. Na quinta noite, você ouviu o seu entre eles, ainda fresco, como tinta úmida num registro.",
      },
      {
        flag: "cap3_started",
        text: "O Arquivo dos Nomes guardava datas para todos que a maré chamaria — e você, {nome}, tinha passado cinco dias acordado lendo a própria data chegar e passar, chegar e passar, sem nunca deitar para deixá-la acontecer. As páginas do registro viravam sozinhas no ritmo da sua respiração. Na quinta noite, uma caligrafia que era a sua, mas mais velha, começou a escrever na margem do seu nome: não a data da chamada, mas a duração da vigília. Cento e vinte horas. E a frase seguinte já estava começando sem você.",
      },
      {
        flag: "cap2_started",
        text: "A cidade submersa tinha aparecido no fundo exposto e você, {nome}, tinha ficado acordado cinco dias para não perder nenhum instante dela — como se dormir fosse deixar as ruas andarem sem testemunha. Elas andaram mesmo assim: a cada noite sem sono, uma casa a mais tinha luz na janela, um morador a mais esperava de costas nas portas. Na quinta noite, todos estavam de frente. Todos tinham o seu rosto, em idades diferentes, e nenhum deles tinha dormido também.",
      },
    ],
    next: "vigilia_colapso_2",
  },
  vigilia_colapso_2: {
    id: "vigilia_colapso_2",
    scene: "porto",
    location: "O que a vila lembra",
    minutes: 5,
    text: "A vila tentou, do jeito dela. Portas se fecharam mais cedo, conversas pararam quando você chegava, e alguém — você nunca soube quem — deixou uma linha de sal refeita diante dos seus pés, como quem marca o limite de uma coisa que já não sabe se é gente. Porto Cinzento reconhece uma vigília longa, {nome}: ela já viu faroleiros assim, contando degraus que não existiam, respondendo a vozes de lugares vazios. A diferença é que os outros, em algum ponto, caíam. Você continuou de pé, e a vila entendeu antes de você que de pé, ali, já não era uma posição do corpo. Era uma posição na paisagem.",
    variants: [
      {
        flag: "mem_prometeu_livia",
        text: "Lívia foi a última a desistir de você, {nome}. “Você prometeu que ninguém ficava para trás”, ela disse, de longe, como quem fala com alguém do outro lado de um vidro. Você tentou responder que estava bem, que só precisava de mais uma noite, que a promessa valia — e ouviu a própria voz sair atrasada, mais velha, como um eco guardado num frasco. Lívia tapou os ouvidos e correu. Foi a coisa mais sensata que alguém fez naquela semana. Ninguém ficou para trás, afinal. Só você ficou — e ficar, depois de cinco dias acordado, é uma forma de ir embora.",
      },
      {
        flag: "mem_quebrou_promessa",
        text: "Inês encontrou você falando com as estantes vazias e não fingiu surpresa, {nome}. “Você leu os nomes em voz alta uma vez e o coro respondeu. Agora o coro não precisa mais que você leia.” Ela fechou o arquivo com cuidado, como quem fecha os olhos de alguém. “O registro vai anotar a duração, não a data. Cento e vinte horas. É um recorde que a gente não queria.” Atrás dela, páginas viravam sozinhas, no ritmo da sua respiração, escrevendo a frase seguinte sem você.",
      },
      {
        flag: "mem_mentiu_silas",
        text: "Silas olhou para você do cais como olha para o mar quando ele mente sobre o tempo, {nome}. “Você inventou um recado uma vez e eu acreditei. Agora você inventa que está acordado por escolha — e quem acredita é você.” Ele amarrou o barco duas vezes, por hábito ou por medo. “Dorme, rapaz.” Você riu, porque a palavra tinha virado um lugar distante, como um porto que não aparece nos mapas. Silas não riu de volta. Ninguém na vila ria mais perto de você.",
      },
      {
        flag: "mem_confessou_silas",
        text: "“Você confessou uma vez, {nome}. Nome de quem confessa pesa menos.” Silas disse isso do cais, sem levantar a cabeça da rede, como sempre — mas as mãos dele tremiam no nó. “Confessa esta também: você não está vigiando a vila. Você está sendo vigiado por dentro.” Você quis responder que faltava pouco, que mais uma noite resolvia. A voz saiu atrasada e mais velha. Silas apertou o nó até o dedo sangrar, fingindo que era a rede.",
      },
      {
        flag: "mem_cantou_culto",
        text: "Marta ouviu você cantando sozinho na Rua das Redes, de costas para a vila, de frente para o escuro — os versos certos, na ordem errada, sem perceber que cantava, {nome}. “O culto canta para negociar uma noite”, disse ela, de longe. “Você está cantando há cinco. Já pensou no que comprou?” Você parou no meio de um verso e o escuro terminou por você, com a sua voz, um instante atrasada. Marta fechou a janela duas vezes. Nem o culto fica para ouvir o fim dessa música.",
      },
      {
        flag: "mem_respondeu_voz",
        text: "Você tinha respondido à voz uma vez, {nome}, e algo registrou o som como quem anota um nome numa lista. Cinco dias acordado depois, a lista tinha virado conversa: a voz não chamava mais de longe — comentava, opinava, terminava suas frases um instante antes de você pensá-las. Os moradores ouviam você responder a lugares vazios e atravessavam a rua. Não por crueldade. Por experiência. Em Porto Cinzento, quem conversa com a vigília por tempo demais acaba virando o lugar vazio de onde a voz chama os outros.",
      },
      {
        flag: "mem_dormiu_rua",
        text: "A vila comentou quando você dormiu em lugar inapropriado, {nome} — e comentou muito mais quando você parou de dormir em lugar nenhum. Odete deixou café na soleira e depois parou de deixar, porque você bebia de pé, olhando para a parede, contando toques que não vinham. “Quem dorme sob meu teto acorda com o nome no lugar”, ela disse uma vez, de longe. “Você não dorme sob teto nenhum há cinco dias. Onde é que o seu nome está, então?” Você não soube responder. Era, afinal, a pergunta certa.",
      },
    ],
    next: "vigilia_colapso_3",
  },
  vigilia_colapso_3: {
    id: "vigilia_colapso_3",
    scene: "abismo",
    location: "A vigília vira morada",
    minutes: 5,
    text: "Não houve um instante de queda, {nome}. Houve uma soma: cento e vinte horas, cada uma razoável, cada uma escolhida, até a soma deixar de ser sua. O sono que você não dormiu não desapareceu — ele se acumulou do outro lado da janela, paciente, com a forma exata de você, esperando a vigília terminar para entrar. Quando finalmente piscou por tempo demais, quem abriu os olhos já era ele: um você descansado, educado, que cumprimenta os moradores pelo nome, conta até três diante do sino e nunca, jamais, espera o quarto toque. A vila, aliviada, chama isso de recuperação. Só nas noites de maré baixa alguém repara que ele não sonha — porque o sonho, o de verdade, ficou acordado do lado de fora, andando pelas ruas, tapando os ouvidos, fugindo de um nome que só ele escuta. O seu.",
    variants: [
      {
        flag: "loucura_origem_farol",
        text: "Foi na escada do farol que a soma fechou, {nome}: cento e vinte horas de vigília, degrau a degrau, até a torre ter andares demais e todos serem o mesmo. Você sentou num degrau para descansar os olhos por um instante — o primeiro instante em cinco dias — e acordou contando. Contando degraus, contando toques, contando nomes riscados na parede na altura dos seus olhos, o último ainda fresco, com a sua letra, mas mais velha. Dizem que ainda há alguém subindo aquela escada nas noites sem lua, sem nunca chegar à sala da lente, porque a lente, para ele, virou o próprio olho — e olho nenhum consegue olhar para si mesmo sem piscar. Ele não pisca mais. É o que a vila sussurra, e é por isso que ninguém sobe depois dele.",
      },
      {
        flag: "loucura_origem_cidade",
        text: "Foi entre as ruas da cidade submersa que a soma fechou, {nome}: cento e vinte horas acordado, e as casas de cortinas fechadas começaram a abrir as janelas uma a uma, como pálpebras. Os moradores de costas viraram-se todos ao mesmo tempo — sem virar o corpo, como no fim do canto — e cada rosto era o seu, em noites diferentes da vigília. Você entendeu, tarde demais, o que a cidade guarda: não os afogados, mas os que ficaram acordados tempo demais olhando para ela. Há uma casa nova na rua mais funda agora, com a luz acesa e um nome riscado na porta, de dentro para fora. A vila não diz de quem é. A maré, quando recua, mostra pegadas descalças indo da água até ela. Nenhuma voltando.",
      },
      {
        flag: "loucura_origem_arquivo",
        text: "Foi diante do registro que a soma fechou, {nome}: cento e vinte horas de vigília e a caligrafia mais velha, a que escrevia na margem do seu nome, terminou a frase. Não era uma data. Era uma duração — e depois dela, um ponto final com a forma de um olho fechado. Você deitou a cabeça sobre a página por um instante, o primeiro em cinco dias, e acordou catalogado: uma entrada nova no índice, entre os nomes que a maré chamou e os que ainda vai chamar, com a observação de Inês na margem, precisa e com carinho: “não dormiu. Ficou.” Quem desce ao arquivo nas noites seguintes jura ouvir páginas virando sozinhas, no ritmo de uma respiração. E, de vez em quando, uma voz contando horas em voz alta, sem nunca passar de cento e vinte — porque depois de cento e vinte, ela recomeça.",
      },
      {
        flag: "loucura_origem_mar",
        text: "Foi sobre o mar que a soma fechou, {nome}: cento e vinte horas acordado, e a superfície — parada ou andando, já não fazia diferença — devolveu o seu reflexo um instante atrasado, depois um instante adiantado, até o reflexo parar de acompanhar e ficar de pé sozinho, olhando para você de baixo para cima. “Dorme”, disse ele, com a sua voz mais velha. “Eu vigio.” E vigiou. Dizem que há um homem andando sobre a água nas noites de maré baixa, contando pegadas que só ele vê, tapando os ouvidos quando o fundo sussurra um nome. A vila deixa sal na soleira e não chama. Chamar um nome aqui, você tinha aprendido, é um verbo com preço — e o preço, desta vez, foi o sono inteiro.",
      },
      {
        flag: "loucura_origem_pensao",
        text: "Foi na porta da pensão que a soma fechou, {nome}: cento e vinte horas de vigília e a cama feita lá dentro, com sal na soleira e Odete de vigia, a um passo de distância — um passo que você não deu. Odete anotou no caderninho, com a letra firme de quem já viu de tudo: “não dormiu. Ficou de pé na soleira até virar soleira.” Porque é isso que a vila diz agora: há um lugar na porta da pensão onde a linha de sal nunca se desfaz, onde os hóspedes novos sentem vontade de tapar os ouvidos sem saber por quê, e onde, nas noites de sino, alguém conta até três em voz baixa, educado, sem nunca esperar o quarto toque. Quem dorme sob aquele teto acorda com o nome no lugar. O seu ficou na porta, guardando a entrada dos sonhos dos outros.",
      },
    ],
    next: "final_loucura_vigilia",
  },
  final_loucura_vigilia: {
    id: "final_loucura_vigilia",
    scene: "abismo",
    location: "Cinco dias acordado",
    minutes: 5,
    text: "Em Porto Cinzento, contam a sua história como aviso, não como lenda: o sobrinho de Tobias, que atravessou sussurros, figuras, vozes e microssonos sem deitar uma única vez, até a vigília deixar de ser uma coisa que ele fazia e virar o lugar onde ele mora. A maré continua chamando nomes. A luz continua girando — para o lado certo, dizem, embora ninguém tenha coragem de conferir por muito tempo. E em algum lugar entre o sono que você não dormiu e a janela que ficou aberta, {nome}, uma parte sua continua acordada, contando as horas. Cento e vinte. E recomeçando.",
    onEnter: { flag: "mem_vigilia_120", achievement: "cinco-dias-acordado" },
    ending: {
      id: "loucura-vigilia-120",
      title: "Final especial — Cinco Dias de Vigília",
      subtitle: "Você se perdeu na própria loucura. Este final não conclui o capítulo nem desbloqueia o seguinte.",
    },
  },
  // --- Final V: o sino ---
  final_sino1: {
    id: "final_sino1",
    scene: "lente",
    location: "A sala da lente",
    minutes: 15,
    text: "Você contou os toques que não vinham — um, dois, três — e, de propósito, respondeu com o quarto: bateu no latão da lente no ritmo do sino. A chama vacilou. Lá embaixo, na capela, o sino de verdade respondeu sozinho, e a maré inteira recuou de uma vez, como um animal chamado pelo nome errado.",
    next: "final_sino2",
  },
  final_sino2: {
    id: "final_sino2",
    onEnter: { flag: "cap1_sino" },
    scene: "porto",
    location: "Porto Cinzento, ao amanhecer",
    minutes: 15,
    text: "Ao amanhecer, Anselmo encontrou você dormindo na porta da capela, com cera nos ouvidos que ninguém colocou ali. A luz do farol girava para o lado certo. Você partiu de Porto Cinzento — mas, em noites de maré baixa, ouve um sino distante contar até três. E nunca, jamais, espera o quarto.",
    ending: {
      id: "sino",
      title: "Final V — O Quarto Toque",
      subtitle: "Você chamou a maré pelo nome errado. Ela recuou.",
    },
  },
};

export interface Chapter {
  id: string;
  numeral: string;
  title: string;
  description: string;
  scene: SceneKey;
  available: boolean;
}

export const CHAPTERS: Chapter[] = [
  {
    id: "cap1",
    numeral: "Capítulo I",
    title: "O Farol de Pedra Negra",
    description:
      "Uma carta úmida, uma vila que não está nos mapas e uma luz que gira para o lado errado. Cinco finais aguardam quem ousar subir a escada.",
    scene: "hero",
    available: true,
  },
  {
    id: "cap2",
    numeral: "Capítulo II",
    title: "A Cidade Submersa",
    description:
      "A maré recuou além do possível e a cidade antiga apareceu no fundo exposto. A vila lembra de cada favor e de cada mentira sua — e a casa de Tobias espera na rua mais funda. Três finais.",
    scene: "cidade",
    available: true,
  },
  {
    id: "cap3",
    numeral: "Capítulo III",
    title: "O Arquivo dos Nomes",
    description:
      "Sob o arquivo da vila há um salão de nomes: todos que a maré já chamou — e os que ela ainda vai chamar, com datas. O seu nome está lá, com horário marcado para esta noite. Três finais.",
    scene: "nomes",
    available: true,
  },
  {
    id: "cap4",
    numeral: "Capítulo IV",
    title: "A Maré Alta",
    description:
      "A maré subiu e não baixou: as ruas viraram canais, a carta de Tobias voltou pelo mar com data de amanhã e as correntes sob o farol estão cedendo. Ancorar, atravessar ou ficar — três finais.",
    scene: "mare-alta",
    available: true,
  },
  {
    id: "cap5",
    numeral: "Capítulo V",
    title: "A Maré Parada",
    description:
      "O mar parou como vidro, os relógios voltaram às 3h33 e os fios do farol, da cidade submersa, do arquivo e das correntes se revelam uma só máquina. O capítulo mais longo até aqui — três desfechos levam à última noite.",
    scene: "mare-parada",
    available: true,
  },
  {
    id: "cap6",
    numeral: "Capítulo VI",
    title: "O Olho que Não Pisca",
    description:
      "A última noite de Porto Cinzento: o céu de olhos, o sino que conta até quatro e a verdade sobre Tobias e o intervalo. Quatro finais fecham a história — escolha acordado.",
    scene: "olho-final",
    available: true,
  },
  {
    id: "cap7",
    numeral: "Capítulo VII",
    title: "A Maré Baixa",
    description:
      "Epílogo. A maré baixou de verdade e Porto Cinzento acorda para o dia seguinte à última noite: visite Silas, Odete, Inês, Marta, Anselmo e Lívia e veja o que o seu final — e tudo que a vila lembra de você — fez deles. Um desfecho fecha o diário.",
    scene: "praia",
    available: true,
  },
];

// ---------------------------------------------------------------------------
// Álbum de lugares visitados: cada lugar desbloqueia por perfil quando uma
// cena dele é visitada, com desenho em nanquim, nome e breve descrição.
// ---------------------------------------------------------------------------
export interface Place {
  id: string;
  name: string;
  description: string;
  chapter: string;
  scene: SceneKey;
  nodeIds: string[];
}

export const PLACES: Place[] = [
  {
    id: "porto-cinzento",
    name: "Porto Cinzento",
    description:
      "Vila de pescadores entre falésias, casas tortas inclinadas como quem escuta o mar. Não aparece em mapas recentes — e prefere assim.",
    chapter: "Capítulo I",
    scene: "hero",
    nodeIds: ["chegada", "noite", "c2_final_selo2", "c2_final_sino2", "c7_final"],
  },
  {
    id: "cais",
    name: "O Cais",
    description:
      "Onde Silas remenda a mesma rede há anos e o barco encalhado cresce escamas para dentro da madeira. Conversas aqui duram cinco minutos — ou uma vida.",
    chapter: "Capítulo I",
    scene: "porto",
    nodeIds: [
      "silas1", "silas_tio", "silas_farol", "silas_clima", "barco1", "barco_tocar",
      "silas_mentira", "silas_rede", "acorda_cais", "c2_silas", "c2_silas_confissao",
      "c2_silas_dobra", "c2_sino_ganho", "c3_silas", "c3_silas_clima",
      "c4_silas", "c4_silas_clima", "c4_livia", "c4_livia_promessa",
      "c5_silas", "c5_silas_clima", "c5_livia", "c5_livia_eco", "c6_silas", "c6_livia",
      "c7_silas", "c7_livia",
    ],
  },
  {
    id: "rua-redes",
    name: "Rua das Redes",
    description:
      "Rua estreita de casas sem número, onde Marta espera quem chega sabendo o nome da pessoa antes dela dizer.",
    chapter: "Capítulo I",
    scene: "porto",
    nodeIds: ["rua", "marta", "marta_nome", "vigilia_rua", "vigilia_farol", "c3_marta", "c4_marta", "c4_marta_canto", "c4_marta_presente", "c7_marta"],
  },
  {
    id: "pensao",
    name: "Pensão da Dona Odete",
    description:
      "Café forte, portas trancadas duas vezes e uma linha de sal em cada soleira. O sono mais seguro da vila — o que é um elogio modesto.",
    chapter: "Capítulo I",
    scene: "pensao",
    nodeIds: [
      "pensao1", "pensao_mentira", "pensao_relogios", "pensao_cafe", "acorda",
      "c2_acorda", "c2_odete", "c2_odete_confissao", "c2_odete_sal", "ritual_cafe",
      "c3_odete", "c3_acorda_pensao", "c4_odete", "c4_odete_presente", "c4_acorda_pensao",
      "c5_odete", "c5_relogios", "c5_odete_presente", "c5_acorda_pensao", "c6_odete",
      "c6_pensao_relogios", "c6_acorda_pensao", "c7_odete", "c7_acorda_pensao",
    ],
  },
  {
    id: "arquivo",
    name: "Arquivo da Vila",
    description:
      "Papel velho, vela e Inês atrás da mesa. Diários, tábuas de maré e retratos de olhos riscados — os mortos aqui têm pressa.",
    chapter: "Capítulo I",
    scene: "arquivo",
    nodeIds: [
      "arquivo_porta", "arquivo_busca", "diario", "tabuas", "retratos", "arquivo_mais",
      "gaveta", "livro", "ines_sono", "ines_lista", "catalogar", "acorda_arquivo",
      "c2_ines", "c2_ines_mapa", "c2_ines_casa", "c3_hub", "c3_ines", "c3_indice",
      "c3_data", "c3_catalogo", "c3_acorda_arquivo", "c4_ines", "c4_tabuas_altas",
      "c4_chave_caverna", "c4_carta_volta", "c5_ines", "c5_tabuas_paradas",
      "c5_quatro_ancoras", "c5_carta_preparo", "c6_ines", "c6_ines_pagina", "c7_ines",
    ],
  },
  {
    id: "praia",
    name: "A Praia do Canto",
    description:
      "Areia exposta pela maré impossível, poças refletindo estrelas erradas e pegadas fundas demais indo da água até a vila. Nenhuma voltando.",
    chapter: "Capítulo I",
    scene: "praia",
    nodeIds: ["procissao", "procissao_fim", "canto_junto", "pegadas_praia", "ritual_oferenda", "c6_praia_vidro", "c6_pegadas_volta", "c7_inicio", "c7_manha", "c7_praia_final"],
  },
  {
    id: "farol",
    name: "Farol de Pedra Negra",
    description:
      "Sobre rocha vulcânica, a luz gira para dentro, para a vila, como um olho que vigia os sonhos dos moradores. Nenhum navio passa por aqui há décadas.",
    chapter: "Capítulo I",
    scene: "farol",
    nodeIds: ["farol_base", "janela", "bater", "acorda_farol", "evento_outro_lugar", "c3_farol", "c4_farol", "c4_acorda_farol", "c4_final_ancora2", "c5_farol", "c5_acorda_farol", "c6_trilha", "c6_final_amanhecer3", "c7_farol_porta"],
  },
  {
    id: "escada-farol",
    name: "A Escada do Farol",
    description:
      "Degraus gastos por dois séculos de faroleiros e inscrições que mudam quando ninguém olha. Contar os degraus é uma forma de oração.",
    chapter: "Capítulo I",
    scene: "farol",
    nodeIds: ["escada", "inscricoes", "acorda_escada", "c7_escada"],
  },
  {
    id: "sala-lente",
    name: "A Sala da Lente",
    description:
      "A lente não amplia a luz: concentra o olhar. Quem fica diante dela vira uma fechadura — e sente a chave girando.",
    chapter: "Capítulo I",
    scene: "lente",
    nodeIds: [
      "lampada", "voz", "final_fuga1", "final_guardiao1", "final_sino1",
      "ritual_vigilia", "c3_lente", "c4_lente", "c5_lente_parada", "c6_lente",
      "c6_tobias_intervalo", "c6_final_intervalo2", "c7_lente", "c7_pagina_final",
    ],
  },
  {
    id: "praia-exposta",
    name: "A Praia Exposta",
    description:
      "Quando a maré recuou além do possível e não voltou, o fundo virou lama, poças e ruas. A vila inteira fingiu que não estava acordada.",
    chapter: "Capítulo II",
    scene: "cidade",
    nodeIds: [
      "c2_praia", "c2_acorda_praia", "c2_marta", "c2_marta_presente", "c2_marta_culto",
    ],
  },
  {
    id: "cidade-submersa",
    name: "A Cidade Submersa",
    description:
      "A parte antiga de Porto Cinzento, guardada sob o mar: ruas, casas com cortinas e janelas com luz. Ela não afundou. Foi guardada.",
    chapter: "Capítulo II",
    scene: "cidade",
    nodeIds: [
      "c2_inicio", "c2_ruas", "c2_acorda_rua", "c2_escolha", "c2_final_selo1",
      "c2_final_sino1", "c2_final_vigia2", "ritual_fechar_rua",
    ],
  },
  {
    id: "capela",
    name: "A Capela e o Sino",
    description:
      "Três toques avisam; o quarto chama alguém pelo nome. Anselmo dorme com cera nos ouvidos e jura que nunca ouviu o quarto.",
    chapter: "Capítulos II, III e IV",
    scene: "capela",
    nodeIds: ["c2_capela", "c3_anselmo", "c3_anselmo_sino", "c4_anselmo", "c4_anselmo_sino", "c4_cera", "c5_anselmo", "c5_sino_parado", "c5_cera", "c6_anselmo", "c6_capela", "c6_sino_quatro", "c7_anselmo"],
  },
  {
    id: "casa-tobias",
    name: "A Casa de Tobias",
    description:
      "Na rua mais funda da cidade submersa, a casa onde Tobias nasceu. A porta tem nomes riscados de dentro para fora.",
    chapter: "Capítulo II",
    scene: "casa",
    nodeIds: [
      "c2_casa_porta", "c2_sala", "c2_diario", "c2_espelho", "c2_final_vigia1",
      "c5_casa_porta", "c5_casa_sala", "c5_espelho_casa", "c6_casa_tobias", "c6_diario_ultimo",
    ],
  },
  {
    id: "arquivo-nomes",
    name: "O Arquivo dos Nomes",
    description:
      "Salão sob o arquivo, estantes sem fim e um registro gigante: todos que a maré já chamou — e os que ela ainda vai chamar, com datas.",
    chapter: "Capítulo III",
    scene: "nomes",
    nodeIds: [
      "c3_inicio", "c3_sala", "c3_prateleiras", "c3_pagina_tobias", "c3_nome",
      "c3_revelacao", "c3_preparo", "c3_decisao", "ritual_nomes",
      "c3_final_apagado1", "c3_final_arquivista1", "c3_final_coro1",
      "c5_arquivo_nomes", "c5_prateleiras", "c5_pagina_final", "c5_nome_lua",
      "c6_arquivo_nomes", "c6_registro_final", "c7_registro",
    ],
  },
  {
    id: "vila-inundada",
    name: "Porto Cinzento Inundado",
    description:
      "A maré subiu e não baixou: ruas viraram canais, telhados viraram calçadas e a vila inteira anda de barco, de bota ou de teimosia.",
    chapter: "Capítulo IV",
    scene: "mare-alta",
    nodeIds: [
      "c4_inicio", "c4_hub", "c4_ajuda_vila", "c4_acorda_telhado",
      "c4_final_selo2",
    ],
  },
  {
    id: "caverna-farol",
    name: "A Caverna sob o Farol",
    description:
      "Escadas de pedra, correntes com nomes gravados e um poço onde a lua se reflete mesmo sem céu. O farol foi construído para tampá-la.",
    chapter: "Capítulo IV",
    scene: "caverna",
    nodeIds: [
      "ritual_ancora", "c4_caverna", "c4_correntes", "c4_poco",
      "c4_inscricoes", "c4_decisao", "c4_acorda_caverna", "c4_final_selo1",
      "c4_final_ancora1", "c5_caverna", "c5_correntes", "c5_poco", "c5_inscricoes",
      "c5_acorda_caverna", "c6_caverna", "c6_correntes_finais", "c6_poco_final",
    ],
  },
  {
    id: "barco-silas",
    name: "O Barco de Silas",
    description:
      "Um barco de pesca, uma lanterna e o mar escuro até onde a vista alcança. Quem embarca em Porto Cinzento nunca sabe se está saindo ou entrando.",
    chapter: "Capítulo IV",
    scene: "barco",
    nodeIds: ["c4_barco_preparo", "c4_final_barco1", "c4_final_barco2", "c5_barco_vidro"],
  },
  {
    id: "mare-parada",
    name: "O Mar de Vidro",
    description:
      "O mar parado como uma lâmina de vidro escuro, barcos imóveis e pegadas andando sobre a superfície — e outras, por baixo, acompanhando as suas.",
    chapter: "Capítulos V e VI",
    scene: "mare-parada",
    nodeIds: [
      "c5_inicio", "c5_hub", "c5_praia_vidro", "c5_pegadas", "c5_ouvir_vidro",
      "c5_acorda_vidro", "c5_convergencia", "c5_reuniao_vila", "c6_inicio",
      "c6_hub", "c6_reuniao", "c6_subida_inicio",
    ],
  },
  {
    id: "mecanismo-farol",
    name: "O Mecanismo do Farol",
    description:
      "Engrenagens do tamanho de rodas de carroça sob a lente, ligadas às correntes da caverna e ao sino da capela. A lente é só a parte que se vê de longe.",
    chapter: "Capítulos V e VI",
    scene: "mecanismo",
    nodeIds: [
      "c5_escada", "c5_mecanismo", "c5_engrenagens", "ritual_silencio",
      "ritual_quatro_ancoras", "c6_escada", "c6_inscricoes_finais",
      "c6_mecanismo", "c6_engrenagem_final", "c6_acorda_escada",
    ],
  },
  {
    id: "rua-dos-ecos",
    name: "A Rua dos Ecos",
    description:
      "A rua mais funda da cidade submersa, seca sob o mar parado, com moradores imóveis nas portas — de costas para você, de frente para o escuro.",
    chapter: "Capítulos V e VI",
    scene: "rua-final",
    nodeIds: [
      "c5_cidade", "c5_rua_ecos", "c5_capela_submersa", "c5_acorda_rua",
      "c6_cidade_ecos", "c6_rua_ecos", "c6_moradores", "c6_acorda_ecos",
    ],
  },
  {
    id: "olho-final",
    name: "Diante do Olho",
    description:
      "Onde a luz do farol encontra a atenção imensa e o céu inteiro pisca em intervalos — menos uma estrela. O concurso de quem pisca primeiro termina aqui.",
    chapter: "Capítulo VI",
    scene: "olho-final",
    nodeIds: [
      "c6_abismo", "c6_decisao", "c6_preparo_amanhecer", "c6_preparo_intervalo",
      "c6_preparo_nome", "c6_preparo_olho", "c6_final_amanhecer1",
      "c6_final_amanhecer2", "c6_final_intervalo1", "c6_final_intervalo3",
      "c6_final_nome1", "c6_final_nome2", "c6_final_nome3", "c6_final_olho1",
      "c6_final_olho2", "c6_final_olho3",
    ],
  },
  {
    id: "abismo",
    name: "Do Outro Lado",
    description:
      "Não é um deus, nem um monstro: é uma atenção. Algo imenso e antigo que, de tempos em tempos, volta o olhar para a costa.",
    chapter: "Capítulo I",
    scene: "abismo",
    nodeIds: ["final_olho1", "final_olho2", "final_loucura", "final_loucura_vigilia", "c6_revelacao", "c6_ceu_olhos"],
  },
  {
    // v9.0: lugar secreto — não desbloqueia por visita a cenas (nodeIds
    // vazio de propósito): só abre quando o perfil reúne as 12 páginas do
    // diário de Tobias, como a Página XII pede ("guarde este diário no meu
    // quarto, no farol"). O motor registra a entrada no álbum nesse momento.
    id: "quarto-de-tobias",
    name: "O Quarto de Tobias, no Farol",
    description:
      "O quarto do faroleiro atrás da sala da lente: cama estreita, relógio de bolso parado, quarenta anos de vigília em prateleiras — e um lugar na mesa, do tamanho exato de um diário recomposto. Só abre para quem juntou as 12 páginas.",
    chapter: "Segredo do diário",
    scene: "farol",
    nodeIds: [],
  },
];

/** Id do lugar secreto do álbum (v9.0): libera ao reunir as 12 páginas. */
export const SECRET_PLACE_ID = "quarto-de-tobias";

/** Lugar do álbum ao qual uma cena pertence (null = cena sem lugar, ex.: sonho). */
export function placeForNode(nodeId: string): Place | null {
  return PLACES.find((place) => place.nodeIds.includes(nodeId)) ?? null;
}

// ---------------------------------------------------------------------------
// Memória dos NPCs: flags que a vila guarda sobre o jogador. Aparecem no
// diário ("O que a vila lembra de você") e mudam diálogos e opções.
// ---------------------------------------------------------------------------
export const MEMORIES: Record<string, string> = {
  mem_ajudou_silas: "Você remendou a rede com Silas e Lívia no cais. Os pescadores lembram.",
  mem_mentiu_silas: "Você inventou um recado de Tobias para Silas. Ele acreditou — e a vila anotou.",
  mem_confessou_silas: "Você confessou a mentira a Silas. Doeu, mas o cais respeita quem confessa.",
  mem_dobrou_mentira: "Você sustentou a mentira diante de Silas. O cais não esquece.",
  mem_mentiu_odete: "Você mentiu para Dona Odete sobre o motivo da visita. Está no caderninho dela.",
  mem_confessou_odete: "Você confessou a mentira a Dona Odete. Ela riscou uma linha no caderninho.",
  mem_aceitou_amuleto: "Você aceitou o amuleto de sal de Marta. O culto considera isso um acordo.",
  mem_recusou_marta: "Você recusou o presente de Marta na Rua das Redes. Ela lembra.",
  catalogou: "Você ajudou Inês a catalogar os registros do arquivo. Ela confia nas suas mãos.",
  mem_cantou_culto: "Você cantou com o Culto da Maré Baixa, de costas para a vila.",
  mem_respondeu_voz: "Você respondeu à voz que chamou seu nome. Algo registrou a sua voz.",
  mem_dormiu_rua: "Você dormiu em lugar inapropriado em Porto Cinzento. A vila comentou.",
  mem_vigilia_longa: "Você passou dias acordado e a vila percebeu: olhares desviados, portas fechadas mais cedo, conversas que param quando você chega.",
  mem_vigilia_120: "Você ficou cinco dias acordado em Porto Cinzento. A vila ainda conta essa história baixinho, como aviso.",
  ritual_rua_selada: "Você realizou o ritual de fechar a rua submersa com sal e mapa.",
  mem_prometeu_ines: "Você prometeu a Inês que não leria os nomes em voz alta. Ela anotou a promessa no índice.",
  mem_quebrou_promessa: "Você quebrou a promessa feita a Inês e leu os nomes em voz alta. O arquivo registrou.",
  mem_conversou_clima_anselmo: "Você conversou sobre o clima com Anselmo na capela. Ele contou os toques enquanto falava.",
  ritual_nomes_feita: "Você fez a vigília dos nomes à luz da vela, sem dizer nenhum em voz alta.",
  mem_ajudou_vila_inundada: "Você ajudou a escorar casas e carregar sal na vila inundada. Os telhados lembram.",
  mem_prometeu_livia: "Você prometeu a Lívia que, se partisse de barco, ela iria junto — e que ninguém ficaria para trás.",
  ritual_ancora_feita: "Você fez a vigília da âncora com a água do poço da lua. A maré ouviu — e hesitou.",
  mem_contou_verdade: "Você contou à vila a verdade sobre a maré parada. Porto Cinzento ouviu — e ficou de pé.",
  mem_escondeu_verdade: "Você escondeu da vila o que sabia sobre a maré parada. O silêncio também foi anotado.",
  mem_prometeu_acordar_odete: "Você prometeu a Dona Odete que a acordaria antes das 3h33. Ela guarda promessas no caderninho.",
  mem_guardou_eco_livia: "Você guardou o eco da voz de Lívia num frasco, para a maré não ficar com ele.",
  mem_cantou_ao_contrario: "Você cantou o coro ao contrário com o Culto da Maré Baixa, de frente para a vila.",
  ritual_silencio_feita: "Você fez a vigília do silêncio e ouviu o que o mar parado estava segurando.",
  ritual_quatro_ancoras_feita: "Você selou as quatro âncoras com sal e a engrenagem. A máquina inteira ouviu.",
  mem_recusou_olhar: "Você recusou olhar de volta na última noite. A vila lembra de quem desvia os olhos por ela.",
};

// ---------------------------------------------------------------------------
// Rituais com itens do inventário, realizados pelo diário. Consomem tempo do
// relógio e podem consumir itens; o resultado é uma cena que retorna à atual.
// ---------------------------------------------------------------------------
export interface Ritual {
  id: string;
  name: string;
  description: string;
  nodeId: string;
  minutes: number;
  requiresItems: string[];
  consumesItems?: string[];
  requiresClue?: string;
  requiresKnowledge?: number;
  nightOnly?: boolean;
  /** "dia": uma vez por dia do jogo. "uma-vez": uma vez por partida. */
  repeat: "sempre" | "dia" | "uma-vez";
  onceFlag?: string;
  effects: Effects;
}

export const RITUALS: Ritual[] = [
  {
    id: "selo-menor",
    name: "Selo de Sal Menor",
    description:
      "Trace um círculo de sal com o amuleto e respire até a mente assentar. Restaura clareza — menos, se a vigília já passou de dois dias. Uma vez por dia.",
    nodeId: "ritual_selo",
    minutes: 20,
    requiresItems: ["amuleto"],
    repeat: "dia",
    effects: { strain: -12, fatigue: 4, achievement: "primeiro-ritual" },
  },
  {
    id: "vigilia-vela",
    name: "Vigília da Vela",
    description:
      "Acenda a vela de sebo e vigie a chama sem piscar, como os antigos faroleiros. Só à noite (22h–5h). Ensina — e cobra.",
    nodeId: "ritual_vigilia",
    minutes: 45,
    requiresItems: ["vela"],
    requiresClue: "vigilia",
    nightOnly: true,
    repeat: "uma-vez",
    onceFlag: "ritual_vigilia_feita",
    effects: {
      knowledge: 1,
      strain: 6,
      fatigue: 8,
      sleepDebt: 8,
      flag: "ritual_vigilia_feita",
      achievement: "primeiro-ritual",
    },
  },
  {
    id: "oferenda-moeda",
    name: "Oferenda da Moeda Antiga",
    description:
      "Devolva a moeda do fundo do mar à maré, com as palavras certas. O culto nota quem paga suas dívidas.",
    nodeId: "ritual_oferenda",
    minutes: 15,
    requiresItems: ["moeda"],
    consumesItems: ["moeda"],
    repeat: "sempre",
    effects: {
      knowledge: 1,
      reputation: { faction: "culto", amount: 1 },
      achievement: "primeiro-ritual",
    },
  },
  {
    id: "cafe-forte",
    name: "Café Forte da Dona Odete",
    description:
      "Beba o café amargo como remédio. Espanta o cansaço por algumas horas, com retorno cada vez menor (máx. 3 por vigília, 4h entre doses) — e aumenta a dívida de sono. Nunca apaga a conta.",
    nodeId: "ritual_cafe",
    minutes: 10,
    requiresItems: ["cafe"],
    consumesItems: ["cafe"],
    repeat: "sempre",
    effects: { fatigue: -28, strain: 2, achievement: "primeiro-ritual" },
  },
  {
    id: "fechar-a-rua",
    name: "Fechar a Rua Submersa",
    description:
      "Com sal grosso consagrado e o mapa das ruas, desenhe o selo que fecha a rua mais funda da cidade. Consome o sal.",
    nodeId: "ritual_fechar_rua",
    minutes: 60,
    requiresItems: ["sal_grosso", "mapa_submerso"],
    consumesItems: ["sal_grosso"],
    repeat: "uma-vez",
    onceFlag: "ritual_rua_selada",
    effects: {
      knowledge: 2,
      strain: 8,
      flag: "ritual_rua_selada",
      achievement: "primeiro-ritual",
    },
  },
  {
    id: "vigilia-nomes",
    name: "Vigília dos Nomes",
    description:
      "Com a vela acesa e o índice dos nomes aberto, vigie as páginas sem dizer nenhum nome em voz alta. Só à noite (22h–5h), depois de conhecer o índice. Ensina — e cobra.",
    nodeId: "ritual_nomes",
    minutes: 40,
    requiresItems: ["vela"],
    requiresClue: "indice_nomes",
    nightOnly: true,
    repeat: "uma-vez",
    onceFlag: "ritual_nomes_feita",
    effects: {
      knowledge: 2,
      strain: 6,
      fatigue: 8,
      sleepDebt: 8,
      flag: "ritual_nomes_feita",
      achievement: "primeiro-ritual",
    },
  },
  {
    id: "vigilia-ancora",
    name: "Vigília da Âncora",
    description:
      "Com a vela acesa e a garrafa da água do poço da lua, vigie o reflexo até a maré hesitar. Só à noite (22h–5h), depois de ver a lua no poço. Permite selar a caverna sem gastar sal. Consome a garrafa.",
    nodeId: "ritual_ancora",
    minutes: 50,
    requiresItems: ["vela", "garrafa_mare"],
    consumesItems: ["garrafa_mare"],
    requiresClue: "lua_no_poco",
    nightOnly: true,
    repeat: "uma-vez",
    onceFlag: "ritual_ancora_feita",
    effects: {
      knowledge: 2,
      strain: 6,
      fatigue: 8,
      sleepDebt: 8,
      flag: "ritual_ancora_feita",
      achievement: "primeiro-ritual",
    },
  },
  {
    id: "vigilia-silencio",
    name: "Vigília do Silêncio",
    description:
      "Com a vela acesa e o frasco do eco aberto, escute o que o mar parado está segurando. Só à noite (22h–5h), depois de ver a maré parada. Consome o frasco. Ensina — e cobra.",
    nodeId: "ritual_silencio",
    minutes: 45,
    requiresItems: ["vela", "frasco_eco"],
    consumesItems: ["frasco_eco"],
    requiresClue: "mare_parada",
    nightOnly: true,
    repeat: "uma-vez",
    onceFlag: "ritual_silencio_feita",
    effects: {
      knowledge: 2,
      strain: 6,
      fatigue: 8,
      sleepDebt: 8,
      flag: "ritual_silencio_feita",
      achievement: "primeiro-ritual",
    },
  },
  {
    id: "selo-quatro-ancoras",
    name: "Selo das Quatro Âncoras",
    description:
      "Com sal grosso e a engrenagem de sal, desenhe o selo que liga farol, cidade, arquivo e correntes numa só linha. Depois de conhecer as quatro âncoras. Consome o sal.",
    nodeId: "ritual_quatro_ancoras",
    minutes: 60,
    requiresItems: ["sal_grosso", "engrenagem_sal"],
    consumesItems: ["sal_grosso"],
    requiresClue: "quatro_ancoras",
    repeat: "uma-vez",
    onceFlag: "ritual_quatro_ancoras_feita",
    effects: {
      knowledge: 2,
      strain: 8,
      flag: "ritual_quatro_ancoras_feita",
      achievement: "primeiro-ritual",
    },
  },
];

// ---------------------------------------------------------------------------
// Capítulo II — A Cidade Submersa. Continua a partir de qualquer final do
// Capítulo I (ou pode ser jogado direto pela tela de capítulos). Os NPCs
// lembram de favores e mentiras; rituais e reputação abrem caminhos.
// ---------------------------------------------------------------------------
Object.assign(NODES, {
  // --- Cenas de resultado dos rituais (retornam à cena atual) ---
  ritual_selo: {
    id: "ritual_selo",
    scene: "porto",
    location: "O selo de sal",
    minutes: 20,
    text: "Você traçou o círculo com o amuleto de sal e sentou-se no meio, respirando no ritmo das ondas — não no ritmo do seu coração. Aos poucos, os sussurros recuaram para a distância certa. O sal lembra o mar de quando ele era só mar. E, por um tempo, você também.",
    next: "__return__",
  },
  ritual_vigilia: {
    id: "ritual_vigilia",
    scene: "lente",
    location: "A vigília da vela",
    minutes: 45,
    text: "A chama da vela de sebo não tremia com o vento — tremia com outra coisa, em intervalos regulares, como uma respiração. Você vigiou sem piscar até entender o padrão: a chama apagava um pouco a cada vez que a maré, lá fora, dizia um nome. Na última vez, o nome era o seu. Você soprou a vela antes que ela terminasse.",
    next: "__return__",
  },
  ritual_oferenda: {
    id: "ritual_oferenda",
    scene: "praia",
    location: "A oferenda",
    minutes: 15,
    text: "Você jogou a moeda antiga na água escura e disse as palavras que Marta ensina às crianças: “Devolvo o que o fundo emprestou.” A moeda não afundou de imediato — flutuou um instante, girando, como se alguém a examinasse por baixo. Depois desceu, e a água ficou, por um momento, apenas água.",
    next: "__return__",
  },
  ritual_cafe: {
    id: "ritual_cafe",
    scene: "pensao",
    location: "O café forte",
    minutes: 10,
    text: "O café da Dona Odete desceu como um aviso quente e amargo. O cansaço recuou para trás dos olhos, onde ficou esperando — paciente, como tudo nesta vila. Você ganhou algumas horas. Use-as bem: a conta vem depois.",
    next: "__return__",
  },
  ritual_fechar_rua: {
    id: "ritual_fechar_rua",
    scene: "cidade",
    location: "A rua mais funda",
    minutes: 60,
    text: "Com o mapa aberto sobre a lama e o sal grosso escorrendo entre os dedos, você desenhou o selo rua a rua, esquina a esquina, nome a nome. Quando a linha se fechou, as luzes nas janelas da cidade submersa apagaram uma a uma — não com raiva, mas com alívio, como quem finalmente pode dormir.",
    next: "__return__",
  },

  // --- Abertura: varia conforme o final do Capítulo I ---
  c2_inicio: {
    id: "c2_inicio",
    scene: "cidade",
    location: "Capítulo II — A Cidade Submersa",
    minutes: 20,
    text: "Na noite seguinte, a maré recuou além do possível — e não voltou. No fundo exposto, onde devia haver só lama e conchas, havia ruas. Casas tortas com algas nos telhados, uma capela de torre fina, poças refletindo estrelas erradas. Porto Cinzento já foi maior, {nome}. E a parte que faltava acabou de aparecer.",
    variants: [
      {
        flag: "cap1_fuga",
        text: "Você tinha apagado a chama e partido — mas a estrada só andava em círculos, e ao entardecer você estava de volta ao cais. Naquela noite, a maré recuou além do possível e não voltou: no fundo exposto havia ruas, casas com algas nos telhados, uma capela. A porta que você fechou, {nome}, tinha outra fechadura — embaixo do mar.",
      },
      {
        flag: "cap1_guardiao",
        text: "Como novo guardião do farol, você viu primeiro: a maré recuou além do possível e não voltou. No fundo exposto havia ruas inteiras, casas com algas nos telhados, uma capela de torre fina. A luz girava para o lado certo — mas apontava, insistente, para a cidade que apareceu embaixo do mar, {nome}.",
      },
      {
        flag: "cap1_olho",
        text: "Depois de olhar dentro do olho, você passou a ver a vila em camadas. Na noite em que a maré recuou além do possível, a camada de baixo apareceu para todos: ruas no fundo exposto, casas com algas, uma capela. Você já conhecia aquelas ruas dos sonhos, {nome}. Agora elas conheciam você.",
      },
      {
        flag: "cap1_sino",
        text: "O quarto toque tinha feito a maré recuar — recuar demais. Na noite seguinte ela não voltou, e no fundo exposto havia ruas: casas tortas com algas nos telhados, uma capela, poças com estrelas erradas. Anselmo jurou que nunca tinha visto aquilo. O sino, porém, tocou uma vez, baixinho, como quem reconhece um endereço, {nome}.",
      },
      {
        flag: "cap1_loucura",
        text: "A maré interior tinha cedido — mas, na noite em que o mar recuou além do possível, sua mente encontrou um lugar onde a loucura fazia sentido: ruas no fundo exposto, casas com algas nos telhados, uma capela esperando. Talvez você não estivesse louco, {nome}. Talvez só estivesse ouvindo a cidade antes dos outros.",
      },
    ],
    onEnter: { codex: "cidade-submersa", clue: "ruas_submersas", achievement: "cidade-submersa" },
    next: "c2_praia",
  },
  c2_praia: {
    id: "c2_praia",
    scene: "cidade",
    location: "A praia exposta",
    minutes: 15,
    text: "A vila inteira estava acordada, fingindo que não. Silas e Lívia no cais, Odete na porta da pensão com o caderninho, Inês com uma lanterna e uma pilha de mapas, Marta descalça na lama, sorrindo como quem esperava visita. A cidade submersa respirava devagar lá embaixo. O relógio, como sempre, estava andando.",
    choices: [
      {
        label: "Falar com Silas e Lívia no cais",
        minutes: 15,
        hint: "Eles lembram de tudo que você fez — e disse — no cais.",
        next: "c2_silas",
      },
      {
        label: "Falar com Dona Odete na pensão",
        minutes: 12,
        hint: "O caderninho dela tem seu nome na capa.",
        next: "c2_odete",
        requiresHour: {
          from: 6,
          to: 23,
          reason: "Dona Odete já trancou a pensão por hoje (abre às 06:00).",
        },
      },
      {
        label: "Falar com Inês, a arquivista",
        minutes: 15,
        hint: "Ela trouxe mapas que não deviam existir.",
        next: "c2_ines",
        requiresHour: {
          from: 6,
          to: 23,
          reason: "Inês recolheu os mapas e fechou o arquivo (abre às 06:00).",
        },
      },
      {
        label: "Falar com Marta, a viúva",
        minutes: 18,
        hint: "Descalça na lama, como quem está em casa.",
        next: "c2_marta",
      },
      {
        label: "Descer às ruas submersas",
        minutes: 25,
        hint: "Sal grosso protege. Sem ele, a cidade cobra.",
        next: "c2_ruas",
      },
      {
        label: "Ficar de vigília por três horas",
        minutes: 180,
        hint: "Passar o tempo acordado na praia exposta. A vigília cobra: cansaço, dívida de sono e, depois de dias, a própria mente.",
        next: "c2_praia",
      },
      {
        label: "Dormir na pensão em segurança",
        minutes: 420,
        hint: "Cama, sal na soleira e Odete de vigia. (sono de 7h)",
        next: "c2_acorda",
        sleep: { hours: 7, quality: "seguro", place: "o quarto da pensão" },
      },
      {
        label: "Dormir na areia exposta",
        minutes: 300,
        hint: "Perigoso: a cidade submersa anda à noite. (sono de 5h)",
        next: "c2_acorda_praia",
        sleep: { hours: 5, quality: "perigoso", place: "a areia exposta" },
      },
    ],
  },
  c2_acorda: {
    id: "c2_acorda",
    scene: "pensao",
    location: "A pensão",
    minutes: 12,
    text: "Você acordou com o sino contando até três — e parando, educado, antes do quarto. Lá fora, a cidade submersa continuava exposta, paciente. A maré não tinha voltado. Ela estava esperando você decidir.",
    next: "c2_praia",
  },
  c2_acorda_praia: {
    id: "c2_acorda_praia",
    scene: "cidade",
    location: "A praia exposta",
    minutes: 15,
    text: "Você acordou na areia exposta com a roupa úmida e pegadas descalças ao redor do seu lugar de dormir — um círculo completo, aberto só para o lado da cidade. Algo tinha andado em volta de você a noite inteira, decidindo.",
    next: "c2_praia",
  },

  // --- Silas e Lívia: a mentira cobra ---
  c2_silas: {
    id: "c2_silas",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Silas, o pescador",
    text: "Silas olhava a cidade submersa como quem olha um parente que voltou da guerra. “Meu avô nasceu naquela rua”, disse. Lívia remendava a rede sem olhar. “A rede aguenta mais um inverno”, ela murmurou. “Foi o que você disse que o Tobias mandou dizer.”",
    variants: [
      {
        flag: "mem_mentiu_silas",
        speaker: "Lívia",
        text: "“A rede aguenta mais um inverno.” Lívia repetiu a frase sem levantar os olhos. “Meu pai contou pra vila inteira que o Tobias mandou esse recado. Só que o Tobias nunca mandou recado nenhum, {nome}. Ele odiava recados. Dizia que palavra importante se diz olhando no olho.” Silas, ao lado, ficou muito quieto.",
      },
      {
        flag: "mem_ajudou_silas",
        speaker: "Silas, o pescador",
        text: "“Você remendou rede com a gente quando podia ter ido embora”, disse Silas, sem tirar os olhos da cidade submersa. “Isso aqui não se esquece.” Lívia assentiu. “Meu avô nasceu naquela rua, {nome}. Se for descer, desça com proteção — e leve o sino menor da capela. Ele avisa quando algo anda.”",
      },
    ],
    choices: [
      {
        label: "Confessar a mentira a Silas",
        minutes: 15,
        hint: "Verdade tardia ainda é verdade. Vai doer.",
        next: "c2_silas_confissao",
        requiresFlag: "mem_mentiu_silas",
        hideIfFlag: "mem_confessou_silas",
      },
      {
        label: "Sustentar a mentira",
        minutes: 10,
        hint: "“Ele mandou, sim.” O cais vai lembrar disso também.",
        next: "c2_silas_dobra",
        requiresFlag: "mem_mentiu_silas",
        hideIfFlag: "mem_confessou_silas",
      },
      {
        label: "Pedir o sino menor da capela",
        minutes: 10,
        hint: "Ele toca quando algo anda nas ruas submersas.",
        next: "c2_sino_ganho",
        hideIfFlag: "pegou_sino_menor",
      },
      { label: "Voltar para a praia exposta", minutes: 12, next: "c2_praia" },
    ],
  },
  c2_silas_confissao: {
    id: "c2_silas_confissao",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Silas, o pescador",
    text: "Você confessou: o recado era inventado. Silas ficou um longo tempo olhando a cidade submersa. “Mentiu pra me consolar”, disse por fim. “É o tipo de mentira que a maré perdoa e o homem demora.” Ele tirou do bolso um sino menor, do tamanho de uma xícara. “Leva. Se ele tocar sozinho, para. Se calar de repente, corre.”",
    onEnter: {
      flag: "mem_confessou_silas",
      items: ["sino_menor"],
      clue: "sino_submerso",
      achievement: "confessou-mentira",
      reputation: { faction: "pescadores", amount: 1 },
    },
    next: "c2_praia",
  },
  c2_silas_dobra: {
    id: "c2_silas_dobra",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Lívia",
    text: "“Ele mandou, sim”, você sustentou. Lívia finalmente levantou os olhos — e neles não havia raiva, só uma decepção antiga, de quem já viu a vila inteira fazer isso. “Então tá”, disse ela, voltando à rede. Silas não disse nada. O silêncio do cais, naquela noite, tinha o seu nome.",
    onEnter: {
      flag: "mem_dobrou_mentira",
      reputation: { faction: "pescadores", amount: -2 },
    },
    next: "c2_praia",
  },
  c2_sino_ganho: {
    id: "c2_sino_ganho",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Lívia",
    text: "Lívia desamarrou do poste um sino menor, do tamanho de uma xícara, ainda com areia dentro. “É da capela submersa. Meu avô trouxe de lá.” Ela colocou na sua mão com cuidado. “Ele toca quando algo anda nas ruas. E cala quando algo escuta. Aprende a diferença depressa, {nome}.”",
    onEnter: { item: "sino_menor", flag: "pegou_sino_menor", clue: "sino_submerso" },
    next: "c2_praia",
  },

  // --- Dona Odete: o caderninho ---
  c2_odete: {
    id: "c2_odete",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "Odete estava na porta da pensão com uma tigela de sal grosso e o caderninho debaixo do braço. “A cidade apareceu, então”, disse, como quem comenta o tempo. “Quem desce sem sal, volta sem sombra. Já vi acontecer.”",
    variants: [
      {
        flag: "mem_mentiu_odete",
        speaker: "Dona Odete",
        text: "Odete abriu o caderninho numa página marcada. “Vender a casa”, leu em voz alta. “Está anotado, {nome}, com data e hora.” Ela fechou o caderninho devagar. “Não guardo rancor. Guardo registro. É diferente — e dura mais. Quer sal grosso pra descer? Primeiro a gente acerta as contas.”",
      },
    ],
    choices: [
      {
        label: "Confessar a mentira a Odete",
        minutes: 15,
        hint: "Ela risca uma linha no caderninho. Talvez.",
        next: "c2_odete_confissao",
        requiresFlag: "mem_mentiu_odete",
        hideIfFlag: "mem_confessou_odete",
      },
      {
        label: "Pedir sal grosso e café",
        minutes: 15,
        hint: "Proteção para descer; café para vigiar.",
        next: "c2_odete_sal",
        hideIfFlag: "pegou_sal_odete",
      },
      {
        label: "Dormir na pensão em segurança",
        minutes: 420,
        hint: "Sono seguro de 7h, sob o teto da Dona Odete.",
        next: "c2_acorda",
        sleep: { hours: 7, quality: "seguro", place: "o quarto da pensão" },
      },
      { label: "Voltar para a praia exposta", minutes: 12, next: "c2_praia" },
    ],
  },
  c2_odete_confissao: {
    id: "c2_odete_confissao",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "Você confessou: não veio vender casa nenhuma; veio fechar a porta do farol, como Tobias pediu. Odete ouviu sem interromper, depois riscou uma linha no caderninho com a unha. “Pronto. Uma linha a menos.” Ela encheu um saquinho de sal grosso consagrado e serviu café forte. “Desce protegido, {nome}. E volta com a sua sombra.”",
    onEnter: {
      flag: "mem_confessou_odete",
      items: ["sal_grosso", "cafe"],
      achievement: "confessou-mentira",
    },
    next: "c2_praia",
  },
  c2_odete_sal: {
    id: "c2_odete_sal",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "Odete encheu um saquinho de sal grosso consagrado — “consagrado” significando, aparentemente, que ela tinha xingado o mar enquanto enchia — e serviu café forte numa xícara lascada. “Sal na soleira, sal no bolso, sal na rua se precisar fechar caminho. E se ouvir seu nome lá embaixo, {nome}, não responda.”",
    onEnter: { items: ["sal_grosso", "cafe"], flag: "pegou_sal_odete" },
    next: "c2_praia",
  },

  // --- Inês: o mapa ---
  c2_ines: {
    id: "c2_ines",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    speaker: "Inês, a arquivista",
    text: "Inês tinha desdobrado sobre a mesa um mapa que não devia existir: as ruas da cidade submersa, desenhadas com precisão de cartógrafo e anotações nas margens na letra de Tobias. “Ele mapeou a cidade durante quarenta anos, de memória e de sonho”, disse ela.",
    variants: [
      {
        flag: "catalogou",
        speaker: "Inês, a arquivista",
        text: "“Você catalogou comigo quando ninguém cataloga”, disse Inês, desdobrando um mapa impossível sobre a mesa: as ruas da cidade submersa, com anotações de Tobias nas margens. “Então é justo que leve o mapa. Ele mapeou a cidade durante quarenta anos, de memória e de sonho. A rua mais funda é a dele, {nome}.”",
      },
    ],
    choices: [
      {
        label: "Pedir o mapa das ruas submersas",
        minutes: 20,
        hint: "Com ele — e sal grosso — dá para ritualizar o fechamento da rua.",
        next: "c2_ines_mapa",
        hideIfFlag: "pegou_mapa",
      },
      {
        label: "Perguntar sobre a casa de Tobias",
        minutes: 12,
        next: "c2_ines_casa",
        hideIfFlag: "ouviu_casa_tobias",
      },
      { label: "Voltar para a praia exposta", minutes: 12, next: "c2_praia" },
    ],
  },
  c2_ines_mapa: {
    id: "c2_ines_mapa",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    speaker: "Inês, a arquivista",
    text: "Inês enrolou o mapa e amarrou com barbante encerado. “Se for fazer o ritual de fechar a rua, faça com o relógio a seu favor: sal, mapa e uma hora inteira de concentração.” Ela hesitou. “E, {nome}… se encontrar a última página do diário dele, leia. Depois queime. Nessa ordem.”",
    onEnter: { item: "mapa_submerso", flag: "pegou_mapa", knowledge: 1 },
    next: "c2_praia",
  },
  c2_ines_casa: {
    id: "c2_ines_casa",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    speaker: "Inês, a arquivista",
    text: "“A casa onde Tobias nasceu fica na rua mais funda. A porta tem nomes riscados de dentro para fora — faroleiros, todos.” Inês baixou a voz. “Dizem que quem entra precisa deixar um nome na porta, ou levar um de volta. Tobias passou a vida tentando não fazer nenhuma das duas coisas.”",
    onEnter: { codex: "casa-tobias", clue: "nome_na_porta", flag: "ouviu_casa_tobias" },
    next: "c2_praia",
  },

  // --- Marta: o acordo ---
  c2_marta: {
    id: "c2_marta",
    scene: "praia",
    location: "A lama da praia",
    minutes: 15,
    speaker: "Marta, a viúva",
    text: "Marta estava descalça na lama, com algas nos tornozelos, olhando a cidade submersa como quem olha a própria rua. “Ela sempre esteve aí”, disse. “Vocês é que fingiam que o mar era só mar.”",
    variants: [
      {
        flag: "mem_recusou_marta",
        speaker: "Marta, a viúva",
        text: "“Você recusou meu presente na Rua das Redes”, disse Marta, descalça na lama, sem rancor e sem esquecer. “Quem recusa presente aqui, recebe visita depois. A cidade é a visita, {nome}.” Ela estendeu a mão de novo, paciente como a maré. “Quer proteção agora? Ainda dá tempo de aceitar.”",
      },
      {
        flag: "mem_aceitou_amuleto",
        speaker: "Marta, a viúva",
        text: "“Você aceitou o amuleto”, disse Marta, descalça na lama. “O culto considera isso um acordo, e acordo aqui se cumpre dos dois lados.” Ela tirou do bolso uma vela de sebo e um saquinho de sal. “Leva. A cidade respeita quem chega com sal e luz própria.”",
      },
    ],
    choices: [
      {
        label: "Aceitar a vela e o sal de Marta",
        minutes: 10,
        hint: "Luz própria e proteção para as ruas.",
        next: "c2_marta_presente",
        hideIfFlag: "pegou_presente_marta",
      },
      {
        label: "Perguntar o que o culto negocia com a cidade",
        minutes: 15,
        next: "c2_marta_culto",
        hideIfFlag: "ouviu_culto_cidade",
      },
      { label: "Voltar para a praia exposta", minutes: 12, next: "c2_praia" },
    ],
  },
  c2_marta_presente: {
    id: "c2_marta_presente",
    scene: "praia",
    location: "A lama da praia",
    minutes: 15,
    speaker: "Marta, a viúva",
    text: "Marta colocou na sua mão uma vela de sebo e um saquinho de sal grosso, e — se você ainda não tinha — o amuleto de sal prensado, frio como gelo. “Agora você está equipado como um morador”, disse ela. “Só falta se comportar como um: não responda a nomes, não conte sinos além de três, e volte antes que a maré lembre o caminho.”",
    onEnter: {
      items: ["vela", "sal_grosso", "amuleto"],
      flag: "pegou_presente_marta",
      codex: "rituais-vila",
    },
    next: "c2_praia",
  },
  c2_marta_culto: {
    id: "c2_marta_culto",
    scene: "praia",
    location: "A lama da praia",
    minutes: 15,
    speaker: "Marta, a viúva",
    text: "“A gente não adora a cidade, {nome}. A gente negocia com ela.” Marta apontou as janelas com luz lá embaixo. “Cada canto compra uma noite de peixes e uma rua que continua dormindo. Mas alguém andou fechando portas no farol — e a cidade acordou curiosa.” Ela sorriu, triste. “Curiosidade, aqui, é uma forma de fome.”",
    onEnter: {
      knowledge: 1,
      flag: "ouviu_culto_cidade",
      codex: "memoria-vila",
      reputation: { faction: "culto", amount: 1 },
    },
    next: "c2_praia",
  },

  // --- As ruas submersas ---
  c2_ruas: {
    id: "c2_ruas",
    scene: "cidade",
    location: "Ruas submersas",
    minutes: 25,
    text: "Você desceu para as ruas da cidade submersa. A lama sugava as botas; as casas inclinadas tinham cortinas, e algumas janelas tinham luz — luz de vela, tremendo no ritmo de uma respiração. Placas de rua enferrujadas apontavam para lugares que a vila de cima tinha esquecido de propósito.",
    variants: [
      {
        flag: "ritual_rua_selada",
        text: "Você desceu para as ruas submersas sob o selo que desenhou: a linha de sal brilhava fraca na lama, e as janelas estavam escuras, dormindo. A cidade parecia menor agora — uma rua fechada, um nome guardado. Ainda assim, a casa de Tobias esperava na rua mais funda, {nome}.",
      },
    ],
    onEnter: { strain: 6 },
    choices: [
      {
        label: "Ir à casa de Tobias, na rua mais funda",
        minutes: 25,
        hint: "A porta tem nomes riscados de dentro para fora.",
        next: "c2_casa_porta",
      },
      {
        label: "Explorar a capela submersa",
        minutes: 20,
        hint: "A torre fina, o sino menor, as moedas dos mortos.",
        next: "c2_capela",
        hideIfFlag: "visitou_capela_submersa",
      },
      {
        label: "Dormir numa casa vazia da rua",
        minutes: 240,
        hint: "Perigoso: as casas daqui têm opinião sobre hóspedes. (sono de 4h)",
        next: "c2_acorda_rua",
        sleep: { hours: 4, quality: "perigoso", place: "uma casa vazia da cidade submersa" },
      },
      { label: "Voltar para a praia exposta", minutes: 12, next: "c2_praia" },
    ],
  },
  c2_acorda_rua: {
    id: "c2_acorda_rua",
    scene: "casa",
    location: "Casa vazia, cidade submersa",
    minutes: 15,
    text: "Você acordou numa cama que não era sua, sob um cobertor de algas secas que alguém tinha arrumado sobre você com cuidado. Na mesinha, uma xícara de água do mar. A casa tinha decidido que você era visita — e visita, aqui, é um título perigoso.",
    next: "c2_ruas",
  },
  c2_capela: {
    id: "c2_capela",
    scene: "capela",
    location: "Capela submersa",
    minutes: 20,
    text: "A capela submersa tinha bancos virados para a parede do fundo, como se a congregação preferisse não ver quem entrava. Na caixa de ofertas, moedas antigas do fundo do mar, ainda molhadas. No alto, o sino maior estava coberto de cracas — e, mesmo assim, você teve a certeza de que ele tinha acabado de calar.",
    onEnter: {
      item: "moeda",
      clue: "sino_submerso",
      flag: "visitou_capela_submersa",
      strain: 5,
    },
    choices: [
      { label: "Seguir para a casa de Tobias", minutes: 15, next: "c2_casa_porta" },
      { label: "Voltar às ruas submersas", minutes: 15, next: "c2_ruas" },
      { label: "Voltar para a praia exposta", minutes: 12, next: "c2_praia" },
    ],
  },
  c2_casa_porta: {
    id: "c2_casa_porta",
    scene: "cidade",
    location: "Casa de Tobias",
    minutes: 15,
    text: "A casa de Tobias ficava na rua mais funda, com a porta entreaberta e nomes riscados na madeira — de dentro para fora, gerações de faroleiros. O último risco ainda estava fresco, e a madeira ao redor dele, úmida. De dentro vinha cheiro de vela e de papel velho. E, muito baixo, o som de alguém virando páginas.",
    onEnter: { clue: "nome_na_porta", codex: "casa-tobias" },
    choices: [
      {
        label: "Selar a soleira com sal grosso e entrar",
        minutes: 20,
        hint: "Ritual rápido: o sal marca a fronteira. Consome o sal.",
        next: "c2_sala",
        requiresItem: "sal_grosso",
        effects: { removeItem: "sal_grosso", strain: -4, flag: "entrou_com_sal" },
      },
      {
        label: "Tocar o sino menor três vezes e entrar",
        minutes: 10,
        hint: "Três avisam. Nunca passe de três.",
        next: "c2_sala",
        requiresItem: "sino_menor",
        effects: { strain: 4, flag: "entrou_com_sino" },
      },
      {
        label: "Entrar sem proteção",
        minutes: 5,
        hint: "A casa vai notar. A casa sempre nota.",
        next: "c2_sala",
        effects: { strain: 12, flag: "entrou_sem_protecao" },
      },
      { label: "Voltar às ruas submersas", minutes: 15, next: "c2_ruas" },
    ],
  },
  c2_sala: {
    id: "c2_sala",
    scene: "casa",
    location: "Casa de Tobias — a sala",
    minutes: 15,
    text: "A sala tinha marcas de água nas paredes até a altura do peito, uma mesa torta com vela e diário aberto, e um espelho alto coberto com um pano. A janela redonda mostrava a lua e o mar que devia estar ali — mas não estava. O diário aberto esperava na última página.",
    choices: [
      {
        label: "Ler a última página do diário",
        minutes: 20,
        hint: "Inês disse: leia. Depois queime. Nessa ordem.",
        next: "c2_diario",
        hideIfFlag: "leu_diario_final",
      },
      {
        label: "Descobrir o espelho coberto",
        minutes: 15,
        hint: "Espelhos aqui são janelas com memória.",
        next: "c2_espelho",
        hideIfFlag: "viu_espelho",
      },
      {
        label: "Decidir o destino da cidade submersa",
        minutes: 10,
        hint: "A maré está contando. O relógio também.",
        next: "c2_escolha",
      },
      { label: "Sair para as ruas submersas", minutes: 10, next: "c2_ruas" },
    ],
  },
  c2_diario: {
    id: "c2_diario",
    scene: "casa",
    location: "Casa de Tobias — a sala",
    minutes: 20,
    speaker: "Diário de Tobias, última página",
    text: "“A cidade não afundou. Ela foi guardada — por nós, faroleiros, nome a nome na porta. Quem desce precisa deixar um nome, ou levar um de volta. Eu tentei não fazer nenhuma das duas coisas por quarenta anos. Se você está lendo isto, {nome}, a conta chegou para você. Escolha com o relógio a seu favor: sal e mapa fecham a rua; o sino chama; ficar é vigiar. Não há escolha sem preço. Há escolha com preço que você aceita pagar.”",
    onEnter: { clue: "diario_final", knowledge: 2, strain: 6, flag: "leu_diario_final" },
    next: "c2_sala",
  },
  c2_espelho: {
    id: "c2_espelho",
    scene: "casa",
    location: "Casa de Tobias — a sala",
    minutes: 15,
    text: "Sob o pano, o espelho mostrava a sala como ela era há cem anos: seca, iluminada, com uma família de faroleiros jantando sem olhar para a janela. Um deles levantou a cabeça e olhou direto para você — com os seus olhos. Você cobriu o espelho depressa, com as mãos tremendo.",
    variants: [
      {
        flag: "mem_respondeu_voz",
        text: "Sob o pano, o espelho mostrava a sala seca e iluminada, cem anos atrás. A família de faroleiros jantava sem olhar para a janela — até que um deles levantou a cabeça, com os seus olhos, e sussurrou seu nome com a sua voz, a mesma que você uma vez respondeu. Você cobriu o espelho com as duas mãos, como quem fecha uma boca.",
      },
    ],
    onEnter: { strain: 10, knowledge: 1, flag: "viu_espelho" },
    next: "c2_sala",
  },
  c2_escolha: {
    id: "c2_escolha",
    scene: "abismo",
    location: "A rua mais funda",
    minutes: 15,
    text: "Lá fora, as luzes nas janelas da cidade submersa tremiam no ritmo de uma respiração enorme. A maré, ao longe, começava a lembrar o caminho de volta. Era hora de decidir, {nome}: fechar a rua, vigiar a cidade, ou chamar pelo sino — cada caminho com seu preço, como Tobias escreveu.",
    choices: [
      {
        label: "Completar o fechamento da rua selada",
        minutes: 45,
        hint: "O ritual já foi feito: sal, mapa e uma hora de concentração.",
        next: "c2_final_selo1",
        requiresFlag: "ritual_rua_selada",
      },
      {
        label: "Selar a rua com o que você aprendeu",
        minutes: 35,
        hint: "Conhecimento também é um ritual — se for suficiente.",
        next: "c2_final_selo1",
        requiresKnowledge: 9,
      },
      {
        label: "Tocar o sino menor — e passar de três",
        minutes: 10,
        hint: "Chamar a cidade pelo nome errado, como no farol.",
        next: "c2_final_sino1",
        requiresItem: "sino_menor",
      },
      {
        label: "Ficar como vigia da cidade submersa",
        minutes: 30,
        hint: "Deixar seu nome na porta, como os faroleiros antes de você.",
        next: "c2_final_vigia1",
      },
      { label: "Ainda não — voltar à sala", minutes: 5, next: "c2_sala" },
    ],
  },
  c2_final_selo1: {
    id: "c2_final_selo1",
    scene: "cidade",
    location: "A rua mais funda",
    minutes: 15,
    text: "Você fechou a rua nome a nome, esquina a esquina, enquanto a maré voltava ao longe como um animal chamado de volta ao curral. As luzes das janelas apagaram uma a uma — com alívio, não com raiva. Na porta da casa de Tobias, o risco fresco secou. Nenhum nome novo foi riscado naquela noite.",
    next: "c2_final_selo2",
  },
  c2_final_selo2: {
    id: "c2_final_selo2",
    scene: "porto",
    location: "Porto Cinzento, ao amanhecer",
    minutes: 15,
    text: "Ao amanhecer, o mar cobria de novo o fundo exposto, e Porto Cinzento fingia, com prática secular, que nada acontecera. Mas Silas assentiu para você no cais, Odete serviu café sem anotar nada, e Inês arquivou o mapa numa gaveta nova — com o seu nome nela. A cidade dorme. E, desta vez, você também.",
    ending: {
      id: "cidade-selada",
      title: "Final do Capítulo II — A Rua Fechada",
      subtitle: "Você guardou a cidade. Sem deixar seu nome na porta.",
    },
  },
  c2_final_sino1: {
    id: "c2_final_sino1",
    scene: "abismo",
    location: "A rua mais funda",
    minutes: 15,
    text: "Você tocou o sino menor uma, duas, três vezes — e, de propósito, uma quarta. O som não saiu do sino: saiu da cidade inteira, de cada janela, de cada poça, como um nome dito ao contrário. As luzes recuaram rua a rua, e a maré voltou de uma vez, cobrindo tudo com pressa de quem foi chamado pelo nome errado.",
    next: "c2_final_sino2",
  },
  c2_final_sino2: {
    id: "c2_final_sino2",
    scene: "porto",
    location: "Porto Cinzento, ao amanhecer",
    minutes: 15,
    text: "Encontraram você dormindo na lama da praia, com o sino menor na mão e cera nos ouvidos que ninguém colocou ali. A cidade submersa tinha voltado para debaixo do mar. Mas, em noites de maré baixa, você ouve um sino distante contar até três — e sabe que, se um dia ele contar até quatro, é o seu nome que ele está chamando.",
    ending: {
      id: "sino-submerso",
      title: "Final do Capítulo II — O Quarto Toque, de Novo",
      subtitle: "Você chamou a cidade pelo nome errado. Ela recuou.",
    },
  },
  c2_final_vigia1: {
    id: "c2_final_vigia1",
    scene: "casa",
    location: "Casa de Tobias",
    minutes: 15,
    text: "Você riscou seu nome na porta, de dentro para fora, como os faroleiros antes de você. A casa suspirou — janelas, tábuas, a vela na mesa — e a cidade submersa, rua a rua, acalmou a respiração. Alguém precisava vigiar. Agora era você, {nome}, dos dois lados da maré.",
    next: "c2_final_vigia2",
  },
  c2_final_vigia2: {
    id: "c2_final_vigia2",
    scene: "cidade",
    location: "A cidade submersa",
    minutes: 15,
    text: "Porto Cinzento dormiu uma noite inteira pela primeira vez em décadas. Você ficou — não preso, mas de vigia, escrevendo cartas longas e bem-humoradas nas noites calmas, e descendo às ruas quando a maré recua. Nas janelas da cidade, uma luz nova tremia no ritmo certo. Era a sua.",
    ending: {
      id: "vigia-submerso",
      title: "Final do Capítulo II — O Vigia da Cidade",
      subtitle: "Seu nome está na porta. A cidade dorme sob a sua vigia.",
    },
  },
});

// ---------------------------------------------------------------------------
// Capítulo III — O Arquivo dos Nomes. Continua a partir de qualquer final do
// Capítulo II (ou pode ser jogado direto pela tela de capítulos). Cada ação
// tem duração própria; NPCs têm horários; o registro espera às 3h33.
// ---------------------------------------------------------------------------
Object.assign(NODES, {
  ritual_nomes: {
    id: "ritual_nomes",
    scene: "nomes",
    location: "A vigília dos nomes",
    minutes: 40,
    text: "Você acendeu a vela diante do índice e vigiou as páginas sem dizer nome algum em voz alta. A tinta de alguns nomes brilhava mais que a de outros, como brasas. Perto do fim da vigília, você entendeu o padrão: os nomes brilham na ordem em que a maré pretende chamá-los. O seu brilhava por último — ou por primeiro, dependendo de onde se começa a contar.",
    next: "__return__",
  },
  c3_inicio: {
    id: "c3_inicio",
    scene: "nomes",
    location: "Capítulo III — O Arquivo dos Nomes",
    minutes: 20,
    text: "Inês esperava você na porta do arquivo com uma lanterna e uma chave que não constava de nenhum inventário. “A cidade era só a antecâmara, {nome}”, disse ela. “Embaixo do arquivo há um salão. Nele, um registro. No registro, todos os nomes que a maré já chamou. O seu entrou ontem — com data e hora.”",
    variants: [
      {
        flag: "cap2_cidade-selada",
        text: "Você tinha fechado a rua submersa nome a nome — e foi assim que o arquivo percebeu você. Inês esperava na porta com uma lanterna e uma chave sem inventário. “Quem fecha uma rua pelo nome, {nome}, é catalogado”, disse ela. “Embaixo do arquivo há um salão de nomes. O seu entrou no registro ontem. Com data e hora.”",
      },
      {
        flag: "cap2_vigia-submerso",
        text: "Como vigia da cidade submersa, você foi o primeiro a notar: as janelas acesas lá embaixo agora formavam letras. Inês confirmou ao entardecer, com uma lanterna e uma chave sem inventário. “São nomes, {nome}. Embaixo do arquivo há o registro de todos eles. E o seu acabou de ganhar uma data.”",
      },
      {
        flag: "cap2_sino-submerso",
        text: "Desde o quarto toque, o sino menor contava sozinho nas noites de maré baixa — até três, sempre até três. Inês ouviu a contagem e apareceu com uma lanterna e uma chave sem inventário. “Ele está contando para alguém, {nome}. Embaixo do arquivo há um registro de nomes. O seu está lá. Com horário.”",
      },
    ],
    onEnter: { codex: "arquivo-nomes", achievement: "arquivo-dos-nomes" },
    next: "c3_hub",
  },
  c3_hub: {
    id: "c3_hub",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    text: "O arquivo cheirava a papel velho e vela, como sempre — mas agora você sabia o que havia embaixo dele. Inês organizava pilhas de registros com a calma de quem arruma uma casa antes de uma tempestade anunciada. O relógio da parede, pela primeira vez, andava. Cada ação sua custaria minutos de verdade, e a noite tinha um horário marcado: 3h33.",
    choices: [
      {
        label: "Falar com Inês sobre o registro",
        minutes: 10,
        hint: "Ela guarda o salão de nomes há mais tempo do que admite.",
        next: "c3_ines",
        requiresHour: {
          from: 6,
          to: 23,
          reason: "Inês fechou o arquivo por hoje (abre às 06:00).",
        },
      },
      {
        label: "Descer ao Arquivo dos Nomes",
        minutes: 15,
        hint: "A escada atrás da estante de mapas, com a chave de Inês.",
        next: "c3_sala",
        requiresItem: "chave_arquivo",
      },
      {
        label: "Conversar com Anselmo sobre o clima",
        minutes: 5,
        hint: "Cinco minutos na capela. Quem fala do clima aqui fala de outra coisa.",
        next: "c3_anselmo",
        requiresHour: {
          from: 5,
          to: 23,
          reason: "Anselmo já recolheu o sino por hoje (volta às 05:00).",
        },
      },
      {
        label: "Ir à pensão da Dona Odete",
        minutes: 12,
        hint: "Café, sal na soleira e o caderninho dela.",
        next: "c3_odete",
        requiresHour: {
          from: 6,
          to: 23,
          reason: "Dona Odete já trancou a pensão por hoje (abre às 06:00).",
        },
      },
      {
        label: "Ir ao cais falar com Silas",
        minutes: 12,
        hint: "Ele remenda a rede e repara em tudo.",
        next: "c3_silas",
      },
      {
        label: "Procurar Marta na Rua das Redes",
        minutes: 15,
        hint: "Ela só aparece quando a luz cai.",
        next: "c3_marta",
        requiresHour: {
          from: 18,
          to: 5,
          reason: "Marta só aparece na Rua das Redes depois das 18:00.",
        },
      },
      {
        label: "Ficar de vigília por três horas",
        minutes: 180,
        hint: "Passar o tempo acordado no arquivo. A vigília cobra: cansaço, dívida de sono e, depois de dias, a própria mente.",
        next: "c3_hub",
      },
      {
        label: "Dormir na poltrona do arquivo",
        minutes: 240,
        hint: "Improvisado: as gavetas têm opinião. (sono de 4h)",
        next: "c3_acorda_arquivo",
        sleep: { hours: 4, quality: "improvisado", place: "a poltrona do arquivo" },
      },
    ],
  },
  c3_ines: {
    id: "c3_ines",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Inês, a arquivista",
    text: "“O registro não prevê o futuro, {nome}. Ele apenas anota o que a maré já decidiu.” Inês tirou os óculos e limpou as lentes, um gesto que você já reconhecia como medo disfarçado de método. “Você pode ler o índice, ajudar a catalogar, ou descer e ver com os próprios olhos. Cada coisa leva seu tempo. Escolha como gastar o seu.”",
    onEnter: { codex: "ines" },
    choices: [
      {
        label: "Ler o índice antigo dos nomes",
        minutes: 20,
        hint: "Vinte minutos de leitura lenta. Nomes não se leem com pressa.",
        next: "c3_indice",
        hideIfFlag: "leu_indice",
        effects: { flag: "leu_indice" },
      },
      {
        label: "Perguntar pela data ao lado do meu nome",
        minutes: 10,
        next: "c3_data",
        requiresClue: "indice_nomes",
      },
      {
        label: "Ajudar Inês a catalogar o registro",
        minutes: 45,
        hint: "Quarenta e cinco minutos entre papéis. Ela nota quem ajuda.",
        next: "c3_catalogo",
        hideIfFlag: "c3_catalogou",
      },
      {
        label: "Prometer não ler os nomes em voz alta",
        minutes: 5,
        hint: "Cinco minutos. Uma promessa que o arquivo vai anotar.",
        next: "c3_promessa",
        hideIfFlag: "mem_prometeu_ines",
        effects: {
          flag: "mem_prometeu_ines",
          reputation: { faction: "arquivo", amount: 1 },
        },
      },
      {
        label: "Voltar à entrada do arquivo",
        minutes: 5,
        next: "c3_hub",
      },
    ],
  },
  c3_indice: {
    id: "c3_indice",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 20,
    speaker: "Índice do Arquivo dos Nomes",
    text: "O índice não listava livros: listava pessoas, em ordem de chamada. Faroleiros, pescadores, uma parteira, três crianças que a vila fingia não lembrar. Ao lado de cada nome, uma data — a noite em que a maré o disse pela primeira vez. As últimas páginas tinham datas que ainda não chegaram. Você leu devagar, como quem anda sobre gelo fino.",
    onEnter: { clue: "indice_nomes", knowledge: 1, strain: 5 },
    choices: [
      {
        label: "Pedir a chave do arquivo subterrâneo",
        minutes: 8,
        next: "c3_chave",
      },
      {
        label: "Voltar a falar com Inês",
        minutes: 5,
        next: "c3_ines",
      },
    ],
  },
  c3_chave: {
    id: "c3_chave",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 8,
    speaker: "Inês, a arquivista",
    text: "Inês colocou a chave na sua mão sem olhar para ela, como quem entrega algo quente. “A escada fica atrás da estante de mapas. Desça devagar, conte os degraus e não diga nome nenhum em voz alta lá embaixo. Nem o seu. Principalmente o seu.”",
    onEnter: { item: "chave_arquivo" },
    choices: [
      {
        label: "Descer ao Arquivo dos Nomes",
        minutes: 15,
        next: "c3_sala",
      },
      {
        label: "Voltar à entrada do arquivo",
        minutes: 8,
        next: "c3_hub",
      },
    ],
  },
  c3_data: {
    id: "c3_data",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Inês, a arquivista",
    text: "“Hoje. 3h33.” Inês disse sem rodeios, e você agradeceu em silêncio por isso. “É o horário em que os relógios pararam na noite do Tobias. A maré gosta de simetria, {nome}. O que você fizer antes disso é seu. Depois, é dela.”",
    onEnter: { clue: "data_do_nome", strain: 8 },
    choices: [
      {
        label: "Descer ao Arquivo dos Nomes",
        minutes: 15,
        next: "c3_sala",
        requiresItem: "chave_arquivo",
      },
      {
        label: "Voltar a falar com Inês",
        minutes: 5,
        next: "c3_ines",
      },
    ],
  },
  c3_catalogo: {
    id: "c3_catalogo",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 45,
    text: "Quarenta e cinco minutos catalogando registros ao lado de Inês: datas, marés, nomes riscados com cuidado de cirurgião. No fim, ela separou uma página em branco do registro e um tinteiro de tinta escura como água de poço. “Tinta de maré”, disse. “Quem escreve com ela é lido de volta. Guarde — talvez você precise escrever, e não só ler.”",
    onEnter: {
      items: ["pagina_em_branco", "tinta_mare"],
      flag: "c3_catalogou",
      knowledge: 1,
      reputation: { faction: "arquivo", amount: 1 },
    },
    next: "c3_ines",
  },
  c3_promessa: {
    id: "c3_promessa",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 5,
    speaker: "Inês, a arquivista",
    text: "“Prometo”, você disse. Inês assentiu e anotou a promessa na margem do índice, com data e hora, como fazia com tudo. “Pronto. Agora o arquivo sabe. E o arquivo, {nome}, tem memória melhor que a vila inteira.”",
    next: "c3_ines",
  },
  c3_anselmo: {
    id: "c3_anselmo",
    scene: "capela",
    location: "A capela",
    minutes: 12,
    speaker: "Anselmo, o sineiro",
    text: "“Tempo fechando”, disse Anselmo, olhando um céu limpo sobre a capela. “Quando o sino pesa na corda assim, é porque a maré está segurando o fôlego. Amanhã ela baixa mais do que devia.” Ele falava do clima como Silas: falando de outra coisa. Os dedos contavam nós numa corda invisível. Um, dois, três. Nunca quatro.",
    onEnter: {
      codex: "anselmo",
      achievement: "conversa-clima",
      flag: "mem_conversou_clima_anselmo",
    },
    choices: [
      {
        label: "Perguntar pelo quarto toque",
        minutes: 10,
        next: "c3_anselmo_sino",
      },
      {
        label: "Pedir cera para os ouvidos",
        minutes: 8,
        hint: "O truque de Anselmo há cinquenta anos.",
        next: "c3_cera",
        hideIfFlag: "pegou_cera",
        effects: { flag: "pegou_cera" },
      },
      {
        label: "Voltar ao arquivo",
        minutes: 12,
        next: "c3_hub",
      },
    ],
  },
  c3_anselmo_sino: {
    id: "c3_anselmo_sino",
    scene: "capela",
    location: "A capela",
    minutes: 10,
    speaker: "Anselmo, o sineiro",
    text: "“Três toques avisam. O quarto chama.” Anselmo baixou a voz, embora a capela estivesse vazia. “E sabe por que o sino toca sozinho? Para não deixar o coro começar. Se alguém ler os nomes do arquivo em voz alta, todos de uma vez, eles respondem juntos. O sino prefere chamar um por vez. É mais educado.”",
    onEnter: { clue: "coro_nomes", knowledge: 1 },
    choices: [
      {
        label: "Ficar e ouvir o sino contar",
        minutes: 15,
        hint: "Quinze minutos de escuta. Conte junto. Não passe de três.",
        next: "c3_sino_ouvir",
      },
      {
        label: "Voltar ao arquivo",
        minutes: 12,
        next: "c3_hub",
      },
    ],
  },
  c3_cera: {
    id: "c3_cera",
    scene: "capela",
    location: "A capela",
    minutes: 8,
    speaker: "Anselmo, o sineiro",
    text: "Anselmo tirou do bolso um pedaço de cera amolecida pelo calor da mão. “Quando ouvir seu nome de um lugar vazio, ponha isto e não responda. Cinquenta anos, {nome}. Funciona porque eu nunca testei o contrário.”",
    onEnter: { item: "cera_ouvidos", strain: -5 },
    next: "c3_hub",
  },
  c3_sino_ouvir: {
    id: "c3_sino_ouvir",
    scene: "capela",
    location: "A capela",
    minutes: 15,
    text: "Você ficou quinze minutos ouvindo o sino não tocar — o que, em Porto Cinzento, também é um som. No último minuto, ele tocou uma vez, baixinho, como quem reconhece um endereço. Anselmo fingiu não ouvir. Você fingiu também. Era o acordo da vila inteira.",
    onEnter: { knowledge: 1, strain: 6 },
    next: "c3_hub",
  },
  c3_odete: {
    id: "c3_odete",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "“Então é hoje”, disse Odete, servindo café antes de você pedir. Ela sempre sabia. “O caderninho tem uma página nova com seu nome, {nome}. Não fui eu que escrevi.” A linha de sal na soleira estava reforçada, grossa como uma corda.",
    variants: [
      {
        flag: "mem_mentiu_odete",
        text: "“Então é hoje”, disse Odete, servindo café antes de você pedir. “E não precisa inventar motivo desta vez, {nome}. O caderninho lembra da mentira — mas também lembra que você voltou.” A linha de sal na soleira estava reforçada, grossa como uma corda.",
      },
      {
        flag: "mem_confessou_odete",
        text: "“Então é hoje”, disse Odete, servindo café antes de você pedir. “Você confessou uma vez, {nome}. Gente que confessa pode dormir sob meu teto.” A linha de sal na soleira estava reforçada, grossa como uma corda.",
      },
    ],
    choices: [
      {
        label: "Aceitar café e sal grosso para a noite",
        minutes: 15,
        hint: "Quinze minutos de conversa e preparo. Ela não cobra — desta vez.",
        next: "c3_odete_cafe",
        hideIfFlag: "c3_odete_presente",
      },
      {
        label: "Dormir na pensão em segurança",
        minutes: 420,
        hint: "Cama, sal na soleira e Odete de vigia. (sono de 7h)",
        next: "c3_acorda_pensao",
        sleep: { hours: 7, quality: "seguro", place: "o quarto da pensão" },
      },
      {
        label: "Voltar ao arquivo",
        minutes: 12,
        next: "c3_hub",
      },
    ],
  },
  c3_odete_cafe: {
    id: "c3_odete_cafe",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 15,
    speaker: "Dona Odete",
    text: "Odete embrulhou sal grosso num pano e encheu uma garrafa de café forte. “Sal para riscar o que não deve ser lido. Café para não dormir na hora errada.” Ela hesitou, coisa rara. “Seu tio tomava o mesmo café, {nome}. Na última noite, ele tomou duas garrafas.”",
    onEnter: { items: ["cafe", "sal_grosso"], flag: "c3_odete_presente" },
    next: "c3_odete",
  },
  c3_acorda_pensao: {
    id: "c3_acorda_pensao",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 10,
    text: "Você acordou com o cheiro de café e a certeza de ter sonhado com páginas virando sozinhas. Odete não perguntou nada. Apenas apontou para o relógio da parede — andando, desta vez — e para a rua, onde o arquivo esperava.",
    next: "c3_hub",
  },
  c3_silas: {
    id: "c3_silas",
    scene: "porto",
    location: "O cais",
    minutes: 12,
    speaker: "Silas, o pescador",
    text: "“Soube que seu nome entrou no livro da Inês”, disse Silas, sem levantar a cabeça da rede. “O meu entrou faz trinta anos. A maré chamou, eu fingi que era o vento. Ela respeita quem finge bem, {nome}. Nem sempre. Mas às vezes.”",
    variants: [
      {
        flag: "mem_ajudou_silas",
        text: "“Soube que seu nome entrou no livro da Inês”, disse Silas, e desta vez levantou a cabeça da rede — a mesma que vocês remendaram juntos. “O meu entrou faz trinta anos. A maré chamou, eu fingi que era o vento. Quem ajuda no cais, o cais ajuda de volta, {nome}. Lembra disso às 3h33.”",
      },
      {
        flag: "mem_mentiu_silas",
        text: "“Soube que seu nome entrou no livro da Inês”, disse Silas, sem levantar a cabeça da rede. “Mentira nenhuma apaga nome de livro, {nome}. Eu devia saber: acreditei numa sua.” Ele apertou um nó com força demais. “Mas você voltou. Isso também está anotado em algum lugar.”",
      },
      {
        flag: "mem_confessou_silas",
        text: "“Soube que seu nome entrou no livro da Inês”, disse Silas, e assentiu devagar. “Você confessou a mentira uma vez, {nome}. Nome de quem confessa pesa menos no registro. Foi o que o Tobias dizia, pelo menos.”",
      },
    ],
    choices: [
      {
        label: "Conversar sobre o clima e a maré",
        minutes: 5,
        hint: "Cinco minutos. Como nos velhos tempos de ontem.",
        next: "c3_silas_clima",
      },
      {
        label: "Perguntar o que a maré faz com os nomes",
        minutes: 12,
        next: "c3_silas_mare",
        hideIfFlag: "c3_silas_contou",
        effects: { flag: "c3_silas_contou" },
      },
      {
        label: "Voltar ao arquivo",
        minutes: 12,
        next: "c3_hub",
      },
    ],
  },
  c3_silas_clima: {
    id: "c3_silas_clima",
    scene: "porto",
    location: "O cais",
    minutes: 5,
    speaker: "Silas, o pescador",
    text: "“Tempo fechando”, disse Silas. “Mar liso é mar escutando. Hoje ele escuta nomes.” Cinco minutos de conversa sobre o clima, e você aprendeu mais que em uma hora de arquivo. Era assim em Porto Cinzento.",
    onEnter: { achievement: "conversa-clima" },
    choices: [
      {
        label: "Perguntar o que a maré faz com os nomes",
        minutes: 12,
        next: "c3_silas_mare",
        hideIfFlag: "c3_silas_contou",
        effects: { flag: "c3_silas_contou" },
      },
      {
        label: "Voltar ao arquivo",
        minutes: 12,
        next: "c3_hub",
      },
    ],
  },
  c3_silas_mare: {
    id: "c3_silas_mare",
    scene: "porto",
    location: "O cais",
    minutes: 12,
    speaker: "Silas, o pescador",
    text: "“A maré não coleciona nomes por maldade”, disse Silas. “Ela coleciona como o mar coleciona conchas: porque estavam na praia. Quem risca o próprio nome do livro precisa deixar outro no lugar — foi o que seu tio fez. Quem escreve o próprio nome como guardião, fica. E quem lê todos em voz alta… bom. Aí a praia inteira responde.”",
    onEnter: { knowledge: 1, reputation: { faction: "pescadores", amount: 1 } },
    next: "c3_hub",
  },
  c3_marta: {
    id: "c3_marta",
    scene: "porto",
    location: "Rua das Redes",
    minutes: 15,
    speaker: "Marta, a viúva",
    text: "Marta esperava na Rua das Redes como quem espera um trem atrasado, xale preto e pés descalços na pedra fria. “{nome}. Seu nome está no livro e a noite tem horário. O culto sabe. Eu sei. A pergunta é o que você vai fazer com as horas que restam — e cada uma custa minutos, como tudo.”",
    choices: [
      {
        label: "Perguntar o que o culto negocia com os nomes",
        minutes: 15,
        next: "c3_marta_nomes",
        hideIfFlag: "c3_marta_contou",
        effects: { flag: "c3_marta_contou" },
      },
      {
        label: "Aceitar vela e sal de Marta",
        minutes: 10,
        hint: "O culto considera isso um acordo. Como sempre.",
        next: "c3_marta_presente",
        hideIfFlag: "c3_marta_presente",
      },
      {
        label: "Voltar ao arquivo",
        minutes: 12,
        next: "c3_hub",
      },
    ],
  },
  c3_marta_nomes: {
    id: "c3_marta_nomes",
    scene: "porto",
    location: "Rua das Redes",
    minutes: 15,
    speaker: "Marta, a viúva",
    text: "“Nós cantamos de costas para a vila para a maré ouvir os nomes errados”, disse Marta. “Cada canto compra uma noite. Mas ler o registro inteiro em voz alta, {nome}, não é canto: é chamada. Todos respondem juntos. Nem o culto é louco a esse ponto.” Ela sorriu. “Quase ninguém é.”",
    onEnter: { clue: "coro_nomes", knowledge: 1 },
    next: "c3_marta",
  },
  c3_marta_presente: {
    id: "c3_marta_presente",
    scene: "porto",
    location: "Rua das Redes",
    minutes: 10,
    speaker: "Marta, a viúva",
    text: "Marta colocou em suas mãos uma vela de sebo e um punhado de sal grosso, frios como gelo. “Vela para vigiar as páginas. Sal para riscar o que não deve ser lido.” Depois entrou numa casa sem número e fechou a porta duas vezes.",
    onEnter: {
      items: ["vela", "sal_grosso"],
      flag: "c3_marta_presente",
      reputation: { faction: "culto", amount: 1 },
    },
    next: "c3_hub",
  },
  c3_sala: {
    id: "c3_sala",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 15,
    text: "A escada atrás da estante de mapas descia mais do que o prédio permitia. Embaixo, um salão de pedra com estantes até onde a lanterna alcançava, água rasa no chão refletindo tudo em dobro, e sobre uma mesa longa, o registro: um livro do tamanho de uma porta, aberto numa página que você ainda não tinha coragem de ler.",
    onEnter: { codex: "arquivo-nomes", strain: 5 },
    choices: [
      {
        label: "Examinar as prateleiras sem fim",
        minutes: 25,
        hint: "Vinte e cinco minutos entre séculos de nomes.",
        next: "c3_prateleiras",
      },
      {
        label: "Ler a página de Tobias",
        minutes: 20,
        hint: "Vinte minutos de leitura antiga. A letra dele, riscada e reescrita.",
        next: "c3_pagina_tobias",
      },
      {
        label: "Procurar o próprio nome no registro",
        minutes: 15,
        next: "c3_nome",
      },
      {
        label: "Subir de volta ao arquivo",
        minutes: 10,
        next: "c3_hub",
      },
    ],
  },
  c3_prateleiras: {
    id: "c3_prateleiras",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 25,
    text: "Você andou vinte e cinco minutos entre as prateleiras e não chegou ao fim delas. Os registros mais antigos eram tábuas de madeira com nomes entalhados; os mais novos, papel úmido que secava e molhava no ritmo de uma respiração. Num deles, uma caligrafia conhecida: Tobias tinha catalogado a própria família inteira. Inclusive você, ainda criança, com uma data em aberto.",
    onEnter: { knowledge: 1, strain: 5 },
    choices: [
      {
        label: "Ler a página de Tobias",
        minutes: 20,
        next: "c3_pagina_tobias",
      },
      {
        label: "Procurar o próprio nome no registro",
        minutes: 15,
        next: "c3_nome",
      },
      {
        label: "Voltar à mesa do registro",
        minutes: 5,
        next: "c3_sala",
      },
    ],
  },
  c3_pagina_tobias: {
    id: "c3_pagina_tobias",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 20,
    speaker: "Página de Tobias",
    text: "A página de Tobias tinha sido riscada e reescrita dezenas de vezes, em caligrafias diferentes — a dele, a de Inês, outras que você não reconhecia e preferiu não reconhecer. A última linha, na letra tremida da carta: “Quem risca um nome precisa escrever outro no lugar. Eu escolhi o meu. Que o próximo escolha melhor, ou pelo menos escolha acordado.”",
    onEnter: { clue: "pagina_tobias", knowledge: 1 },
    choices: [
      {
        label: "Procurar o próprio nome no registro",
        minutes: 15,
        next: "c3_nome",
      },
      {
        label: "Voltar à mesa do registro",
        minutes: 5,
        next: "c3_sala",
      },
    ],
  },
  c3_nome: {
    id: "c3_nome",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 15,
    text: "Seu nome estava lá, na última página preenchida, com a tinta ainda úmida: {nome}. Ao lado, a data de hoje e um horário — 3h33. Embaixo, em letra menor, uma anotação que parecia recente demais: “Aguardando decisão do interessado.” O arquivo, aparentemente, tinha senso de humor. Ou de protocolo.",
    onEnter: { clue: "data_do_nome", strain: 10 },
    next: "c3_revelacao",
  },
  c3_revelacao: {
    id: "c3_revelacao",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 15,
    speaker: "Inês, a arquivista",
    text: "Inês desceu a escada sem fazer barulho, como quem já fez isso mil vezes. “Há três jeitos de sair desta página, {nome}. Riscar o nome com sal — mas algo precisa ficar no lugar. Escrever o nome como arquivista — e guardar os outros para sempre. Ou ler todos os nomes em voz alta — e deixar que respondam juntos.” Ela olhou o relógio. “Prepare-se, ou decida agora. O tempo, aqui, é literal.”",
    choices: [
      {
        label: "Preparar-se antes das 3h33",
        minutes: 10,
        hint: "Buscar sal, vela, conselhos — cada ação com seu tempo.",
        next: "c3_preparo",
      },
      {
        label: "Decidir agora o destino do nome",
        minutes: 10,
        next: "c3_decisao",
      },
    ],
  },
  c3_preparo: {
    id: "c3_preparo",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 10,
    text: "O registro esperava aberto, a tinta do seu nome secando devagar. Ainda havia tempo de buscar ajuda na vila — sal com Odete, vela com Marta, o sino com Anselmo, a lente do farol — mas cada caminho custava minutos, e a noite não devolvia troco.",
    choices: [
      {
        label: "Buscar sal e café com Dona Odete",
        minutes: 20,
        next: "c3_odete",
        requiresHour: {
          from: 6,
          to: 23,
          reason: "Dona Odete já trancou a pensão por hoje (abre às 06:00).",
        },
      },
      {
        label: "Procurar Marta na Rua das Redes",
        minutes: 18,
        next: "c3_marta",
        requiresHour: {
          from: 18,
          to: 5,
          reason: "Marta só aparece na Rua das Redes depois das 18:00.",
        },
      },
      {
        label: "Falar com Anselmo na capela",
        minutes: 15,
        next: "c3_anselmo",
        requiresHour: {
          from: 5,
          to: 23,
          reason: "Anselmo já recolheu o sino por hoje (volta às 05:00).",
        },
      },
      {
        label: "Ir ao farol olhar a lente",
        minutes: 30,
        hint: "Trinta minutos de trilha e pedra negra.",
        next: "c3_farol",
      },
      {
        label: "Voltar ao registro e decidir",
        minutes: 10,
        next: "c3_decisao",
      },
    ],
  },
  c3_farol: {
    id: "c3_farol",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 25,
    text: "A trilha de pedra negra, a porta de ferro, a luz girando para o lado que ela bem entendia. O farol parecia menor depois da cidade submersa e do salão de nomes — ou você é que tinha ficado maior, do jeito que uma página fica maior quando o nome nela é o seu.",
    choices: [
      {
        label: "Subir à sala da lente",
        minutes: 20,
        next: "c3_lente",
      },
      {
        label: "Voltar ao arquivo",
        minutes: 25,
        next: "c3_hub",
      },
    ],
  },
  c3_lente: {
    id: "c3_lente",
    scene: "lente",
    location: "A sala da lente",
    minutes: 20,
    text: "Diante da lente, você entendeu o que Tobias quis dizer com fechadura: a luz não procurava navios, procurava nomes. Cada volta varria a vila como quem relê uma página. Na chama, por um instante, você viu letras — e desviou os olhos a tempo, como ele ensinou na carta.",
    onEnter: { knowledge: 1, strain: 8 },
    choices: [
      {
        label: "Voltar ao registro e decidir",
        minutes: 35,
        next: "c3_decisao",
      },
      {
        label: "Descer e voltar ao arquivo",
        minutes: 30,
        next: "c3_hub",
      },
    ],
  },
  c3_decisao: {
    id: "c3_decisao",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 15,
    text: "O registro aberto, seu nome secando na página, o relógio andando em algum lugar acima da sua cabeça. Riscar, escrever ou ler em voz alta. Tobias escolheu acordado. Era a sua vez, {nome}.",
    choices: [
      {
        label: "Apagar o próprio nome com sal grosso",
        minutes: 30,
        hint: "Trinta minutos riscando com sal. Algo precisa ficar no lugar — a página em branco, se você a tiver.",
        next: "c3_final_apagado1",
        requiresItem: "sal_grosso",
        effects: { removeItem: "sal_grosso" },
      },
      {
        label: "Apagar o nome com o amuleto de sal",
        minutes: 30,
        hint: "O sal lembra o mar de quando ele era só mar.",
        next: "c3_final_apagado1",
        requiresItem: "amuleto",
      },
      {
        label: "Escrever seu nome como arquivista",
        minutes: 25,
        hint: "Com a tinta de maré de Inês. Quem escreve com ela é lido de volta.",
        next: "c3_final_arquivista1",
        requiresItem: "tinta_mare",
      },
      {
        label: "Assumir o arquivo com o que você aprendeu",
        minutes: 25,
        hint: "Sem tinta: só conhecimento e a página em branco.",
        next: "c3_final_arquivista1",
        requiresKnowledge: 7,
      },
      {
        label: "Ler todos os nomes em voz alta",
        minutes: 45,
        hint: "Quarenta e cinco minutos de leitura. O coro responde junto.",
        next: "c3_final_coro1",
        requiresClue: "coro_nomes",
      },
      {
        label: "Ainda não — preparar-se mais",
        minutes: 10,
        next: "c3_preparo",
      },
    ],
  },
  c3_acorda_arquivo: {
    id: "c3_acorda_arquivo",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    text: "Você acordou na poltrona do arquivo com uma página em branco sobre o peito, embora não lembrasse de ter pegado página alguma. Inês fingiu não notar. As gavetas, você teve certeza, estavam sorrindo.",
    next: "c3_hub",
  },
  c3_final_apagado1: {
    id: "c3_final_apagado1",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 30,
    text: "Você riscou seu nome com sal, letra por letra, durante trinta minutos que pareceram uma maré inteira. A tinta chiou, fumegou e cedeu. No lugar do nome, ficou uma página em branco — e a sensação estranha de que a vila, lá em cima, tinha acabado de esquecer alguma coisa importante sem saber o quê.",
    next: "c3_final_apagado2",
  },
  c3_final_apagado2: {
    id: "c3_final_apagado2",
    scene: "porto",
    location: "Porto Cinzento, ao amanhecer",
    minutes: 15,
    text: "Ao amanhecer, Silas olhou para você no cais como quem olha um estranho simpático. Odete serviu café sem anotar nada. Inês, porém, assentiu — ela lembrava, porque arquivistas lembram do que o arquivo esquece. Você partiu livre, {nome}, com o nome só seu outra vez. Em noites de maré baixa, às vezes, você ouve alguém chamando ao longe. Não responde. Nunca responde.",
    ending: {
      id: "nome-apagado",
      title: "Final do Capítulo III — A Página em Branco",
      subtitle: "Seu nome é só seu outra vez. A vila esqueceu — Inês, não.",
    },
  },
  c3_final_arquivista1: {
    id: "c3_final_arquivista1",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 25,
    text: "Você escreveu seu nome na margem do registro, como arquivista, com a tinta escura como água de poço. A página aceitou. As estantes suspiraram, a água rasa no chão ficou lisa como vidro, e em algum lugar acima, os relógios da pensão voltaram a andar — todos, ao mesmo tempo, a partir das 3h34.",
    next: "c3_final_arquivista2",
  },
  c3_final_arquivista2: {
    id: "c3_final_arquivista2",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 15,
    text: "Inês entregou-lhe a chave sem inventário e, pela primeira vez, dormiu uma noite inteira. Agora é você quem cataloga os nomes, risca os que a maré devolve e guarda os que ela ainda vai chamar. Nas noites calmas, escreve cartas longas e bem-humoradas. Nas outras, desce a escada, acende a vela e vigia as páginas — para que ninguém precise escolher sozinho, como Tobias escolheu.",
    ending: {
      id: "arquivista-dos-nomes",
      title: "Final do Capítulo III — O Arquivista dos Nomes",
      subtitle: "Você guarda os nomes agora. Inclusive o seu.",
    },
  },
  c3_final_coro1: {
    id: "c3_final_coro1",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 45,
    text: "Você leu os nomes em voz alta, um por um, durante quarenta e cinco minutos. Faroleiros, pescadores, a parteira, as três crianças. A cada nome, a água rasa no chão tremia — e uma voz, longe, respondia presente. No seu nome, você parou. O salão inteiro esperou. Então você leu também, e o coro respondeu junto, como Anselmo avisou.",
    variants: [
      {
        flag: "mem_prometeu_ines",
        text: "Você leu os nomes em voz alta, um por um, durante quarenta e cinco minutos — quebrando a promessa anotada na margem do índice, com data e hora. Faroleiros, pescadores, a parteira, as três crianças. A cada nome, uma voz longe respondia presente. No seu nome, você parou. O salão esperou. Então você leu também, e o coro respondeu junto, como Anselmo avisou e Inês temia.",
      },
    ],
    next: "c3_final_coro2",
  },
  c3_final_coro2: {
    id: "c3_final_coro2",
    scene: "capela",
    location: "A capela",
    minutes: 15,
    text: "O sino tocou quatro vezes naquela noite — e a vila inteira ouviu. Depois, silêncio: um silêncio novo, limpo, como o de uma página virada. Os nomes chamados foram devolvidos um a um às suas casas, e Porto Cinzento dormiu sem sussurros pela primeira vez em dois séculos. Você ficou conhecido como a voz que chamou todos de volta, {nome}. E, em noites de maré baixa, é o seu nome que o sino conta — até três. Nunca até quatro.",
    ending: {
      id: "coro-dos-nomes",
      title: "Final do Capítulo III — O Coro dos Nomes",
      subtitle: "Você leu todos em voz alta. E todos responderam.",
    },
  },
});

// ---------------------------------------------------------------------------
// Capítulo IV — A Maré Alta. Continua a partir de qualquer final do
// Capítulo III (ou pode ser jogado direto pela tela de capítulos). A maré
// subiu e não baixou; cada ação tem duração própria, os NPCs lembram de
// favores, mentiras e promessas, e dormir em lugar errado continua perigoso.
// ---------------------------------------------------------------------------
Object.assign(NODES, {
  ritual_ancora: {
    id: "ritual_ancora",
    scene: "caverna",
    location: "A vigília da âncora",
    minutes: 50,
    text: "Você acendeu a vela diante da garrafa e vigiou o reflexo da lua na água do poço, sem dizer nome algum. A água tremia no ritmo da maré lá fora — até que, perto do fim da vigília, tremou no ritmo contrário. Por um instante, o mar inteiro hesitou, como quem ouve o próprio nome dito de trás para a frente. Você guardou esse instante. Ele pode selar a caverna.",
    next: "__return__",
  },
  c4_inicio: {
    id: "c4_inicio",
    scene: "mare-alta",
    location: "Capítulo IV — A Maré Alta",
    minutes: 20,
    text: "Uma semana depois do Arquivo dos Nomes, a maré fez o contrário do costume: subiu — e não baixou. As ruas de Porto Cinzento viraram canais, os telhados viraram calçadas e os barcos passaram a amarrar nas janelas. Inês encontrou você sobre o telhado do arquivo, com as tábuas de maré debaixo do braço. “Ela não está vindo, {nome}. Ela já chegou. A pergunta é se fica.”",
    variants: [
      {
        flag: "cap3_nome-apagado",
        text: "Uma semana depois que você apagou o próprio nome, a maré subiu e não baixou. A vila inundada não lembrava de você — mas Inês lembrava, porque arquivistas lembram do que o arquivo esquece. Ela encontrou você sobre o telhado do arquivo, com as tábuas de maré debaixo do braço. “Apagar um nome não apaga a maré, {nome}. Ela subiu para procurar o que perdeu.”",
      },
      {
        flag: "cap3_arquivista-dos-nomes",
        text: "Como arquivista dos nomes, você foi o primeiro a notar: as páginas do registro estavam úmidas, e a água rasa do salão subia um dedo por dia. Uma semana depois, a maré tinha tomado as ruas. Inês, aposentada e de botas, encontrou você sobre o telhado do arquivo. “O registro é seu, {nome}. A água, infelizmente, também.”",
      },
      {
        flag: "cap3_coro-dos-nomes",
        text: "Depois do coro dos nomes, Porto Cinzento dormiu sem sussurros — até a maré subir e não baixar. As ruas viraram canais, e os nomes devolvidos às casas agora moravam em telhados. Inês encontrou você sobre o arquivo, com as tábuas de maré debaixo do braço. “Você chamou todos de volta, {nome}. Talvez a maré tenha vindo junto.”",
      },
    ],
    onEnter: { codex: "mare-alta", achievement: "mare-alta" },
    next: "c4_hub",
  },
  c4_hub: {
    id: "c4_hub",
    scene: "mare-alta",
    location: "Porto Cinzento inundado",
    minutes: 15,
    text: "Do telhado do arquivo, a vila era um mapa de telhas e canais: barcos amarrados nas janelas, linhas de sal refeitas nos beirais, o sino da capela contando até três sobre a água. Cada caminho custava minutos de remo, de bota ou de telhado — e a maré, paciente, ganhava centímetros. Na próxima madrugada, às 3h33, ela decidiria se ficava.",
    choices: [
      {
        label: "Falar com Inês no arquivo",
        minutes: 10,
        hint: "Tábuas de maré, a chave da caverna e uma carta que voltou pelo mar.",
        next: "c4_ines",
        requiresHour: {
          from: 6,
          to: 23,
          reason: "Inês fechou o arquivo por hoje (abre às 06:00).",
        },
      },
      {
        label: "Ir ao cais inundado falar com Silas e Lívia",
        minutes: 12,
        hint: "O barco dele é o único que ainda sai — e volta.",
        next: "c4_silas",
      },
      {
        label: "Ir à pensão da Dona Odete",
        minutes: 12,
        hint: "Café, sal e a cama mais segura acima da água.",
        next: "c4_odete",
        requiresHour: {
          from: 6,
          to: 23,
          reason: "Dona Odete já trancou a pensão por hoje (abre às 06:00).",
        },
      },
      {
        label: "Conversar com Anselmo sobre o clima",
        minutes: 5,
        hint: "Cinco minutos na capela inundada. O sino conta sobre a água.",
        next: "c4_anselmo",
        requiresHour: {
          from: 5,
          to: 23,
          reason: "Anselmo já recolheu o sino por hoje (volta às 05:00).",
        },
      },
      {
        label: "Procurar Marta na Rua das Redes",
        minutes: 15,
        hint: "Ela só aparece quando a luz cai — agora, de barco.",
        next: "c4_marta",
        requiresHour: {
          from: 18,
          to: 5,
          reason: "Marta só aparece na Rua das Redes depois das 18:00.",
        },
      },
      {
        label: "Descer à caverna sob o farol",
        minutes: 25,
        hint: "Vinte e cinco minutos de trilha e escada de pedra. A grade pede a chave de Inês.",
        next: "c4_caverna",
        requiresItem: "chave_caverna",
      },
      {
        label: "Subir ao farol olhar a lente",
        minutes: 30,
        hint: "Trinta minutos de pedra negra acima da água.",
        next: "c4_farol",
      },
      {
        label: "Ficar de vigília por três horas",
        minutes: 180,
        hint: "Passar o tempo acordado sobre os telhados inundados. A vigília cobra: cansaço, dívida de sono e, depois de dias, a própria mente.",
        next: "c4_hub",
      },
      {
        label: "Dormir no telhado do arquivo",
        minutes: 240,
        hint: "Perigoso: telha molhada, água subindo e o sino por perto. (sono de 4h)",
        next: "c4_acorda_telhado",
        sleep: { hours: 4, quality: "perigoso", place: "o telhado do arquivo" },
      },
    ],
  },
  c4_ines: {
    id: "c4_ines",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Inês, a arquivista",
    text: "“A maré não baixa há sete dias, {nome}.” Inês espalhou as tábuas novas sobre a mesa, longe da água que já lambia o rodapé. “Sob o farol há uma caverna com correntes que seguram o mar há dois séculos. Elas estão cedendo. Você pode ler as tábuas, pegar a chave da grade — ou ver a carta que o mar devolveu ontem.”",
    variants: [
      {
        flag: "cap3_arquivista-dos-nomes",
        text: "“A maré não baixa há sete dias, arquivista.” Inês disse o título com um sorriso cansado e espalhou as tábuas novas sobre a mesa. “Sob o farol há uma caverna com correntes que seguram o mar há dois séculos. Elas estão cedendo. Leia as tábuas, pegue a chave da grade — ou veja a carta que o mar devolveu ontem. Ela é do Tobias. De novo.”",
      },
      {
        flag: "mem_prometeu_ines",
        text: "“Você prometeu não ler os nomes em voz alta, e cumpriu — o arquivo anotou.” Inês espalhou as tábuas novas sobre a mesa, longe da água no rodapé. “Agora a maré subiu e não baixa, {nome}. Sob o farol há uma caverna com correntes que seguram o mar. Elas estão cedendo. Leia as tábuas, pegue a chave — ou veja a carta que o mar devolveu.”",
      },
    ],
    choices: [
      {
        label: "Ler as tábuas da maré que não baixa",
        minutes: 20,
        hint: "Vinte minutos de leitura lenta. Números também sussurram.",
        next: "c4_tabuas_altas",
        hideIfFlag: "c4_leu_tabuas",
        effects: { flag: "c4_leu_tabuas" },
      },
      {
        label: "Pedir a chave da grade da caverna",
        minutes: 8,
        next: "c4_chave_caverna",
        hideIfFlag: "c4_pegou_chave",
        effects: { flag: "c4_pegou_chave" },
      },
      {
        label: "Ver a carta devolvida pelo mar",
        minutes: 15,
        hint: "Quinze minutos. A letra é de Tobias; a data, de amanhã.",
        next: "c4_carta_volta",
        hideIfFlag: "c4_viu_carta",
        effects: { flag: "c4_viu_carta" },
      },
      {
        label: "Voltar aos telhados da vila",
        minutes: 8,
        next: "c4_hub",
      },
    ],
  },
  c4_tabuas_altas: {
    id: "c4_tabuas_altas",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 20,
    speaker: "Tábuas da maré alta",
    text: "As tábuas novas de Inês não seguiam a lua nem o relógio: seguiam uma decisão. Cada dia, a água ganhava centímetros nas ruas, como se o mar estivesse se mudando para dentro da vila, mobília e tudo. Na última linha, a caligrafia de Inês tremia: “Se ninguém ancorar, atravessar ou ficar, a maré fica por nós.”",
    onEnter: { clue: "mare_que_nao_baixa", knowledge: 1, strain: 5 },
    next: "c4_ines",
  },
  c4_chave_caverna: {
    id: "c4_chave_caverna",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 8,
    speaker: "Inês, a arquivista",
    text: "Inês tirou de uma gaveta uma chave de ferro maior que a sua mão, com algas secas no anel. “A grade da caverna fica na base da falésia, onde a trilha do farol dobra. Desça devagar, conte os degraus e não durma lá embaixo, {nome}. O poço reflete a lua — e reflete quem olha.”",
    onEnter: { item: "chave_caverna" },
    choices: [
      {
        label: "Descer à caverna sob o farol",
        minutes: 25,
        next: "c4_caverna",
      },
      {
        label: "Voltar a falar com Inês",
        minutes: 5,
        next: "c4_ines",
      },
    ],
  },
  c4_carta_volta: {
    id: "c4_carta_volta",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    speaker: "Carta de Tobias, de volta",
    text: "A garrafa tinha vindo com a maré alta, selada com cera. Dentro, a letra tremida de Tobias — e a data de amanhã. “{nome}, se a maré não baixar, não a empurre. Ancore-a nas correntes, atravesse-a de barco, ou fique como âncora. Nenhum dos três é fugir. Escolha acordado.” Inês juntou à carta uma página em branco e o tinteiro de maré. “Para o caso de você escolher ficar.”",
    onEnter: {
      clue: "carta_de_volta",
      codex: "carta-de-volta",
      knowledge: 1,
      strain: 6,
      items: ["pagina_em_branco", "tinta_mare"],
    },
    next: "c4_ines",
  },
  c4_silas: {
    id: "c4_silas",
    scene: "porto",
    location: "O cais inundado",
    minutes: 12,
    speaker: "Silas, o pescador",
    text: "Silas remendava a rede sentado no telhado do galpão, com o barco amarrado na janela e Lívia pescando de cima da chaminé. “A maré subiu e esqueceu o caminho de volta”, disse ele. “Meu barco ainda sai, {nome}. A pergunta é quem vai nele — e quem fica segurando a corda.”",
    variants: [
      {
        flag: "cap3_nome-apagado",
        text: "Silas remendava a rede no telhado do galpão e olhou para você como quem olha um estranho simpático — o nome apagado tinha levado o rosto junto. Lívia, porém, acenou da chaminé. “O barco ainda sai”, disse Silas, por educação. “Se a maré não baixar, alguém vai ter que atravessar. Pode ser você, forasteiro.”",
      },
      {
        flag: "mem_ajudou_silas",
        text: "Silas remendava a rede no telhado do galpão — a mesma que vocês remendaram juntos — com o barco amarrado na janela e Lívia pescando da chaminé. “Quem ajuda no cais, o cais ajuda de volta, {nome}”, disse ele. “A maré subiu e não baixa. Meu barco ainda sai. Se for atravessar, você não vai sozinho.”",
      },
      {
        flag: "mem_mentiu_silas",
        text: "Silas remendava a rede no telhado do galpão, sem levantar a cabeça. “Mentira nenhuma faz a maré baixar, {nome}. Eu devia saber: acreditei numa sua.” Lívia pescava da chaminé, fingindo não ouvir. “Mas o barco ainda sai. E você voltou, de novo. Isso também está anotado em algum lugar.”",
      },
      {
        flag: "mem_confessou_silas",
        text: "Silas remendava a rede no telhado do galpão e assentiu devagar ao ver você. “Você confessou uma vez, {nome}. Nome de quem confessa pesa menos — até na água.” Lívia acenou da chaminé. “A maré não baixa. Meu barco ainda sai. Se for atravessar, atravessa com a gente.”",
      },
    ],
    choices: [
      {
        label: "Conversar sobre o clima e a maré",
        minutes: 5,
        hint: "Cinco minutos. Como nos velhos tempos de ontem.",
        next: "c4_silas_clima",
      },
      {
        label: "Falar com Lívia sobre o barco",
        minutes: 10,
        next: "c4_livia",
      },
      {
        label: "Ajudar a escorar as casas e carregar sal",
        minutes: 45,
        hint: "Quarenta e cinco minutos de trabalho. Os telhados lembram.",
        next: "c4_ajuda_vila",
        hideIfFlag: "mem_ajudou_vila_inundada",
      },
      {
        label: "Preparar o barco de Silas para atravessar",
        minutes: 30,
        hint: "Trinta minutos de corda, lanterna e provisões.",
        next: "c4_barco_preparo",
        hideIfFlag: "c4_barco_pronto",
        effects: { flag: "c4_barco_pronto" },
      },
      {
        label: "Voltar aos telhados da vila",
        minutes: 12,
        next: "c4_hub",
      },
    ],
  },
  c4_silas_clima: {
    id: "c4_silas_clima",
    scene: "porto",
    location: "O cais inundado",
    minutes: 5,
    speaker: "Silas, o pescador",
    text: "“Tempo fechando”, disse Silas, olhando um céu limpo sobre a água. “Mar alto é mar ficando. Hoje ele fica.” Cinco minutos de conversa sobre o clima, e você aprendeu mais que em uma hora de arquivo. Era assim em Porto Cinzento, mesmo inundado.",
    onEnter: { achievement: "conversa-clima" },
    next: "c4_silas",
  },
  c4_livia: {
    id: "c4_livia",
    scene: "porto",
    location: "O cais inundado",
    minutes: 10,
    speaker: "Lívia, a filha do pescador",
    text: "Lívia desceu da chaminé com um peixe minúsculo e uma pergunta enorme. “Se você partir de barco, {nome}, eu vou junto? O pai diz que a maré escolhe quem fica. Eu prefiro escolher eu.” Ela falava de Tobias no presente, como sempre. “Ele também partiu sem avisar. Não faz igual.”",
    choices: [
      {
        label: "Prometer que ninguém fica para trás",
        minutes: 5,
        hint: "Cinco minutos. Uma promessa que a vila vai anotar.",
        next: "c4_livia_promessa",
        hideIfFlag: "mem_prometeu_livia",
        effects: {
          flag: "mem_prometeu_livia",
          reputation: { faction: "pescadores", amount: 1 },
        },
      },
      {
        label: "Voltar a falar com Silas",
        minutes: 5,
        next: "c4_silas",
      },
    ],
  },
  c4_livia_promessa: {
    id: "c4_livia_promessa",
    scene: "porto",
    location: "O cais inundado",
    minutes: 5,
    speaker: "Lívia, a filha do pescador",
    text: "“Prometo”, você disse. Lívia assentiu como quem guarda uma moeda no bolso e voltou para a chaminé, pescando sobre a rua inundada. Silas fingiu não ouvir — mas apertou o nó da rede com um cuidado novo. A vila tinha anotado.",
    next: "c4_silas",
  },
  c4_ajuda_vila: {
    id: "c4_ajuda_vila",
    scene: "mare-alta",
    location: "Porto Cinzento inundado",
    minutes: 45,
    text: "Quarenta e cinco minutos escorando portas, carregando sacos de sal de telhado em telhado e amarrando barcos nas janelas certas. Odete serviu café pela janela do segundo andar; Anselmo contou os sacos como contava os toques — até três, recomeçava. No fim, a vila inundada parecia menos uma vítima e mais uma tripulação.",
    onEnter: {
      flag: "mem_ajudou_vila_inundada",
      fatigue: 8,
      reputation: { faction: "pescadores", amount: 1 },
    },
    next: "c4_hub",
  },
  c4_barco_preparo: {
    id: "c4_barco_preparo",
    scene: "barco",
    location: "O barco de Silas",
    minutes: 30,
    text: "Trinta minutos preparando o barco: corda nova, lanterna cheia, provisões embrulhadas em pano encerado e uma linha de sal no fundo do casco, por via das dúvidas. Silas entregou-lhe a corda sobressalente. “Quem atravessa a maré alta precisa de corda para amarrar do outro lado — ou para voltar.” O barco balançava sobre a rua, pronto.",
    onEnter: { item: "corda_barco", codex: "mare-alta" },
    next: "c4_silas",
  },
  c4_odete: {
    id: "c4_odete",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "Odete recebia hóspedes pela janela do segundo andar, com uma escada de corda e o caderninho seco numa caixa de lata. “A água tomou o térreo, {nome}, mas não tomou a pensão.” A linha de sal agora corria pelos beirais, grossa como uma corda. “Café? Sal? Cama? A maré cobra em minutos; eu, nem isso.”",
    variants: [
      {
        flag: "cap3_nome-apagado",
        text: "Odete recebia hóspedes pela janela do segundo andar e olhou para você sem reconhecimento — o caderninho não tinha seu nome, e a memória dela obedecia ao caderninho. “Forasteiro”, disse, servindo café mesmo assim. “A água tomou o térreo, mas não tomou a pensão. Café? Sal? Cama? Quem chega pela água, a casa recebe.”",
      },
      {
        flag: "mem_mentiu_odete",
        text: "Odete recebia hóspedes pela janela do segundo andar, caderninho seco numa caixa de lata. “Não precisa inventar motivo desta vez, {nome}. O caderninho lembra da mentira — e de que você voltou.” A linha de sal corria pelos beirais. “Café? Sal? Cama? A maré cobra em minutos; eu, nem isso.”",
      },
      {
        flag: "mem_confessou_odete",
        text: "Odete recebia hóspedes pela janela do segundo andar e sorriu ao ver você. “Você confessou uma vez, {nome}. Gente que confessa pode dormir sob meu teto — mesmo com o térreo debaixo d'água.” A linha de sal corria pelos beirais, grossa como uma corda.",
      },
    ],
    choices: [
      {
        label: "Aceitar café e sal grosso para a noite",
        minutes: 15,
        hint: "Quinze minutos de conversa e preparo. Ela não cobra — desta vez.",
        next: "c4_odete_presente",
        hideIfFlag: "c4_odete_presente",
      },
      {
        label: "Dormir na pensão em segurança",
        minutes: 420,
        hint: "Cama no segundo andar, sal nos beirais e Odete de vigia. (sono de 7h)",
        next: "c4_acorda_pensao",
        sleep: { hours: 7, quality: "seguro", place: "o quarto da pensão" },
      },
      {
        label: "Voltar aos telhados da vila",
        minutes: 12,
        next: "c4_hub",
      },
    ],
  },
  c4_odete_presente: {
    id: "c4_odete_presente",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 15,
    speaker: "Dona Odete",
    text: "Odete embrulhou sal grosso num pano e encheu uma garrafa de café forte, passando tudo pela janela. “Sal para as correntes, se for selar. Café para não dormir na hora errada.” Ela olhou a água na rua. “Seu tio tomava o mesmo café, {nome}. Na última noite, tomou duas garrafas. Não seja igual a ele em tudo.”",
    onEnter: { items: ["cafe", "sal_grosso"], flag: "c4_odete_presente" },
    next: "c4_odete",
  },
  c4_acorda_pensao: {
    id: "c4_acorda_pensao",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 10,
    text: "Você acordou com cheiro de café e o som da água batendo no térreo, um andar abaixo. Odete apontou para a janela: a vila inundada esperava, e a maré tinha ganho mais alguns centímetros durante o seu sono. “Ela não dorme, {nome}. Mas você precisava.”",
    next: "c4_hub",
  },
  c4_anselmo: {
    id: "c4_anselmo",
    scene: "capela",
    location: "A capela inundada",
    minutes: 12,
    speaker: "Anselmo, o sineiro",
    text: "“Tempo fechando”, disse Anselmo do telhado da capela, olhando um céu limpo sobre a água. “Quando o sino pesa assim na corda, é porque a maré está segurando o fôlego — faz sete dias.” Os dedos contavam nós numa corda invisível. Um, dois, três. Nunca quatro. Abaixo, a praça era um espelho.",
    onEnter: {
      codex: "anselmo",
      achievement: "conversa-clima",
      flag: "mem_conversou_clima_anselmo",
    },
    choices: [
      {
        label: "Perguntar pelo sino sobre a água",
        minutes: 10,
        next: "c4_anselmo_sino",
      },
      {
        label: "Pedir cera para os ouvidos",
        minutes: 8,
        hint: "O truque de Anselmo há cinquenta anos.",
        next: "c4_cera",
        hideIfFlag: "c4_pegou_cera",
        effects: { flag: "c4_pegou_cera" },
      },
      {
        label: "Voltar aos telhados da vila",
        minutes: 12,
        next: "c4_hub",
      },
    ],
  },
  c4_anselmo_sino: {
    id: "c4_anselmo_sino",
    scene: "capela",
    location: "A capela inundada",
    minutes: 10,
    speaker: "Anselmo, o sineiro",
    text: "“O sino conta até três para a maré lembrar que há uma ordem”, disse Anselmo, baixinho. “Se ela ficar de vez, um dia conta até quatro — e chama a vila inteira pelo nome de uma vez.” Ele olhou as correntes da falésia, longe. “Selar, atravessar ou ficar, {nome}. Qualquer um serve, desde que alguém escolha acordado.”",
    onEnter: { knowledge: 1, strain: 5 },
    next: "c4_anselmo",
  },
  c4_cera: {
    id: "c4_cera",
    scene: "capela",
    location: "A capela inundada",
    minutes: 8,
    speaker: "Anselmo, o sineiro",
    text: "Anselmo tirou do bolso um pedaço de cera amolecida pelo calor da mão. “Quando a água chamar seu nome de um lugar vazio, ponha isto e não responda. Cinquenta anos, {nome}. Com a maré alta, ela chama mais perto.”",
    onEnter: { item: "cera_ouvidos", strain: -5 },
    next: "c4_hub",
  },
  c4_marta: {
    id: "c4_marta",
    scene: "porto",
    location: "Rua das Redes inundada",
    minutes: 15,
    speaker: "Marta, a viúva",
    text: "Marta esperava num barco estreito na Rua das Redes, xale preto e pés descalços na água do fundo. “{nome}. A maré subiu e o culto canta de costas para a vila, como sempre — mas agora a vila está dentro do mar.” Ela sorriu. “A pergunta é se você ancora, atravessa ou fica. E cada resposta custa minutos.”",
    variants: [
      {
        flag: "mem_cantou_culto",
        text: "Marta esperava num barco estreito na Rua das Redes e assentiu ao ver você, como quem reconhece uma voz do coro. “Você cantou com a gente, {nome}. Agora a maré subiu e não baixa — talvez tenha gostado da música.” Ela apontou a água. “Ancorar, atravessar ou ficar. O culto pode ensinar o canto ao contrário.”",
      },
      {
        flag: "mem_aceitou_amuleto",
        text: "Marta esperava num barco estreito na Rua das Redes, xale preto e pés descalços na água do fundo. “Você aceitou o amuleto uma vez, {nome}. O culto considera isso um acordo — e acordos valem também com a água nos tornozelos.” Ela sorriu. “Ancorar, atravessar ou ficar. Posso ensinar o canto ao contrário.”",
      },
      {
        flag: "mem_recusou_marta",
        text: "Marta esperava num barco estreito na Rua das Redes e mediu você com os olhos. “Você recusou meu presente uma vez, {nome}. Eu lembro. A maré também.” A água batia no casco em intervalos regulares. “Mas ela subiu para todos. Ancorar, atravessar ou ficar — até quem recusa precisa escolher.”",
      },
    ],
    choices: [
      {
        label: "Aprender o canto invertido do culto",
        minutes: 20,
        hint: "Vinte minutos de versos ao contrário. Cantado errado, chama duas vezes.",
        next: "c4_marta_canto",
        hideIfFlag: "c4_marta_contou",
        effects: { flag: "c4_marta_contou" },
      },
      {
        label: "Aceitar vela e sal de Marta",
        minutes: 10,
        hint: "O culto considera isso um acordo. Como sempre.",
        next: "c4_marta_presente",
        hideIfFlag: "c4_marta_presente",
      },
      {
        label: "Voltar aos telhados da vila",
        minutes: 12,
        next: "c4_hub",
      },
    ],
  },
  c4_marta_canto: {
    id: "c4_marta_canto",
    scene: "porto",
    location: "Rua das Redes inundada",
    minutes: 20,
    speaker: "Marta, a viúva",
    text: "Marta ensinou o canto ao contrário, verso por verso, durante vinte minutos: em vez de chamar a maré para perto, cada linha a lembrava do caminho de volta. “Cante para as correntes, se for selar. Cante para a água, se for atravessar. Mas nunca cante dormindo, {nome}.”",
    onEnter: {
      clue: "canto_invertido",
      knowledge: 1,
      reputation: { faction: "culto", amount: 1 },
    },
    next: "c4_marta",
  },
  c4_marta_presente: {
    id: "c4_marta_presente",
    scene: "porto",
    location: "Rua das Redes inundada",
    minutes: 10,
    speaker: "Marta, a viúva",
    text: "Marta colocou em suas mãos uma vela de sebo e um punhado de sal grosso, frios como gelo. “Vela para vigiar o poço da lua. Sal para as correntes.” Depois remou para uma casa sem número e fechou a janela duas vezes, sobre a água.",
    onEnter: {
      items: ["vela", "sal_grosso"],
      flag: "c4_marta_presente",
      reputation: { faction: "culto", amount: 1 },
    },
    next: "c4_hub",
  },
  c4_farol: {
    id: "c4_farol",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 25,
    text: "A trilha de pedra negra subia acima da água, e o farol parecia uma ilha com luz. Lá embaixo, Porto Cinzento inundado brilhava de telhados e canais; lá em cima, a lente girava devagar, varrendo a vila como quem relê uma página molhada. A porta de ferro estava entreaberta. Como sempre, ninguém admitia ter aberto.",
    choices: [
      {
        label: "Subir à sala da lente",
        minutes: 20,
        next: "c4_lente",
      },
      {
        label: "Dormir na escada do farol",
        minutes: 240,
        hint: "Improvisado: pedra fria e a luz girando sobre você. (sono de 4h)",
        next: "c4_acorda_farol",
        sleep: { hours: 4, quality: "improvisado", place: "a escada do farol" },
      },
      {
        label: "Voltar aos telhados da vila",
        minutes: 25,
        next: "c4_hub",
      },
    ],
  },
  c4_lente: {
    id: "c4_lente",
    scene: "lente",
    location: "A sala da lente",
    minutes: 20,
    text: "Diante da lente, você viu a vila inundada de cima: canais, telhados, barcos — e, sob a falésia, um brilho pálido onde a caverna guardava o poço da lua. A luz não procurava navios; procurava a maré, volta após volta, como quem conta até três e recomeça. Você desviou os olhos a tempo, como Tobias ensinou.",
    onEnter: { knowledge: 1, strain: 8 },
    choices: [
      {
        label: "Descer à caverna sob o farol",
        minutes: 30,
        next: "c4_caverna",
        requiresItem: "chave_caverna",
      },
      {
        label: "Descer e voltar aos telhados",
        minutes: 30,
        next: "c4_hub",
      },
    ],
  },
  c4_acorda_farol: {
    id: "c4_acorda_farol",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 10,
    text: "Você acordou na escada de pedra com a luz girando sobre o rosto e a certeza de ter sonhado com correntes. A vila inundada esperava lá embaixo, e a maré tinha ganho mais alguns centímetros.",
    next: "c4_hub",
  },
  c4_acorda_telhado: {
    id: "c4_acorda_telhado",
    scene: "mare-alta",
    location: "Porto Cinzento inundado",
    minutes: 10,
    text: "Você acordou no telhado do arquivo com a roupa úmida de sereno e o sino contando até três sobre a água. A maré tinha subido mais um pouco durante o seu sono — telhado nenhum era cama, e a vila inteira sabia.",
    next: "c4_hub",
  },
  c4_caverna: {
    id: "c4_caverna",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 25,
    text: "A grade de ferro cedeu com um gemido, e a escada de pedra desceu mais do que a falésia permitia. Embaixo, a caverna: correntes grossas como troncos prendendo a rocha, um barco velho acorrentado à margem e um poço de água imóvel onde a lua se refletia inteira — mesmo com o céu nublado lá fora. O ar cheirava a sal e a ferro velho.",
    onEnter: { codex: "caverna-farol", clue: "correntes_caverna", strain: 5 },
    choices: [
      {
        label: "Examinar as correntes com nomes gravados",
        minutes: 25,
        hint: "Vinte e cinco minutos elo a elo. Dois séculos de nomes.",
        next: "c4_correntes",
      },
      {
        label: "Olhar o poço da lua e encher uma garrafa",
        minutes: 20,
        hint: "Vinte minutos diante do reflexo. Não responda se ele chamar.",
        next: "c4_poco",
      },
      {
        label: "Ler as inscrições da escada de pedra",
        minutes: 20,
        hint: "Vinte minutos de leitura antiga, à luz da lanterna.",
        next: "c4_inscricoes",
      },
      {
        label: "Decidir o destino da maré",
        minutes: 10,
        hint: "Ancorar, atravessar ou ficar. Escolha acordado.",
        next: "c4_decisao",
      },
      {
        label: "Dormir na caverna, junto ao poço",
        minutes: 240,
        hint: "Perigoso: o poço reflete quem dorme. (sono de 4h)",
        next: "c4_acorda_caverna",
        sleep: { hours: 4, quality: "perigoso", place: "a caverna sob o farol" },
      },
      {
        label: "Subir de volta aos telhados",
        minutes: 20,
        next: "c4_hub",
      },
    ],
  },
  c4_correntes: {
    id: "c4_correntes",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 25,
    text: "Você andou vinte e cinco minutos ao longo das correntes e não chegou ao fim delas. Cada elo tinha um nome gravado — faroleiros, pescadores, uma parteira, três crianças que a vila fingia não lembrar. Alguns elos estavam gastos até a metade. Um deles, o mais novo, tinha o nome de Tobias. O seguinte estava em branco, esperando.",
    onEnter: { knowledge: 1, strain: 6 },
    choices: [
      {
        label: "Olhar o poço da lua e encher uma garrafa",
        minutes: 20,
        next: "c4_poco",
      },
      {
        label: "Decidir o destino da maré",
        minutes: 10,
        next: "c4_decisao",
      },
      {
        label: "Voltar à entrada da caverna",
        minutes: 5,
        next: "c4_caverna",
      },
    ],
  },
  c4_poco: {
    id: "c4_poco",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 20,
    text: "No poço, a lua se refletia inteira e calma, e o reflexo mostrava a maré como ela era: baixa, distante, apenas mar. Você encheu uma garrafa devagar, sem tocar o reflexo com os dedos. A água guardada tremia no ritmo contrário ao da maré lá fora — uma lembrança engarrafada de quando o mar era só mar.",
    onEnter: { clue: "lua_no_poco", item: "garrafa_mare", knowledge: 1, strain: 5 },
    choices: [
      {
        label: "Examinar as correntes com nomes gravados",
        minutes: 25,
        next: "c4_correntes",
      },
      {
        label: "Decidir o destino da maré",
        minutes: 10,
        next: "c4_decisao",
      },
      {
        label: "Voltar à entrada da caverna",
        minutes: 5,
        next: "c4_caverna",
      },
    ],
  },
  c4_inscricoes: {
    id: "c4_inscricoes",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 20,
    speaker: "Inscrições da escada",
    text: "As inscrições mudavam quando ninguém olhava, mas a última era sempre a mesma, em caligrafias diferentes: “Quem ancora a maré paga com sal. Quem atravessa paga com corda. Quem fica paga com o nome. Ninguém paga dormindo.” Você leu duas vezes, para ter certeza de que tinha entendido o preço de cada verbo.",
    onEnter: { knowledge: 1, strain: 5 },
    choices: [
      {
        label: "Decidir o destino da maré",
        minutes: 10,
        next: "c4_decisao",
      },
      {
        label: "Voltar à entrada da caverna",
        minutes: 5,
        next: "c4_caverna",
      },
    ],
  },
  c4_acorda_caverna: {
    id: "c4_acorda_caverna",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 10,
    text: "Você acordou junto ao poço com o reflexo da lua ainda tremendo — e a sensação de que algo tinha olhado você dormir do fundo da água, contando até três. As correntes gemiam baixinho. Dormir na caverna era o tipo de ideia que a vila comentava por anos.",
    next: "c4_caverna",
  },
  c4_decisao: {
    id: "c4_decisao",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 15,
    text: "As correntes gemiam, o poço refletia a lua e, lá em cima, a vila inundada esperava sobre os telhados. Ancorar a maré nas correntes, atravessá-la de barco ou ficar como âncora. Tobias escreveu os três verbos numa carta com data de amanhã. Era a sua vez, {nome} — escolha acordado.",
    choices: [
      {
        label: "Selar a caverna com sal grosso nas correntes",
        minutes: 40,
        hint: "Quarenta minutos de sal elo a elo. Quem ancora paga com sal.",
        next: "c4_final_selo1",
        requiresItem: "sal_grosso",
        effects: { removeItem: "sal_grosso" },
      },
      {
        label: "Selar a caverna com o amuleto de sal",
        minutes: 40,
        hint: "O sal lembra o mar de quando ele era só mar.",
        next: "c4_final_selo1",
        requiresItem: "amuleto",
      },
      {
        label: "Selar a caverna com a vigília da âncora",
        minutes: 40,
        hint: "A maré hesitou uma vez diante do poço. Faça-a hesitar de vez.",
        next: "c4_final_selo1",
        requiresFlag: "ritual_ancora_feita",
      },
      {
        label: "Partir de barco com Silas e Lívia",
        minutes: 60,
        hint: "Uma hora de travessia. Quem atravessa paga com corda.",
        next: "c4_final_barco1",
        requiresItem: "corda_barco",
      },
      {
        label: "Partir de barco guiado pela carta de volta",
        minutes: 60,
        hint: "A carta de Tobias como mapa: ancorar, atravessar ou ficar.",
        next: "c4_final_barco1",
        requiresClue: "carta_de_volta",
      },
      {
        label: "Ficar como âncora, escrevendo seu nome na pedra",
        minutes: 35,
        hint: "Com a tinta de maré. Quem fica paga com o nome.",
        next: "c4_final_ancora1",
        requiresItem: "tinta_mare",
      },
      {
        label: "Ficar como âncora com o que você aprendeu",
        minutes: 35,
        hint: "Sem tinta: só conhecimento e o elo em branco das correntes.",
        next: "c4_final_ancora1",
        requiresKnowledge: 9,
      },
      {
        label: "Ainda não — preparar-se mais na vila",
        minutes: 15,
        next: "c4_hub",
      },
    ],
  },
  c4_final_selo1: {
    id: "c4_final_selo1",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 40,
    text: "Você selou a caverna elo a elo, durante quarenta minutos que pareceram uma maré inteira. O sal chiou sobre o ferro, o poço da lua ficou liso como vidro e as correntes, pela primeira vez em sete dias, pararam de gemer. Lá em cima, sobre os telhados, alguém começou a gritar — não de medo. A água estava baixando.",
    variants: [
      {
        flag: "ritual_ancora_feita",
        text: "Você repetiu a vigília da âncora diante das correntes, e a maré hesitou — depois recuou, elo a elo, como quem ouve o próprio nome dito de trás para a frente. O poço da lua ficou liso como vidro. Lá em cima, sobre os telhados, alguém começou a gritar — não de medo. A água estava baixando.",
      },
    ],
    next: "c4_final_selo2",
  },
  c4_final_selo2: {
    id: "c4_final_selo2",
    scene: "mare-alta",
    location: "Porto Cinzento, ao amanhecer",
    minutes: 15,
    text: "Ao amanhecer, as ruas voltaram a ser ruas: molhadas, cheias de algas e de vizinhos varrendo a soleira como se nada tivesse acontecido. Silas desamarrou o barco da janela; Odete refez a linha de sal no térreo; Lívia pescou um último peixe da chaminé, por esporte. A maré voltou a baixar, {nome} — contida nas correntes, com o seu sal entre os elos. Em noites de lua cheia, as correntes gemem baixinho. Você conta até três. Nunca até quatro.",
    ending: {
      id: "mare-contida",
      title: "Final do Capítulo IV — A Maré Contida",
      subtitle: "Você ancorou o mar nas correntes. A vila voltou a ter ruas.",
    },
  },
  c4_final_barco1: {
    id: "c4_final_barco1",
    scene: "barco",
    location: "O barco de Silas",
    minutes: 60,
    text: "Vocês partiram sobre a rua inundada e depois sobre o mar aberto, uma hora de travessia com a lanterna acesa e a linha de sal no fundo do casco. Silas remava sem olhar para trás; Lívia contava as ondas como Anselmo contava os toques. Atrás, a maré alta hesitou na boca da baía — e, sem ninguém para ancorar, começou devagar a baixar, seguindo o barco como quem segue uma carta de volta.",
    variants: [
      {
        flag: "mem_prometeu_livia",
        text: "Vocês partiram sobre a rua inundada e depois sobre o mar aberto, uma hora de travessia com a lanterna acesa. Lívia ia na proa, porque você tinha prometido: ninguém ficaria para trás. Silas remava sem olhar para trás. Atrás, a maré alta hesitou na boca da baía — e, sem ninguém para ancorar, começou devagar a baixar, seguindo o barco como quem segue uma promessa cumprida.",
      },
    ],
    next: "c4_final_barco2",
  },
  c4_final_barco2: {
    id: "c4_final_barco2",
    scene: "barco",
    location: "O mar aberto",
    minutes: 15,
    text: "Do mar aberto, Porto Cinzento era um desenho em nanquim sobre papel de mapa: farol, falésias, telhados secando ao sol. A maré tinha baixado atrás de vocês, e a vila voltava a ser vila. Silas apontou o horizonte com o queixo. “Para onde, capitão?” Lívia já tinha escolhido a direção com o dedo. Você, {nome}, escolheu acordado — e pela primeira vez, a maré sussurrava atrás, não na frente.",
    ending: {
      id: "travessia-da-mare",
      title: "Final do Capítulo IV — A Travessia",
      subtitle: "Você atravessou a maré alta de barco. Ela baixou atrás de vocês.",
    },
  },
  c4_final_ancora1: {
    id: "c4_final_ancora1",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 35,
    text: "Você escreveu seu nome no elo em branco das correntes, letra por letra, durante trinta e cinco minutos. O ferro aceitou. O poço da lua ficou liso, as correntes pararam de gemer e, lá em cima, a água começou a baixar das ruas — porque agora havia alguém segurando a maré pelo nome. Tobias tinha feito o mesmo, uma geração atrás. A diferença é que você escolheu sabendo o preço.",
    next: "c4_final_ancora2",
  },
  c4_final_ancora2: {
    id: "c4_final_ancora2",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 15,
    text: "Porto Cinzento voltou a ter ruas, e você voltou a ter uma função: âncora. Nas noites calmas, escreve cartas longas e bem-humoradas do farol. Nas outras, desce à caverna, acende a vela e vigia o poço da lua, com o seu nome entre os elos das correntes. A vila dorme sem sussurros, {nome} — porque alguém fica acordado por ela. E quando a maré sussurra o seu nome, agora, é você quem responde. Até três. Nunca até quatro.",
    ending: {
      id: "ancora-de-porto-cinzento",
      title: "Final do Capítulo IV — A Âncora de Porto Cinzento",
      subtitle: "Você ficou. A maré baixa porque alguém segura o nome dela.",
    },
  },
});

// ---------------------------------------------------------------------------
// Capítulo V — A Maré Parada. O capítulo mais longo até aqui: o mar parou
// como vidro, os relógios voltaram às 3h33 e os fios do farol, da cidade
// submersa, do arquivo dos nomes e das correntes convergem numa só máquina
// — as quatro âncoras. Só é selecionável depois de concluir o Capítulo IV
// no mesmo perfil. Três desfechos de transição levam ao Capítulo VI.
// ---------------------------------------------------------------------------
Object.assign(NODES, {
  ritual_silencio: {
    id: "ritual_silencio",
    scene: "mecanismo",
    location: "A vigília do silêncio",
    minutes: 45,
    text: "Você abriu o frasco do eco diante da vela e escutou durante quarenta e cinco minutos o que o mar parado estava segurando. Não era silêncio: era um som grande demais, esticado até virar paisagem — o ranger de correntes, um sino contando, nomes sendo lidos numa sala sem fim, tudo ao mesmo tempo e tudo contido, como água atrás de uma represa de vidro. Quando a vela apagou sozinha, você sabia onde a represa rachava primeiro. E sabia que alguém, do outro lado, tinha escutado você escutando.",
    next: "__return__",
  },
  ritual_quatro_ancoras: {
    id: "ritual_quatro_ancoras",
    scene: "mecanismo",
    location: "O selo das quatro âncoras",
    minutes: 60,
    text: "Durante uma hora, você desenhou com sal a linha que nenhum mapa de Porto Cinzento mostra: do farol à rua mais funda, da rua ao registro dos nomes, do registro às correntes, das correntes de volta à lente — com a engrenagem de sal no centro, girando devagar sem ninguém tocar. Quando a linha se fechou, a vila inteira fez um som único e baixinho, como uma casa assentando nos alicerces. Quatro âncoras, uma máquina, um selo. A atenção, lá fora, hesitou — e hesitar, para ela, já é quase piscar.",
    next: "__return__",
  },
  c5_inicio: {
    id: "c5_inicio",
    scene: "mare-parada",
    location: "Capítulo V — A Maré Parada",
    minutes: 25,
    text: "Três dias depois da maré alta, o mar parou. Você acordou antes do amanhecer com um silêncio errado na janela: nenhuma onda, nenhum casco batendo no cais, nenhuma gaivota. Lá fora, a baía era uma lâmina de vidro escuro refletindo a lua inteira, os barcos imóveis sobre a superfície e as ondas presas no meio do gesto, como tentáculos de pedra. Porto Cinzento inteiro estava na rua, de roupa de dormir, olhando. Ninguém dizia nada. O mar segurava a respiração, {nome} — e a vila, sem perceber, segurava junto.",
    variants: [
      {
        flag: "cap4_mare-contida",
        text: "Três dias depois de você selar a caverna e conter a maré nas correntes, o mar parou. Nenhuma onda, nenhum casco no cais: a baía era uma lâmina de vidro escuro refletindo a lua, os barcos imóveis, as ondas presas no meio do gesto. As correntes que você selou com sal seguravam bem demais, {nome} — seguravam a maré inteira, e agora ela não subia nem descia. Porto Cinzento estava na rua, de roupa de dormir, olhando o próprio reflexo no mar. Ninguém dizia nada.",
      },
      {
        flag: "cap4_travessia-da-mare",
        text: "Você tinha atravessado a maré alta de barco e visto Porto Cinzento secar atrás de vocês. Três dias depois, na volta, o mar parou debaixo do casco: nenhuma onda, nenhum vento, a baía uma lâmina de vidro escuro refletindo a lua inteira. Silas baixou o remo devagar, como quem não quer acordar ninguém. “Ela não baixou atrás da gente, {nome}”, disse ele. “Ela só parou de fingir que se movia.” Lívia, na proa, contou as ondas congeladas até três. E parou.",
      },
      {
        flag: "cap4_ancora-de-porto-cinzento",
        text: "Como âncora de Porto Cinzento, você sentiu primeiro: o seu nome, entre os elos das correntes, começou a pesar diferente — como uma corda que de repente não tem nada do outro lado. Três dias depois da maré alta, o mar parou: baía de vidro escuro, barcos imóveis, ondas presas no meio do gesto e a lua refletida inteira, sem tremer. Você desceu do farol com a lanterna e encontrou a vila na rua, de roupa de dormir, olhando para você como quem espera a âncora explicar o mar, {nome}.",
      },
    ],
    onEnter: { codex: "mare-parada", achievement: "mare-parada", clue: "mare_parada", strain: 5 },
    next: "c5_hub",
  },
  c5_hub: {
    id: "c5_hub",
    scene: "mare-parada",
    location: "Porto Cinzento e o mar de vidro",
    minutes: 15,
    text: "A vila andava sobre o próprio reflexo. Crianças testavam o mar parado com a ponta do pé; os velhos fingiam não olhar; os relógios de todas as casas marcavam 3h33, com os ponteiros dos segundos descendo de costas. Inês tinha uma teoria, Silas tinha um barco que não boiava mais, Odete tinha café e um caderninho, Anselmo contava um sino que não tocava e Marta, como sempre, esperava a luz cair. Em algum lugar entre o farol, a cidade seca, o arquivo e as correntes estava a resposta — e cada caminho custava minutos que o mar parado, paciente, contava com você.",
    choices: [
      { label: "Falar com Inês no arquivo", minutes: 10, hint: "Tábuas que não preveem nada e uma teoria com quatro âncoras.", next: "c5_ines", requiresHour: { from: 6, to: 23, reason: "Inês fechou o arquivo por hoje (abre às 06:00)." } },
      { label: "Ir ao cais falar com Silas e Lívia", minutes: 12, hint: "O barco dele está pousado sobre o mar como sobre uma mesa.", next: "c5_silas" },
      { label: "Ir à pensão da Dona Odete", minutes: 12, hint: "Café, sal, relógios parados e a cama mais segura da vila.", next: "c5_odete", requiresHour: { from: 6, to: 23, reason: "Dona Odete já trancou a pensão por hoje (abre às 06:00)." } },
      { label: "Conversar com Anselmo sobre o clima", minutes: 5, hint: "Cinco minutos na capela. O sino não toca — e isso é o problema.", next: "c5_anselmo", requiresHour: { from: 5, to: 23, reason: "Anselmo já recolheu o sino por hoje (volta às 05:00)." } },
      { label: "Procurar Marta na Rua das Redes", minutes: 15, hint: "Ela só aparece quando a luz cai. Agora, sobre o vidro.", next: "c5_marta", requiresHour: { from: 18, to: 5, reason: "Marta só aparece na Rua das Redes depois das 18:00." } },
      { label: "Caminhar sobre o mar de vidro", minutes: 20, hint: "Vinte minutos sobre a superfície. Não olhe para baixo por muito tempo.", next: "c5_praia_vidro" },
      { label: "Descer à cidade submersa, agora seca", minutes: 25, hint: "As ruas apareceram de novo — desta vez, com moradores.", next: "c5_cidade" },
      { label: "Descer ao Arquivo dos Nomes", minutes: 20, hint: "O registro está escrevendo sozinho. De novo.", next: "c5_arquivo_nomes", requiresItem: "chave_arquivo" },
      { label: "Subir ao farol e ao mecanismo", minutes: 30, hint: "Trinta minutos de pedra negra. A luz aponta para baixo.", next: "c5_farol" },
      { label: "Descer à caverna sob o farol", minutes: 25, hint: "As correntes e o poço da lua, sob o mar parado.", next: "c5_caverna", requiresItem: "chave_caverna" },
      { label: "Reunir o que você sabe e decidir", minutes: 15, hint: "Quatro âncoras, três caminhos. Escolha acordado.", next: "c5_convergencia" },
      { label: "Ficar de vigília por três horas", minutes: 180, hint: "Passar o tempo acordado sobre o vidro. A vigília cobra: cansaço, dívida de sono e, depois de dias, a própria mente.", next: "c5_hub" },
      { label: "Dormir sobre o mar de vidro", minutes: 240, hint: "Perigoso: o reflexo dorme com você — e acorda antes. (sono de 4h)", next: "c5_acorda_vidro", sleep: { hours: 4, quality: "perigoso", place: "o mar de vidro" } },
    ],
  },
  c5_ines: {
    id: "c5_ines",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Inês, a arquivista",
    text: "Inês tinha coberto a mesa com tábuas de maré de dois séculos, todas inúteis: nenhuma previa um mar que para. “Tábuas medem movimento, {nome}. Isto não é movimento.” Ela virou uma folha em branco e desenhou quatro pontos ligados por linhas: farol, cidade, arquivo, correntes. “E se nunca foram quatro coisas? E se a vila inteira é uma máquina só — e a maré parou porque a máquina está esperando uma peça?”",
    variants: [
      {
        flag: "cap3_arquivista-dos-nomes",
        text: "Inês, aposentada e de botas, tinha coberto a mesa do arquivo com tábuas de dois séculos. “Você guarda os nomes agora, arquivista. Eu guardo as perguntas.” Ela desenhou quatro pontos ligados por linhas: farol, cidade, arquivo, correntes. “E se nunca foram quatro coisas, {nome}? E se a vila é uma máquina só — e o mar parou porque falta uma peça?”",
      },
      {
        flag: "mem_prometeu_ines",
        text: "“Você prometeu não ler os nomes em voz alta e cumpriu — o arquivo anotou, e eu também.” Inês cobriu a mesa com tábuas inúteis e desenhou quatro pontos ligados por linhas: farol, cidade, arquivo, correntes. “Tábuas medem movimento, {nome}. Um mar parado é outra coisa. E se a vila inteira é uma máquina só, esperando uma peça?”",
      },
      {
        flag: "mem_quebrou_promessa",
        text: "Inês não levantou a cabeça das tábuas. “Você leu os nomes em voz alta uma vez, {nome}. O arquivo registrou. Eu também.” Depois, mais baixo, desenhou quatro pontos ligados por linhas: farol, cidade, arquivo, correntes. “Mas o mar parou para todos, inclusive para quem quebra promessas. E se a vila é uma máquina só — e está esperando uma peça?”",
      },
    ],
    choices: [
      { label: "Ler as tábuas da maré parada", minutes: 20, hint: "Vinte minutos de números que terminam todos em 3h33.", next: "c5_tabuas_paradas", hideIfFlag: "c5_leu_tabuas", effects: { flag: "c5_leu_tabuas" } },
      { label: "Ouvir a teoria das quatro âncoras", minutes: 25, hint: "Vinte e cinco minutos. A vila inteira, de repente, faz sentido.", next: "c5_quatro_ancoras", hideIfFlag: "c5_ouviu_ancoras", effects: { flag: "c5_ouviu_ancoras" } },
      { label: "Pedir página, tinta e as chaves que faltam", minutes: 10, hint: "Para escrever, descer e abrir o que precisa ser aberto.", next: "c5_carta_preparo", hideIfFlag: "c5_pegou_preparo", effects: { flag: "c5_pegou_preparo" } },
      { label: "Voltar à vila e ao mar de vidro", minutes: 8, next: "c5_hub" },
    ],
  },
  c5_tabuas_paradas: {
    id: "c5_tabuas_paradas",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 20,
    speaker: "Tábuas da maré parada",
    text: "Você leu vinte minutos de tábuas e o padrão era um insulto à aritmética: todos os intervalos encolhiam até um único ponto — 3h33 — e depois nada, uma coluna de traços. Como se dois séculos de marés fossem uma respiração cada vez mais curta, até prender. Na margem da última tábua, uma caligrafia antiga tinha escrito: “Quando parar, não empurre. Escute o que ela está segurando.” Você copiou a frase no diário com a mão firme. Era a primeira instrução sensata em dias.",
    onEnter: { clue: "relogios_333", knowledge: 1, strain: 5 },
    next: "c5_ines",
  },
  c5_quatro_ancoras: {
    id: "c5_quatro_ancoras",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 25,
    speaker: "Inês, a arquivista",
    text: "“O farol olha. A cidade guarda. O arquivo nomeia. As correntes seguram.” Inês tocou cada ponto do desenho. “Quatro âncoras de uma máquina construída por gerações que nunca se conheceram, {nome} — cada uma achando que fazia só a sua parte. A máquina não vence a atenção. Ela faz a atenção piscar, e entre uma piscada e outra a costa some da memória dela. O mar parou porque a máquina está no meio de uma piscada — e falta uma peça para terminar.” Ela olhou para você. “A peça, eu suspeito, tem nome.”",
    onEnter: { clue: "quatro_ancoras", codex: "quatro-ancoras", knowledge: 2, strain: 6, achievement: "quatro-ancoras" },
    next: "c5_ines",
  },
  c5_carta_preparo: {
    id: "c5_carta_preparo",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Inês, a arquivista",
    text: "Inês separou uma página em branco do registro, o tinteiro de maré e um molho de chaves que tilintavam como sinos pequenos: a do arquivo dos nomes, a da grade da caverna e uma terceira, de latão escuro, que você nunca tinha visto. “A do mecanismo, sob a lente. Tobias deixou comigo com instruções de só entregar quando o mar parasse.” Ela segurou sua mão um instante. “Escreva o que precisar, desça onde precisar. Mas volte antes das 3h33, {nome}. Seja lá o que isso signifique agora.”",
    onEnter: { items: ["pagina_em_branco", "tinta_mare", "chave_arquivo", "chave_caverna", "chave_mecanismo"] },
    next: "c5_ines",
  },
  c5_silas: {
    id: "c5_silas",
    scene: "porto",
    location: "O cais sobre o vidro",
    minutes: 12,
    speaker: "Silas, o pescador",
    text: "O barco de Silas estava pousado sobre o mar parado como sobre uma mesa de vidro, e ele remendava a rede sentado no casco, com os pés balançando sobre o próprio reflexo. Lívia andava em círculos sobre a superfície, testando o eco dos passos. “Barco sem mar é só madeira teimosa, {nome}”, disse Silas. “Mas a gente continua remendando. É o que a vila faz enquanto espera o mundo voltar a se mexer.”",
    variants: [
      {
        flag: "mem_ajudou_silas",
        text: "O barco de Silas estava pousado sobre o mar parado, e ele remendava a mesma rede que vocês remendaram juntos, sentado no casco. “Quem ajuda no cais, o cais ajuda de volta — mesmo sem mar, {nome}.” Lívia andava sobre o vidro testando o eco dos passos. “Se precisar atravessar isto a pé, a gente vai junto. Madeira teimosa e gente teimosa.”",
      },
      {
        flag: "mem_mentiu_silas",
        text: "Silas remendava a rede sobre o barco pousado no mar de vidro, sem levantar a cabeça. “Mentira nenhuma faz o mar voltar a andar, {nome}. Eu devia saber: acreditei numa sua.” Lívia andava sobre a superfície fingindo não ouvir. Depois de um tempo, ele acrescentou, mais baixo: “Mas você voltou. De novo. Isso também está anotado em algum lugar.”",
      },
      {
        flag: "mem_confessou_silas",
        text: "Silas remendava a rede sobre o barco pousado no mar de vidro e assentiu devagar ao ver você. “Você confessou uma vez, {nome}. Nome de quem confessa pesa menos — até sobre o vidro.” Lívia acenou de cima da superfície. “Se for andar sobre isto, anda com a gente. O mar parado não é lugar para ir sozinho.”",
      },
      {
        flag: "mem_dobrou_mentira",
        text: "Silas remendava a rede sobre o barco pousado no mar parado e mediu você com os olhos. “Você sustentou uma mentira diante de mim uma vez, {nome}. O cais não esquece.” O silêncio do mar de vidro pesou entre vocês. “Mas o mar parou para todos. Se precisar do barco — ou dos meus pés sobre este vidro — pede. A gente resolve o resto depois.”",
      },
    ],
    choices: [
      { label: "Conversar sobre o clima e o mar parado", minutes: 5, hint: "Cinco minutos. Como nos velhos tempos.", next: "c5_silas_clima" },
      { label: "Falar com Lívia sobre o eco dos passos", minutes: 10, next: "c5_livia" },
      { label: "Examinar o barco pousado sobre o vidro", minutes: 20, hint: "Vinte minutos de casco, corda e reflexo.", next: "c5_barco_vidro", hideIfFlag: "c5_viu_barco", effects: { flag: "c5_viu_barco" } },
      { label: "Voltar à vila e ao mar de vidro", minutes: 12, next: "c5_hub" },
    ],
  },
  c5_silas_clima: {
    id: "c5_silas_clima",
    scene: "porto",
    location: "O cais sobre o vidro",
    minutes: 5,
    speaker: "Silas, o pescador",
    text: "“Tempo parado”, disse Silas, olhando um céu limpo sobre o mar de vidro. “Nem fechando, nem abrindo. Só… esperando alguém decidir.” Cinco minutos de conversa sobre o clima, e você aprendeu mais que em uma hora de arquivo. Era assim em Porto Cinzento, mesmo com o mar segurando a respiração.",
    onEnter: { achievement: "conversa-clima" },
    next: "c5_silas",
  },
  c5_livia: {
    id: "c5_livia",
    scene: "porto",
    location: "Sobre o mar de vidro",
    minutes: 10,
    speaker: "Lívia, a filha do pescador",
    text: "Lívia andava sobre o mar parado chamando o próprio nome e escutando o eco voltar um instante atrasado, como se a superfície precisasse pensar antes de responder. “Ele devolve minha voz, {nome}, mas devolve errado — mais velha.” Ela falava de Tobias no presente, como sempre. “O tio Tobias também está aí embaixo, esperando? Se estiver, a gente devia chamar. Ele sempre respondeu.”",
    variants: [
      {
        flag: "mem_prometeu_livia",
        text: "Lívia andava sobre o mar parado chamando o próprio nome e escutando o eco voltar atrasado, mais velho. “Você prometeu que ninguém ficava para trás, {nome}. Eu guardei a promessa.” Ela apontou a superfície de vidro. “Se o tio Tobias está aí embaixo esperando, a gente chama ele também. Promessa é promessa — ninguém fica para trás.”",
      },
    ],
    choices: [
      { label: "Guardar o eco da voz dela num frasco", minutes: 10, hint: "Para a maré não ficar com a voz dela. Dez minutos de cuidado.", next: "c5_livia_eco", hideIfFlag: "mem_guardou_eco_livia" },
      { label: "Voltar a falar com Silas", minutes: 5, next: "c5_silas" },
    ],
  },
  c5_livia_eco: {
    id: "c5_livia_eco",
    scene: "porto",
    location: "Sobre o mar de vidro",
    minutes: 10,
    speaker: "Lívia, a filha do pescador",
    text: "Você pediu que Lívia dissesse o próprio nome uma última vez, bem perto da boca de um frasco vazio, e tampou o vidro no instante em que o eco voltava. Dentro, algo pequeno e luminoso girava devagar, repetindo a sílaba sem som. “Guarda bem”, disse ela, séria como uma adulta. “Se a maré chamar com a minha voz, você já sabe: não sou eu.” Silas, do barco, fingiu não ouvir — mas apertou o nó da rede com um cuidado novo.",
    onEnter: { item: "frasco_eco", flag: "mem_guardou_eco_livia", reputation: { faction: "pescadores", amount: 1 } },
    next: "c5_silas",
  },
  c5_barco_vidro: {
    id: "c5_barco_vidro",
    scene: "barco",
    location: "O barco de Silas",
    minutes: 20,
    text: "Você andou vinte minutos ao redor do barco pousado sobre o vidro. As escamas negras no casco, que antes cresciam para dentro da madeira como pálpebras, estavam fechadas e imóveis — dormindo, ou fingindo. Sob a superfície, o reflexo do barco tinha uma corda a mais, amarrada a algo que não existia acima. Você não puxou a corda. Algumas coisas, em Porto Cinzento, só estão esperando alguém puxar para acordar — e você já tinha problemas suficientes acordados.",
    onEnter: { knowledge: 1, strain: 5 },
    next: "c5_silas",
  },
  c5_odete: {
    id: "c5_odete",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "Odete recebia hóspedes na porta da pensão com o caderninho numa mão e uma xícara na outra, enquanto todos os relógios da casa marcavam 3h33 atrás dela. “O mar parou, {nome}, mas a pensão não. Café? Sal? Cama?” A linha de sal na soleira estava refeita e grossa. “Quem dorme sob meu teto acorda com o nome no lugar. É o que eu posso garantir. O resto, a maré decide.”",
    variants: [
      {
        flag: "mem_mentiu_odete",
        text: "Odete recebia hóspedes na porta da pensão, caderninho na mão e todos os relógios marcando 3h33 atrás dela. “Não precisa inventar motivo desta vez, {nome}. O caderninho lembra da mentira — e de que você voltou.” A linha de sal estava refeita na soleira. “Café? Sal? Cama? O mar parou, mas a pensão não.”",
      },
      {
        flag: "mem_confessou_odete",
        text: "Odete recebia hóspedes na porta da pensão e sorriu ao ver você, com todos os relógios marcando 3h33 atrás dela. “Você confessou uma vez, {nome}. Gente que confessa dorme sob meu teto — mesmo com o mar parado lá fora.” A linha de sal estava refeita e grossa na soleira. “Café? Sal? Cama?”",
      },
    ],
    choices: [
      { label: "Examinar os relógios parados às 3h33", minutes: 15, hint: "Quinze minutos de ponteiros andando de costas.", next: "c5_relogios", hideIfFlag: "c5_viu_relogios", effects: { flag: "c5_viu_relogios" } },
      { label: "Aceitar café e sal grosso para a noite", minutes: 15, hint: "Quinze minutos de conversa e preparo. Ela não cobra.", next: "c5_odete_presente", hideIfFlag: "c5_odete_presente" },
      { label: "Dormir na pensão em segurança", minutes: 420, hint: "Cama, sal na soleira e Odete de vigia. (sono de 7h)", next: "c5_acorda_pensao", sleep: { hours: 7, quality: "seguro", place: "o quarto da pensão" } },
      { label: "Voltar à vila e ao mar de vidro", minutes: 12, next: "c5_hub" },
    ],
  },
  c5_relogios: {
    id: "c5_relogios",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 15,
    speaker: "Dona Odete",
    text: "Você passou quinze minutos diante dos relógios da pensão: todos às 3h33, todos com o ponteiro dos segundos descendo de costas, um tique por vez, como quem desce uma escada no escuro contando os degraus. “Na noite em que Tobias sumiu, eles pararam”, disse Odete atrás de você. “Agora andam para trás. Não sei o que é pior, {nome}: o tempo parado ou o tempo voltando para buscar alguma coisa.” Você prometeu acordá-la antes das 3h33 — fosse lá quando isso fosse — e ela anotou no caderninho, satisfeita.",
    onEnter: { clue: "relogios_333", flag: "mem_prometeu_acordar_odete", knowledge: 1, strain: 5 },
    next: "c5_odete",
  },
  c5_odete_presente: {
    id: "c5_odete_presente",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 15,
    speaker: "Dona Odete",
    text: "Odete embrulhou sal grosso num pano e encheu uma garrafa de café forte, como tinha feito na maré alta. “Sal para as âncoras, café para não dormir na hora errada.” Ela olhou o mar de vidro pela janela. “Seu tio tomava o mesmo café, {nome}. Na última noite, tomou duas garrafas e mesmo assim o relógio parou. Não seja igual a ele em tudo. Volte para tomar a segunda aqui.”",
    onEnter: { items: ["cafe", "sal_grosso"], flag: "c5_odete_presente" },
    next: "c5_odete",
  },
  c5_acorda_pensao: {
    id: "c5_acorda_pensao",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 10,
    text: "Você acordou com cheiro de café e o silêncio do mar parado batendo na janela como uma pergunta. Odete apontou os relógios: ainda 3h33, ainda andando de costas. “Você dormiu, {nome}. O mar, não. Mas pelo menos um de vocês descansou.” A vila e o vidro esperavam lá fora.",
    next: "c5_hub",
  },
  c5_anselmo: {
    id: "c5_anselmo",
    scene: "capela",
    location: "A capela e o sino parado",
    minutes: 12,
    speaker: "Anselmo, o sineiro",
    text: "“Tempo parado”, disse Anselmo do degrau da capela, olhando um céu limpo sobre o mar de vidro. “Quando o sino pesa assim na corda sem tocar, é porque a maré está segurando o fôlego — e o sino, o dele.” Os dedos contavam nós numa corda invisível. Um, dois, três. Nunca quatro. A praça refletia a lua como um segundo céu, e Anselmo evitava pisar no reflexo.",
    onEnter: { codex: "anselmo", achievement: "conversa-clima", flag: "mem_conversou_clima_anselmo" },
    choices: [
      { label: "Perguntar pelo sino que não toca", minutes: 10, next: "c5_sino_parado" },
      { label: "Pedir cera para os ouvidos", minutes: 8, hint: "O truque de Anselmo há cinquenta anos.", next: "c5_cera", hideIfFlag: "c5_pegou_cera", effects: { flag: "c5_pegou_cera" } },
      { label: "Voltar à vila e ao mar de vidro", minutes: 12, next: "c5_hub" },
    ],
  },
  c5_sino_parado: {
    id: "c5_sino_parado",
    scene: "capela",
    location: "A capela e o sino parado",
    minutes: 10,
    speaker: "Anselmo, o sineiro",
    text: "“O sino conta até três para a maré lembrar que há uma ordem”, disse Anselmo, baixinho. “Agora ele não conta nada, e a ordem está… suspensa. Se um dia ele contar até quatro, {nome}, não vai chamar uma pessoa. Vai chamar a vila inteira, pelo nome da vila.” Ele olhou o farol, longe, com a luz apontada para o vidro. “Quatro âncoras, três toques, um minuto faltando. Faça as contas e me diga se dorme bem.”",
    onEnter: { knowledge: 1, strain: 5 },
    next: "c5_anselmo",
  },
  c5_cera: {
    id: "c5_cera",
    scene: "capela",
    location: "A capela e o sino parado",
    minutes: 8,
    speaker: "Anselmo, o sineiro",
    text: "Anselmo tirou do bolso um pedaço de cera amolecida pelo calor da mão. “Quando o vidro chamar seu nome de um lugar vazio, ponha isto e não responda. Cinquenta anos, {nome}. Com o mar parado, ele chama de mais perto — de baixo dos seus pés.”",
    onEnter: { item: "cera_ouvidos", strain: -5 },
    next: "c5_hub",
  },
  c5_marta: {
    id: "c5_marta",
    scene: "porto",
    location: "Rua das Redes, sobre o vidro",
    minutes: 15,
    speaker: "Marta, a viúva",
    text: "Marta esperava de pé sobre o mar parado na Rua das Redes, xale preto e pés descalços sobre o vidro, como quem está em casa. “{nome}. O culto canta de costas para a vila há dois séculos, e agora a vila inteira está de costas para o mar, fingindo que ele não parou.” Ela sorriu. “A pergunta continua a mesma, só mudou de roupa: você vigia, escreve ou canta? E cada resposta custa minutos.”",
    variants: [
      {
        flag: "mem_cantou_culto",
        text: "Marta esperava de pé sobre o mar parado e assentiu ao ver você, como quem reconhece uma voz do coro. “Você cantou com a gente, {nome}. Agora o mar parou no meio da música — talvez esteja esperando o próximo verso.” Ela apontou o vidro sob os pés descalços. “Vigiar, escrever ou cantar ao contrário. O culto pode ensinar o resto.”",
      },
      {
        flag: "mem_aceitou_amuleto",
        text: "Marta esperava de pé sobre o mar parado, xale preto e pés descalços sobre o vidro. “Você aceitou o amuleto uma vez, {nome}. O culto considera isso um acordo — e acordos valem também sobre o vidro.” Ela sorriu. “Vigiar, escrever ou cantar ao contrário. Posso ensinar o que falta.”",
      },
      {
        flag: "mem_recusou_marta",
        text: "Marta esperava de pé sobre o mar parado e mediu você com os olhos. “Você recusou meu presente uma vez, {nome}. Eu lembro. O mar também.” Sob os pés descalços dela, o vidro refletia estrelas erradas. “Mas ele parou para todos. Vigiar, escrever ou cantar — até quem recusa precisa escolher.”",
      },
    ],
    choices: [
      { label: "Aprender o coro ao contrário", minutes: 25, hint: "Vinte e cinco minutos de versos invertidos sobre o vidro.", next: "c5_marta_canto_contrario", hideIfFlag: "c5_marta_contou", effects: { flag: "c5_marta_contou" } },
      { label: "Aceitar vela e sal de Marta", minutes: 10, hint: "O culto considera isso um acordo. Como sempre.", next: "c5_marta_presente", hideIfFlag: "c5_marta_presente" },
      { label: "Voltar à vila e ao mar de vidro", minutes: 12, next: "c5_hub" },
    ],
  },
  c5_marta_canto_contrario: {
    id: "c5_marta_canto_contrario",
    scene: "porto",
    location: "Rua das Redes, sobre o vidro",
    minutes: 25,
    speaker: "Marta, a viúva",
    text: "Marta ensinou o coro ao contrário durante vinte e cinco minutos, de frente para a vila — o que nenhum culto fazia há dois séculos. Cada verso, invertido, deixava de chamar a maré e passava a lembrar-lhe o caminho de volta; cantados juntos sobre o vidro, os versos faziam a superfície vibrar como uma corda de sino. “Cante para as âncoras, se for cantar”, disse ela. “E nunca cante dormindo, {nome}. O mar parado escuta melhor que o mar andando.”",
    onEnter: { clue: "canto_invertido", knowledge: 1, reputation: { faction: "culto", amount: 1 } },
    next: "c5_marta",
  },
  c5_marta_presente: {
    id: "c5_marta_presente",
    scene: "porto",
    location: "Rua das Redes, sobre o vidro",
    minutes: 10,
    speaker: "Marta, a viúva",
    text: "Marta colocou em suas mãos uma vela de sebo e um punhado de sal grosso, frios como gelo. “Vela para vigiar o silêncio. Sal para as âncoras.” Depois andou sobre o mar parado até uma casa sem número e fechou a janela duas vezes, de costas para a vila, de frente para o escuro — como sempre.",
    onEnter: { items: ["vela", "sal_grosso"], flag: "c5_marta_presente", reputation: { faction: "culto", amount: 1 } },
    next: "c5_hub",
  },
});

Object.assign(NODES, {
  c5_praia_vidro: {
    id: "c5_praia_vidro",
    scene: "mare-parada",
    location: "Sobre o mar de vidro",
    minutes: 20,
    text: "Você andou vinte minutos sobre o mar parado, e cada passo fazia um som limpo e errado, como pisar num lago congelado em pleno verão. Sob a superfície, a água continuava escura e profunda — o vidro era só uma pele, uma respiração presa entre você e o fundo. Peixes imóveis olhavam para cima sem piscar. Ao longe, a cidade submersa seca esperava com as janelas acesas, e o farol apontava a luz para baixo, para o reflexo, como quem relê uma página que não quer virar.",
    choices: [
      { label: "Seguir as pegadas sobre o vidro", minutes: 20, hint: "Vinte minutos de pegadas — e outras, por baixo, acompanhando.", next: "c5_pegadas", hideIfFlag: "c5_seguiu_pegadas", effects: { flag: "c5_seguiu_pegadas" } },
      { label: "Deitar a orelha no vidro e escutar", minutes: 15, hint: "Quinze minutos escutando o que o mar está segurando.", next: "c5_ouvir_vidro", hideIfFlag: "c5_ouviu_vidro", effects: { flag: "c5_ouviu_vidro" } },
      { label: "Ir à cidade submersa, agora seca", minutes: 20, next: "c5_cidade" },
      { label: "Voltar à vila", minutes: 15, next: "c5_hub" },
    ],
  },
  c5_pegadas: {
    id: "c5_pegadas",
    scene: "praia",
    location: "Sobre o mar de vidro",
    minutes: 20,
    text: "As pegadas eram descalças, fundas demais e iam da cidade submersa até a base do farol, em linha reta sobre o vidro. Você as seguiu por vinte minutos — e notou, com o estômago virando, que sob a superfície havia outro par de pegadas andando no sentido contrário, por baixo, passo a passo com as suas, como um reflexo que tivesse decidido andar por conta própria. No fim da linha, as pegadas de cima paravam. As de baixo continuavam sozinhas, em direção à vila. Você voltou sem correr. Correr, sobre o vidro, parecia um convite.",
    onEnter: { clue: "pegadas_vidro", knowledge: 1, strain: 7 },
    next: "c5_praia_vidro",
  },
  c5_ouvir_vidro: {
    id: "c5_ouvir_vidro",
    scene: "mare-parada",
    location: "Sobre o mar de vidro",
    minutes: 15,
    text: "Você deitou a orelha na superfície fria e escutou por quinze minutos. Não havia silêncio: havia um som imenso contido, o ranger de correntes, um sino contando até três e recomeçando, nomes sendo lidos numa sala sem fim — tudo esticado e preso sob o vidro, como uma orquestra atrás de uma porta. E, no meio, uma voz contando os minutos que faltavam. Você levantou a cabeça antes de ela chegar ao seu nome. Algumas contagens, em Porto Cinzento, não se escuta até o fim.",
    onEnter: { knowledge: 1, strain: 7 },
    next: "c5_praia_vidro",
  },
  c5_acorda_vidro: {
    id: "c5_acorda_vidro",
    scene: "mare-parada",
    location: "Sobre o mar de vidro",
    minutes: 10,
    text: "Você acordou sobre o mar parado com o reflexo ainda deitado um instante a mais, antes de se levantar para acompanhar você. A roupa estava seca, a lua não tinha andado e alguém — ou alguma coisa — tinha desenhado um círculo de sal ao seu redor enquanto você dormia, ou você mesmo, sonhando. Dormir sobre o vidro era o tipo de ideia que a vila comentava por anos. Se a vila tivesse anos.",
    next: "c5_hub",
  },
  c5_cidade: {
    id: "c5_cidade",
    scene: "rua-final",
    location: "A cidade submersa, seca",
    minutes: 25,
    text: "A cidade submersa estava seca sob o mar parado, como uma vila dentro de uma garrafa. As ruas de pedra molhada refletiam a lua, as casas tinham cortinas e luz nas janelas, e a capela de torre fina esperava no fim da rua mais funda. Desta vez, porém, havia moradores: silhuetas imóveis nas portas, de costas para você, de frente para o escuro entre as casas. Nenhuma se virou. O silêncio tinha a textura de uma respiração presa — a mesma do mar, aqui embaixo, em escala de gente.",
    onEnter: { codex: "cidade-submersa", strain: 5 },
    choices: [
      { label: "Andar pela rua dos ecos", minutes: 20, hint: "Vinte minutos entre moradores que não se viram.", next: "c5_rua_ecos" },
      { label: "Entrar na capela submersa", minutes: 15, hint: "O sino menor espera lá dentro. Ele cala quando algo escuta.", next: "c5_capela_submersa", hideIfFlag: "c5_visitou_capela", effects: { flag: "c5_visitou_capela" } },
      { label: "Ir à casa de Tobias, na rua mais funda", minutes: 15, next: "c5_casa_porta" },
      { label: "Dormir numa casa vazia da cidade seca", minutes: 240, hint: "Improvisado: cama feita, cortinas fechadas, moradores na porta. (sono de 4h)", next: "c5_acorda_rua", sleep: { hours: 4, quality: "improvisado", place: "a cidade submersa seca" } },
      { label: "Voltar sobre o vidro até a vila", minutes: 25, next: "c5_hub" },
    ],
  },
  c5_rua_ecos: {
    id: "c5_rua_ecos",
    scene: "rua-final",
    location: "A rua dos ecos",
    minutes: 20,
    text: "Você andou vinte minutos pela rua mais funda e cada passo voltava como eco um instante atrasado, mais velho, como a voz de Lívia sobre o vidro. Os moradores nas portas não se viraram, mas você reconheceu alguns pelos ombros, pelo xale, pelo jeito de segurar um remo que não estava lá: eram os nomes do registro, guardados aqui embaixo, esperando a máquina terminar a piscada. Um deles, de costas, tinha a postura exata de Tobias. Você não chamou. Chamar um nome aqui, você tinha aprendido, é um verbo com preço.",
    onEnter: { knowledge: 1, strain: 7 },
    choices: [
      { label: "Ir à casa de Tobias", minutes: 10, next: "c5_casa_porta" },
      { label: "Voltar à entrada da cidade seca", minutes: 10, next: "c5_cidade" },
    ],
  },
  c5_capela_submersa: {
    id: "c5_capela_submersa",
    scene: "capela",
    location: "A capela submersa",
    minutes: 15,
    text: "Na capela submersa, o sino menor — do tamanho de uma xícara — estava imóvel sobre o altar, e o silêncio dele era o mais alto da cidade. Você contou as velas acesas: três. Contou os bancos ocupados por silhuetas de costas: três fileiras. Contou as janelas com luz: três. A cidade inteira contava até três e recomeçava, esperando alguém contar o próximo número por ela. Você saiu de costas, sem virar, por respeito — e por medo de descobrir o que os moradores estavam olhando.",
    onEnter: { clue: "sino_submerso", knowledge: 1, strain: 6 },
    next: "c5_cidade",
  },
  c5_casa_porta: {
    id: "c5_casa_porta",
    scene: "casa",
    location: "A casa de Tobias",
    minutes: 15,
    text: "A porta da casa de Tobias tinha nomes riscados de dentro para fora, como sempre — mas agora havia um risco novo, fresco, ainda brilhando na madeira seca: o seu nome, {nome}, escrito de fora para dentro, na caligrafia tremida do seu tio. A maçaneta estava morna. A casa, que guardava nomes, tinha recebido um recado. Entrar, desta vez, não era invadir: era responder.",
    choices: [
      { label: "Entrar na casa de Tobias", minutes: 10, next: "c5_casa_sala" },
      { label: "Voltar à rua dos ecos", minutes: 10, next: "c5_rua_ecos" },
    ],
  },
  c5_casa_sala: {
    id: "c5_casa_sala",
    scene: "casa",
    location: "A casa de Tobias",
    minutes: 15,
    text: "A sala estava como Tobias a tinha deixado numa vida que não era a dele: mesa posta para duas pessoas, diário aberto, vela acesa sem consumir e o espelho coberto com um pano. No prato em frente ao seu lugar, uma carta dobrada com o seu nome. A letra era dele, a data era de amanhã e o papel estava seco — a primeira carta seca de Tobias em toda a história. “Se você está lendo isto”, começava, “eu já virei um minuto.”",
    onEnter: { clue: "ultima_carta_tobias", codex: "tobias-intervalo", knowledge: 1, strain: 7 },
    choices: [
      { label: "Ler a última carta de Tobias inteira", minutes: 20, hint: "Vinte minutos de leitura lenta. Ela foi escrita para quem segura o intervalo.", next: "c5_espelho_casa", hideIfFlag: "c5_leu_carta", effects: { flag: "c5_leu_carta" } },
      { label: "Sair da casa e voltar à cidade seca", minutes: 10, next: "c5_cidade" },
    ],
  },
  c5_espelho_casa: {
    id: "c5_espelho_casa",
    scene: "casa",
    location: "A casa de Tobias",
    minutes: 20,
    speaker: "A última carta de Tobias",
    text: "“Entre 3h33 e 3h34 há um minuto que não pertence a relógio nenhum, e eu fiquei segurando esse minuto aberto, como quem segura uma porta contra o vento. Não me tire daqui sem pôr outra coisa no lugar: uma vigília, uma carta, um coro — qualquer coisa que pese o mesmo que um nome. E, aconteça o que acontecer, escolha acordado.” Você dobrou a carta com cuidado. Atrás do pano, o espelho refletia a sala com um instante de atraso — e, no reflexo, Tobias ainda estava sentado à mesa, esperando você terminar de ler.",
    onEnter: { clue: "intervalo_333", codex: "intervalo", knowledge: 2, strain: 8 },
    next: "c5_cidade",
  },
  c5_acorda_rua: {
    id: "c5_acorda_rua",
    scene: "rua-final",
    location: "A cidade submersa, seca",
    minutes: 10,
    text: "Você acordou numa cama feita, numa casa seca da cidade submersa, com o eco dos seus próprios sonhos voltando atrasado pelas paredes. Na porta, uma silhueta de costas tinha esperado a noite inteira — ou o que passava por noite sob o vidro. Ela não se virou quando você saiu. A vila comentaria isso por anos, se houvesse anos.",
    next: "c5_cidade",
  },
  c5_arquivo_nomes: {
    id: "c5_arquivo_nomes",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 20,
    text: "O salão sob o arquivo estava seco pela primeira vez: a água rasa do chão tinha virado uma lâmina de vidro fino sobre as pedras, refletindo as estantes sem fim. O registro gigante estava aberto sozinho, e as páginas viravam devagar, sem vento, como quem relê a própria história procurando um erro. Cada nome tinha uma data. As datas recentes eram todas a mesma: hoje, 3h33. A máquina estava contando — e o arquivo era a parte dela que sabia contar nomes.",
    onEnter: { codex: "arquivo-nomes", strain: 5 },
    choices: [
      { label: "Andar pelas prateleiras sem fim", minutes: 25, hint: "Vinte e cinco minutos de nomes, datas e caligrafias.", next: "c5_prateleiras", hideIfFlag: "c5_viu_prateleiras", effects: { flag: "c5_viu_prateleiras" } },
      { label: "Procurar a última página do registro", minutes: 20, hint: "Vinte minutos até o fim do livro que não devia ter fim.", next: "c5_pagina_final", hideIfFlag: "c5_viu_pagina", effects: { flag: "c5_viu_pagina" } },
      { label: "Voltar à vila e ao mar de vidro", minutes: 20, next: "c5_hub" },
    ],
  },
  c5_prateleiras: {
    id: "c5_prateleiras",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 25,
    text: "Você andou vinte e cinco minutos entre prateleiras que a lanterna não alcançava o fim. Os nomes recentes estavam escritos em caligrafias diferentes, mas as datas convergiam todas para o mesmo ponto, como rios para um lago: hoje, 3h33. Numa prateleira baixa, um volume fino com o nome da vila na lombada — Porto Cinzento, inteiro, catalogado como uma pessoa. Você não abriu. Alguns livros, aqui, se leem sozinhos à noite, e você não queria ser lido de volta.",
    onEnter: { knowledge: 1, strain: 6 },
    next: "c5_arquivo_nomes",
  },
  c5_pagina_final: {
    id: "c5_pagina_final",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 20,
    text: "A última página do registro não tinha nome de pessoa: tinha uma página para a lua, com uma data — hoje, 3h33 — e um espaço em branco onde o nome devia estar. A maré chama pessoas pelo nome; a lua, ela chama pelo reflexo, e o mar de vidro era o maior reflexo que a vila já tinha oferecido. Escrever um nome ali seria dar à maré um endereço novo. Deixar em branco, talvez, fosse a última coisa que a máquina precisava: uma página que ninguém preenche, segurando o minuto aberto pelo avesso.",
    onEnter: { clue: "nome_da_lua", knowledge: 1, strain: 7 },
    choices: [
      { label: "Estudar a página da lua com calma", minutes: 15, next: "c5_nome_lua", hideIfFlag: "c5_estudou_lua", effects: { flag: "c5_estudou_lua" } },
      { label: "Voltar ao salão do arquivo", minutes: 5, next: "c5_arquivo_nomes" },
    ],
  },
  c5_nome_lua: {
    id: "c5_nome_lua",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 15,
    text: "Você estudou a página da lua por quinze minutos, sem tocar a tinta. O espaço em branco tinha exatamente o tamanho de um nome humano — nem maior, nem menor. A máquina das quatro âncoras tinha sido construída para fazer a atenção piscar; mas alguém, em alguma geração, tinha deixado esta página como uma saída de emergência: um nome no lugar da lua, uma carta no lugar de um nome, um coro no lugar de uma carta. Trocas. A vila inteira, você entendeu, era uma economia de trocas contra o abismo — e a conta estava vencendo às 3h33.",
    onEnter: { knowledge: 1, strain: 6 },
    next: "c5_arquivo_nomes",
  },
  c5_farol: {
    id: "c5_farol",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 25,
    text: "A trilha de pedra negra subia sobre o mar parado, e o farol parecia uma ilha com luz sobre um deserto de vidro. A luz não girava mais para a vila nem para o mar: apontava para baixo, fixa, para o próprio reflexo na superfície, como um olho olhando a própria pálpebra por dentro. A porta de ferro estava entreaberta. Como sempre, ninguém admitia ter aberto. Lá dentro, algo contava engrenagens em voz baixa.",
    choices: [
      { label: "Subir a escada contando os degraus", minutes: 20, next: "c5_escada" },
      { label: "Dormir na escada do farol", minutes: 240, hint: "Improvisado: pedra fria e a luz fixa sobre você. (sono de 4h)", next: "c5_acorda_farol", sleep: { hours: 4, quality: "improvisado", place: "a escada do farol" } },
      { label: "Voltar à vila e ao mar de vidro", minutes: 25, next: "c5_hub" },
    ],
  },
  c5_escada: {
    id: "c5_escada",
    scene: "mecanismo",
    location: "A escada do farol",
    minutes: 20,
    text: "Você subiu contando os degraus, como os antigos ensinavam, e a conta não fechava: faltava um degrau entre o 33º e o 34º, um intervalo de pedra onde o pé pousava em silêncio e o coração batia fora do ritmo. As inscrições na parede mudavam quando ninguém olhava, mas a última era sempre a mesma, em caligrafias diferentes: “Quem segura o minuto não dorme. Quem dorme, entrega.” Você continuou subindo, acordado, contando até três e recomeçando.",
    onEnter: { knowledge: 1, strain: 6 },
    choices: [
      { label: "Entrar na sala do mecanismo", minutes: 15, hint: "A chave de latão escuro que Inês guardava.", next: "c5_mecanismo", requiresItem: "chave_mecanismo" },
      { label: "Subir à sala da lente", minutes: 15, next: "c5_lente_parada" },
      { label: "Descer e voltar à vila", minutes: 20, next: "c5_hub" },
    ],
  },
  c5_mecanismo: {
    id: "c5_mecanismo",
    scene: "mecanismo",
    location: "O mecanismo do farol",
    minutes: 20,
    text: "A chave de latão escuro girou sem resistência, como se a fechadura estivesse esperando há décadas por exatamente essa mão. Dentro, engrenagens do tamanho de rodas de carroça giravam devagar, ligadas por cabos às correntes da caverna e, por um fio que subia pela parede, ao sino da capela. A lente, você entendeu, era só a parte visível: a máquina inteira — farol, cidade, arquivo, correntes — respirava aqui, num ritmo de três tempos e uma pausa. E na pausa, faltava uma peça.",
    onEnter: { codex: "mecanismo-farol", knowledge: 1, strain: 6 },
    choices: [
      { label: "Examinar as engrenagens e a peça que falta", minutes: 25, hint: "Vinte e cinco minutos de ferro, sal e silêncio.", next: "c5_engrenagens", hideIfFlag: "c5_viu_engrenagens", effects: { flag: "c5_viu_engrenagens" } },
      { label: "Subir à sala da lente", minutes: 15, next: "c5_lente_parada" },
      { label: "Descer e voltar à vila", minutes: 25, next: "c5_hub" },
    ],
  },
  c5_engrenagens: {
    id: "c5_engrenagens",
    scene: "mecanismo",
    location: "O mecanismo do farol",
    minutes: 25,
    text: "Você examinou as engrenagens por vinte e cinco minutos e encontrou o vazio: faltava uma peça do tamanho de um prato, e no lugar dela o sal tinha cristalizado em forma de dentes, girando no ritmo das outras, frágil e perfeito. Alguém tinha tirado a engrenagem para parar a máquina — ou a máquina a tinha cuspido para não terminar a piscada. Com cuidado de parteiro, você soltou a engrenagem de sal do eixo. Ela pesava quase nada e zumbia baixinho, como um sino pequeno. A peça que faltava, afinal, podia ser carregada na mochila.",
    onEnter: { clue: "engrenagem_faltando", item: "engrenagem_sal", knowledge: 1, strain: 6 },
    next: "c5_mecanismo",
  },
  c5_lente_parada: {
    id: "c5_lente_parada",
    scene: "lente",
    location: "A sala da lente",
    minutes: 15,
    text: "Diante da lente, a vila sobre o vidro era um desenho em nanquim: telhados, canais secos, a cidade submersa com luz nas janelas e o mar refletindo a lua sem tremer. A luz apontava para baixo, para o reflexo, e você entendeu o concurso inteiro de uma vez: a atenção olhava a costa; a costa tinha construído um olho para olhar de volta; e agora os dois olhos estavam abertos, imóveis, esperando o outro piscar. Você desviou os seus a tempo, como Tobias ensinou. Alguém precisava piscar pela vila — ou ensinar a vila a piscar junta.",
    onEnter: { knowledge: 1, strain: 8 },
    choices: [
      { label: "Descer ao mecanismo", minutes: 15, next: "c5_mecanismo", requiresItem: "chave_mecanismo" },
      { label: "Descer e voltar à vila", minutes: 25, next: "c5_hub" },
    ],
  },
  c5_acorda_farol: {
    id: "c5_acorda_farol",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 10,
    text: "Você acordou na escada de pedra entre o degrau 33 e o 34, com a luz fixa sobre o rosto e a certeza de ter sonhado com engrenagens contando o seu nome. A vila sobre o vidro esperava lá embaixo. Dormir no farol era o tipo de ideia que a vila comentava — baixinho, para a luz não ouvir.",
    next: "c5_hub",
  },
  c5_caverna: {
    id: "c5_caverna",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 25,
    text: "A grade de ferro cedeu com um gemido contido, e a escada de pedra desceu mais do que a falésia permitia. Embaixo, a caverna: correntes grossas como troncos prendendo a rocha, o barco velho acorrentado à margem e o poço de água imóvel onde a lua se refletia inteira — agora, com o mar parado lá fora, o poço e o oceano tinham a mesma cara. As correntes não gemiam mais. Seguravam. Seguravam bem demais.",
    onEnter: { codex: "caverna-farol", clue: "correntes_caverna", strain: 5 },
    choices: [
      { label: "Examinar as correntes e os nomes gravados", minutes: 25, hint: "Vinte e cinco minutos elo a elo. O seu nome pode estar lá.", next: "c5_correntes" },
      { label: "Olhar o poço da lua", minutes: 20, hint: "Vinte minutos diante do reflexo. Não responda se ele chamar.", next: "c5_poco" },
      { label: "Ler as inscrições da escada de pedra", minutes: 20, hint: "Vinte minutos de leitura antiga, à luz da lanterna.", next: "c5_inscricoes" },
      { label: "Dormir na caverna, junto ao poço", minutes: 240, hint: "Perigoso: o poço reflete quem dorme — e conta. (sono de 4h)", next: "c5_acorda_caverna", sleep: { hours: 4, quality: "perigoso", place: "a caverna sob o farol" } },
      { label: "Subir de volta à vila", minutes: 20, next: "c5_hub" },
    ],
  },
  c5_correntes: {
    id: "c5_correntes",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 25,
    text: "Você andou vinte e cinco minutos ao longo das correntes e não chegou ao fim delas. Cada elo tinha um nome gravado — faroleiros, pescadores, uma parteira, três crianças que a vila fingia não lembrar. O elo de Tobias brilhava como novo. O seguinte, que um dia esteve em branco, agora tinha uma sombra de letras, como uma palavra sendo pensada por alguém longe: a máquina estava decidindo o próximo nome. Você tirou a mão do ferro devagar. Decisões da máquina, você tinha aprendido, preferem ser tomadas por quem está acordado.",
    onEnter: { knowledge: 1, strain: 6 },
    choices: [
      { label: "Olhar o poço da lua", minutes: 20, next: "c5_poco" },
      { label: "Voltar à entrada da caverna", minutes: 5, next: "c5_caverna" },
    ],
  },
  c5_poco: {
    id: "c5_poco",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 20,
    text: "No poço, a lua se refletia inteira e calma, e o reflexo mostrava a maré como ela era: baixa, distante, apenas mar. Com o oceano parado lá fora, o poço era o único lugar onde a água ainda lembrava de se mover — tremia no ritmo contrário, uma lembrança engarrafada de quando o mar era só mar. Você encheu uma garrafa devagar, sem tocar o reflexo com os dedos. Quem guarda a lembrança do mar, guarda uma das âncoras. Era o que Tobias diria, se não estivesse ocupado segurando um minuto.",
    onEnter: { clue: "lua_no_poco", item: "garrafa_mare", knowledge: 1, strain: 5 },
    choices: [
      { label: "Examinar as correntes", minutes: 25, next: "c5_correntes" },
      { label: "Voltar à entrada da caverna", minutes: 5, next: "c5_caverna" },
    ],
  },
  c5_inscricoes: {
    id: "c5_inscricoes",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 20,
    speaker: "Inscrições da escada",
    text: "As inscrições mudavam quando ninguém olhava, mas a última era sempre a mesma, em caligrafias diferentes: “Quem vigia paga com sono. Quem escreve paga com tinta. Quem canta paga com a voz. Ninguém paga dormindo.” Você leu duas vezes, para ter certeza de que tinha entendido o preço de cada verbo. Eram os três caminhos da maré parada, gravados por quem já tinha escolhido um deles — e não estava mais aqui para contar qual.",
    onEnter: { knowledge: 1, strain: 5 },
    next: "c5_caverna",
  },
  c5_acorda_caverna: {
    id: "c5_acorda_caverna",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 10,
    text: "Você acordou junto ao poço com o reflexo da lua ainda tremendo — e a sensação de que algo tinha olhado você dormir do fundo da água, contando até três e recomeçando. As correntes seguravam em silêncio. Dormir na caverna era o tipo de ideia que a vila comentava por anos, se a vila tivesse anos.",
    next: "c5_caverna",
  },
  c5_convergencia: {
    id: "c5_convergencia",
    scene: "mare-parada",
    location: "A convergência das âncoras",
    minutes: 15,
    text: "Do alto do telhado do arquivo, Porto Cinzento inteiro cabia num desenho: o farol olhando para baixo, a cidade seca com luz nas janelas, o arquivo contando nomes, as correntes segurando o mar parado como vidro. Quatro âncoras, uma máquina, um minuto faltando — e Tobias segurando a porta entre 3h33 e 3h34 para a atenção não passar. Para atravessar para a última noite, alguma coisa precisava pesar o mesmo que um nome no lugar dele: uma vigília, uma carta ou um coro. Escolha acordado, {nome}.",
    choices: [
      { label: "Reunir a vila e contar a verdade", minutes: 30, hint: "Trinta minutos. A vila lembra de quem conta — e de quem esconde.", next: "c5_reuniao_vila", hideIfFlag: "c5_reuniu_vila", effects: { flag: "c5_reuniu_vila" } },
      { label: "Preparar a vigília do silêncio", minutes: 20, hint: "Quem vigia paga com sono.", next: "c5_preparo_vigilia", requiresClue: "mare_parada" },
      { label: "Escrever a carta para o amanhã", minutes: 20, hint: "Quem escreve paga com tinta. Requer a página em branco.", next: "c5_preparo_carta", requiresItem: "pagina_em_branco" },
      { label: "Preparar o coro ao contrário", minutes: 20, hint: "Quem canta paga com a voz. Requer o canto invertido.", next: "c5_preparo_coro", requiresClue: "canto_invertido" },
      { label: "Ainda não — investigar mais a vila", minutes: 15, next: "c5_hub" },
    ],
  },
  c5_reuniao_vila: {
    id: "c5_reuniao_vila",
    scene: "mare-parada",
    location: "A praça sobre o vidro",
    minutes: 30,
    text: "Você reuniu a vila na praça, sobre o reflexo da lua, e contou a verdade inteira durante trinta minutos: as quatro âncoras, a máquina, o minuto faltando e Tobias segurando a porta. Silas ouviu de braços cruzados; Odete anotou tudo no caderninho; Anselmo contou os ouvintes até três e recomeçou; Marta sorriu como quem já sabia; Lívia perguntou se o tio Tobias ia poder jantar em casa depois. Ninguém fugiu. Porto Cinzento, afinal, sempre soube — só precisava de alguém dizer em voz alta, acordado, para a vila inteira lembrar junta.",
    variants: [
      {
        flag: "mem_mentiu_silas",
        text: "Você reuniu a vila na praça e contou a verdade inteira: as quatro âncoras, a máquina, o minuto faltando e Tobias segurando a porta. Silas ouviu de braços cruzados e, no fim, disse apenas: “Desta vez eu acredito, {nome}. Não estraga.” Odete anotou tudo no caderninho; Anselmo contou os ouvintes até três; Lívia perguntou se o tio Tobias ia poder jantar em casa depois. Ninguém fugiu. A vila lembra de quem mente — e de quem, finalmente, conta.",
      },
      {
        flag: "mem_ajudou_vila_inundada",
        text: "Você reuniu a vila na praça — a mesma vila que você ajudou a escorar na maré alta — e contou a verdade inteira: as quatro âncoras, a máquina, o minuto faltando e Tobias segurando a porta. Os telhados lembravam de você, e a praça também: ninguém duvidou, ninguém fugiu. Odete anotou tudo; Anselmo contou até três; Lívia perguntou se o tio Tobias ia poder jantar em casa depois. Porto Cinzento ficou de pé, junto, sobre o vidro.",
      },
    ],
    onEnter: { flag: "mem_contou_verdade", reputation: { faction: "pescadores", amount: 1 }, strain: 4 },
    next: "c5_convergencia",
  },
  c5_preparo_vigilia: {
    id: "c5_preparo_vigilia",
    scene: "mecanismo",
    location: "A preparação da vigília",
    minutes: 20,
    text: "Você preparou a vigília como Tobias teria feito: vela de sebo, sal na soleira, café forte e o relógio de bolso aberto diante dos olhos. Vigiar o mar parado até o minuto faltando se abrir era pagar com sono — o preço mais antigo da vila. Odete deixou uma segunda garrafa de café na porta, sem dizer nada. Anselmo, da capela, prometeu contar os toques por você. A noite caiu sobre o vidro como uma tampa, e a contagem começou.",
    choices: [
      { label: "Começar a vigília da maré parada", minutes: 150, hint: "Duas horas e meia acordado, contando até três. Quem vigia paga com sono.", next: "c5_final_vigia1" },
      { label: "Voltar e escolher outro caminho", minutes: 10, next: "c5_convergencia" },
    ],
  },
  c5_preparo_carta: {
    id: "c5_preparo_carta",
    scene: "arquivo",
    location: "A preparação da carta",
    minutes: 20,
    text: "Você sentou à mesa do arquivo com a página em branco do registro e o tinteiro de maré, e preparou a carta como Inês ensinou: data de amanhã, letra firme, nenhum nome dito em voz alta. Uma carta pesa o mesmo que um nome, Tobias tinha escrito — porque quem escreve se põe no papel no lugar de quem lê. Lá fora, o mar de vidro refletia a lua sem tremer, esperando o envelope. A tinta, na ponta da pena, tremia no ritmo contrário ao das correntes.",
    choices: [
      { label: "Escrever e selar a carta para o amanhã", minutes: 40, hint: "Quarenta minutos de escrita. Quem escreve paga com tinta.", next: "c5_final_carta1", effects: { removeItem: "pagina_em_branco" } },
      { label: "Voltar e escolher outro caminho", minutes: 10, next: "c5_convergencia" },
    ],
  },
  c5_preparo_coro: {
    id: "c5_preparo_coro",
    scene: "rua-final",
    location: "A preparação do coro",
    minutes: 20,
    text: "Você reuniu o coro na rua mais funda da cidade seca, de frente para a vila — o que nenhum culto fazia há dois séculos. Marta distribuiu os versos invertidos como quem distribui remos; os moradores nas portas, de costas, pareciam escutar com os ombros. Cantar ao contrário era pagar com a voz: cada verso lembrava à maré o caminho de volta, e a superfície de vidro vibrava como uma corda de sino esperando o primeiro toque. Anselmo, longe, contava até três por todos.",
    choices: [
      { label: "Cantar o coro ao contrário", minutes: 60, hint: "Uma hora de canto sobre o vidro. Quem canta paga com a voz.", next: "c5_final_coro1", effects: { flag: "mem_cantou_ao_contrario" } },
      { label: "Voltar e escolher outro caminho", minutes: 10, next: "c5_convergencia" },
    ],
  },
  c5_final_vigia1: {
    id: "c5_final_vigia1",
    scene: "mecanismo",
    location: "A vigília da maré parada",
    minutes: 150,
    text: "Você vigiou durante duas horas e meia, contando até três e recomeçando, enquanto o mar de vidro refletia uma lua que não andava e os relógios da vila desciam de costas em direção a um minuto que faltava. Perto do fim, o silêncio mudou de textura: era Tobias, do outro lado da porta, soltando o peso um instante para você sentir o tamanho dele. Você não dormiu. Não respondeu quando o vidro chamou seu nome com a voz de Lívia, nem quando chamou com a sua. Segurou. E a porta, pela primeira vez em dois séculos, rangeu para o lado certo.",
    onEnter: { strain: 8, fatigue: 20 },
    next: "c5_final_vigia2",
  },
  c5_final_vigia2: {
    id: "c5_final_vigia2",
    scene: "mare-parada",
    location: "Porto Cinzento, antes da última noite",
    minutes: 15,
    text: "Ao fim da vigília, o mar continuava parado — mas a respiração presa tinha mudado de dono, e a vila dormiu uma noite inteira sem sussurros, como quem finalmente pode. Você ficou acordado até o céu clarear sobre o vidro, com a certeza de que a última noite vinha aí: a noite em que a atenção olharia de frente e o sino contaria até quatro. Tobias ainda segurava o minuto, {nome}. Mas agora havia duas mãos na porta — e uma delas era a sua.",
    ending: {
      id: "vigia-da-mare-parada",
      title: "Desfecho do Capítulo V — O Vigia da Maré Parada",
      subtitle: "Você pagou com sono. Agora há duas mãos segurando o minuto.",
    },
  },
  c5_final_carta1: {
    id: "c5_final_carta1",
    scene: "arquivo",
    location: "A carta para o amanhã",
    minutes: 40,
    text: "Você escreveu durante quarenta minutos, com a tinta de maré, uma carta datada de amanhã para quem estivesse segurando o intervalo: contou as quatro âncoras, o mar de vidro, a vila de pé sobre o reflexo e Lívia perguntando do jantar. Selou com cera, sem nome no envelope — o endereço era o minuto faltando. Inês guardou a carta no registro, entre as páginas, onde as cartas de Tobias sempre apareciam. “Agora ela já chegou”, disse ela. “Só falta o amanhã confirmar.”",
    onEnter: { strain: 6, knowledge: 1 },
    next: "c5_final_carta2",
  },
  c5_final_carta2: {
    id: "c5_final_carta2",
    scene: "mare-parada",
    location: "Porto Cinzento, antes da última noite",
    minutes: 15,
    text: "Naquela noite, o mar continuava parado, mas os relógios da vila pararam de andar de costas: marcavam 3h33 e esperavam, como quem recebeu um recado e está pensando na resposta. A carta pesava no registro o mesmo que um nome, e Tobias, segurando o minuto, tinha finalmente companhia em forma de papel. A última noite vinha aí, {nome} — a do céu de olhos e do quarto toque. Mas agora o amanhã tinha sido avisado. E avisos, em Porto Cinzento, são uma forma de âncora.",
    ending: {
      id: "carta-para-o-amanha",
      title: "Desfecho do Capítulo V — A Carta para o Amanhã",
      subtitle: "Você pagou com tinta. O amanhã foi avisado.",
    },
  },
  c5_final_coro1: {
    id: "c5_final_coro1",
    scene: "rua-final",
    location: "O coro ao contrário",
    minutes: 60,
    text: "Vocês cantaram durante uma hora, de frente para a vila, cada verso invertido lembrando à maré o caminho de volta. A superfície de vidro vibrou como uma corda de sino; os moradores nas portas, de costas, balançaram no ritmo; e no verso final, o mar parado fez um som único e imenso — não de onda, mas de respiração sendo finalmente solta um centímetro. Marta chorou sem fazer barulho. “Dois séculos cantando de costas”, disse ela. “Era só virar.” A sua voz, quando você tentou falar, saiu um instante atrasada. O preço tinha sido cobrado.",
    onEnter: { strain: 8, reputation: { faction: "culto", amount: 1 } },
    next: "c5_final_coro2",
  },
  c5_final_coro2: {
    id: "c5_final_coro2",
    scene: "mare-parada",
    location: "Porto Cinzento, antes da última noite",
    minutes: 15,
    text: "Naquela noite, o mar continuava parado, mas o vidro tinha uma rachadura fina em forma de verso, do farol à rua mais funda, e por ela escapava um som baixinho de água lembrando de andar. O coro tinha pesado o mesmo que um nome, e Tobias, segurando o minuto, já não segurava sozinho: uma vila inteira cantava do outro lado da porta. A última noite vinha aí, {nome} — a do céu de olhos e do quarto toque. Mas agora a vila sabia virar de frente. E quem vira de frente, às vezes, faz o abismo piscar primeiro.",
    ending: {
      id: "coro-ao-contrario",
      title: "Desfecho do Capítulo V — O Coro ao Contrário",
      subtitle: "Você pagou com a voz. A vila aprendeu a virar de frente.",
    },
  },
});

// ---------------------------------------------------------------------------
// Capítulo VI — O Olho que Não Pisca. O clímax e desfecho da história: a
// última noite, o céu de olhos, o quarto toque e a verdade sobre Tobias e
// o intervalo. Só é selecionável depois de concluir o Capítulo V no mesmo
// perfil. Quatro finais fecham o arco das quatro âncoras.
// ---------------------------------------------------------------------------
Object.assign(NODES, {
  c6_inicio: {
    id: "c6_inicio",
    scene: "olho-final",
    location: "Capítulo VI — O Olho que Não Pisca",
    minutes: 25,
    text: "A última noite caiu sobre Porto Cinzento sem entardecer: num instante era tarde, no seguinte o céu estava cheio de estrelas que piscavam em intervalos regulares — todas, menos uma. O mar de vidro refletia o céu de olhos sem tremer, o farol apontava a luz para o próprio reflexo e todos os relógios da vila marcavam 3h33, esperando. Anselmo, da capela, contou os toques que não vinham: um, dois, três. E o silêncio depois do três tinha o tamanho de um minuto faltando, {nome}. Era hoje. Era a noite em que a atenção olharia de frente.",
    variants: [
      {
        flag: "cap5_vigia-da-mare-parada",
        text: "Você tinha vigiado a maré parada e posto a segunda mão na porta do minuto. A última noite caiu sem entardecer: céu cheio de estrelas piscando em intervalos — todas, menos uma —, mar de vidro refletindo o céu de olhos e todos os relógios às 3h33, esperando. Você sentia o peso da porta na palma da mão, mesmo longe do farol: Tobias segurava de um lado, você do outro. Anselmo contou até três na capela. O silêncio depois tinha o tamanho do minuto faltando, {nome}. Era hoje.",
      },
      {
        flag: "cap5_carta-para-o-amanha",
        text: "A carta para o amanhã tinha sido entregue no registro, e o amanhã, avisado, chegou disfarçado de última noite: céu cheio de estrelas piscando em intervalos — todas, menos uma —, mar de vidro refletindo o céu de olhos e todos os relógios às 3h33, esperando. Inês encontrou você na praça com o envelope de volta nas mãos, ainda selado. “Ele respondeu”, disse ela. “A resposta é hoje à noite, {nome}. E a caligrafia é a sua.”",
      },
      {
        flag: "cap5_coro-ao-contrario",
        text: "O coro ao contrário tinha rachado o vidro em forma de verso, e a última noite caiu pela rachadura, sem entardecer: céu cheio de estrelas piscando em intervalos — todas, menos uma — e um som baixinho de água lembrando de andar sob a superfície. A vila inteira estava de frente para o mar, como Marta ensinou. Todos os relógios marcavam 3h33, esperando. Anselmo contou até três. O silêncio depois tinha o tamanho do minuto faltando, {nome}. Era hoje — e a vila sabia virar de frente.",
      },
    ],
    onEnter: { codex: "olho-nao-pisca", achievement: "olho-nao-pisca", clue: "ceu_de_olhos", strain: 6 },
    next: "c6_hub",
  },
  c6_hub: {
    id: "c6_hub",
    scene: "mare-parada",
    location: "Porto Cinzento, a última noite",
    minutes: 15,
    text: "A vila esperava sobre o vidro, de frente para o mar, com linhas de sal refeitas e lanternas acesas em todas as janelas. Cada despedida custava minutos; cada investigação, também — e o relógio, pela primeira vez em dias, parecia contar a favor de alguém. Inês, Silas, Lívia, Odete, Anselmo e Marta tinham cada um uma última coisa a dizer. A cidade seca, o arquivo e a capela guardavam as últimas respostas. E a trilha do farol subia sobre o vidro, esperando a sua decisão, {nome}: a subida final, quando começasse, não teria volta até o amanhecer — fosse ele qual fosse.",
    choices: [
      { label: "Falar com Inês uma última vez", minutes: 10, hint: "A arquivista e a página que falta.", next: "c6_ines", requiresHour: { from: 6, to: 23, reason: "Inês fechou o arquivo por hoje (abre às 06:00)." } },
      { label: "Ir ao cais falar com Silas e Lívia", minutes: 12, hint: "Despedidas no cais sobre o vidro.", next: "c6_silas" },
      { label: "Ir à pensão da Dona Odete", minutes: 12, hint: "Café, sal e a promessa das 3h33.", next: "c6_odete", requiresHour: { from: 6, to: 23, reason: "Dona Odete já trancou a pensão por hoje (abre às 06:00)." } },
      { label: "Conversar com Anselmo sobre o clima", minutes: 5, hint: "Cinco minutos. O sino espera o quarto toque.", next: "c6_anselmo", requiresHour: { from: 5, to: 23, reason: "Anselmo já recolheu o sino por hoje (volta às 05:00)." } },
      { label: "Procurar Marta na Rua das Redes", minutes: 15, hint: "O último verso, de frente para a vila.", next: "c6_marta", requiresHour: { from: 18, to: 5, reason: "Marta só aparece na Rua das Redes depois das 18:00." } },
      { label: "Caminhar sobre o vidro rachado", minutes: 20, hint: "As pegadas voltaram — agora, no sentido contrário.", next: "c6_praia_vidro" },
      { label: "Descer à cidade seca uma última vez", minutes: 25, hint: "Os moradores esperam de costas. Por enquanto.", next: "c6_cidade_ecos" },
      { label: "Descer ao Arquivo dos Nomes", minutes: 20, hint: "O registro está na última página.", next: "c6_arquivo_nomes", requiresItem: "chave_arquivo" },
      { label: "Reunir a vila na praça", minutes: 30, hint: "Trinta minutos. Quem fica de pé com você depende do que a vila lembra.", next: "c6_reuniao", hideIfFlag: "c6_reuniu_vila", effects: { flag: "c6_reuniu_vila" } },
      { label: "Ficar de vigília por três horas", minutes: 180, hint: "Passar o tempo acordado na última noite. A vigília cobra: cansaço, dívida de sono e, depois de dias, a própria mente.", next: "c6_hub" },
      { label: "Começar a subida final ao farol", minutes: 20, hint: "Sem volta até o amanhecer. Escolha acordado.", next: "c6_subida_inicio" },
    ],
  },
  c6_ines: {
    id: "c6_ines",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Inês, a arquivista",
    text: "Inês tinha arrumado o arquivo como quem arruma uma casa para uma visita importante: tábuas empilhadas, registro fechado, uma página em branco e o tinteiro de maré sobre a mesa, ao lado das chaves. “Quatro âncoras, um minuto faltando e uma atenção olhando de frente, {nome}.” Ela empurrou a página na sua direção. “O que quer que você escolha lá em cima, leve o que precisa. Arquivistas não sobem faróis. A gente guarda o que desce.”",
    variants: [
      {
        flag: "mem_prometeu_ines",
        text: "“Você prometeu não ler os nomes em voz alta e cumpriu até o fim — o arquivo anotou, e eu também.” Inês tinha arrumado a mesa como quem prepara uma casa: página em branco, tinteiro de maré e as chaves enfileiradas. “Leve o que precisa, {nome}. O que quer que desça do farol amanhã, eu catalogo. Inclusive você, se for o caso. Com carinho e precisão.”",
      },
      {
        flag: "mem_quebrou_promessa",
        text: "Inês olhou você por cima dos óculos, com a mesa arrumada: página em branco, tinteiro de maré, chaves enfileiradas. “Você leu os nomes em voz alta uma vez, {nome}, e o coro respondeu. Hoje, se for ler alguma coisa lá em cima, leia sabendo o preço — é só o que eu peço.” Ela empurrou a página na sua direção. “Leve. Arquivistas guardam o que desce. Inclusive quem quebra promessas.”",
      },
    ],
    choices: [
      { label: "Pegar a página, a tinta e as chaves", minutes: 10, next: "c6_ines_pagina", hideIfFlag: "c6_pegou_pagina", effects: { flag: "c6_pegou_pagina" } },
      { label: "Voltar à vila e à última noite", minutes: 8, next: "c6_hub" },
    ],
  },
  c6_ines_pagina: {
    id: "c6_ines_pagina",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Inês, a arquivista",
    text: "Você guardou a página em branco, o tinteiro de maré e as chaves do arquivo, da caverna e do mecanismo. Inês segurou sua mão um instante sobre a mesa, como tinha feito antes. “Tobias deixou a chave do mecanismo comigo para quando o mar parasse. Você é a segunda pessoa a quem entrego alguma coisa para a última noite, {nome}.” Ela soltou a mão e voltou às tábuas, fingindo trabalho. “Volte para catalogar comigo. É uma ordem do arquivo.”",
    onEnter: { items: ["pagina_em_branco", "tinta_mare", "chave_arquivo", "chave_caverna", "chave_mecanismo"] },
    next: "c6_ines",
  },
  c6_silas: {
    id: "c6_silas",
    scene: "porto",
    location: "O cais sobre o vidro",
    minutes: 12,
    speaker: "Silas, o pescador",
    text: "Silas tinha amarrado o barco a uma âncora pousada sobre o vidro, por hábito, e remendava a rede pela última vez naquela noite — ou pela primeira, era difícil dizer. Lívia andava sobre a superfície contando as estrelas que piscavam e as que não. “Seja o que for que desça do farol amanhã, {nome}, o cais recebe”, disse Silas. “Barco, gente ou mar andando de novo. A gente já recebeu de tudo aqui. Menos uma despedida direito. Não faz igual ao seu tio.”",
    variants: [
      {
        flag: "mem_ajudou_silas",
        text: "Silas remendava a mesma rede que vocês remendaram juntos, com o barco amarrado sobre o vidro. “Quem ajuda no cais, o cais ajuda de volta, {nome} — e hoje o cais inteiro está de pé por você.” Lívia contava as estrelas que piscavam. “Sobe lá, resolve o que tiver que resolver e desce. A rede fica pronta. O café da Odete também. Não faz igual ao seu tio.”",
      },
      {
        flag: "mem_mentiu_silas",
        text: "Silas remendava a rede sobre o vidro, sem levantar a cabeça, como sempre fazia quando o assunto era você. “Mentira nenhuma resolve a última noite, {nome}.” Depois de um silêncio comprido, ele amarrou o nó final e olhou para cima. “Mas você voltou todas as vezes. Isso também está anotado. Sobe lá e desce. O cais recebe o que descer — inclusive você.”",
      },
      {
        flag: "mem_confessou_silas",
        text: "Silas remendava a rede sobre o vidro e assentiu devagar ao ver você. “Você confessou uma vez, {nome}. Nome de quem confessa pesa menos — até na última noite.” Lívia contava as estrelas que piscavam e as que não. “Sobe lá, resolve e desce. A gente guarda o cais, a rede e um lugar na mesa. Não faz igual ao seu tio.”",
      },
    ],
    choices: [
      { label: "Falar com Lívia sobre as estrelas", minutes: 10, next: "c6_livia" },
      { label: "Voltar à vila e à última noite", minutes: 12, next: "c6_hub" },
    ],
  },
  c6_livia: {
    id: "c6_livia",
    scene: "porto",
    location: "Sobre o mar de vidro",
    minutes: 10,
    speaker: "Lívia, a filha do pescador",
    text: "Lívia contava as estrelas sobre o vidro: as que piscavam em intervalos e a única que não. “Aquela é o olho, né, {nome}?” Ela falava de Tobias no presente, como sempre. “Se você encontrar o tio Tobias lá em cima, diz que o jantar está pronto e que ninguém ficou para trás. Ele sempre respondeu. Desta vez, responde você por ele, se precisar.” Ela voltou a contar, até três, e recomeçou — como a vila inteira.",
    variants: [
      {
        flag: "mem_prometeu_livia",
        text: "Lívia contava as estrelas sobre o vidro: as que piscavam e a única que não. “Você prometeu que ninguém ficava para trás, {nome}. Eu guardei a promessa.” Ela apontou a estrela imóvel. “Se encontrar o tio Tobias lá em cima, traz ele para o jantar. Promessa é promessa. E se não der… volta você. Ninguém fica para trás inclui você.”",
      },
      {
        flag: "mem_guardou_eco_livia",
        text: "Lívia contava as estrelas sobre o vidro e tocou o bolso onde você guardava o frasco com o eco da voz dela. “Se o mar chamar com a minha voz lá em cima, você já sabe: não sou eu.” Ela apontou a estrela que não piscava. “E se encontrar o tio Tobias, diz que o jantar está pronto. Ele sempre respondeu. Desta vez, responde você por ele.”",
      },
    ],
    onEnter: { strain: -4 },
    next: "c6_silas",
  },
  c6_odete: {
    id: "c6_odete",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "Odete recebia na porta da pensão com o caderninho, uma garrafa de café e um embrulho de sal, enquanto os relógios marcavam 3h33 atrás dela. “Última noite, {nome}. Café para não dormir na hora errada, sal para as âncoras e uma cama feita, se precisar descansar antes de subir.” A linha de sal na soleira estava refeita e grossa. “Quem dorme sob meu teto acorda com o nome no lugar. Amanhã, seja lá o que acorde, eu anoto no caderninho.”",
    variants: [
      {
        flag: "mem_prometeu_acordar_odete",
        text: "Odete recebia na porta da pensão com o caderninho aberto na página da sua promessa. “Você prometeu me acordar antes das 3h33, {nome}. Pois bem: estou acordada, o café está pronto e o sal, embrulhado.” Os relógios marcavam 3h33 atrás dela, esperando. “Promessa cumprida dos dois lados. Agora sobe lá, resolve e desce para a segunda garrafa. Como seu tio nunca fez.”",
      },
      {
        flag: "mem_mentiu_odete",
        text: "Odete recebia na porta da pensão, caderninho na mão e relógios às 3h33 atrás dela. “Não precisa inventar motivo na última noite, {nome}. O caderninho lembra da mentira — e de todas as vezes que você voltou.” Ela entregou café e sal embrulhado. “Cama feita, se precisar. Amanhã, seja lá o que acorde, eu anoto. Inclusive você.”",
      },
    ],
    choices: [
      { label: "Aceitar café e sal grosso", minutes: 15, next: "c6_pensao_relogios", hideIfFlag: "c6_odete_presente", effects: { flag: "c6_odete_presente" } },
      { label: "Dormir na pensão antes da subida", minutes: 420, hint: "Cama, sal na soleira e Odete de vigia. (sono de 7h)", next: "c6_acorda_pensao", sleep: { hours: 7, quality: "seguro", place: "o quarto da pensão" } },
      { label: "Voltar à vila e à última noite", minutes: 12, next: "c6_hub" },
    ],
  },
  c6_pensao_relogios: {
    id: "c6_pensao_relogios",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 15,
    speaker: "Dona Odete",
    text: "Você aceitou o café e o sal e ficou quinze minutos diante dos relógios da pensão: todos às 3h33, nenhum andando de costas, todos esperando — como uma plateia antes do último ato. “Na noite em que Tobias sumiu, eles pararam”, disse Odete. “Na maré parada, andaram de costas. Hoje, esperam.” Ela fechou o caderninho. “Relógio esperando é relógio com medo, {nome}. Vai lá em cima e dá a eles um motivo para andar para a frente.”",
    onEnter: { items: ["cafe", "sal_grosso"], clue: "relogios_333", knowledge: 1, strain: 4 },
    next: "c6_odete",
  },
  c6_acorda_pensao: {
    id: "c6_acorda_pensao",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 10,
    text: "Você acordou com cheiro de café e o céu de olhos ainda sobre o vidro, como se a noite tivesse esperado você descansar. Odete apontou os relógios: 3h33, esperando. “Você dormiu, {nome}. A última noite, não. Mas pelo menos um de vocês está descansado para a subida.” A trilha do farol esperava lá fora.",
    next: "c6_hub",
  },
  c6_anselmo: {
    id: "c6_anselmo",
    scene: "capela",
    location: "A capela e o sino que espera",
    minutes: 12,
    speaker: "Anselmo, o sineiro",
    text: "“Tempo de olho aberto”, disse Anselmo do degrau da capela, olhando o céu de estrelas que piscavam — todas, menos uma. “Cinquenta anos contando até três, {nome}, e hoje o sino pesa na corda como se o quarto toque já estivesse a caminho.” Os dedos contavam nós invisíveis. Um, dois, três. A praça refletia a lua e as estrelas erradas, e Anselmo, pela primeira vez, pisava no reflexo sem desviar.",
    onEnter: { achievement: "conversa-clima", flag: "mem_conversou_clima_anselmo" },
    choices: [
      { label: "Entrar na capela e ouvir o sino esperar", minutes: 15, next: "c6_capela", hideIfFlag: "c6_entrou_capela", effects: { flag: "c6_entrou_capela" } },
      { label: "Voltar à vila e à última noite", minutes: 12, next: "c6_hub" },
    ],
  },
  c6_capela: {
    id: "c6_capela",
    scene: "capela",
    location: "A capela e o sino que espera",
    minutes: 15,
    text: "Dentro da capela, o sino pesava na corda sem tocar, e o silêncio tinha a forma exata do quarto toque que faltava. Você contou as velas: três. Os bancos: três fileiras ocupadas por vizinhos de frente para o altar, de frente para a vila, de frente para tudo. Anselmo pôs a mão na corda e não puxou. “Quando tocar, toca sozinho, {nome}. Meu trabalho é só não tapar os ouvidos desta vez.” Você guardou a cera no bolso. Algumas coisas, na última noite, precisam ser ouvidas inteiras.",
    onEnter: { knowledge: 1, strain: 6 },
    choices: [
      { label: "Esperar o sino com Anselmo", minutes: 20, hint: "Vinte minutos de silêncio com forma de quarto toque.", next: "c6_sino_quatro", hideIfFlag: "c6_esperou_sino", effects: { flag: "c6_esperou_sino" } },
      { label: "Voltar à praça da capela", minutes: 5, next: "c6_anselmo" },
    ],
  },
  c6_sino_quatro: {
    id: "c6_sino_quatro",
    scene: "capela",
    location: "A capela e o sino que espera",
    minutes: 20,
    speaker: "Anselmo, o sineiro",
    text: "Vocês esperaram vinte minutos, e o sino tocou sozinho: um, dois, três — e, depois de um silêncio do tamanho de um minuto faltando, o quarto toque, grave e limpo, sobre o mar de vidro. Não chamou ninguém pelo nome. Chamou todo mundo, de uma vez, pelo nome da vila. Anselmo chorou sem tapar os ouvidos, pela primeira vez em cinquenta anos. “Pronto, {nome}”, disse ele. “Agora a ordem nova é com vocês. Sobe lá e conta direito.”",
    onEnter: { clue: "sino_quatro", knowledge: 1, strain: 8 },
    next: "c6_hub",
  },
  c6_marta: {
    id: "c6_marta",
    scene: "porto",
    location: "Rua das Redes, sobre o vidro",
    minutes: 15,
    speaker: "Marta, a viúva",
    text: "Marta esperava de pé sobre o mar parado, xale preto e pés descalços sobre o vidro, de frente para a vila — como o coro tinha aprendido. “{nome}. Dois séculos cantando de costas, e foi só virar.” Ela olhou a estrela que não piscava. “Hoje a atenção olha de frente, e a vila olha de frente de volta. O último verso é seu, se quiser. Vela e sal, se precisar. E nunca cante dormindo.”",
    variants: [
      {
        flag: "mem_cantou_ao_contrario",
        text: "Marta esperava de pé sobre o vidro, de frente para a vila, e assentiu ao ver você como quem reconhece uma voz do coro. “Você cantou ao contrário com a gente, {nome}, e o vidro rachou em forma de verso.” Ela olhou a estrela que não piscava. “Hoje o último verso é seu. Vela e sal, se precisar. E nunca cante dormindo.”",
      },
      {
        flag: "mem_recusou_marta",
        text: "Marta esperava de pé sobre o vidro e mediu você com os olhos. “Você recusou meu presente uma vez, {nome}. Eu lembro. A maré também.” Sob os pés descalços dela, a rachadura em forma de verso brilhava. “Mas a última noite é para todos. Vela e sal, se precisar. Até quem recusa precisa escolher — e escolher acordado.”",
      },
    ],
    choices: [
      { label: "Aprender o último verso com Marta", minutes: 20, hint: "Vinte minutos de verso final, de frente para a vila.", next: "c6_marta_ultimo_canto", hideIfFlag: "c6_marta_contou", effects: { flag: "c6_marta_contou" } },
      { label: "Aceitar vela e sal de Marta", minutes: 10, hint: "O culto considera isso um acordo. Como sempre.", next: "c6_marta_ultimo_canto", hideIfFlag: "c6_marta_presente", effects: { flag: "c6_marta_presente" } },
      { label: "Voltar à vila e à última noite", minutes: 12, next: "c6_hub" },
    ],
  },
  c6_marta_ultimo_canto: {
    id: "c6_marta_ultimo_canto",
    scene: "porto",
    location: "Rua das Redes, sobre o vidro",
    minutes: 20,
    speaker: "Marta, a viúva",
    text: "Marta ensinou o último verso e colocou em suas mãos uma vela de sebo e um punhado de sal grosso, frios como gelo. O verso final não chamava nem devolvia a maré: dizia o nome da vila de frente, uma única vez, como quem se apresenta a um estranho imenso sem baixar os olhos. “Porto Cinzento”, ela cantou baixinho, e o vidro vibrou. “É só isso, {nome}. Dois séculos para aprender a dizer o próprio nome de frente.” Depois andou sobre o mar parado até a casa sem número e fechou a janela duas vezes — desta vez, de frente para a vila.",
    onEnter: { items: ["vela", "sal_grosso"], clue: "canto_invertido", knowledge: 1, reputation: { faction: "culto", amount: 1 } },
    next: "c6_hub",
  },
  c6_praia_vidro: {
    id: "c6_praia_vidro",
    scene: "mare-parada",
    location: "Sobre o vidro rachado",
    minutes: 20,
    text: "Você andou vinte minutos sobre o mar parado, agora rachado em forma de verso do farol à rua mais funda, com um som baixinho de água lembrando de andar escapando pelas fendas. Sob a superfície, os peixes imóveis tinham virado todos na mesma direção: para o farol. As estrelas piscavam em intervalos no reflexo — todas, menos uma, que no vidro parecia maior e mais perto. O mar segurava a respiração há dias. Hoje, de um jeito ou de outro, ele soltava.",
    choices: [
      { label: "Seguir as pegadas que voltaram", minutes: 20, hint: "Agora elas vêm da vila para o farol. E outras, por baixo.", next: "c6_pegadas_volta", hideIfFlag: "c6_seguiu_pegadas", effects: { flag: "c6_seguiu_pegadas" } },
      { label: "Voltar à vila e à última noite", minutes: 15, next: "c6_hub" },
    ],
  },
  c6_pegadas_volta: {
    id: "c6_pegadas_volta",
    scene: "praia",
    location: "Sobre o vidro rachado",
    minutes: 20,
    text: "As pegadas descalças agora iam da vila até a base do farol, em linha reta sobre o vidro rachado — e sob a superfície, o outro par acompanhava passo a passo, no mesmo sentido, como um reflexo que finalmente tinha concordado com o dono. No fim da linha, as pegadas de cima e as de baixo se encontravam num único par, parado diante da trilha de pedra negra. Esperando. Você entendeu sem ninguém explicar: a subida final já tinha começado para alguém. Faltava você decidir se era a mesma pessoa.",
    onEnter: { clue: "pegadas_vidro", knowledge: 1, strain: 7 },
    next: "c6_praia_vidro",
  },
  c6_cidade_ecos: {
    id: "c6_cidade_ecos",
    scene: "rua-final",
    location: "A cidade seca, última noite",
    minutes: 25,
    text: "A cidade submersa seca esperava sob o vidro com luz nas janelas e moradores imóveis nas portas, de costas para você, de frente para o escuro entre as casas. Desta vez, porém, o escuro entre as casas tinha estrelas — as mesmas do céu, piscando em intervalos, todas menos uma. A cidade guardava os nomes; o céu guardava os olhos; e você, no meio, guardava a decisão. A rua mais funda levava à casa de Tobias. A capela, ao sino menor. E cada passo voltava como eco, mais velho, contando até três.",
    onEnter: { strain: 5 },
    choices: [
      { label: "Andar pela rua dos ecos", minutes: 20, next: "c6_rua_ecos" },
      { label: "Ir à casa de Tobias uma última vez", minutes: 15, next: "c6_casa_tobias" },
      { label: "Dormir numa casa vazia da cidade seca", minutes: 240, hint: "Perigoso: os moradores esperam na porta a noite inteira. (sono de 4h)", next: "c6_acorda_ecos", sleep: { hours: 4, quality: "perigoso", place: "a cidade submersa seca" } },
      { label: "Voltar sobre o vidro até a vila", minutes: 25, next: "c6_hub" },
    ],
  },
  c6_rua_ecos: {
    id: "c6_rua_ecos",
    scene: "rua-final",
    location: "A rua dos ecos",
    minutes: 20,
    text: "Você andou vinte minutos pela rua mais funda e os moradores nas portas continuavam de costas — mas agora você reconhecia todos: eram os nomes do registro, os elos das correntes, as gerações que construíram cada âncora achando que faziam só a sua parte. Um deles tinha a postura de Tobias. Outro, a de uma parteira. Três eram crianças que a vila fingia não lembrar. Eles não estavam presos, você entendeu. Estavam de vigia. A cidade inteira era uma vigília de dois séculos, esperando a última noite para finalmente poder virar de frente.",
    onEnter: { knowledge: 1, strain: 7 },
    choices: [
      { label: "Falar com os moradores de costas", minutes: 15, hint: "Quinze minutos. Não chame nenhum nome.", next: "c6_moradores", hideIfFlag: "c6_falou_moradores", effects: { flag: "c6_falou_moradores" } },
      { label: "Voltar à entrada da cidade seca", minutes: 10, next: "c6_cidade_ecos" },
    ],
  },
  c6_moradores: {
    id: "c6_moradores",
    scene: "rua-final",
    location: "A rua dos ecos",
    minutes: 15,
    text: "Você falou com os moradores de costas sem chamar nenhum nome: contou do mar de vidro, do céu de olhos, da vila de frente e da subida que vinha aí. Nenhum se virou. Mas, um a um, os ombros relaxaram — como quem ouve, depois de dois séculos de vigia, que o turno está acabando. O de postura de Tobias levantou a mão, de costas, num aceno pequeno e exato. Você acenou de volta. Algumas despedidas, em Porto Cinzento, se fazem sem olhar. Outras, só olhando. Hoje era dia das duas.",
    onEnter: { knowledge: 1, strain: -4 },
    next: "c6_cidade_ecos",
  },
  c6_casa_tobias: {
    id: "c6_casa_tobias",
    scene: "casa",
    location: "A casa de Tobias",
    minutes: 15,
    text: "A casa de Tobias estava como sempre: mesa posta para duas pessoas, vela acesa sem consumir e o espelho coberto com um pano. No seu lugar à mesa, uma xícara de café ainda quente. No lugar dele, o diário aberto na última página, com uma caligrafia que você conhecia melhor que a sua: a dele, tremida, datada de hoje. A casa guardava nomes; a mesa guardava lugares. E um dos lugares, você entendeu, sempre tinha sido o seu — desde a carta úmida que chegou sem selo, uma vida atrás.",
    choices: [
      { label: "Ler a última página do diário de Tobias", minutes: 20, hint: "Vinte minutos. A página foi escrita para a última noite.", next: "c6_diario_ultimo", hideIfFlag: "c6_leu_diario", effects: { flag: "c6_leu_diario" } },
      { label: "Sair da casa e voltar à cidade seca", minutes: 10, next: "c6_cidade_ecos" },
    ],
  },
  c6_diario_ultimo: {
    id: "c6_diario_ultimo",
    scene: "casa",
    location: "A casa de Tobias",
    minutes: 20,
    speaker: "O diário de Tobias, última página",
    text: "“A lente não amplia a luz. Ela concentra o olhar. Quem fica diante dela vira uma fechadura — e toda fechadura, um dia, precisa decidir se abre, se fecha ou se vira a própria porta. Eu virei a porta, {nome}. Não por coragem: por falta de opção melhor na minha noite. Na sua, há opções. Vigília, carta, coro, nome, olho: a máquina aceita qualquer peso igual ao de uma pessoa. Só não aceita sono. Escolha acordado — e depois desce para jantar. A Lívia está esperando, e ela sempre teve razão sobre mim.” Você fechou o diário com cuidado. Atrás do pano, o espelho refletia a mesa com um instante de atraso, e os dois lugares estavam ocupados.",
    onEnter: { clue: "ultima_carta_tobias", knowledge: 2, strain: 7 },
    next: "c6_cidade_ecos",
  },
  c6_acorda_ecos: {
    id: "c6_acorda_ecos",
    scene: "rua-final",
    location: "A cidade submersa, seca",
    minutes: 10,
    text: "Você acordou numa casa seca da cidade submersa com os moradores ainda de costas na porta, de vigia, e o eco dos seus sonhos voltando atrasado pelas paredes. Dormir aqui, na última noite, era o tipo de ideia que a vila comentaria por gerações — se houvesse gerações. O céu de olhos esperava lá fora, e a subida também.",
    next: "c6_cidade_ecos",
  },
  c6_arquivo_nomes: {
    id: "c6_arquivo_nomes",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 20,
    text: "O salão sob o arquivo estava seco, com o vidro fino sobre as pedras refletindo as estantes sem fim e o registro gigante aberto na última página: a página da lua, com a data de hoje, 3h33, e o espaço em branco do tamanho de um nome humano. As páginas anteriores tinham parado de virar sozinhas. O arquivo, a âncora que nomeia, esperava a decisão como um escrivão espera a assinatura: com a pena pronta e nenhuma pressa aparente. Pressa, aqui, era coisa de quem tinha relógio. O seu marcava o tempo para a frente. Por enquanto.",
    onEnter: { strain: 5 },
    choices: [
      { label: "Estudar o registro na última página", minutes: 25, hint: "Vinte e cinco minutos diante da página da lua.", next: "c6_registro_final", hideIfFlag: "c6_viu_registro", effects: { flag: "c6_viu_registro" } },
      { label: "Voltar à vila e à última noite", minutes: 20, next: "c6_hub" },
    ],
  },
  c6_registro_final: {
    id: "c6_registro_final",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 25,
    text: "Você estudou o registro por vinte e cinco minutos e entendeu a economia inteira das trocas: cada nome chamado pela maré tinha um peso, cada peso tinha uma âncora, e a página da lua era a última linha do livro-caixa — um espaço em branco do tamanho exato de uma pessoa, esperando ser preenchido, rasgado ou deixado em branco para sempre. Três verbos para uma página, como três toques para um sino. Você fechou o registro com as duas mãos, devagar, como quem fecha os olhos de alguém. O arquivo aceitou. Por enquanto, o branco segurava.",
    onEnter: { clue: "nome_da_lua", knowledge: 1, strain: 7 },
    next: "c6_arquivo_nomes",
  },
  c6_reuniao: {
    id: "c6_reuniao",
    scene: "mare-parada",
    location: "A praça sobre o vidro",
    minutes: 30,
    text: "Você reuniu a vila na praça, sobre o reflexo do céu de olhos, e Porto Cinzento inteiro ficou de pé, de frente para o mar: Silas e Lívia, Odete com o caderninho, Anselmo contando até três, Marta de xale preto, Inês com o registro debaixo do braço. Ninguém tinha um discurso. A vila só precisava estar junta, acordada, olhando de frente — a máquina das quatro âncoras, afinal, sempre tinha sido isto: gente comum segurando, geração após geração, uma porta contra o vento. Hoje, a porta era você. E atrás de você, a vila inteira segurava junto.",
    variants: [
      {
        flag: "mem_contou_verdade",
        text: "Você reuniu a vila na praça — a vila a quem você tinha contado a verdade sobre a maré parada — e Porto Cinzento inteiro ficou de pé, de frente para o mar e para o céu de olhos. Silas, Lívia, Odete, Anselmo, Marta, Inês: ninguém tinha um discurso, porque a verdade já tinha sido dita. A máquina das quatro âncoras sempre tinha sido isto: gente comum segurando uma porta contra o vento. Hoje a porta era você, {nome} — e atrás de você, a vila inteira segurava junto, sabendo exatamente o quê.",
      },
      {
        flag: "mem_mentiu_silas",
        text: "Você reuniu a vila na praça, sobre o reflexo do céu de olhos, e Porto Cinzento ficou de pé, de frente para o mar. Silas estava lá, de braços cruzados — a vila lembra de quem mente, e mesmo assim fica de pé junto quando a noite é a última. Odete anotou os presentes no caderninho; Anselmo contou até três; Lívia segurou a sua manga por um instante. A máquina das quatro âncoras sempre tinha sido isto: gente comum, com suas mentiras e favores, segurando uma porta contra o vento.",
      },
    ],
    onEnter: { reputation: { faction: "pescadores", amount: 1 }, strain: -5 },
    next: "c6_hub",
  },
});

Object.assign(NODES, {
  c6_subida_inicio: {
    id: "c6_subida_inicio",
    scene: "mare-parada",
    location: "O começo da subida final",
    minutes: 20,
    text: "Você começou a subida final sobre o vidro rachado, com a lanterna acesa e a vila inteira de pé atrás de você, de frente para o mar. Cada passo fazia o som limpo e errado do mar parado, e sob a superfície o outro par de pegadas acompanhava os seus, no mesmo sentido, como um reflexo que finalmente concordava. A trilha de pedra negra subia para o farol, cuja luz apontava para o próprio reflexo. Não havia volta até o amanhecer — fosse ele qual fosse. Você subiu acordado, contando até três e recomeçando, como a vila inteira tinha aprendido a fazer.",
    choices: [
      { label: "Subir a trilha de pedra negra", minutes: 25, next: "c6_trilha" },
      { label: "Descer à caverna antes do farol", minutes: 25, hint: "As correntes e o poço, uma última vez.", next: "c6_caverna", requiresItem: "chave_caverna" },
    ],
  },
  c6_trilha: {
    id: "c6_trilha",
    scene: "farol",
    location: "A trilha do farol",
    minutes: 25,
    text: "A trilha de pedra negra subia sobre o mar parado, e de cima Porto Cinzento era um desenho em nanquim sobre papel de mapa: telhados, lanternas, a cidade seca com luz nas janelas e a vila de pé sobre o reflexo do céu de olhos. O vento tinha parado junto com o mar; o único som era o das suas botas e, longe, o sino esperando o quarto toque — ou já tendo tocado, era difícil dizer, com o tempo suspenso às 3h33. A porta de ferro do farol estava entreaberta. Como sempre, ninguém admitia ter aberto. Desta vez, você abriu o resto do caminho.",
    choices: [
      { label: "Entrar e subir a escada do farol", minutes: 20, next: "c6_escada" },
      { label: "Descer à caverna sob o farol", minutes: 25, next: "c6_caverna", requiresItem: "chave_caverna" },
    ],
  },
  c6_caverna: {
    id: "c6_caverna",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 25,
    text: "A caverna estava como sempre e como nunca: correntes grossas como troncos prendendo a rocha, o barco velho acorrentado à margem e o poço refletindo a lua inteira, sem tremer, enquanto lá fora o céu inteiro piscava. As correntes seguravam em silêncio, elo a elo, nome a nome — a âncora que segura, esperando a decisão como um ferreiro espera o martelo. O ar cheirava a sal e a ferro velho, e a escada de pedra subia para o mecanismo, para a lente e para o minuto faltando.",
    onEnter: { strain: 5 },
    choices: [
      { label: "Examinar as correntes uma última vez", minutes: 25, next: "c6_correntes_finais" },
      { label: "Olhar o poço da lua uma última vez", minutes: 20, next: "c6_poco_final" },
      { label: "Subir ao farol e ao mecanismo", minutes: 25, next: "c6_escada" },
    ],
  },
  c6_correntes_finais: {
    id: "c6_correntes_finais",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 25,
    text: "Você andou vinte e cinco minutos ao longo das correntes, lendo os nomes gravados como quem lê uma lista de presença: faroleiros, pescadores, uma parteira, três crianças. O elo de Tobias brilhava. O seguinte tinha agora letras pela metade, como uma palavra sendo escrita por alguém muito longe, com uma pena muito lenta — a máquina decidindo o próximo nome, ou esperando você decidir por ela. Você pôs a mão no ferro frio e sentiu, através dos elos, o peso inteiro do mar parado. Segurar, soltar ou trocar: eram os verbos das correntes. Você subiu para escolher acordado.",
    onEnter: { knowledge: 1, strain: 6 },
    choices: [
      { label: "Olhar o poço da lua", minutes: 20, next: "c6_poco_final" },
      { label: "Subir ao farol", minutes: 25, next: "c6_escada" },
    ],
  },
  c6_poco_final: {
    id: "c6_poco_final",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 20,
    text: "No poço, a lua se refletia inteira e o reflexo mostrava a maré como ela era: baixa, distante, apenas mar. Era a lembrança mais antiga da vila, guardada em água imóvel sob a rocha — a prova de que o mar já tinha sido só mar, e podia voltar a ser. Você encheu uma garrafa devagar, sem tocar o reflexo. Quem guarda a lembrança do mar, guarda uma das âncoras. Tobias diria isso, se não estivesse ocupado segurando um minuto. Você subiu para desocupá-lo — de um jeito ou de outro.",
    onEnter: { clue: "lua_no_poco", item: "garrafa_mare", knowledge: 1, strain: 5 },
    choices: [
      { label: "Examinar as correntes", minutes: 25, next: "c6_correntes_finais" },
      { label: "Subir ao farol", minutes: 25, next: "c6_escada" },
    ],
  },
  c6_escada: {
    id: "c6_escada",
    scene: "mecanismo",
    location: "A escada do farol",
    minutes: 20,
    text: "Você subiu contando os degraus e a conta continuava não fechando: faltava um degrau entre o 33º e o 34º, o intervalo de pedra onde o pé pousava em silêncio e o coração batia fora do ritmo. Desta vez, você parou no intervalo e ficou de pé nele, de propósito, sentindo o minuto faltando passar ao redor como água ao redor de uma pedra. Era ali que Tobias morava agora. Era dali que a decisão seria tomada. As inscrições na parede, em caligrafias diferentes, diziam a mesma coisa: “Escolha acordado.” Você escolheu continuar subindo.",
    onEnter: { knowledge: 1, strain: 6 },
    choices: [
      { label: "Ler as inscrições finais da escada", minutes: 15, next: "c6_inscricoes_finais", hideIfFlag: "c6_leu_inscricoes", effects: { flag: "c6_leu_inscricoes" } },
      { label: "Entrar na sala do mecanismo", minutes: 15, next: "c6_mecanismo", requiresItem: "chave_mecanismo" },
      { label: "Subir à sala da lente", minutes: 15, next: "c6_lente" },
      { label: "Dormir na escada, entre os degraus", minutes: 240, hint: "Perigoso: o intervalo conta quem dorme nele. (sono de 4h)", next: "c6_acorda_escada", sleep: { hours: 4, quality: "perigoso", place: "a escada do farol" } },
    ],
  },
  c6_inscricoes_finais: {
    id: "c6_inscricoes_finais",
    scene: "mecanismo",
    location: "A escada do farol",
    minutes: 15,
    speaker: "Inscrições da escada",
    text: "As inscrições finais eram quatro, uma para cada âncora, em quatro caligrafias que você reconhecia de cartas, registros e redes remendadas: “Quem apaga a luz paga com o esquecimento. Quem fica no intervalo paga com o sono. Quem dá o nome paga com o nome. Quem olha de volta paga com os olhos. Ninguém paga dormindo.” Você leu duas vezes. Eram os quatro finais da história, gravados por quem já tinha escolhido um deles — e a escada inteira esperava, degrau a degrau, qual seria o seu.",
    onEnter: { knowledge: 1, strain: 6 },
    next: "c6_escada",
  },
  c6_acorda_escada: {
    id: "c6_acorda_escada",
    scene: "mecanismo",
    location: "A escada do farol",
    minutes: 10,
    text: "Você acordou entre o degrau 33 e o 34 com a certeza de ter sonhado um minuto inteiro que não pertencia a relógio nenhum — e de alguém, no sonho, ter contado o seu nome até três e parado, esperando. A luz continuava fixa, o céu continuava de olhos e a decisão continuava sua. Dormir no intervalo era o tipo de ideia que a vila comentaria por gerações, se houvesse gerações. Você subiu o resto acordado.",
    next: "c6_escada",
  },
  c6_mecanismo: {
    id: "c6_mecanismo",
    scene: "mecanismo",
    location: "O mecanismo do farol",
    minutes: 20,
    text: "As engrenagens giravam devagar, ligadas às correntes e ao sino, num ritmo de três tempos e uma pausa — e na pausa, o vazio onde faltava a peça do tamanho de um prato, com o sal cristalizado em forma de dentes girando frágil e perfeito. A máquina das quatro âncoras respirava aqui, no meio de uma piscada de dois séculos. Colocar a engrenagem de sal de volta, selar as âncoras, apagar a luz ou olhar de frente: tudo passava por esta sala, por esta pausa, por este minuto. Você ouviu o sino, longe, contar até três. E o silêncio depois tinha o seu nome nele.",
    onEnter: { codex: "mecanismo-farol", strain: 6 },
    choices: [
      { label: "Examinar o lugar da engrenagem que falta", minutes: 20, next: "c6_engrenagem_final", hideIfFlag: "c6_viu_engrenagem", effects: { flag: "c6_viu_engrenagem" } },
      { label: "Subir à sala da lente", minutes: 15, next: "c6_lente" },
    ],
  },
  c6_engrenagem_final: {
    id: "c6_engrenagem_final",
    scene: "mecanismo",
    location: "O mecanismo do farol",
    minutes: 20,
    text: "Você examinou o vazio da engrenagem por vinte minutos: o sal cristalizado girava no ritmo das outras peças, frágil e perfeito, uma peça feita de lembrança de mar. Se você carregava a engrenagem de sal, ela zumbia na mochila no mesmo ritmo, como um coração respondendo a outro. A máquina não precisava de ferro, você entendeu: precisava de peso igual ao de uma pessoa, em qualquer forma — sal, tinta, voz, sono, nome ou olhos. Era a economia das trocas, girando. Faltava só você escolher a moeda.",
    onEnter: { clue: "engrenagem_faltando", knowledge: 1, strain: 6 },
    next: "c6_mecanismo",
  },
  c6_lente: {
    id: "c6_lente",
    scene: "lente",
    location: "A sala da lente",
    minutes: 15,
    text: "Diante da lente, Porto Cinzento sobre o vidro era um desenho em nanquim sob um céu de olhos: a vila de pé, de frente para o mar; a cidade seca com luz nas janelas; o arquivo contando nomes; as correntes segurando. A luz apontava para o próprio reflexo, e o reflexo, desta vez, apontava de volta. A lente não amplia a luz: concentra o olhar. Quem fica diante dela vira uma fechadura. E toda fechadura, um dia, precisa decidir se abre, se fecha ou se vira a própria porta. Atrás de você, na escada, um degrau rangeu fora do ritmo — entre o 33 e o 34.",
    onEnter: { knowledge: 1, strain: 8 },
    next: "c6_tobias_intervalo",
  },
  c6_tobias_intervalo: {
    id: "c6_tobias_intervalo",
    scene: "lente",
    location: "O intervalo",
    minutes: 20,
    speaker: "Tobias, do intervalo",
    text: "Ele estava de pé no intervalo entre os degraus, com a xícara de café na mão e quarenta anos de faroleiro no rosto — nem velho, nem jovem, só suspenso, como uma página entre duas páginas. “{nome}”, disse Tobias, e a voz vinha um instante atrasada, como eco sobre o vidro. “Você veio fechar a porta por fora, como eu pedi na carta. Só que a porta sou eu agora.” Ele sorriu, cansado e bem-humorado, como nas cartas longas. “Não me tire daqui sem pôr outra coisa no lugar. E escolha acordado. É a única regra que a máquina não negocia.”",
    onEnter: { clue: "intervalo_333", codex: "tobias-intervalo", knowledge: 1, strain: 8 },
    choices: [
      { label: "Perguntar o que a atenção quer", minutes: 10, next: "c6_revelacao" },
      { label: "Olhar o céu de olhos pela lente", minutes: 10, next: "c6_ceu_olhos" },
    ],
  },
  c6_revelacao: {
    id: "c6_revelacao",
    scene: "abismo",
    location: "O intervalo",
    minutes: 15,
    speaker: "Tobias, do intervalo",
    text: "“Ela não quer nada, {nome}. Esse é o horror e o alívio.” Tobias olhou o céu de olhos pela janela redonda. “Não é um deus, nem um monstro: é uma atenção imensa e antiga que, de tempos em tempos, volta o olhar para a costa. A costa, por instinto, construiu um farol para olhar de volta e não piscar primeiro. Cidade, arquivo, correntes, sino: tudo é a vila segurando os olhos abertos há dois séculos. Eu só segurei o minuto em que ela quase piscou.” Ele pousou a xícara. “Agora ela está olhando de frente. Alguém precisa decidir como a história termina — e a máquina aceita qualquer peso igual ao de uma pessoa.”",
    onEnter: { knowledge: 2, strain: 8 },
    next: "c6_ceu_olhos",
  },
  c6_ceu_olhos: {
    id: "c6_ceu_olhos",
    scene: "olho-final",
    location: "Diante do olho",
    minutes: 15,
    text: "Pela lente, o céu sobre Porto Cinzento era um mar de olhos piscando em intervalos regulares — todos, menos um, imenso e imóvel sobre a baía, do tamanho da lua e com a paciência de quem já viu costas nascerem e sumirem. Não havia ódio naquele olhar, nem fome, nem plano: havia atenção, pura e desproporcional, como a de uma criança olhando formigas sem saber que formigas têm nomes, cartas e jantares esperando. A vila inteira, lá embaixo, olhava de frente de volta. O concurso de quem pisca primeiro tinha durado dois séculos. Faltava um minuto. Faltava você.",
    onEnter: { clue: "ceu_de_olhos", knowledge: 1, strain: 9 },
    next: "c6_abismo",
  },
  c6_abismo: {
    id: "c6_abismo",
    scene: "olho-final",
    location: "Diante do olho",
    minutes: 15,
    text: "A luz do farol encontrou a atenção no meio do céu, e o mar de vidro refletiu os dois olhares um no outro: o da máquina, feito de lente, nomes, correntes e sino; e o dela, imenso, antigo e sem nome. Tobias ficou de pé no intervalo, segurando a porta. Lá embaixo, a vila segurava junto — Silas, Lívia, Odete, Anselmo, Marta, Inês, os moradores de costas e os de frente, dois séculos de gente comum com suas mentiras, favores, promessas e cafés. Tudo pesava o mesmo que uma pessoa. Tudo esperava a sua moeda, {nome}. Escolha acordado.",
    next: "c6_decisao",
  },
  c6_decisao: {
    id: "c6_decisao",
    scene: "olho-final",
    location: "Diante do olho",
    minutes: 15,
    text: "Quatro âncoras, um minuto faltando e quatro preços gravados na escada: apagar a luz e pagar com o esquecimento; ficar no intervalo e pagar com o sono; dar o nome e pagar com o nome; olhar de volta e pagar com os olhos. Ninguém paga dormindo. Tobias segurava a porta, a vila segurava junto e a atenção, imensa e sem pressa, esperava a sua decisão como quem espera uma formiga decidir o destino do formigueiro. Era a sua vez, {nome} — a última escolha da história.",
    choices: [
      { label: "Apagar a luz e selar as âncoras com sal", minutes: 40, hint: "Quem apaga a luz paga com o esquecimento. Requer sal grosso.", next: "c6_preparo_amanhecer", requiresItem: "sal_grosso", effects: { removeItem: "sal_grosso", flag: "mem_recusou_olhar" } },
      { label: "Apagar a luz com o amuleto de sal", minutes: 40, hint: "O sal lembra o mar de quando ele era só mar.", next: "c6_preparo_amanhecer", requiresItem: "amuleto", effects: { flag: "mem_recusou_olhar" } },
      { label: "Apagar a luz com o selo das quatro âncoras", minutes: 40, hint: "A máquina inteira ouviu o seu selo. Faça-a piscar.", next: "c6_preparo_amanhecer", requiresFlag: "ritual_quatro_ancoras_feita", effects: { flag: "mem_recusou_olhar" } },
      { label: "Ficar no intervalo no lugar de Tobias", minutes: 35, hint: "Quem fica no intervalo paga com o sono.", next: "c6_preparo_intervalo", requiresClue: "intervalo_333" },
      { label: "Dar o seu nome à maré, na página da lua", minutes: 35, hint: "Quem dá o nome paga com o nome. Requer a tinta de maré.", next: "c6_preparo_nome", requiresItem: "tinta_mare" },
      { label: "Olhar de volta, sem desviar os olhos", minutes: 30, hint: "Quem olha de volta paga com os olhos. Requer conhecimento profundo.", next: "c6_preparo_olho", requiresKnowledge: 12 },
    ],
  },
  c6_preparo_amanhecer: {
    id: "c6_preparo_amanhecer",
    scene: "mecanismo",
    location: "O apagamento da luz",
    minutes: 20,
    text: "Você desceu ao mecanismo e preparou o apagamento como os antigos fariam: sal elo a elo, a engrenagem de lembrança no centro e a mão firme na alavanca que nenhum faroleiro tinha puxado em dois séculos. Tobias, do intervalo, assentiu uma única vez. “Apagar também é uma forma de olhar, {nome}”, disse ele, com a voz atrasada. “É dizer: não há nada aqui para ver. E torcer para a atenção acreditar.” Lá embaixo, a vila segurava junto, de frente para o mar, sem saber que estava prestes a esquecer por que segurava.",
    next: "c6_final_amanhecer1",
  },
  c6_preparo_intervalo: {
    id: "c6_preparo_intervalo",
    scene: "lente",
    location: "A troca do intervalo",
    minutes: 20,
    text: "Você ficou de pé no intervalo entre os degraus, ao lado de Tobias, e sentiu o peso da porta passar devagar de uma mão para a outra, como uma xícara de café entregue com cuidado. “Não por coragem”, ele disse, repetindo o diário. “Por opção. A sua noite tinha opções, {nome}, e você escolheu esta acordado. Isso faz diferença para a máquina. E para mim.” Atrás dele, pela primeira vez em uma geração, havia um degrau a mais na escada: o 34º, esperando o pé dele.",
    next: "c6_final_intervalo1",
  },
  c6_preparo_nome: {
    id: "c6_preparo_nome",
    scene: "nomes",
    location: "A página da lua",
    minutes: 20,
    text: "Você abriu o registro na página da lua — data de hoje, 3h33, espaço em branco do tamanho de um nome humano — e molhou a pena na tinta de maré. Escrever o próprio nome ali era dar à atenção um endereço: um único nome para ela guardar, no lugar da vila inteira. Inês, longe, segurava o arquivo; Anselmo contava até três; Lívia contava as estrelas. Tobias, do intervalo, disse apenas: “Escolha acordado.” A pena tocou o papel. A tinta tremia no ritmo contrário ao das correntes, como sempre tremeu.",
    next: "c6_final_nome1",
  },
  c6_preparo_olho: {
    id: "c6_preparo_olho",
    scene: "olho-final",
    location: "Diante do olho",
    minutes: 20,
    text: "Você ficou diante da lente, sem cera nos ouvidos, sem sal na soleira, sem desviar os olhos — e olhou de volta. Não como quem desafia um deus, porque não havia deus ali; como quem, depois de dois séculos de vigília, finalmente responde a uma atenção com outra atenção, do tamanho exato de uma pessoa. Tobias, do intervalo, soltou a porta um instante para assistir. Lá embaixo, a vila inteira olhava de frente junto. O olho imenso, pela primeira vez em dois séculos, hesitou. E hesitar, para ele, já era quase piscar.",
    next: "c6_final_olho1",
  },
  c6_final_amanhecer1: {
    id: "c6_final_amanhecer1",
    scene: "mecanismo",
    location: "O apagamento da luz",
    minutes: 40,
    text: "Você puxou a alavanca e selou as âncoras com sal, elo a elo, durante quarenta minutos que pareceram uma maré inteira. A luz do farol diminuiu, hesitou e apagou — e, no céu, o olho imenso piscou. Foi uma piscada lenta, geológica, de quem finalmente não vê nada digno de atenção numa costa comum. O mar de vidro rachou em mil versos e voltou a andar, baixo e distante, apenas mar. As correntes pararam de gemer. O sino contou até três e descansou. E Tobias, do intervalo, desceu o degrau 34 como quem volta de uma viagem longa.",
    next: "c6_final_amanhecer2",
  },
  c6_final_amanhecer2: {
    id: "c6_final_amanhecer2",
    scene: "mare-parada",
    location: "Porto Cinzento, ao amanhecer",
    minutes: 20,
    text: "O amanhecer foi comum, e era esse o milagre: gaivotas, ondas pequenas, relógios andando para a frente e uma vila que acordou sem saber por que tinha linhas de sal nas soleiras. Silas desamarrou o barco; Odete serviu café e anotou no caderninho um hóspede que não lembrava de ter recebido; Lívia pescou do cais e perguntou quem era o velho de xícara na mão sentado à mesa da pensão, rindo como quem voltou de longe. Inês, só Inês, lembrava de tudo — arquivistas lembram do que o arquivo esquece. Ela catalogou a última noite numa página sem data e guardou o registro. Por via das dúvidas.",
    next: "c6_final_amanhecer3",
  },
  c6_final_amanhecer3: {
    id: "c6_final_amanhecer3",
    scene: "farol",
    location: "Porto Cinzento, depois",
    minutes: 15,
    text: "Você ficou mais uma semana, ajudando a varrer soleiras e a desamarrar barcos, e depois partiu pela estrada que, desta vez, andava em linha reta. Porto Cinzento virou uma vila comum entre falésias, com um farol apagado que os guias chamam de ruína pitoresca. Em noites de maré baixa, você ainda ouve um sino distante contar até três. Nunca espera o quarto. E quando o mar sussurra — porque mares sussurram, é da natureza deles —, ele não diz o seu nome, {nome}. Você pagou com o esquecimento. A vila, sem saber, agradece todos os dias, vivendo uma vida comum sob um céu comum, onde as estrelas piscam sem intervalos e nenhuma delas olha de volta.",
    ending: {
      id: "amanhecer-comum",
      title: "Final — O Amanhecer Comum",
      subtitle: "Você apagou a luz. A atenção piscou — e a vila virou comum.",
    },
  },
  c6_final_intervalo1: {
    id: "c6_final_intervalo1",
    scene: "lente",
    location: "A troca do intervalo",
    minutes: 35,
    text: "A troca levou trinta e cinco minutos e nenhum deles pertencia a relógio nenhum. Você segurou a porta entre 3h33 e 3h34 enquanto Tobias descia, degrau a degrau, de volta ao tempo: primeiro o pé, depois o peso, depois os quarenta anos de faroleiro assentando nos ombros como um casaco conhecido. “O café da Odete”, ele disse, já com a voz no tempo certo. “Duas garrafas. E o jantar da Lívia.” A porta rangeu e assentou nas suas mãos. O mar continuou parado mais um instante — e depois, devagar, voltou a andar, baixo e distante, porque alguém segurava o minuto por ele.",
    next: "c6_final_intervalo2",
  },
  c6_final_intervalo2: {
    id: "c6_final_intervalo2",
    scene: "lente",
    location: "O intervalo",
    minutes: 20,
    text: "Do intervalo, Porto Cinzento é uma página entre páginas: você vê a vila acordar comum, Tobias tomar café na pensão e rir com a xícara na mão, Lívia puxá-lo pela manga para o jantar, Inês catalogar a última noite sem data, Anselmo dormir sem cera nos ouvidos pela primeira vez em cinquenta anos. Você escreve cartas longas e bem-humoradas, que voltam pelo mar em garrafas seladas com cera, com datas que ainda não chegaram. Nelas, você conta tudo — menos o preço. O preço é seu: um minuto que nunca termina de passar, segurando a porta contra o vento, para a atenção não voltar a olhar.",
    next: "c6_final_intervalo3",
  },
  c6_final_intervalo3: {
    id: "c6_final_intervalo3",
    scene: "olho-final",
    location: "O intervalo, depois",
    minutes: 15,
    text: "Em noites calmas, a vila dorme sem sussurros porque alguém fica acordado por ela — entre o degrau 33 e o 34, entre 3h33 e 3h34, entre o mar e o céu de olhos. Quando a maré sussurra o seu nome, agora, é você quem responde, até três, nunca até quatro. Tobias, velho e comum, acena do cais nas manhãs de domingo, e Lívia, crescida, acena junto. Você acena de volta, um instante atrasado, como eco sobre o vidro. Quem fica no intervalo paga com o sono, {nome}. Você escolheu acordado. E a história de Porto Cinzento, enfim, pode continuar sem você nela — que era, desde a primeira carta úmida, exatamente o ponto.",
    ending: {
      id: "novo-intervalo",
      title: "Final — O Novo Intervalo",
      subtitle: "Você ficou segurando o minuto. Tobias desceu para o jantar.",
    },
  },
  c6_final_nome1: {
    id: "c6_final_nome1",
    scene: "nomes",
    location: "A página da lua",
    minutes: 35,
    text: "Você escreveu o seu nome na página da lua, letra por letra, durante trinta e cinco minutos, com a tinta de maré. O registro aceitou. O arquivo inteiro fez um som único e baixinho, como uma casa assentando; as correntes pararam de gemer; o sino contou até três e descansou; e no céu, o olho imenso piscou — não por tédio, como no apagamento, mas por satisfação, como quem finalmente encontra o endereço que procurava há dois séculos. A atenção guardou um único nome e, com ele guardado, esqueceu o resto da costa. O mar de vidro rachou e voltou a andar. Tobias desceu o degrau 34. A vila acordou comum.",
    next: "c6_final_nome2",
  },
  c6_final_nome2: {
    id: "c6_final_nome2",
    scene: "mare-parada",
    location: "Porto Cinzento, ao amanhecer",
    minutes: 20,
    text: "O amanhecer foi comum para todos, menos para você: Silas desamarrou o barco e olhou através de você como quem olha um estranho simpático; Odete serviu café a um forasteiro sem nome no caderninho; Lívia perguntou se você conhecia o tio Tobias, que tinha voltado de viagem e estava jantando em casa. Só Inês lembrava — arquivistas lembram do que o arquivo esquece — e ela apertou a sua mão sobre a mesa, sem dizer o nome que já não podia dizer. “Catalogado com carinho e precisão”, murmurou. “É o que eu posso fazer.”",
    next: "c6_final_nome3",
  },
  c6_final_nome3: {
    id: "c6_final_nome3",
    scene: "barco",
    location: "O mar aberto, depois",
    minutes: 15,
    text: "Você partiu de barco numa manhã comum, com a lanterna acesa e a linha de sal no fundo do casco, e Porto Cinzento ficou para trás como um desenho em nanquim: farol, falésias, telhados secando ao sol, um velho de xícara na mão acenando do cais sem saber para quem. Em noites de maré baixa, em qualquer costa do mundo, o mar sussurra um nome — o seu, guardado com cuidado por uma atenção imensa que finalmente tem um endereço. Você nunca responde. Quem dá o nome paga com o nome, e a vila, sem saber, vive comum sob um céu comum porque alguém, um dia, assinou a última página por ela.",
    ending: {
      id: "nome-ao-mar",
      title: "Final — O Nome ao Mar",
      subtitle: "Você deu o seu nome. A vila acordou comum — sem você nela.",
    },
  },
  c6_final_olho1: {
    id: "c6_final_olho1",
    scene: "olho-final",
    location: "Diante do olho",
    minutes: 30,
    text: "Você olhou de volta durante trinta minutos que não pertenciam a relógio nenhum. Não houve batalha, porque não havia inimigo: houve escala. Você viu costas nascerem e sumirem, mares subirem e descerem como respiração, vilas acenderem faróis como quem acende velas contra um vento que não sabe o nome delas — e, no meio, Porto Cinzento, teimosa e minúscula, segurando os olhos abertos há dois séculos por pura recusa de piscar primeiro. A atenção viu você vendo. E, pela primeira vez desde que voltou o olhar para esta costa, ela hesitou diante de uma coisa do tamanho exato de uma pessoa que não desviava os olhos.",
    onEnter: { strain: 10, knowledge: 2 },
    next: "c6_final_olho2",
  },
  c6_final_olho2: {
    id: "c6_final_olho2",
    scene: "olho-final",
    location: "Diante do olho",
    minutes: 20,
    text: "O olho imenso piscou. Foi uma piscada lenta e geológica, e no intervalo dela — um minuto que não pertencia a relógio nenhum — Tobias desceu o degrau 34, o mar de vidro rachou em mil versos e voltou a andar, o sino contou até três e descansou, e as quatro âncoras assentaram como uma casa depois de uma tempestade. Quando o olho reabriu, a costa já tinha saído da memória dele, como uma formiga que some da vista. Mas você tinha ficado do outro lado da piscada, {nome}: com os olhos cheios de escala, de costas e de séculos, vendo a vila comum lá embaixo com uma clareza que nenhum sono apaga.",
    next: "c6_final_olho3",
  },
  c6_final_olho3: {
    id: "c6_final_olho3",
    scene: "farol",
    location: "Porto Cinzento, depois",
    minutes: 15,
    text: "Você desceu do farol ao amanhecer comum e a vila o recebeu como quem recebe um faroleiro: café na pensão, rede para remendar no cais, um lugar à mesa e Tobias, velho e bem-humorado, contando histórias que ninguém acreditava. Você ficou. Nas noites calmas, escreve cartas longas; nas outras, sobe à lente e olha o céu comum, onde as estrelas piscam sem intervalos. Você vê mais do que devia — a escala das coisas, a respiração dos mares, o tamanho exato de uma pessoa — e paga com os olhos todos os dias, em silêncio, sem reclamar. Quem olha de volta paga com os olhos. E Porto Cinzento, sem saber, dorme sem sussurros sob a vigia de alguém que um dia fez o abismo piscar primeiro.",
    ending: {
      id: "olho-que-nao-pisca",
      title: "Final — O Olho que Não Pisca",
      subtitle: "Você olhou de volta. O abismo piscou primeiro.",
    },
  },
});

// ---------------------------------------------------------------------------
// v9.0 — As páginas do diário de Tobias (colecionável aditivo).
// Cada página está escondida numa cena que JÁ EXISTIA (hostNodeId): o motor
// oferece ali uma interação opcional nova ("vasculhar o lugar") que leva ao
// nó da página, sem alterar o texto nem as escolhas das cenas originais.
// Encontrar a página concede o item, a entrada de Codex e a flag da página;
// reunir as 12 libera a conquista "paginas-de-tobias", a flag
// "paginas_todas" e o lugar secreto do álbum (SECRET_PLACE_ID).
// ---------------------------------------------------------------------------
export interface DiaryPage {
  n: number;
  /** Nó novo da página (cena onde a página é lida). */
  nodeId: string;
  /** Cena existente onde a página está escondida. */
  hostNodeId: string;
  itemId: string;
  codexId: string;
  title: string;
}

export const DIARY_PAGES: DiaryPage[] = [
  { n: 1, nodeId: "pagina_tobias_1", hostNodeId: "arquivo_busca", itemId: "pagina_tobias_1", codexId: "pagina-tobias-1", title: "Página I — Primeiro dia" },
  { n: 2, nodeId: "pagina_tobias_2", hostNodeId: "farol_base", itemId: "pagina_tobias_2", codexId: "pagina-tobias-2", title: "Página II — A luz para dentro" },
  { n: 3, nodeId: "c2_pagina_tobias_3", hostNodeId: "c2_sala", itemId: "pagina_tobias_3", codexId: "pagina-tobias-3", title: "Página III — A casa onde nasci" },
  { n: 4, nodeId: "c2_pagina_tobias_4", hostNodeId: "c2_capela", itemId: "pagina_tobias_4", codexId: "pagina-tobias-4", title: "Página IV — Três toques" },
  { n: 5, nodeId: "c3_pagina_tobias_5", hostNodeId: "c3_hub", itemId: "pagina_tobias_5", codexId: "pagina-tobias-5", title: "Página V — Meu nome no registro" },
  { n: 6, nodeId: "c3_pagina_tobias_6", hostNodeId: "c3_anselmo", itemId: "pagina_tobias_6", codexId: "pagina-tobias-6", title: "Página VI — O pai de Anselmo" },
  { n: 7, nodeId: "c4_pagina_tobias_7", hostNodeId: "c4_caverna", itemId: "pagina_tobias_7", codexId: "pagina-tobias-7", title: "Página VII — O elo em branco" },
  { n: 8, nodeId: "c4_pagina_tobias_8", hostNodeId: "c4_odete", itemId: "pagina_tobias_8", codexId: "pagina-tobias-8", title: "Página VIII — Uma dívida e meia" },
  { n: 9, nodeId: "c5_pagina_tobias_9", hostNodeId: "c5_casa_sala", itemId: "pagina_tobias_9", codexId: "pagina-tobias-9", title: "Página IX — O espelho" },
  { n: 10, nodeId: "c5_pagina_tobias_10", hostNodeId: "c5_mecanismo", itemId: "pagina_tobias_10", codexId: "pagina-tobias-10", title: "Página X — As quatro âncoras" },
  { n: 11, nodeId: "c6_pagina_tobias_11", hostNodeId: "c6_casa_tobias", itemId: "pagina_tobias_11", codexId: "pagina-tobias-11", title: "Página XI — A última noite marcada" },
  { n: 12, nodeId: "c6_pagina_tobias_12", hostNodeId: "c6_arquivo_nomes", itemId: "pagina_tobias_12", codexId: "pagina-tobias-12", title: "Página XII — O mapa" },
];

/** Página escondida numa cena, pelo id da cena hospedeira. */
export const DIARY_PAGE_BY_HOST: Record<string, DiaryPage> = (() => {
  const byHost: Record<string, DiaryPage> = {};
  for (const page of DIARY_PAGES) byHost[page.hostNodeId] = page;
  return byHost;
})();

// ---------------------------------------------------------------------------
// v9.0 — Contos da Vila: histórias curtas desbloqueáveis dos seis moradores,
// lidas fora das partidas (tela Contos), com os retratos em nanquim que já
// existem. Um conto libera quando o perfil já encontrou aquele morador em
// alguma partida (cena visitada com a voz dele); ler até o fim registra a
// entrada de Codex do conto, e os seis juntos liberam "contos-da-vila".
// ---------------------------------------------------------------------------
export interface NpcTale {
  id: string;
  /** Chave do retrato no cliente (PORTRAITS): "Silas", "Odete", … */
  npc: string;
  npcName: string;
  title: string;
  codexId: string;
  /** Requisito exibido enquanto bloqueado — sem spoiler do conteúdo. */
  unlockHint: string;
  paragraphs: string[];
}

export const NPC_TALES: NpcTale[] = [
  {
    id: "conto-silas",
    npc: "Silas",
    npcName: "Silas, o pescador",
    title: "A Rede de Silas",
    codexId: "conto-silas",
    unlockHint: "Encontre Silas no cais em alguma partida para liberar este conto.",
    paragraphs: [
      "A rede era do pai de Silas, que a herdou do pai dele, e já naquela época tinha mais remendos do que fio original. Silas a remenda todas as manhãs no cais, faça sol ou faça maré impossível, e quem pergunta por que ele não compra uma nova ouve sempre a mesma resposta: “Rede nova não conhece o fundo. Esta conhece.”",
      "Na noite em que a maré recuou além do possível pela primeira vez na vida dele — Silas tinha dezenove anos e pescava sozinho, contra a regra da vila —, a rede subiu pesada demais para peixe. Ele puxou mesmo assim, porque pescador puxa primeiro e pensa depois, e o que veio na rede não era um peixe: era uma mão. Não uma mão decepada: uma mão inteira, do tamanho de uma casa, ainda ligada a alguma coisa que continuava descendo para o escuro, e que segurava, com cuidado de quem devolve um objeto frágil, o barco dele.",
      "A mão pôs o barco direito na água — ele tinha virado com o peso — e soltou a rede devagar, fio por fio, como quem desamarra um presente ao contrário. Depois desceu. Silas não viu olho, não ouviu voz. Só sentiu, pela sola dos pés descalços, o fundo do mar dar um passo para trás.",
      "Ele voltou para o cais remando sem pressa, porque pressa é uma forma de olhar para trás. Em casa, queimou a roupa daquela noite, menos a rede. A rede ele lavou com sal grosso, secou ao sol por três dias e passou a remendar todas as manhãs — não para consertá-la. Para agradecer. “Coisa que te segura uma vez”, ele diz, “a gente segura de volta, nem que seja com linha e paciência.”",
      "É por isso que, quando a vila inteira foge da praia, Silas fica no cais. Não é coragem. É dívida antiga, paga em prestações de linha, uma manhã de cada vez.",
    ],
  },
  {
    id: "conto-odete",
    npc: "Odete",
    npcName: "Dona Odete",
    title: "O Caderninho de Odete",
    codexId: "conto-odete",
    unlockHint: "Encontre Dona Odete na pensão em alguma partida para liberar este conto.",
    paragraphs: [
      "O caderninho de Odete começou no inverno em que ela ficou viúva, aos trinta e um anos, com uma pensão vazia e uma vila que fingia não ter fome. Ela passou a anotar quem devia o quê — não por desconfiança: por memória. “A vila esquece o que dói”, ela diz. “Eu anoto para a dor não precisar se repetir.”",
      "A primeira linha do caderninho não é uma dívida. É um nome, escrito com a letra mais caprichada que Odete já fez: o de um hóspede que chegou numa noite de maré baixa, pagou adiantado com moedas que cheiravam a fundo de mar e pediu um quarto “de onde não se visse a água”. Ela deu o quarto do fundo, o único sem janela para a praia. De manhã, a cama estava feita, as moedas estavam sobre a travesseira — e não havia pegadas na poeira do corredor, nem sombra na parede onde o homem tinha passado a noite encostado, esperando o jantar.",
      "Odete serviu o café da manhã para uma mesa vazia, por educação, e depois escreveu a segunda linha do caderninho: “Não hospedar sem sal na soleira.” Desde então, toda soleira da pensão tem sua linha de sal, refeita a cada manhã, e todo hóspede é anotado: nome, motivo, mentiras prováveis. Ela não guarda rancor de ninguém. Guarda registro — que dura mais e pesa menos.",
      "Quem lê o caderninho hoje encontra quarenta anos de Porto Cinzento em letra miúda: favores sublinhados, mentiras com data, promessas com prazo. Na última página, há uma linha reservada, em branco, com um título já escrito: “Para a manhã depois da última noite.” Odete diz que vai saber o que escrever quando chegar lá. Ela sempre sabe.",
    ],
  },
  {
    id: "conto-ines",
    npc: "Inês",
    npcName: "Inês, a arquivista",
    title: "A Página de Inês",
    codexId: "conto-ines",
    unlockHint: "Encontre Inês no arquivo em alguma partida para liberar este conto.",
    paragraphs: [
      "Inês aprendeu o ofício com a tia-avó, que foi arquivista antes dela e lhe ensinou a regra principal do Arquivo dos Nomes: “A gente não lê o registro em voz alta. Nome lido em voz alta é nome entregue.” Aos dezesseis anos, catalogando sozinha numa noite de tempestade, Inês encontrou uma página fora do lugar — solta, entre dois volumes selados, escrita numa caligrafia que ela reconheceu antes de entender por quê: era a dela, mais velha.",
      "Na página, o nome dela vinha escrito duas vezes. A primeira entrada tinha data: a do seu nascimento, com a anotação “chegou com os olhos abertos, olhando para a porta”. A segunda não tinha data nenhuma. Tinha só uma palavra, na mesma caligrafia envelhecida: “pendente”.",
      "Inês fez o que qualquer arquivista faria: verificou o índice, conferiu as margens, cheirou a tinta — tinta de maré, a que não seca nunca — e devolveu a página ao lugar exato onde a encontrara, entre os dois volumes selados. Depois, no fim do expediente, pegou uma página em branco do registro, escreveu nela o próprio nome com a data daquele dia e arquivou na gaveta dos vivos. “Se o arquivo quer me catalogar”, disse em voz baixa, para as estantes, “que catalogue a versão de hoje. A outra que espere.”",
      "Desde então, Inês cataloga pessoas como livros — com carinho, precisão e a certeza de que alguns volumes se leem sozinhos à noite. E todas as manhãs, antes de abrir o arquivo, ela confere a gaveta dos vivos. A página dela continua lá. “Pendente”, ela pensa, “é só um nome que ainda está sendo escrito.”",
    ],
  },
  {
    id: "conto-marta",
    npc: "Marta",
    npcName: "Marta, a viúva",
    title: "O Canto de Marta",
    codexId: "conto-marta",
    unlockHint: "Encontre Marta na Rua das Redes em alguma partida para liberar este conto.",
    paragraphs: [
      "O canto do Culto da Maré Baixa não tem palavras: tem direções. Canta-se de costas para a vila e de frente para o escuro, e cada verso compra uma noite de peixes — e cobra outra coisa em troca. Marta aprendeu com a mãe, que aprendeu com a avó, que aprendeu com uma mulher que a vila só chama de “a primeira viúva”.",
      "Na noite em que o marido de Marta não voltou do mar, ela desceu à praia sozinha, virou-se de frente para a vila — ao contrário de tudo que lhe ensinaram — e cantou o canto de trás para frente, verso por verso, com a voz firme de quem não negocia: devolve. O mar não respondeu naquela noite. Maré nenhuma responde na hora; a maré responde em prestações.",
      "No dia seguinte, na porta da casa de Marta, na Rua das Redes, havia uma rede enrolada com cuidado, seca, remendada — a rede do marido, que o mar guardara por onze anos desde o naufrágio do pai dele. Dentro da rede, um amuleto de sal do tamanho de um punho, ainda quente. Marta entendeu o recado com a clareza das viúvas: o mar não devolve pessoas. Devolve pertences, recados e, de vez em quando, uma chance de cantar de novo — do jeito certo, ou do avesso, conforme a necessidade.",
      "É por isso que Marta espera quem chega na Rua das Redes sabendo o nome da pessoa antes dela dizer. Não é dom. É prática: quarenta anos cantando para a água ensinam a ouvir o que a água repete. E a água, em Porto Cinzento, repete nomes.",
    ],
  },
  {
    id: "conto-anselmo",
    npc: "Anselmo",
    npcName: "Anselmo, o sineiro",
    title: "A Cera de Anselmo",
    codexId: "conto-anselmo",
    unlockHint: "Encontre Anselmo na capela em alguma partida para liberar este conto.",
    paragraphs: [
      "Anselmo tinha nove anos quando ouviu o sino tocar sozinho pela primeira vez. Ele dormia no banco da capela, esperando o pai — sineiro antes dele — voltar de uma conversa com o mar que os adultos não explicavam. O sino tocou uma, duas, três vezes. Anselmo contou com os dedos, como o pai ensinara: três avisam. Depois, devagar, como quem respira fundo antes de chamar alguém, o sino tocou a quarta.",
      "O quarto toque não era mais alto que os outros. Era mais perto. Anselmo jura, até hoje, que o som não veio da torre: veio do banco ao lado dele, onde ninguém estava sentado, e tinha o formato exato do nome do pai. Ele não respondeu. Não por coragem — por sono de criança e por uma certeza que ele nunca soube explicar: quem responde, desce.",
      "O pai voltou ao amanhecer, seco e calado, e nunca contou onde estivera. Mas naquela manhã, antes de subir à torre, ele derreteu cera de vela num dedal e moldou dois tampões pequenos. “Para nós dois”, disse. “Sineiro que ouve o quarto toque duas vezes não aposenta: é aposentado.” Anselmo usa cera nos ouvidos desde então — para dormir, para tocar, para viver. Só tira para conversar sobre o clima, porque o clima, ele garante, é o único assunto que o sino não escuta.",
      "Cinquenta anos depois, Anselmo conta os toques como quem conta respirações. Três avisam. O quarto chama. E nos dias de nevoeiro, quando a cera está gasta e o mundo fica um pouco mais perto do que devia, ele ouve — baixinho, educado, paciente — o começo de um som que ele se recusa a terminar de ouvir.",
    ],
  },
  {
    id: "conto-livia",
    npc: "Lívia",
    npcName: "Lívia, a filha do pescador",
    title: "A Pergunta de Lívia",
    codexId: "conto-livia",
    unlockHint: "Encontre Lívia no cais em alguma partida para liberar este conto.",
    paragraphs: [
      "Lívia é a única pessoa de Porto Cinzento que fala de Tobias no presente. Não por teimosia: por método. “As pessoas somem no passado quando a gente conjuga errado”, ela diz, remendando a rede sem olhar para as mãos. “O tio Tobias está atrasado. Atrasado não é passado. Atrasado é futuro que ainda não chegou.”",
      "Numa tarde de maré baixa, Lívia desceu sozinha à lama exposta — contra a regra da vila, como o pai aos dezenove anos — e fez em voz alta a pergunta que os adultos passam a vida evitando: “Mar, onde é que o tio Tobias está?” A maré não respondeu com voz. A maré respondeu como responde tudo em Porto Cinzento: em prestações e por escrito.",
      "No dia seguinte, na lama diante da casa submersa onde Tobias nasceu, havia pegadas. Vinham da porta da casa em direção à vila — no sentido contrário ao de todas as pegadas que a maré já deixara, que sempre iam da vila para a água. Eram fundas, recentes e do tamanho exato dos pés de um homem que carrega uma lamparina. Terminavam no meio da lama, sem virar nem afundar: como se quem andava tivesse sido chamado para dentro de um minuto e obedecido no meio do passo.",
      "Lívia fotografou as pegadas com os olhos, que é a câmera da vila, e voltou para o cais antes da maré subir. Desde então, quando alguém diz que Tobias se foi, ela corrige com a paciência de quem remenda: “Ele está segurando uma coisa pesada, lá onde os minutos não passam. Quem segura uma coisa pesada não está perdido. Está ocupado.” E volta à rede, porque rede, como ela aprendeu com o pai, é como a vila segura de volta quem a segura.",
    ],
  },
];

// ---------------------------------------------------------------------------
// v9.0 — Nós das 12 páginas do diário de Tobias. Cada um é alcançado pela
// interação opcional nova da cena hospedeira (ver DIARY_PAGES) e devolve o
// jogador a ela. O texto e as escolhas das cenas originais não foram tocados.
// ---------------------------------------------------------------------------
Object.assign(NODES, {
  pagina_tobias_1: {
    id: "pagina_tobias_1",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Entre duas tábuas de maré, dobrada como quem se esconde, há uma página solta, escrita à mão com letra caprichada de homem jovem: “Primeiro dia. Cheguei a Pedra Negra com uma mala, um relógio de bolso e a certeza de que faroleiro é quem não tem para onde ir. A vila inteira veio ver a luz acender. Quando o facho girou, girou para dentro — para as casas, para os rostos. Anotei no relatório: defeito na lente. Não era defeito. Era costume.” No canto, um número romano: I. É a primeira página de um diário que alguém espalhou pela vila — ou que a vila espalhou por ele.",
    onEnter: { item: "pagina_tobias_1", codex: "pagina-tobias-1", flag: "pagina_tobias_1", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "arquivo_busca" },
    ],
  },
  pagina_tobias_2: {
    id: "pagina_tobias_2",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Atrás da caixa de ferramentas da base do farol, presa por um prego enferrujado, uma página amarelada: “A luz não ilumina o mar. Ilumina a vila, para que alguma coisa, do fundo, possa ver quem está acordado. Os faroleiros antigos sabiam: a gente não acende o farol para os navios. Acende para a costa parecer menor do que o olhar que a mede. Apaguei às três. Reacendi às três e um. Medo também é um tipo de vigília.” O número no canto: II.",
    onEnter: { item: "pagina_tobias_2", codex: "pagina-tobias-2", flag: "pagina_tobias_2", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "farol_base" },
    ],
  },
  c2_pagina_tobias_3: {
    id: "c2_pagina_tobias_3",
    scene: "casa",
    location: "Casa de Tobias — a sala",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Sob o relógio parado da sala, uma página dobrada em quatro, seca apesar da casa submersa: “Nasci na casa que hoje dorme embaixo do mar. Minha mãe pendurava as cortinas do lado de dentro das janelas que davam para a água, 'para a maré não aprender o caminho de volta'. Aprendi a ler nas tábuas de maré do meu pai. A primeira lição: o mar não sobe nem desce. Ele se aproxima e se afasta — como uma atenção.” Número no canto: III.",
    onEnter: { item: "pagina_tobias_3", codex: "pagina-tobias-3", flag: "pagina_tobias_3", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c2_sala" },
    ],
  },
  c2_pagina_tobias_4: {
    id: "c2_pagina_tobias_4",
    scene: "capela",
    location: "Capela submersa",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Enfiada entre as tábuas do banco da capela submersa, uma página que o sal não mordeu: “O sino tocou três vezes sem vento e sem mão. Anselmo jura que o quarto toque existe e chama pelo nome — e que é por isso que ele dorme com cera nos ouvidos: não por medo do som, mas por educação. 'Não se responde a quem chama de dentro da água', ele diz. Anselmo é o homem mais sensato desta costa. Que Deus nos ajude.” Número no canto: IV.",
    onEnter: { item: "pagina_tobias_4", codex: "pagina-tobias-4", flag: "pagina_tobias_4", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c2_capela" },
    ],
  },
  c3_pagina_tobias_5: {
    id: "c3_pagina_tobias_5",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Entre as fichas do catálogo, fora de ordem de propósito, uma página com um número romano no canto — V: “Desci ao Arquivo dos Nomes a convite de Inês — ninguém desce sem convite, nem o faroleiro. Vi meu nome no registro, com data. Não era a data da minha morte: era a data em que a maré ia chamar. Escrevi ao lado, a lápis, bem pequeno: 'estarei ocupado'. Inês fingiu não ver. Arquivistas fingem não ver as coisas mais importantes. É a forma deles de guardar.”",
    onEnter: { item: "pagina_tobias_5", codex: "pagina-tobias-5", flag: "pagina_tobias_5", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c3_hub" },
    ],
  },
  c3_pagina_tobias_6: {
    id: "c3_pagina_tobias_6",
    scene: "capela",
    location: "A capela",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Debaixo do dedal de cera de Anselmo, na capela, uma página dobrada com cheiro de vela: “Anselmo me contou, falando do clima como sempre, que o pai dele ouviu o quarto toque e desceu à praia de madrugada, descalço, com a rede no ombro — como quem vai trabalhar. Voltou três dias depois, seco, sem rede e sem sombra, e viveu mais quarenta anos sem nunca mais olhar o mar de frente. 'O sino não matou meu pai', disse Anselmo. 'Só chamou ele para um serviço. Ele foi. Voltou aposentado de um jeito que ninguém entende.'” Número no canto: VI.",
    onEnter: { item: "pagina_tobias_6", codex: "pagina-tobias-6", flag: "pagina_tobias_6", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c3_anselmo" },
    ],
  },
  c4_pagina_tobias_7: {
    id: "c4_pagina_tobias_7",
    scene: "caverna",
    location: "A caverna sob o farol",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Presa num elo da corrente, balançando devagar sobre o poço da lua, uma página seca: “Desci à caverna sob o farol com uma lamparina e uma corda, e encontrei as correntes: elos do tamanho de punhos, nomes gravados um a um — gerações de vigias que seguraram a maré pelo pulso. No fim da fileira, um elo em branco, ainda quente do forno. Entendi sem ninguém me dizer: a corrente não estava esperando um nome. Estava esperando uma mão. A minha servia.” Número no canto: VII.",
    onEnter: { item: "pagina_tobias_7", codex: "pagina-tobias-7", flag: "pagina_tobias_7", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c4_caverna" },
    ],
  },
  c4_pagina_tobias_8: {
    id: "c4_pagina_tobias_8",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Atrás do relógio da pensão que marca sempre a hora errada certa, uma página com um número romano — VIII: “Odete me emprestou dinheiro uma vez, em segredo, e anotou no caderninho: 'Tobias — uma dívida e meia'. A meia, ela explicou, era pelo café que eu nunca pagava. Devolvi tudo em peixes durante um inverno inteiro, e ela riscou a dívida com uma linha só, torta, de propósito: 'Para você lembrar que quitação também se anota'. Se um dia eu não voltar, é ela quem vai saber primeiro. Ela sempre sabe primeiro.”",
    onEnter: { item: "pagina_tobias_8", codex: "pagina-tobias-8", flag: "pagina_tobias_8", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c4_odete" },
    ],
  },
  c5_pagina_tobias_9: {
    id: "c5_pagina_tobias_9",
    scene: "casa",
    location: "A casa de Tobias",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Debaixo do relógio parado da casa de Tobias, exatamente onde a página dizia estar, uma folha seca sobre o mar de vidro: “Na casa onde nasci, debaixo do mar, o espelho continua pendurado — e reflete a sala como ela era, com a mesa posta e a lamparina acesa, como se a casa esperasse a família voltar para o jantar. Não toquei no espelho. Há portas que a gente atravessa uma vez só, e há espelhos que são portas que aprenderam a fingir. Deixei a página que faltava debaixo do relógio parado. Quem me procurar, procure direito.” Número no canto: IX. Você acabou de procurar direito.",
    onEnter: { item: "pagina_tobias_9", codex: "pagina-tobias-9", flag: "pagina_tobias_9", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c5_casa_sala" },
    ],
  },
  c5_pagina_tobias_10: {
    id: "c5_pagina_tobias_10",
    scene: "mecanismo",
    location: "O mecanismo do farol",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Engraxada e presa com um fio de cobre a uma engrenagem parada, uma página que escapou da ferrugem: “A máquina tem quatro âncoras e nenhuma é de ferro: um olhar que não pisca (o farol), um lugar que guarda (a cidade), um livro que nomeia (o arquivo) e um peso que segura (as correntes). Fui eu que juntei as peças, em quarenta anos de vigília, uma por noite. Se você está lendo isto, sobrinho, a máquina está quase pronta — e eu já estou a caminho do único lugar de onde um faroleiro não volta para o jantar: o intervalo entre um minuto e outro.” Número no canto: X.",
    onEnter: { item: "pagina_tobias_10", codex: "pagina-tobias-10", flag: "pagina_tobias_10", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c5_mecanismo" },
    ],
  },
  c6_pagina_tobias_11: {
    id: "c6_pagina_tobias_11",
    scene: "casa",
    location: "A casa de Tobias",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Sobre a mesa da casa de Tobias, pesada por uma concha, uma página que parece escrita ontem: “A última noite está marcada e eu não tenho medo — tenho pena. Pena da vila, que vai precisar segurar o minuto comigo ou no meu lugar. Pena de Lívia, que fala de mim no presente e vai ter razão por um tempo e depois não. E pena de quem vier depois: faroleiro não é quem acende a luz. É quem fica. Escrevi a carta. Que o mar a entregue com a data errada, como sempre — a data certa assustaria demais.” Número no canto: XI.",
    onEnter: { item: "pagina_tobias_11", codex: "pagina-tobias-11", flag: "pagina_tobias_11", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c6_casa_tobias" },
    ],
  },
  c6_pagina_tobias_12: {
    id: "c6_pagina_tobias_12",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 10,
    speaker: "Diário de Tobias",
    text: "Na última página do registro, depois de todos os nomes, há uma folha costurada à mão, com a letra de Tobias já tremida: “Última página, escrita para quem juntar as outras onze: o diário não era um diário. Era um mapa. Cada página marca um lugar onde eu escondi uma parte do que sabia, porque saber tudo de uma vez é o que enlouquece os vigias. Se você leu até aqui, sabe o bastante para ficar — e ficar é o verbo mais perigoso de Porto Cinzento. Guarde este diário no meu quarto, no farol, atrás da lente. E quando a maré baixar de verdade, desça à praia e não responda se chamarem o seu nome. Responda se chamarem o meu. — T.V.” Número no canto: XII. O diário está completo.",
    onEnter: { item: "pagina_tobias_12", codex: "pagina-tobias-12", flag: "pagina_tobias_12", knowledge: 1 },
    choices: [
      { label: "Guardar a página e voltar", minutes: 0, next: "c6_arquivo_nomes" },
    ],
  },
});

// ---------------------------------------------------------------------------
// v9.0 — Capítulo VII: "A Maré Baixa" (epílogo). Desbloqueia neste perfil
// depois de qualquer final do Capítulo VI e reage a esse final (variantes
// pela flag cap6_<final>) e ao que a vila lembra do jogador (flags mem_*).
// Um desfecho ("mare-baixa") fecha o diário. Nenhuma cena antiga foi tocada.
// ---------------------------------------------------------------------------
Object.assign(NODES, {
  c7_inicio: {
    id: "c7_inicio",
    scene: "praia",
    location: "Capítulo VII — A Maré Baixa",
    minutes: 20,
    text: "Depois da última noite, a maré fez o que nenhuma tábua previu: baixou. Baixou devagar, durante horas, como um animal velho deitando para dormir — e, ao baixar, devolveu a praia inteira: a lama lavada, as poças comuns refletindo um céu comum, a cidade antiga molhada e quieta, sem luzes nas janelas. Porto Cinzento acordou para o dia seguinte, {nome}. E o dia seguinte, em Porto Cinzento, é um lugar onde ninguém nunca esteve: todo mundo sabia viver esperando a última noite. Ninguém sabia viver depois dela.",
    variants: [
      {
        flag: "cap6_amanhecer-comum",
        text: "Você apagou a luz, e a luz ficou apagada. Depois da última noite, a maré baixou devagar, como um animal velho deitando para dormir, e devolveu a praia inteira: lama lavada, poças comuns, a cidade antiga quieta e sem luzes. O farol, escuro, parecia só uma torre — e era estranho como isso bastava. Porto Cinzento acordou comum, {nome}: sinos que só tocam com mão, relógios que andam, um mar que é só mar. O dia seguinte tinha chegado, e ninguém na vila sabia direito o que fazer com ele. Nem você.",
      },
      {
        flag: "cap6_novo-intervalo",
        text: "Tobias desceu para o jantar. Foi a primeira coisa que a vila soube do dia seguinte: o faroleiro, velho e bem-humorado, sentado na pensão como quem nunca saiu — e um peso novo e invisível nos seus ombros, {nome}, do tamanho exato de um minuto que não passa. Depois da última noite, a maré baixou devagar e devolveu a praia inteira. A vila fingia não saber quem segurava o intervalo agora. Você fingia junto. Era a forma local de carinho.",
      },
      {
        flag: "cap6_nome-ao-mar",
        text: "A vila acordou comum — quase. As pessoas chamam você e hesitam no meio do nome, como quem procura uma palavra numa gaveta que mudou de lugar: o mar ficou com o seu nome, e a vila inteira sente a falta dele sem saber dizer de quê. A maré baixou devagar depois da última noite e devolveu a praia inteira, lama lavada e céu comum. Porto Cinzento seguiu em frente, {nome} — seja lá como te chamam agora. O dia seguinte tinha chegado para todo mundo. Para você, ele chegou sem assinatura.",
      },
      {
        flag: "cap6_olho-que-nao-pisca",
        text: "Você olhou de volta, e o abismo piscou primeiro. Depois da última noite, a maré baixou devagar e devolveu a praia inteira — e você a viu com os olhos novos, os que pagam o preço: a escala das coisas, a respiração dos mares, o tamanho exato de uma pessoa. A vila acordou comum e dorme sem sussurros, sem saber que há um vigia novo na costa. Você desceu do farol ao amanhecer, {nome}, e Porto Cinzento te recebeu como recebe os faroleiros: com café, rede para remendar e nenhum pergunta. O dia seguinte tinha chegado.",
      },
    ],
    onEnter: { codex: "mare-baixa", achievement: "mare-baixa" },
    next: "c7_manha",
  },
  c7_manha: {
    id: "c7_manha",
    scene: "praia",
    location: "Porto Cinzento, na maré baixa",
    minutes: 15,
    text: "A vila se espalhava pela manhã de maré baixa como quem aprende uma casa nova: pescadores examinando o fundo exposto, crianças correndo onde ontem era mar, Odete na porta da pensão com o caderninho fechado — fechado, pela primeira vez em anos. Cada pessoa tinha uma última coisa para dizer, e o farol, no alto, esperava a sua última visita antes de o diário fechar. O dia é seu, {nome}. Gaste-o com quem segurou a vila com você.",
    choices: [
      { label: "Ir ao cais falar com Silas", minutes: 12, hint: "A rede, a dívida antiga e o barco.", next: "c7_silas" },
      { label: "Ir à pensão da Dona Odete", minutes: 12, hint: "Café, o caderninho e uma cama feita, se precisar.", next: "c7_odete", requiresHour: { from: 6, to: 23, reason: "Dona Odete já trancou a pensão por hoje (abre às 06:00)." } },
      { label: "Ir ao arquivo falar com Inês", minutes: 15, hint: "A última página do registro.", next: "c7_ines", requiresHour: { from: 6, to: 23, reason: "Inês fechou o arquivo por hoje (abre às 06:00)." } },
      { label: "Procurar Marta na Rua das Redes", minutes: 12, hint: "O canto, agora de frente para a vila.", next: "c7_marta", requiresHour: { from: 6, to: 23, reason: "Marta já se recolheu por hoje (volta às 06:00)." } },
      { label: "Conversar com Anselmo sobre o clima", minutes: 5, hint: "Cinco minutos. O sino descansa.", next: "c7_anselmo", requiresHour: { from: 5, to: 23, reason: "Anselmo já recolheu o sino por hoje (volta às 05:00)." } },
      { label: "Descer à cidade antiga na maré baixa", minutes: 20, hint: "As ruas expostas, sem luzes nas janelas.", next: "c7_cidade" },
      { label: "Ficar de vigília por três horas", minutes: 180, hint: "Passar o tempo olhando o mar comum. A vigília cobra como sempre: cansaço e dívida.", next: "c7_manha" },
      { label: "Subir ao farol e fechar o diário", minutes: 20, hint: "A última visita. Quando estiver pronto.", next: "c7_farol_porta" },
    ],
  },
  c7_silas: {
    id: "c7_silas",
    scene: "porto",
    location: "O cais",
    minutes: 12,
    speaker: "Silas, o pescador",
    text: "Silas remendava a rede no cais, com o mar baixo e comum batendo manso nos cascos. “A rede conhece o fundo”, disse ele, sem levantar os olhos. “Hoje de manhã o fundo era só fundo. Quase fiquei ofendido.” Ele riu, e o riso era uma coisa rara e inteira. “Você fez o que os vigias fazem, {nome}: ficou. O resto é conversa de quem nunca segurou nada pesado.”",
    variants: [
      {
        flag: "mem_confessou_silas",
        speaker: "Silas, o pescador",
        text: "Silas remendava a rede no cais, com o mar baixo e comum batendo manso nos cascos. “Sabe o que eu lembro de você, {nome}? Não é a última noite. É o dia em que você voltou aqui e contou a verdade sobre o recado. Mentir todo mundo mente; o mar mente toda hora. Confessar é que é raro.” Ele mordeu a linha e puxou o nó. “A rede aguentou outro inverno. A confiança também. Senta. Tem peixe e tem tempo — as duas coisas que esta vila quase esqueceu que existiam.”",
      },
      {
        flag: "mem_dobrou_mentira",
        speaker: "Silas, o pescador",
        text: "Silas remendava a rede no cais, e demorou a levantar os olhos para você. “O recado do Tobias”, disse ele, por fim. “Guardei ele aqui, ó” — bateu no peito — “como quem guarda um peixe bom. Um dia eu descubro sozinho se era verdade. Pescador sabe esperar a maré trazer as coisas.” Ele voltou à rede. “O mar baixou, {nome}. Uma hora tudo que está no fundo aparece. Tudo.” Não era uma ameaça. Era pior: era uma constatação de pescador.",
      },
      {
        flag: "mem_mentiu_silas",
        speaker: "Silas, o pescador",
        text: "Silas remendava a rede no cais, com o mar baixo batendo manso nos cascos. “O recado do seu tio me segurou em mais de uma noite ruim, {nome}”, disse ele. “Se era verdade ou não, o mar que decida. Ele baixou hoje — e não trouxe nada contra você.” Ele deu de ombros, com a sabedoria de quem já foi segurado por uma mão grande demais. “Tem coisa que a gente segura de volta sem perguntar o peso. Senta. Tem peixe.”",
      },
      {
        flag: "mem_ajudou_silas",
        speaker: "Silas, o pescador",
        text: "Silas remendava a rede no cais — a mesma rede, a de sempre — e apontou o barco com o queixo. “Risquei seu nome na madeira, do lado de dentro, onde a água não pega. Para o caso de você voltar pelo mar.” Ele sorriu debaixo da barba. “Quem remenda rede junto, {nome}, fica na rede. É a lei mais antiga do cais. A maré baixou, o céu está comum e tem peixe para o jantar. Fica para o jantar. Fica para o que vier.”",
      },
    ],
    choices: [
      { label: "Falar com Lívia no cais", minutes: 10, hint: "Ela fala de Tobias no presente — ou falava.", next: "c7_livia" },
      { label: "Voltar à vila na maré baixa", minutes: 10, next: "c7_manha" },
    ],
  },
  c7_livia: {
    id: "c7_livia",
    scene: "porto",
    location: "O cais",
    minutes: 10,
    speaker: "Lívia, a filha do pescador",
    text: "Lívia estava sentada na borda do cais, com os pés balançando sobre a lama exposta. “O mar está só… mar, hoje”, disse ela, com a decepção solene dos jovens. “Sem sussurro, sem pegada ao contrário. Chato.” Depois sorriu. “Chato é bom, né? A gente quase morreu de interessante.” Ela olhou para o farol. “O tio Tobias ia gostar do chato. Ele dizia que faroleiro bom é o que ninguém precisa lembrar.”",
    variants: [
      {
        flag: "mem_prometeu_livia",
        speaker: "Lívia, a filha do pescador",
        text: "Lívia estava na borda do cais, balançando os pés sobre a lama. “Você prometeu que, se um barco partisse, eu ia junto e ninguém ficava para trás”, disse ela. “Pois fique sabendo que eu anotei. Não num caderninho — na cabeça, que é onde as promessas moram.” O mar, baixo e comum, não levou barco nenhum. “Por enquanto, nenhum barco partiu. Então a promessa está de pé, {nome}. E eu também.” Ela sorriu. “Quando partir, eu levo a rede. E você.”",
      },
      {
        flag: "mem_guardou_eco_livia",
        speaker: "Lívia, a filha do pescador",
        text: "Lívia balançava os pés sobre a lama exposta, com o frasco do eco — vazio, lavado, comum — pendurado no pescoço como um amuleto. “Minha voz voltou inteira”, disse ela. “Sonhei com ela ontem: dizia meu nome uma vez só, do jeito certo, e acordava. Como gente.” Ela olhou o mar baixo. “O tio Tobias ainda está atrasado. Mas agora o atraso dele tem companhia: tem você, que sabe onde ele está. Isso muda o verbo, sabia? Não é mais 'sumiu'. É 'está segurando'. Igual à rede do pai.”",
      },
    ],
    choices: [
      { label: "Voltar à vila na maré baixa", minutes: 10, next: "c7_manha" },
    ],
  },
  c7_odete: {
    id: "c7_odete",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 12,
    speaker: "Dona Odete",
    text: "Odete serviu o café e, pela primeira vez desde que você chegou a Porto Cinzento, não abriu o caderninho. “Hoje eu não anoto”, disse ela, como quem anuncia um feriado. “Hoje eu só sirvo.” Os relógios da pensão marcavam horas diferentes, todas erradas, todas comuns. “A cama está feita, se precisar descansar antes de fechar o que veio fechar. E o sal continua na soleira. Hábito não é medo, {nome}. Hábito é memória com as mãos.”",
    variants: [
      {
        flag: "mem_confessou_odete",
        speaker: "Dona Odete",
        text: "Odete pôs o caderninho sobre a mesa, aberto na página do seu nome — a única linha riscada do livro inteiro. “Quarenta anos anotando esta vila, e só risquei uma linha”, disse ela. “A sua. Porque você voltou e contou.” Ela serviu o café com as duas mãos, cerimoniosa. “A cama está feita e o sal, na soleira. Hoje eu não anoto mais nada, {nome}. Hoje, pela primeira vez, eu só sirvo. Aproveita: é o prato mais raro da casa.”",
      },
      {
        flag: "mem_mentiu_odete",
        speaker: "Dona Odete",
        text: "Odete serviu o café e deixou o caderninho sobre a mesa, fechado, como uma pedra sobre um papel importante. “Seu nome continua sublinhado duas vezes”, disse ela, sem rancor, com a voz de quem lê uma tábua de maré. “Não apago. Mas também não aumento a tinta.” Ela empurrou a xícara na sua direção. “A vila acordou comum, e gente comum merece café quente, até as sublinhadas. Bebe. E se um dia quiser tirar o sublinhado, {nome}, você sabe o caminho: é o mesmo da ida, de peito aberto.”",
      },
      {
        flag: "mem_prometeu_acordar_odete",
        speaker: "Dona Odete",
        text: "“Você prometeu me acordar antes das 3h33”, disse Odete, servindo o café. “Pois eu acordei antes das 3h33 todos os dias desde então — sozinha, com raiva e com o café pronto. Promessa sua virou despertador, {nome}.” Mas ela sorria, e o caderninho estava fechado. “A última noite passou e eu estava acordada para ver. Valeu a promessa. A cama está feita, se precisar. E o sal fica na soleira: hábito é memória com as mãos.”",
      },
    ],
    choices: [
      {
        label: "Dormir na pensão em segurança",
        minutes: 360,
        hint: "Sono seguro de 6h, sob o teto da Dona Odete.",
        next: "c7_acorda_pensao",
        sleep: { hours: 6, quality: "seguro", place: "o quarto da pensão" },
      },
      { label: "Voltar à vila na maré baixa", minutes: 10, next: "c7_manha" },
    ],
  },
  c7_acorda_pensao: {
    id: "c7_acorda_pensao",
    scene: "pensao",
    location: "Pensão da Dona Odete",
    minutes: 10,
    text: "Você acordou com cheiro de café e um silêncio novo: o silêncio de uma vila que não está esperando nada. Nenhum relógio marcava 3h33. Odete, da porta, resumiu o milagre com a voz de quem comenta o clima: “Dormiu, a maré ficou baixa e o mundo não acabou. Anota aí, {nome}: isso é um dia comum. A gente vai ter que se acostumar.”",
    next: "c7_manha",
  },
  c7_ines: {
    id: "c7_ines",
    scene: "arquivo",
    location: "Arquivo da vila",
    minutes: 15,
    speaker: "Inês, a arquivista",
    text: "Inês catalogava a manhã como quem cataloga um ano inteiro: tábuas novas, um volume fino intitulado “Depois”, e o registro gigante fechado com uma fita comum, de papelaria. “Acabou a tinta de maré”, disse ela. “Secou durante a noite. Quarenta anos escrevendo sozinho, e o registro aposentou.” Ela girou a chave do Arquivo dos Nomes entre os dedos. “Quer ver a última página antes de eu trancar? Arquivista não lê em voz alta. Mas olhar, olhar pode.”",
    variants: [
      {
        flag: "mem_quebrou_promessa",
        speaker: "Inês, a arquivista",
        text: "Inês catalogava a manhã num volume fino intitulado “Depois”. Ao te ver, ela abriu o índice na página da sua promessa quebrada — data, hora, testemunha: o próprio arquivo. “Continua catalogado”, disse ela. “O arquivo registra; eu, pessoalmente, decido o que fazer com o registro.” Ela fechou o índice devagar. “E eu decidi que você salvou a vila com a boca que quebrou a promessa, {nome}. As duas coisas são verdade. Arquivo bom guarda as duas. Quer ver a última página do registro? Olhar pode. Ler em voz alta, nunca mais.”",
      },
      {
        flag: "mem_prometeu_ines",
        speaker: "Inês, a arquivista",
        text: "Inês tirou da gaveta dos vivos uma página guardada com cuidado de relíquia: a sua promessa, catalogada sem ser lida. “Continua aqui”, disse ela. “Sem data de vencimento. Promessa cumprida vira documento permanente.” O registro gigante estava fechado com uma fita comum, a tinta de maré seca para sempre. “Quer ver a última página antes de eu trancar o Arquivo dos Nomes, {nome}? Você ganhou esse direito do jeito mais difícil: não lendo.”",
      },
      {
        flag: "catalogou",
        speaker: "Inês, a arquivista",
        text: "“Suas mãos aprenderam o ofício”, disse Inês, empilhando tábuas com a precisão de quem mede o mundo em centímetros de papel. “Algumas gavetas têm opinião melhor desde que você catalogou comigo.” O registro gigante estava fechado, a tinta de maré seca. “Vou trancar o Arquivo dos Nomes hoje, {nome}. Antes, a última página — para quem já sabe guardar um livro sem abri-lo no meio da noite.”",
      },
    ],
    choices: [
      { label: "Descer e ver a última página do registro", minutes: 15, hint: "Olhar pode. Ler em voz alta, nunca.", next: "c7_registro", hideIfFlag: "c7_viu_registro", effects: { flag: "c7_viu_registro" } },
      { label: "Voltar à vila na maré baixa", minutes: 12, next: "c7_manha" },
    ],
  },
  c7_registro: {
    id: "c7_registro",
    scene: "nomes",
    location: "O Arquivo dos Nomes",
    minutes: 15,
    text: "A última página do registro não tinha nomes. Tinha uma única linha, escrita na caligrafia de todos os arquivistas ao mesmo tempo — ou na de nenhum: “A partir de hoje, os nomes voltam a ser escritos a lápis, pelos donos.” Abaixo, em branco, o espaço de séculos de páginas que não seriam mais necessárias. Inês trancou o salão com um clique comum, de chave comum. “O arquivo continua existindo”, disse ela, subindo. “Só mudou de função: agora ele guarda o que passou. Como um museu. Como uma rede remendada.”",
    choices: [
      { label: "Voltar à vila na maré baixa", minutes: 12, next: "c7_manha" },
    ],
  },
  c7_marta: {
    id: "c7_marta",
    scene: "porto",
    location: "Rua das Redes",
    minutes: 12,
    speaker: "Marta, a viúva",
    text: "Marta estava na Rua das Redes com o amuleto de sal na mão aberta, olhando-o como quem olha uma ferramenta aposentada. “O culto se reuniu de manhã”, disse ela. “Sem canto. Só conversa e café — a coisa mais estranha que já fizemos.” Ela fechou a mão sobre o amuleto. “A maré baixou, {nome}, e não levou nada que a gente não quisesse dar. Pela primeira vez, a conta fechou.”",
    variants: [
      {
        flag: "mem_cantou_ao_contrario",
        speaker: "Marta, a viúva",
        text: "Marta ensinava o canto ao contrário a duas viúvas novas, ali na Rua das Redes, de frente para a vila e de costas para ninguém. “Cada verso lembra à maré o caminho de volta”, dizia ela, “e a maré, educada, foi.” Ao te ver, ela interrompeu a lição com um aceno. “Este aqui cantou o avesso com a gente, {nome} à parte — a maré ouviu a sua voz no coro. Quando uma voz entra no coro ao contrário, ela fica guardada do lado certo. Você está guardado, ouviu? Agora some, que a aula continua.”",
      },
      {
        flag: "mem_aceitou_amuleto",
        speaker: "Marta, a viúva",
        text: "“O amuleto que eu te dei”, disse Marta, na porta da Rua das Redes. “Considere o acordo cumprido — dos dois lados.” Ela tocou o próprio amuleto, gêmeo do seu. “O culto cantou de costas para a vila a vida inteira, negociando. Hoje cantamos de frente, sem negociar nada. Só para a vila ouvir que a gente também sabe cantar para dentro. Você fez parte disso, {nome}, no dia em que aceitou um presente sem perguntar o preço. Guarde o amuleto. Não pelo mar. Pela memória.”",
      },
      {
        flag: "mem_recusou_marta",
        speaker: "Marta, a viúva",
        text: "Marta te viu na Rua das Redes e manteve a distância de sempre — a distância exata de quem lembra. “Você recusou meu presente uma vez”, disse ela, sem subir a voz. “A vila inteira recusou coisas por medo, durante séculos. Você só foi o único honesto sobre isso.” Ela olhou o mar baixo. “A maré baixou mesmo assim, {nome}. O mar não guarda a sua recusa; guardo eu, e guardo sem rancor: distância também é uma forma de respeito. Ande pela rua. Ela é sua também.”",
      },
    ],
    choices: [
      { label: "Voltar à vila na maré baixa", minutes: 10, next: "c7_manha" },
    ],
  },
  c7_anselmo: {
    id: "c7_anselmo",
    scene: "capela",
    location: "A capela",
    minutes: 10,
    speaker: "Anselmo, o sineiro",
    text: "Anselmo estava no degrau da capela, sem cera nos ouvidos — você nunca tinha visto as orelhas dele. “Tempo de maré baixa”, disse ele, falando do clima como sempre. “Vento comum, nuvem comum, sino quieto. Toquei três vezes de manhã, com a mão, só para lembrar a corda de quem manda.” Ele sorriu com todos os dentes que restavam. “Cinquenta anos contando até três, {nome}. Hoje eu contei até três e parei porque quis. É diferente. É muito diferente.”",
    variants: [
      {
        flag: "mem_conversou_clima_anselmo",
        speaker: "Anselmo, o sineiro",
        text: "“Tempo de maré baixa”, disse Anselmo, do degrau da capela, falando do clima com a solenidade de um tratado. “Vento comum, nuvem comum. E o sino…” Ele fez uma pausa de sineiro, contando por dentro. “O sino está quieto desde a última noite, e eu tirei a cera dos ouvidos para ouvir o quieto. É um som bonito, o quieto. Você, que conversou de clima comigo quando ninguém tinha tempo para clima, {nome}, entende: três toques avisavam. Este silêncio, aqui, é o quarto som — e ele não chama ninguém. Ele despede.”",
      },
    ],
    choices: [
      { label: "Voltar à vila na maré baixa", minutes: 10, next: "c7_manha" },
    ],
  },
  c7_cidade: {
    id: "c7_cidade",
    scene: "cidade",
    location: "A cidade antiga, na maré baixa",
    minutes: 20,
    text: "A cidade antiga estava exposta à luz comum do dia: ruas de lama lavada, casas com cortinas apodrecidas, a capela de torre fina pingando água salgada. Nenhuma luz nas janelas. Nenhuma pegada funda demais. Era, pela primeira vez em dois séculos, só uma ruína bonita — o tipo de lugar que um dia vai virar passeio de domingo, com crianças correndo onde a atenção um dia mediu a costa. Na porta da casa de Tobias, alguém — Lívia, provavelmente — tinha deixado uma concha. Você a deixou lá. Nem tudo que a maré devolve precisa ser recolhido.",
    choices: [
      { label: "Voltar à vila na maré baixa", minutes: 15, next: "c7_manha" },
    ],
  },
  c7_farol_porta: {
    id: "c7_farol_porta",
    scene: "farol",
    location: "Farol de Pedra Negra",
    minutes: 20,
    text: "A porta do farol estava aberta, e a escada recebia luz de dia comum pelas frestas — poeira dançando onde antes só havia vigília. O farol não parecia menor: parecia descansado, como um vigia no fim do turno mais longo da costa. Você subiu devagar, contando os degraus sem precisar, porque contar degraus, agora, era só uma forma de oração que ninguém mais era obrigado a rezar.",
    next: "c7_escada",
  },
  c7_escada: {
    id: "c7_escada",
    scene: "farol",
    location: "A escada do farol",
    minutes: 15,
    text: "As inscrições da escada estavam quietas: nomes, datas, avisos de faroleiros mortos, todos imóveis sob a luz do dia, como tinta de verdade. No degrau 34 — o degrau que nunca existiu direito — havia um risco novo, fino, feito recentemente por dentro do minuto: uma linha só, torta de propósito, como a linha de quitação de um caderninho. Você passou o dedo sobre ela. Estava fria. Estava fechada. Estava, enfim, só na parede.",
    next: "c7_lente",
  },
  c7_lente: {
    id: "c7_lente",
    scene: "lente",
    location: "A sala da lente",
    minutes: 15,
    text: "A sala da lente cheirava a óleo, sal e papel velho. Atrás da lente, a porta estreita do quarto do faroleiro estava entreaberta: cama feita, relógio de bolso parado sobre a mesa, prateleiras com quarenta anos de vigília catalogados em cadernos comuns. Sobre a mesa, um espaço vazio do tamanho exato de um diário. O farol inteiro parecia prender a respiração — não de medo. De expectativa boa, a de quem espera uma coisa ser guardada no lugar certo.",
    variants: [
      {
        flag: "paginas_todas",
        text: "A sala da lente cheirava a óleo, sal e papel velho. Atrás da lente, a porta do quarto de Tobias estava aberta: cama feita, relógio de bolso parado, e sobre a mesa um espaço vazio do tamanho exato de um diário — do diário que você recompôs, página por página, cais a arquivo, caverna a registro, {nome}. Doze páginas. A Página XII dizia onde guardá-lo. O farol inteiro parecia prender a respiração, de expectativa boa: a de quem espera uma coisa voltar para o lugar certo depois de quarenta anos espalhada pela vila.",
      },
    ],
    choices: [
      { label: "Guardar o diário recomposto no quarto de Tobias", minutes: 10, hint: "As 12 páginas, enfim juntas — como a Página XII pediu.", next: "c7_pagina_final", requiresFlag: "paginas_todas" },
      { label: "Descer do farol e fechar o dia", minutes: 15, hint: "A maré baixa espera lá embaixo, comum e paciente.", next: "c7_praia_final" },
    ],
  },
  c7_pagina_final: {
    id: "c7_pagina_final",
    scene: "lente",
    location: "O quarto de Tobias, no farol",
    minutes: 10,
    text: "Você pôs o diário recomposto sobre a mesa do quarto de Tobias, página I por cima, como quem devolve um livro à estante certa depois de um século de empréstimo. O relógio de bolso, parado há anos no mesmo minuto, fez um som pequeno e definitivo — um tique só — e parou de verdade, descansado. Não houve luz, nem voz, nem toque de sino. Houve só uma casa em ordem. Era o bastante. Era, você percebeu descendo a escada, exatamente o bastante: o terror de Porto Cinzento sempre coube num quarto arrumado, numa rede remendada e num caderninho fechado.",
    next: "c7_praia_final",
  },
  c7_praia_final: {
    id: "c7_praia_final",
    scene: "praia",
    location: "A praia, ao entardecer",
    minutes: 15,
    text: "Ao entardecer, a maré começou a voltar — devagar, comum, sem sussurrar nome nenhum. A vila inteira estava na praia para ver a água subir como quem vê um vizinho antigo chegar de viagem: com respeito, com distância e com o jantar já no fogo. Silas, Odete, Inês, Marta, Anselmo e Lívia. E você, {nome}, no meio deles, sem relógio marcando 3h33 em lugar nenhum do mundo.",
    variants: [
      {
        flag: "cap6_novo-intervalo",
        text: "Ao entardecer, a maré começou a voltar — devagar, comum, sem sussurrar nome nenhum. Tobias estava na praia com a vila inteira, de mãos nos bolsos, olhando a água subir como quem confere um trabalho bem feito. Ele te viu e levantou dois dedos, num cumprimento de faroleiro. O minuto que você segura pesou um instante — e depois pesou menos, como uma rede quando outra mão pega a outra ponta. A vila não sabe. Você sabe. Tobias sabe. É gente suficiente para segurar um minuto.",
      },
      {
        flag: "cap6_nome-ao-mar",
        text: "Ao entardecer, a maré começou a voltar — devagar, comum. E, na primeira onda que tocou a areia, a água escreveu uma palavra com espuma, do jeito que a maré escreve quando quer ser lida uma vez só: o seu nome. A vila viu. Lívia leu em voz alta, porque Lívia lê tudo em voz alta. O mar não devolveu o nome — emprestou, por uma maré, para a vila dizer. E a vila disse, inteira, ao mesmo tempo, como um coro que finalmente canta de frente: o seu nome, certo, completo. Depois a onda apagou a espuma. Não precisava mais: a vila tinha decorado.",
      },
      {
        flag: "cap6_olho-que-nao-pisca",
        text: "Ao entardecer, a maré começou a voltar — devagar, comum, sem sussurrar nome nenhum. Você viu a primeira onda chegar com os olhos que pagam o preço, e viu também, por baixo dela, a escala imensa das coisas se afastando da costa como uma respiração que se solta. A vila estava inteira na praia, sem saber de nada disso, com o jantar no fogo e o sino quieto. Você ficou entre eles e o mar, sem fazer alarde. Vigia boa, como Tobias ensinou sem nunca dizer, é a que ninguém precisa lembrar.",
      },
      {
        flag: "cap6_amanhecer-comum",
        text: "Ao entardecer, a maré começou a voltar — devagar, comum, sem sussurrar nome nenhum. O farol, escuro atrás da vila, era só uma torre bonita contra o céu, e ninguém olhou para ele duas vezes. Silas fez café numa fogueirinha de praia. Anselmo contou até três por hábito e riu de si mesmo. Era isso, então: o mundo comum, devolvido. A coisa mais estranha que Porto Cinzento já viu foi uma tarde sem nada estranho — e a vila inteira ficou para ver até o fim.",
      },
    ],
    next: "c7_final",
  },
  c7_final: {
    id: "c7_final",
    scene: "hero",
    location: "Porto Cinzento, depois",
    minutes: 10,
    text: "A maré subiu e desceu, e subiu e desceu, nos dias que vieram — maré comum, de tábua comum, que não sussurra nomes nem guarda cidades. Porto Cinzento continuou onde sempre esteve, fora dos mapas recentes, com as casas inclinadas como quem escuta — agora, escutando só o vento. E você, {nome}, ficou o tempo que tinha de ficar, que é a única medida que a vila respeita. O diário está fechado. O caderninho está fechado. O registro está fechado. A rede está remendada. E se um dia, numa noite sem lua, a água disser alguma coisa parecida com um nome, a vila inteira já sabe o que fazer: não responder. Responder, só se chamarem pelo nome de quem segurou o minuto — e mesmo assim, só depois do café.",
    ending: {
      id: "mare-baixa",
      title: "Final — A Maré Baixa",
      subtitle: "A maré baixou. A vila ficou. Você também.",
    },
  },
});
