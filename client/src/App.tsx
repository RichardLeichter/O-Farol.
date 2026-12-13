import "@fontsource/cinzel/700.css";
import "@fontsource/cinzel/900.css";
import "@fontsource/crimson-pro/400.css";
import "@fontsource/crimson-pro/600.css";
import "@fontsource/crimson-pro/400-italic.css";
import {
Component,
useCallback,
useEffect,
useMemo,
useRef,
useState,
type CSSProperties,
type MouseEvent,
type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
AlertTriangle,
ArrowLeft,
BedDouble,
BookOpen,
Brain,
Bug,
Check,
ChevronDown,
Clock,
Copy,
Download,
Eye,
FolderOpen,
History,
Home,
Images,
KeyRound,
Lock,
Map as MapIcon,
Maximize2,
Minimize2,
Moon,
Music,
Pause,
Pencil,
Play,
RotateCcw,
Route,
Save,
ScrollText,
Settings as SettingsIcon,
Share2,
Shield,
Sparkles,
Trash2,
Trophy,
Upload,
UserPlus,
Users,
Volume2,
VolumeX,
Waves,
X,
} from "lucide-react";
import { bytesToBase64, setFailureNoticeText } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields";
import type { Actions } from "./api";
import { api, type ApiResponse } from "./api";
import {
ACHIEVEMENTS,
ACHIEVEMENT_HINTS,
chapterPending,
CODEX_HINTS,
ENDING_HINTS,
PAGE_HINTS,
PLACE_HINTS,
PLATINUM_ACHIEVEMENT,
PLATINUM_ACHIEVEMENT_ID,
platinumCounts,
RITUAL_HINTS,
TALE_HINTS,
CAP1_ENDING_IDS,
CAP2_ENDING_IDS,
CAP2_START_NODE,
CAP3_ENDING_IDS,
CAP3_START_NODE,
CAP4_ENDING_IDS,
CAP4_START_NODE,
CAP5_ENDING_IDS,
CAP5_START_NODE,
CAP6_ENDING_IDS,
CAP6_START_NODE,
CAP7_ENDING_IDS,
CAP7_START_NODE,
CHAPTERS,
CLUES,
CLUE_DETAILS,
DECISION_META,
CODEX,
DIARY_PAGE_BY_HOST,
DIARY_PAGES,
DREAM_NODES,
FACTIONS,
ITEMS,
MADNESS_ENDING_ID,
MEMORIES,
NODES,
NPC_BRIDGE_LINES,
NPC_MENU_BY_NODE,
NPC_NIGHT_GREETINGS,
NPC_REVISIT_GREETINGS,
NPC_TALES,
NPC_TOPIC_REVISIT,
PERIOD_REVISIT_LINES,
PLACES,
REVISIT_TEXTS,
VIGIL_TEXTS,
WALK_TEXTS,
CHAPTER_OUTCOME_IDS,
DEFINITIVE_ENDING_IDS,
SECRET_ENDING_IDS,
endingWing,
chapterFloorFromSignals,
currentChapterFromState,
explicitReturnChapter,
hasExplicitChapterReturn,
isExplicitChapterReturnActive,
isNgPlusRun,
ngPlusCarryFlags,
ngPlusNextChapter,
ngPlusRecoveryChapter,
ngPlusSequentialFrontier,
unlockedFloorFromState,
EXPLICIT_RETURN_FLAG_PREFIX,
INTERLUDE_TOBIAS,
INTERLUDE_TOBIAS_START,
INTERLUDE_CLOSINGS,
NPC_BROKEN_GREETINGS,
NPC_NGPLUS_ECHOES,
LUCIDITY_DISTORTION_LINES,
rotatingText,
placeForNode,
RITUALS,
SECRET_PLACE_ID,
TRAVEL_HUBS,
SLEEP_EVENTS,
START_NODE,
TOTAL_ENDINGS,
type Choice,
type Effects,
type NpcTale,
type Ritual,
type StoryNode,
type Faction,
type SceneKey,
type SleepQuality,
type TideHint,
} from "./story";
// v9.7: placas em nanquim otimizadas (1280w) + variante leve (768w) para
// celular e cartões; cada lugar tem a sua placa original, sem repetição.
import menuHero from "./assets/menu-hero.webp";
import menuHero768 from "./assets/menu-hero-768.webp";
// v10.1: placa do Mapa de Porto Cinzento (arte aprovada pelo criador),
// otimizada como as demais placas: 1280w + 768w, carregamento preguiçoso.
import mapaPortoCinzento from "./assets/mapa-porto-cinzento.webp";
import mapaPortoCinzento768 from "./assets/mapa-porto-cinzento-768.webp";
import emblemaFarol from "./assets/emblema-farol.webp";
import emblemaFarol192 from "./assets/emblema-farol-192.webp";
import platinaVigiliaCompleta from "./assets/platina-vigilia-completa.webp";
import platinaVigiliaCompleta540 from "./assets/platina-vigilia-completa-540.webp";
import cenaPorto from "./assets/cena-porto.webp";
import cenaPorto768 from "./assets/cena-porto-768.webp";
import cenaArquivo from "./assets/cena-arquivo.webp";
import cenaArquivo768 from "./assets/cena-arquivo-768.webp";
import cenaAbismo from "./assets/cena-abismo.webp";
import cenaAbismo768 from "./assets/cena-abismo-768.webp";
import cenaCidade from "./assets/cena-cidade.webp";
import cenaCidade768 from "./assets/cena-cidade-768.webp";
import cenaCasa from "./assets/cena-casa.webp";
import cenaCasa768 from "./assets/cena-casa-768.webp";
import cenaFarol from "./assets/cena-farol.webp";
import cenaFarol768 from "./assets/cena-farol-768.webp";
import cenaPensao from "./assets/cena-pensao.webp";
import cenaPensao768 from "./assets/cena-pensao-768.webp";
import cenaCapela from "./assets/cena-capela.webp";
import cenaCapela768 from "./assets/cena-capela-768.webp";
import cenaPraia from "./assets/cena-praia.webp";
import cenaPraia768 from "./assets/cena-praia-768.webp";
import cenaLente from "./assets/cena-lente.webp";
import cenaLente768 from "./assets/cena-lente-768.webp";
import cenaNomes from "./assets/cena-nomes.webp";
import cenaNomes768 from "./assets/cena-nomes-768.webp";
import cenaMareAlta from "./assets/cena-mare-alta.webp";
import cenaMareAlta768 from "./assets/cena-mare-alta-768.webp";
import cenaCaverna from "./assets/cena-caverna.webp";
import cenaCaverna768 from "./assets/cena-caverna-768.webp";
import cenaBarco from "./assets/cena-barco.webp";
import cenaBarco768 from "./assets/cena-barco-768.webp";
import cenaMareParada from "./assets/cena-mare-parada.webp";
import cenaMareParada768 from "./assets/cena-mare-parada-768.webp";
import cenaMecanismo from "./assets/cena-mecanismo.webp";
import cenaMecanismo768 from "./assets/cena-mecanismo-768.webp";
import cenaRuaFinal from "./assets/cena-rua-final.webp";
import cenaRuaFinal768 from "./assets/cena-rua-final-768.webp";
import cenaOlhoFinal from "./assets/cena-olho-final.webp";
import cenaOlhoFinal768 from "./assets/cena-olho-final-768.webp";
import cenaRuaRedes from "./assets/cena-rua-redes.webp";
import cenaRuaRedes768 from "./assets/cena-rua-redes-768.webp";
import cenaCaisVidro from "./assets/cena-cais-vidro.webp";
import cenaCaisVidro768 from "./assets/cena-cais-vidro-768.webp";
import cenaAmanhecer from "./assets/cena-amanhecer.webp";
import cenaAmanhecer768 from "./assets/cena-amanhecer-768.webp";
import cenaVilaNoite from "./assets/cena-vila-noite.webp";
import cenaVilaNoite768 from "./assets/cena-vila-noite-768.webp";
import cenaEscadaFarol from "./assets/cena-escada-farol.webp";
import cenaEscadaFarol768 from "./assets/cena-escada-farol-768.webp";
import cenaTrilhaFarol from "./assets/cena-trilha-farol.webp";
import cenaTrilhaFarol768 from "./assets/cena-trilha-farol-768.webp";
import cenaPracaVidro from "./assets/cena-praca-vidro.webp";
import cenaPracaVidro768 from "./assets/cena-praca-vidro-768.webp";
import cenaVidroRachado from "./assets/cena-vidro-rachado.webp";
import cenaVidroRachado768 from "./assets/cena-vidro-rachado-768.webp";
import cenaPraiaExposta from "./assets/cena-praia-exposta.webp";
import cenaPraiaExposta768 from "./assets/cena-praia-exposta-768.webp";
import cenaCapelaSubmersa from "./assets/cena-capela-submersa.webp";
import cenaCapelaSubmersa768 from "./assets/cena-capela-submersa-768.webp";
import cenaRuaEcos from "./assets/cena-rua-ecos.webp";
import cenaRuaEcos768 from "./assets/cena-rua-ecos-768.webp";
import cenaPensaoInterior from "./assets/cena-pensao-interior.webp";
import cenaPensaoInterior768 from "./assets/cena-pensao-interior-768.webp";
import cenaQuartoTobias from "./assets/cena-quarto-tobias.webp";
import cenaQuartoTobias768 from "./assets/cena-quarto-tobias-768.webp";
import cenaSonho from "./assets/cena-sonho.webp";
import cenaSonho768 from "./assets/cena-sonho-768.webp";
import cenaIntervalo from "./assets/cena-intervalo.webp";
import cenaIntervalo768 from "./assets/cena-intervalo-768.webp";
import cenaLoucura from "./assets/cena-loucura.webp";
import cenaLoucura768 from "./assets/cena-loucura-768.webp";
// v10.0: placas novas do mega update (interlúdio, maré baixa definitiva e
// os dois finais secretos), otimizadas como as da v9.7.
import cenaCartaTobias from "./assets/cena-carta-tobias.webp";
import cenaCartaTobias768 from "./assets/cena-carta-tobias-768.webp";
import cenaMareBaixaFinal from "./assets/cena-mare-baixa-final.webp";
import cenaMareBaixaFinal768 from "./assets/cena-mare-baixa-final-768.webp";
import cenaSegredoNome from "./assets/cena-segredo-nome.webp";
import cenaSegredoNome768 from "./assets/cena-segredo-nome-768.webp";
import cenaSegredoPiscou from "./assets/cena-segredo-piscou.webp";
import cenaSegredoPiscou768 from "./assets/cena-segredo-piscou-768.webp";
// v10.0 rodada de arte: placa própria de cada final definitivo e
// variantes noturnas dos lugares mais visitados à noite (mesmo pipeline
// de otimização da v9.7: 1280w + 768w).
import cenaFinalAmanhecerComum from "./assets/cena-final-amanhecer-comum.webp";
import cenaFinalAmanhecerComum768 from "./assets/cena-final-amanhecer-comum-768.webp";
import cenaFinalNovoIntervalo from "./assets/cena-final-novo-intervalo.webp";
import cenaFinalNovoIntervalo768 from "./assets/cena-final-novo-intervalo-768.webp";
import cenaFinalNomeAoMar from "./assets/cena-final-nome-ao-mar.webp";
import cenaFinalNomeAoMar768 from "./assets/cena-final-nome-ao-mar-768.webp";
import cenaFinalOlho from "./assets/cena-final-olho.webp";
import cenaFinalOlho768 from "./assets/cena-final-olho-768.webp";
import cenaFinalLoucuraVigilia from "./assets/cena-final-loucura-vigilia.webp";
import cenaFinalLoucuraVigilia768 from "./assets/cena-final-loucura-vigilia-768.webp";
import cenaPortoNoite from "./assets/cena-porto-noite.webp";
import cenaPortoNoite768 from "./assets/cena-porto-noite-768.webp";
import cenaRuaRedesNoite from "./assets/cena-rua-redes-noite.webp";
import cenaRuaRedesNoite768 from "./assets/cena-rua-redes-noite-768.webp";
import cenaPraiaNoite from "./assets/cena-praia-noite.webp";
import cenaPraiaNoite768 from "./assets/cena-praia-noite-768.webp";
import cenaFarolNoite from "./assets/cena-farol-noite.webp";
import cenaFarolNoite768 from "./assets/cena-farol-noite-768.webp";
import cenaPensaoNoite from "./assets/cena-pensao-noite.webp";
import cenaPensaoNoite768 from "./assets/cena-pensao-noite-768.webp";
import cenaCapelaNoite from "./assets/cena-capela-noite.webp";
import cenaCapelaNoite768 from "./assets/cena-capela-noite-768.webp";
import retratoSilasNeutra from "./assets/retrato-silas-neutra.webp";
import retratoSilasNeutra320 from "./assets/retrato-silas-neutra-320.webp";
import retratoSilasTensa from "./assets/retrato-silas-tensa.webp";
import retratoSilasTensa320 from "./assets/retrato-silas-tensa-320.webp";
import retratoSilasEstranha from "./assets/retrato-silas-estranha.webp";
import retratoSilasEstranha320 from "./assets/retrato-silas-estranha-320.webp";
import retratoSilasExausta from "./assets/retrato-silas-exausta.webp";
import retratoSilasExausta320 from "./assets/retrato-silas-exausta-320.webp";
import retratoOdeteNeutra from "./assets/retrato-odete-neutra.webp";
import retratoOdeteNeutra320 from "./assets/retrato-odete-neutra-320.webp";
import retratoOdeteTensa from "./assets/retrato-odete-tensa.webp";
import retratoOdeteTensa320 from "./assets/retrato-odete-tensa-320.webp";
import retratoOdeteEstranha from "./assets/retrato-odete-estranha.webp";
import retratoOdeteEstranha320 from "./assets/retrato-odete-estranha-320.webp";
import retratoOdeteExausta from "./assets/retrato-odete-exausta.webp";
import retratoOdeteExausta320 from "./assets/retrato-odete-exausta-320.webp";
import retratoInesNeutra from "./assets/retrato-ines-neutra.webp";
import retratoInesNeutra320 from "./assets/retrato-ines-neutra-320.webp";
import retratoInesTensa from "./assets/retrato-ines-tensa.webp";
import retratoInesTensa320 from "./assets/retrato-ines-tensa-320.webp";
import retratoInesEstranha from "./assets/retrato-ines-estranha.webp";
import retratoInesEstranha320 from "./assets/retrato-ines-estranha-320.webp";
import retratoInesExausta from "./assets/retrato-ines-exausta.webp";
import retratoInesExausta320 from "./assets/retrato-ines-exausta-320.webp";
import retratoMartaNeutra from "./assets/retrato-marta-neutra.webp";
import retratoMartaNeutra320 from "./assets/retrato-marta-neutra-320.webp";
import retratoMartaTensa from "./assets/retrato-marta-tensa.webp";
import retratoMartaTensa320 from "./assets/retrato-marta-tensa-320.webp";
import retratoMartaEstranha from "./assets/retrato-marta-estranha.webp";
import retratoMartaEstranha320 from "./assets/retrato-marta-estranha-320.webp";
import retratoMartaExausta from "./assets/retrato-marta-exausta.webp";
import retratoMartaExausta320 from "./assets/retrato-marta-exausta-320.webp";
import retratoAnselmoNeutra from "./assets/retrato-anselmo-neutra.webp";
import retratoAnselmoNeutra320 from "./assets/retrato-anselmo-neutra-320.webp";
import retratoAnselmoTensa from "./assets/retrato-anselmo-tensa.webp";
import retratoAnselmoTensa320 from "./assets/retrato-anselmo-tensa-320.webp";
import retratoAnselmoEstranha from "./assets/retrato-anselmo-estranha.webp";
import retratoAnselmoEstranha320 from "./assets/retrato-anselmo-estranha-320.webp";
import retratoAnselmoExausta from "./assets/retrato-anselmo-exausta.webp";
import retratoAnselmoExausta320 from "./assets/retrato-anselmo-exausta-320.webp";
import retratoLiviaNeutra from "./assets/retrato-livia-neutra.webp";
import retratoLiviaNeutra320 from "./assets/retrato-livia-neutra-320.webp";
import retratoLiviaTensa from "./assets/retrato-livia-tensa.webp";
import retratoLiviaTensa320 from "./assets/retrato-livia-tensa-320.webp";
import retratoLiviaEstranha from "./assets/retrato-livia-estranha.webp";
import retratoLiviaEstranha320 from "./assets/retrato-livia-estranha-320.webp";
import retratoLiviaExausta from "./assets/retrato-livia-exausta.webp";
import retratoLiviaExausta320 from "./assets/retrato-livia-exausta-320.webp";

setFailureNoticeText(
  () => "Algo deu errado ao salvar. Verifique a conexão e tente de novo.",
);

const FIELDS = actionFields<Actions>();

const CREATOR = "r_leichter";
const CREATOR_GITHUB_URL = "https://github.com/RichardLeichter";
const GAME_VERSION = "10.2";

/** v10.1.4: o nome do criador é link para o GitHub dele em toda
 *  ocorrência visível do crédito — abre em nova aba, sem sair do jogo
 *  nem perder estado. O stopPropagation protege superfícies clicáveis
 *  ao redor (abertura toque-para-pular, modais). Visual idêntico ao
 *  crédito de sempre, com sublinhado fino dourado como affordance e
 *  respiro de toque via pseudo-elemento (rodapé não infla nem corta). */
function CreatorLink({ className = "" }: { className?: string }) {
  return (
    <a
      href={CREATOR_GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Perfil de r_leichter no GitHub (abre em nova aba)"
      onClick={(e) => e.stopPropagation()}
      className={`relative -mx-1.5 inline-block px-1.5 after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] text-[#c8aa6e] underline decoration-[#c8aa6e]/50 decoration-1 underline-offset-4 transition hover:text-[#f0e6d2] hover:decoration-[#c8aa6e] active:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0ac8b9] ${className}`}
    >
      {CREATOR}
    </a>
  );
}

/** v10.1.3 polimento: contagem com plural de verdade ("1 pista",
 *  "2 pistas") — nada de "1 pistas" nem "pista(s)" nos menus. */
function countLabel(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

/** v10.2: nome de arquivo amigável para baixar uma placa em nanquim. */
function artFileName(label: string): string {
  const slug = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `a-mare-que-sussurra-${slug || "arte"}.webp`;
}

/**
 * v10.2: baixa a arte em boa resolução (a placa 1280w) sem sair do jogo.
 * Busca os bytes da própria placa e dispara o download pelo navegador;
 * se a busca/download for bloqueado (webview restrito), abre a imagem em
 * nova aba para o jogador salvar por lá — nunca perde o estado do jogo.
 */
async function downloadArt(src: string, fileName: string): Promise<void> {
  try {
    const response = await fetch(src);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {
    window.open(src, "_blank", "noopener,noreferrer");
  }
}

/**
 * v10.2: ícone discreto de download no padrão dourado do jogo (mesma
 * caixa chanfrada do ícone de tela cheia do mapa, alvo de 44px). Só
 * aparece em arte já desbloqueada — imagem bloqueada não tem download.
 */
function DownloadArtButton({
  src,
  fileName,
  label,
  className = "",
}: {
  src: string;
  fileName: string;
  label: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      aria-label={label}
      title="Baixar esta imagem"
      onClick={(event) => {
        event.stopPropagation();
        if (busy) return;
        setBusy(true);
        void downloadArt(src, fileName).finally(() => setBusy(false));
      }}
      className={`map-fullscreen-btn flex h-11 w-11 shrink-0 items-center justify-center disabled:opacity-60 ${className}`}
    >
      <Download className="h-[18px] w-[18px]" aria-hidden />
    </button>
  );
}

const SCENES: Record<SceneKey, { src: string; srcSmall: string; alt: string }> = {
  hero: {
    src: menuHero,
    srcSmall: menuHero768,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: farol sobre falésias, vila costeira, lua enorme e ondas como tentáculos",
  },
  porto: {
    src: cenaPorto,
    srcSmall: cenaPorto768,
    alt: "Desenho em nanquim preto sobre papel antigo: porto enevoado com casas tortas, barco de pesca e lampiões no cais",
  },
  arquivo: {
    src: cenaArquivo,
    srcSmall: cenaArquivo768,
    alt: "Desenho em nanquim preto sobre papel antigo: arquivo com estantes altas, mesa com vela e livro antigo, janela redonda com a lua",
  },
  cidade: {
    src: cenaCidade,
    srcSmall: cenaCidade768,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: rua de cidade submersa revelada pela maré baixa, casas tortas com algas, capela, lua enorme e figura minúscula com lanterna",
  },
  casa: {
    src: cenaCasa,
    srcSmall: cenaCasa768,
    alt: "Desenho em nanquim preto sobre papel antigo: interior de casa afundada com mesa, vela, diário aberto, janela redonda para o mar e espelho coberto com pano",
  },
  abismo: {
    src: cenaAbismo,
    srcSmall: cenaAbismo768,
    alt: "Desenho em nanquim preto sobre papel antigo: entidade cósmica imensa com um olho e tentáculos surgindo do mar diante de uma figura minúscula com lanterna",
  },
  farol: {
    src: cenaFarol,
    srcSmall: cenaFarol768,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: farol de pedra negra sobre falésias, feixe de luz sobre ondas como tentáculos, lua enorme e figura minúscula com lanterna na trilha",
  },
  pensao: {
    src: cenaPensao,
    srcSmall: cenaPensao768,
    alt: "Desenho em nanquim preto sobre papel antigo: pensão torta de vila costeira à noite, placa em branco, janelas acesas, lampião e lua enorme atrás das chaminés",
  },
  capela: {
    src: cenaCapela,
    srcSmall: cenaCapela768,
    alt: "Desenho em nanquim preto sobre papel antigo: capela de pedra com torre sineira fina, praça de pedras molhadas refletindo a lua, névoa do mar e figura minúscula com lanterna",
  },
  praia: {
    src: cenaPraia,
    srcSmall: cenaPraia768,
    alt: "Desenho em nanquim preto sobre papel antigo: fundo do mar exposto na maré baixa, pegadas fundas na areia molhada, barco encalhado, poças refletindo a lua e farol distante",
  },
  lente: {
    src: cenaLente,
    srcSmall: cenaLente768,
    alt: "Desenho em nanquim preto sobre papel antigo: sala da lente do farol com lente imensa como um olho, escada em espiral, janelas redondas para o mar e figura minúscula diante da luz",
  },
  nomes: {
    src: cenaNomes,
    srcSmall: cenaNomes768,
    alt: "Desenho em nanquim preto sobre papel antigo: salão subterrâneo de arquivo com estantes sem fim, registro gigante aberto sobre a mesa, água rasa no chão e figura minúscula com lanterna",
  },
  "mare-alta": {
    src: cenaMareAlta,
    srcSmall: cenaMareAlta768,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: vila costeira inundada pela maré alta, casas na água escura, farol sobre falésias, lua enorme, ondas como tentáculos e figura com lanterna num telhado",
  },
  caverna: {
    src: cenaCaverna,
    srcSmall: cenaCaverna768,
    alt: "Desenho em nanquim preto sobre papel antigo: caverna sob o farol com escada de pedra em espiral, poço imóvel refletindo a lua, correntes grossas, barco acorrentado e figura minúscula com lanterna",
  },
  "mare-parada": {
    src: cenaMareParada,
    srcSmall: cenaMareParada768,
    alt: "Desenho em nanquim preto sobre papel de mapa de tesouro: vila costeira e farol refletidos num mar parado como vidro, barcos imóveis, lua enorme, ondas como tentáculos congeladas e figura com lanterna sobre a superfície",
  },
  mecanismo: {
    src: cenaMecanismo,
    srcSmall: cenaMecanismo768,
    alt: "Desenho em nanquim preto sobre papel antigo: sala do mecanismo do farol com engrenagens enormes, correntes, escada em espiral, janelas redondas para o mar e figura minúscula com lanterna",
  },
  "rua-final": {
    src: cenaRuaFinal,
    srcSmall: cenaRuaFinal768,
    alt: "Desenho em nanquim preto sobre papel antigo: rua de cidade submersa seca sob a lua enorme, casas tortas, capela, moradores imóveis nas portas e figura com lanterna no meio da rua molhada",
  },
  "olho-final": {
    src: cenaOlhoFinal,
    srcSmall: cenaOlhoFinal768,
    alt: "Desenho em nanquim preto sobre papel antigo: entidade cósmica imensa com um olho e tentáculos surgindo do mar, céu cheio de olhos, farol pequeno na falésia e figura minúscula com lanterna na praia",
  },
  barco: {
    src: cenaBarco,
    srcSmall: cenaBarco768,
    alt: "Desenho em nanquim preto sobre papel antigo: barco de pesca com lanterna no mar escuro, lua enorme, farol distante sobre falésias e ondas como tentáculos ao redor do casco",
  },
  "rua-redes": {
    src: cenaRuaRedes,
    srcSmall: cenaRuaRedes768,
    alt: "Desenho em nanquim preto sobre papel antigo: Rua das Redes estreita, redes de pesca penduradas entre casas tortas sem número, xale ao vento, calçamento molhado e lua enorme",
  },
  "cais-vidro": {
    src: cenaCaisVidro,
    srcSmall: cenaCaisVidro768,
    alt: "Desenho em nanquim preto sobre papel antigo: cais e barcos de pesca pousados sobre o mar parado como vidro, reflexo duplicado perfeito e figura minúscula com lanterna sobre a superfície",
  },
  amanhecer: {
    src: cenaAmanhecer,
    srcSmall: cenaAmanhecer768,
    alt: "Desenho em nanquim preto sobre papel antigo: Porto Cinzento ao amanhecer em luz comum, maré baixa, barcos na lama, torre da capela quieta e farol apagado ao fundo",
  },
  "vila-noite": {
    src: cenaVilaNoite,
    srcSmall: cenaVilaNoite768,
    alt: "Desenho em nanquim preto sobre papel antigo: a noite cai sobre a vila, rua escura com lampiões acesos, torre da capela e sino sob a lua enorme, névoa do mar",
  },
  "escada-farol": {
    src: cenaEscadaFarol,
    srcSmall: cenaEscadaFarol768,
    alt: "Desenho em nanquim preto sobre papel antigo: escada espiral de pedra do farol vista de baixo, degraus com inscrições e um degrau ausente no meio da subida",
  },
  "trilha-farol": {
    src: cenaTrilhaFarol,
    srcSmall: cenaTrilhaFarol768,
    alt: "Desenho em nanquim preto sobre papel antigo: trilha de pedra negra sobre a falésia até a porta de ferro do farol, ondas como tentáculos lá embaixo e figura minúscula com lanterna",
  },
  "praca-vidro": {
    src: cenaPracaVidro,
    srcSmall: cenaPracaVidro768,
    alt: "Desenho em nanquim preto sobre papel antigo: a vila vista de cima sobre o mar de vidro, quatro correntes de âncora convergindo para a praça e reflexo perfeito na superfície parada",
  },
  "vidro-rachado": {
    src: cenaVidroRachado,
    srcSmall: cenaVidroRachado768,
    alt: "Desenho em nanquim preto sobre papel antigo: mar de vidro com rachaduras finas de luz, pegadas sobre a superfície e sombra imensa se movendo sob o vidro",
  },
  "praia-exposta": {
    src: cenaPraiaExposta,
    srcSmall: cenaPraiaExposta768,
    alt: "Desenho em nanquim preto sobre papel antigo: praia exposta de lama lavada e poças refletindo a lua, pegadas fundas e a cidade antiga revelada ao fundo",
  },
  "capela-submersa": {
    src: cenaCapelaSubmersa,
    srcSmall: cenaCapelaSubmersa768,
    alt: "Desenho em nanquim preto sobre papel antigo: interior seco da capela submersa, bancos com algas, sino menor sobre o altar, velas derretidas e poças no chão de pedra",
  },
  "rua-ecos": {
    src: cenaRuaEcos,
    srcSmall: cenaRuaEcos768,
    alt: "Desenho em nanquim preto sobre papel antigo: rua dos ecos da cidade submersa seca, moradores imóveis de costas nas portas e ecos desenhados como ondas no ar",
  },
  "pensao-interior": {
    src: cenaPensaoInterior,
    srcSmall: cenaPensaoInterior768,
    alt: "Desenho em nanquim preto sobre papel antigo: sala da pensão com parede de relógios parados, caderninho e café sobre a mesa, poltrona e linha de sal na soleira da porta",
  },
  "quarto-tobias": {
    src: cenaQuartoTobias,
    srcSmall: cenaQuartoTobias768,
    alt: "Desenho em nanquim preto sobre papel antigo: quarto do faroleiro com cama estreita feita, relógio de bolso parado, prateleiras de cadernos e o espaço vazio do diário sobre a mesa",
  },
  sonho: {
    src: cenaSonho,
    srcSmall: cenaSonho768,
    alt: "Desenho em nanquim preto sobre papel antigo: sonho de biblioteca infinita, mar de páginas soltas sob a lua e figura adormecida num barco feito de livro aberto",
  },
  intervalo: {
    src: cenaIntervalo,
    srcSmall: cenaIntervalo768,
    alt: "Desenho em nanquim preto sobre papel antigo: o intervalo entre um minuto e outro, escada com degrau ausente, relógio parado e porta entreaberta com névoa congelada no ar",
  },
  loucura: {
    src: cenaLoucura,
    srcSmall: cenaLoucura768,
    alt: "Desenho em nanquim preto sobre papel antigo: vigília extrema, olhos abertos na superfície da água, relógios derretendo em nanquim pelas casas e lua como um olho que não pisca",
  },
  "carta-tobias": {
    src: cenaCartaTobias,
    srcSmall: cenaCartaTobias768,
    alt: "Desenho em nanquim preto sobre papel antigo: escrivaninha do faroleiro com carta inacabada, chave de latão, lampião e janela aberta para lua enorme sobre mar de ondas como tentáculos",
  },
  "mare-baixa-final": {
    src: cenaMareBaixaFinal,
    srcSmall: cenaMareBaixaFinal768,
    alt: "Desenho em nanquim preto sobre papel antigo: vila costeira ao amanhecer com a maré baixa, barcos encalhados na areia exposta, pegadas na lama e o farol sobre pedras negras",
  },
  "segredo-nome": {
    src: cenaSegredoNome,
    srcSmall: cenaSegredoNome768,
    alt: "Desenho em nanquim preto sobre papel antigo: arquivo infinito de nomes com estantes sem fim e um registro gigante aberto numa página em branco luminosa",
  },
  "segredo-piscou": {
    src: cenaSegredoPiscou,
    srcSmall: cenaSegredoPiscou768,
    alt: "Desenho em nanquim preto sobre papel antigo: sala da lente do farol diante de um olho cósmico colossal se fechando no céu, com uma figura exausta sentada descansando ao lado da lente",
  },
  // v10.0 rodada de arte: cada final definitivo com a sua própria placa
  // (tela do final e ala de finais definitivos da galeria).
  "final-amanhecer-comum": {
    src: cenaFinalAmanhecerComum,
    srcSmall: cenaFinalAmanhecerComum768,
    alt: "Desenho em nanquim preto sobre papel antigo: Porto Cinzento acordando num amanhecer comum, gaivotas, ondas pequenas, pescador desamarrando o barco, café na porta da pensão e o farol apagado sobre a falésia",
  },
  "final-novo-intervalo": {
    src: cenaFinalNovoIntervalo,
    srcSmall: cenaFinalNovoIntervalo768,
    alt: "Desenho em nanquim preto sobre papel antigo: figura segurando uma porta pesada entreaberta contra o vento cósmico, escada com um degrau ausente, relógio parado sem números no céu e garrafas com cartas flutuando no mar parado",
  },
  "final-nome-ao-mar": {
    src: cenaFinalNomeAoMar,
    srcSmall: cenaFinalNomeAoMar768,
    alt: "Desenho em nanquim preto sobre papel antigo: sala da pensão ao amanhecer, moradores à mesa olhando através de um homem desenhado em nanquim pálido e translúcido, enquanto a arquivista de óculos redondos segura a mão dele",
  },
  "final-olho": {
    src: cenaFinalOlho,
    srcSmall: cenaFinalOlho768,
    alt: "Desenho em nanquim preto sobre papel antigo: figura minúscula na galeria do farol olhando para um olho cósmico colossal no meio de uma piscada, mar de vidro rachando lá embaixo e a vila minúscula na costa",
  },
  "final-loucura-vigilia": {
    src: cenaFinalLoucuraVigilia,
    srcSmall: cenaFinalLoucuraVigilia768,
    alt: "Desenho em nanquim preto sobre papel antigo: homem exausto sentado acordado à janela aberta na madrugada, contando nos dedos, relógios parados derretendo em nanquim pelas paredes e lua como um olho que não pisca sobre o mar",
  },
};

// v10.0 rodada de arte: variantes noturnas dos lugares mais visitados à
// noite. Quando a cena acontece no período noturno ou na madrugada
// (20h–5h do relógio do jogo), a placa do lugar troca pela sua versão de
// noite profunda — mesmo lugar, mesma composição, outra luz. O álbum
// segue a mesma hora da partida; capas e galeria usam as placas de
// sempre. (A pensão não tem cena exterior — as cenas são internas —,
// então a variante noturna do exterior dela aparece no álbum.)
const NIGHT_SCENES: Partial<
  Record<SceneKey, { src: string; srcSmall: string; alt: string }>
> = {
  porto: {
    src: cenaPortoNoite,
    srcSmall: cenaPortoNoite768,
    alt: "Desenho em nanquim preto sobre papel antigo: o cais de Porto Cinzento no meio da noite, lampiões acesos no píer, janelas acesas nas casas tortas, lua enorme e caminho de luar na água parada",
  },
  "rua-redes": {
    src: cenaRuaRedesNoite,
    srcSmall: cenaRuaRedesNoite768,
    alt: "Desenho em nanquim preto sobre papel antigo: Rua das Redes de madrugada, redes como silhuetas entre casas de persianas fechadas, um lampião aceso, lua enorme e calçamento molhado refletindo o luar",
  },
  praia: {
    src: cenaPraiaNoite,
    srcSmall: cenaPraiaNoite768,
    alt: "Desenho em nanquim preto sobre papel antigo: Praia do Canto no meio da noite, barco encalhado, pegadas na areia molhada, poças refletindo a lua enorme e o feixe do farol distante",
  },
  farol: {
    src: cenaFarolNoite,
    srcSmall: cenaFarolNoite768,
    alt: "Desenho em nanquim preto sobre papel antigo: Farol de Pedra Negra no meio da noite, feixe cortando a escuridão sobre ondas como tentáculos, lua enorme e figura minúscula com lanterna na trilha",
  },
  pensao: {
    src: cenaPensaoNoite,
    srcSmall: cenaPensaoNoite768,
    alt: "Desenho em nanquim preto sobre papel antigo: Pensão da Dona Odete na madrugada, quase todas as janelas apagadas menos uma, lampião na névoa, placa em branco e lua enorme atrás das chaminés",
  },
  capela: {
    src: cenaCapelaNoite,
    srcSmall: cenaCapelaNoite768,
    alt: "Desenho em nanquim preto sobre papel antigo: capela da vila no meio da noite, torre sineira contra a lua enorme, uma janela acesa, praça molhada refletindo o luar e figura minúscula com lanterna",
  },
};

/** Noite/madrugada do relógio do jogo (mesmos limites de periodLabel). */
function isNightClock(clockMinutes: number): boolean {
  const hour = clockMinutes / 60;
  return hour >= 20 || hour < 5;
}

/** Placa da cena para a hora atual: variante noturna quando ela existe. */
function sceneArtFor(
  key: SceneKey,
  clockMinutes: number,
): { src: string; srcSmall: string; alt: string; night: boolean } {
  const night = isNightClock(clockMinutes) ? NIGHT_SCENES[key] : undefined;
  if (night) return { ...night, night: true };
  return { ...SCENES[key], night: false };
}


// v9.7: imagem em nanquim com variante responsiva (srcset), carregamento
// preguiçoso fora da cena atual, placeholder em textura de papel enquanto
// carrega (classe ink-paper) e fallback elegante se o arquivo falhar —
// nunca um ícone quebrado na tela do jogador.
function InkImg({
  src,
  small,
  widths = [768, 1280],
  sizes = "100vw",
  eager = false,
  alt,
  className,
  style,
  ariaHidden,
}: {
  src: string;
  small?: string;
  widths?: [number, number];
  sizes?: string;
  eager?: boolean;
  alt: string;
  className?: string;
  style?: CSSProperties;
  ariaHidden?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        aria-hidden
        className={`ink-paper block ${className ?? ""}`}
        style={style}
      />
    );
  }
  return (
    <img
      src={src}
      srcSet={small ? `${small} ${widths[0]}w, ${src} ${widths[1]}w` : undefined}
      sizes={sizes}
      alt={alt}
      aria-hidden={ariaHidden}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`ink-paper ${className ?? ""}`}
      style={style}
    />
  );
}

// Pré-carga das placas dos destinos prováveis (escolhas visíveis e o
// "continuar"), para a transição de cena não esperar a rede. Cada placa
// é pré-carregada uma única vez por sessão.
const preloadedScenes = new Set<string>();
function preloadScene(key: SceneKey, clockMinutes?: number) {
  const art =
    clockMinutes !== undefined
      ? sceneArtFor(key, clockMinutes)
      : { ...SCENES[key], night: false };
  const preloadKey = art.night ? `${key}-noite` : key;
  if (preloadedScenes.has(preloadKey)) return;
  preloadedScenes.add(preloadKey);
  const img = new Image();
  img.srcset = `${art.srcSmall} 768w, ${art.src} 1280w`;
  img.sizes = "100vw";
  img.src = art.src;
}

type ServerState = ApiResponse<typeof api, "getState">;
type Settings = ServerState["settings"];
type ProfileRow = ServerState["profiles"][number];
type SaveRow = ProfileRow["saves"][number];

interface GameState {
  playerName: string;
  nodeId: string;
  lucidity: number;
  knowledge: number;
  fatigue: number;
  sleepDebt: number;
  clockMinutes: number;
  day: number;
  clues: string[];
  items: string[];
  flags: string[];
  history: string[];
  locationLabel: string;
  reputation: Record<Faction, number>;
  returnNodeId: string | null;
}

type ChapterNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const CHAPTER_ROMAN: Record<ChapterNumber, string> = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
  5: "V",
  6: "VI",
  7: "VII",
};

const CHAPTER_ENDING_IDS: Record<ChapterNumber, string[]> = {
  1: CAP1_ENDING_IDS,
  2: CAP2_ENDING_IDS,
  3: CAP3_ENDING_IDS,
  4: CAP4_ENDING_IDS,
  5: CAP5_ENDING_IDS,
  6: CAP6_ENDING_IDS,
  7: CAP7_ENDING_IDS,
};

const CHAPTER_START_NODES: Record<ChapterNumber, string> = {
  1: START_NODE,
  2: CAP2_START_NODE,
  3: CAP3_START_NODE,
  4: CAP4_START_NODE,
  5: CAP5_START_NODE,
  6: CAP6_START_NODE,
  7: CAP7_START_NODE,
};

/** Capítulo ao qual um final pertence (null = final desconhecido). */
function endingChapter(endingId: string | undefined): ChapterNumber | null {
  if (!endingId) return null;
  for (const chapter of [1, 2, 3, 4, 5, 6, 7] as ChapterNumber[]) {
    if (CHAPTER_ENDING_IDS[chapter].includes(endingId)) return chapter;
  }
  return null;
}

/** Capítulo de uma cena pelo prefixo do nó ou pelo final dela. */
function chapterOfNodeId(nodeId: string): ChapterNumber {
  const ending = endingChapter(NODES[nodeId]?.ending?.id);
  if (ending) return ending;
  const match = /^c([2-7])_/.exec(nodeId);
  if (match) return Number(match[1]) as ChapterNumber;
  return 1;
}

/**
 * Piso monotônico de capítulo do perfil (v10.0.3): o maior capítulo já
 * desbloqueado, derivado de TODOS os sinais — piso gravado no servidor,
 * finais registrados, saves (nó/histórico/flags), cenas visitadas/lidas
 * e a partida em memória. Nunca regride: quem parou no Capítulo IV
 * retorna no Capítulo IV, e save de versão antiga abre no capítulo mais
 * alto já alcançado. A regra pura vive em story.ts (cliente e servidor).
 */
function unlockedChapterFor(
  profile: ProfileRow | null,
  endings: string[],
  currentGame?: GameState | null,
  extraSignals?: { achievements?: string[]; places?: string[] },
): ChapterNumber {
  return chapterFloorFromSignals({
    stored: profile?.maxUnlockedChapter ?? 1,
    endings,
    saves: [
      ...(profile?.saves ?? []).map((save) => ({
        nodeId: save.nodeId,
        history: save.history,
        flags: save.flags,
        returnNodeId: save.returnNodeId,
      })),
      ...(currentGame
        ? [
            {
              nodeId: currentGame.nodeId,
              history: currentGame.history,
              flags: currentGame.flags,
              returnNodeId: currentGame.returnNodeId,
            },
          ]
        : []),
    ],
    visitedNodes: profile?.visitedNodes ?? [],
    readNodes: profile?.readNodes ?? [],
    achievements: [
      ...(profile?.achievements ?? []),
      ...(extraSignals?.achievements ?? []),
    ],
    places: [...(profile?.places ?? []), ...(extraSignals?.places ?? [])],
  });
}

/**
 * Plano único do Continuar (menu, boas-vindas, recap e tela de capítulos
 * usam o mesmo): decide para qual capítulo o jogador volta sem nunca
 * regredir. Autosave defasado abaixo do piso (ex.: gravado antes do
 * final ser registrado) é recuperado para o capítulo do piso; retorno
 * explícito confirmado (replay/NG+/save manual antigo) é respeitado.
 */
type ContinuePlan = {
  kind: "load" | "resume" | "ending" | "recover" | "start";
  chapter: ChapterNumber;
  row: SaveRow | null;
  source: GameState | null;
  recovered: boolean;
  label: string;
  // v10.1.2: selo NG+ da PARTIDA que o Continuar retoma ("NG+ 1",
  // "NG+ 2"…; "NG+" se o perfil não tem contagem) ou null fora de NG+.
  // Vale a flag ng_plus do estado retomado, não só o contador do
  // perfil: replay/save antigo de quem já fez NG+ não ganha selo.
  ngPlusLabel: string | null;
};

function stateFromRow(row: SaveRow): GameState {
  return {
    playerName: row.playerName,
    nodeId: row.nodeId,
    lucidity: row.lucidity,
    knowledge: row.knowledge,
    fatigue: row.fatigue,
    sleepDebt: row.sleepDebt,
    clockMinutes: row.clockMinutes,
    day: row.day,
    clues: [...row.clues],
    items: [...row.items],
    flags: [...row.flags],
    history: [...row.history],
    locationLabel: row.locationLabel,
    reputation: { ...row.reputation },
    returnNodeId: row.returnNodeId,
  };
}

function buildContinuePlan(
  profile: ProfileRow | null,
  endings: string[],
  floor: ChapterNumber,
  currentGame: GameState | null,
): ContinuePlan | null {
  if (!profile) return null;
  const autosave = profile.saves.find((save) => save.slot === 0) ?? null;
  // A partida em memória é a fonte mais nova quando existe (sair para o
  // menu não espera o autosave): ela manda no Continuar.
  const live =
    currentGame &&
    (!autosave ||
      unlockedFloorFromState(currentGame) >=
        unlockedFloorFromState(stateFromRow(autosave)) ||
      // Replay confirmado em andamento manda no Continuar mesmo antes de
      // o autosave gravar por cima do ponto antigo. v10.2: partida NG+
      // em andamento também manda — ela avança em sequência, abaixo do
      // piso do perfil, e nunca é trocada pelo autosave antigo.
      isExplicitChapterReturnActive(currentGame, floor) ||
      isNgPlusRun(currentGame.flags))
      ? currentGame
      : null;
  const sourceState = live ?? (autosave ? stateFromRow(autosave) : null);
  const bestSource = (): GameState | null => {
    const candidates = [
      ...(live ? [live] : []),
      ...profile.saves.map(stateFromRow),
    ].sort(
      (a, b) => unlockedFloorFromState(b) - unlockedFloorFromState(a),
    );
    const best = candidates[0] ?? null;
    if (!best) return null;
    // Recuperação: garante a flag do final anterior a partir dos finais
    // registrados, para a ponte do capítulo lembrar o desfecho certo.
    const previous = (floor - 1) as ChapterNumber;
    const endingId =
      previous >= 1
        ? CHAPTER_ENDING_IDS[previous].find((id) => endings.includes(id))
        : undefined;
    if (
      endingId &&
      !best.flags.some((flag) => flag.startsWith(`cap${previous}_`))
    ) {
      return { ...best, flags: [...best.flags, `cap${previous}_${endingId}`] };
    }
    return best;
  };
  const ngPlusLabelFor = (state: GameState | null): string | null =>
    state?.flags.includes("ng_plus")
      ? profile.ngPlus > 0
        ? `NG+ ${profile.ngPlus}`
        : "NG+"
      : null;
  if (sourceState) {
    const current = currentChapterFromState(sourceState);
    const endingId = NODES[sourceState.nodeId]?.ending?.id;
    const endChapter = endingChapter(endingId);
    const collapseOutsideChapter =
      endingId === "loucura" && current > 1;
    // v10.2: partida NG+ avança em sequência dentro do ciclo — o piso
    // do perfil (desbloqueios da partida anterior) nunca é o "próximo
    // capítulo" dela. Terminar o I no NG+ leva ao II, nunca ao VI.
    // Save preso à frente da sequência pelo bug antigo se recupera
    // para a fronteira da partida, sem apagar desbloqueio nenhum.
    if (isNgPlusRun(sourceState.flags)) {
      const recovery = ngPlusRecoveryChapter(sourceState);
      if (recovery !== null) {
        return {
          kind: "recover",
          chapter: recovery,
          row: autosave,
          source: sourceState,
          recovered: true,
          ngPlusLabel: ngPlusLabelFor(sourceState),
          label: `Capítulo ${CHAPTER_ROMAN[recovery]} • sua partida NG+ segue em sequência, capítulo a capítulo`,
        };
      }
      const next = ngPlusNextChapter(sourceState);
      if (next !== null && endChapter) {
        return {
          kind: "ending",
          chapter: next,
          row: autosave,
          source: sourceState,
          recovered: false,
          ngPlusLabel: ngPlusLabelFor(sourceState),
          label: `Capítulo ${CHAPTER_ROMAN[next]} • a partir do seu final do Capítulo ${CHAPTER_ROMAN[endChapter]} nesta partida NG+`,
        };
      }
      // No meio de um capítulo da sequência (mesmo sem a marca de
      // retorno, em save legado): o Continuar retoma onde a partida
      // NG+ está — nunca salta para o piso do perfil.
      if (current < floor || current <= ngPlusSequentialFrontier(sourceState)) {
        return {
          kind: live ? "resume" : "load",
          chapter: current,
          row: live ? null : autosave,
          source: live,
          recovered: false,
          ngPlusLabel: ngPlusLabelFor(sourceState),
          label: `Capítulo ${CHAPTER_ROMAN[current]} • ${sourceState.locationLabel} • Dia ${sourceState.day}, ${formatClock(sourceState.clockMinutes)}`,
        };
      }
    }
    // v10.0.5: final de capítulo manda ANTES da marca de retorno. A
    // marca (replay/NG+ antigo) nunca pode fazer o Continuar oferecer o
    // capítulo do final — ou um anterior — depois de concluir um
    // capítulo: o alvo é sempre o piso desbloqueado, nunca menor.
    if (endChapter && endChapter < 7 && !collapseOutsideChapter) {
      const target = Math.max(endChapter + 1, floor) as ChapterNumber;
      const resumeSource =
        target === endChapter + 1 ? sourceState : bestSource();
      return {
        kind: target === endChapter + 1 ? "ending" : "recover",
        chapter: target,
        row: autosave,
        source: resumeSource,
        recovered: target !== endChapter + 1,
        ngPlusLabel: ngPlusLabelFor(resumeSource),
        label:
          target === endChapter + 1
            ? `Capítulo ${CHAPTER_ROMAN[target]} • a partir do seu final do Capítulo ${CHAPTER_ROMAN[endChapter]}`
            : `Capítulo ${CHAPTER_ROMAN[target]} • seu progresso registrado já estava aqui`,
      };
    }
    // Replay/NG+/save antigo confirmado, ainda abaixo do piso e sem
    // final atingido: o Continuar respeita o retorno explícito — salvo
    // se o autosave é DEFASADO: o final que comprova o piso foi
    // registrado DEPOIS da última gravação do autosave, então ele é um
    // resíduo de antes do final, não um replay em andamento (v10.0.5).
    const staleExplicitAutosave =
      !live &&
      autosave !== null &&
      endings.some((endingId) => {
        const chapter = endingChapter(endingId);
        const discoveredAt = profile.endingsMeta[endingId];
        return (
          chapter !== null &&
          chapter >= floor - 1 &&
          discoveredAt !== undefined &&
          new Date(discoveredAt).getTime() >
            new Date(autosave.updatedAt).getTime()
        );
      });
    if (
      isExplicitChapterReturnActive(sourceState, floor) &&
      !staleExplicitAutosave
    ) {
      return {
        kind: live ? "resume" : "load",
        chapter: current,
        row: live ? null : autosave,
        source: live,
        recovered: false,
        ngPlusLabel: ngPlusLabelFor(sourceState),
        label: `Capítulo ${CHAPTER_ROMAN[current]} • ${sourceState.locationLabel} • Dia ${sourceState.day}, ${formatClock(sourceState.clockMinutes)}`,
      };
    }
    if (current >= floor) {
      return {
        kind: live ? "resume" : "load",
        chapter: current,
        row: live ? null : autosave,
        source: live,
        recovered: false,
        ngPlusLabel: ngPlusLabelFor(sourceState),
        label: `Capítulo ${CHAPTER_ROMAN[current]} • ${sourceState.locationLabel} • Dia ${sourceState.day}, ${formatClock(sourceState.clockMinutes)}`,
      };
    }
    // Autosave abaixo do piso sem retorno explícito: defasado/legado.
    // O Continuar recupera para o capítulo do piso — nunca volta atrás.
    const recoveredSource = bestSource();
    return {
      kind: "recover",
      chapter: floor,
      row: autosave,
      source: recoveredSource,
      recovered: true,
      ngPlusLabel: ngPlusLabelFor(recoveredSource),
      label: `Capítulo ${CHAPTER_ROMAN[floor]} • seu progresso registrado já estava aqui`,
    };
  }
  if (floor > 1) {
    const startSource = bestSource();
    return {
      kind: "start",
      chapter: floor,
      row: null,
      source: startSource,
      recovered: true,
      ngPlusLabel: ngPlusLabelFor(startSource),
      label: `Capítulo ${CHAPTER_ROMAN[floor]} • seu progresso registrado já estava aqui`,
    };
  }
  return null;
}

const DEFAULT_SETTINGS: Settings = {
  textSpeed: "normal",
  fontSize: "media",
  effects: true,
  ambientSound: false,
  confirmExit: true,
  reduceMotion: false,
  highContrast: false,
  readableFont: false,
  muted: false,
  volumeMaster: 80,
  volumeAmbient: 70,
  volumeEffects: 50,
  immersiveScenes: false,
  envTracks: true,
  sleepRecovery: false,
  tapAdvance: true,
  newsSeenVersion: "",
  confirmDangerousSleep: true,
  lineHeight: "normal",
  immersiveWidth: "normal",
  readingTheme: "noite",
  presentationSeen: false,
  showIntro: true,
};

// --- Dificuldade (v8.0) ----------------------------------------------------
// História: sono/dívida/alucinações leves e recuperação melhor. Maré: o
// balanceamento da v7 (padrão dos perfis existentes). Abismo: dívida e
// alucinações mais rápidas, recuperação menor, riscos maiores e café/
// rituais menos eficazes. O final de loucura aos 120h existe nos três.
type Difficulty = ProfileRow["difficulty"];

const DIFFICULTY_INFO: Record<
  Difficulty,
  { label: string; description: string }
> = {
  historia: {
    label: "História",
    description:
      "Para viver a narrativa: dormir exige menos cansaço, a dívida e as alucinações crescem devagar, a recuperação é melhor e a exaustão morde tarde (sem bloquear escolhas nem rituais). Cansaço 100 ainda derruba — e o final de loucura continua existindo aos 5 dias acordado.",
  },
  mare: {
    label: "Maré",
    description:
      "O balanceamento oficial do jogo: cansaço tem estágios com dentes (ações longas mais lentas, mãos tremendo, colapso em 100), clareza baixa abre escolhas falsas, capítulo novo não apaga a exaustão e o final de loucura espera aos 120h. É o modo padrão dos perfis existentes.",
  },
  abismo: {
    label: "Abismo",
    description:
      "Para quem quer sofrer com gosto: limiares de exaustão 10 pontos mais cedo, dívida e alucinações mais rápidas, recuperação menor, eventos de sono mais prováveis e café/rituais menos eficazes. Avisos continuam justos.",
  },
};

interface DifficultyParams {
  sleepReqScale: number;
  cooldownScale: number;
  fatigueRate: number;
  debtRate: number;
  recovery: number;
  eventChance: number;
  hallucinationScore: number;
  awakeHallucination: [number, number, number];
  coffeeRelief: number;
  coffeeDebt: number;
  ritualRestore: number;
  lucidityDrain: number;
}

const DIFF_PARAMS: Record<Difficulty, DifficultyParams> = {
  historia: {
    sleepReqScale: 0.75,
    cooldownScale: 0.7,
    fatigueRate: 0.7,
    debtRate: 0.5,
    recovery: 1.35,
    eventChance: 0.5,
    hallucinationScore: 0.7,
    awakeHallucination: [30, 60, 84],
    coffeeRelief: 1.3,
    coffeeDebt: 0.6,
    ritualRestore: 1.3,
    lucidityDrain: 0.5,
  },
  mare: {
    sleepReqScale: 1,
    cooldownScale: 1,
    fatigueRate: 1,
    debtRate: 1,
    recovery: 1,
    eventChance: 1,
    hallucinationScore: 1,
    awakeHallucination: [24, 48, 72],
    coffeeRelief: 1,
    coffeeDebt: 1,
    ritualRestore: 1,
    lucidityDrain: 1,
  },
  abismo: {
    sleepReqScale: 1.15,
    cooldownScale: 1.2,
    fatigueRate: 1.25,
    debtRate: 1.5,
    recovery: 0.75,
    eventChance: 1.3,
    hallucinationScore: 1.25,
    awakeHallucination: [20, 40, 60],
    coffeeRelief: 0.7,
    coffeeDebt: 1.5,
    ritualRestore: 0.7,
    lucidityDrain: 1.5,
  },
};

// --- Balanceamento A (v10.0): exaustão com dentes --------------------------
// Cansaço deixa de ser só um número: a partir de `slow`, ações longas
// custam +50% de tempo; a partir de `tremble`, conhecimento e rituais
// tremem (tensão extra); em 100, colapso garantido no lugar atual.
// Clareza baixa abre escolhas falsas (`falseChoice`) e, no chão
// (`distort`), distorce o texto e faz ritual falhar na primeira tentativa.
// História morde tarde e sem bloqueio; Abismo aperta 10 pontos.
interface ExhaustionThresholds {
  slow: number;
  tremble: number;
  falseChoice: number;
  distort: number;
}
const EXHAUSTION: Record<Difficulty, ExhaustionThresholds> = {
  historia: { slow: 85, tremble: 95, falseChoice: 25, distort: 12 },
  mare: { slow: 70, tremble: 85, falseChoice: 40, distort: 25 },
  abismo: { slow: 60, tremble: 75, falseChoice: 50, distort: 35 },
};

// Acesso defensivo às tabelas por dificuldade (robustez da versão pública):
// um valor inesperado vindo de save antigo ou perfil importado cai para
// "mare" em vez de derrubar a tela.
function diffParams(difficulty: Difficulty): DifficultyParams {
  return DIFF_PARAMS[difficulty] ?? DIFF_PARAMS.mare;
}
function difficultyInfo(difficulty: Difficulty): {
  label: string;
  description: string;
} {
  return DIFFICULTY_INFO[difficulty] ?? DIFFICULTY_INFO.mare;
}
function exhaustion(difficulty: Difficulty): ExhaustionThresholds {
  return EXHAUSTION[difficulty] ?? EXHAUSTION.mare;
}

/** Estágio composto do corpo para o HUD: cansaço + dívida + vigília. */
function bodyStage(
  game: GameState,
  difficulty: Difficulty = "mare",
): { label: string; warning: string | null; severity: number } {
  const t = exhaustion(difficulty);
  const awake = sleepState(game).awakeMinutes;
  if (game.fatigue >= 100)
    return { label: "colapso", warning: "CANSAÇO 100 — O CORPO VAI APAGAR", severity: 4 };
  if (game.fatigue >= t.tremble || game.lucidity <= t.distort)
    return {
      label: "quebrado",
      warning: "QUEBRADO — MÃOS TREMEM, RITUAIS FALHAM: DURMA",
      severity: 3,
    };
  if (game.fatigue >= t.slow || game.sleepDebt >= 70 || awake >= 48 * 60)
    return {
      label: "exausto",
      warning: "EXAUSTO — AÇÕES LONGAS CUSTAM +50% DE TEMPO",
      severity: 2,
    };
  if (game.fatigue >= 50 || game.sleepDebt >= 40 || game.lucidity <= t.falseChoice)
    return { label: "cansado", warning: null, severity: 1 };
  return { label: "inteiro", warning: null, severity: 0 };
}

// --- Retratos dos NPCs (nanquim, quatro expressões) ------------------------
// v10.0 rodada de arte: quarta expressão, "exausta" — o morador aparece
// exausto quando a conversa acontece na madrugada, com o jogador exausto/
// quebrado, logo depois de um colapso ou na chegada quebrada ao capítulo.
type Expression = "neutra" | "tensa" | "estranha" | "exausta";
interface Portrait {
  name: string;
  alt: string;
  neutra: string;
  tensa: string;
  estranha: string;
  exausta: string;
  // v9.7: variantes leves (320w) para os retratos pequenos da cena.
  neutraSmall: string;
  tensaSmall: string;
  estranhaSmall: string;
  exaustaSmall: string;
}
const PORTRAITS: Record<string, Portrait> = {
  Silas: {
    name: "Silas, o pescador",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Silas, pescador idoso de barba grisalha e gorro de lã",
    neutra: retratoSilasNeutra,
    neutraSmall: retratoSilasNeutra320,
    tensa: retratoSilasTensa,
    tensaSmall: retratoSilasTensa320,
    estranha: retratoSilasEstranha,
    estranhaSmall: retratoSilasEstranha320,
    exausta: retratoSilasExausta,
    exaustaSmall: retratoSilasExausta320,
  },
  Odete: {
    name: "Dona Odete",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Dona Odete, senhora de coque apertado e avental, segurando o caderninho",
    neutra: retratoOdeteNeutra,
    neutraSmall: retratoOdeteNeutra320,
    tensa: retratoOdeteTensa,
    tensaSmall: retratoOdeteTensa320,
    estranha: retratoOdeteEstranha,
    estranhaSmall: retratoOdeteEstranha320,
    exausta: retratoOdeteExausta,
    exaustaSmall: retratoOdeteExausta320,
  },
  "Inês": {
    name: "Inês, a arquivista",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Inês, arquivista de óculos redondos segurando um registro antigo",
    neutra: retratoInesNeutra,
    neutraSmall: retratoInesNeutra320,
    tensa: retratoInesTensa,
    tensaSmall: retratoInesTensa320,
    estranha: retratoInesEstranha,
    estranhaSmall: retratoInesEstranha320,
    exausta: retratoInesExausta,
    exaustaSmall: retratoInesExausta320,
  },
  Marta: {
    name: "Marta, a viúva",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Marta, viúva de xale escuro com amuleto de sal",
    neutra: retratoMartaNeutra,
    neutraSmall: retratoMartaNeutra320,
    tensa: retratoMartaTensa,
    tensaSmall: retratoMartaTensa320,
    estranha: retratoMartaEstranha,
    estranhaSmall: retratoMartaEstranha320,
    exausta: retratoMartaExausta,
    exaustaSmall: retratoMartaExausta320,
  },
  Anselmo: {
    name: "Anselmo, o sineiro",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Anselmo, sineiro muito velho de barba branca e cera nos ouvidos",
    neutra: retratoAnselmoNeutra,
    neutraSmall: retratoAnselmoNeutra320,
    tensa: retratoAnselmoTensa,
    tensaSmall: retratoAnselmoTensa320,
    estranha: retratoAnselmoEstranha,
    estranhaSmall: retratoAnselmoEstranha320,
    exausta: retratoAnselmoExausta,
    exaustaSmall: retratoAnselmoExausta320,
  },
  "Lívia": {
    name: "Lívia, a filha do pescador",
    alt: "Retrato em nanquim preto sobre papel envelhecido de Lívia, jovem de trança escura remendando uma rede",
    neutra: retratoLiviaNeutra,
    neutraSmall: retratoLiviaNeutra320,
    tensa: retratoLiviaTensa,
    tensaSmall: retratoLiviaTensa320,
    estranha: retratoLiviaEstranha,
    estranhaSmall: retratoLiviaEstranha320,
    exausta: retratoLiviaExausta,
    exaustaSmall: retratoLiviaExausta320,
  },
};

function portraitForSpeaker(speaker: string | undefined): Portrait | null {
  if (!speaker) return null;
  for (const key of Object.keys(PORTRAITS)) {
    if (speaker.includes(key)) return PORTRAITS[key] ?? null;
  }
  return null;
}

interface ExpressionContext {
  clockMinutes: number;
  fatigue: number;
  sleepDebt: number;
  flags: string[];
  history: string[];
  difficulty: Difficulty;
}

function expressionFor(
  node: StoryNode,
  level: number,
  ctx?: ExpressionContext,
): Expression {
  if (level >= 3) return "estranha";
  if (ctx) {
    const t = exhaustion(ctx.difficulty);
    const madrugada = ctx.clockMinutes < 5 * 60;
    const jogadorExausto = ctx.fatigue >= t.slow || ctx.sleepDebt >= 70;
    const chegadaQuebrada = ctx.flags.includes(
      `chegou_quebrado_cap${chapterOfNodeId(node.id)}`,
    );
    const posColapso = ctx.history
      .slice(-8)
      .some((id) => id === "desmaio" || id.startsWith("vigilia_colapso_"));
    if (madrugada || jogadorExausto || chegadaQuebrada || posColapso)
      return "exausta";
  }
  if (level === 2) return "tensa";
  if ((node.onEnter?.strain ?? 0) >= 6) return "tensa";
  if (/gritou|tremendo|pavor|desespero|chorando/i.test(node.text)) return "tensa";
  return "neutra";
}

type Screen =
  | "apresentacao"
  | "menu"
  | "chapters"
  | "album"
  | "codex"
  | "contos"
  | "interludio"
  | "finais"
  | "rotas"
  | "settings"
  | "novidades"
  | "platina"
  | "credits"
  | "game"
  | "profiles";
type Overlay =
  | null
  | "pause"
  | "save"
  | "load"
  | "backlog"
  | "inventory"
  | "name"
  | "confirm-exit"
  | "confirm-reset"
  | "confirm-delete-profile"
  | "recap"
  | "confirm-ngplus"
  // v9.8: reportar problema e confirmação de sono perigoso.
  | "report"
  | "confirm-sleep"
  // v10.0.3: confirmação de retorno explícito (save manual antigo).
  | "confirm-return";

const INTERLUDE_NODES = new Set([
  "alucinacao_moderada",
  "alucinacao_grave",
  "alucinacao_fala",
  "alucinacao_resposta",
  "desmaio",
  "microssono",
  "vigilia_colapso_1",
  "vigilia_colapso_2",
  "vigilia_colapso_3",
  ...DREAM_NODES,
  ...SLEEP_EVENTS.map((e) => e.nodeId),
  ...RITUALS.map((r) => r.nodeId),
]);

const HALLUCINATION_LABELS = [
  "Mente descansada",
  "Sussurros leves",
  "Figuras na borda da visão",
  "A voz responde",
];

const WHISPERS = [
  "…{nome}…",
  "Você ouviu isso? Ninguém mais ouviu.",
  "A sombra na parede demorou a acompanhar você.",
  "Alguém respirou no ritmo do seu coração.",
  "Seu nome, sussurrado de um lugar vazio.",
  "A luz piscou só para você.",
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function formatClock(clockMinutes: number): string {
  const h = Math.floor(clockMinutes / 60);
  const m = clockMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function tideLabel(clockMinutes: number): string {
  const phase = (clockMinutes / 60) % 12;
  if (phase < 3) return "maré baixa";
  if (phase < 6) return "maré subindo";
  if (phase < 9) return "maré alta";
  return "maré descendo";
}

function periodLabel(clockMinutes: number): string {
  const hour = clockMinutes / 60;
  if (hour < 5) return "madrugada";
  if (hour < 7) return "amanhecer";
  if (hour < 12) return "manhã";
  if (hour < 18) return "tarde";
  if (hour < 20) return "entardecer";
  return "noite";
}

/** Horário em que a maré muda de fase (ciclos de 3h). */
function nextTideChange(clockMinutes: number): string {
  const next = (Math.floor(clockMinutes / 180) + 1) * 180;
  return formatClock(next % 1440);
}

/** Duração legível: 5 min, 45 min, 1h, 2h30, 7h de sono. */
function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

/** Janela de horário (pode atravessar a meia-noite, ex.: 18h–5h). */
function hourInWindow(clockMinutes: number, from: number, to: number): boolean {
  const hour = clockMinutes / 60;
  return from <= to ? hour >= from && hour < to : hour >= from || hour < to;
}

/**
 * Duração efetiva de uma escolha: a duração própria da ação, ajustada pelo
 * mundo — descer à cidade com a maré subindo/alta custa +15 min de lama e
 * água; deslocamentos na madrugada custam +5 min de escuridão. O valor
 * exibido no botão é exatamente o aplicado ao relógio.
 */
function effectiveChoiceMinutes(
  choice: Choice,
  game: GameState,
  difficulty: Difficulty = "mare",
): { minutes: number; note: string | null } {
  let minutes = choice.minutes;
  const notes: string[] = [];
  if (!choice.sleep) {
    // v10.0 (balanceamento A): exausto, ação longa custa +50% de tempo —
    // exibido no botão e aplicado ao relógio, sem surpresa.
    if (
      choice.minutes >= 30 &&
      game.fatigue >= exhaustion(difficulty).slow
    ) {
      minutes = Math.ceil((minutes * 1.5) / 5) * 5;
      notes.push("exaustão +50%");
    }
    const submerged =
      choice.next === "c2_ruas" ||
      choice.next === "c2_casa_porta" ||
      choice.next === "c2_capela" ||
      choice.next === "c4_caverna" ||
      choice.next === "c5_cidade" ||
      choice.next === "c5_caverna" ||
      choice.next === "c6_cidade_ecos" ||
      choice.next === "c6_caverna";
    const tide = tideLabel(game.clockMinutes);
    if (submerged && (tide === "maré alta" || tide === "maré subindo")) {
      minutes += 15;
      notes.push(`${tide} +15 min`);
    }
    const travel =
      /^(ir|voltar|seguir|subir|descer|procurar|correr|fugir)/i.test(choice.label);
    const hour = game.clockMinutes / 60;
    if (travel && hour < 5) {
      minutes += 5;
      notes.push("madrugada +5 min");
    }
  }
  return { minutes, note: notes.length ? notes.join(" • ") : null };
}

/** Minutos da transição "continuar" até uma cena (voltar de interlúdio: 0). */
function sceneMinutes(nextId: string): number {
  if (nextId === "__return__") return 0;
  return NODES[nextId]?.minutes ?? 10;
}

/** Entrada do álbum: "placeId|Dia X • HH:MM" (primeira visita). */
function placeEntryFor(nodeId: string, game: GameState): string | null {
  const place = placeForNode(nodeId);
  if (!place) return null;
  return `${place.id}|Dia ${game.day} • ${formatClock(game.clockMinutes)}`;
}

function parsePlaceEntry(entry: string): { id: string; firstVisit: string | null } {
  const [id = entry, firstVisit] = entry.split("|");
  return { id, firstVisit: firstVisit ?? null };
}

function AnalogClock({
  clockMinutes,
  size = 36,
}: {
  clockMinutes: number;
  size?: number;
}) {
  const hourAngle = ((clockMinutes / 60) % 12) * 30;
  const minuteAngle = (clockMinutes % 60) * 6;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label={`Relógio marcando ${formatClock(clockMinutes)}`}
      className="shrink-0"
    >
      <circle cx="20" cy="20" r="18" fill="#0e1a2e" stroke="#c8aa6e" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="15.5" fill="none" stroke="#463714" strokeWidth="0.8" />
      {[0, 90, 180, 270].map((angle) => (
        <line
          key={angle}
          x1="20"
          y1="4.5"
          x2="20"
          y2="8"
          stroke="#c8aa6e"
          strokeWidth="1.8"
          transform={`rotate(${angle} 20 20)`}
        />
      ))}
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="11"
        stroke="#f0e6d2"
        strokeWidth="2.6"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 20 20)`}
      />
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="7.5"
        stroke="#0ac8b9"
        strokeWidth="1.7"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 20 20)`}
      />
      <circle cx="20" cy="20" r="2" fill="#c8aa6e" />
    </svg>
  );
}

/** Quantas vezes esta partida já entrou num nó (histórico da partida). */
function visitCount(game: GameState, nodeId: string): number {
  let count = 0;
  for (const id of game.history) if (id === nodeId) count += 1;
  return count;
}

/**
 * v9.3 — diálogos esgotados por capítulo/momento. Um tópico de NPC está
 * esgotado quando o destino já foi visitado nesta partida, quando a
 * escolha some por hideIfFlag, ou quando ela exige uma flag que o jogador
 * não tem (ex.: confessar uma mentira que nunca contou — esse tópico não
 * pode travar o esgotamento). Tópico que leva a outro menu (Silas ->
 * Lívia) só esgota quando o menu de destino esgota, para nunca esconder
 * uma conversa ainda disponível. Como os ids são de cada capítulo,
 * capítulo novo renova os tópicos: nenhum NPC fica mudo pelo resto do
 * jogo por ter sido esgotado num capítulo anterior.
 */
function npcTopicDone(
  menuNodeId: string,
  topicNodeId: string,
  game: GameState,
  seen: Set<string> = new Set(),
): boolean {
  const subMenu = NPC_MENU_BY_NODE[topicNodeId];
  if (subMenu && subMenu.topics.length > 0 && !seen.has(topicNodeId)) {
    return npcMenuExhausted(topicNodeId, game, new Set([...seen, menuNodeId]));
  }
  // Submenu sem tópicos (despedidas do Capítulo VII) conta como feito só
  // depois de visitado — senão o Silas nasceria esgotado e esconderia a
  // despedida da Lívia.
  if (game.history.includes(topicNodeId)) return true;
  const choice = NODES[menuNodeId]?.choices?.find((c) => c.next === topicNodeId);
  if (choice?.hideIfFlag && game.flags.includes(choice.hideIfFlag)) return true;
  if (choice?.requiresFlag && !game.flags.includes(choice.requiresFlag)) {
    return true;
  }
  return false;
}

function npcMenuExhausted(
  nodeId: string,
  game: GameState,
  seen: Set<string> = new Set(),
): boolean {
  const menu = NPC_MENU_BY_NODE[nodeId];
  if (!menu) return false;
  return menu.topics.every((topic) => npcTopicDone(nodeId, topic, game, seen));
}

// --- v9.4: vigília refeita -------------------------------------------------
// Hubs com "Ficar de vigília por três horas". Antes de qualquer visão, a
// vigília só passa o tempo, com textos rotativos por lugar. Depois da
// primeira visão (alucinação já vista ou estágio de privação), a opção
// muda de cara ("algo olha de volta") e vigiar pode disparar um interlúdio
// de visão escalonado; se a visão acontece, a vigília some até o jogador
// dormir (qualquer sono restaura) e entra "Caminhar e clarear a mente"
// (30 min) no lugar — ninguém fica preso, ninguém repete a vigília em
// loop. No Capítulo VII a vigília é pacífica, sem visões. O estado viaja
// nas flags do save (sem mudar o schema): saves antigos derivam a "visão
// já vista" do histórico/estágio e abrem sem travar.
const VIGIL_HUBS = new Set([
  "c2_praia",
  "c3_hub",
  "c4_hub",
  "c5_hub",
  "c6_hub",
  "c7_manha",
]);
const VIGIL_SEEN_FLAG = "vigilia_visao_vista";
const VIGIL_BLOCKED_FLAG = "vigilia_bloqueada_ate_dormir";
const VIGIL_WALKED_FLAG = "vigilia_caminhou_apos_visao";

function hasSeenVision(game: GameState): boolean {
  return (
    game.flags.includes(VIGIL_SEEN_FLAG) ||
    game.history.some((id) => id.startsWith("alucinacao_")) ||
    sleepStage(sleepState(game).awakeMinutes).index >= 2
  );
}

function isVigilChoice(choice: Choice, game: GameState): boolean {
  return (
    VIGIL_HUBS.has(game.nodeId) &&
    choice.next === game.nodeId &&
    choice.minutes === 180 &&
    /vigília|vigiar/i.test(choice.label)
  );
}

function isWalkChoice(choice: Choice, game: GameState): boolean {
  return (
    VIGIL_HUBS.has(game.nodeId) &&
    choice.next === game.nodeId &&
    choice.label.startsWith("Caminhar e clarear a mente")
  );
}

/** Contador rotativo guardado em flag `prefixo<n>` (ex.: vigilia_cont_c2_praia_2). */
function flagCounter(flags: string[], prefix: string): number {
  const flag = flags.find((f) => f.startsWith(prefix));
  if (!flag) return 0;
  const value = Number(flag.slice(prefix.length));
  return Number.isFinite(value) ? value : 0;
}

function withFlagCounter(
  flags: string[],
  prefix: string,
  value: number,
): string[] {
  return [
    ...flags.filter((f) => !f.startsWith(prefix)),
    `${prefix}${value}`,
  ];
}

/** Tópico -> NPC dono, para resumir tópico já ouvido em vez de repetir. */
const TOPIC_OWNER: Record<string, keyof typeof NPC_TOPIC_REVISIT> = (() => {
  const owner: Record<string, keyof typeof NPC_TOPIC_REVISIT> = {};
  for (const menu of Object.values(NPC_MENU_BY_NODE)) {
    for (const topic of menu.topics) owner[topic] = menu.npc;
  }
  return owner;
})();

/** Tópico já ouvido neste capítulo: visível, esmaecido e marcado (v9.4). */
function isHeardTopic(choice: Choice, game: GameState): boolean {
  const menu = NPC_MENU_BY_NODE[game.nodeId];
  return Boolean(
    menu &&
      menu.topics.includes(choice.next) &&
      game.history.includes(choice.next),
  );
}

// --- v9.8: pontinhos de novidade -------------------------------------------
// Pontinho dourado discreto em: escolha que leva a menu de NPC com tópicos
// ainda não ouvidos e disponíveis neste capítulo, botão Contos da Vila com
// conto desbloqueado não visto e botão Codex com registro novo não visto
// (estado "visto" por perfil, gravado no servidor). NUNCA em "Vasculhar
// este lugar com calma" nem em qualquer coisa que revele páginas escondidas
// ou conteúdo de capítulo bloqueado.
function choiceHasNpcNews(choice: Choice, game: GameState): boolean {
  if (choice.label.startsWith("Vasculhar este lugar")) return false;
  const menu = NPC_MENU_BY_NODE[choice.next];
  if (!menu || menu.topics.length === 0) return false;
  return menu.topics.some(
    (topic) => !npcTopicDone(choice.next, topic, game),
  );
}

/** Conto desbloqueado: o perfil já encontrou aquele morador em alguma partida. */
function taleUnlockedFor(tale: NpcTale, visitedNodes: string[]): boolean {
  return visitedNodes.some((nodeId) => {
    const speaker = NODES[nodeId]?.speaker;
    return speaker ? speaker.includes(tale.npc) : false;
  });
}

// --- v10.0: escolha feita não tem volta ------------------------------------
// Os "pontos de decisão visitados" (v9.8) foram removidos por decisão do
// criador: nenhuma interface volta a um estado anterior de decisão e
// nenhum snapshot novo é registrado. O tipo abaixo permanece só por
// compatibilidade do formato do perfil portátil (bundles antigos podem
// trazer snapshots; eles são ignorados na importação e nunca exibidos).
// A Crônica da Maré é somente-leitura: mostra o caminho, não o desfaz.
// Saves manuais/autosave seguem normais — são o sistema de save do jogo.
type DecisionSnapshot = ProfileRow["snapshots"][number];
type SeenState = NonNullable<ProfileRow["seen"]>;

/** Estado importado/restaurado nunca trava o jogo: valores fora da faixa
 *  são trazidos para dentro dos limites antes de virar partida. */
function sanitizeGameState(
  state: DecisionSnapshot["state"],
  fallbackName: string,
): GameState {
  const dedupe = (values: string[], max: number) =>
    [...new Set(values.filter((v) => typeof v === "string" && v.length <= 80))].slice(0, max);
  return {
    playerName: (state.playerName?.trim() || fallbackName).slice(0, 24),
    nodeId: state.nodeId,
    lucidity: clamp(state.lucidity || 0, 0, 100),
    knowledge: clamp(state.knowledge || 0, 0, 999),
    fatigue: clamp(state.fatigue || 0, 0, 100),
    sleepDebt: clamp(state.sleepDebt || 0, 0, 100),
    clockMinutes: ((Math.round(state.clockMinutes || 0) % 1440) + 1440) % 1440,
    day: Math.max(1, Math.round(state.day || 1)),
    clues: dedupe(state.clues ?? [], 120),
    items: dedupe(state.items ?? [], 120),
    flags: dedupe(state.flags ?? [], 800),
    history: (state.history?.length ? state.history : [state.nodeId]).slice(-2000),
    locationLabel:
      state.locationLabel || NODES[state.nodeId]?.location || "Porto Cinzento",
    reputation: {
      pescadores: clamp(state.reputation?.pescadores || 0, -5, 5),
      arquivo: clamp(state.reputation?.arquivo || 0, -5, 5),
      culto: clamp(state.reputation?.culto || 0, -5, 5),
    },
    returnNodeId:
      state.returnNodeId && NODES[state.returnNodeId]
        ? state.returnNodeId
        : null,
  };
}

// --- v9.8: perfil portátil (exportar/importar) ------------------------------
// Pacote versionado com checksum SHA-256 sobre o JSON canônico sem o campo
// checksum — mesmo algoritmo do servidor (actions.ts), que confere de novo
// na importação. Arquivo .json e código de transferência ("MARE1." +
// base64url do JSON) carregam o mesmo pacote. Formato documentado em
// exportServerSemantics para o adaptador público implementar igual.
const PROFILE_BUNDLE_FORMAT = "a-mare-que-sussurra/perfil";
const PROFILE_BUNDLE_VERSION = 1;
const TRANSFER_CODE_PREFIX = "MARE1.";
const MAX_BUNDLE_TEXT_BYTES = 2 * 1024 * 1024;

interface ProfileBundle {
  format: typeof PROFILE_BUNDLE_FORMAT;
  formatVersion: typeof PROFILE_BUNDLE_VERSION;
  gameVersion: string;
  exportedAt: string;
  profile: {
    displayName: string;
    difficulty: Difficulty;
    ngPlus: number;
    createdAt: string;
  };
  progress: {
    codex: string[];
    endings: string[];
    achievements: string[];
    places: string[];
    readNodes: string[];
    visitedNodes: string[];
    endingsMeta: Record<string, string>;
    rituals: string[];
    platinumCeremonySeen: boolean;
    platinumUnlockedAt: string | null;
    seen: SeenState | null;
    snapshots: DecisionSnapshot[];
    // v10.0.3: piso monotônico; opcional para bundles antigos conferirem.
    maxUnlockedChapter?: number;
  };
  saves: SaveRow[];
  settings: Settings;
  checksum: string;
}

/** JSON canônico: chaves de objeto ordenadas, sem espaços. */
function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "null";
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries
    .map(([key, v]) => `${JSON.stringify(key)}:${canonicalJson(v)}`)
    .join(",")}}`;
}

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

/** SHA-256 em TypeScript puro (idêntico no cliente e no servidor). */
function sha256Hex(text: string): string {
  const bytes = new TextEncoder().encode(text);
  const bitLength = bytes.length * 8;
  const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLength - 4, bitLength >>> 0);
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000));
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let block = 0; block < paddedLength; block += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(block + i * 4);
    }
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15] ?? 0;
      const b = w[i - 2] ?? 0;
      const s0 = rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3);
      const s1 = rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10);
      w[i] = ((w[i - 16] ?? 0) + s0 + (w[i - 7] ?? 0) + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + ch + (SHA256_K[i] ?? 0) + (w[i] ?? 0)) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((value) => value.toString(16).padStart(8, "0"))
    .join("");
}

function buildProfileBundle(
  profile: ProfileRow,
  settings: Settings,
): ProfileBundle {
  const unsigned: Omit<ProfileBundle, "checksum"> = {
    format: PROFILE_BUNDLE_FORMAT,
    formatVersion: PROFILE_BUNDLE_VERSION,
    gameVersion: GAME_VERSION,
    exportedAt: new Date().toISOString(),
    profile: {
      displayName: profile.displayName,
      difficulty: profile.difficulty,
      ngPlus: profile.ngPlus,
      createdAt: profile.createdAt,
    },
    progress: {
      codex: [...profile.codex],
      endings: [...profile.endings],
      achievements: [...profile.achievements],
      places: [...profile.places],
      readNodes: [...profile.readNodes],
      visitedNodes: [...profile.visitedNodes],
      endingsMeta: { ...profile.endingsMeta },
      rituals: [...profile.rituals],
      platinumCeremonySeen: profile.platinumCeremonySeen,
      platinumUnlockedAt: profile.platinumUnlockedAt,
      seen: profile.seen
        ? { codex: [...profile.seen.codex], tales: [...profile.seen.tales] }
        : null,
      // v10.0: snapshots antigos não viajam mais no backup.
      snapshots: [],
      maxUnlockedChapter: profile.maxUnlockedChapter,
    },
    saves: profile.saves.map((save) => ({
      ...save,
      clues: [...save.clues],
      items: [...save.items],
      flags: [...save.flags],
      history: [...save.history],
      reputation: { ...save.reputation },
    })),
    settings: { ...settings },
  };
  return {
    ...unsigned,
    checksum: `sha256:${sha256Hex(canonicalJson(unsigned))}`,
  };
}

function bundleToTransferCode(bundle: ProfileBundle): string {
  const bytes = new TextEncoder().encode(JSON.stringify(bundle));
  const base64url = bytesToBase64(bytes)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  return `${TRANSFER_CODE_PREFIX}${base64url}`;
}

type BundleParseResult =
  | { ok: true; bundle: ProfileBundle }
  | { ok: false; error: string };

/**
 * Lê um backup (arquivo .json ou código de transferência colado) com
 * validação estrita e mensagens em português. Nada aqui executa dados
 * importados: é só JSON conferido campo a campo (o servidor revalida com
 * schema antes de gravar).
 */
function parseProfileBundle(rawText: string): BundleParseResult {
  const text = rawText.trim();
  if (!text) {
    return { ok: false, error: "Cole o código de transferência ou escolha o arquivo de backup primeiro." };
  }
  if (new TextEncoder().encode(text).length > MAX_BUNDLE_TEXT_BYTES) {
    return {
      ok: false,
      error: "Este backup é grande demais para ser um perfil do jogo (limite de 2 MB). Confira se escolheu o arquivo certo — nenhum perfil foi alterado.",
    };
  }
  let jsonText = text;
  if (text.startsWith(TRANSFER_CODE_PREFIX)) {
    const encoded = text
      .slice(TRANSFER_CODE_PREFIX.length)
      .replace(/\s+/g, "")
      .replaceAll("-", "+")
      .replaceAll("_", "/");
    try {
      const padded = encoded + "=".repeat((4 - (encoded.length % 4)) % 4);
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
      jsonText = new TextDecoder().decode(bytes);
    } catch {
      return {
        ok: false,
        error: "Este código de transferência está incompleto ou corrompido. Copie o código inteiro de novo, sem cortar o começo nem o fim — nenhum perfil foi alterado.",
      };
    }
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      error: "Não consegui ler este backup: ele não é um arquivo nem um código válido do jogo. Nenhum perfil foi alterado.",
    };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Este backup não tem o formato de um perfil do jogo. Nenhum perfil foi alterado." };
  }
  const bundle = parsed as Partial<ProfileBundle>;
  if (bundle.format !== PROFILE_BUNDLE_FORMAT) {
    return {
      ok: false,
      error: "Este arquivo não é um backup de perfil de A Maré que Sussurra. Nenhum perfil foi alterado.",
    };
  }
  if (bundle.formatVersion !== PROFILE_BUNDLE_VERSION) {
    return {
      ok: false,
      error: `Este backup é de um formato que esta versão do jogo não conhece (formato ${String(bundle.formatVersion ?? "?")}). Atualize o jogo ou gere o backup de novo — nenhum perfil foi alterado.`,
    };
  }
  if (
    !bundle.profile ||
    typeof bundle.profile.displayName !== "string" ||
    !bundle.progress ||
    !Array.isArray(bundle.saves) ||
    !bundle.settings ||
    typeof bundle.checksum !== "string"
  ) {
    return {
      ok: false,
      error: "Este backup está incompleto (faltam partes do perfil). Gere o arquivo ou o código de novo no aparelho de origem — nenhum perfil foi alterado.",
    };
  }
  const { checksum, ...unsigned } = bundle as ProfileBundle;
  if (`sha256:${sha256Hex(canonicalJson(unsigned))}` !== checksum) {
    return {
      ok: false,
      error: "Este backup está corrompido ou foi adulterado (a soma de verificação não confere). Nenhum perfil foi alterado — gere o arquivo ou o código de novo no aparelho de origem.",
    };
  }
  return { ok: true, bundle: bundle as ProfileBundle };
}

/** Piso de capítulo do bundle (prévia): todos os sinais, nunca só finais. */
function chapterFromBundle(bundle: ProfileBundle): ChapterNumber {
  return chapterFloorFromSignals({
    stored: bundle.progress.maxUnlockedChapter ?? 1,
    endings: bundle.progress.endings,
    saves: bundle.saves.map((save) => ({
      nodeId: save.nodeId,
      history: save.history,
      flags: save.flags,
      returnNodeId: save.returnNodeId,
    })),
    visitedNodes: bundle.progress.visitedNodes,
    readNodes: bundle.progress.readNodes,
    achievements: bundle.progress.achievements,
    places: bundle.progress.places,
  });
}

/** Copia texto com reserva para WebViews sem Clipboard API. */
async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand("copy");
      area.remove();
      return copied;
    } catch {
      return false;
    }
  }
}

/** Baixa um texto como arquivo (backup do perfil). */
function downloadTextFile(filename: string, text: string): boolean {
  try {
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch {
    return false;
  }
}

// --- v9.8: reportar problema ------------------------------------------------
// Só contexto técnico automático — nunca conteúdo de save nem dados
// pessoais; nome do perfil apenas se o jogador marcar. Nada é enviado
// sozinho: o jogador copia/compartilha o texto pronto.
const REPORT_CATEGORIES = [
  "Travou/quebrou",
  "Visual",
  "Som",
  "Texto",
  "Outro",
] as const;

function userAgentSummary(): string {
  const ua = navigator.userAgent;
  const system = /Android/i.test(ua)
    ? "Android"
    : /iPhone|iPad|iPod/i.test(ua)
      ? "iOS"
      : /Windows/i.test(ua)
        ? "Windows"
        : /Macintosh|Mac OS/i.test(ua)
          ? "macOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "sistema desconhecido";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /OPR\//i.test(ua)
      ? "Opera"
      : /Firefox\//i.test(ua)
        ? "Firefox"
        : /Chrome\//i.test(ua)
          ? "Chrome"
          : /Safari\//i.test(ua)
            ? "Safari"
            : "navegador desconhecido";
  const versionMatch =
    ua.match(/(?:Chrome|Firefox|Edg|OPR|Version)\/(\d+)/i)?.[1] ?? null;
  const form = /iPad|Tablet/i.test(ua)
    ? "tablet"
    : /Mobi|Android|iPhone/i.test(ua)
      ? "celular"
      : "computador";
  return `${system} • ${browser}${versionMatch ? ` ${versionMatch}` : ""} • ${form}`;
}

interface ReportContext {
  chapter: ChapterNumber | null;
  nodeId: string | null;
  location: string | null;
  difficulty: Difficulty;
  lastChoices: string[];
  profileName: string | null;
}

function buildProblemReport(
  category: string,
  description: string,
  includeProfileName: boolean,
  context: ReportContext,
): string {
  const now = new Date();
  const lines: string[] = [
    "RELATÓRIO DE PROBLEMA — A MARÉ QUE SUSSURRA",
    `Categoria: ${category}`,
    `Descrição: ${description.trim() || "(sem descrição)"}`,
    "— Contexto técnico (automático) —",
    `Versão do jogo: ${GAME_VERSION} (teste interno)`,
  ];
  if (context.chapter && context.nodeId) {
    const chapterInfo = CHAPTERS[context.chapter - 1];
    lines.push(
      `Capítulo: ${chapterInfo ? `${chapterInfo.numeral} — ${chapterInfo.title}` : CHAPTER_ROMAN[context.chapter]}`,
      `Cena (nó): ${context.nodeId}`,
      `Lugar: ${context.location ?? "—"}`,
    );
  } else {
    lines.push("Capítulo/cena: menu, sem partida em andamento");
  }
  lines.push(
    `Dificuldade: ${difficultyInfo(context.difficulty).label}`,
    `Aparelho/navegador: ${userAgentSummary()}`,
    `Tela: ${window.innerWidth}×${window.innerHeight} (densidade ${window.devicePixelRatio || 1})`,
    `Data/hora: ${now.toLocaleString("pt-BR")}`,
  );
  const last = context.lastChoices.slice(-3);
  lines.push(
    last.length
      ? `Últimas escolhas: ${last.map((label, i) => `${i + 1}) ${label}`).join("  ")}`
      : "Últimas escolhas: nenhuma nesta sessão",
  );
  if (includeProfileName && context.profileName) {
    lines.push(`Perfil: ${context.profileName}`);
  }
  return lines.join("\n");
}

// --- v9.8: conforto de leitura ----------------------------------------------
/** Altura de linha do texto da história (normal = comportamento anterior). */
function readingLineHeight(settings: Settings, immersive: boolean): number {
  if (settings.lineHeight === "compacta") return 1.45;
  if (settings.lineHeight === "espacosa") return 2.05;
  return immersive ? 1.9 : 1.625;
}

/** Largura do painel de leitura no Modo Imersivo. */
function immersiveWidthClass(settings: Settings): string {
  return settings.immersiveWidth === "estreita"
    ? "max-w-[52ch]"
    : settings.immersiveWidth === "larga"
      ? "max-w-[84ch]"
      : "max-w-[68ch]";
}

// --- v9.4: viagem rápida entre lugares já visitados do capítulo ----------
// Custo = menor caminho (Dijkstra) pelos custos existentes das escolhas,
// sem dormir nem vigiar no caminho; nunca gratuito. Destino só aparece se
// já foi visitado nesta partida (histórico ou flag visto:) — sem spoiler.
// Restrições: se TODAS as rotas de entrada exigem horário/item/flag que o
// jogador não cumpre agora, o destino aparece bloqueado com o motivo.
function travelCost(fromId: string, toId: string): number | null {
  if (fromId === toId) return 0;
  const dist = new Map<string, number>([[fromId, 0]]);
  const visited = new Set<string>();
  for (;;) {
    let current: string | null = null;
    let best = Infinity;
    for (const [id, d] of dist) {
      if (!visited.has(id) && d < best) {
        best = d;
        current = id;
      }
    }
    if (current === null) return null;
    if (current === toId) return best;
    visited.add(current);
    const node = NODES[current];
    const edges: { next: string; minutes: number }[] = [];
    if (node?.next && node.next !== "__return__") {
      edges.push({ next: node.next, minutes: Math.max(5, node.minutes) });
    }
    for (const choice of node?.choices ?? []) {
      if (choice.sleep || choice.next === "__return__" || choice.next === current) {
        continue;
      }
      edges.push({ next: choice.next, minutes: Math.max(5, choice.minutes) });
    }
    // Voltar pela mesma estrada custa o mesmo que ir: arestas reversas
    // das rotas existentes (capítulos lineares também ganham volta).
    for (const other of Object.values(NODES)) {
      if (other.next === current) {
        edges.push({ next: other.id, minutes: Math.max(5, other.minutes) });
      }
      for (const choice of other.choices ?? []) {
        if (
          choice.next === current &&
          !choice.sleep &&
          other.id !== current
        ) {
          edges.push({ next: other.id, minutes: Math.max(5, choice.minutes) });
        }
      }
    }
    for (const edge of edges) {
      const nextDist = best + edge.minutes;
      if (nextDist < (dist.get(edge.next) ?? Infinity)) {
        dist.set(edge.next, nextDist);
      }
    }
  }
}

function travelLock(destinationId: string, game: GameState): string | null {
  const inbound: Choice[] = [];
  for (const node of Object.values(NODES)) {
    for (const choice of node.choices ?? []) {
      if (choice.next === destinationId && !choice.sleep) inbound.push(choice);
    }
  }
  if (inbound.length === 0) return null;
  const hourChoices = inbound.filter((c) => c.requiresHour);
  if (
    hourChoices.length === inbound.length &&
    hourChoices.every(
      (c) =>
        c.requiresHour &&
        !hourInWindow(game.clockMinutes, c.requiresHour.from, c.requiresHour.to),
    )
  ) {
    return hourChoices[0]?.requiresHour?.reason ?? "Fechado neste horário.";
  }
  const itemChoices = inbound.filter((c) => c.requiresItem);
  if (
    itemChoices.length === inbound.length &&
    itemChoices.every((c) => c.requiresItem && !game.items.includes(c.requiresItem))
  ) {
    const item = itemChoices[0]?.requiresItem ?? "";
    return `Requer: ${ITEMS[item] ?? item}`;
  }
  const flagChoices = inbound.filter((c) => c.requiresFlag);
  if (
    flagChoices.length === inbound.length &&
    flagChoices.every((c) => c.requiresFlag && !game.flags.includes(c.requiresFlag))
  ) {
    return "Ainda não é hora de voltar para lá.";
  }
  return null;
}

interface TravelDestination {
  nodeId: string;
  location: string;
  minutes: number;
  lock: string | null;
}

function travelDestinations(game: GameState): TravelDestination[] {
  const chapter = chapterOfNodeId(game.nodeId);
  const hubs = TRAVEL_HUBS[chapter] ?? [];
  if (!hubs.includes(game.nodeId)) return [];
  const destinations: TravelDestination[] = [];
  for (const hubId of hubs) {
    if (hubId === game.nodeId) continue;
    const visited =
      game.history.includes(hubId) || game.flags.includes(`visto:${hubId}`);
    if (!visited) continue;
    const cost = travelCost(game.nodeId, hubId);
    if (cost === null) continue;
    destinations.push({
      nodeId: hubId,
      location: NODES[hubId]?.location ?? hubId,
      minutes: Math.max(5, cost),
      lock: travelLock(hubId, game),
    });
  }
  return destinations.sort((a, b) => a.minutes - b.minutes);
}

// --- v10.1: Mapa de Porto Cinzento (frente visual da viagem rápida) -------
// O mapa NÃO cria destinos novos: os lugares viajáveis são exatamente os de
// travelDestinations() — hubs do capítulo atual já visitados nesta partida,
// com o mesmo custo (caminho mais curto, mín. 5 min) e as mesmas travas de
// horário/item/flag. Viajar pelo mapa dispara a mesma Choice da lista antiga
// da viagem rápida, então relógio, cansaço, texto de revisita, flags, piso
// de capítulo e desbloqueios se comportam igual — o sistema de capítulos
// fica intacto e visita a lugares de capítulos anteriores continua sendo
// decisão separada (aqui, o cartão explica por que a maré não leva).
// Cartografia sem spoiler: região sem nenhum lugar do álbum visitado pelo
// perfil fica sob uma névoa de papel de bordas desfeitas marcada com um
// cadeado desenhado em nanquim (sem nome; tocar mostra só o mistério); ao
// visitar, o desenho e o rótulo da arte aparecem. Os 23 lugares do álbum
// são agrupados em 9 regiões desenhadas na placa do mapa.
interface MapRegion {
  id: string;
  name: string;
  /** Centro do hotspot, em % da placa (calibrado sobre a arte). */
  x: number;
  y: number;
  /** Névoa de papel (elipse de bordas desfeitas) sobre desenho+rótulo
   *  enquanto a região não foi visitada, em % da placa. */
  cover: { left: number; top: number; width: number; height: number };
  placeIds: string[];
}

const MAP_REGIONS: MapRegion[] = [
  {
    id: "farol",
    name: "Farol de Pedra Negra",
    x: 16,
    y: 20,
    cover: { left: 1, top: 6, width: 24, height: 48 },
    placeIds: [
      "farol",
      "escada-farol",
      "sala-lente",
      "mecanismo-farol",
      "caverna-farol",
      "olho-final",
      "quarto-de-tobias",
    ],
  },
  {
    id: "vila",
    name: "Vila de Porto Cinzento",
    x: 50,
    y: 39,
    cover: { left: 37, top: 27, width: 25, height: 20 },
    placeIds: ["porto-cinzento", "vila-inundada"],
  },
  {
    id: "rua-redes",
    name: "Rua das Redes",
    x: 42,
    y: 53,
    cover: { left: 36, top: 47, width: 16, height: 11 },
    placeIds: ["rua-redes"],
  },
  {
    id: "pensao",
    name: "Pensão da Dona Odete",
    x: 66,
    y: 38,
    cover: { left: 58, top: 34, width: 9, height: 19 },
    placeIds: ["pensao"],
  },
  {
    id: "arquivo",
    name: "Arquivo da Vila",
    x: 70,
    y: 49,
    cover: { left: 66, top: 44, width: 15, height: 13 },
    placeIds: ["arquivo", "arquivo-nomes"],
  },
  {
    id: "capela",
    name: "Capela e o Sino",
    x: 81,
    y: 44,
    cover: { left: 76, top: 36, width: 17, height: 18 },
    placeIds: ["capela"],
  },
  {
    id: "cais",
    name: "O Cais",
    x: 41,
    y: 63,
    cover: { left: 32, top: 55, width: 21, height: 16 },
    placeIds: ["cais", "barco-silas"],
  },
  {
    id: "praia",
    name: "A Praia",
    x: 63,
    y: 59,
    cover: { left: 54, top: 52, width: 20, height: 12 },
    placeIds: ["praia", "praia-exposta", "mare-parada"],
  },
  {
    id: "cidade",
    name: "Cidade Submersa",
    x: 53,
    y: 84,
    cover: { left: 36, top: 71, width: 42, height: 27 },
    placeIds: ["cidade-submersa", "casa-tobias", "rua-dos-ecos", "abismo"],
  },
];

/** Região do mapa de cada hub da viagem rápida (todos os capítulos). */
const MAP_HUB_REGION: Record<string, string> = {
  rua: "rua-redes",
  pensao1: "pensao",
  arquivo_mais: "arquivo",
  farol_base: "farol",
  c2_praia: "praia",
  c2_ruas: "cidade",
  c2_capela: "capela",
  c2_sala: "cidade",
  c3_hub: "arquivo",
  c3_sala: "arquivo",
  c3_farol: "farol",
  c4_hub: "vila",
  c4_caverna: "farol",
  c4_farol: "farol",
  c5_hub: "praia",
  c5_cidade: "cidade",
  c5_caverna: "farol",
  c5_farol: "farol",
  c6_hub: "praia",
  c6_cidade_ecos: "cidade",
  c6_caverna: "farol",
  c7_manha: "praia",
  c7_cidade: "cidade",
};

function mapRegionForPlace(placeId: string): MapRegion | null {
  return MAP_REGIONS.find((region) => region.placeIds.includes(placeId)) ?? null;
}

/** Região onde o jogador está agora (hub atual ou lugar da cena atual). */
function mapCurrentRegion(game: GameState): MapRegion | null {
  const hubRegion = MAP_HUB_REGION[game.nodeId];
  if (hubRegion) {
    return MAP_REGIONS.find((region) => region.id === hubRegion) ?? null;
  }
  const place = placeForNode(game.nodeId);
  return place ? mapRegionForPlace(place.id) : null;
}

/**
 * Nota narrativa de lugar selado pela história. É só leitura do estado:
 * não bloqueia nada além das travas que a viagem rápida já aplica.
 */
function mapSealedNote(regionId: string, game: GameState | null): string | null {
  if (!game) return null;
  if (
    regionId === "cidade" &&
    (game.flags.includes("ritual_rua_selada") ||
      game.flags.includes("cap2_cidade-selada"))
  ) {
    return "Uma rua daqui foi fechada com sal e mapa, por suas mãos. O selo continua no desenho — riscado, como quem assina e não desassina.";
  }
  return null;
}

/** Cadeado desenhado em nanquim: traço irregular, hachura e uma ondinha
 *  de cartógrafo embaixo — marca no papel, não ícone de interface. */
function InkPadlock({ size = 34, tilt = 0 }: { size?: number; tilt?: number }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.18)}
      viewBox="0 0 48 57"
      aria-hidden
      style={{ transform: `rotate(${tilt}deg)`, filter: "drop-shadow(0 1px 1px rgba(42,32,19,0.45))" }}
    >
      {/* arco do cadeado, traço duplo como pena que repassa a linha */}
      <path d="M14.5 25 V16.5 a9.5 9.5 0 0 1 19 0 V25" fill="none" stroke="#2a2013" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M17.5 25 V17 a6.5 6.5 0 0 1 13 0 V25" fill="none" stroke="#2a2013" strokeWidth="1.1" opacity="0.55" strokeLinecap="round" />
      {/* corpo levemente torto, preenchido de papel */}
      <path d="M9.5 24.5 L38.5 23.5 L37 48.5 L11 49.5 Z" fill="rgba(238,227,198,0.94)" stroke="#2a2013" strokeWidth="2.6" strokeLinejoin="round" />
      {/* hachura nos cantos */}
      <path d="M12 45 l4 -3 M12.5 41.5 l4 -3 M33 45.5 l3.5 -3 M32.5 42 l3.5 -3" stroke="#2a2013" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
      {/* buraco da fechadura */}
      <circle cx="24" cy="33.5" r="3.4" fill="#2a2013" />
      <path d="M22.6 35.5 L25.4 35.5 L26.2 42 L21.8 42 Z" fill="#2a2013" />
      {/* ondinha do cartógrafo sob o cadeado */}
      <path d="M13 54 q3.5 -2.6 7 0 q3.5 2.6 7 0 q3.5 -2.6 7 0" fill="none" stroke="#2a2013" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

function MapOverlay({
  game,
  visited,
  difficulty,
  onTravel,
  onClose,
}: {
  /** Partida atual do perfil ativo; null = mapa só para olhar (álbum/menu). */
  game: GameState | null;
  visited: Map<string, string | null>;
  difficulty: Difficulty;
  onTravel: (dest: TravelDestination) => void;
  onClose: () => void;
}) {
  const destinations = useMemo(
    () => (game ? travelDestinations(game) : []),
    [game],
  );
  const currentRegion = game ? mapCurrentRegion(game) : null;
  const chapter = game ? chapterOfNodeId(game.nodeId) : null;
  const atHub =
    game !== null &&
    chapter !== null &&
    (TRAVEL_HUBS[chapter] ?? []).includes(game.nodeId);

  const destinationsOf = (regionId: string) =>
    destinations.filter((dest) => MAP_HUB_REGION[dest.nodeId] === regionId);
  const isRevealed = (region: MapRegion) =>
    region.placeIds.some((placeId) => visited.has(placeId)) ||
    currentRegion?.id === region.id ||
    destinationsOf(region.id).length > 0;
  const revealedRegions = MAP_REGIONS.filter(isRevealed);

  const [selectedId, setSelectedId] = useState<string | null>(
    () => currentRegion?.id ?? revealedRegions[0]?.id ?? null,
  );
  const selected =
    MAP_REGIONS.find(
      (region) => region.id === selectedId && isRevealed(region),
    ) ?? null;
  const lockedRegions = MAP_REGIONS.filter((region) => !isRevealed(region));
  const selectedLocked =
    MAP_REGIONS.find(
      (region) => region.id === selectedId && !isRevealed(region),
    ) ?? null;

  // --- v10.1: mapa em tela cheia ---------------------------------------
  // Ícone discreto no canto da placa expande o mapa para a tela toda.
  // Fullscreen API sobre a raiz do mapa, best-effort (como o Imersivo);
  // onde a API não existe/é recusada — ou já há outro fullscreen ativo
  // (o do Imersivo) — vale o layout expandido ocupando toda a viewport,
  // sem erro para o jogador. Expandir/recolher não remonta o estado:
  // região selecionada, cartão e partida ficam como estavam; só a
  // placa muda de tamanho (hotspots em % realinham sozinhos).
  const [expanded, setExpanded] = useState(false);
  const expandedRef = useRef(false);
  expandedRef.current = expanded;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mapAreaRef = useRef<HTMLDivElement | null>(null);
  const [mapAreaSize, setMapAreaSize] = useState<{
    w: number;
    h: number;
  } | null>(null);
  // Elemento que ESTE mapa colocou em fullscreen do navegador (se
  // algum): sair dele por Esc/gesto recolhe para o mapa normal, sem
  // fechar o mapa — e nunca derruba o fullscreen do Imersivo.
  const ownFullscreenRef = useRef<HTMLElement | null>(null);

  const exitOwnFullscreen = useCallback(() => {
    try {
      if (
        ownFullscreenRef.current &&
        document.fullscreenElement === ownFullscreenRef.current
      ) {
        const done = document.exitFullscreen();
        if (done && typeof done.catch === "function") done.catch(() => {});
      }
    } catch {
      // Nada a sair: o layout já recolheu.
    }
  }, []);

  const enterExpanded = useCallback(() => {
    setExpanded(true);
    try {
      const el = rootRef.current as
        | (HTMLDivElement & {
            webkitRequestFullscreen?: () => Promise<void> | void;
          })
        | null;
      // Já em fullscreen (ex.: Imersivo): só o layout expande, sem
      // roubar nem derrubar o fullscreen que já existe.
      if (!el || document.fullscreenElement) return;
      const request = el.requestFullscreen ?? el.webkitRequestFullscreen;
      if (!request) return;
      ownFullscreenRef.current = el;
      const result = request.call(el);
      if (result && typeof (result as Promise<void>).catch === "function") {
        (result as Promise<void>).catch(() => {
          // Recusado (iframe sem permissão etc.): o expandido
          // full-viewport continua valendo.
          ownFullscreenRef.current = null;
        });
      }
    } catch {
      ownFullscreenRef.current = null;
    }
  }, []);

  const exitExpanded = useCallback(() => {
    setExpanded(false);
    exitOwnFullscreen();
  }, [exitOwnFullscreen]);

  const handleClose = useCallback(() => {
    exitOwnFullscreen();
    onClose();
  }, [exitOwnFullscreen, onClose]);

  const handleTravel = useCallback(
    (dest: TravelDestination) => {
      exitOwnFullscreen();
      onTravel(dest);
    },
    [exitOwnFullscreen, onTravel],
  );

  // Sair do fullscreen do navegador (Esc, gesto do sistema) recolhe o
  // mapa expandido para o normal — seleção e cartão preservados.
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && ownFullscreenRef.current) {
        ownFullscreenRef.current = null;
        setExpanded(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  // Desmontar (fechar/viajar) nunca deixa o navegador preso no
  // fullscreen do mapa.
  useEffect(
    () => () => {
      try {
        if (
          ownFullscreenRef.current &&
          document.fullscreenElement === ownFullscreenRef.current
        ) {
          const done = document.exitFullscreen();
          if (done && typeof done.catch === "function") done.catch(() => {});
        }
      } catch {
        // Idem: nada a sair.
      }
    },
    [],
  );

  // Mede a área do mapa expandido para a placa (1280×853 da arte) caber
  // inteira sem cortar em nenhuma orientação: a maior que couber.
  useEffect(() => {
    if (!expanded) return;
    const area = mapAreaRef.current;
    if (!area || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) setMapAreaSize({ w: rect.width, h: rect.height });
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, [expanded]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (expandedRef.current) {
        // Esc recolhe para o mapa normal em vez de fechar — inclusive
        // em fullscreen do navegador, saindo dele aqui (se o navegador
        // também tratar a tecla, o fullscreenchange só confirma).
        exitExpanded();
        return;
      }
      handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exitExpanded, handleClose]);

  const night = game ? isNightClock(game.clockMinutes) : false;
  const highTide = game ? tideLabel(game.clockMinutes) === "maré alta" : false;
  const selectedPlaces = selected
    ? selected.placeIds
        .map((placeId) => PLACES.find((place) => place.id === placeId))
        .filter(
          (place): place is (typeof PLACES)[number] =>
            !!place && visited.has(place.id),
        )
    : [];
  const selectedDestinations = selected ? destinationsOf(selected.id) : [];
  const selectedSealed = selected ? mapSealedNote(selected.id, game) : null;
  const regionHasChapterHub =
    selected !== null &&
    chapter !== null &&
    (TRAVEL_HUBS[chapter] ?? []).some(
      (hubId) => MAP_HUB_REGION[hubId] === selected.id,
    );

  const travelExplanation = (): string | null => {
    if (!selected || selectedDestinations.length > 0) return null;
    if (!game) {
      return "O mapa guarda os lugares que você já conhece. Para viajar por ele, entre numa partida e abra o mapa de um lugar principal do capítulo.";
    }
    if (currentRegion?.id === selected.id) {
      return "Você já está aqui. Toque noutro lugar desenhado para ver o caminho.";
    }
    if (!atHub) {
      return "A viagem pelo mapa parte dos lugares principais do capítulo. Chegue a um deles pelo caminho da história e o mapa leva você aos outros que já conhece neste capítulo.";
    }
    if (regionHasChapterHub) {
      return "Você ainda não passou por lá nesta partida — o mapa só leva aonde os seus pés já estiveram neste capítulo. Vá uma vez pelo caminho da história e o lugar entra na rota.";
    }
    return "A maré deste capítulo não leva até lá. O lugar continua no seu mapa, como memória do caminho — mas voltar a ele é história de outro capítulo, e escolha feita não tem volta.";
  };
  const explanation = travelExplanation();

  // Largura da placa expandida: a maior que cabe na área (proporção
  // 1280×853 da arte), para hotspots/cadeados/selos em % seguirem
  // alinhados sobre o desenho em qualquer tamanho de tela.
  const plateWidth =
    expanded && mapAreaSize
      ? Math.max(0, Math.min(mapAreaSize.w, mapAreaSize.h * (1280 / 853)))
      : null;

  const headerEl = (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display flex items-center gap-2 text-[13px] font-black tracking-[0.1em] text-[#f0e6d2] min-[420px]:text-[15px] sm:text-xl sm:tracking-[0.18em]">
              <MapIcon className="h-5 w-5 shrink-0 text-[#c8aa6e]" aria-hidden />
              MAPA DE PORTO CINZENTO
            </h2>
            <p className="font-story mt-1 text-[15px] italic leading-snug text-[#a09b8c]">
              {game
                ? `Dia ${game.day} • ${formatClock(game.clockMinutes)} • ${periodLabel(game.clockMinutes)} • ${tideLabel(game.clockMinutes)}`
                : `${visited.size} de ${PLACES.length} lugares desenhados no seu mapa.`}
            </p>
          </div>
          <button
            type="button"
            aria-label="Fechar o mapa"
            onClick={handleClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c8aa6e] hover:border-[#c8aa6e]"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
  );

  const plateEl = (
        <div
          className="relative overflow-hidden border border-[#463714]"
          style={
            plateWidth ? { width: `${plateWidth}px` } : { width: "100%" }
          }
        >
          <InkImg
            src={mapaPortoCinzento}
            small={mapaPortoCinzento768}
            sizes="(max-width: 768px) 100vw, 1280px"
            alt={`Mapa desenhado em nanquim preto sobre papel envelhecido de Porto Cinzento, com rosa dos ventos e escala de cem passos. Lugares já desenhados: ${revealedRegions.length > 0 ? revealedRegions.map((region) => region.name).join(", ") : "nenhum ainda"}. Lugares ainda não visitados aparecem sob névoa de papel marcada com um cadeado desenhado em nanquim, sem nome.`}
            className="block h-auto w-full select-none"
          />
          {/* Névoa de papel sobre região ainda não descoberta: bordas
              desfeitas, sem nome — o cadeado em nanquim vem por cima. */}
          {lockedRegions.map((region) => (
            <span
              key={`cover-${region.id}`}
              aria-hidden
              className="map-lock-veil pointer-events-none absolute"
              style={{
                left: `${region.cover.left - 4}%`,
                top: `${region.cover.top - 4}%`,
                width: `${region.cover.width + 8}%`,
                height: `${region.cover.height + 8}%`,
                opacity: 0.98,
              }}
            />
          ))}
          {/* Véu de maré alta sobre praia e cidade submersa. */}
          {highTide && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%]"
              style={{
                background:
                  "linear-gradient(to top, rgba(6,70,84,0.42), rgba(6,70,84,0.14) 55%, transparent)",
              }}
            />
          )}
          {/* Noite: o mapa escurece junto com a vila. */}
          {night && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[#0a1a33]/45"
            />
          )}
          {lockedRegions.map((region, index) => {
            const isSelected = selectedLocked?.id === region.id;
            return (
              <button
                key={`lock-${region.id}`}
                type="button"
                aria-label="Lugar ainda não descoberto. A maré ainda não te levou até aqui"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(region.id)}
                className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                style={{ left: `${region.x}%`, top: `${region.y}%`, zIndex: isSelected ? 3 : 1 }}
              >
                <span
                  aria-hidden
                  className={`flex items-center justify-center rounded-full ${
                    isSelected
                      ? "h-11 w-11 border-2 border-dashed border-[#5d4310] bg-[#f4ead0]/55"
                      : "h-11 w-11 border border-transparent"
                  }`}
                >
                  <InkPadlock size={30} tilt={[-4, 3, -2, 4, -3, 2, -4, 3, -2][index % 9] ?? 0} />
                </span>
              </button>
            );
          })}
          {revealedRegions.map((region) => {
            const isCurrent = currentRegion?.id === region.id;
            const isSelected = selected?.id === region.id;
            const travelable = destinationsOf(region.id).some(
              (dest) => !dest.lock,
            );
            return (
              <button
                key={region.id}
                type="button"
                aria-label={
                  isCurrent
                    ? `${region.name} — você está aqui. Ver cartão do lugar`
                    : `Ver ${region.name} no mapa`
                }
                aria-pressed={isSelected}
                onClick={() => setSelectedId(region.id)}
                className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                style={{
                  left: `${region.x}%`,
                  top: `${region.y}%`,
                  zIndex: isSelected ? 3 : isCurrent ? 2 : 1,
                }}
              >
                <span
                  aria-hidden
                  className={`relative flex items-center justify-center rounded-full ${
                    isCurrent
                      ? "map-current-pulse h-8 w-8 border-2 border-[#0ac8b9] bg-[#005a82] shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
                      : isSelected
                        ? "h-8 w-8 border-2 border-[#5d4310] bg-[#f4ead0]/85 shadow-[0_0_0_3px_rgba(244,234,208,0.45),0_2px_8px_rgba(42,32,19,0.5)]"
                        : travelable
                          ? "h-6 w-6 border-2 border-[#0b5a52] bg-[#f4ead0]/70 shadow-[0_1px_5px_rgba(42,32,19,0.45)]"
                          : "h-6 w-6 border-[1.5px] border-[#5d4310]/80 bg-[#f4ead0]/55 shadow-[0_1px_5px_rgba(42,32,19,0.4)]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rotate-45 ${
                      isCurrent ? "bg-[#f0e6d2]" : travelable ? "bg-[#0b5a52]" : "bg-[#5d4310]"
                    }`}
                  />
                  {isCurrent && (
                    <span className="font-display absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap border border-[#0ac8b9] bg-[#050d1a]/92 px-1.5 py-0.5 text-[8px] font-black tracking-[0.14em] text-[#0ac8b9]">
                      VOCÊ ESTÁ AQUI
                    </span>
                  )}
                </span>
              </button>
            );
          })}
          {/* v10.2: baixar a arte do mapa, ao lado do ícone de tela
              cheia, no mesmo padrão dourado e alvo de 44px. */}
          <DownloadArtButton
            src={mapaPortoCinzento}
            fileName={artFileName("mapa de Porto Cinzento")}
            label="Baixar a imagem do Mapa de Porto Cinzento"
            className="absolute right-[58px] top-2 z-[5]"
          />
          {/* Tela cheia: ícone pequeno no canto da placa, alvo de 44px. */}
          <button
            type="button"
            aria-label={
              expanded
                ? "Sair da tela cheia do mapa"
                : "Ver o mapa em tela cheia"
            }
            aria-pressed={expanded}
            title={expanded ? "Sair da tela cheia" : "Mapa em tela cheia"}
            onClick={expanded ? exitExpanded : enterExpanded}
            className="map-fullscreen-btn absolute right-2 top-2 z-[5] flex h-11 w-11 items-center justify-center"
          >
            {expanded ? (
              <Minimize2 className="h-[18px] w-[18px]" aria-hidden />
            ) : (
              <Maximize2 className="h-[18px] w-[18px]" aria-hidden />
            )}
          </button>
        </div>
  );

  const panelEl = (
    <>
        <p className="font-story mt-2.5 text-center text-[13px] italic text-[#a09b8c]">
          Toque num selo para ver a região
          {currentRegion ? " • o selo azul é onde você está" : ""}
          {lockedRegions.length > 0
            ? " • cadeado em nanquim é lugar ainda não descoberto"
            : ""}
          {expanded
            ? ""
            : " • o ícone no canto da placa abre o mapa em tela cheia"}
          .
        </p>
        {revealedRegions.length > 0 ? (
          <div
            className="mt-1 flex flex-wrap items-center justify-center gap-x-1 gap-y-0"
            role="group"
            aria-label="Lugares desenhados no mapa"
          >
            {revealedRegions.map((region) => (
              <button
                key={`chip-${region.id}`}
                type="button"
                aria-pressed={selected?.id === region.id}
                aria-label={`Ver ${region.name} no mapa`}
                onClick={() => setSelectedId(region.id)}
                className={`font-display min-h-11 px-2.5 py-2 text-[11px] font-bold tracking-[0.1em] underline-offset-4 ${
                  selected?.id === region.id
                    ? "text-[#0ac8b9] underline decoration-2"
                    : "text-[#c8aa6e] hover:text-[#f0e6d2] hover:underline"
                }`}
              >
                {(
                  {
                    farol: "FAROL",
                    vila: "VILA",
                    "rua-redes": "RUA DAS REDES",
                    pensao: "PENSÃO",
                    arquivo: "ARQUIVO",
                    capela: "CAPELA",
                    cais: "CAIS",
                    praia: "PRAIA",
                    cidade: "CIDADE SUBMERSA",
                  } as Record<string, string>
                )[region.id] ?? region.name.toUpperCase()}
                {currentRegion?.id === region.id ? " • AQUI" : ""}
              </button>
            ))}
          </div>
        ) : (
          <p className="font-story mt-2 text-center text-[16px] italic leading-relaxed text-[#a09b8c]">
            Nenhum lugar desenhado ainda — só os cadeados do cartógrafo.
            Conforme você visita Porto Cinzento, cada lugar entra no mapa
            nomeado, e o cadeado dele se abre.
          </p>
        )}

        {selectedLocked && (
          <article className="fade-up mx-auto mt-2 flex max-w-md flex-col items-center border border-[#463714] bg-[#0e1a2e] px-5 py-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f4ead0]">
              <InkPadlock size={30} tilt={-3} />
            </span>
            <p className="font-story mt-2.5 text-[17px] italic leading-relaxed text-[#d8cfb8]">
              A maré ainda não te levou até aqui.
            </p>
            <p className="font-story mt-1 text-[14px] leading-snug text-[#a09b8c]">
              Continue a história — quando seus pés chegarem lá, o
              cartógrafo desenha o lugar, escreve o nome e abre o cadeado.
            </p>
          </article>
        )}

        {selected && (
          <article className="fade-up mt-2 border border-[#463714] bg-[#0e1a2e] p-4 sm:p-5">
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#0ac8b9]">
              {currentRegion?.id === selected.id
                ? "VOCÊ ESTÁ AQUI"
                : selectedDestinations.length > 0
                  ? "DESTINO DESTE CAPÍTULO"
                  : "LUGAR JÁ VISITADO"}
              {night ? " • NOITE" : ""}
              {highTide ? " • MARÉ ALTA" : ""}
            </p>
            <h3 className="font-display mt-1.5 text-2xl font-black leading-tight">
              {selected.name}
            </h3>
            {selectedPlaces.length > 0 ? (
              <div className="mt-2">
                <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
                  {selectedPlaces[0]?.description}
                </p>
                {selectedPlaces.length > 1 && (
                  <p className="font-story mt-1.5 text-[14px] italic text-[#a09b8c]">
                    Você conhece {selectedPlaces.length} lugares nesta
                    região — as descrições completas estão no Álbum.
                  </p>
                )}
              </div>
            ) : (
              <p className="font-story mt-2 text-[17px] leading-relaxed text-[#d8cfb8]">
                Você conhece o caminho até aqui — os pés lembram antes do
                papel. O desenho completo entra no álbum quando a história
                pousar neste lugar.
              </p>
            )}
            {selectedSealed && (
              <p className="font-story mt-3 border border-[#463714] bg-[#091428] px-3.5 py-2.5 text-[15px] italic leading-relaxed text-[#d8cfb8]">
                <span className="font-display mr-2 text-[10px] font-bold not-italic tracking-[0.22em] text-[#c8aa6e]">
                  SELADO
                </span>
                {selectedSealed}
              </p>
            )}
            {selectedDestinations.length > 0 && game && (
              <div className="mt-4 grid gap-2">
                {selectedDestinations.map((dest) => {
                  const effective = effectiveChoiceMinutes(
                    {
                      label: `Viajar para ${dest.location}`,
                      minutes: dest.minutes,
                      next: dest.nodeId,
                    },
                    game,
                    difficulty,
                  );
                  return (
                    <button
                      key={dest.nodeId}
                      type="button"
                      disabled={!!dest.lock}
                      aria-label={
                        dest.lock
                          ? `Ir para ${dest.location} (${dest.lock})`
                          : `Ir para ${dest.location}`
                      }
                      onClick={() => handleTravel(dest)}
                      className="btn-play font-display flex min-h-[52px] flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-3 text-sm font-black tracking-[0.16em]"
                    >
                      {dest.lock ? (
                        <Lock className="h-4 w-4 shrink-0" aria-hidden />
                      ) : (
                        <MapIcon className="h-4 w-4 shrink-0" aria-hidden />
                      )}
                      <span>
                        IR PARA LÁ
                        {selectedDestinations.length > 1
                          ? ` — ${dest.location.toUpperCase()}`
                          : ""}
                      </span>
                      <span className="border border-[#f0e6d2]/50 bg-[#050d1a]/45 px-1.5 py-0.5 text-[10px] font-bold tabular-nums tracking-wide">
                        +{formatDuration(effective.minutes)} →{" "}
                        {formatClock(
                          (game.clockMinutes + effective.minutes) % 1440,
                        )}
                        {effective.note ? ` (${effective.note})` : ""}
                      </span>
                      {dest.lock && (
                        <span className="font-story w-full text-center text-[14px] font-normal italic normal-case tracking-normal">
                          {dest.lock}
                        </span>
                      )}
                    </button>
                  );
                })}
                <p className="font-story text-[14px] italic leading-snug text-[#a09b8c]">
                  O relógio anda o mesmo que andando — a maré não dá carona.
                </p>
              </div>
            )}
            {explanation && (
              <p className="font-story mt-4 border border-[#463714] bg-[#091428] px-3.5 py-2.5 text-[15px] italic leading-relaxed text-[#d8cfb8]">
                {explanation}
              </p>
            )}
          </article>
        )}

        <button
          type="button"
          onClick={handleClose}
          className="btn-gold font-display mt-4 flex min-h-11 w-full items-center justify-center px-5 py-3 text-sm font-bold tracking-[0.2em]"
        >
          VOLTAR
        </button>
    </>
  );

  // Expandido: mapa ocupando a tela toda (placa no maior tamanho que
  // couber, sem cortar o desenho) e o painel — cabeçalho, chips,
  // cartão e voltar — abaixo no retrato, ao lado na paisagem larga.
  if (expanded) {
    return (
      <div
        ref={rootRef}
        className="fixed inset-0 z-[60] bg-[#050d1a]"
        role="dialog"
        aria-modal="true"
        aria-label="Mapa de Porto Cinzento em tela cheia"
      >
        <div className="fade-up flex screen-h w-full flex-col min-[720px]:landscape:flex-row">
          <div
            ref={mapAreaRef}
            className="relative flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden min-[720px]:landscape:p-3"
          >
            {plateEl}
          </div>
          <div className="max-h-48s shrink-0 overflow-y-auto overscroll-contain border-t border-[#463714] bg-[#0a1428] p-3 pb-safe sm:p-5 min-[720px]:landscape:max-h-none min-[720px]:landscape:w-[360px] min-[720px]:landscape:border-l min-[720px]:landscape:border-t-0">
            {headerEl}
            {panelEl}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/80 p-2 pb-safe sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Mapa de Porto Cinzento"
      onClick={handleClose}
    >
      <div
        className="gold-frame fade-up max-h-94s w-full max-w-4xl overflow-y-auto overscroll-contain bg-[#0a1428] p-3 sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {headerEl}
        {plateEl}
        {panelEl}
      </div>
    </div>
  );
}

// --- v9.4: registro de decisões ("O que a vila anotou") -------------------
interface DecisionEntry {
  flag: string;
  kind: string;
  who: string;
  text: string;
  chapter: number;
  when: string | null;
  sortKey: number;
}

function decisionEntries(game: GameState): DecisionEntry[] {
  const entries: DecisionEntry[] = [];
  for (const [flag, text] of Object.entries(MEMORIES)) {
    if (!game.flags.includes(flag)) continue;
    const meta = DECISION_META[flag];
    const stamp = game.flags.find((f) => f.startsWith(`decisao:${flag}:`));
    let chapter = meta?.chapter ?? chapterOfNodeId(game.nodeId);
    let when: string | null = null;
    let sortKey = chapter * 100000;
    if (stamp) {
      const parts = stamp.split(":");
      const cap = Number(parts[2]);
      const day = Number(parts[3]);
      const clock = Number(parts[4]);
      if (Number.isFinite(cap)) chapter = cap;
      if (Number.isFinite(day) && Number.isFinite(clock)) {
        when = `Dia ${day}, ${formatClock(clock)} (${periodLabel(clock)})`;
        sortKey = day * 1440 + clock;
      }
    }
    entries.push({
      flag,
      kind: meta?.kind ?? "Decisão",
      who: meta?.who ?? "A vila",
      text,
      chapter,
      when,
      sortKey,
    });
  }
  return entries.sort((a, b) => a.sortKey - b.sortKey);
}

/**
 * Resolve o texto da cena: memória dos NPCs (variants), diálogo esgotado
 * com fala única do NPC (v9.3), saudação curta de revisita e texto de
 * revisita de hubs/lugares de observar — nunca a mesma descrição
 * repetida infinitamente. No histórico (backlog), vale o texto original.
 */
function resolveNodeText(
  node: StoryNode,
  game: GameState,
  opts?: { backlog?: boolean; difficulty?: Difficulty },
): { text: string; speaker?: string } {
  const variant = node.variants?.find(
    (v) =>
      (!v.flag || game.flags.includes(v.flag)) &&
      (!v.history || game.history.includes(v.history)),
  );
  const visits = visitCount(game, node.id);
  const period = periodLabel(game.clockMinutes);
  const periodLine = () => {
    const pool = PERIOD_REVISIT_LINES[period] ?? [];
    return pool.length > 0 ? pool[(visits - 2 + pool.length * 10) % pool.length] : undefined;
  };
  if (!opts?.backlog && !node.ending) {
    // v9.4: resultado da vigília/caminhada recém-feita neste hub. A flag
    // guarda o tamanho do histórico na chegada; ao sair do hub ela fica
    // velha e é ignorada — o texto nunca se repete numa volta posterior.
    const resultFlag = game.flags.find((f) =>
      f.startsWith(`vigilia_res:${node.id}:${game.history.length}:`),
    );
    if (resultFlag) {
      const [, , , kind, indexRaw] = resultFlag.split(":");
      const index = Number(indexRaw) || 0;
      const texts = VIGIL_TEXTS[node.id];
      const pool =
        kind === "passeio"
          ? WALK_TEXTS[node.id]
          : kind === "calma"
            ? texts?.calm
            : texts?.vision;
      const text = pool?.[index % pool.length];
      if (text) {
        // v9.4: vigília calma e caminhada também variam com o período do
        // dia (fecho rotativo), além da rotação por lugar — nunca o mesmo
        // texto duas vezes seguidas.
        const closingPool = PERIOD_REVISIT_LINES[period] ?? [];
        const closing =
          kind === "calma" || kind === "passeio"
            ? closingPool[index % closingPool.length]
            : undefined;
        return {
          text: (closing ? `${text} ${closing}` : text).replaceAll(
            "{nome}",
            game.playerName,
          ),
          speaker: node.speaker,
        };
      }
    }
    const menu = NPC_MENU_BY_NODE[node.id];
    // v10.0: NPC nota o jogador quebrado antes de qualquer assunto —
    // exaustão vira diálogo, não só número no HUD (pool rotativo).
    if (menu && !npcMenuExhausted(node.id, game)) {
      const t = exhaustion(opts?.difficulty ?? "mare");
      if (game.fatigue >= t.tremble || game.lucidity <= t.distort) {
        const pool = NPC_BROKEN_GREETINGS[menu.npc];
        const text = rotatingText(pool, visits + game.history.length);
        if (text) {
          return {
            text: text.replaceAll("{nome}", game.playerName),
            speaker: node.speaker,
          };
        }
      }
      // v10.0: New Game+ — a maré lembra, e os moradores estranham.
      if (game.flags.includes("ng_plus") && visits <= 2) {
        const pool = NPC_NGPLUS_ECHOES[menu.npc];
        const text = rotatingText(pool, visits + chapterOfNodeId(node.id));
        if (text) {
          return {
            text: text.replaceAll("{nome}", game.playerName),
            speaker: node.speaker,
          };
        }
      }
    }
    if (menu && npcMenuExhausted(node.id, game) && (menu.topics.length > 0 || visits > 1)) {
      // Diálogo esgotado neste capítulo: fala única do NPC, rotacionando
      // (variante de memória entra na rotação), nunca a saudação repetida.
      const pool = [
        ...(menu.memory ?? [])
          .filter((m) => game.flags.includes(m.flag))
          .map((m) => m.text),
        ...menu.exhausted,
      ];
      const text =
        pool[(visits - 2 + pool.length * 10) % pool.length] ??
        menu.exhausted[0] ??
        node.text;
      return {
        text: text.replaceAll("{nome}", game.playerName),
        speaker: node.speaker,
      };
    }
    if (visits > 1) {
      if (menu) {
        // v9.4: terminou um tópico e voltou direto ao menu — frase-ponte
        // curta em vez da saudação completa de novo.
        const previous = game.history[game.history.length - 2];
        if (previous && menu.topics.includes(previous)) {
          const bridges = NPC_BRIDGE_LINES[menu.npc];
          const bridge = bridges[(visits - 2 + bridges.length * 10) % bridges.length];
          if (bridge) {
            return {
              text: bridge.replaceAll("{nome}", game.playerName),
              speaker: node.speaker,
            };
          }
        }
        // v9.4: à noite/madrugada o NPC nota quem não dorme.
        const greetings =
          period === "noite" || period === "madrugada"
            ? NPC_NIGHT_GREETINGS[menu.npc]
            : NPC_REVISIT_GREETINGS[menu.npc];
        const greeting = greetings[(visits - 2 + greetings.length * 10) % greetings.length];
        if (greeting) {
          return {
            text: greeting.replaceAll("{nome}", game.playerName),
            speaker: node.speaker,
          };
        }
      }
      // v9.4: tópico já ouvido, reaberto — o NPC resume, não repete.
      const owner = TOPIC_OWNER[node.id];
      if (owner) {
        const pool = NPC_TOPIC_REVISIT[owner];
        const text = pool[(visits - 2 + pool.length * 10) % pool.length];
        if (text) {
          return {
            text: text.replaceAll("{nome}", game.playerName),
            speaker: variant?.speaker ?? node.speaker,
          };
        }
      }
      const revisit = REVISIT_TEXTS[node.id];
      if (revisit && revisit.length > 0) {
        const base = revisit[(visits - 2) % revisit.length] ?? node.text;
        const closing = periodLine();
        return {
          text: (closing ? `${base} ${closing}` : base).replaceAll(
            "{nome}",
            game.playerName,
          ),
          speaker: variant?.speaker ?? node.speaker,
        };
      }
      // Rede de segurança anti-repetição (v9.4): qualquer cena revisitada
      // sem variante própria ganha um fecho rotativo por período — o
      // mesmo texto idêntico nunca aparece duas vezes seguidas.
      const closing = periodLine();
      if (closing) {
        return {
          text: `${variant?.text ?? node.text} ${closing}`.replaceAll(
            "{nome}",
            game.playerName,
          ),
          speaker: variant?.speaker ?? node.speaker,
        };
      }
    }
  }
  return {
    text: (variant?.text ?? node.text).replaceAll("{nome}", game.playerName),
    speaker: variant?.speaker ?? node.speaker,
  };
}

/**
 * v10.0 — apêndice vivo da cena (fora do backlog): fechos rotativos das
 * superfícies repetíveis (sonhos, eventos de sono, alucinações, microssono,
 * desmaio), resumo de consequências nas cenas-ponte, variante pelo estado
 * acumulado nos finais definitivos/secretos e distorção por clareza baixa.
 * Nada aqui repete o mesmo texto duas vezes seguidas.
 */
function sceneAppendix(
  node: StoryNode,
  game: GameState,
  difficulty: Difficulty = "mare",
): string {
  const visits = visitCount(game, node.id);
  const parts: string[] = [];
  if (!node.ending && visits > 1) {
    const category = DREAM_NODES.includes(node.id) || node.id.startsWith("sonho")
      ? "sonho"
      : node.id.startsWith("evento_")
        ? "evento"
        : node.id.startsWith("alucinacao_")
          ? "alucinacao"
          : node.id === "microssono"
            ? "microssono"
            : node.id === "desmaio"
              ? "desmaio"
              : null;
    if (category) {
      const closing = rotatingText(
        INTERLUDE_CLOSINGS[category] ?? [],
        visits + game.history.length,
      );
      if (closing) parts.push(closing);
    }
  }
  if (/_ponte$/.test(node.id)) {
    const decisions = decisionEntries(game);
    const lies = game.flags.filter((f) => /mentiu|dobrou_mentira/.test(f)).length;
    const rituals = game.flags.filter((f) => f.startsWith("ritual_")).length;
    const body = bodyStage(game, difficulty);
    const bits: string[] = [];
    bits.push(
      decisions.length
        ? `O que a vila anotou até aqui: ${countLabel(decisions.length, "decisão registrada", "decisões registradas")}${lies ? `, incluindo ${countLabel(lies, "mentira que ainda pesa", "mentiras que ainda pesam")}` : ""}.`
        : "A vila ainda não anotou nada sobre você — o que, aqui, também é uma anotação.",
    );
    if (rituals > 0)
      bits.push(`Rituais realizados nesta partida: ${rituals}. O sal lembra de cada um.`);
    bits.push(
      `Você atravessa esta ponte ${body.label}: cansaço ${game.fatigue}, dívida de sono ${game.sleepDebt}, clareza ${game.lucidity}. Nada disso foi apagado pelo capítulo novo.`,
    );
    parts.push(bits.join(" "));
  }
  if (node.ending && endingWing(node.ending.id) !== "desfecho") {
    const lies = game.flags.filter((f) => /mentiu|dobrou_mentira/.test(f)).length;
    const promises = game.flags.filter((f) => /prometeu/.test(f)).length;
    const rituals = game.flags.filter((f) => f.startsWith("ritual_")).length;
    const bits: string[] = [];
    if (game.sleepDebt >= 70)
      bits.push("A dívida de sono que você carregou até o fim não foi perdoada: ela virou parte do preço, e o corpo cobrou em noites quebradas por meses.");
    else if (game.sleepDebt >= 35)
      bits.push("A dívida de sono acumulada cobrou seu quinhão em sonhos pesados, mas o descanso, enfim, começou a pagar de volta.");
    else
      bits.push("Você chegou ao fim com o corpo quase inteiro — e Porto Cinzento, que anota tudo, anotou também esse cuidado raro.");
    if (lies > 0)
      bits.push(lies === 1 ? "A mentira que a vila guardou continua guardada: ninguém a esqueceu, só aprendeu a conviver com o peso dela." : `As ${lies} mentiras que a vila guardou continuam guardadas: ninguém as esqueceu, só aprendeu a conviver com o peso delas.`);
    if (promises > 0)
      bits.push(`As promessas feitas pelo caminho (${promises}) seguiram valendo depois do fim — promessa, aqui, não tem capítulo final.`);
    if (rituals >= 4)
      bits.push("Os rituais que você realizou deixaram linhas de sal pela vila inteira: um mapa de proteções que os moradores refezem sem saber por quê.");
    if (game.lucidity <= 25)
      bits.push("A clareza baixa com que você atravessou a última noite deixou uma fresta: em noites de maré baixa, uma palavra ainda troca de lugar quando você lê.");
    parts.push(bits.join(" "));
  }
  if (
    !node.ending &&
    game.lucidity <= exhaustion(difficulty).distort &&
    !INTERLUDE_NODES.has(node.id)
  ) {
    const line = rotatingText(
      LUCIDITY_DISTORTION_LINES,
      game.history.length + visits,
    );
    if (line) parts.push(line);
  }
  return parts.length ? `\n\n${parts.join("\n\n")}` : "";
}

function moonLabel(day: number): string {
  const phases = ["lua nova", "lua crescente", "lua cheia", "lua minguante"];
  return phases[(day - 1) % phases.length] ?? "lua nova";
}

// --- Balanceamento do sono (v7.0) -----------------------------------------
// O estado fino da vigília viaja nas flags do save (sem mudar o schema, para
// preservar perfis/saves antigos): horas contínuas acordado, recargas de
// sono completo/curto/cochilo, café, sono perigoso repetido e avisos.
// Save antigo sem essas flags ganha uma estimativa conservadora ao abrir,
// com aviso e oportunidade de dormir — nunca cai no final de loucura de
// imediato.
interface SleepState {
  awakeMinutes: number;
  fullFreeAt: number;
  shortFreeAt: number;
  napFreeAt: number;
  cafeCount: number;
  cafeLastAt: number;
  dangerousCount: number;
  graceAwakeLimit: number;
  microFreeAt: number;
  hallucinationFreeAt: number;
  groggyUntil: number;
}

const SLEEP_FLAG_PREFIXES = [
  "sono_acordado_",
  "sono_completo_livre_",
  "sono_curto_livre_",
  "sono_cochilo_livre_",
  "sono_cafe_qtd_",
  "sono_cafe_ultimo_",
  "sono_perigoso_qtd_",
  "sono_graca_ate_",
  "sono_micro_livre_",
  "sono_alucinacao_livre_",
  "sono_ressaca_ate_",
];

function absMinutes(game: { day: number; clockMinutes: number }): number {
  return (game.day - 1) * 1440 + game.clockMinutes;
}

function flagNumber(flags: string[], prefix: string): number | null {
  const flag = flags.find((f) => f.startsWith(prefix));
  if (!flag) return null;
  const value = Number(flag.slice(prefix.length));
  return Number.isFinite(value) ? value : null;
}

function sleepState(game: {
  flags: string[];
  fatigue: number;
  sleepDebt: number;
}): SleepState {
  const estimated = clamp(360 + game.fatigue * 6 + game.sleepDebt * 12, 360, 2160);
  return {
    awakeMinutes: flagNumber(game.flags, "sono_acordado_") ?? estimated,
    fullFreeAt: flagNumber(game.flags, "sono_completo_livre_") ?? 0,
    shortFreeAt: flagNumber(game.flags, "sono_curto_livre_") ?? 0,
    napFreeAt: flagNumber(game.flags, "sono_cochilo_livre_") ?? 0,
    cafeCount: flagNumber(game.flags, "sono_cafe_qtd_") ?? 0,
    cafeLastAt: flagNumber(game.flags, "sono_cafe_ultimo_") ?? -9999,
    dangerousCount: flagNumber(game.flags, "sono_perigoso_qtd_") ?? 0,
    graceAwakeLimit: flagNumber(game.flags, "sono_graca_ate_") ?? 0,
    microFreeAt: flagNumber(game.flags, "sono_micro_livre_") ?? 0,
    hallucinationFreeAt: flagNumber(game.flags, "sono_alucinacao_livre_") ?? 0,
    groggyUntil: flagNumber(game.flags, "sono_ressaca_ate_") ?? 0,
  };
}

function encodeSleepState(state: SleepState): string[] {
  return [
    `sono_acordado_${Math.round(state.awakeMinutes)}`,
    `sono_completo_livre_${Math.round(state.fullFreeAt)}`,
    `sono_curto_livre_${Math.round(state.shortFreeAt)}`,
    `sono_cochilo_livre_${Math.round(state.napFreeAt)}`,
    `sono_cafe_qtd_${state.cafeCount}`,
    `sono_cafe_ultimo_${Math.round(state.cafeLastAt)}`,
    `sono_perigoso_qtd_${state.dangerousCount}`,
    `sono_graca_ate_${Math.round(state.graceAwakeLimit)}`,
    `sono_micro_livre_${Math.round(state.microFreeAt)}`,
    `sono_alucinacao_livre_${Math.round(state.hallucinationFreeAt)}`,
    `sono_ressaca_ate_${Math.round(state.groggyUntil)}`,
  ];
}

function withSleepState(
  game: GameState,
  patch: Partial<SleepState>,
  opts?: { clearWarnings?: boolean },
): GameState {
  const next = { ...sleepState(game), ...patch };
  const kept = game.flags.filter(
    (flag) =>
      !SLEEP_FLAG_PREFIXES.some((prefix) => flag.startsWith(prefix)) &&
      !(opts?.clearWarnings && flag.startsWith("sono_aviso_")) &&
      !(opts?.clearWarnings && flag === "sono_desmaio_feito"),
  );
  return { ...game, flags: [...kept, ...encodeSleepState(next)] };
}

function initialSleepFlags(awakeMinutes: number): string[] {
  return encodeSleepState({
    awakeMinutes,
    fullFreeAt: 0,
    shortFreeAt: 0,
    napFreeAt: 0,
    cafeCount: 0,
    cafeLastAt: -9999,
    dangerousCount: 0,
    graceAwakeLimit: 0,
    microFreeAt: 0,
    hallucinationFreeAt: 0,
    groggyUntil: 0,
  });
}

/** Estágio da vigília contínua, legível no HUD sem quebrar a imersão. */
function sleepStage(awakeMinutes: number): { index: number; label: string } {
  const hours = awakeMinutes / 60;
  if (hours >= 96) return { index: 5, label: "colapso iminente" };
  if (hours >= 72) return { index: 4, label: "alucinações graves" };
  if (hours >= 48) return { index: 3, label: "alucinações moderadas" };
  if (hours >= 24) return { index: 2, label: "alucinações leves" };
  if (hours >= 18) return { index: 1, label: "cansaço" };
  return { index: 0, label: "vigília normal" };
}

function formatAwake(awakeMinutes: number): string {
  const totalHours = Math.floor(awakeMinutes / 60);
  const minutes = Math.round(awakeMinutes % 60);
  if (totalHours >= 48) {
    const days = Math.floor(totalHours / 24);
    const rest = totalHours % 24;
    return `${totalHours}h (${days}d${rest ? ` ${rest}h` : ""})`;
  }
  return minutes ? `${totalHours}h${String(minutes).padStart(2, "0")}` : `${totalHours}h`;
}

type SleepKind = "cochilo" | "curto" | "completo";
function sleepKind(hours: number): SleepKind {
  return hours <= 2 ? "cochilo" : hours >= 6 ? "completo" : "curto";
}

/**
 * Dormir não é botão livre: sono completo exige 10h acordado (ou cansaço
 * equivalente) e recarga de 12h após acordar; sono curto (3–5h) exige 8h e
 * recarga de 8h; cochilo (1–2h) exige 6h, no máximo um por 18h, com
 * ressaca. Em perigo imediato da maré, a opção é desabilitada na ficção.
 */
function sleepLock(
  choice: Choice,
  game: GameState,
  difficulty: Difficulty = "mare",
): string | null {
  const params = diffParams(difficulty);
  if (!choice.sleep) return null;
  const { hours, quality, place } = choice.sleep;
  const kind = sleepKind(hours);
  const state = sleepState(game);
  const now = absMinutes(game);
  const awake = state.awakeMinutes;
  if (
    quality === "perigoso" &&
    /areia|barco/i.test(place) &&
    tideLabel(game.clockMinutes) === "maré alta"
  ) {
    return "A maré alta já lambe este lugar — dormir aqui seria acordar dentro dela. Espere a maré descer ou procure teto.";
  }
  const cooldownUntil =
    kind === "completo"
      ? state.fullFreeAt
      : kind === "curto"
        ? state.shortFreeAt
        : state.napFreeAt;
  if (now < cooldownUntil) {
    const wait = cooldownUntil - now;
    const wakeClock = formatClock(cooldownUntil % 1440);
    return kind === "cochilo"
      ? `Você já cochilou neste período — outro cochilo só daqui a ${formatDuration(wait)} (às ${wakeClock}). Cochilo não substitui sono.`
      : `Você acordou há pouco e o corpo não aceita outro ${kind === "completo" ? "sono completo" : "sono"} até às ${wakeClock} (faltam ${formatDuration(wait)}). Dormir em sequência não pula o tempo nem cura tudo.`;
  }
  const req = (base: number) => Math.round(base * params.sleepReqScale);
  if (kind === "completo" && awake < req(600) && game.fatigue < 55) {
    return `Você está acordado há ${formatAwake(awake)} e ainda não tem sono de verdade — sono completo pede umas ${Math.round(req(600) / 60)}h de vigília (ou cansaço equivalente). A cama espera; a maré, nem tanto.`;
  }
  if (kind === "curto" && awake < req(480) && game.fatigue < 50) {
    return `Acordado há ${formatAwake(awake)}, você ainda não tem sono para ${hours}h em ${place} — sono curto pede umas ${Math.round(req(480) / 60)}h de vigília (ou cansaço equivalente).`;
  }
  if (kind === "cochilo" && awake < req(360) && game.fatigue < 45) {
    return `Acordado há ${formatAwake(awake)}, nem cochilo o corpo aceita ainda — cochilo pede umas ${Math.round(req(360) / 60)}h de vigília (ou cansaço equivalente).`;
  }
  return null;
}

/** Nível de alucinação: 0 nenhum, 1 leve, 2 moderado, 3 grave. */
function hallucinationLevel(
  game: GameState,
  difficulty: Difficulty = "mare",
): number {
  const params = diffParams(difficulty);
  const awakeHours = sleepState(game).awakeMinutes / 60;
  const [leve, moderado, grave] = params.awakeHallucination;
  if (awakeHours >= grave) return 3;
  if (awakeHours >= moderado) return 2;
  const score =
    (game.fatigue + game.sleepDebt * 0.5 + (100 - game.lucidity) * 0.25) *
    params.hallucinationScore;
  if (score >= 95) return 3;
  if (score >= 70) return 2;
  if (score >= 45 || awakeHours >= leve) return 1;
  return 0;
}

function whisperFor(nodeId: string, playerName: string): string {
  let hash = 0;
  for (const ch of nodeId) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  const whisper = WHISPERS[hash % WHISPERS.length] ?? WHISPERS[0] ?? "";
  return whisper.replaceAll("{nome}", playerName);
}

function applyEffects(state: GameState, effects?: Effects): GameState {
  if (!effects) return state;
  const reputation = { ...state.reputation };
  if (effects.reputation) {
    const faction = effects.reputation.faction;
    reputation[faction] = clamp(
      reputation[faction] + effects.reputation.amount,
      -5,
      5,
    );
  }
  return {
    ...state,
    lucidity: clamp(state.lucidity - (effects.strain ?? 0), 0, 100),
    fatigue: clamp(state.fatigue + (effects.fatigue ?? 0), 0, 100),
    sleepDebt: clamp(state.sleepDebt + (effects.sleepDebt ?? 0), 0, 100),
    knowledge: clamp(state.knowledge + (effects.knowledge ?? 0), 0, 999),
    clues:
      effects.clue && !state.clues.includes(effects.clue)
        ? [...state.clues, effects.clue]
        : state.clues,
    items: (() => {
      let items = state.items;
      for (const item of [effects.item, ...(effects.items ?? [])]) {
        if (item && !items.includes(item)) items = [...items, item];
      }
      const removals = [effects.removeItem, ...(effects.removeItems ?? [])];
      items = items.filter((i) => !removals.includes(i));
      return items;
    })(),
    flags:
      effects.flag && !state.flags.includes(effects.flag)
        ? [...state.flags, effects.flag]
        : state.flags,
    reputation,
  };
}

function effectNotes(effects?: Effects): string[] {
  if (!effects) return [];
  const notes: string[] = [];
  if (effects.strain) {
    notes.push(
      effects.strain > 0
        ? `-${effects.strain} de clareza`
        : `+${-effects.strain} de clareza`,
    );
  }
  if (effects.fatigue) {
    notes.push(
      effects.fatigue > 0
        ? `+${effects.fatigue} de cansaço`
        : `${effects.fatigue} de cansaço`,
    );
  }
  if (effects.sleepDebt) {
    notes.push(
      effects.sleepDebt > 0
        ? `+${effects.sleepDebt} de dívida de sono`
        : `${effects.sleepDebt} de dívida de sono`,
    );
  }
  if (effects.knowledge) notes.push(`+${effects.knowledge} de conhecimento`);
  if (effects.clue) notes.push(`Pista: ${CLUES[effects.clue] ?? effects.clue}`);
  for (const item of [effects.item, ...(effects.items ?? [])]) {
    if (item) notes.push(`Item: ${ITEMS[item] ?? item}`);
  }
  for (const item of [effects.removeItem, ...(effects.removeItems ?? [])]) {
    if (item) notes.push(`Perdeu: ${ITEMS[item] ?? item}`);
  }
  if (effects.flag && MEMORIES[effects.flag]) {
    notes.push("A vila vai lembrar disso.");
  }
  if (effects.reputation) {
    const amount = effects.reputation.amount;
    notes.push(
      `${amount > 0 ? "+" : ""}${amount} com ${FACTIONS[effects.reputation.faction]}`,
    );
  }
  if (effects.codex) {
    const entry = CODEX.find((c) => c.id === effects.codex);
    if (entry) notes.push(`Codex: ${entry.title}`);
  }
  return notes;
}

// v10.0.4: bloqueio de caminho crítico diz o que falta E onde resolver —
// ninguém fica preso sem saber que a chave existe nem quem a guarda.
const ITEM_SOURCE_HINTS: Record<string, string> = {
  chave: "a chave de latão está na gaveta da mesa do arquivo",
  chave_arquivo:
    "Inês guarda a chave — peça a ela no arquivo (6h–23h), depois de ler o índice antigo",
  chave_caverna: "peça a chave da grade a Inês, no arquivo (6h–23h)",
  chave_mecanismo: "Inês guarda as chaves — peça a ela no arquivo (6h–23h)",
  sal_grosso: "Dona Odete (6h–23h) e Marta (18h–5h) têm sal para dar",
  amuleto: "Marta entrega o amuleto a quem aceita o presente dela",
  tinta_mare: "Inês separa tinta de maré para quem ajuda no arquivo (6h–23h)",
  pagina_em_branco: "Inês separa uma página em branco do registro (6h–23h)",
  sino_menor: "Silas, no cais, guarda o sino menor da capela",
  corda_barco: "prepare o barco com Silas, no cais",
};
const CLUE_SOURCE_HINTS: Record<string, string> = {
  indice_nomes: "leia o índice antigo com Inês, no arquivo (6h–23h)",
  coro_nomes: "Anselmo (5h–23h) e Marta (18h–5h) sabem o coro dos nomes",
  canto_invertido: "Marta ensina o canto invertido na Rua das Redes (18h–5h)",
  carta_de_volta: "Inês guarda a carta devolvida pelo mar (6h–23h)",
  sino: "Silas e a vigília da rua sabem do quarto toque",
};

function choiceLock(
  choice: Choice,
  game: GameState,
  difficulty: Difficulty = "mare",
): string | null {
  const sleepReason = sleepLock(choice, game, difficulty);
  if (sleepReason) return sleepReason;
  if (
    choice.requiresHour &&
    !hourInWindow(game.clockMinutes, choice.requiresHour.from, choice.requiresHour.to)
  ) {
    return `${choice.requiresHour.reason} Ficar de vigília ou dormir passa o tempo até lá.`;
  }
  if (choice.requiresItem && !game.items.includes(choice.requiresItem)) {
    const hint = ITEM_SOURCE_HINTS[choice.requiresItem];
    return `Requer: ${ITEMS[choice.requiresItem] ?? choice.requiresItem}${hint ? ` — ${hint}` : ""}`;
  }
  if (choice.requiresClue && !game.clues.includes(choice.requiresClue)) {
    const hint = CLUE_SOURCE_HINTS[choice.requiresClue];
    return `Requer a pista: ${CLUES[choice.requiresClue] ?? choice.requiresClue}${hint ? ` — ${hint}` : ""}`;
  }
  if (choice.requiresKnowledge && game.knowledge < choice.requiresKnowledge) {
    return `Requer conhecimento ${choice.requiresKnowledge} (você tem ${game.knowledge}) — investigue a vila, leia e converse para aprender mais, ou prepare-se por outro caminho`;
  }
  if (choice.requiresReputation) {
    const { faction, min } = choice.requiresReputation;
    if (game.reputation[faction] < min) {
      return `Requer reputação ${min} com ${FACTIONS[faction]} (você tem ${game.reputation[faction]})`;
    }
  }
  return null;
}

/**
 * v9.3 — ações de observar/examinar são de uso único por capítulo: depois
 * de feitas, a escolha some do hub (o lugar continua acessível pelas
 * rotas de navegação, com texto de revisita, mas sem repetir a ação nem
 * conceder a recompensa de novo). Navegação (ir/voltar/descer/subir),
 * sono, vigília e decisões nunca são escondidas por esta regra.
 */
const OBSERVE_ONCE_LABEL =
  /^(examinar|olhar o poço|ler as inscrições|ler a página|procurar o próprio nome|explorar a capela|descobrir o espelho|ler a última página do diário|ficar e ouvir o sino)/i;

function visibleChoices(
  choices: Choice[] | undefined,
  game: GameState,
): Choice[] {
  if (!choices) return [];
  const menu = NPC_MENU_BY_NODE[game.nodeId];
  const visible = choices.filter((choice) => {
    // v9.4: tópico já ouvido continua visível (esmaecido, marcado como
    // ouvido) em vez de sumir — reabrir mostra um resumo do NPC.
    if (isHeardTopic(choice, game)) return true;
    if (choice.hideIfFlag && game.flags.includes(choice.hideIfFlag)) return false;
    if (choice.requiresFlag && !game.flags.includes(choice.requiresFlag)) {
      return false;
    }
    // Tópico de diálogo já esgotado neste capítulo some do menu do NPC
    // (o já ouvido fica, esmaecido — ver acima).
    if (
      menu &&
      menu.topics.includes(choice.next) &&
      npcTopicDone(game.nodeId, choice.next, game)
    ) {
      return false;
    }
    // Observar/examinar já feito não se repete infinitamente.
    if (
      !choice.sleep &&
      OBSERVE_ONCE_LABEL.test(choice.label) &&
      game.history.includes(choice.next)
    ) {
      return false;
    }
    return true;
  });
  // v9.4: a vigília muda de cara conforme o estado do jogador.
  const transformed = visible.map((choice) => {
    if (!isVigilChoice(choice, game)) return choice;
    if (game.nodeId === "c7_manha") {
      // Epílogo: vigília pacífica, sem visões.
      return {
        ...choice,
        hint: "Passar o tempo olhando o mar comum. Sem pressa, sem sino, sem cobrança — só cansaço comum e dívida comum.",
      };
    }
    if (game.flags.includes(VIGIL_BLOCKED_FLAG)) {
      // Visão durante a vigília: ela some até dormir; no lugar, caminhar.
      return {
        label: "Caminhar e clarear a mente",
        minutes: 30,
        hint: "A vigília fica para depois do sono — algo olhou de volta. Caminhar meia hora alivia a tensão sem abrir a janela de novo.",
        next: game.nodeId,
      } satisfies Choice;
    }
    if (hasSeenVision(game)) {
      const stage = sleepStage(sleepState(game).awakeMinutes).index;
      if (stage >= 3) {
        return {
          ...choice,
          label: "Vigiar na privação avançada — algo olha de volta",
          hint: "Perigoso: em privação avançada a vigília cobra pico de tensão e a visão vem mais forte. Se ela acontecer, só dormir traz a vigília de volta.",
        };
      }
      return {
        ...choice,
        label: "Vigiar por três horas — algo olha de volta",
        hint: "Depois da primeira visão, vigiar não é só passar o tempo: pode disparar outra visão. Se acontecer, a vigília some até você dormir.",
      };
    }
    return choice;
  });
  if (transformed.length > 0) return transformed;
  // Nenhum menu vira beco sem saída: se tudo escondeu, a saída continua.
  const exits = choices.filter((choice) =>
    /^(voltar|sair|seguir|subir|descer|ainda não|ir |procurar|falar)/i.test(
      choice.label,
    ),
  );
  return exits.length > 0 ? exits : choices.slice(0, 1);
}

function formatSaveDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Avança o relógio minuto a minuto em blocos de até 30 min: acordado, o
 * cansaço sobe conforme o período atravessado (dia 2/h, entardecer 3/h,
 * noite/madrugada 4,5/h) e ficar acordado entre 0h e 5h acumula dívida —
 * é ela que alimenta as alucinações. Ações curtas (5 min) quase não cansam;
 * vigílias longas cobram caro.
 */
function advanceClock(
  state: GameState,
  minutes: number,
  sleeping: boolean,
  difficulty: Difficulty = "mare",
): { state: GameState; crossedMidnight: boolean } {
  const params = diffParams(difficulty);
  const total = state.clockMinutes + minutes;
  const day = state.day + Math.floor(total / 1440);
  const clockMinutes = ((total % 1440) + 1440) % 1440;
  let fatigue = state.fatigue;
  let sleepDebt = state.sleepDebt;
  if (!sleeping && minutes > 0) {
    let remaining = minutes;
    let cursor = state.clockMinutes;
    while (remaining > 0) {
      const step = Math.min(30, remaining);
      const hour = (cursor % 1440) / 60;
      const rate =
        (hour >= 22 || hour < 5 ? 4.5 : hour >= 18 ? 3 : 2) *
        params.fatigueRate;
      fatigue = clamp(fatigue + (step / 60) * rate, 0, 100);
      if (hour < 5)
        sleepDebt = clamp(sleepDebt + (step / 60) * params.debtRate, 0, 100);
      cursor += step;
      remaining -= step;
    }
  }
  return {
    state: { ...state, clockMinutes, day, fatigue, sleepDebt },
    crossedMidnight: day > state.day,
  };
}

/**
 * Recuperação proporcional: lugar seguro recupera melhor, improvisado menos,
 * perigoso pouco e com risco; cochilo quase nada e com ressaca. Dívida
 * extrema não some numa noite só — o cansaço tem um piso conforme a dívida.
 */
function applySleep(
  state: GameState,
  hours: number,
  quality: SleepQuality,
  difficulty: Difficulty = "mare",
): GameState {
  const params = diffParams(difficulty);
  const kind = sleepKind(hours);
  const debtBefore = state.sleepDebt;
  let restore =
    (quality === "seguro"
      ? 18 + hours * 8
      : quality === "improvisado"
        ? 10 + hours * 6
        : 6 + hours * 5) * params.recovery;
  if (kind === "cochilo") restore = Math.min(restore, quality === "perigoso" ? 10 : 14);
  const fatigueFloor =
    kind === "completo"
      ? Math.min(45, debtBefore * 0.45)
      : kind === "curto"
        ? Math.min(60, debtBefore * 0.6)
        : Math.min(75, debtBefore * 0.75);
  // v10.0: sono seguro recupera menos clareza que antes (+6 no completo)
  // e dívida alta reduz o ganho — dormir uma noite não apaga a conta.
  const lucidityBase =
    kind === "cochilo"
      ? -4
      : quality === "seguro"
        ? kind === "completo"
          ? 6
          : 3
        : quality === "improvisado"
          ? 2
          : -2;
  const debtPenalty = lucidityBase > 0 ? Math.floor(debtBefore / 25) : 0;
  const lucidityGain = Math.round(
    Math.max(lucidityBase > 0 ? 0 : lucidityBase, lucidityBase - debtPenalty) *
      (difficulty === "historia" ? 1.3 : difficulty === "abismo" ? 0.7 : 1),
  );
  let sleepDebt = debtBefore;
  if (kind === "completo" && quality === "seguro") sleepDebt -= hours * 5 * params.recovery;
  else if (kind === "completo") sleepDebt -= hours * 2 * params.recovery;
  else if (kind === "curto" && quality === "improvisado")
    sleepDebt += ((6 - hours) * 3 - hours * 2) * params.debtRate;
  else if (kind === "curto") sleepDebt += ((6 - hours) * 4 - hours) * params.debtRate;
  else sleepDebt += 5 * params.debtRate;
  return {
    ...state,
    fatigue: clamp(Math.max(fatigueFloor, state.fatigue - restore), 0, 100),
    lucidity: clamp(state.lucidity + lucidityGain, 0, 100),
    sleepDebt: clamp(sleepDebt, 0, 100),
  };
}

function rollSleepEvent(
  game: GameState,
  quality: SleepQuality,
  dangerousCount = 0,
  difficulty: Difficulty = "mare",
): string | null {
  const scale = diffParams(difficulty).eventChance;
  const chance =
    quality === "perigoso"
      ? Math.min(0.95, (0.75 + dangerousCount * 0.1) * scale)
      : quality === "improvisado"
        ? Math.min(0.85, (0.45 + dangerousCount * 0.05) * scale)
        : 0;
  if (Math.random() >= chance) return null;
  const allEligible = SLEEP_EVENTS.filter(
    (event) =>
      event.qualities.includes(quality) &&
      (!event.requiresItem || game.items.includes(event.requiresItem)) &&
      (!event.requiresKnowledge || game.knowledge >= event.requiresKnowledge),
  );
  if (allEligible.length === 0) return null;
  // v10.0: evento de sono ainda não visto nesta partida vem primeiro —
  // repetição só quando todos já aconteceram (e aí o fecho rotativo muda).
  const fresh = allEligible.filter(
    (event) => !game.history.includes(event.nodeId),
  );
  const eligible = fresh.length > 0 ? fresh : allEligible;
  const totalWeight = eligible.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const event of eligible) {
    roll -= event.weight;
    if (roll <= 0) return event.nodeId;
  }
  return eligible[eligible.length - 1]?.nodeId ?? null;
}

function rollDream(game: GameState, quality: SleepQuality): string | null {
  const chance = quality === "seguro" ? 0.55 : quality === "improvisado" ? 0.2 : 0;
  if (Math.random() >= chance) return null;
  const fresh = DREAM_NODES.filter((id) => !game.history.includes(id));
  const pool = fresh.length > 0 ? fresh : DREAM_NODES;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}


// --- Objetivo atual, resumo "anteriormente" e epílogos (v8.0) --------------
// v10.0.4: orientação contextual do caminho crítico — o que falta para
// avançar neste capítulo, sem spoiler de final. Aparece no objetivo
// (pausa/diário) e como linha de orientação nos hubs e menus de NPC.
function criticalGuidance(game: GameState): string | null {
  const chapter = currentChapterFromState(game);
  const has = (item: string) => game.items.includes(item);
  const visited = (nodeId: string) => game.history.includes(nodeId);
  if (chapter === 2 && !visited("c2_sala") && !has("sal_grosso") && !has("sino_menor")) {
    return "Para entrar na casa de Tobias protegido: peça sal grosso a Dona Odete (6h–23h), o sino menor a Silas no cais, ou aceite o presente de Marta.";
  }
  if (chapter === 3 && !visited("c3_decisao")) {
    if (!game.clues.includes("indice_nomes")) {
      return "Comece por Inês, no arquivo (6h–23h): leia o índice antigo dos nomes.";
    }
    if (!has("chave_arquivo") && !visited("c3_sala")) {
      return "Você já leu o índice — agora peça a chave do arquivo subterrâneo a Inês (6h–23h). É ela que abre a escada para o Arquivo dos Nomes.";
    }
    if (!visited("c3_sala")) {
      return "Com a chave na mão, desça ao Arquivo dos Nomes pela entrada do arquivo.";
    }
  }
  if (chapter === 4 && !has("chave_caverna") && !visited("c4_caverna")) {
    return "A caverna sob o farol está trancada: peça a chave da grade a Inês, no arquivo (6h–23h).";
  }
  if (
    chapter === 5 &&
    (!has("pagina_em_branco") || !has("chave_arquivo") || !has("chave_caverna"))
  ) {
    return "Inês (6h–23h) guarda página, tinta e as chaves que faltam — peça a ela antes de decidir.";
  }
  if (
    chapter === 6 &&
    !visited("c6_decisao") &&
    !has("sal_grosso") &&
    !has("amuleto") &&
    !has("tinta_mare")
  ) {
    return "Antes da subida final, prepare-se: sal com Dona Odete (6h–23h) ou Marta (18h–5h); página, tinta e chaves com Inês (6h–23h).";
  }
  return null;
}

function currentObjective(game: GameState): string {
  const chapter = currentChapterFromState(game);
  const node = NODES[game.nodeId];
  if (node?.ending) {
    if (node.ending.id === MADNESS_ENDING_ID) {
      return "Você se perdeu na vigília. Reinicie o capítulo, carregue um save ou volte ao menu — os desbloqueios foram preservados.";
    }
    if (SECRET_ENDING_IDS.includes(node.ending.id)) {
      return "Final secreto registrado. Ele não desbloqueia capítulo — veja a galeria, carregue um save ou volte ao menu; seus desbloqueios foram preservados.";
    }
    if (node.ending.id === "loucura" && chapter > 1) {
      return `Sua clareza colapsou no Capítulo ${CHAPTER_ROMAN[chapter]}. Isso não conclui o capítulo nem volta atrás: reinicie o capítulo, carregue um save ou volte ao menu — os desbloqueios foram preservados.`;
    }
    return chapter >= 7
      ? "A história de Porto Cinzento terminou. Veja a galeria de finais, a Crônica da Maré ou comece um New Game+."
      : `Capítulo ${CHAPTER_ROMAN[chapter]} concluído. Continue para o Capítulo ${CHAPTER_ROMAN[(chapter + 1) as ChapterNumber]} quando estiver pronto.`;
  }
  const byChapter: Record<ChapterNumber, string> = {
    1: game.clues.includes("diario")
      ? "Siga os rastros de Tobias até o Farol de Pedra Negra — e decida o que fazer com a luz."
      : "Investigue Porto Cinzento: fale com a vila, junte pistas e descubra o que aconteceu com Tobias.",
    2: "Explore a cidade que a maré revelou e volte antes que ela suba de novo.",
    3: "Entre no Arquivo dos Nomes e descubra por que o seu nome está no registro.",
    4: "A maré alta não baixa: ancore, atravesse ou fique — mas decida antes que as correntes cedam.",
    5: "O mar parou. Reúna as âncoras da máquina e prepare-se para a última noite.",
    6: "É a última noite. Faça suas despedidas e suba para encarar o olho que não pisca.",
    7: "A maré baixou. Visite quem segurou a vila com você e, quando estiver pronto, suba ao farol e feche o diário.",
  };
  const guidance = criticalGuidance(game);
  const base = guidance ? `${byChapter[chapter]} ${guidance}` : byChapter[chapter];
  return game.flags.includes("ng_plus")
    ? `${base} (New Game+: a maré lembra de você — ecos da partida anterior podem aparecer no diário.)`
    : base;
}

/** Save antigo/parcial nunca trava o jogo: valores fora da faixa são
 *  trazidos para dentro dos limites antes de virar partida. */
function gameStateFromSave(row: SaveRow, fallbackName: string): GameState {
  return sanitizeGameState(row, fallbackName);
}

/** Resumo sem spoiler para retomar um save depois de dias. */
function recapLines(row: SaveRow, plan?: ContinuePlan | null): string[] {
  // v10.2: no plano de final/recuperação, o capítulo do texto é o ALVO
  // do Continuar (o próximo), não o capítulo do final onde o save parou.
  const chapter =
    plan && (plan.recovered || plan.kind === "ending")
      ? plan.chapter
      : currentChapterFromState(stateFromRow(row));
  const chapterInfo = CHAPTERS[chapter - 1];
  const lines: string[] = [
    plan?.recovered && plan.ngPlusLabel
      ? `Sua partida ${plan.ngPlusLabel} segue em sequência, capítulo a capítulo: o Continuar recoloca você no ${chapterInfo?.numeral ?? `Capítulo ${CHAPTER_ROMAN[chapter]}`}${chapterInfo ? ` — ${chapterInfo.title}` : ""}, o próximo da sequência, com itens, pistas, reputação e desbloqueios preservados.`
      : plan?.recovered
        ? `Seu progresso registrado já estava no ${chapterInfo?.numeral ?? `Capítulo ${CHAPTER_ROMAN[chapter]}`}${chapterInfo ? ` — ${chapterInfo.title}` : ""}. O save automático estava defasado, então o Continuar te leva direto para esse capítulo — o progresso de capítulos nunca volta atrás.`
        : plan?.kind === "ending"
          ? `Você concluiu o capítulo anterior e o ${chapterInfo?.numeral ?? `Capítulo ${CHAPTER_ROMAN[chapter]}`}${chapterInfo ? ` — ${chapterInfo.title}` : ""} é o próximo${plan.ngPlusLabel ? ` nesta partida ${plan.ngPlusLabel}` : ", já desbloqueado neste perfil"}. Continuar atravessa a ponte para ele, com seu estado atual.`
          : `Você parou no ${chapterInfo?.numeral ?? `Capítulo ${CHAPTER_ROMAN[chapter]}`}${chapterInfo ? ` — ${chapterInfo.title}` : ""}, em ${row.locationLabel}, no Dia ${row.day} às ${formatClock(row.clockMinutes)} (${periodLabel(row.clockMinutes)}, ${tideLabel(row.clockMinutes)}).`,
  ];
  const memories = Object.entries(MEMORIES)
    .filter(([flag]) => row.flags.includes(flag))
    .slice(-3)
    .map(([, text]) => text);
  if (memories.length) {
    lines.push(`O que a vila lembra de você: ${memories.join(" ")}`);
  }
  const speakers: string[] = [];
  for (const nodeId of row.history) {
    const speaker = NODES[nodeId]?.speaker;
    if (speaker && portraitForSpeaker(speaker) && !speakers.includes(speaker)) {
      speakers.push(speaker);
    }
  }
  if (speakers.length) {
    lines.push(`Você já cruzou com ${speakers.slice(-4).join(", ")}.`);
  }
  if (row.clues.length) {
    lines.push(
      `No diário: ${countLabel(row.clues.length, "pista", "pistas")} — as mais recentes: ${row.clues
        .slice(-3)
        .map((c) => CLUES[c] ?? c)
        .join("; ")}.`,
    );
  }
  const pseudo: GameState = {
    playerName: row.playerName,
    // v10.2: na recuperação NG+, o objetivo é o do capítulo recolocado
    // na sequência — não o do capítulo à frente onde o save estava preso.
    nodeId:
      plan?.recovered && plan.ngPlusLabel
        ? CHAPTER_START_NODES[chapter]
        : row.nodeId,
    lucidity: row.lucidity,
    knowledge: row.knowledge,
    fatigue: row.fatigue,
    sleepDebt: row.sleepDebt,
    clockMinutes: row.clockMinutes,
    day: row.day,
    clues: row.clues,
    items: row.items,
    flags: row.flags,
    history: row.history,
    locationLabel: row.locationLabel,
    reputation: row.reputation,
    returnNodeId: row.returnNodeId,
  };
  lines.push(`Objetivo atual: ${currentObjective(pseudo)}`);
  const awake = sleepState(row).awakeMinutes;
  const stage = sleepStage(awake);
  const fatigueWord =
    row.fatigue >= 80
      ? "exausto"
      : row.fatigue >= 55
        ? "muito cansado"
        : row.fatigue >= 30
          ? "cansado"
          : "descansado";
  lines.push(
    `Como você está: ${fatigueWord} (cansaço ${row.fatigue}), clareza ${row.lucidity}, dívida de sono ${row.sleepDebt}, acordado há ${formatAwake(awake)} — ${stage.label}.`,
  );
  const decisions = decisionEntries(pseudo);
  const lastDecision = decisions[decisions.length - 1];
  if (lastDecision) {
    lines.push(
      `Última decisão que a vila anotou: ${lastDecision.text}${lastDecision.when ? ` (${lastDecision.when})` : ""}`,
    );
  }
  return lines;
}

/** Epílogos dos NPCs nos finais do arco final, conforme suas escolhas. */
function npcEpilogues(game: GameState): { name: string; text: string }[] {
  const has = (flag: string) => game.flags.includes(flag);
  const endingId = NODES[game.nodeId]?.ending?.id;
  return [
    {
      name: "Silas, o pescador",
      text: has("mem_confessou_silas")
        ? "Silas voltou a remendar redes no cais. Quando falam de você, ele diz: “Mentiu uma vez. Depois contou. É mais do que a maré faz.”"
        : has("mem_dobrou_mentira") || has("mem_mentiu_silas")
          ? "Silas ainda espera o recado que você inventou. A rede aguentou mais um inverno; a confiança, não."
          : has("mem_ajudou_silas") || game.reputation.pescadores >= 2
            ? "Silas guarda um lugar no barco com o seu nome riscado na madeira — para o caso de você voltar pelo mar."
            : "Silas continua no cais, contando as marés como quem conta respirações.",
    },
    {
      name: "Dona Odete",
      text: has("mem_confessou_odete")
        ? "Odete riscou seu nome do caderninho — a única linha que ela já apagou. O quarto do fundo continua arrumado, por via das dúvidas."
        : has("mem_mentiu_odete")
          ? "Seu nome continua no caderninho de Odete, sublinhado duas vezes. Ela serve café forte e não pergunta nada. Nunca mais."
          : has("mem_prometeu_acordar_odete")
            ? "Odete dorme com a porta trancada duas vezes e o sal na soleira, esperando ser acordada antes das 3h33 — como você prometeu."
            : "Odete mantém a pensão, o café amargo e as regras da casa: sal na soleira, porta trancada duas vezes, não responda se chamarem seu nome.",
    },
    {
      name: "Inês, a arquivista",
      text: has("mem_quebrou_promessa")
        ? "Inês catalogou a sua promessa quebrada no índice, com data e hora. O arquivo registra; ela, pessoalmente, não perdoa em voz alta."
        : has("mem_prometeu_ines")
          ? "Inês guarda a sua promessa no índice como quem guarda uma página rara: sem ler em voz alta, sem deixar ninguém ler."
          : has("catalogou")
            ? "Inês ainda cataloga os registros com as mãos que você ajudou a treinar. Algumas gavetas, ela admite, têm opinião melhor agora."
            : "Inês continua entre as estantes, catalogando pessoas como livros — alguns volumes se leem sozinhos à noite.",
    },
    {
      name: "Marta, a viúva",
      text: has("mem_cantou_ao_contrario")
        ? "Marta ensina o canto ao contrário às viúvas novas, de frente para a vila. Cada verso lembra à maré o caminho de volta."
        : has("mem_aceitou_amuleto")
          ? "Marta considera o amuleto um acordo cumprido. O culto canta de costas para a vila, mas nunca mais chamou seu nome."
          : has("mem_recusou_marta")
            ? "Marta lembra da recusa na Rua das Redes. Ela não guarda rancor; guarda distância, que em Porto Cinzento é quase a mesma coisa."
            : "Marta segue na Rua das Redes, com o amuleto de sal e os olhos de quem já viu o mar fazer coisas.",
    },
    {
      name: "Anselmo, o sineiro",
      text: has("mem_conversou_clima_anselmo")
        ? "Anselmo ainda conta os toques enquanto fala do clima. Três avisam. Ele dorme de cera nos ouvidos, mas agora sorri ao contar."
        : "Anselmo toca o sino há cinquenta anos e conta cada toque: três avisam, o quarto chama. Ele continua sem ouvir o quarto.",
    },
    {
      name: "Lívia, a filha do pescador",
      text: has("mem_prometeu_livia")
        ? "Lívia guarda a promessa como guarda a rede: remendada, pronta. Se um barco partir, ninguém fica para trás — foi o combinado."
        : has("mem_guardou_eco_livia")
          ? "O eco da voz de Lívia continua guardado no frasco, longe da maré. Ela fala de Tobias no presente, como quem espera alguém para o jantar."
          : "Lívia remenda redes e faz as perguntas que os adultos evitam. É a única que fala de Tobias no presente.",
    },
    {
      name: "Tobias Vane",
      text:
        endingId === "novo-intervalo"
          ? "Tobias desceu para o jantar. Alguém ficou segurando o minuto por ele — e a vila finge não saber quem."
          : endingId === "nome-ao-mar"
            ? "Tobias continua no intervalo, segurando o minuto. A vila acordou comum; só falta um nome nela."
            : endingId === "amanhecer-comum"
              ? "Com a luz apagada, o intervalo se fechou. Tobias virou só uma história que a vila conta sem baixar a voz."
              : endingId === "olho-que-nao-pisca"
                ? "Tobias olhou de volta uma última vez, ao seu lado. O abismo piscou primeiro — e o intervalo, enfim, descansou."
                : "Tobias continua onde sempre esteve: no intervalo entre um toque e outro, esperando o jantar.",
    },
  ];
}

/** Catálogo dos registros de fim para a galeria (sem spoiler dos não descobertos). */
interface EndingCatalogEntry {
  id: string;
  title: string;
  subtitle: string;
  chapter: ChapterNumber | null;
  scene: SceneKey;
  wing: "desfecho" | "definitivo" | "secreto";
}
const ENDING_CATALOG: EndingCatalogEntry[] = Object.values(NODES)
  .filter((node) => node.ending)
  .map((node) => ({
    id: node.ending?.id ?? node.id,
    title: node.ending?.title ?? "",
    subtitle: node.ending?.subtitle ?? "",
    chapter: endingChapter(node.ending?.id),
    scene: node.scene,
    wing: endingWing(node.ending?.id) ?? "desfecho",
  }))
  .sort((a, b) => {
    const ca = a.chapter ?? 7;
    const cb = b.chapter ?? 7;
    return ca - cb || a.title.localeCompare(b.title, "pt-BR");
  });

// --- Platina "A Vigília Completa" (v9.6, TESTE INTERNO) -------------------
// A conquista master não conta a si mesma: contadores de conquistas comuns
// sempre filtram pelos 35 ids de ACHIEVEMENTS. Rituais de perfis antigos
// são derivados do que já existe (flags de ritual único/diário, histórico e
// cenas visitadas com a cena-resultado do ritual) e persistidos na leitura;
// o que não for derivável começa do zero, sem travar nem punir.
const PLATINUM_ART_ALT =
  "Ilustração em nanquim preto sobre papel envelhecido do Farol de Pedra Negra com a lente em platina prateada, sob uma lua e um céu de olhos fechados, mar calmo e moldura de troféu desenhada como gravura";

function baseAchievementCount(achievements: string[]): number {
  return ACHIEVEMENTS.filter((a) => achievements.includes(a.id)).length;
}

function hasPlatinum(achievements: string[]): boolean {
  return achievements.includes(PLATINUM_ACHIEVEMENT_ID);
}

function derivedRitualIds(
  profile: ProfileRow | null,
  game: GameState | null,
  gameProfileId: number | null,
): string[] {
  if (!profile) return [];
  const found = new Set<string>(
    (profile.rituals ?? []).filter((id) => RITUALS.some((r) => r.id === id)),
  );
  const flags: string[] = [];
  const nodes: string[] = [...(profile.visitedNodes ?? [])];
  for (const save of profile.saves) {
    flags.push(...save.flags);
    nodes.push(...save.history, save.nodeId);
  }
  if (game && gameProfileId === profile.id) {
    flags.push(...game.flags);
    nodes.push(...game.history, game.nodeId);
  }
  for (const ritual of RITUALS) {
    if (found.has(ritual.id)) continue;
    if (ritual.onceFlag && flags.includes(ritual.onceFlag)) {
      found.add(ritual.id);
      continue;
    }
    if (flags.some((flag) => flag.startsWith(`ritual_${ritual.id}_dia_`))) {
      found.add(ritual.id);
      continue;
    }
    if (nodes.includes(ritual.nodeId)) found.add(ritual.id);
  }
  return RITUALS.filter((r) => found.has(r.id)).map((r) => r.id);
}

/** Selo de platina: recorte da arte exclusiva ao lado do nome do perfil. */
function PlatinumSeal({
  className = "h-7 w-7",
  size,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <span
      role="img"
      aria-label="Selo de platina: A Vigília Completa"
      title="A Vigília Completa — platina deste perfil"
      style={size ? { width: size, height: size } : undefined}
      className={`inline-block shrink-0 overflow-hidden rounded-full border border-[#d7dde6] bg-[#e8dcc0] shadow-[0_0_12px_rgba(215,221,230,0.55)] ${size ? "" : className}`}
    >
      <InkImg
        src={platinaVigiliaCompleta540}
        alt=""
        ariaHidden
        sizes="48px"
        className="h-full w-full scale-[1.7] object-cover object-[50%_40%]"
      />
    </span>
  );
}

/** Selo NG+ do Continuar (v10.1.2): pílula dourada sobre azul-noite,
 * legível sobre o teal do botão monumental e centrada ao quebrar. */
function NgPlusSeal({ label }: { label: string }) {
  return (
    <span className="font-display inline-flex shrink-0 items-center border border-[#c8aa6e] bg-[#091428]/90 px-2 py-0.5 text-[11px] font-black leading-none tracking-[0.14em] text-[#f0e6d2] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.8),0_0_10px_rgba(200,170,110,0.35)]">
      {label}
    </span>
  );
}

// --- Trilhas por ambiente (v9.2, TESTE INTERNO) ----------------------------
// Cada lugar do álbum (e os sonhos) ganha uma paisagem sonora procedural
// própria. A resolução usa o lugar da cena (placeForNode); sonhos usam a
// camada onírica; nós sem lugar caem para o ambiente da placa da cena.
type SoundEnv =
  | "menu"
  | "vila"
  | "interior"
  | "arquivo"
  | "arquivo-nomes"
  | "praia"
  | "farol"
  | "lente"
  | "mecanismo"
  | "submersa"
  | "capela"
  | "inundada"
  | "caverna"
  | "barco"
  | "vidro"
  | "ecos"
  | "olho"
  | "alem"
  | "sonho"
  // v10.0: trilha do interlúdio e dos finais definitivos/secretos.
  | "carta"
  | "final";

const PLACE_ENV: Record<string, SoundEnv> = {
  "porto-cinzento": "vila",
  cais: "vila",
  "rua-redes": "vila",
  pensao: "interior",
  "casa-tobias": "interior",
  arquivo: "arquivo",
  "arquivo-nomes": "arquivo-nomes",
  praia: "praia",
  farol: "farol",
  "escada-farol": "farol",
  "quarto-de-tobias": "farol",
  "sala-lente": "lente",
  "mecanismo-farol": "mecanismo",
  "praia-exposta": "submersa",
  "cidade-submersa": "submersa",
  capela: "capela",
  "vila-inundada": "inundada",
  "caverna-farol": "caverna",
  "barco-silas": "barco",
  "mare-parada": "vidro",
  "rua-dos-ecos": "ecos",
  "olho-final": "olho",
  abismo: "alem",
};

const SCENE_ENV: Record<SceneKey, SoundEnv> = {
  hero: "vila",
  porto: "vila",
  pensao: "interior",
  casa: "interior",
  arquivo: "arquivo",
  nomes: "arquivo-nomes",
  praia: "praia",
  farol: "farol",
  lente: "lente",
  mecanismo: "mecanismo",
  cidade: "submersa",
  capela: "capela",
  "mare-alta": "inundada",
  caverna: "caverna",
  barco: "barco",
  "mare-parada": "vidro",
  "rua-final": "ecos",
  "olho-final": "olho",
  abismo: "alem",
  // v9.7: ambientes das novas placas (mesmas trilhas por ambiente da 9.2).
  "rua-redes": "vila",
  "cais-vidro": "vidro",
  amanhecer: "vila",
  "vila-noite": "vila",
  "escada-farol": "farol",
  "trilha-farol": "farol",
  "praca-vidro": "vidro",
  "vidro-rachado": "vidro",
  "praia-exposta": "submersa",
  "capela-submersa": "capela",
  "rua-ecos": "ecos",
  "pensao-interior": "interior",
  "quarto-tobias": "farol",
  sonho: "sonho",
  intervalo: "alem",
  loucura: "alem",
  "carta-tobias": "carta",
  "mare-baixa-final": "final",
  "segredo-nome": "final",
  "segredo-piscou": "final",
  // v10.0 rodada de arte: placas próprias dos finais definitivos.
  "final-amanhecer-comum": "final",
  "final-novo-intervalo": "final",
  "final-nome-ao-mar": "final",
  "final-olho": "final",
  "final-loucura-vigilia": "final",
};

function soundEnvironmentFor(nodeId: string, scene: SceneKey | null): SoundEnv {
  if (DREAM_NODES.includes(nodeId)) return "sonho";
  // v10.0: finais definitivos e secretos têm trilha própria.
  const endingId = NODES[nodeId]?.ending?.id;
  if (endingId && endingWing(endingId) !== "desfecho") return "final";
  const place = placeForNode(nodeId);
  if (place) return PLACE_ENV[place.id] ?? (scene ? SCENE_ENV[scene] : "vila");
  return scene ? SCENE_ENV[scene] : "vila";
}

// --- Paisagem sonora (v8.0, WebAudio, sem arquivos) ------------------------
// Mar (ruído filtrado com LFO), vento do farol, zumbido grave, sussurros que
// crescem com a privação de sono, tema lento de menu e cliques discretos de
// interface. Só começa após a primeira interação do jogador (autoplay) e
// respeita volumes separados + silenciar. v9.2 (teste interno): com
// settings.envTracks ligada, as camadas base são moduladas por ambiente e um
// grupo de vozes próprio de cada lugar (ENV_VOICES) toca no envBus, com
// crossfade de ~2,5 s ao trocar de ambiente; desligada, vale o clássico.
interface SoundscapeOpts {
  enabled: boolean;
  muted: boolean;
  volumeMaster: number;
  volumeAmbient: number;
  volumeEffects: number;
  scene: SceneKey | null;
  env: SoundEnv;
  envTracks: boolean;
  hour: number | null;
  level: number;
  inGame: boolean;
  /** Incrementa para tocar os sinos da cerimônia da platina (v9.6). */
  ceremonySignal: number;
}

// Parâmetros das camadas base (mar/vento/zumbido) por ambiente, quando a
// trilha por ambiente está ligada. `nightCalm`: à noite (22h–5h do relógio
// do jogo) o mar e o vento daquele ambiente ficam mais quietos.
interface EnvSpec {
  seaFreq: number;
  sea: number;
  wind: number;
  drone: number;
  nightCalm?: boolean;
}

const ENV_SPECS: Record<SoundEnv, EnvSpec> = {
  menu: { seaFreq: 380, sea: 0.42, wind: 0.012, drone: 0.1 },
  vila: { seaFreq: 480, sea: 0.55, wind: 0.02, drone: 0.1, nightCalm: true },
  interior: { seaFreq: 200, sea: 0.05, wind: 0.004, drone: 0.05 },
  arquivo: { seaFreq: 200, sea: 0.03, wind: 0.003, drone: 0.05 },
  "arquivo-nomes": { seaFreq: 200, sea: 0.04, wind: 0.004, drone: 0.09 },
  praia: { seaFreq: 560, sea: 0.6, wind: 0.016, drone: 0.08, nightCalm: true },
  farol: { seaFreq: 420, sea: 0.45, wind: 0.055, drone: 0.12 },
  lente: { seaFreq: 380, sea: 0.3, wind: 0.04, drone: 0.12 },
  mecanismo: { seaFreq: 320, sea: 0.22, wind: 0.03, drone: 0.14 },
  submersa: { seaFreq: 220, sea: 0.5, wind: 0.006, drone: 0.14 },
  capela: { seaFreq: 300, sea: 0.18, wind: 0.022, drone: 0.1 },
  inundada: { seaFreq: 330, sea: 0.62, wind: 0.014, drone: 0.1 },
  caverna: { seaFreq: 180, sea: 0.16, wind: 0.004, drone: 0.17 },
  barco: { seaFreq: 420, sea: 0.55, wind: 0.024, drone: 0.09 },
  vidro: { seaFreq: 300, sea: 0.03, wind: 0.002, drone: 0.035 },
  ecos: { seaFreq: 240, sea: 0.34, wind: 0.01, drone: 0.13 },
  olho: { seaFreq: 200, sea: 0.1, wind: 0.006, drone: 0.2 },
  alem: { seaFreq: 160, sea: 0.14, wind: 0.004, drone: 0.18 },
  sonho: { seaFreq: 260, sea: 0.2, wind: 0.008, drone: 0.1 },
  carta: { seaFreq: 220, sea: 0.12, wind: 0.006, drone: 0.06 },
  final: { seaFreq: 240, sea: 0.28, wind: 0.01, drone: 0.16 },
};

// Vozes ocasionais/contínuas que cada ambiente monta sobre as camadas base.
type EnvVoice =
  | "bell"
  | "bellLong"
  | "bellSub"
  | "bellSlow"
  | "drips"
  | "dripsSparse"
  | "tick"
  | "tickSlow"
  | "crackle"
  | "rain"
  | "creakWood"
  | "creakMetal"
  | "creakHull"
  | "gull"
  | "rustle"
  | "choir"
  | "humLens"
  | "gears"
  | "pulseLow"
  | "clank"
  | "splash"
  | "lap"
  | "crystal"
  | "heartbeat"
  | "cosmic"
  | "abyss"
  | "dreamTones"
  | "echoes";

const ENV_VOICES: Record<SoundEnv, EnvVoice[]> = {
  menu: ["bell"],
  vila: ["creakWood", "gull", "bell"],
  interior: ["crackle", "tick", "rain"],
  arquivo: ["tickSlow", "rustle"],
  "arquivo-nomes": ["tickSlow", "rustle", "choir"],
  praia: ["gull"],
  farol: ["creakMetal", "pulseLow"],
  lente: ["humLens"],
  mecanismo: ["gears", "clank"],
  submersa: ["drips", "bellSub"],
  capela: ["bellLong"],
  inundada: ["splash", "creakWood"],
  caverna: ["dripsSparse"],
  barco: ["creakHull", "lap"],
  vidro: ["crystal"],
  ecos: ["echoes"],
  olho: ["heartbeat", "cosmic"],
  alem: ["abyss"],
  sonho: ["bellSlow", "dreamTones"],
  carta: ["tickSlow", "rustle", "bellSlow"],
  final: ["bellLong", "choir", "heartbeat"],
};

interface VoiceCtx {
  ctx: AudioContext;
  noiseBuffer: AudioBuffer;
}
type VoiceStop = () => void;
type VoiceBuilder = (v: VoiceCtx, dest: GainNode) => VoiceStop;

/** Agenda `fn` em intervalos aleatórios entre minMs e maxMs; devolve o stop. */
function scheduleEvery(minMs: number, maxMs: number, fn: () => void): VoiceStop {
  let timer = 0;
  let stopped = false;
  const loop = () => {
    if (stopped) return;
    timer = window.setTimeout(
      () => {
        if (stopped) return;
        try {
          fn();
        } catch {
          // voz opcional: nunca derruba o jogo
        }
        loop();
      },
      minMs + Math.random() * Math.max(0, maxMs - minMs),
    );
  };
  loop();
  return () => {
    stopped = true;
    window.clearTimeout(timer);
  };
}

/** Toque de sino procedural: fundamental + parciais com decaimento longo. */
function bellHit(
  v: VoiceCtx,
  dest: AudioNode,
  opts: { freq: number; gain: number; decay: number; muffle?: number; at?: number },
): void {
  const { ctx } = v;
  const t = opts.at ?? ctx.currentTime;
  let head: AudioNode = dest;
  if (opts.muffle) {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = opts.muffle;
    filter.connect(dest);
    head = filter;
  }
  const partials: Array<[number, number]> = [
    [1, 1],
    [2.02, 0.45],
    [2.74, 0.22],
    [3.76, 0.1],
  ];
  for (const [mult, amp] of partials) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = opts.freq * mult;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(opts.gain * amp, 0.0002), t + 0.015);
    g.gain.exponentialRampToValueAtTime(
      0.0001,
      t + opts.decay * (mult === 1 ? 1 : 0.55),
    );
    osc.connect(g).connect(head);
    osc.start(t);
    osc.stop(t + opts.decay + 0.1);
  }
}

/** Gota d'água: seno curto com queda de altura. */
function dripHit(v: VoiceCtx, dest: AudioNode, gain: number): void {
  const { ctx } = v;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  const f0 = 700 + Math.random() * 500;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f0 * 0.45, t + 0.07);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  osc.connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + 0.2);
}

/** Tique de relógio: estalo curtíssimo, alternando dois tons (tique-taque). */
function tickHit(v: VoiceCtx, dest: AudioNode, gain: number, high: boolean): void {
  const { ctx } = v;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "square";
  osc.frequency.value = high ? 2100 : 1700;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = osc.frequency.value;
  filter.Q.value = 8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  osc.connect(filter).connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + 0.05);
}

/** Rangido de madeira ou metal: oscilador com glissando lento em bandpass. */
function creakHit(
  v: VoiceCtx,
  dest: AudioNode,
  gain: number,
  metal: boolean,
): void {
  const { ctx } = v;
  const t = ctx.currentTime;
  const dur = 0.7 + Math.random() * 0.9;
  const osc = ctx.createOscillator();
  osc.type = metal ? "sawtooth" : "triangle";
  const f0 = metal ? 300 + Math.random() * 260 : 90 + Math.random() * 70;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.linearRampToValueAtTime(f0 * (0.75 + Math.random() * 0.4), t + dur * 0.6);
  osc.frequency.linearRampToValueAtTime(f0 * 0.9, t + dur);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = metal ? 900 : 420;
  filter.Q.value = 7;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + dur * 0.3);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  osc.connect(filter).connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** Grito distante de gaivota: seno descendente com vibrato leve. */
function gullHit(v: VoiceCtx, dest: AudioNode, gain: number): void {
  const { ctx } = v;
  const t = ctx.currentTime;
  const dur = 0.55 + Math.random() * 0.3;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  const f0 = 1250 + Math.random() * 350;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f0 * 0.62, t + dur);
  const vib = ctx.createOscillator();
  vib.frequency.value = 28;
  const vibGain = ctx.createGain();
  vibGain.gain.value = f0 * 0.03;
  vib.connect(vibGain).connect(osc.frequency);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.08);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.05);
  vib.start(t);
  vib.stop(t + dur + 0.05);
}

/** Rajada curta de ruído filtrado (farfalhar, respingo, estalo). */
function noiseBurst(
  v: VoiceCtx,
  dest: AudioNode,
  opts: { dur: number; type: BiquadFilterType; freq: number; q?: number; gain: number },
): void {
  const { ctx } = v;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = v.noiseBuffer;
  src.loop = true;
  src.playbackRate.value = 0.7 + Math.random() * 0.6;
  const filter = ctx.createBiquadFilter();
  filter.type = opts.type;
  filter.frequency.value = opts.freq;
  filter.Q.value = opts.q ?? 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(opts.gain, 0.0002), t + opts.dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
  src.connect(filter).connect(g).connect(dest);
  src.start(t);
  src.stop(t + opts.dur + 0.05);
}

/** Camada contínua de ruído filtrado, com LFO opcional na frequência. */
function noiseStack(
  v: VoiceCtx,
  dest: AudioNode,
  opts: {
    type: BiquadFilterType;
    freq: number;
    q?: number;
    gain: number;
    freqLfoFreq?: number;
    freqLfoDepth?: number;
  },
): VoiceStop {
  const { ctx } = v;
  const src = ctx.createBufferSource();
  src.buffer = v.noiseBuffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = opts.type;
  filter.frequency.value = opts.freq;
  filter.Q.value = opts.q ?? 0.8;
  const g = ctx.createGain();
  g.gain.value = opts.gain;
  src.connect(filter).connect(g).connect(dest);
  src.start();
  let lfo: OscillatorNode | null = null;
  if (opts.freqLfoFreq && opts.freqLfoDepth) {
    lfo = ctx.createOscillator();
    lfo.frequency.value = opts.freqLfoFreq;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = opts.freqLfoDepth;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();
  }
  return () => {
    try {
      src.stop();
    } catch {
      // já parado
    }
    if (lfo) {
      try {
        lfo.stop();
      } catch {
        // já parado
      }
    }
    try {
      g.disconnect();
    } catch {
      // já desconectado
    }
  };
}

/** Pilha contínua de osciladores, com LFO opcional de ganho/frequência. */
function oscStack(
  v: VoiceCtx,
  dest: AudioNode,
  parts: Array<{ type: OscillatorType; freq: number; gain: number }>,
  opts?: {
    gainBase?: number;
    gainLfoFreq?: number;
    gainLfoDepth?: number;
    freqLfoFreq?: number;
    freqLfoDepth?: number;
  },
): VoiceStop {
  const { ctx } = v;
  const out = ctx.createGain();
  out.gain.value = opts?.gainBase ?? 1;
  out.connect(dest);
  const oscs: OscillatorNode[] = [];
  for (const part of parts) {
    const osc = ctx.createOscillator();
    osc.type = part.type;
    osc.frequency.value = part.freq;
    const g = ctx.createGain();
    g.gain.value = part.gain;
    osc.connect(g).connect(out);
    osc.start();
    oscs.push(osc);
  }
  let gainLfo: OscillatorNode | null = null;
  if (opts?.gainLfoFreq && opts?.gainLfoDepth) {
    gainLfo = ctx.createOscillator();
    gainLfo.frequency.value = opts.gainLfoFreq;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = opts.gainLfoDepth;
    gainLfo.connect(lfoGain).connect(out.gain);
    gainLfo.start();
  }
  let freqLfo: OscillatorNode | null = null;
  const first = oscs[0];
  if (opts?.freqLfoFreq && opts?.freqLfoDepth && first) {
    freqLfo = ctx.createOscillator();
    freqLfo.frequency.value = opts.freqLfoFreq;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = opts.freqLfoDepth;
    freqLfo.connect(lfoGain).connect(first.frequency);
    freqLfo.start();
  }
  return () => {
    for (const osc of oscs) {
      try {
        osc.stop();
      } catch {
        // já parado
      }
    }
    for (const lfo of [gainLfo, freqLfo]) {
      if (lfo) {
        try {
          lfo.stop();
        } catch {
          // já parado
        }
      }
    }
    try {
      out.disconnect();
    } catch {
      // já desconectado
    }
  };
}

const VOICE_BUILDERS: Record<EnvVoice, VoiceBuilder> = {
  bell: (v, dest) =>
    scheduleEvery(20000, 45000, () =>
      bellHit(v, dest, { freq: Math.random() < 0.5 ? 392 : 329.63, gain: 0.045, decay: 3.5 }),
    ),
  bellLong: (v, dest) =>
    scheduleEvery(16000, 34000, () =>
      bellHit(v, dest, { freq: 196, gain: 0.085, decay: 8 }),
    ),
  bellSub: (v, dest) =>
    scheduleEvery(18000, 40000, () =>
      bellHit(v, dest, { freq: 98, gain: 0.1, decay: 5, muffle: 320 }),
    ),
  bellSlow: (v, dest) =>
    scheduleEvery(14000, 30000, () =>
      bellHit(v, dest, { freq: 146.83, gain: 0.065, decay: 7 }),
    ),
  drips: (v, dest) => scheduleEvery(1200, 3800, () => dripHit(v, dest, 0.05)),
  dripsSparse: (v, dest) => scheduleEvery(4000, 9000, () => dripHit(v, dest, 0.06)),
  tick: (v, dest) => {
    let high = false;
    return scheduleEvery(1000, 1000, () => {
      high = !high;
      tickHit(v, dest, 0.016, high);
    });
  },
  tickSlow: (v, dest) => {
    let high = false;
    return scheduleEvery(2000, 2000, () => {
      high = !high;
      tickHit(v, dest, 0.01, high);
    });
  },
  crackle: (v, dest) => {
    const stopRumble = noiseStack(v, dest, {
      type: "lowpass",
      freq: 220,
      q: 0.5,
      gain: 0.045,
    });
    const stopPops = scheduleEvery(90, 650, () => {
      if (Math.random() < 0.7) {
        noiseBurst(v, dest, {
          dur: 0.03 + Math.random() * 0.06,
          type: "highpass",
          freq: 1600,
          gain: 0.008 + Math.random() * 0.02,
        });
      }
    });
    return () => {
      stopRumble();
      stopPops();
    };
  },
  rain: (v, dest) =>
    noiseStack(v, dest, {
      type: "bandpass",
      freq: 950,
      q: 0.35,
      gain: 0.035,
      freqLfoFreq: 0.07,
      freqLfoDepth: 120,
    }),
  creakWood: (v, dest) =>
    scheduleEvery(6000, 16000, () => creakHit(v, dest, 0.035, false)),
  creakMetal: (v, dest) =>
    scheduleEvery(7000, 18000, () => creakHit(v, dest, 0.022, true)),
  creakHull: (v, dest) =>
    scheduleEvery(4000, 10000, () => creakHit(v, dest, 0.05, false)),
  gull: (v, dest) => scheduleEvery(12000, 30000, () => gullHit(v, dest, 0.018)),
  rustle: (v, dest) =>
    scheduleEvery(9000, 22000, () =>
      noiseBurst(v, dest, { dur: 0.5, type: "bandpass", freq: 1400, q: 0.6, gain: 0.014 }),
    ),
  choir: (v, dest) =>
    noiseStack(v, dest, {
      type: "bandpass",
      freq: 850,
      q: 9,
      gain: 0.016,
      freqLfoFreq: 0.13,
      freqLfoDepth: 260,
    }),
  humLens: (v, dest) =>
    oscStack(
      v,
      dest,
      [
        { type: "sine", freq: 110, gain: 0.055 },
        { type: "sine", freq: 220, gain: 0.02 },
        { type: "sine", freq: 55, gain: 0.03 },
      ],
      { gainBase: 0.8, gainLfoFreq: 0.09, gainLfoDepth: 0.35 },
    ),
  gears: (v, dest) =>
    oscStack(
      v,
      dest,
      [
        { type: "triangle", freq: 46, gain: 0.11 },
        { type: "sine", freq: 92, gain: 0.035 },
      ],
      { gainBase: 0.72, gainLfoFreq: 0.55, gainLfoDepth: 0.28 },
    ),
  pulseLow: (v, dest) =>
    oscStack(v, dest, [{ type: "sine", freq: 34, gain: 0.075 }], {
      gainBase: 0.7,
      gainLfoFreq: 0.11,
      gainLfoDepth: 0.3,
    }),
  clank: (v, dest) =>
    scheduleEvery(9000, 20000, () => {
      bellHit(v, dest, { freq: 1244, gain: 0.012, decay: 0.7 });
      bellHit(v, dest, { freq: 1866, gain: 0.008, decay: 0.4 });
    }),
  splash: (v, dest) =>
    scheduleEvery(5000, 12000, () =>
      noiseBurst(v, dest, { dur: 0.7, type: "lowpass", freq: 500, gain: 0.05 }),
    ),
  lap: (v, dest) =>
    scheduleEvery(3500, 6000, () =>
      noiseBurst(v, dest, { dur: 1.4, type: "lowpass", freq: 420, gain: 0.06 }),
    ),
  crystal: (v, dest) =>
    scheduleEvery(14000, 32000, () => {
      const notes = [1567.98, 1760, 2093, 2349.32, 2637.02];
      const freq = notes[Math.floor(Math.random() * notes.length)] ?? 1760;
      bellHit(v, dest, { freq, gain: 0.016, decay: 6 });
    }),
  heartbeat: (v, dest) => {
    const timers: number[] = [];
    const thump = (gain: number) => {
      const t = v.ctx.currentTime;
      const osc = v.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(58, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.16);
      const g = v.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(g).connect(dest);
      osc.start(t);
      osc.stop(t + 0.35);
    };
    const stopEvery = scheduleEvery(3400, 4600, () => {
      thump(0.2);
      timers.push(window.setTimeout(() => thump(0.13), 400));
    });
    return () => {
      stopEvery();
      for (const id of timers) window.clearTimeout(id);
    };
  },
  cosmic: (v, dest) =>
    oscStack(
      v,
      dest,
      [
        { type: "sine", freq: 36, gain: 0.065 },
        { type: "sine", freq: 54.3, gain: 0.05 },
        { type: "sine", freq: 72.5, gain: 0.02 },
      ],
      { gainBase: 0.85, gainLfoFreq: 0.05, gainLfoDepth: 0.15 },
    ),
  abyss: (v, dest) =>
    oscStack(
      v,
      dest,
      [
        { type: "sine", freq: 64, gain: 0.06 },
        { type: "sine", freq: 41, gain: 0.055 },
      ],
      {
        gainBase: 0.6,
        gainLfoFreq: 0.06,
        gainLfoDepth: 0.4,
        freqLfoFreq: 0.045,
        freqLfoDepth: 14,
      },
    ),
  dreamTones: (v, dest) =>
    scheduleEvery(6000, 13000, () => {
      const notes = [196, 220, 261.63, 329.63];
      const freq = notes[Math.floor(Math.random() * notes.length)] ?? 220;
      const t = v.ctx.currentTime;
      const osc = v.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const g = v.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.028, t + 1.4);
      g.gain.linearRampToValueAtTime(0.0001, t + 4.5);
      osc.connect(g).connect(dest);
      osc.start(t);
      osc.stop(t + 4.6);
    }),
  echoes: (v, dest) => {
    const { ctx } = v;
    const send = ctx.createGain();
    send.gain.value = 1;
    const dry = ctx.createGain();
    dry.gain.value = 0.25;
    send.connect(dry).connect(dest);
    const delay = ctx.createDelay(1.5);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.38;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    send.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(wet).connect(dest);
    const stopBell = scheduleEvery(9000, 20000, () =>
      bellHit(v, send, { freq: 261.63, gain: 0.05, decay: 2 }),
    );
    const stopDrips = scheduleEvery(5000, 11000, () => dripHit(v, send, 0.04));
    return () => {
      stopBell();
      stopDrips();
      try {
        send.disconnect();
        delay.disconnect();
        feedback.disconnect();
        wet.disconnect();
        dry.disconnect();
      } catch {
        // já desconectado
      }
    };
  },
};

function useSoundscape(opts: SoundscapeOpts) {
  const ctxRef = useRef<AudioContext | null>(null);
  const gainsRef = useRef<{
    master: GainNode;
    ambient: GainNode;
    effects: GainNode;
    seaFilter: BiquadFilterNode;
    seaGain: GainNode;
    windGain: GainNode;
    droneGain: GainNode;
    whisperGain: GainNode;
  } | null>(null);
  // Motor das trilhas por ambiente (v9.2): barramento próprio + grupo de
  // vozes do ambiente atual, trocado com crossfade ao mudar de lugar.
  const engineRef = useRef<{
    ctx: AudioContext;
    noiseBuffer: AudioBuffer;
    envBus: GainNode;
  } | null>(null);
  const envGroupRef = useRef<{
    key: string;
    gain: GainNode;
    stops: VoiceStop[];
  } | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const applyEnv = useCallback(() => {
    const gains = gainsRef.current;
    const engine = engineRef.current;
    if (!gains || !engine) return;
    const o = optsRef.current;
    const t = engine.ctx.currentTime;
    const night = o.hour !== null && (o.hour >= 22 || o.hour < 5);
    if (o.envTracks) {
      const spec = ENV_SPECS[o.env];
      const calm = spec.nightCalm && night ? 0.55 : 1;
      gains.seaFilter.frequency.setTargetAtTime(spec.seaFreq, t, 0.9);
      gains.seaGain.gain.setTargetAtTime(spec.sea * calm, t, 0.9);
      gains.windGain.gain.setTargetAtTime(spec.wind * calm, t, 0.9);
      gains.droneGain.gain.setTargetAtTime(spec.drone, t, 0.9);
    } else {
      // Som clássico (v8/v9.1): mar/vento/zumbido iguais em todo lugar.
      const windy =
        o.scene === "farol" || o.scene === "lente" || o.scene === "mecanismo" || o.scene === "capela";
      const submerged =
        o.scene === "cidade" || o.scene === "casa" || o.scene === "rua-final" || o.scene === "caverna";
      gains.seaFilter.frequency.setTargetAtTime(submerged ? 240 : 460, t, 0.6);
      gains.seaGain.gain.setTargetAtTime(0.5, t, 0.6);
      gains.windGain.gain.setTargetAtTime(windy ? 0.05 : 0.018, t, 0.8);
      gains.droneGain.gain.setTargetAtTime(0.16, t, 0.6);
    }
    // Grupo de vozes do ambiente: crossfade de ~2,5 s ao trocar de lugar.
    const key = o.envTracks ? o.env : "off";
    const current = envGroupRef.current;
    if (current?.key === key) return;
    if (current) {
      const old = current;
      old.gain.gain.setTargetAtTime(0, t, 0.8);
      window.setTimeout(() => {
        for (const stop of old.stops) {
          try {
            stop();
          } catch {
            // voz já encerrada
          }
        }
        try {
          old.gain.disconnect();
        } catch {
          // já desconectado
        }
      }, 3200);
      envGroupRef.current = null;
    }
    if (key === "off") return;
    const groupGain = engine.ctx.createGain();
    groupGain.gain.value = 0;
    groupGain.connect(engine.envBus);
    groupGain.gain.setTargetAtTime(1, t, 0.9);
    const stops: VoiceStop[] = [];
    const vctx: VoiceCtx = { ctx: engine.ctx, noiseBuffer: engine.noiseBuffer };
    for (const voice of ENV_VOICES[key as SoundEnv]) {
      try {
        stops.push(VOICE_BUILDERS[voice](vctx, groupGain));
      } catch {
        // voz opcional: o ambiente segue sem ela
      }
    }
    envGroupRef.current = { key, gain: groupGain, stops };
  }, []);

  const applyGains = useCallback(() => {
    const gains = gainsRef.current;
    if (!gains) return;
    const o = optsRef.current;
    const ctx = ctxRef.current;
    const t = ctx ? ctx.currentTime : 0;
    const master = o.enabled && !o.muted ? (o.volumeMaster / 100) * 0.9 : 0;
    gains.master.gain.setTargetAtTime(master, t, 0.15);
    gains.ambient.gain.setTargetAtTime((o.volumeAmbient / 100) * 0.16, t, 0.2);
    gains.effects.gain.setTargetAtTime((o.volumeEffects / 100) * 0.5, t, 0.1);
    // Sussurros da privação: por cima de qualquer trilha, como sempre.
    gains.whisperGain.gain.setTargetAtTime(
      o.inGame ? [0, 0.004, 0.012, 0.026][o.level] ?? 0 : 0,
      t,
      1.2,
    );
    applyEnv();
  }, [applyEnv]);

  useEffect(() => {
    applyGains();
  }, [opts, applyGains]);

  const startRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (opts.enabled) startRef.current?.();
  }, [opts.enabled]);

  useEffect(() => {
    const start = () => {
      const o = optsRef.current;
      if (!o.enabled) return;
      try {
        if (!ctxRef.current) {
          const ctx = new AudioContext();
          ctxRef.current = ctx;
          const master = ctx.createGain();
          master.connect(ctx.destination);
          const ambient = ctx.createGain();
          ambient.connect(master);
          const effects = ctx.createGain();
          effects.connect(master);
          // Barramento das trilhas por ambiente (v9.2): as vozes de cada
          // lugar tocam aqui, por baixo das camadas base e dos sussurros.
          const envBus = ctx.createGain();
          envBus.gain.value = 0.5;
          envBus.connect(ambient);

          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          const data = noiseBuffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
          const makeNoise = () => {
            const src = ctx.createBufferSource();
            src.buffer = noiseBuffer;
            src.loop = true;
            src.start();
            return src;
          };

          // Mar: ruído grave que respira com a maré.
          const seaFilter = ctx.createBiquadFilter();
          seaFilter.type = "lowpass";
          seaFilter.frequency.value = 440;
          const seaGain = ctx.createGain();
          seaGain.gain.value = 0.5;
          const seaLfo = ctx.createOscillator();
          seaLfo.frequency.value = 0.07;
          const seaLfoGain = ctx.createGain();
          seaLfoGain.gain.value = 0.28;
          seaLfo.connect(seaLfoGain).connect(seaGain.gain);
          makeNoise().connect(seaFilter).connect(seaGain).connect(ambient);
          seaLfo.start();

          // Vento: ruído médio, mais presente no farol.
          const windFilter = ctx.createBiquadFilter();
          windFilter.type = "bandpass";
          windFilter.frequency.value = 620;
          windFilter.Q.value = 0.7;
          const windGain = ctx.createGain();
          windGain.gain.value = 0.018;
          const windLfo = ctx.createOscillator();
          windLfo.frequency.value = 0.045;
          const windLfoGain = ctx.createGain();
          windLfoGain.gain.value = 180;
          windLfo.connect(windLfoGain).connect(windFilter.frequency);
          makeNoise().connect(windFilter).connect(windGain).connect(ambient);
          windLfo.start();

          // Zumbido grave do abismo.
          const oscA = ctx.createOscillator();
          oscA.frequency.value = 55;
          const oscB = ctx.createOscillator();
          oscB.frequency.value = 58.27;
          const oscGain = ctx.createGain();
          oscGain.gain.value = 0.16;
          oscA.connect(oscGain).connect(ambient);
          oscB.connect(oscGain);
          oscA.start();
          oscB.start();

          // Sussurros: ruído agudo filtrado, ganho conforme a privação.
          const whisperFilter = ctx.createBiquadFilter();
          whisperFilter.type = "bandpass";
          whisperFilter.frequency.value = 1500;
          whisperFilter.Q.value = 6;
          const whisperGain = ctx.createGain();
          whisperGain.gain.value = 0;
          const whisperLfo = ctx.createOscillator();
          whisperLfo.frequency.value = 0.23;
          const whisperLfoGain = ctx.createGain();
          whisperLfoGain.gain.value = 500;
          whisperLfo.connect(whisperLfoGain).connect(whisperFilter.frequency);
          makeNoise().connect(whisperFilter).connect(whisperGain).connect(ambient);
          whisperLfo.start();

          gainsRef.current = {
            master,
            ambient,
            effects,
            seaFilter,
            seaGain,
            windGain,
            droneGain: oscGain,
            whisperGain,
          };
          engineRef.current = { ctx, noiseBuffer, envBus };
        }
        void ctxRef.current.resume();
        applyGains();
      } catch {
        // WebAudio indisponível: o jogo segue em silêncio.
      }
    };
    const onPointer = (event: PointerEvent) => {
      start();
      // Clique discreto de interface em botões.
      const o = optsRef.current;
      const ctx = ctxRef.current;
      const gains = gainsRef.current;
      if (
        o.enabled &&
        !o.muted &&
        o.volumeEffects > 0 &&
        ctx &&
        gains &&
        event.target instanceof Element &&
        event.target.closest("button")
      ) {
        try {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.value = 620;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);
          osc.connect(gain).connect(gains.effects);
          osc.start();
          osc.stop(ctx.currentTime + 0.1);
        } catch {
          // sem clique, sem problema
        }
      }
    };
    startRef.current = start;
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", start);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", start);
    };
  }, [applyGains]);

  // Tema lento de menu: notas graves espaçadas fora da partida.
  useEffect(() => {
    if (!opts.enabled || opts.muted || opts.inGame) return;
    const notes = [110, 130.81, 164.81, 98];
    let index = 0;
    const timer = window.setInterval(() => {
      const ctx = ctxRef.current;
      const gains = gainsRef.current;
      if (!ctx || !gains || ctx.state !== "running") return;
      try {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = notes[index % notes.length] ?? 110;
        index += 1;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);
        osc.connect(gain).connect(gains.ambient);
        osc.start();
        osc.stop(ctx.currentTime + 2.3);
      } catch {
        // tema é opcional
      }
    }, 2600);
    return () => window.clearInterval(timer);
  }, [opts.enabled, opts.muted, opts.inGame]);

  // Cerimônia da platina (v9.6): três sinos procedurais sobre o mar do
  // ambiente, pelo mesmo motor — respeitando som ligado, mudo e volumes.
  const ceremonyPlayedRef = useRef(0);
  useEffect(() => {
    if (!opts.ceremonySignal || opts.ceremonySignal === ceremonyPlayedRef.current) {
      return;
    }
    ceremonyPlayedRef.current = opts.ceremonySignal;
    if (!opts.enabled || opts.muted) return;
    startRef.current?.();
    const timers: number[] = [];
    const play = () => {
      const ctx = ctxRef.current;
      const gains = gainsRef.current;
      const engine = engineRef.current;
      if (!ctx || !gains || !engine) return;
      try {
        void ctx.resume();
        const vctx: VoiceCtx = { ctx, noiseBuffer: engine.noiseBuffer };
        // Respiração do mar sob os sinos.
        const seaSrc = ctx.createBufferSource();
        seaSrc.buffer = engine.noiseBuffer;
        seaSrc.loop = true;
        const seaFilter = ctx.createBiquadFilter();
        seaFilter.type = "lowpass";
        seaFilter.frequency.value = 520;
        const seaGain = ctx.createGain();
        const t = ctx.currentTime;
        seaGain.gain.setValueAtTime(0.0001, t);
        seaGain.gain.exponentialRampToValueAtTime(0.16, t + 1.4);
        seaGain.gain.exponentialRampToValueAtTime(0.0001, t + 7);
        seaSrc.connect(seaFilter).connect(seaGain).connect(gains.ambient);
        seaSrc.start();
        seaSrc.stop(t + 7.2);
        bellHit(vctx, gains.ambient, { freq: 196, gain: 0.09, decay: 8 });
        timers.push(
          window.setTimeout(
            () => bellHit(vctx, gains.ambient, { freq: 261.63, gain: 0.07, decay: 7 }),
            1100,
          ),
        );
        timers.push(
          window.setTimeout(
            () => bellHit(vctx, gains.ambient, { freq: 392, gain: 0.055, decay: 6 }),
            2300,
          ),
        );
      } catch {
        // cerimônia silenciosa se o áudio falhar
      }
    };
    timers.push(window.setTimeout(play, 80));
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.ceremonySignal]);
}

export function App() {
  const queryClient = useQueryClient();
  const stateQuery = useQuery({
    queryKey: ["game-state"],
    queryFn: () => api.getState({}),
  });

  const [screen, setScreen] = useState<Screen>("menu");
  const [overlay, setOverlay] = useState<Overlay>(null);
  // v10.1: abertura do farol, uma vez por sessão (montagem do App),
  // pulável com toque/tecla e ignorada com reduzir-animações do
  // sistema. replayOpening reexibe a abertura a pedido do jogador
  // (Apresentação > Ver a abertura), por cima da tela atual, sem tocar
  // em saves nem na apresentação já vista.
  const [openingDone, setOpeningDone] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [replayOpening, setReplayOpening] = useState(false);
  // v10.1: mapa como camada sobre a tela atual (cena/álbum), nunca troca
  // de tela — fechar volta exatamente para onde estava, sem remontar a
  // cena nem resetar o modo imersivo.
  const [mapOpen, setMapOpen] = useState(false);
  const [game, setGame] = useState<GameState | null>(null);
  const [gameProfileId, setGameProfileId] = useState<number | null>(null);
  const [localActiveProfileId, setLocalActiveProfileId] = useState<number | null>(null);
  const [localSettings, setLocalSettings] = useState<Settings | null>(null);
  const [localCodex, setLocalCodex] = useState<string[]>([]);
  const [localEndings, setLocalEndings] = useState<string[]>([]);
  const [localAchievements, setLocalAchievements] = useState<string[]>([]);
  const [localPlaces, setLocalPlaces] = useState<string[]>([]);
  const [localReadNodes, setLocalReadNodes] = useState<string[]>([]);
  const [localVisitedNodes, setLocalVisitedNodes] = useState<string[]>([]);
  const [localRituals, setLocalRituals] = useState<string[]>([]);
  const [localCeremonySeen, setLocalCeremonySeen] = useState(false);
  // v9.8: estado "visto" dos pontinhos desta sessão
  // (null = usar o que veio do servidor para o perfil ativo).
  const [localSeen, setLocalSeen] = useState<SeenState | null>(null);
  const [pendingSleepChoice, setPendingSleepChoice] = useState<Choice | null>(
    null,
  );
  // Rótulos das últimas escolhas desta sessão (contexto do relatório).
  const [lastChoices, setLastChoices] = useState<string[]>([]);
  const seenBaselineRef = useRef<Set<number>>(new Set());
  const [platinumCeremonyProfileId, setPlatinumCeremonyProfileId] =
    useState<number | null>(null);
  const [ceremonySignal, setCeremonySignal] = useState(0);
  const [pendingRecap, setPendingRecap] = useState<ContinuePlan | null>(null);
  const [pendingReturnSave, setPendingReturnSave] = useState<SaveRow | null>(
    null,
  );
  const [difficultyOverride, setDifficultyOverride] = useState<{
    profileId: number;
    difficulty: Difficulty;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [pendingChapter, setPendingChapter] = useState<ChapterNumber>(1);
  const [settingsReturn, setSettingsReturn] = useState<Screen>("menu");
  const [shake, setShake] = useState(false);
  const [welcomeProfileId, setWelcomeProfileId] = useState<number | null>(null);
  const [pendingDeleteProfile, setPendingDeleteProfile] = useState<ProfileRow | null>(null);
  const [deletingProfile, setDeletingProfile] = useState(false);
  const toastTimer = useRef<number | null>(null);
  const settingsTimer = useRef<number | null>(null);
  const difficultyChain = useRef<Promise<void>>(Promise.resolve());
  const ngPlusBusy = useRef(false);
  const lastSaveErrorAt = useRef(0);
  const derivedPersistRef = useRef<Set<string>>(new Set());
  const ceremonyShownRef = useRef<Set<number>>(new Set());

  const settings: Settings =
    localSettings ?? stateQuery.data?.settings ?? DEFAULT_SETTINGS;
  const profiles: ProfileRow[] = stateQuery.data?.profiles ?? [];
  const activeProfile: ProfileRow | null =
    profiles.find((p) => p.id === localActiveProfileId) ??
    profiles.find((p) => p.id === stateQuery.data?.activeProfileId) ??
    profiles[0] ??
    null;
  const saves: SaveRow[] = activeProfile?.saves ?? [];
  const autosave = saves.find((s) => s.slot === 0) ?? null;
  const rawCodexUnlocked = useMemo(
    () => [...new Set([...(activeProfile?.codex ?? []), ...localCodex])],
    [activeProfile?.codex, localCodex],
  );
  const endingsSeen = useMemo(
    () => [...new Set([...(activeProfile?.endings ?? []), ...localEndings])],
    [activeProfile?.endings, localEndings],
  );
  const unlockedChapter = useMemo(
    () =>
      unlockedChapterFor(
        activeProfile,
        endingsSeen,
        game && gameProfileId === activeProfile?.id ? game : null,
        { achievements: localAchievements, places: localPlaces },
      ),
    [activeProfile, endingsSeen, game, gameProfileId, localAchievements, localPlaces],
  );
  // v10.0.3: plano único do Continuar — menu, boas-vindas, recap e tela
  // de capítulos leem daqui, então nenhum caminho volta capítulo atrás.
  const continuePlan = useMemo(
    () =>
      buildContinuePlan(
        activeProfile,
        endingsSeen,
        unlockedChapter,
        game && gameProfileId === activeProfile?.id ? game : null,
      ),
    [activeProfile, endingsSeen, unlockedChapter, game, gameProfileId],
  );
  const completedChapters = useMemo(
    () =>
      ([1, 2, 3, 4, 5, 6, 7] as ChapterNumber[]).filter((chapter) =>
        CHAPTER_ENDING_IDS[chapter].some((id) => endingsSeen.includes(id)),
      ),
    [endingsSeen],
  );
  const achievementsUnlocked = useMemo(
    () => [...new Set([...(activeProfile?.achievements ?? []), ...localAchievements])],
    [activeProfile?.achievements, localAchievements],
  );
  const difficulty: Difficulty =
    difficultyOverride && difficultyOverride.profileId === activeProfile?.id
      ? difficultyOverride.difficulty
      : (activeProfile?.difficulty ?? "mare");
  const visitedNodes = useMemo(() => {
    const ordered: string[] = [];
    const add = (nodeId: string) => {
      if (NODES[nodeId] && !ordered.includes(nodeId)) ordered.push(nodeId);
    };
    for (const nodeId of activeProfile?.visitedNodes ?? []) add(nodeId);
    for (const nodeId of localVisitedNodes) add(nodeId);
    for (const save of activeProfile?.saves ?? []) {
      for (const nodeId of save.history) add(nodeId);
      add(save.nodeId);
    }
    if (game && gameProfileId === activeProfile?.id) {
      for (const nodeId of game.history) add(nodeId);
    }
    return ordered;
  }, [activeProfile, localVisitedNodes, game, gameProfileId]);

  // Álbum do perfil ativo: lugares guardados no servidor + visitas desta
  // sessão + lugares derivados do histórico dos saves (perfis antigos ganham
  // o álbum retroativamente, sem perder nada).
  const visitedPlaces = useMemo(() => {
    const byId = new Map<string, string | null>();
    const add = (entry: string) => {
      const { id, firstVisit } = parsePlaceEntry(entry);
      if (!PLACES.some((place) => place.id === id)) return;
      if (!byId.has(id) || (firstVisit && !byId.get(id))) {
        byId.set(id, firstVisit);
      }
    };
    for (const entry of activeProfile?.places ?? []) add(entry);
    for (const entry of localPlaces) add(entry);
    for (const save of activeProfile?.saves ?? []) {
      for (const nodeId of save.history) {
        const place = placeForNode(nodeId);
        if (place) add(place.id);
      }
      const current = placeForNode(save.nodeId);
      if (current) add(current.id);
    }
    if (game && gameProfileId === activeProfile?.id) {
      for (const nodeId of game.history) {
        const place = placeForNode(nodeId);
        if (place) add(place.id);
      }
    }
    return byId;
  }, [activeProfile, localPlaces, game, gameProfileId]);

  // v9.6: o registro do álbum no Codex não tinha fonte de desbloqueio —
  // sem isto, "Arquivo completo" (e a platina) eram impossíveis. Ele agora
  // libera ao visitar 8 lugares, junto da conquista do álbum, inclusive
  // retroativamente para perfis antigos (persistido pelo efeito abaixo).
  const codexUnlocked = useMemo(
    () =>
      visitedPlaces.size >= 8 && !rawCodexUnlocked.includes("album-lugares")
        ? [...rawCodexUnlocked, "album-lugares"]
        : rawCodexUnlocked,
    [rawCodexUnlocked, visitedPlaces],
  );
  const ritualsUnlocked = useMemo(
    () => [
      ...new Set([
        ...derivedRitualIds(activeProfile, game, gameProfileId),
        ...localRituals,
      ]),
    ],
    [activeProfile, game, gameProfileId, localRituals],
  );
  const platinumInput = useMemo(
    () => ({
      achievements: achievementsUnlocked,
      endings: endingsSeen,
      codex: codexUnlocked,
      places: [...visitedPlaces.keys()],
      rituals: ritualsUnlocked,
    }),
    [achievementsUnlocked, endingsSeen, codexUnlocked, visitedPlaces, ritualsUnlocked],
  );
  const platinum = useMemo(
    () => platinumCounts(platinumInput),
    [platinumInput],
  );
  const ceremonySeen =
    Boolean(activeProfile?.platinumCeremonySeen) || localCeremonySeen;

  // v9.8: pontinhos de novidade (Codex/Contos) do perfil ativo. seen null
  // = linha de base pendente (perfil anterior à v9.8): nenhum pontinho
  // acende até a base ser gravada pelo efeito abaixo.
  const seenState: SeenState | null = localSeen ?? activeProfile?.seen ?? null;
  const unlockedTaleIds = useMemo(
    () =>
      NPC_TALES.filter((tale) => taleUnlockedFor(tale, visitedNodes)).map(
        (tale) => tale.id,
      ),
    [visitedNodes],
  );
  const codexNewsCount = seenState
    ? codexUnlocked.filter((id) => !seenState.codex.includes(id)).length
    : 0;
  const talesNewsCount = seenState
    ? unlockedTaleIds.filter((id) => !seenState.tales.includes(id)).length
    : 0;
  useSoundscape({
    enabled: settings.ambientSound,
    muted: settings.muted,
    volumeMaster: settings.volumeMaster,
    volumeAmbient: settings.volumeAmbient,
    volumeEffects: settings.volumeEffects,
    scene: game ? (NODES[game.nodeId]?.scene ?? null) : null,
    env:
      screen === "interludio"
        ? "carta"
        : screen === "game" && game
          ? soundEnvironmentFor(game.nodeId, NODES[game.nodeId]?.scene ?? null)
          : "menu",
    envTracks: settings.envTracks,
    hour: game ? Math.floor(game.clockMinutes / 60) : null,
    level: game ? hallucinationLevel(game, difficulty) : 0,
    inGame: screen === "game",
    ceremonySignal,
  });

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3800);
  }, []);

  // v10.2: tela cheia já na tela principal (ícone ao lado das
  // Configurações no menu). Fullscreen API sobre a raiz do jogo,
  // best-effort como o Imersivo/mapa; onde a API não existe ou é
  // recusada (webview), o jogo expande ocupando toda a viewport e o
  // mesmo ícone sai. Estado da partida e da tela ficam preservados;
  // em cena, Pausa/Sair continuam no topo, sem cobrir as escolhas.
  const [gameFullscreen, setGameFullscreen] = useState(false);
  const nativeFullscreenRef = useRef(false);
  useEffect(() => {
    const onFullscreenChange = () => {
      if (document.fullscreenElement) {
        nativeFullscreenRef.current = true;
        setGameFullscreen(true);
      } else if (nativeFullscreenRef.current) {
        // Esc/gesto do sistema encerrou a tela cheia nativa.
        nativeFullscreenRef.current = false;
        setGameFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);
  const toggleGameFullscreen = useCallback(() => {
    if (gameFullscreen) {
      setGameFullscreen(false);
      nativeFullscreenRef.current = false;
      if (document.fullscreenElement) {
        const done = document.exitFullscreen();
        if (done && typeof done.catch === "function") {
          void done.catch(() => undefined);
        }
      }
      return;
    }
    setGameFullscreen(true);
    try {
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };
      const request = el.requestFullscreen ?? el.webkitRequestFullscreen;
      if (!request) {
        showToast(
          "Este aparelho não liberou a tela cheia nativa — o jogo expandiu para ocupar a tela toda. Toque no ícone de novo para sair.",
        );
        return;
      }
      const done = request.call(el);
      if (done && typeof done.catch === "function") {
        void done.catch(() => {
          showToast(
            "O navegador não liberou a tela cheia nativa — o jogo expandiu para ocupar a tela toda. Toque no ícone de novo para sair.",
          );
        });
      }
    } catch {
      showToast(
        "O navegador não liberou a tela cheia nativa — o jogo expandiu para ocupar a tela toda. Toque no ícone de novo para sair.",
      );
    }
  }, [gameFullscreen, showToast]);

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["game-state"] });
  }, [queryClient]);

  // v10.0.3: TODAS as gravações (save, progresso, configurações) passam
  // por uma fila serializada — uma gravação antiga nunca conclui depois
  // de uma nova e sobrescreve o autosave (a corrida que fazia o jogo
  // "voltar capítulo" ao sair/recarregar logo num final).
  const writeChainRef = useRef<Promise<unknown>>(Promise.resolve());
  const enqueueWrite = useCallback(<T,>(run: () => Promise<T>): Promise<T> => {
    const next = writeChainRef.current.then(run, run);
    writeChainRef.current = next.catch(() => undefined);
    return next;
  }, []);
  const clientSeqRef = useRef(0);
  const autosaveRef = useRef<string>("");
  const pendingAutosaveRef = useRef<{
    profileId: number;
    state: GameState;
    key: string;
    // v10.0.5: sequência carimbada quando o estado foi GERADO. Gravação
    // defasada (outra aba/sessão antiga) chega com sequência menor e é
    // ignorada no servidor, mesmo com marca de retorno explícito.
    clientSeq: number;
  } | null>(null);
  const autosaveTimerRef = useRef<number | null>(null);
  const nextClientSeq = useCallback(() => {
    const seq = Math.max(Date.now(), clientSeqRef.current + 1);
    clientSeqRef.current = seq;
    return seq;
  }, []);

  const saveMutation = useMutation({
    mutationFn: async (args: {
      profileId: number;
      slot: number;
      state: GameState;
      label?: string | null;
      allowChapterRegression?: boolean;
      clientSeq?: number;
    }) => {
      const clientSeq = args.clientSeq ?? nextClientSeq();
      return enqueueWrite(() =>
        api.saveGame({
          profileId: args.profileId,
          slot: args.slot,
          state: args.state,
          label: args.label ?? null,
          clientSeq,
          allowChapterRegression: args.allowChapterRegression ?? false,
        }),
      );
    },
    onSuccess: (_data, args) => {
      invalidate();
      if (args.slot > 0)
        showToast(
          args.label
            ? `Save “${args.label}” guardado no espaço ${args.slot}.`
            : `Jogo salvo no espaço ${args.slot}.`,
        );
    },
    onError: () => {
      const now = Date.now();
      if (now - lastSaveErrorAt.current > 15000) {
        lastSaveErrorAt.current = now;
        showToast("Não foi possível salvar agora. Verifique a conexão — o jogo continua e tenta de novo na próxima cena.");
      }
    },
  });

  const deleteSaveMutation = useMutation({
    mutationFn: async (args: { profileId: number; slot: number }) =>
      enqueueWrite(() => api.deleteSave(args)),
    onSuccess: () => {
      invalidate();
      showToast("Save apagado.");
    },
    onError: () => showToast("Não foi possível apagar o save. Tente de novo."),
  });

  const settingsMutation = useMutation({
    mutationFn: async (next: Settings) =>
      enqueueWrite(() => api.saveSettings({ settings: next })),
    onSuccess: invalidate,
    onError: () => showToast("Não foi possível guardar as configurações. Elas valem nesta sessão; tente de novo."),
  });

  const progressMutation = useMutation({
    mutationFn: (args: {
      profileId: number;
      codex: string[];
      endings: string[];
      achievements: string[];
      places: string[];
      readNodes: string[];
      visitedNodes: string[];
      rituals: string[];
      platinumCeremonySeen: boolean;
      // v9.8: null = manter o gravado; lista completa substitui.
      seen: SeenState | null;
    }) =>
      enqueueWrite(() => api.recordProgress({ ...args, snapshots: null })),
    onSuccess: invalidate,
    onError: () => showToast("Não foi possível registrar o progresso agora. Ele continua visível nesta sessão."),
  });

  const resetMutation = useMutation({
    mutationFn: async (profileId: number) =>
      enqueueWrite(() => api.resetProgress({ profileId })),
    onSuccess: () => {
      setLocalCodex([]);
      setLocalEndings([]);
      setLocalAchievements([]);
      setLocalPlaces([]);
      setLocalReadNodes([]);
      setLocalVisitedNodes([]);
      setLocalRituals([]);
      setLocalCeremonySeen(false);
      setLocalSeen({ codex: [], tales: [] });
      pendingAutosaveRef.current = null;
      autosaveRef.current = "";
      setLastChoices([]);
      setPlatinumCeremonyProfileId(null);
      setGame(null);
      setGameProfileId(null);
      setOverlay(null);
      setPendingRecap(null);
      setWelcomeProfileId(null);
      setDifficultyOverride(null);
      setScreen("menu");
      invalidate();
      showToast("Progresso apagado. A maré esqueceu seu nome — por enquanto.");
    },
    onError: () => showToast("Não foi possível apagar o progresso. Nada foi apagado; tente de novo."),
  });

  const updateSettings = (next: Settings) => {
    setLocalSettings(next);
    // Debounce: arrastar um volume não dispara dezenas de gravações que
    // poderiam chegar fora de ordem e persistir um valor antigo.
    if (settingsTimer.current) window.clearTimeout(settingsTimer.current);
    settingsTimer.current = window.setTimeout(() => {
      settingsMutation.mutate(next);
    }, 350);
  };

  const toggleMute = () => {
    if (!settings.ambientSound) {
      updateSettings({ ...settings, ambientSound: true, muted: false });
      showToast(
        settings.envTracks
          ? "Som ligado: cada ambiente com sua trilha, e sussurros discretos."
          : "Som ligado: mar, vento e sussurros discretos.",
      );
    } else {
      updateSettings({ ...settings, muted: !settings.muted });
      showToast(settings.muted ? "Som religado." : "Som silenciado.");
    }
  };

  const changeDifficulty = async (next: Difficulty) => {
    if (!activeProfile) {
      showToast("Crie um perfil de jogador primeiro — a dificuldade é de cada jogador.");
      setScreen("profiles");
      return;
    }
    const profile = activeProfile;
    setDifficultyOverride({ profileId: profile.id, difficulty: next });
    // Serializa trocas rápidas para a última escolha ser a que persiste.
    const run = async () => {
    try {
      await api.setDifficulty({ profileId: profile.id, difficulty: next });
      invalidate();
      showToast(
        `Dificuldade ${difficultyInfo(next).label} ativa para ${profile.displayName} daqui em diante — sem punição retroativa.`,
      );
    } catch (error) {
      setDifficultyOverride(null);
      showToast(
        error instanceof Error ? error.message : "Não foi possível mudar a dificuldade.",
      );
    }
    };
    difficultyChain.current = difficultyChain.current.then(run, run);
    await difficultyChain.current;
  };

  const recordUnlocks = useCallback(
    (
      codexIds: string[],
      endingIds: string[],
      achievementIds: string[],
      placeEntries: string[] = [],
      readNodeIds: string[] = [],
      visitedNodeIds: string[] = [],
      ritualIds: string[] = [],
      markCeremonySeen = false,
    ) => {
      if (!activeProfile) return;
      const freshCodex = codexIds.filter((id) => !codexUnlocked.includes(id));
      const freshEndings = endingIds.filter((id) => !endingsSeen.includes(id));
      const freshAchievements = achievementIds.filter(
        (id) => !achievementsUnlocked.includes(id),
      );
      const knownPlaceIds = new Set([
        ...(activeProfile.places ?? []).map((e) => parsePlaceEntry(e).id),
        ...localPlaces.map((e) => parsePlaceEntry(e).id),
      ]);
      const freshPlaces = placeEntries.filter(
        (entry) => !knownPlaceIds.has(parsePlaceEntry(entry).id),
      );
      const knownRead = new Set([
        ...(activeProfile.readNodes ?? []),
        ...localReadNodes,
      ]);
      const freshRead = readNodeIds.filter((id) => !knownRead.has(id));
      const knownVisited = new Set([
        ...(activeProfile.visitedNodes ?? []),
        ...localVisitedNodes,
      ]);
      const freshVisited = visitedNodeIds.filter((id) => !knownVisited.has(id));
      const freshRituals = ritualIds.filter(
        (id) => !ritualsUnlocked.includes(id),
      );
      const freshCeremonySeen = markCeremonySeen && !ceremonySeen;
      if (freshCodex.length) {
        setLocalCodex((prev) => [...new Set([...prev, ...freshCodex])]);
      }
      if (freshEndings.length) {
        setLocalEndings((prev) => [...new Set([...prev, ...freshEndings])]);
      }
      if (freshAchievements.length) {
        setLocalAchievements((prev) => [...new Set([...prev, ...freshAchievements])]);
      }
      if (freshPlaces.length) {
        setLocalPlaces((prev) => [...new Set([...prev, ...freshPlaces])]);
      }
      if (freshRead.length) {
        setLocalReadNodes((prev) => [...new Set([...prev, ...freshRead])]);
      }
      if (freshVisited.length) {
        setLocalVisitedNodes((prev) => [...new Set([...prev, ...freshVisited])]);
      }
      if (freshRituals.length) {
        setLocalRituals((prev) => [...new Set([...prev, ...freshRituals])]);
      }
      if (freshCeremonySeen) setLocalCeremonySeen(true);
      if (
        freshCodex.length ||
        freshEndings.length ||
        freshAchievements.length ||
        freshPlaces.length ||
        freshRead.length ||
        freshVisited.length ||
        freshRituals.length ||
        freshCeremonySeen
      ) {
        progressMutation.mutate({
          profileId: activeProfile.id,
          codex: freshCodex,
          endings: freshEndings,
          achievements: freshAchievements,
          places: freshPlaces,
          readNodes: freshRead,
          visitedNodes: freshVisited,
          rituals: freshRituals,
          platinumCeremonySeen: markCeremonySeen,
          seen: null,
        });
      }
      return freshAchievements;
    },
    // progressMutation identity is stable enough for this game loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeProfile, codexUnlocked, endingsSeen, achievementsUnlocked, localPlaces, localReadNodes, localVisitedNodes, ritualsUnlocked, ceremonySeen],
  );

  // v9.8: grava o estado "visto" dos pontinhos (lista completa) sem tocar
  // em nenhum desbloqueio.
  const persistSeen = useCallback(
    (next: SeenState) => {
      if (!activeProfile) return;
      setLocalSeen(next);
      progressMutation.mutate({
        profileId: activeProfile.id,
        codex: [],
        endings: [],
        achievements: [],
        places: [],
        readNodes: [],
        visitedNodes: [],
        rituals: [],
        platinumCeremonySeen: false,
        seen: next,
      });
    },
    // progressMutation identity is stable enough for this game loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeProfile],
  );

  // v9.8: linha de base dos pontinhos — perfil anterior à v9.8 (seen null)
  // grava tudo que já estava desbloqueado como visto, uma única vez, para
  // o passado não acender pontinho. Desbloqueios novos acendem normalmente.
  useEffect(() => {
    if (!activeProfile || stateQuery.isPending) return;
    if (seenState !== null) return;
    if (seenBaselineRef.current.has(activeProfile.id)) return;
    seenBaselineRef.current.add(activeProfile.id);
    persistSeen({ codex: [...codexUnlocked], tales: [...unlockedTaleIds] });
  }, [
    activeProfile,
    stateQuery.isPending,
    seenState,
    codexUnlocked,
    unlockedTaleIds,
    persistSeen,
  ]);

  // v9.8: abrir Codex/Contos marca o conteúdo atual como visto e apaga o
  // pontinho daquele botão.
  const openCodex = useCallback(() => {
    setOverlay(null);
    setScreen("codex");
    if (seenState && codexNewsCount > 0) {
      persistSeen({ ...seenState, codex: [...codexUnlocked] });
    }
  }, [seenState, codexNewsCount, codexUnlocked, persistSeen]);

  const openContos = useCallback(() => {
    setOverlay(null);
    setScreen("contos");
    if (seenState && talesNewsCount > 0) {
      persistSeen({ ...seenState, tales: [...unlockedTaleIds] });
    }
  }, [seenState, talesNewsCount, unlockedTaleIds, persistSeen]);

  // v9.6: persiste o que foi derivado de saves antigos (rituais, lugares
  // do álbum e o registro do álbum no Codex) sem apagar nem rebaixar nada.
  // A chave tentada evita repetir a gravação se a rede falhar nesta sessão;
  // o estado derivado continua valendo na tela.
  useEffect(() => {
    if (!activeProfile || stateQuery.isPending) return;
    const serverRituals = activeProfile.rituals ?? [];
    const missingRituals = ritualsUnlocked.filter(
      (id) => !serverRituals.includes(id) && !localRituals.includes(id),
    );
    const knownPlaceIds = new Set([
      ...(activeProfile.places ?? []).map((e) => parsePlaceEntry(e).id),
      ...localPlaces.map((e) => parsePlaceEntry(e).id),
    ]);
    const missingPlaces = [...visitedPlaces.keys()].filter(
      (id) => !knownPlaceIds.has(id),
    );
    const missingAlbumCodex =
      visitedPlaces.size >= 8 &&
      !(activeProfile.codex ?? []).includes("album-lugares") &&
      !localCodex.includes("album-lugares");
    if (!missingRituals.length && !missingPlaces.length && !missingAlbumCodex) {
      return;
    }
    const key = `${activeProfile.id}:${missingRituals.join(",")}:${missingPlaces.join(",")}:${missingAlbumCodex ? "album" : ""}`;
    if (derivedPersistRef.current.has(key)) return;
    derivedPersistRef.current.add(key);
    progressMutation.mutate({
      profileId: activeProfile.id,
      codex: missingAlbumCodex ? ["album-lugares"] : [],
      endings: [],
      achievements: [],
      places: missingPlaces,
      readNodes: [],
      visitedNodes: [],
      rituals: missingRituals,
      platinumCeremonySeen: false,
      seen: null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeProfile,
    stateQuery.isPending,
    ritualsUnlocked,
    localRituals,
    visitedPlaces,
    localPlaces,
    localCodex,
  ]);

  // v9.6: conquistas derivadas do progresso permanente (inclusive de
  // perfis antigos) e o lugar secreto do diário, quando faltarem.
  useEffect(() => {
    if (!activeProfile || stateQuery.isPending) return;
    const missing: string[] = [];
    if (
      visitedPlaces.size >= 8 &&
      !achievementsUnlocked.includes("album-lugares")
    ) {
      missing.push("album-lugares");
    }
    const validCodex = CODEX.filter((c) => codexUnlocked.includes(c.id)).length;
    if (
      validCodex >= CODEX.length &&
      !achievementsUnlocked.includes("codex-completo")
    ) {
      missing.push("codex-completo");
    }
    const allPages = DIARY_PAGES.every((page) =>
      codexUnlocked.includes(page.codexId),
    );
    if (allPages && !achievementsUnlocked.includes("paginas-de-tobias")) {
      missing.push("paginas-de-tobias");
    }
    const secretPlace =
      allPages && !visitedPlaces.has(SECRET_PLACE_ID)
        ? [
            game && gameProfileId === activeProfile.id
              ? `${SECRET_PLACE_ID}|Dia ${game.day} • ${formatClock(game.clockMinutes)}`
              : SECRET_PLACE_ID,
          ]
        : [];
    if (missing.length || secretPlace.length) {
      recordUnlocks([], [], missing, secretPlace);
    }
  }, [
    activeProfile,
    stateQuery.isPending,
    visitedPlaces,
    achievementsUnlocked,
    codexUnlocked,
    game,
    gameProfileId,
    recordUnlocks,
  ]);

  // v9.6: ao completar o último requisito, a platina entra no perfil e a
  // cerimônia abre uma única vez (até ser confirmada em "Continuar").
  useEffect(() => {
    if (!activeProfile || stateQuery.isPending) return;
    if (platinum.requirementsMet && !platinum.platinumUnlocked) {
      recordUnlocks([], [], [PLATINUM_ACHIEVEMENT_ID]);
    }
    const shouldShow =
      (platinum.requirementsMet || platinum.platinumUnlocked) && !ceremonySeen;
    if (
      !shouldShow ||
      platinumCeremonyProfileId === activeProfile.id ||
      ceremonyShownRef.current.has(activeProfile.id)
    ) {
      return;
    }
    const profileId = activeProfile.id;
    const timer = window.setTimeout(() => {
      ceremonyShownRef.current.add(profileId);
      setPlatinumCeremonyProfileId(profileId);
      setCeremonySignal((value) => value + 1);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [
    activeProfile,
    stateQuery.isPending,
    platinum,
    ceremonySeen,
    platinumCeremonyProfileId,
    recordUnlocks,
  ]);

  // v9.3 (defensivo, bug da poltrona): ao escolher dormir, uma marca de
  // recuperação é gravada nas configurações; ela só é limpa depois que o
  // jogador acorda e a cena nova está estável/autosalva. Se o app
  // recarregar no meio do sono (WebView morto, queda), a abertura volta
  // direto para a cena salva em vez de cair no menu.
  useEffect(() => {
    if (screen !== "game" || !game || !settings.sleepRecovery) return;
    const timer = window.setTimeout(() => {
      updateSettings({ ...settings, sleepRecovery: false });
    }, 1600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, game?.nodeId, settings.sleepRecovery]);

  // Autosave (slot 0): coalescido — só o estado mais novo pendente é
  // gravado, pela fila serializada e com sequência monotônica. Chegada a
  // final e início/ponte de capítulo gravam IMEDIATAMENTE (sem esperar o
  // debounce de 500ms): sair ou recarregar logo no final nunca deixa o
  // Continuar apontando para um estado anterior.
  const flushAutosave = useCallback(() => {
    const pending = pendingAutosaveRef.current;
    if (!pending) return;
    pendingAutosaveRef.current = null;
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    autosaveRef.current = pending.key;
    saveMutation.mutate({
      profileId: pending.profileId,
      slot: 0,
      state: pending.state,
      clientSeq: pending.clientSeq,
      allowChapterRegression:
        explicitReturnChapter(pending.state.flags) ===
        currentChapterFromState(pending.state),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const flushAutosaveRef = useRef(flushAutosave);
  flushAutosaveRef.current = flushAutosave;

  useEffect(() => {
    if (!game || !gameProfileId) return;
    const key = `${gameProfileId}:${JSON.stringify(game)}`;
    if (autosaveRef.current === key) return;
    pendingAutosaveRef.current = {
      profileId: gameProfileId,
      state: game,
      key,
      clientSeq: nextClientSeq(),
    };
    const urgent =
      Boolean(NODES[game.nodeId]?.ending) ||
      game.nodeId.endsWith("_ponte") ||
      Object.values(CHAPTER_START_NODES).includes(game.nodeId);
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = window.setTimeout(
      () => flushAutosaveRef.current(),
      urgent ? 0 : 500,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, gameProfileId]);

  // Fechar/ocultar a página grava o autosave pendente na hora.
  useEffect(() => {
    const flush = () => flushAutosaveRef.current();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  /** Sair para o menu grava o autosave pendente antes de trocar de tela. */
  const goMenu = useCallback(() => {
    flushAutosaveRef.current();
    setOverlay(null);
    setScreen("menu");
  }, []);

  // Toda troca de tela principal começa no topo da página: sem isto, a
  // posição de rolagem da tela anterior era preservada (ex.: o Codex abria
  // no meio, na seção de conquistas). Quem rola de verdade é o contêiner
  // fixo do shell ([data-generated-space-root], overflow: auto) — a janela
  // em si não rola — então o scrollTo vai nele (janela como reserva).
  // "auto" = salto instantâneo, sem animação de rolagem.
  useEffect(() => {
    const scroller = document.querySelector("[data-generated-space-root]");
    scroller?.scrollTo({ top: 0, left: 0, behavior: "auto" });
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [screen]);

  const switchProfile = useCallback(
    (profileId: number, showWelcome: boolean) => {
      flushAutosaveRef.current();
      setLocalActiveProfileId(profileId);
      setLocalCodex([]);
      setLocalEndings([]);
      setLocalAchievements([]);
      setLocalPlaces([]);
      setLocalReadNodes([]);
      setLocalVisitedNodes([]);
      setLocalRituals([]);
      setLocalCeremonySeen(false);
      setLocalSeen(null);
      setLastChoices([]);
      setPlatinumCeremonyProfileId(null);
      setDifficultyOverride(null);
      setGame(null);
      setGameProfileId(null);
      setOverlay(null);
      setPendingRecap(null);
      setScreen("menu");
      if (showWelcome) setWelcomeProfileId(profileId);
      invalidate();
    },
    [invalidate],
  );

  const startNewGame = (
    playerName: string,
    chapter: ChapterNumber = 1,
    opts?: { ngPlus?: boolean; explicitReturn?: boolean },
  ) => {
    if (!activeProfile) return;
    if (chapter > unlockedChapter) {
      showToast(
        `Capítulo ${CHAPTER_ROMAN[chapter]} bloqueado: conclua o Capítulo ${CHAPTER_ROMAN[(chapter - 1) as ChapterNumber]} neste perfil para desbloquear.`,
      );
      return;
    }
    const startNodeId = CHAPTER_START_NODES[chapter];
    const startNode = NODES[startNodeId];
    if (!startNode) return;
    const base: GameState = {
      playerName: playerName.trim() || activeProfile.displayName,
      nodeId: startNodeId,
      lucidity: 100,
      knowledge: 0,
      fatigue: 22,
      sleepDebt: 0,
      clockMinutes: 17 * 60 + 40,
      day: 1,
      clues: [],
      items: [],
      flags: initialSleepFlags(480),
      history: [startNodeId],
      locationLabel: startNode.location,
      reputation: { pescadores: 0, arquivo: 0, culto: 0 },
      returnNodeId: null,
    };
    const presets: Partial<Record<ChapterNumber, Partial<GameState>>> = {
      2: {
        lucidity: 92, knowledge: 2, fatigue: 28, clockMinutes: 18 * 60 + 20,
        clues: ["carta"], items: ["lanterna"], flags: ["cap2_started", ...initialSleepFlags(540)],
      },
      3: {
        lucidity: 90, knowledge: 5, fatigue: 26, clockMinutes: 17 * 60 + 10,
        clues: ["carta", "ruas_submersas"],
        items: ["lanterna", "amuleto", "sal_grosso", "vela"],
        flags: ["cap3_started", ...initialSleepFlags(510)],
      },
      4: {
        lucidity: 88, knowledge: 7, fatigue: 26, clockMinutes: 17 * 60 + 20,
        clues: ["carta", "ruas_submersas", "indice_nomes"],
        items: ["lanterna", "amuleto", "sal_grosso", "vela", "chave_arquivo"],
        flags: ["cap4_started", ...initialSleepFlags(510)],
      },
      5: {
        lucidity: 88, knowledge: 10, fatigue: 26, clockMinutes: 6 * 60 + 10,
        clues: ["carta", "ruas_submersas", "indice_nomes", "mare_que_nao_baixa", "carta_de_volta"],
        items: ["lanterna", "amuleto", "sal_grosso", "vela", "chave_arquivo", "chave_caverna"],
        flags: ["cap5_started", ...initialSleepFlags(120)],
      },
      6: {
        lucidity: 86, knowledge: 14, fatigue: 28, clockMinutes: 18 * 60 + 20,
        clues: ["carta", "ruas_submersas", "indice_nomes", "mare_parada", "quatro_ancoras", "intervalo_333"],
        items: [
          "lanterna", "amuleto", "sal_grosso", "vela", "chave_arquivo",
          "chave_caverna", "chave_mecanismo", "engrenagem_sal",
          "pagina_em_branco", "tinta_mare", "cera_ouvidos",
        ],
        flags: ["cap6_started", ...initialSleepFlags(600)],
      },
      7: {
        lucidity: 90, knowledge: 16, fatigue: 18, clockMinutes: 7 * 60 + 30,
        clues: ["carta", "ruas_submersas", "indice_nomes", "mare_parada", "quatro_ancoras", "intervalo_333", "ceu_de_olhos"],
        items: [
          "lanterna", "amuleto", "sal_grosso", "vela", "chave_arquivo",
          "chave_caverna", "chave_mecanismo", "engrenagem_sal",
          "pagina_em_branco", "tinta_mare", "cera_ouvidos",
        ],
        flags: ["cap7_started", ...initialSleepFlags(90)],
      },
    };
    let initial: GameState = { ...base, ...(presets[chapter] ?? {}) };
    // v9.0: quem já recompôs o diário de Tobias (Codex do perfil) carrega a
    // flag na partida nova — a Página XII pode ser cumprida no Capítulo VII.
    if (
      chapter === 7 &&
      DIARY_PAGES.every((page) => codexUnlocked.includes(page.codexId)) &&
      !initial.flags.includes("paginas_todas")
    ) {
      initial = { ...initial, flags: [...initial.flags, "paginas_todas"] };
    }
    // v10.2: (re)começar um capítulo dentro da sequência da partida
    // NG+ atual (capítulo da fronteira ou anterior a ela) mantém o
    // ciclo e carrega os desfechos já concluídos nesta partida — a
    // progressão continua sequencial. Capítulo à frente da fronteira
    // é replay explícito: não ganha ng_plus nem vira avanço da partida.
    const ngPlusSource =
      game && gameProfileId === activeProfile.id
        ? game
        : autosave
          ? stateFromRow(autosave)
          : null;
    const inNgPlusSequence =
      continuePlan?.ngPlusLabel != null &&
      ngPlusSource !== null &&
      isNgPlusRun(ngPlusSource.flags) &&
      chapter <= continuePlan.chapter;
    if (
      opts?.ngPlus ||
      (activeProfile.ngPlus > 0 && chapter === 1) ||
      inNgPlusSequence
    ) {
      initial = {
        ...initial,
        flags: [
          ...new Set([
            ...initial.flags,
            "ng_plus",
            ...(inNgPlusSequence && ngPlusSource
              ? ngPlusCarryFlags(ngPlusSource, chapter)
              : []),
          ]),
        ],
      };
    }
    // v10.0.3: começar abaixo do capítulo já alcançado é replay/retorno
    // explícito confirmado no modal — a marca faz o Continuar respeitar
    // a escolha sem rebaixar o piso desbloqueado. No piso ou acima, a
    // marca sai (o jogador alcançou de novo onde estava). v10.2: replay
    // à frente da fronteira NG+ também é marcado como retorno explícito.
    const explicitReturn =
      opts?.explicitReturn ||
      chapter < unlockedChapter ||
      (continuePlan !== null && chapter < continuePlan.chapter) ||
      (continuePlan?.ngPlusLabel != null &&
        chapter > continuePlan.chapter);
    initial = {
      ...initial,
      flags: [
        ...new Set([
          ...initial.flags.filter(
            (flag) => !flag.startsWith(EXPLICIT_RETURN_FLAG_PREFIX),
          ),
          ...(explicitReturn
            ? [`${EXPLICIT_RETURN_FLAG_PREFIX}${chapter}`]
            : []),
        ]),
      ],
    };
    initial = applyEffects(initial, startNode.onEnter);
    if (startNode.onEnter && !initial.flags.includes(`visto:${startNodeId}`)) {
      initial = { ...initial, flags: [...initial.flags, `visto:${startNodeId}`] };
    }
    autosaveRef.current = "";
    setGame(initial);
    setGameProfileId(activeProfile.id);
    setOverlay(null);
    setWelcomeProfileId(null);
    setScreen("game");
    const startPlace = placeEntryFor(startNodeId, initial);
    recordUnlocks(
      startNode.onEnter?.codex ? [startNode.onEnter.codex] : [],
      [],
      startNode.onEnter?.achievement ? [startNode.onEnter.achievement] : [],
      startPlace ? [startPlace] : [],
      [],
      [startNodeId],
    );
    const chapterInfo = CHAPTERS.find((c) => c.id === `cap${chapter}`);
    showToast(
      `${chapterInfo?.numeral ?? `Capítulo ${CHAPTER_ROMAN[chapter]}`}${chapterInfo ? ` — ${chapterInfo.title}` : ""} • Dia 1, ${formatClock(initial.clockMinutes)} (${periodLabel(initial.clockMinutes)})`,
    );
  };

  /**
   * Continua para um capítulo mantendo o estado: a partir do final do
   * capítulo anterior, ou por recuperação quando o capítulo já está
   * desbloqueado no perfil (piso monotônico) mas o autosave ficou
   * defasado atrás dele. Acima do piso sem final anterior, bloqueia.
   */
  const startChapterFromEnding = (
    requestedChapter: ChapterNumber,
    source?: GameState,
    opts?: { replayArc?: boolean },
  ) => {
    const from = source ?? game;
    if (!from || !activeProfile || requestedChapter < 2) return;
    const sourceEndingId = NODES[from.nodeId]?.ending?.id;
    const sourceEndingChapter = endingChapter(sourceEndingId);
    // v10.2: partida NG+ avança em sequência dentro do ciclo — o piso
    // do perfil nunca empurra o próximo capítulo dela (bug: terminar o
    // I no NG+ jogava no VI). O alvo NG+ é o capítulo seguinte ao que
    // acabou de terminar nesta partida; save preso à frente da
    // sequência se recupera para a fronteira. Desbloqueios do perfil
    // (galeria, Codex, álbum, platina) ficam intactos.
    const ngPlusTarget = isNgPlusRun(from.flags)
      ? (ngPlusRecoveryChapter(from) ?? ngPlusNextChapter(from))
      : null;
    // v10.0.5: fora do NG+, o botão de próximo capítulo usa o piso como
    // autoridade — nunca leva a capítulo menor que o já desbloqueado (a
    // recorrência: finalizar um capítulo e cair num anterior). Só o
    // arco de replay explicitamente escolhido pode seguir abaixo.
    const chapter = (
      ngPlusTarget !== null
        ? ngPlusTarget
        : opts?.replayArc
          ? requestedChapter
          : Math.max(
              requestedChapter,
              unlockedChapter,
              sourceEndingChapter ? Math.min(7, sourceEndingChapter + 1) : 1,
            )
    ) as ChapterNumber;
    if (chapter < 2) return;
    const recoveringNgPlus =
      ngPlusTarget !== null && ngPlusRecoveryChapter(from) !== null;
    const fromEnding = sourceEndingChapter === chapter - 1;
    if (!fromEnding && chapter > unlockedChapter) {
      showToast(
        `Capítulo ${CHAPTER_ROMAN[chapter]} bloqueado: conclua o Capítulo ${CHAPTER_ROMAN[(chapter - 1) as ChapterNumber]} neste perfil para desbloquear.`,
      );
      return;
    }
    // Na recuperação, a flag do desfecho anterior vem primeiro das
    // flags desta partida (capN_<final> da ponte já atravessada) e só
    // depois dos finais registrados no perfil — a ponte lembra o final
    // certo desta partida, não um final antigo do mesmo capítulo.
    const endingId = fromEnding
      ? sourceEndingId
      : (CHAPTER_ENDING_IDS[(chapter - 1) as ChapterNumber].find((id) =>
          from.flags.includes(`cap${chapter - 1}_${id}`),
        ) ??
        CHAPTER_ENDING_IDS[(chapter - 1) as ChapterNumber].find((id) =>
          endingsSeen.includes(id),
        ));
    const startNodeId = CHAPTER_START_NODES[chapter];
    const startNode = NODES[startNodeId];
    if (!startNode) return;
    const clockByChapter: Record<number, number> = {
      2: 18 * 60 + 20,
      3: 17 * 60 + 10,
      4: 17 * 60 + 20,
      5: 6 * 60 + 10,
      6: 18 * 60 + 20,
      7: 7 * 60 + 30,
    };
    const achievementByChapter: Record<number, string> = {
      2: "cidade-submersa",
      3: "arquivo-dos-nomes",
      4: "mare-alta",
      5: "mare-parada",
      6: "olho-nao-pisca",
      7: "mare-baixa",
    };
    // v10.0: capítulo novo não é reset grátis. O corpo atravessa a ponte:
    // cansaço cai só 25 (piso 30), dívida mantém 80%, clareza +10, e quem
    // chega quebrado (cansaço 85+ ou dívida 70+) ganha abertura própria,
    // com a vila percebendo (reputação sente). A cena-ponte mostra o que
    // foi anotado antes do capítulo começar.
    const bridgeNodeId = `c${chapter}_ponte`;
    const bridgeNode = NODES[bridgeNodeId];
    const arrivedBroken = from.fatigue >= 85 || from.sleepDebt >= 70;
    const awakeBefore = sleepState(from).awakeMinutes;
    // v10.2 recuperação NG+: as marcas do capítulo para onde o bug
    // jogou a partida (capN_started/desfecho/chegou_quebrado de
    // capítulos à frente da fronteira) saem, e o histórico desta
    // partida é cortado antes do salto — itens, pistas, reputação,
    // corpo e desbloqueios do perfil atravessam sem perda.
    const isAheadMarker = (flag: string): boolean => {
      if (!recoveringNgPlus) return false;
      const started = /^cap([2-7])_started$/.exec(flag);
      if (started) return Number(started[1]) >= chapter;
      const outcome = /^cap([1-7])_(.+)$/.exec(flag);
      if (
        outcome &&
        CHAPTER_ENDING_IDS[Number(outcome[1]) as ChapterNumber].includes(
          outcome[2] ?? "",
        )
      ) {
        return Number(outcome[1]) >= chapter;
      }
      const broken = /^chegou_quebrado_cap([1-7])$/.exec(flag);
      if (broken) return Number(broken[1]) >= chapter;
      return false;
    };
    const historyBeforeJump = recoveringNgPlus
      ? (() => {
          const cut = from.history.findIndex(
            (nodeId) => chapterOfNodeId(nodeId) > chapter - 1,
          );
          return cut === -1 ? from.history : from.history.slice(0, cut);
        })()
      : from.history;
    let next: GameState = {
      ...from,
      nodeId: bridgeNode ? bridgeNodeId : startNodeId,
      locationLabel: bridgeNode?.location ?? startNode.location,
      day: from.day + 1,
      clockMinutes: clockByChapter[chapter] ?? 17 * 60 + 20,
      fatigue: Math.max(30, from.fatigue - 25),
      lucidity: clamp(from.lucidity + 10, 0, 100),
      sleepDebt: Math.round(from.sleepDebt * 0.8),
      reputation: arrivedBroken
        ? {
            ...from.reputation,
            arquivo: clamp(from.reputation.arquivo - 1, -5, 5),
          }
        : from.reputation,
      flags: [
        ...new Set([
          ...from.flags.filter(
            (flag) =>
              !flag.startsWith("sono_") &&
              !flag.startsWith("loucura_") &&
              !flag.startsWith("graca10:") &&
              !flag.startsWith("chegou_quebrado_") &&
              !isAheadMarker(flag) &&
              // A marca de retorno é sempre reescrita abaixo: expira ao
              // alcançar o piso, ou acompanha o arco de replay/NG+.
              !flag.startsWith(EXPLICIT_RETURN_FLAG_PREFIX),
          ),
          ...(chapter < unlockedChapter
            ? [`${EXPLICIT_RETURN_FLAG_PREFIX}${chapter}`]
            : []),
          ...(endingId ? [`cap${chapter - 1}_${endingId}`] : []),
          `cap${chapter}_started`,
          ...(arrivedBroken ? [`chegou_quebrado_cap${chapter}`] : []),
          ...initialSleepFlags(
            Math.max(
              chapter === 7 ? 90 : 120,
              Math.min(720, Math.round(awakeBefore * 0.35)),
            ),
          ),
        ]),
      ],
      history: [
        ...historyBeforeJump,
        bridgeNode ? bridgeNodeId : startNodeId,
      ].slice(-2000),
      returnNodeId: null,
    };
    // v9.0: diário recomposto em partidas anteriores vale no epílogo.
    if (
      chapter === 7 &&
      DIARY_PAGES.every((page) => codexUnlocked.includes(page.codexId)) &&
      !next.flags.includes("paginas_todas")
    ) {
      next = { ...next, flags: [...next.flags, "paginas_todas"] };
    }
    autosaveRef.current = "";
    setGame(next);
    setGameProfileId(activeProfile.id);
    setOverlay(null);
    setWelcomeProfileId(null);
    setScreen("game");
    const startPlace = placeEntryFor(startNodeId, next);
    recordUnlocks(
      startNode.onEnter?.codex ? [startNode.onEnter.codex] : [],
      [],
      [achievementByChapter[chapter] ?? ""].filter(Boolean),
      startPlace ? [startPlace] : [],
    );
    const chapterInfo = CHAPTERS.find((c) => c.id === `cap${chapter}`);
    showToast(
      `${chapterInfo?.numeral ?? `Capítulo ${CHAPTER_ROMAN[chapter]}`}${chapterInfo ? ` — ${chapterInfo.title}` : ""} • Dia ${next.day}, ${formatClock(next.clockMinutes)} (${periodLabel(next.clockMinutes)}).${recoveringNgPlus ? " Sua partida NG+ foi recolocada na sequência, capítulo a capítulo — desbloqueios, itens e pistas preservados." : ""} Progresso, reputação e corpo atravessaram a ponte: cansaço ${next.fatigue}, dívida ${next.sleepDebt}, clareza ${next.lucidity}.${next.flags.includes(`chegou_quebrado_cap${chapter}`) ? " Você chegou quebrado — a vila percebeu." : ""}`,
    );
  };

  const startNewGamePlus = async () => {
    if (!activeProfile || ngPlusBusy.current) return;
    if (!completedChapters.includes(6)) {
      showToast("New Game+ libera depois de concluir o Capítulo VI neste perfil.");
      return;
    }
    ngPlusBusy.current = true;
    try {
      const result = await api.startNewGamePlus({ profileId: activeProfile.id });
      invalidate();
      setOverlay(null);
      showToast(
        `New Game+ ${result.ngPlus} iniciado: Codex, álbum, conquistas, galeria e desbloqueios mantidos; a história recomeça.`,
      );
      startNewGame(autosave?.playerName ?? activeProfile.displayName, 1, {
        ngPlus: true,
      });
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Não foi possível iniciar o New Game+.",
      );
    } finally {
      ngPlusBusy.current = false;
    }
  };

  const requestContinue = () => {
    if (!continuePlan) {
      showToast("Nenhum progresso salvo neste perfil ainda — comece pelo Capítulo I.");
      return;
    }
    setWelcomeProfileId(null);
    setPendingRecap(continuePlan);
    setOverlay("recap");
  };

  const executeContinuePlan = (plan: ContinuePlan) => {
    setPendingRecap(null);
    if (plan.kind === "load" && plan.row) {
      loadSave(plan.row);
      return;
    }
    if (plan.kind === "resume" && plan.source) {
      setGame(plan.source);
      setGameProfileId(activeProfile?.id ?? null);
      setOverlay(null);
      setWelcomeProfileId(null);
      setScreen("game");
      return;
    }
    if (plan.source) {
      startChapterFromEnding(plan.chapter, plan.source);
      return;
    }
    startNewGame(
      autosave?.playerName ?? activeProfile?.displayName ?? "jogador",
      plan.chapter,
    );
  };

  /** Carregar save manual de capítulo anterior pede confirmação clara. */
  const requestLoadSave = (row: SaveRow) => {
    const chapter = currentChapterFromState(stateFromRow(row));
    const currentChapter = continuePlan?.chapter ?? unlockedChapter;
    if (
      row.slot > 0 &&
      chapter < currentChapter &&
      !hasExplicitChapterReturn(row.flags)
    ) {
      setPendingReturnSave(row);
      setOverlay("confirm-return");
      return;
    }
    loadSave(row);
  };

  const loadSave = (row: SaveRow, opts?: { explicitReturn?: boolean }) => {
    if (!activeProfile) return;
    if (!NODES[row.nodeId]) {
      showToast("Este save é de uma versão antiga da história e não pode ser aberto.");
      return;
    }
    autosaveRef.current = "";
    let loaded: GameState = gameStateFromSave(row, activeProfile.displayName);
    // Compatibilidade: save antigo sem contador de vigília ganha estimativa
    // conservadora; save já em dívida extrema recebe aviso e uma janela real
    // para dormir — o final de loucura nunca dispara só por abrir o save.
    const legacy = !row.flags.some((f) => f.startsWith("sono_acordado_"));
    const loadedSleep = sleepState(loaded);
    let graceNote = "";
    if (legacy) {
      loaded = withSleepState(loaded, {
        awakeMinutes: loadedSleep.awakeMinutes,
      });
    }
    const extreme =
      loadedSleep.awakeMinutes >= 96 * 60 ||
      row.sleepDebt >= 85 ||
      row.fatigue >= 98;
    if (
      extreme &&
      !loaded.flags.includes("sono_legado_graca_usada") &&
      loadedSleep.graceAwakeLimit === 0 &&
      NODES[row.nodeId]?.ending?.id !== MADNESS_ENDING_ID
    ) {
      loaded = withSleepState(loaded, {
        graceAwakeLimit: loadedSleep.awakeMinutes + 24 * 60,
      });
      loaded = {
        ...loaded,
        flags: [...loaded.flags, "sono_legado_graca_usada"],
      };
      graceNote =
        " Aviso: sua dívida de sono está extrema — durma assim que puder. Você tem uma janela de segurança antes de qualquer colapso.";
    }
    // v10.0: save aberto já exausto ganha janela de graça de 6h de jogo
    // antes do colapso em cansaço 100 — ninguém cai só por carregar.
    if (
      (row.fatigue >= 85 || row.lucidity <= 25) &&
      !loaded.flags.some((f) => f.startsWith("graca10:")) &&
      !NODES[row.nodeId]?.ending
    ) {
      const until = absMinutes(loaded) + 6 * 60;
      loaded = {
        ...loaded,
        flags: [...loaded.flags, `graca10:${until}`],
      };
      graceNote +=
        " Janela de graça: você tem 6h de jogo para dormir antes de o cansaço cobrar colapso.";
    }
    // v10.0.3: save de capítulo anterior ao já alcançado só vira o ponto
    // do Continuar como retorno explícito confirmado; o piso desbloqueado
    // do perfil é preservado de qualquer forma.
    const loadedChapter = currentChapterFromState(loaded);
    const explicitReturn =
      opts?.explicitReturn || loadedChapter < unlockedChapter;
    loaded = {
      ...loaded,
      flags: [
        ...new Set([
          ...loaded.flags.filter(
            (flag) =>
              loadedChapter < unlockedChapter ||
              !flag.startsWith(EXPLICIT_RETURN_FLAG_PREFIX),
          ),
          ...(explicitReturn
            ? [`${EXPLICIT_RETURN_FLAG_PREFIX}${loadedChapter}`]
            : []),
        ]),
      ],
    };
    // v10.2: save NG+ preso à frente da sequência pelo bug antigo (ex.:
    // concluiu só o I neste ciclo e caiu no VI) se recupera ao abrir
    // para o capítulo correto da partida — itens, pistas, reputação e
    // desbloqueios atravessam, nada se perde.
    const ngPlusRecovery = ngPlusRecoveryChapter(loaded);
    if (ngPlusRecovery !== null) {
      startChapterFromEnding(ngPlusRecovery, loaded);
      return;
    }
    setGame(loaded);
    setGameProfileId(activeProfile.id);
    setOverlay(null);
    setWelcomeProfileId(null);
    setScreen("game");
    showToast(
      `Continuando em ${row.locationLabel} • Dia ${row.day}, ${formatClock(row.clockMinutes)} • acordado há ${formatAwake(sleepState(loaded).awakeMinutes)}.${graceNote}`,
    );
  };

  // v9.3: se o app recarregou no meio de um sono (marca de recuperação
  // ativa), volta direto para a cena salva — nunca cai no menu.
  const sleepRecoveryChecked = useRef(false);
  useEffect(() => {
    if (sleepRecoveryChecked.current || !stateQuery.data) return;
    sleepRecoveryChecked.current = true;
    if (!settings.sleepRecovery) return;
    updateSettings({ ...settings, sleepRecovery: false });
    if (autosave && activeProfile && NODES[autosave.nodeId]) {
      // v10.0.5: pelo plano único do Continuar — autosave defasado
      // abaixo do piso nunca ressuscita capítulo anterior ao acordar.
      if (continuePlan) executeContinuePlan(continuePlan);
      else loadSave(autosave);
      showToast(
        `Você acordou onde parou: ${autosave.locationLabel} • Dia ${autosave.day}, ${formatClock(autosave.clockMinutes)}. O sono não te derrubou para o menu.`,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateQuery.data]);

  const transitionToInner = useCallback(
    (
      from: GameState,
      choice: Choice | null,
      nextId: string,
      opts?: { returnNodeId?: string; cafe?: boolean },
    ) => {
      if (choice?.sleep) {
        const lock = sleepLock(choice, from, difficulty);
        if (lock) {
          showToast(lock);
          return;
        }
      }
      const choiceEffects = choice?.effects;
      let next = applyEffects(from, choiceEffects);
      const notes = [...effectNotes(choiceEffects)];
      const codexIds: string[] = choiceEffects?.codex ? [choiceEffects.codex] : [];
      const achievementIds: string[] = choiceEffects?.achievement
        ? [choiceEffects.achievement]
        : [];

      let destinationId =
        nextId === "__return__" ? (from.returnNodeId ?? "farol_base") : nextId;
      let returnNodeId: string | null = opts?.returnNodeId ?? null;
      const destinationNode = NODES[destinationId];
      if (!destinationNode) {
        // v9.3 (defensivo): destino inválido nunca derruba o jogo para o
        // menu — o jogador fica na cena atual, com aviso, e pode escolher
        // outro caminho. Vale para sono, eventos, sonhos e rituais.
        showToast(
          choice?.sleep
            ? "O sono tropeçou num caminho que a maré apagou. Você continua aqui, acordado — tente dormir de novo ou escolha outro lugar."
            : "Este caminho se perdeu na maré. Você continua nesta cena — escolha outro.",
        );
        return;
      }

      const sleepBefore = sleepState(from);
      const levelBefore = hallucinationLevel(from, difficulty);
      let slept = false;
      let actionMinutes = 0;
      let actionNote: string | null = null;
      let madness = false;
      let vigilVisionRolled = false;
      // v9.4: o texto-resultado da vigília/caminhada vale só para a
      // chegada imediata ao hub; qualquer transição nova o apaga.
      next = {
        ...next,
        flags: next.flags.filter((f) => !f.startsWith("vigilia_res:")),
      };

      const triggerMadness = (originNode: StoryNode) => {
        madness = true;
        const originChapter = currentChapterFromState(from);
        const scene = originNode.scene;
        const origin =
          scene === "farol" || scene === "lente" || scene === "mecanismo"
            ? "farol"
            : scene === "cidade" || scene === "casa" || scene === "rua-final"
              ? "cidade"
              : scene === "arquivo" || scene === "nomes"
                ? "arquivo"
                : scene === "pensao"
                  ? "pensao"
                  : scene === "praia" ||
                      scene === "barco" ||
                      scene === "mare-alta" ||
                      scene === "mare-parada" ||
                      scene === "abismo" ||
                      scene === "olho-final" ||
                      scene === "caverna"
                    ? "mar"
                    : "vila";
        next = {
          ...next,
          flags: [
            ...next.flags.filter((f) => !f.startsWith("loucura_")),
            `loucura_cap_${originChapter}`,
            `loucura_origem_${origin}`,
          ],
        };
        returnNodeId = null;
        destinationId = "vigilia_colapso_1";
        notes.push(
          "120 horas acordado: a vigília virou morada. Final especial de loucura — sem concluir o capítulo.",
        );
      };

      if (choice?.sleep) {
        slept = true;
        const { hours, quality, place } = choice.sleep;
        const kind = sleepKind(hours);
        actionMinutes = hours * 60;
        const advanced = advanceClock(next, hours * 60, true, difficulty);
        next = applySleep(advanced.state, hours, quality, difficulty);
        const wakeAbs = absMinutes(next);
        const dangerousCount =
          quality === "perigoso"
            ? sleepBefore.dangerousCount + 1
            : quality === "seguro" && kind === "completo"
              ? 0
              : sleepBefore.dangerousCount;
        if (quality === "perigoso" && dangerousCount >= 2) {
          next = {
            ...next,
            lucidity: clamp(next.lucidity - 3, 0, 100),
          };
          notes.push(
            "Dormir em lugar perigoso de novo cobrou clareza — a vila já comenta.",
          );
        }
        next = withSleepState(
          next,
          {
            // v10.0: cochilo reduz a vigília em só 2h e sono curto zera
            // 60% dela — nenhum dos dois apaga os limiares de 72/96/120h.
            // Só o sono completo zera a contagem.
            awakeMinutes:
              kind === "cochilo"
                ? Math.max(0, sleepBefore.awakeMinutes - 120)
                : kind === "curto"
                  ? Math.round(sleepBefore.awakeMinutes * 0.4)
                  : 0,
            fullFreeAt:
              kind === "completo"
                ? wakeAbs + Math.round(12 * 60 * diffParams(difficulty).cooldownScale)
                : kind === "curto"
                  ? wakeAbs + Math.round(6 * 60 * diffParams(difficulty).cooldownScale)
                  : sleepBefore.fullFreeAt,
            shortFreeAt:
              kind === "cochilo"
                ? sleepBefore.shortFreeAt
                : wakeAbs + Math.round(8 * 60 * diffParams(difficulty).cooldownScale),
            napFreeAt:
              kind === "cochilo"
                ? wakeAbs + Math.round(18 * 60 * diffParams(difficulty).cooldownScale)
                : wakeAbs +
                  Math.round(
                    (kind === "completo" ? 6 * 60 : 8 * 60) *
                      diffParams(difficulty).cooldownScale,
                  ),
            cafeCount:
              kind === "completo"
                ? 0
                : kind === "curto"
                  ? Math.max(0, sleepBefore.cafeCount - 1)
                  : sleepBefore.cafeCount,
            cafeLastAt:
              kind === "completo" ? -9999 : sleepBefore.cafeLastAt,
            dangerousCount,
            graceAwakeLimit: 0,
            groggyUntil: kind === "cochilo" ? wakeAbs + 120 : 0,
          },
          { clearWarnings: kind !== "cochilo" },
        );
        // v9.4: dormir (qualquer sono) traz a vigília de volta.
        next = {
          ...next,
          flags: next.flags.filter(
            (f) =>
              f !== VIGIL_BLOCKED_FLAG &&
              f !== VIGIL_WALKED_FLAG &&
              !f.startsWith("vigilia_seguidas_") &&
              !f.startsWith("graca10:"),
          ),
        };
        notes.push(
          `${kind === "cochilo" ? "Cochilo" : "Sono"} de ${hours}h: ${place} • acordou Dia ${next.day}, ${formatClock(next.clockMinutes)} (${periodLabel(next.clockMinutes)}, ${tideLabel(next.clockMinutes)}) • cansaço ${next.fatigue} • dívida de sono ${next.sleepDebt}`,
        );
        if (kind === "cochilo") {
          notes.push(
            "Ressaca do cochilo: recuperação parcial, cabeça pesada por umas 2h — e a vigília continua contando.",
          );
        }
        if (sleepBefore.awakeMinutes >= 72 * 60 && kind !== "cochilo") {
          notes.push(
            "Você dormiu depois de dias acordado. A dívida não some numa noite só — mas a janela fechou um pouco.",
          );
        }
        const wakeHour = next.clockMinutes / 60;
        if (wakeHour >= 23 || wakeHour < 5) {
          notes.push(
            "Você acordou de madrugada: NPCs podem ter recolhido e a maré já mudou.",
          );
        }
        if (quality !== "seguro") {
          achievementIds.push("sono-perigoso");
          if (!next.flags.includes("mem_dormiu_rua")) {
            next = { ...next, flags: [...next.flags, "mem_dormiu_rua"] };
            notes.push("A vila vai lembrar disso.");
          }
        }
        // v9.3 (defensivo): evento/sonho só entra se o nó existir; se
        // qualquer caminho do sono falhar, o jogador acorda no nó de
        // despertar pretendido — nunca volta ao menu.
        const rolledEvent = rollSleepEvent(next, quality, dangerousCount, difficulty);
        const eventId = rolledEvent && NODES[rolledEvent] ? rolledEvent : null;
        const rolledDream = eventId ? null : rollDream(next, quality);
        const dreamId = rolledDream && NODES[rolledDream] ? rolledDream : null;
        if (eventId) {
          returnNodeId = destinationId;
          destinationId = eventId;
          notes.push("Algo aconteceu enquanto você dormia…");
        } else if (dreamId) {
          returnNodeId = destinationId;
          destinationId = dreamId;
        }
      } else {
        // Duração própria da ação (escolha) ou da cena de destino (continuar).
        const effective = choice
          ? effectiveChoiceMinutes(choice, from, difficulty)
          : { minutes: sceneMinutes(nextId), note: null };
        actionMinutes = effective.minutes;
        actionNote = effective.note;
        const advanced = advanceClock(next, actionMinutes, false, difficulty);
        next = advanced.state;
        if (advanced.crossedMidnight) achievementIds.push("noite-inteira");

        const awakeAfter = sleepBefore.awakeMinutes + actionMinutes;
        // Dívida de sono cresce com o estágio da vigília; café/vigília já
        // somaram a sua parte nos efeitos. Nada aqui apaga dívida.
        const debtRate =
          (awakeAfter >= 72 * 60
            ? 3
            : awakeAfter >= 48 * 60
              ? 2.5
              : awakeAfter >= 24 * 60
                ? 1.5
                : awakeAfter >= 16 * 60
                  ? 0.75
                  : 0) * diffParams(difficulty).debtRate;
        next = {
          ...next,
          sleepDebt: clamp(
            next.sleepDebt + (actionMinutes / 60) * debtRate,
            0,
            100,
          ),
          lucidity:
            awakeAfter >= 72 * 60
              ? clamp(
                  next.lucidity -
                    Math.round(
                      Math.floor(actionMinutes / 180) *
                        (awakeAfter >= 96 * 60 ? 2 : 1) *
                        diffParams(difficulty).lucidityDrain,
                    ),
                  0,
                  100,
                )
              : next.lucidity,
        };
        next = withSleepState(next, {
          awakeMinutes: awakeAfter,
          cafeCount: opts?.cafe
            ? sleepBefore.cafeCount + 1
            : sleepBefore.cafeCount,
          cafeLastAt: opts?.cafe ? absMinutes(next) : sleepBefore.cafeLastAt,
        });

        // v10.0 (balanceamento A): quebrado, conhecimento e ritual tremem;
        // exaustão alta drena clareza aos poucos; cruzar limiar avisa.
        {
          const t = exhaustion(difficulty);
          const isKnowledgeOrRitual =
            (choiceEffects?.knowledge ?? 0) > 0 ||
            RITUALS.some((r) => r.nodeId === destinationId);
          if (
            difficulty !== "historia" &&
            from.fatigue >= t.tremble &&
            isKnowledgeOrRitual
          ) {
            next = { ...next, lucidity: clamp(next.lucidity - 3, 0, 100) };
            notes.push(
              "Suas mãos não obedecem: quebrado de cansaço, o esforço cobrou -3 de clareza.",
            );
          }
          if (next.fatigue >= t.tremble && actionMinutes >= 60) {
            next = { ...next, lucidity: clamp(next.lucidity - 1, 0, 100) };
          }
          const crossed = (
            before: number,
            after: number,
            threshold: number,
          ) => before < threshold && after >= threshold;
          if (crossed(from.fatigue, next.fatigue, t.slow))
            notes.push(
              `Cansaço ${t.slow}: exausto — ações longas agora custam +50% de tempo. Dormir resolve; ignorar cobra.`,
            );
          if (crossed(from.fatigue, next.fatigue, t.tremble))
            notes.push(
              `Cansaço ${t.tremble}: quebrado — conhecimento e rituais tremem, e em 100 o corpo apaga onde estiver.`,
            );
          if (from.lucidity > t.falseChoice && next.lucidity <= t.falseChoice)
            notes.push(
              `Clareza ${t.falseChoice} ou menos: escolhas falsas começam a aparecer. Nem toda opção é sua.`,
            );
          if (from.lucidity > t.distort && next.lucidity <= t.distort)
            notes.push(
              `Clareza ${t.distort} ou menos: o texto distorce e ritual falha na primeira tentativa. Durma sob teto seguro.`,
            );
        }

        // v9.4 — vigília refeita: resultado rotativo por lugar; depois da
        // primeira visão, vigiar pode disparar visão escalonada e, se ela
        // acontece, a vigília some até dormir (entra a caminhada).
        if (choice && (isVigilChoice(choice, from) || isWalkChoice(choice, from))) {
          const hub = from.nodeId;
          const resultHistLen = Math.min(from.history.length + 1, 2000);
          if (isWalkChoice(choice, from)) {
            const walkPrefix = `passeio_cont_${hub}_`;
            const walkCount = flagCounter(next.flags, walkPrefix);
            const relief = walkCount === 0 ? 4 : walkCount === 1 ? 2 : 0;
            next = {
              ...next,
              lucidity: clamp(next.lucidity + relief, 0, 100),
              flags: [
                ...withFlagCounter(next.flags, walkPrefix, walkCount + 1).filter(
                  (f) => !f.startsWith("vigilia_seguidas_"),
                ),
                `vigilia_res:${hub}:${resultHistLen}:passeio:${walkCount}`,
              ],
            };
            if (relief > 0) notes.push(`+${relief} de clareza (caminhada)`);
            notes.push(
              "A vigília continua suspensa até você dormir — caminhar clareia, mas não substitui o sono.",
            );
          } else if (hub === "c7_manha" || !hasSeenVision(from)) {
            const calmPrefix = `vigilia_cont_${hub}_`;
            const calmCount = flagCounter(next.flags, calmPrefix);
            next = {
              ...next,
              flags: [
                ...withFlagCounter(next.flags, calmPrefix, calmCount + 1),
                `vigilia_res:${hub}:${resultHistLen}:calma:${calmCount}`,
              ],
            };
          } else {
            const stageAfter = sleepStage(awakeAfter).index;
            const consecutive = flagCounter(next.flags, "vigilia_seguidas_");
            const baseChance =
              stageAfter >= 5
                ? 0.95
                : stageAfter === 4
                  ? 0.8
                  : stageAfter === 3
                    ? 0.6
                    : 0.4;
            const visionChance = Math.min(0.98, baseChance + consecutive * 0.25);
            if (Math.random() < visionChance) {
              vigilVisionRolled = true;
              const visionLevel = stageAfter >= 4 ? 3 : stageAfter === 3 ? 2 : 1;
              const strain = visionLevel === 3 ? 10 : visionLevel === 2 ? 7 : 4;
              next = {
                ...next,
                lucidity: clamp(next.lucidity - strain, 0, 100),
                flags: [
                  ...next.flags.filter(
                    (f) =>
                      !f.startsWith("vigilia_seguidas_") &&
                      f !== VIGIL_SEEN_FLAG &&
                      f !== VIGIL_BLOCKED_FLAG,
                  ),
                  VIGIL_SEEN_FLAG,
                  VIGIL_BLOCKED_FLAG,
                  `vigilia_res:${hub}:${resultHistLen}:visao:${visionLevel - 1}`,
                ],
              };
              notes.push(
                `Visão durante a vigília: -${strain} de clareza. A opção de vigiar some até você dormir — no lugar dela, caminhar e clarear a mente.`,
              );
            } else {
              const calmPrefix = `vigilia_cont_${hub}_`;
              const calmCount = flagCounter(next.flags, calmPrefix);
              const advancedStrain = stageAfter >= 3 ? 3 : 0;
              next = {
                ...next,
                lucidity: clamp(next.lucidity - advancedStrain, 0, 100),
                flags: [
                  ...withFlagCounter(
                    withFlagCounter(next.flags, calmPrefix, calmCount + 1),
                    "vigilia_seguidas_",
                    consecutive + 1,
                  ),
                  `vigilia_res:${hub}:${resultHistLen}:calma:${calmCount}`,
                ],
              };
              if (advancedStrain > 0) {
                notes.push(
                  "Privação avançada: a vigília cobrou pico de tensão (-3 de clareza), mesmo sem visão desta vez.",
                );
              } else {
                notes.push(
                  "Você vigiou e nada olhou de volta desta vez. Desta vez.",
                );
              }
            }
          }
        }

        // Avisos legíveis ao cruzar cada estágio (72h, 96h e 108h em especial).
        const warnings: { hours: number; text: string }[] = [
          {
            hours: 24,
            text: "24h acordado: sussurros leves. Dormir ainda resolve fácil.",
          },
          {
            hours: 48,
            text: "48h acordado: figuras na borda da visão — e a vila percebeu. Moradores desconfiam de quem não dorme.",
          },
          {
            hours: 72,
            text: "AVISO — 72h acordado: alucinações graves e microssonos a caminho. Durma para se recuperar; faltam 48h para o colapso total.",
          },
          {
            hours: 96,
            text: "AVISO GRAVE — 96h acordado: colapso iminente. Dormir ainda salva. Aos 120h (5 dias), você se perde na própria loucura.",
          },
          {
            hours: 108,
            text: "ÚLTIMO AVISO — 108h acordado: faltam 12h para as 120h. Durma agora ou aceite o final de loucura.",
          },
        ];
        for (const warning of warnings) {
          const threshold = warning.hours * 60;
          const flag = `sono_aviso_${warning.hours}`;
          if (
            sleepBefore.awakeMinutes < threshold &&
            awakeAfter >= threshold &&
            !next.flags.includes(flag)
          ) {
            next = { ...next, flags: [...next.flags, flag] };
            notes.push(warning.text);
            if (warning.hours === 48) {
              next = {
                ...next,
                reputation: {
                  ...next.reputation,
                  arquivo: clamp(next.reputation.arquivo - 1, -5, 5),
                },
                flags: next.flags.includes("mem_vigilia_longa")
                  ? next.flags
                  : [...next.flags, "mem_vigilia_longa"],
              };
              notes.push("-1 com Arquivo da vila (desconfiança da vigília)");
            }
          }
        }

        // Final especial aos 120h contínuas (respeitando a janela de
        // segurança de save antigo em dívida extrema).
        const inGrace =
          sleepBefore.graceAwakeLimit > 0 &&
          awakeAfter <= sleepBefore.graceAwakeLimit;
        const inMadnessSequence =
          from.nodeId.startsWith("vigilia_colapso_") ||
          destinationId.startsWith("vigilia_colapso_") ||
          destinationId === "final_loucura_vigilia";
        if (awakeAfter >= 120 * 60 && !inGrace && !inMadnessSequence) {
          triggerMadness(destinationNode);
        } else if (awakeAfter >= 120 * 60 && inGrace) {
          notes.push(
            "Janela de segurança do save antigo: durma agora — continuar acordado depois dela dispara o colapso.",
          );
        }
      }

      let destination = NODES[destinationId];
      if (!destination) {
        // Defensivo: volta ao nó de despertar/retorno, ou fica na cena
        // atual com aviso — nunca ao menu, nunca tela quebrada.
        const fallbackId =
          returnNodeId && NODES[returnNodeId] ? returnNodeId : from.nodeId;
        destination = NODES[fallbackId] ?? destinationNode;
        destinationId = destination.id;
        returnNodeId = null;
        notes.push("A maré apagou um caminho — você acordou onde devia estar.");
      }

      // Interludes extremos: desmaio único no colapso, microssonos e
      // alucinações — nenhum deles zera a vigília nem apaga a dívida.
      if (
        !slept &&
        !madness &&
        !vigilVisionRolled &&
        !destination.ending &&
        !INTERLUDE_NODES.has(destinationId)
      ) {
        const sleepNow = sleepState(next);
        const nowAbs = absMinutes(next);
        // v10.0: cansaço 100 é colapso garantido no lugar atual (a janela
        // de graça de save antigo exausto protege a abertura, não a
        // insistência). Lugar seguro: perde tempo. Perigoso: a maré cobra.
        const graceUntil = (() => {
          const flag = next.flags.find((f) => f.startsWith("graca10:"));
          return flag ? Number(flag.slice("graca10:".length)) || 0 : 0;
        })();
        const collapse100 =
          next.fatigue >= 100 && nowAbs > graceUntil;
        const collapse96 =
          sleepNow.awakeMinutes >= 96 * 60 &&
          next.fatigue >= 98 &&
          !next.flags.includes("sono_desmaio_feito");
        if (collapse100 || collapse96) {
          const scene = destination.scene;
          const safePlace = ["pensao", "pensao-interior", "casa", "arquivo", "quarto-tobias"].includes(scene);
          const dangerousPlace = ["praia", "praia-exposta", "barco", "cidade", "capela-submersa", "caverna", "mare-alta", "cais-vidro", "vidro-rachado"].includes(scene);
          const hoursLost = safePlace ? 3 : dangerousPlace ? 4 : 3;
          const advanced = advanceClock(next, hoursLost * 60, true);
          next = {
            ...advanced.state,
            fatigue: safePlace ? 62 : dangerousPlace ? 72 : 68,
            lucidity: clamp(
              next.lucidity - (safePlace ? 8 : dangerousPlace ? 12 : 10),
              0,
              100,
            ),
            sleepDebt: clamp(
              next.sleepDebt + (dangerousPlace ? 20 : 15),
              0,
              100,
            ),
            flags: [
              ...next.flags.filter((f) => !f.startsWith("graca10:")),
              ...(collapse96 && !next.flags.includes("sono_desmaio_feito")
                ? ["sono_desmaio_feito"]
                : []),
              ...(dangerousPlace && !next.flags.includes("mem_dormiu_rua")
                ? ["mem_dormiu_rua"]
                : []),
            ],
          };
          next = withSleepState(next, {
            awakeMinutes: Math.max(0, sleepNow.awakeMinutes - 12 * 60),
          });
          returnNodeId = destinationId;
          destinationId = "desmaio";
          destination = NODES[destinationId] ?? destination;
          notes.push(
            collapse100
              ? safePlace
                ? `Cansaço 100: seu corpo apagou por ${hoursLost}h onde estava. Lugar seguro amorteceu a queda — dívida +15, clareza -8. Isso não foi sono.`
                : dangerousPlace
                  ? `Cansaço 100 em lugar perigoso: você apagou por ${hoursLost}h e a maré cobrou — dívida +20, clareza -12, e a vila vai lembrar.`
                  : `Cansaço 100: seu corpo apagou por ${hoursLost}h no lugar atual — dívida +15, clareza -10. Dormir sob teto sai mais barato.`
              : "Seu corpo apagou por 3h no pior lugar possível. Isso não foi sono: a vigília e a dívida continuam.",
          );
        } else if (
          sleepNow.awakeMinutes >= 72 * 60 &&
          nowAbs >= sleepNow.microFreeAt &&
          Math.random() < Math.min(0.5, 0.15 + actionMinutes / 360)
        ) {
          const advanced = advanceClock(next, 25, true);
          next = {
            ...advanced.state,
            fatigue: clamp(next.fatigue - 8, 0, 100),
            lucidity: clamp(next.lucidity - 4, 0, 100),
            sleepDebt: clamp(next.sleepDebt + 5, 0, 100),
          };
          next = withSleepState(next, {
            awakeMinutes: Math.max(0, sleepNow.awakeMinutes - 120),
            microFreeAt: absMinutes(next) + 6 * 60,
          });
          const losable = ["cafe", "vela", "sal_grosso", "moeda", "cera_ouvidos"];
          const lost = losable.find((item) => next.items.includes(item));
          if (lost && Math.random() < 0.25) {
            next = { ...next, items: next.items.filter((i) => i !== lost) };
            notes.push(
              `Microssono: você perdeu ${formatDuration(25)} — e ${ITEMS[lost] ?? lost} sumiu do bolso.`,
            );
          } else {
            notes.push("Microssono: 25 minutos sumiram sem recibo.");
          }
          returnNodeId = destinationId;
          destinationId = "microssono";
          destination = NODES[destinationId] ?? destination;
        } else {
          const levelAfter = hallucinationLevel(next, difficulty);
          const chance =
            sleepNow.awakeMinutes >= 72 * 60
              ? 0.45
              : levelAfter === 3
                ? 0.4
                : levelAfter === 2
                  ? 0.3
                  : 0;
          if (
            levelAfter >= 2 &&
            nowAbs >= sleepNow.hallucinationFreeAt &&
            (levelAfter > levelBefore || Math.random() < chance)
          ) {
            next = withSleepState(next, {
              hallucinationFreeAt: nowAbs + 3 * 60,
            });
            returnNodeId = destinationId;
            destinationId =
              levelAfter === 3 ? "alucinacao_grave" : "alucinacao_moderada";
            destination = NODES[destinationId] ?? destination;
            // v9.4: primeira visão fica registrada para sempre nesta
            // partida; se veio durante a vigília, ela some até dormir.
            const duringVigil = Boolean(choice && isVigilChoice(choice, from));
            next = {
              ...next,
              flags: [
                ...next.flags.filter(
                  (f) =>
                    f !== VIGIL_SEEN_FLAG &&
                    !(duringVigil && f === VIGIL_BLOCKED_FLAG),
                ),
                VIGIL_SEEN_FLAG,
                ...(duringVigil ? [VIGIL_BLOCKED_FLAG] : []),
              ],
            };
            if (duringVigil) {
              notes.push(
                "A visão veio durante a vigília: vigiar some até você dormir — no lugar, caminhar e clarear a mente.",
              );
            }
          }
        }
      }

      // Efeitos de entrada uma única vez por partida (v9.3): a flag
      // "visto:<nó>" persiste no save, então conhecimento, item, pista,
      // reputação e tensão de entrada nunca são concedidos de novo em
      // loops de hub — nem depois de o histórico truncar. Save antigo sem
      // a flag, mas com o nó no histórico, é tratado como já recompensado
      // (ganha a flag sem reaplicar); conhecimento já farmado antes da
      // correção não é removido.
      const seenFlag = `visto:${destinationId}`;
      const alreadyRewarded =
        next.flags.includes(seenFlag) || from.history.includes(destinationId);
      const firstVisit = !alreadyRewarded;
      if (destination.onEnter && !next.flags.includes(seenFlag)) {
        next = { ...next, flags: [...next.flags, seenFlag] };
      }
      if (firstVisit && destination.onEnter) {
        next = applyEffects(next, destination.onEnter);
        notes.push(...effectNotes(destination.onEnter));
        if (destination.onEnter.codex) codexIds.push(destination.onEnter.codex);
        if (destination.onEnter.achievement) {
          achievementIds.push(destination.onEnter.achievement);
        }
      }

      // Colapso de clareza: em vigília extrema vira o final especial; fora
      // dela, o final da maré interior do Capítulo I, como antes.
      if (next.lucidity <= 0 && !destination.ending && !madness) {
        if (sleepState(next).awakeMinutes >= 96 * 60) {
          triggerMadness(destination);
          destination = NODES[destinationId] ?? destination;
        } else {
          const collapse = NODES["final_loucura"];
          if (collapse) {
            destinationId = "final_loucura";
            destination = collapse;
            returnNodeId = null;
            // Registra o capítulo de origem: colapso fora do Capítulo I
            // não conclui capítulo nem oferece voltar ao Capítulo II.
            next = {
              ...next,
              flags: [
                ...new Set([
                  ...next.flags,
                  `colapso_cap_${currentChapterFromState(from)}`,
                ]),
              ],
            };
          }
        }
      }
      if (destination.ending?.id === MADNESS_ENDING_ID) {
        achievementIds.push("cinco-dias-acordado");
      }

      next = {
        ...next,
        nodeId: destinationId,
        locationLabel: destination.location,
        history: [...next.history, destinationId].slice(-2000),
        returnNodeId,
      };

      // v9.4: carimbo da decisão para o registro "O que a vila anotou" —
      // toda memória nova ganha capítulo/dia/hora do jogo. Decisões de
      // saves antigos, sem carimbo, mostram só o capítulo no diário.
      {
        const freshDecisions = Object.keys(MEMORIES).filter(
          (flag) =>
            next.flags.includes(flag) &&
            !from.flags.includes(flag) &&
            !next.flags.some((f) => f.startsWith(`decisao:${flag}:`)),
        );
        if (freshDecisions.length > 0) {
          next = {
            ...next,
            flags: [
              ...next.flags,
              ...freshDecisions.map(
                (flag) =>
                  `decisao:${flag}:${currentChapterFromState(next)}:${next.day}:${next.clockMinutes}`,
              ),
            ],
          };
        }
      }

      // Conquistas derivadas do estado.
      if (next.clues.length >= 1) achievementIds.push("primeira-pista");
      if (next.clues.length >= 6) achievementIds.push("colecionador");
      if (Object.values(next.reputation).some((v) => v >= 3)) {
        achievementIds.push("reputacao");
      }
      if (destination.ending) {
        const seen = new Set([...endingsSeen, destination.ending.id]);
        // Colapso de clareza fora do Capítulo I é o desfecho "loucura"
        // registrado, mas não conclui capítulo nem desbloqueia o seguinte.
        const chapter =
          destination.ending.id === "loucura" &&
          currentChapterFromState(next) > 1
            ? null
            : endingChapter(destination.ending.id);
        if (chapter) {
          const firstOfChapter: Record<number, string> = {
            1: "primeiro-final",
            2: "final-cap2",
            3: "final-cap3",
            4: "final-cap4",
            5: "final-cap5",
            6: "final-cap6",
            7: "final-cap7",
          };
          const allOfChapter: Record<number, string> = {
            1: "todos-finais",
            2: "todos-finais-cap2",
            3: "todos-finais-cap3",
            4: "todos-finais-cap4",
            5: "todos-finais-cap5",
            6: "todos-finais-cap6",
            7: "final-cap7",
          };
          achievementIds.push(firstOfChapter[chapter] ?? "");
          if (CHAPTER_ENDING_IDS[chapter].every((id) => seen.has(id))) {
            achievementIds.push(allOfChapter[chapter] ?? "");
          }
          const alreadyCompleted = CHAPTER_ENDING_IDS[chapter].some((id) =>
            endingsSeen.includes(id),
          );
          if (chapter < 7 && !alreadyCompleted) {
            notes.push(
              `Capítulo ${CHAPTER_ROMAN[(chapter + 1) as ChapterNumber]} desbloqueado neste perfil`,
            );
          }
        }
      }
      const totalCodex = new Set([...codexUnlocked, ...codexIds]).size;
      if (totalCodex >= CODEX.length) achievementIds.push("codex-completo");

      // Álbum de lugares: registra a primeira visita com dia e hora.
      const place = placeForNode(destinationId);
      const placeEntry = placeEntryFor(destinationId, next);
      if (place && placeEntry && !visitedPlaces.has(place.id)) {
        notes.push(`Álbum: ${place.name}`);
        if (visitedPlaces.size + 1 >= 8) achievementIds.push("album-lugares");
      }

      // v9.0: diário de Tobias recomposto (as 12 páginas no Codex do
      // perfil) — libera a flag do epílogo, a conquista e o lugar secreto
      // do álbum, como a Página XII pede.
      let secretPlaceEntry: string | null = null;
      const allPagesFound = DIARY_PAGES.every(
        (page) =>
          codexUnlocked.includes(page.codexId) || codexIds.includes(page.codexId),
      );
      if (allPagesFound && !next.flags.includes("paginas_todas")) {
        next = { ...next, flags: [...next.flags, "paginas_todas"] };
      }
      if (allPagesFound && !visitedPlaces.has(SECRET_PLACE_ID)) {
        achievementIds.push("paginas-de-tobias");
        secretPlaceEntry = `${SECRET_PLACE_ID}|Dia ${next.day} • ${formatClock(next.clockMinutes)}`;
        notes.push(
          "Diário de Tobias recomposto: as 12 páginas! Álbum secreto: O Quarto de Tobias, no Farol",
        );
        if (visitedPlaces.size + 1 >= 8) achievementIds.push("album-lugares");
      }
      if (!slept && actionMinutes > 0) {
        notes.push(
          `Ação: ${formatDuration(actionMinutes)}${actionNote ? ` (${actionNote})` : ""} • Relógio: Dia ${next.day}, ${formatClock(next.clockMinutes)} (${periodLabel(next.clockMinutes)}) • acordado há ${formatAwake(sleepState(next).awakeMinutes)}`,
        );
      }
      // Replay que alcança de novo o capítulo do piso perde a marca de
      // retorno explícito — daqui em diante é o ponto normal do Continuar.
      // Abaixo do piso, a marca acompanha o capítulo atual do arco (uma
      // marca vencida de capítulo anterior não autoriza voltar atrás).
      {
        const nextChapter = currentChapterFromState(next);
        if (nextChapter >= unlockedChapter) {
          next = {
            ...next,
            flags: next.flags.filter(
              (flag) => !flag.startsWith(EXPLICIT_RETURN_FLAG_PREFIX),
            ),
          };
        } else if (hasExplicitChapterReturn(next.flags)) {
          next = {
            ...next,
            flags: [
              ...next.flags.filter(
                (flag) => !flag.startsWith(EXPLICIT_RETURN_FLAG_PREFIX),
              ),
              `${EXPLICIT_RETURN_FLAG_PREFIX}${nextChapter}`,
            ],
          };
        }
      }
      setGame(next);
      const freshAchievements =
        recordUnlocks(
          codexIds,
          destination.ending ? [destination.ending.id] : [],
          achievementIds,
          [
            ...(placeEntry ? [placeEntry] : []),
            ...(secretPlaceEntry ? [secretPlaceEntry] : []),
          ],
          [from.nodeId],
          [destinationId],
          RITUALS.filter((ritual) => ritual.nodeId === destinationId).map(
            (ritual) => ritual.id,
          ),
        ) ?? [];

      const strainTotal =
        (choiceEffects?.strain ?? 0) +
        (firstVisit ? (destination.onEnter?.strain ?? 0) : 0);
      if (strainTotal > 0 && settings.effects && !settings.reduceMotion) {
        setShake(true);
        window.setTimeout(() => setShake(false), 450);
      }
      const achievementNotes = freshAchievements
        .map(
          (id) =>
            ACHIEVEMENTS.find((a) => a.id === id) ??
            (id === PLATINUM_ACHIEVEMENT_ID ? PLATINUM_ACHIEVEMENT : undefined),
        )
        .filter(Boolean)
        .map((a) => `Conquista: ${a?.title}`);
      const uniqueNotes = [...new Set([...notes, ...achievementNotes])];
      if (uniqueNotes.length) showToast(uniqueNotes.join("  •  "));
    },
    [
      recordUnlocks,
      gameProfileId,
      activeProfile?.id,
      settings.effects,
      settings.reduceMotion,
      showToast,
      endingsSeen,
      codexUnlocked,
      visitedPlaces,
      difficulty,
      unlockedChapter,
    ],
  );

  /**
   * v9.3 (defensivo, bug da poltrona): nenhuma transição — dormir em
   * qualquer lugar/qualidade, evento, sonho, ritual ou escolha comum —
   * pode derrubar o jogo para o menu. Se algo falhar no caminho, o
   * jogador permanece na cena atual, com aviso, e pode tentar de novo.
   */
  const transitionTo = useCallback(
    (
      from: GameState,
      choice: Choice | null,
      nextId: string,
      opts?: { returnNodeId?: string; cafe?: boolean },
    ) => {
      try {
        transitionToInner(from, choice, nextId, opts);
      } catch {
        showToast(
          choice?.sleep
            ? "O sono tropeçou e você acordou no mesmo lugar, com o coração disparado. Nada se perdeu — tente dormir de novo."
            : "A maré tropeçou neste caminho e você continua nesta cena. Nada se perdeu — escolha outro.",
        );
      }
    },
    [transitionToInner, showToast],
  );

  const goSettings = (from: Screen) => {
    setSettingsReturn(from);
    setOverlay(null);
    setScreen("settings");
  };

  // v9.8: toda escolha feita entra no registro da sessão (rótulos das
  // últimas 3 vão no relatório de problema). Dormir em lugar improvisado/
  // perigoso pede confirmação antes (configuração confirmDangerousSleep,
  // padrão ligado) — sono seguro e sono bloqueado seguem direto, como
  // antes. Vale no modo normal e no Imersivo, pois os dois usam onChoose.
  const noteChoiceLabel = useCallback((label: string) => {
    setLastChoices((prev) => [...prev, label].slice(-10));
  }, []);

  const performChoice = useCallback(
    (choice: Choice) => {
      if (!game) return;
      noteChoiceLabel(choice.label);
      if (choice.sleep && !choiceLock(choice, game, difficulty)) {
        updateSettings({ ...settings, sleepRecovery: true });
      }
      transitionTo(game, choice, choice.next);
    },
    // updateSettings/settings identity is stable enough for this game loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [game, difficulty, settings, transitionTo, noteChoiceLabel],
  );

  const chooseChoice = useCallback(
    (choice: Choice) => {
      if (!game) return;
      if (
        choice.sleep &&
        choice.sleep.quality !== "seguro" &&
        settings.confirmDangerousSleep &&
        !choiceLock(choice, game, difficulty)
      ) {
        setPendingSleepChoice(choice);
        setOverlay("confirm-sleep");
        return;
      }
      performChoice(choice);
    },
    [game, difficulty, settings.confirmDangerousSleep, performChoice],
  );

  // v9.5: novidades fora do foco da home — botão discreto com selo "NOVO"
  // até a tela ser aberta neste aparelho; abrir marca a versão como vista
  // (gravação imediata, sem o debounce das outras configurações).
  const newsUnseen = settings.newsSeenVersion !== GAME_VERSION;
  const openNews = () => {
    setOverlay(null);
    setScreen("novidades");
    if (settings.newsSeenVersion !== GAME_VERSION) {
      const next = { ...settings, newsSeenVersion: GAME_VERSION };
      setLocalSettings(next);
      if (settingsTimer.current) window.clearTimeout(settingsTimer.current);
      settingsMutation.mutate(next);
    }
  };

  // v10.1: página de apresentação como porta de entrada — aparece UMA
  // vez, na primeira abertura depois desta versão (logo após a abertura
  // do farol), para não irritar quem volta: depois disso, só pelo menu
  // (JOGO > Apresentação). Quem já tem progresso vê CONTINUAR direto
  // nela. A recuperação de sono tem prioridade: se o app recarregou no
  // meio de um sono, volta direto à cena e a apresentação espera a
  // próxima abertura normal (presentationSeen continua false).
  const presentationCheckedRef = useRef(false);
  useEffect(() => {
    if (!openingDone || !stateQuery.data || presentationCheckedRef.current)
      return;
    presentationCheckedRef.current = true;
    if (
      !settings.presentationSeen &&
      !settings.sleepRecovery &&
      screen === "menu"
    ) {
      setScreen("apresentacao");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openingDone, stateQuery.data]);

  // Sair da apresentação (JOGAR ou CONTINUAR) marca como vista, com
  // gravação imediata como as Novidades — ela não volta sozinha.
  const leavePresentation = (next: () => void) => {
    if (!settings.presentationSeen) {
      const updated = { ...settings, presentationSeen: true };
      setLocalSettings(updated);
      if (settingsTimer.current) window.clearTimeout(settingsTimer.current);
      settingsMutation.mutate(updated);
    }
    next();
  };

  const openNewGame = (chapter: ChapterNumber = 1) => {
    if (!activeProfile) {
      showToast("Crie seu perfil de jogador para começar — leva dez segundos.");
      setOverlay(null);
      setScreen("profiles");
      return;
    }
    if (chapter > unlockedChapter) {
      showToast(
        `Capítulo ${CHAPTER_ROMAN[chapter]} bloqueado: conclua o Capítulo ${CHAPTER_ROMAN[(chapter - 1) as ChapterNumber]} neste perfil para desbloquear.`,
      );
      return;
    }
    setPendingChapter(chapter);
    setNameDraft(activeProfile?.displayName ?? "");
    setOverlay("name");
  };

  const performRitual = (ritual: Ritual) => {
    if (!game) return;
    noteChoiceLabel(`Ritual: ${ritual.name}`);
    // v10.0: clareza no chão faz o ritual falhar na primeira tentativa
    // (sem consumir itens; custa 10 min e tensão). A segunda, com a mão
    // já avisada, funciona — dormir continua sendo a saída de verdade.
    const failFlag = `ritual_falha:${ritual.id}`;
    if (
      difficulty !== "historia" &&
      ritual.id !== "cafe-forte" &&
      game.lucidity <= exhaustion(difficulty).distort &&
      !game.flags.includes(failFlag)
    ) {
      setOverlay(null);
      showToast(
        `O ritual ${ritual.name} falhou: suas mãos tremem e as palavras trocam de lugar. Nada foi consumido. Tente de novo — ou durma antes.`,
      );
      transitionTo(
        game,
        {
          label: `Tentar o ritual ${ritual.name}`,
          minutes: 10,
          next: game.nodeId,
          effects: { strain: 2, flag: failFlag },
        },
        game.nodeId,
      );
      return;
    }
    const dailyFlag =
      ritual.repeat === "dia" ? `ritual_${ritual.id}_dia_${game.day}` : null;
    const sleep = sleepState(game);
    let effects = { ...ritual.effects };
    if (ritual.id === "cafe-forte") {
      // Retorno decrescente + dívida maior: café empurra, nunca apaga.
      // História: rende mais e cobra menos. Abismo: o contrário.
      const relief = Math.round(
        ([28, 18, 10][sleep.cafeCount] ?? 5) *
          diffParams(difficulty).coffeeRelief,
      );
      effects = {
        ...effects,
        fatigue: -relief,
        strain: 2 + sleep.cafeCount * 2,
        sleepDebt: Math.round(
          (6 + sleep.cafeCount * 4) * diffParams(difficulty).coffeeDebt,
        ),
      };
    }
    if (ritual.id === "selo-menor") {
      const base = sleep.awakeMinutes >= 48 * 60 ? -6 : -12;
      effects = {
        ...effects,
        strain: Math.round(base * diffParams(difficulty).ritualRestore),
      };
    }
    const choice: Choice = {
      label: ritual.name,
      minutes: ritual.minutes,
      next: ritual.nodeId,
      effects: {
        ...effects,
        removeItems: ritual.consumesItems,
        flag: dailyFlag ?? ritual.effects.flag,
      },
    };
    setOverlay(null);
    transitionTo(game, choice, ritual.nodeId, {
      returnNodeId: game.nodeId,
      cafe: ritual.id === "cafe-forte",
    });
  };

  // Sem perfis (ex.: apagou o último save/perfil), nenhuma tela é forçada:
  // o menu e a navegação continuam funcionais e JOGAR leva à criação.
  // Antes, effectiveScreen travava em "profiles" e os botões do topo
  // pareciam mortos — o jogador ficava preso no menu de criação.
  const effectiveScreen: Screen = screen;
  const welcomeProfile =
    profiles.find((p) => p.id === welcomeProfileId) ?? null;

  const topBar = (
    <header className="sticky top-0 z-40 border-b border-[#463714] bg-[#091428] pt-safe">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-1.5 px-3 sm:gap-3 sm:px-4">
        <button
          type="button"
          aria-label="Ir para o menu principal"
          onClick={() => {
            setOverlay(null);
            setScreen("menu");
          }}
          className="flex shrink-0 items-center gap-2 text-left"
        >
          <span className="block h-11 w-11 shrink-0 overflow-hidden border border-[#c8aa6e] bg-[#e8dcc0] shadow-[0_0_14px_rgba(200,170,110,0.35)] sm:h-12 sm:w-12">
            <InkImg
              src={emblemaFarol}
              small={emblemaFarol192}
              widths={[192, 384]}
              sizes="48px"
              alt="Emblema em nanquim preto sobre papel envelhecido: Farol de Pedra Negra sob uma lua grande, cercado por tentáculos e ondas"
              className="h-full w-full object-cover"
              style={{ transform: "scale(1.16) translateY(2.5%)" }}
            />
          </span>
          <span className="hidden leading-tight min-[560px]:block">
            <span className="font-display block text-[13px] font-bold tracking-[0.18em] text-[#f0e6d2]">
              CRÔNICAS DO ABISMO
            </span>
            <span className="block text-[10px] tracking-[0.28em] text-[#a09b8c]">
              TERROR CÓSMICO
            </span>
          </span>
        </button>

        <nav aria-label="Menu do jogo" className="mx-auto flex items-center gap-1 sm:gap-2">
          {(
            [
              { id: "menu", label: "Início", icon: Home },
              { id: "chapters", label: "Capítulos", icon: MapIcon },
              { id: "album", label: "Álbum", icon: Images },
              { id: "codex", label: "Codex", icon: BookOpen },
              { id: "profiles", label: "Jogadores", icon: Users },
              { id: "settings", label: "Config.", icon: SettingsIcon },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-active={effectiveScreen === tab.id}
              aria-label={
                tab.id === "settings"
                  ? "Configurações"
                  : tab.id === "codex" && codexNewsCount > 0
                    ? codexNewsCount === 1 ? "Codex — 1 registro novo não visto" : `Codex — ${codexNewsCount} registros novos não vistos`
                    : tab.label
              }
              onClick={() =>
                tab.id === "settings"
                  ? goSettings(screen === "game" ? "game" : "menu")
                  : tab.id === "codex"
                    ? openCodex()
                    : setScreen(tab.id)
              }
              className={`nav-tab relative flex h-11 min-w-10 items-center justify-center gap-1.5 px-1.5 font-display text-[11px] font-bold tracking-[0.14em] sm:min-w-11 sm:px-3 sm:text-xs ${
                effectiveScreen === tab.id
                  ? "text-[#f0e6d2]"
                  : "text-[#a09b8c] hover:text-[#c8aa6e]"
              }`}
            >
              <tab.icon className="h-4 w-4" aria-hidden />
              <span className="hidden min-[1280px]:inline">{tab.label.toUpperCase()}</span>
              {tab.id === "codex" && codexNewsCount > 0 && (
                <span
                  aria-hidden
                  className="absolute right-0.5 top-1 h-2 w-2 rounded-full bg-[#e8c877] shadow-[0_0_6px_rgba(232,200,119,0.9)]"
                />
              )}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setScreen("profiles")}
          aria-label={
            activeProfile
              ? `Jogador atual: ${activeProfile.displayName}. Trocar de jogador`
              : "Criar perfil de jogador"
          }
          className="flex h-11 shrink-0 items-center gap-2 border border-[#463714] bg-[#0e1a2e] pl-1 pr-2.5 hover:border-[#c8aa6e]"
        >
          <span className="font-display flex h-8 w-8 items-center justify-center rounded-full border border-[#c8aa6e] bg-[#16263f] text-sm font-black text-[#c8aa6e]">
            {activeProfile ? (
              activeProfile.displayName.slice(0, 1).toUpperCase()
            ) : (
              <Moon className="h-4 w-4" aria-hidden />
            )}
          </span>
          <span className="hidden leading-tight min-[760px]:block">
            <span className="flex max-w-[150px] items-center gap-1.5 text-xs font-semibold text-[#f0e6d2]">
              <span className="truncate">
                {activeProfile?.displayName ?? "Novo jogador"}
              </span>
              {activeProfile && hasPlatinum(activeProfile.achievements) && (
                <PlatinumSeal size={18} />
              )}
            </span>
            <span className="block text-[10px] tracking-wider text-[#0ac8b9]">
              NÍVEL {1 + endingsSeen.length} • {codexUnlocked.length}/{CODEX.length} CODEX
            </span>
          </span>
        </button>
      </div>
    </header>
  );

  return (
    <div
      className={`min-screen-h bg-[#050d1a] text-[#f0e6d2] ${
        settings.reduceMotion ? "reduce-motion" : ""
      } ${settings.highContrast ? "high-contrast" : ""} ${
        settings.readableFont ? "readable-font" : ""
      } ${
        // v10.2 fallback da tela cheia do menu: sem Fullscreen API, a
        // raiz ocupa toda a viewport com rolagem própria contida.
        gameFullscreen
          ? "fixed inset-0 z-[70] overflow-y-auto overscroll-contain"
          : ""
      }`}
    >
      {effectiveScreen !== "game" &&
        effectiveScreen !== "apresentacao" &&
        topBar}

      {stateQuery.isError &&
        effectiveScreen !== "game" &&
        effectiveScreen !== "apresentacao" && (
        <div
          role="alert"
          className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center gap-3 border border-[#7a2a1e] bg-[#1a0d14] px-4 py-3"
        >
          <p className="font-story min-w-0 flex-1 text-[16px] text-[#e0b4a8]">
            Não foi possível carregar perfis e saves agora. Nada foi apagado —
            tente de novo.
          </p>
          <button
            type="button"
            onClick={() => void stateQuery.refetch()}
            className="btn-gold font-display shrink-0 px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
          >
            TENTAR DE NOVO
          </button>
        </div>
      )}

      {effectiveScreen === "apresentacao" && (
        <PresentationScreen
          profileName={activeProfile?.displayName ?? null}
          continuePlan={continuePlan}
          loading={stateQuery.isPending}
          onPlay={() => leavePresentation(() => setScreen("menu"))}
          onContinue={() => leavePresentation(requestContinue)}
          onReplayOpening={() => setReplayOpening(true)}
        />
      )}

      {effectiveScreen === "menu" && (
        <MenuScreen
          profile={activeProfile}
          autosave={autosave}
          continuePlan={continuePlan}
          unlockedChapter={unlockedChapter}
          codexCount={codexUnlocked.length}
          endingsCount={endingsSeen.length}
          achievementsCount={baseAchievementCount(achievementsUnlocked)}
          placesCount={visitedPlaces.size}
          loading={stateQuery.isPending}
          difficulty={difficulty}
          muted={!settings.ambientSound || settings.muted}
          onToggleMute={toggleMute}
          onPlay={() => openNewGame(1)}
          onContinue={requestContinue}
          onChapters={() => setScreen("chapters")}
          onAlbum={() => setScreen("album")}
          onCodex={openCodex}
          onContos={openContos}
          onInterludio={() => {
            if (!completedChapters.includes(1)) {
              showToast("O interlúdio “A Carta de Tobias” libera depois de concluir o Capítulo I neste perfil — sem spoiler antes da hora.");
              return;
            }
            setScreen("interludio");
          }}
          interludioUnlocked={completedChapters.includes(1)}
          codexNewsCount={codexNewsCount}
          talesNewsCount={talesNewsCount}
          onFinais={() => setScreen("finais")}
          onRotas={() => setScreen("rotas")}
          onNewGamePlus={
            completedChapters.includes(6)
              ? () => setOverlay("confirm-ngplus")
              : null
          }
          onLoad={() => {
            if (!activeProfile) {
              showToast("Crie seu perfil de jogador primeiro — os saves são de cada jogador.");
              setScreen("profiles");
              return;
            }
            setOverlay("load");
          }}
          onSettings={() => goSettings("menu")}
          gameFullscreen={gameFullscreen}
          onToggleGameFullscreen={toggleGameFullscreen}
          onNews={openNews}
          newsUnseen={newsUnseen}
          platinum={platinum}
          onPlatinum={() => setScreen("platina")}
          onCredits={() => setScreen("credits")}
          onProfiles={() => setScreen("profiles")}
          onPresentation={() => setScreen("apresentacao")}
        />
      )}

      {effectiveScreen === "chapters" && (
        <ChaptersScreen
          endingsCount={endingsSeen.length}
          profileName={activeProfile?.displayName ?? null}
          unlockedChapter={unlockedChapter}
          completedChapters={completedChapters}
          onPlayChapter={(chapter) => openNewGame(chapter)}
          onContinue={requestContinue}
          onNewGamePlus={
            completedChapters.includes(6)
              ? () => setOverlay("confirm-ngplus")
              : null
          }
          platinumInput={platinumInput}
          continueChapter={continuePlan?.chapter ?? null}
          continueLabel={continuePlan?.label ?? null}
          ngPlusLabel={continuePlan?.ngPlusLabel ?? null}
        />
      )}

      {effectiveScreen === "album" && (
        <AlbumScreen
          visited={visitedPlaces}
          profileName={activeProfile?.displayName ?? null}
          clockMinutes={game?.clockMinutes ?? autosave?.clockMinutes ?? 12 * 60}
          onMap={() => setMapOpen(true)}
        />
      )}

      {effectiveScreen === "codex" && (
        <CodexScreen
          unlocked={codexUnlocked}
          achievements={achievementsUnlocked}
          platinumUnlockedAt={activeProfile?.platinumUnlockedAt ?? null}
          endings={endingsSeen}
          progress={platinum}
        />
      )}

      {effectiveScreen === "contos" && (
        <TalesScreen
          settings={settings}
          visitedNodes={visitedNodes}
          codexUnlocked={codexUnlocked}
          profileName={activeProfile?.displayName ?? null}
          onTaleRead={(tale) => {
            const isNew = !codexUnlocked.includes(tale.codexId);
            recordUnlocks([tale.codexId], [], [], [], [], []);
            const allRead = NPC_TALES.every(
              (t) =>
                t.id === tale.id || codexUnlocked.includes(t.codexId),
            );
            if (allRead) {
              recordUnlocks([], [], ["contos-da-vila"], [], [], []);
            }
            if (isNew) {
              showToast(`Conto registrado no Codex: ${tale.title}`);
            }
          }}
        />
      )}

      {effectiveScreen === "interludio" && (
        <InterludeScreen
          settings={settings}
          profileName={activeProfile?.displayName ?? null}
          alreadyRead={codexUnlocked.includes("carta-tobias-interludio")}
          onFinish={() => {
            const isNew = !codexUnlocked.includes("carta-tobias-interludio");
            recordUnlocks(["carta-tobias-interludio"], [], [], [], [], []);
            if (isNew) {
              showToast("Interlúdio registrado no Codex: A Carta de Tobias");
            }
          }}
          onBack={() => setScreen("menu")}
        />
      )}

      {effectiveScreen === "finais" && (
        <EndingsGalleryScreen
          endings={endingsSeen}
          endingsMeta={activeProfile?.endingsMeta ?? {}}
          profileName={activeProfile?.displayName ?? null}
          unlockedChapter={unlockedChapter}
        />
      )}

      {effectiveScreen === "rotas" && (
        <RouteMapScreen
          visited={visitedNodes}
          profileName={activeProfile?.displayName ?? null}
          unlockedChapter={unlockedChapter}
          decisions={game && gameProfileId === activeProfile?.id ? decisionEntries(game) : []}
          endings={endingsSeen}
          endingsMeta={activeProfile?.endingsMeta ?? {}}
        />
      )}

      {effectiveScreen === "profiles" && (
        <ProfilesScreen
          profiles={profiles}
          activeProfileId={activeProfile?.id ?? null}
          loading={stateQuery.isPending}
          onSelect={(profileId) => switchProfile(profileId, true)}
          onCreated={(profileId) => switchProfile(profileId, true)}
          onDelete={(profile) => {
            setPendingDeleteProfile(profile);
            setOverlay("confirm-delete-profile");
          }}
          onBack={() => setScreen("menu")}
          invalidate={invalidate}
          showToast={showToast}
          settings={settings}
          onImported={(profileId) => switchProfile(profileId, true)}
        />
      )}

      {effectiveScreen === "settings" && (
        <SettingsScreen
          settings={settings}
          difficulty={difficulty}
          onDifficultyChange={(next) => void changeDifficulty(next)}
          onChange={updateSettings}
          onBack={() => setScreen(settingsReturn === "game" && game ? "game" : "menu")}
          onReset={() => setOverlay("confirm-reset")}
          saves={saves}
          profileName={activeProfile?.displayName ?? "jogador"}
          onDeleteSave={(slot) =>
            activeProfile &&
            deleteSaveMutation.mutate({ profileId: activeProfile.id, slot })
          }
          hasProfile={!!activeProfile}
          onCreateProfile={() => setScreen("profiles")}
          onReport={() => setOverlay("report")}
        />
      )}

      {effectiveScreen === "platina" && (
        <PlatinumScreen
          input={platinumInput}
          profileName={activeProfile?.displayName ?? null}
          unlockedChapter={unlockedChapter}
          platinumUnlockedAt={activeProfile?.platinumUnlockedAt ?? null}
          ngPlus={activeProfile?.ngPlus ?? 0}
          onBack={() => setScreen("menu")}
          onChapters={() => setScreen("chapters")}
        />
      )}

      {effectiveScreen === "novidades" && (
        <NewsScreen onBack={() => setScreen("menu")} />
      )}

      {effectiveScreen === "credits" && <CreditsScreen />}

      {effectiveScreen === "game" && game && (
        <SceneErrorBoundary
          key={gameProfileId ?? "sem-perfil"}
          onReloadSaved={() => {
            if (continuePlan) executeContinuePlan(continuePlan);
            else if (autosave) loadSave(autosave);
          }}
          onMenu={goMenu}
        >
        <GameScreen
          paused={overlay !== null || mapOpen}
          game={game}
          settings={settings}
          difficulty={difficulty}
          onReadNode={(nodeId) => recordUnlocks([], [], [], [], [nodeId], [nodeId])}
          onToggleImmersive={(next) =>
            updateSettings({ ...settings, immersiveScenes: next })
          }
          shake={shake}
          endingsCount={endingsSeen.length}
          unlockedChapter={unlockedChapter}
          onAdvance={(nextId) => transitionTo(game, null, nextId)}
          onChoose={chooseChoice}
          onFalseChoice={() => {
            noteChoiceLabel("Responder à voz que chama seu nome");
            transitionTo(
              game,
              {
                label: "Responder à voz que chama seu nome",
                minutes: 5,
                next: "alucinacao_grave",
                effects: { flag: `voz_${game.nodeId}` },
              },
              "alucinacao_grave",
              { returnNodeId: game.nodeId },
            );
          }}
          onPause={() => setOverlay("pause")}
          onRestart={() => openNewGame(currentChapterFromState(game))}
          onLoad={() => setOverlay("load")}
          onContinueChapter={(chapter, opts) =>
            startChapterFromEnding(chapter, undefined, opts)
          }
          onMenu={goMenu}
          onCodex={openCodex}
          onMap={() => setMapOpen(true)}
          onAlbum={() => setScreen("album")}
          onFinais={() => setScreen("finais")}
          onNewGamePlus={() => setOverlay("confirm-ngplus")}
        />
        </SceneErrorBoundary>
      )}

      {effectiveScreen === "game" && !game && (
        <main className="mx-auto max-w-xl px-4 py-16 text-center">
          <p className="font-story text-lg text-[#a09b8c]">
            Nenhuma partida em andamento.
          </p>
          <button
            type="button"
            onClick={() => setScreen("menu")}
            className="btn-gold font-display mt-6 px-6 py-3 text-sm font-bold tracking-[0.2em]"
          >
            VOLTAR AO MENU
          </button>
        </main>
      )}

      {effectiveScreen !== "game" &&
        effectiveScreen !== "apresentacao" && <GameFooter />}

      {mapOpen && (
        <MapOverlay
          game={game && gameProfileId === activeProfile?.id ? game : null}
          visited={visitedPlaces}
          difficulty={difficulty}
          onClose={() => setMapOpen(false)}
          onTravel={(dest) => {
            // Mesma Choice da viagem rápida antiga: mesmo custo, mesmas
            // travas já conferidas, mesmo texto de revisita na chegada.
            setMapOpen(false);
            setScreen("game");
            chooseChoice({
              label: `Viajar para ${dest.location}`,
              minutes: dest.minutes,
              hint: "Viagem rápida entre lugares já visitados.",
              next: dest.nodeId,
            });
          }}
        />
      )}

      {welcomeProfile && (
        <WelcomeSplash
          profile={welcomeProfile}
          onContinue={requestContinue}
          onMenu={() => setWelcomeProfileId(null)}
        />
      )}

      {overlay === "name" && activeProfile && (
        <Modal
          title={
            pendingChapter === 1
              ? "Novo jogo"
              : `${CHAPTERS.find((c) => c.id === `cap${pendingChapter}`)?.numeral ?? ""} — ${CHAPTERS.find((c) => c.id === `cap${pendingChapter}`)?.title ?? ""}`
          }
          onClose={() => setOverlay(null)}
        >
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            {pendingChapter === 7
              ? "A última noite passou, a maré baixou de verdade e Porto Cinzento acorda para o dia seguinte — que vai depender do seu final e do que a vila lembra de você. Como a maré baixa deve guardar o seu nome, "
              : pendingChapter === 6
              ? "A última noite caiu sobre Porto Cinzento e o céu inteiro pisca — menos uma estrela. Como a atenção deve guardar o seu nome, "
              : pendingChapter === 5
                ? "O mar parou como vidro, os relógios voltaram às 3h33 e a vila inteira se revelou uma só máquina. Como o mar parado deve sussurrar o seu nome, "
                : pendingChapter === 4
                  ? "A maré subiu e não baixou: as ruas viraram canais e a carta de Tobias voltou pelo mar. Como a maré deve sussurrar o seu nome, "
              : pendingChapter === 3
                ? "Sob o arquivo da vila há um registro de todos que a maré já chamou — e o seu nome entrou nele, com data e hora. Como o registro deve guardar o seu nome, "
                : pendingChapter === 2
                  ? "A maré recuou além do possível e a cidade antiga apareceu no fundo exposto. Como a maré deve sussurrar o seu nome, "
                  : "Você é o sobrinho de Tobias Vane, chamado a Porto Cinzento por uma carta úmida. Como a maré deve sussurrar o seu nome, "}
            {activeProfile.displayName}?
          </p>
          <label htmlFor="player-name" className="mt-5 block text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]">
            NOME DO INVESTIGADOR
          </label>
          <input
            id="player-name"
            {...FIELDS.saveGame.state.playerName}
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            className="mt-2 w-full border border-[#785a28] bg-[#050d1a] px-4 py-3 font-story text-lg text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
            placeholder={activeProfile.displayName}
          />
          {(autosave || continuePlan) && (
            <p className="mt-3 flex items-start gap-2 text-sm text-[#e0b4a8]">
              <Shield className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {continuePlan &&
              continuePlan.ngPlusLabel !== null &&
              pendingChapter > continuePlan.chapter
                ? `Isto é um replay do Capítulo ${CHAPTER_ROMAN[pendingChapter]}, à frente da sequência da sua partida ${continuePlan.ngPlusLabel} (hoje no Capítulo ${CHAPTER_ROMAN[continuePlan.chapter]} — ${continuePlan.label}): confirmar substitui o ponto do Continuar pelo recomeço deste capítulo, sem avançar a partida NG+, que só joga o próximo capítulo ao finalizar o anterior. Capítulos desbloqueados (até o ${CHAPTER_ROMAN[unlockedChapter]}), finais, Codex, álbum, conquistas, saves manuais e os outros jogadores são preservados.`
                : continuePlan && pendingChapter < continuePlan.chapter
                  ? `Isto é um replay do Capítulo ${CHAPTER_ROMAN[pendingChapter]}: confirmar substitui o ponto do Continuar (hoje no Capítulo ${CHAPTER_ROMAN[continuePlan.chapter]} — ${continuePlan.label}) pelo recomeço deste capítulo. Capítulos desbloqueados (até o ${CHAPTER_ROMAN[unlockedChapter]}), finais, Codex, álbum, conquistas, saves manuais e os outros jogadores são preservados.`
                  : `Começar substitui o ponto do Continuar de ${activeProfile.displayName}${continuePlan ? ` (Capítulo ${CHAPTER_ROMAN[continuePlan.chapter]} — ${continuePlan.label})` : autosave ? ` (${autosave.locationLabel})` : ""} pelo início do Capítulo ${CHAPTER_ROMAN[pendingChapter]}. Capítulos desbloqueados, finais, Codex, álbum, conquistas, saves manuais e os outros jogadores são preservados.`}
            </p>
          )}
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => startNewGame(nameDraft, pendingChapter)}
              className="btn-play font-display flex-1 px-6 py-3.5 text-base font-black tracking-[0.25em]"
            >
              {continuePlan &&
              (pendingChapter < continuePlan.chapter ||
                (continuePlan.ngPlusLabel !== null &&
                  pendingChapter > continuePlan.chapter))
                ? "CONFIRMAR REPLAY"
                : "COMEÇAR"}
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              VOLTAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "pause" && game && (
        <Modal title="Pausa" onClose={() => setOverlay(null)}>
          <p className="font-story text-[15px] text-[#a09b8c]">
            {game.locationLabel} • Dia {game.day}, {formatClock(game.clockMinutes)} (
            {periodLabel(game.clockMinutes)}, {tideLabel(game.clockMinutes)},{" "}
            {moonLabel(game.day)}) • Cansaço{" "}
            {game.fatigue} • Clareza {game.lucidity} • {countLabel(game.clues.length, "pista", "pistas")} • acordado há {formatAwake(sleepState(game).awakeMinutes)} (
            {sleepStage(sleepState(game).awakeMinutes).label}) • dívida de
            sono {game.sleepDebt}
          </p>
          <p className="font-story mt-3 border border-[#463714] bg-[#0e1a2e] px-3.5 py-2.5 text-[15px] leading-relaxed text-[#d8cfb8]">
            <span className="font-display block text-[10px] font-bold tracking-[0.25em] text-[#c8aa6e]">
              OBJETIVO ATUAL
            </span>
            {currentObjective(game)}
          </p>
          {/* v10.1 interface limpa: os controles que viviam na tela de
              jogo (som, diário, histórico, mapa, imersivo) moram aqui,
              agrupados. Na cena ficam só a barra de estado e a Pausa. */}
          <div className="mt-5 grid gap-2.5">
            <MenuButton icon={Play} label="Continuar jogando" onClick={() => setOverlay(null)} />
            <div className="grid grid-cols-2 gap-2.5">
              <MenuButton icon={Save} label="Salvar jogo" onClick={() => setOverlay("save")} />
              <MenuButton icon={FolderOpen} label="Carregar jogo" onClick={() => setOverlay("load")} />
            </div>
          </div>
          <h3 className="font-display mt-6 text-[11px] font-black tracking-[0.25em] text-[#c8aa6e]">
            CONSULTAR
          </h3>
          <div className="mt-2.5 grid gap-2.5">
            <MenuButton icon={ScrollText} label="Diário, inventário e pistas" sub={`${countLabel(game.clues.length, "pista", "pistas")} • ${countLabel(game.items.length, "item", "itens")} • rituais`} onClick={() => setOverlay("inventory")} />
            <MenuButton icon={MapIcon} label="Mapa de Porto Cinzento" sub="Toque num lugar desenhado para ver o cartão e viajar" onClick={() => { setOverlay(null); setMapOpen(true); }} />
            <div className="grid grid-cols-2 gap-2.5">
              <MenuButton icon={History} label="Histórico" sub="Diálogos desta partida" onClick={() => setOverlay("backlog")} />
              <MenuButton icon={Route} label="Crônica da Maré" sub="O caminho percorrido" onClick={() => { setOverlay(null); setScreen("rotas"); }} />
            </div>
            <MenuButton icon={Trophy} label="Galeria de finais" onClick={() => { setOverlay(null); setScreen("finais"); }} />
          </div>
          <h3 className="font-display mt-6 text-[11px] font-black tracking-[0.25em] text-[#c8aa6e]">
            AJUSTES
          </h3>
          <div className="mt-2.5 grid gap-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <MenuButton
                icon={!settings.ambientSound || settings.muted ? VolumeX : Volume2}
                label={!settings.ambientSound || settings.muted ? "Som: desligado" : "Silenciar o som"}
                sub={!settings.ambientSound || settings.muted ? "Toque para ligar" : "Toque para mutar"}
                ariaLabel={!settings.ambientSound || settings.muted ? "Ligar o som do jogo" : "Silenciar o som do jogo"}
                onClick={toggleMute}
              />
              <MenuButton
                icon={settings.immersiveScenes ? Minimize2 : Maximize2}
                label={settings.immersiveScenes ? "Sair do imersivo" : "Modo imersivo"}
                sub={settings.immersiveScenes ? "Voltar à leitura normal" : "História em tela cheia"}
                ariaLabel={settings.immersiveScenes ? "Sair do modo imersivo" : "Entrar no modo imersivo (tela cheia)"}
                onClick={() => {
                  updateSettings({
                    ...settings,
                    immersiveScenes: !settings.immersiveScenes,
                  });
                  setOverlay(null);
                }}
              />
            </div>
            {/* v10.1 correção: no celular esta linha empilha — em meia
                largura, "CONFIGURAÇÕES" (palavra única, fonte display
                com tracking) não cabia ao lado do ícone e o texto
                vazava para fora da caixa do botão. Lado a lado só a
                partir de 480px, onde há folga de verdade. */}
            <div className="grid gap-2.5 min-[480px]:grid-cols-2">
              <MenuButton icon={SettingsIcon} label="Configurações" sub="Texto, som, leitura e saves" onClick={() => goSettings("game")} />
              <MenuButton icon={Bug} label="Reportar problema" sub="Relatório pronto para colar" onClick={() => setOverlay("report")} />
            </div>
            <MenuButton
              icon={Home}
              label="Voltar ao menu principal"
              onClick={() =>
                settings.confirmExit ? setOverlay("confirm-exit") : goMenu()
              }
            />
          </div>
          <p className="mt-5 border-t border-[#463714] pt-3 text-center text-xs tracking-[0.2em] text-[#a09b8c]">
            A MARÉ QUE SUSSURRA • CRIADO POR{" "}
            <CreatorLink className="font-bold" />
          </p>
        </Modal>
      )}

      {(overlay === "save" || overlay === "load") && activeProfile && (
        <Modal
          title={
            overlay === "save"
              ? `Salvar jogo — ${activeProfile.displayName}`
              : `Carregar jogo — ${activeProfile.displayName}`
          }
          onClose={() => setOverlay(null)}
        >
          <SaveSlots
            saves={saves}
            mode={overlay}
            canSave={!!game && gameProfileId === activeProfile.id}
            onSave={(slot, label) => {
              if (game) {
                saveMutation.mutate({
                  profileId: activeProfile.id,
                  slot,
                  state: game,
                  label,
                });
              }
            }}
            currentLocation={game?.locationLabel ?? null}
            onLoad={requestLoadSave}
            onDelete={(slot) =>
              deleteSaveMutation.mutate({ profileId: activeProfile.id, slot })
            }
          />
        </Modal>
      )}

      {overlay === "backlog" && game && (
        <Modal title="Histórico" onClose={() => setOverlay(null)}>
          <p className="font-story mb-3 text-[15px] italic text-[#a09b8c]">
            Diálogos e narração desta partida, na ordem em que aconteceram.
            Fechar o histórico volta exatamente para a cena atual.
          </p>
          <div className="max-h-55s space-y-4 overflow-y-auto overscroll-contain pr-1">
            {game.history.slice(-300).map((nodeId, index) => {
              const node = NODES[nodeId];
              if (!node) return null;
              const resolved = resolveNodeText(node, game, { backlog: true });
              return (
                <div key={`${nodeId}-${index}`} className="border-l-2 border-[#463714] pl-3">
                  <p className="text-[10px] font-semibold tracking-[0.25em] text-[#c8aa6e]">
                    {node.location.toUpperCase()}
                    {resolved.speaker
                      ? ` • ${resolved.speaker.toUpperCase()}`
                      : ""}
                  </p>
                  <p className="font-story mt-1 text-[16px] leading-relaxed text-[#d8cfb8]">
                    {resolved.text}
                  </p>
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {overlay === "inventory" && game && (
        <DiaryModal
          game={game}
          difficulty={difficulty}
          achievements={achievementsUnlocked}
          rituals={ritualsUnlocked}
          endings={endingsSeen}
          endingsMeta={activeProfile?.endingsMeta ?? {}}
          onClose={() => setOverlay(null)}
          onRitual={performRitual}
        />
      )}

      {overlay === "recap" && pendingRecap && (
        <Modal title="Onde eu estava" onClose={() => setOverlay(null)}>
          <div className="space-y-3">
            {[
              ...(pendingRecap.ngPlusLabel
                ? [
                    `Você está no ${pendingRecap.ngPlusLabel}: a história recomeçou, mas a maré lembra — Codex, álbum, conquistas e galeria atravessaram com você.`,
                  ]
                : []),
              ...(pendingRecap.row
                ? recapLines(pendingRecap.row, pendingRecap)
                : [
                    `Seu progresso registrado já estava no Capítulo ${CHAPTER_ROMAN[pendingRecap.chapter]}. Continuar te leva direto para ele — o progresso de capítulos nunca volta atrás.`,
                  ]),
            ].map((line, index) => (
              <p
                key={index}
                className="font-story text-[17px] leading-relaxed text-[#d8cfb8]"
              >
                {line}
              </p>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => executeContinuePlan(pendingRecap)}
              className="btn-play font-display col-span-2 flex flex-nowrap items-center justify-center gap-2 whitespace-nowrap px-4 py-3.5 text-center text-[13px] font-black tracking-[0.1em] sm:px-6 sm:text-sm sm:tracking-[0.18em]"
            >
              <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden />
              CONTINUAR — CAPÍTULO {CHAPTER_ROMAN[pendingRecap.chapter]}
            </button>
            <button
              type="button"
              onClick={() => {
                executeContinuePlan(pendingRecap);
                setOverlay("inventory");
              }}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              DIÁRIO
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              VOLTAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-return" && pendingReturnSave && activeProfile && (
        <Modal title="Voltar a um capítulo anterior?" onClose={() => setOverlay(null)}>
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            Este save manual está no Capítulo{" "}
            {CHAPTER_ROMAN[currentChapterFromState(stateFromRow(pendingReturnSave))]} (
            {pendingReturnSave.locationLabel}), e o seu Continuar atual está
            no Capítulo {CHAPTER_ROMAN[continuePlan?.chapter ?? unlockedChapter]}.
            Carregar é um retorno explícito: o ponto do Continuar passa a ser
            este save, mas capítulos desbloqueados, finais, Codex, álbum e
            conquistas de {activeProfile.displayName} são preservados.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => {
                const row = pendingReturnSave;
                setPendingReturnSave(null);
                loadSave(row, { explicitReturn: true });
              }}
              className="btn-play font-display flex-1 px-6 py-3.5 text-sm font-black tracking-[0.18em]"
            >
              CONFIRMAR RETORNO
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingReturnSave(null);
                setOverlay(null);
              }}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              CANCELAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-ngplus" && activeProfile && (
        <Modal title="New Game+?" onClose={() => setOverlay(null)}>
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            Recomeçar a história do Capítulo I como{" "}
            <strong>{activeProfile.displayName}</strong>
            {activeProfile.ngPlus > 0 ? ` (NG+ ${activeProfile.ngPlus + 1})` : ""}?
            Codex, álbum, conquistas, galeria de finais e capítulos
            desbloqueados são mantidos; itens, pistas, escolhas e o save
            automático recomeçam. Saves manuais antigos são preservados. O
            perfil fica marcado como NG+ e pequenos ecos da partida anterior
            aparecem no diário.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => void startNewGamePlus()}
              className="btn-play font-display flex-1 px-6 py-3.5 text-sm font-black tracking-[0.2em]"
            >
              COMEÇAR NG+
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              CANCELAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-exit" && (
        <Modal title="Voltar ao menu?" onClose={() => setOverlay(null)}>
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            Seu progresso está salvo automaticamente no perfil de{" "}
            {activeProfile?.displayName} e você poderá continuar de onde parou
            pelo botão Continuar.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={goMenu}
              className="btn-play font-display flex-1 px-6 py-3.5 text-sm font-black tracking-[0.2em]"
            >
              VOLTAR AO MENU
            </button>
            <button
              type="button"
              onClick={() => setOverlay("pause")}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              FICAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-reset" && activeProfile && (
        <Modal title="Apagar o progresso?" onClose={() => setOverlay(null)}>
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            Isto apaga permanentemente os saves, o Codex, os finais e as
            conquistas de <strong>{activeProfile.displayName}</strong>. O perfil
            e os outros jogadores são mantidos. Não há como desfazer.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              disabled={resetMutation.isPending}
              onClick={() => resetMutation.mutate(activeProfile.id)}
              className="font-display flex-1 border border-[#c0392b] bg-[#3d0f0f] px-6 py-3.5 text-sm font-black tracking-[0.2em] text-[#f0e6d2] disabled:opacity-50"
            >
              APAGAR TUDO
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              CANCELAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-delete-profile" && pendingDeleteProfile && (
        <Modal title="Apagar este jogador?" onClose={() => setOverlay(null)}>
          <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
            O perfil de <strong>{pendingDeleteProfile.displayName}</strong> será
            apagado com todos os saves, Codex, finais e conquistas dele. Os
            outros jogadores não são afetados. Não há como desfazer.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              disabled={deletingProfile}
              onClick={async () => {
                if (deletingProfile) return;
                const target = pendingDeleteProfile;
                const wasActive = activeProfile?.id === target.id;
                setDeletingProfile(true);
                try {
                  await api.deleteProfile({ profileId: target.id });
                  if (localActiveProfileId === target.id) {
                    setLocalActiveProfileId(null);
                  }
                  if (wasActive) {
                    // O progresso local da sessão era deste perfil: não pode
                    // vazar para o próximo jogador que assumir a tela.
                    setLocalCodex([]);
                    setLocalEndings([]);
                    setLocalAchievements([]);
                    setLocalPlaces([]);
                    setLocalReadNodes([]);
                    setLocalVisitedNodes([]);
                    setLocalSeen(null);
                                  setLastChoices([]);
                    setDifficultyOverride(null);
                    setPendingRecap(null);
                    setWelcomeProfileId(null);
                  }
                  if (gameProfileId === target.id) {
                    setGame(null);
                    setGameProfileId(null);
                  }
                  setOverlay(null);
                  setPendingDeleteProfile(null);
                  setScreen("profiles");
                  invalidate();
                  showToast(
                    profiles.length <= 1
                      ? `Perfil de ${target.displayName} apagado. Crie um novo jogador ou volte ao menu principal.`
                      : `Perfil de ${target.displayName} apagado.`,
                  );
                } catch (error) {
                  showToast(
                    error instanceof Error
                      ? error.message
                      : "Não foi possível apagar o perfil.",
                  );
                } finally {
                  setDeletingProfile(false);
                }
              }}
              className="font-display flex-1 border border-[#c0392b] bg-[#3d0f0f] px-6 py-3.5 text-sm font-black tracking-[0.2em] text-[#f0e6d2] disabled:opacity-50"
            >
              APAGAR JOGADOR
            </button>
            <button
              type="button"
              onClick={() => setOverlay(null)}
              className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
            >
              CANCELAR
            </button>
          </div>
        </Modal>
      )}

      {overlay === "confirm-sleep" && pendingSleepChoice?.sleep && game && (
        <Modal
          title="Dormir aqui mesmo?"
          onClose={() => {
            setOverlay(null);
            setPendingSleepChoice(null);
          }}
        >
          {(() => {
            const sleep = pendingSleepChoice.sleep;
            const wake = formatClock(
              (game.clockMinutes + sleep.hours * 60) % 1440,
            );
            const qualityWords =
              sleep.quality === "perigoso"
                ? "lugar perigoso"
                : "lugar improvisado";
            return (
              <>
                <p className="font-story text-[17px] leading-relaxed text-[#d8cfb8]">
                  Você quer dormir em{" "}
                  <strong className="text-[#f0e6d2]">{sleep.place}</strong> —{" "}
                  {qualityWords}, sono de{" "}
                  <strong className="text-[#f0e6d2]">{sleep.hours}h</strong>,
                  acordando por volta das{" "}
                  <strong className="text-[#f0e6d2]">{wake}</strong>.
                </p>
                <ul className="font-story mt-3 space-y-1.5 text-[15px] leading-relaxed text-[#a09b8c]">
                  <li>
                    • Recuperação{" "}
                    {sleep.quality === "perigoso"
                      ? "bem menor que numa cama segura, e a clareza pode cair em vez de voltar."
                      : "menor que numa cama segura, com sonhos mais raros."}
                  </li>
                  <li>
                    •{" "}
                    {sleep.quality === "perigoso"
                      ? "É bem provável que algo aconteça enquanto você dorme — e a vila vai lembrar que você dormiu aqui."
                      : "Algo pode acontecer enquanto você dorme fora de um lugar seguro."}
                  </li>
                  <li>
                    • Agora: cansaço {game.fatigue}, dívida de sono{" "}
                    {game.sleepDebt}, acordado há{" "}
                    {formatAwake(sleepState(game).awakeMinutes)}.
                  </li>
                </ul>
                <p className="mt-3 text-xs text-[#a09b8c]">
                  Dá para desligar esta confirmação nas Configurações
                  (“Confirmar sono perigoso”). Sono em lugar seguro nunca
                  pergunta.
                </p>
                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const choice = pendingSleepChoice;
                      setOverlay(null);
                      setPendingSleepChoice(null);
                      performChoice(choice);
                    }}
                    className="btn-play font-display flex flex-1 items-center justify-center gap-2 px-6 py-3.5 text-sm font-black tracking-[0.18em]"
                  >
                    <BedDouble className="h-4 w-4" aria-hidden /> DORMIR MESMO
                    ASSIM
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay(null);
                      setPendingSleepChoice(null);
                    }}
                    className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
                  >
                    VOLTAR
                  </button>
                </div>
              </>
            );
          })()}
        </Modal>
      )}

      {overlay === "report" && (
        <ReportProblemModal
          context={{
            chapter: game ? chapterOfNodeId(game.nodeId) : null,
            nodeId: game?.nodeId ?? null,
            location: game?.locationLabel ?? null,
            difficulty,
            lastChoices,
            profileName: activeProfile?.displayName ?? null,
          }}
          onClose={() => setOverlay(game && screen === "game" ? "pause" : null)}
          showToast={showToast}
        />
      )}

      {platinumCeremonyProfileId !== null &&
        activeProfile?.id === platinumCeremonyProfileId && (
          <PlatinumCeremony
            profileName={activeProfile.displayName}
            onContinue={() => {
              const profileId = activeProfile.id;
              setPlatinumCeremonyProfileId(null);
              recordUnlocks([], [], [], [], [], [], [], true);
              ceremonyShownRef.current.add(profileId);
            }}
          />
        )}

      {toast && (
        <div
          role="status"
          // v10.1.3: toast nunca bloqueia toque (pointer-events-none) e,
          // com modal/mapa abertos, desce para a base da tela em vez de
          // cobrir o título do modal (ex.: "PAUSA") no topo.
          className={`fade-up pointer-events-none fixed inset-x-0 z-[70] mx-auto w-fit max-w-[min(92vw,480px)] border border-[#c8aa6e] bg-[#091428]/97 px-4 py-2.5 text-center font-story text-[15px] leading-snug text-[#f0e6d2] shadow-[0_0_24px_rgba(0,0,0,0.7)] ${
            overlay !== null || mapOpen
              ? "bottom-[max(0.75rem,env(safe-area-inset-bottom))]"
              : "top-16"
          }`}
        >
          {toast}
        </div>
      )}

      {(!openingDone || replayOpening) && (
        <OpeningSequence
          key={replayOpening ? "replay" : "session"}
          reduceMotion={settings.reduceMotion}
          // Desligar a animação nas Configurações vai direto ao menu;
          // o replay pedido na Apresentação sempre mostra a abertura.
          enabled={replayOpening || settings.showIntro}
          sound={{
            // A trilha só dispara depois que as configurações reais
            // chegam: nunca toca por cima de um mudo salvo.
            known: Boolean(stateQuery.data) || localSettings !== null,
            enabled: settings.ambientSound,
            muted: settings.muted,
            volumeMaster: settings.volumeMaster,
            volumeAmbient: settings.volumeAmbient,
          }}
          onDone={() => {
            setOpeningDone(true);
            setReplayOpening(false);
          }}
        />
      )}
    </div>
  );
}

function GameFooter() {
  return (
    <footer className="border-t border-[#463714] bg-[#091428]/80 pb-safe">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-4 py-5 text-center">
        <p className="text-sm text-[#a09b8c]">
          Criado por{" "}
          <CreatorLink className="font-display font-black tracking-wider" />
        </p>
        <p className="text-[11px] tracking-[0.2em] text-[#a09b8c]">
          VERSÃO {GAME_VERSION} — VERSÃO OFICIAL
        </p>
      </div>
    </footer>
  );
}

// --- v10.1: abertura do farol ----------------------------------------------
// Ao abrir o jogo, o Farol de Pedra Negra acende: a placa noturna sai da
// escuridão com zoom lento, o feixe varre o mar com easing longo, o
// título se revela e uma trilha procedural suave (mar distante, drone
// grave, sino espaçado) acompanha com fade in/out — ~6,6s, ritmo de
// vídeo de abertura. Toque/clique/qualquer tecla pula na hora (fade
// curto, sem tranco); o selo "PULAR" no canto superior direito deixa
// isso óbvio. Uma vez por sessão; reduzir-animações (sistema ou
// configuração) pula tudo, e a preferência "Animação de abertura" nas
// Configurações desliga a abertura para quem volta. Revisível em
// Apresentação > Ver a abertura. A placa é exibida inteira (sem corte)
// para o feixe ficar alinhado à lâmpada em qualquer tela.
//
// Bug corrigido (print do POCO, círculo verde): o feixe antigo usava
// clip-path poligonal sobre um retângulo — o recorte vinha DEPOIS do
// blur, então as arestas retas da caixa apareciam contra o céu escuro.
// Agora o feixe não tem recorte nenhum: é um degradê radial/linear
// maior que a área visível, com máscara de feather generoso em todas
// as direções (alfa zero bem antes de qualquer borda da caixa ou da
// placa) e blend de luz (screen) — nenhuma linha reta em nenhum
// quadro da varredura, nem no pico de brilho.
const OPENING_LAMP_MS = 6600;

interface OpeningSound {
  /** Configurações reais já carregadas (não tocar por cima de mudo salvo). */
  known: boolean;
  enabled: boolean;
  muted: boolean;
  volumeMaster: number;
  volumeAmbient: number;
}

/**
 * Trilha suave da abertura, 100% procedural (sem arquivo): mar distante
 * (ruído grave que respira), drone grave e dois sinos espaçados, volume
 * baixo, fade in/out casado com a animação. Respeita som ligado, mudo e
 * volumes geral/ambiente das Configurações. Autoplay: tenta retomar na
 * montagem e de novo no primeiro toque/tecla; se o navegador bloquear
 * sem interação (comum no celular), a abertura segue em silêncio sem
 * quebrar — no replay (Ver a abertura) o toque no botão já é a
 * interação e a trilha toca. Devolve o estado (para diagnóstico) e um
 * stop com fade curto para o pulo.
 */
function useOpeningSoundtrack(
  play: boolean,
  sound: OpeningSound,
): { audioState: string; stopSound: () => void } {
  const [audioState, setAudioState] = useState("aguardando");
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const startedRef = useRef(false);
  const stoppedRef = useRef(false);
  const startedAtRef = useRef(0);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const targetGain = useCallback(() => {
    const o = soundRef.current;
    if (!o.enabled || o.muted) return 0;
    return 0.22 * (o.volumeMaster / 100) * (o.volumeAmbient / 100);
  }, []);

  const stopSound = useCallback(() => {
    if (stoppedRef.current) return;
    stoppedRef.current = true;
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    try {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(0.0001, t, 0.09);
      window.setTimeout(() => {
        void ctx.close().catch(() => undefined);
      }, 450);
    } catch {
      // áudio já encerrado
    }
  }, []);

  // Mudo/volume mudando no meio da abertura (raro): acompanha sem
  // brigar com o fade-out final programado.
  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master || stoppedRef.current) return;
    if (Date.now() - startedAtRef.current > OPENING_LAMP_MS - 1200) return;
    try {
      master.gain.setTargetAtTime(
        Math.max(targetGain(), 0.0001),
        ctx.currentTime,
        0.15,
      );
    } catch {
      // sem áudio, sem problema
    }
  }, [sound.enabled, sound.muted, sound.volumeMaster, sound.volumeAmbient, targetGain]);

  useEffect(() => {
    if (!play || !sound.known || startedRef.current) return;
    if (!sound.enabled || sound.muted) {
      setAudioState("silenciado");
      return;
    }
    startedRef.current = true;
    startedAtRef.current = Date.now();
    let ctx: AudioContext;
    try {
      ctx = new AudioContext();
    } catch {
      setAudioState("indisponivel");
      return;
    }
    ctxRef.current = ctx;
    try {
      const master = ctx.createGain();
      masterRef.current = master;
      master.connect(ctx.destination);
      const t0 = ctx.currentTime;
      const peak = Math.max(targetGain(), 0.0001);
      // Fade in longo, respiro, fade out casado com o fim da animação.
      master.gain.setValueAtTime(0.0001, t0);
      master.gain.exponentialRampToValueAtTime(peak, t0 + 1.9);
      master.gain.setValueAtTime(peak, t0 + 5.4);
      master.gain.exponentialRampToValueAtTime(0.0001, t0 + 6.55);

      const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      // Mar distante: ruído grave filtrado, respirando devagar.
      const seaSrc = ctx.createBufferSource();
      seaSrc.buffer = noiseBuffer;
      seaSrc.loop = true;
      const seaFilter = ctx.createBiquadFilter();
      seaFilter.type = "lowpass";
      seaFilter.frequency.value = 420;
      const seaGain = ctx.createGain();
      seaGain.gain.value = 0.5;
      const seaLfo = ctx.createOscillator();
      seaLfo.frequency.value = 0.07;
      const seaLfoGain = ctx.createGain();
      seaLfoGain.gain.value = 0.22;
      seaLfo.connect(seaLfoGain).connect(seaGain.gain);
      seaSrc.connect(seaFilter).connect(seaGain).connect(master);
      seaSrc.start(t0);
      seaSrc.stop(t0 + 6.8);
      seaLfo.start(t0);
      seaLfo.stop(t0 + 6.8);

      // Drone grave e suave sob o mar.
      for (const [freq, gain] of [
        [55, 0.1],
        [82.41, 0.05],
      ] as const) {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = gain;
        osc.connect(g).connect(master);
        osc.start(t0);
        osc.stop(t0 + 6.8);
      }

      // Sinos espaçados: um quando o farol acende, outro no título.
      const vctx: VoiceCtx = { ctx, noiseBuffer };
      bellHit(vctx, master, { freq: 196, gain: 0.5, decay: 7, at: t0 + 1.15 });
      bellHit(vctx, master, { freq: 261.63, gain: 0.32, decay: 6, at: t0 + 4.3 });
    } catch {
      setAudioState("indisponivel");
      return;
    }

    const tryResume = () => {
      if (stoppedRef.current) return;
      void ctx
        .resume()
        .then(() => {
          if (!stoppedRef.current) {
            setAudioState(ctx.state === "running" ? "tocando" : "bloqueado-autoplay");
          }
        })
        .catch(() => {
          if (!stoppedRef.current) setAudioState("bloqueado-autoplay");
        });
    };
    tryResume();
    // Se o autoplay foi bloqueado, o primeiro toque/tecla tenta de novo
    // (o mesmo gesto também pula a abertura — a trilha sai no fade).
    const onGesture = () => tryResume();
    window.addEventListener("pointerdown", onGesture);
    window.addEventListener("keydown", onGesture);
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
    // Roda uma vez, quando as configurações chegam; mudanças de volume
    // no meio são tratadas no efeito acima.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, sound.known]);

  // Desmontar (fim natural ou pulo) encerra a trilha com fade curto.
  useEffect(() => stopSound, [stopSound]);

  return { audioState, stopSound };
}

function OpeningSequence({
  reduceMotion,
  enabled,
  sound,
  onDone,
}: {
  reduceMotion: boolean;
  enabled: boolean;
  sound: OpeningSound;
  onDone: () => void;
}) {
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const { audioState, stopSound } = useOpeningSoundtrack(
    enabled && !reduceMotion,
    sound,
  );
  const stopSoundRef = useRef(stopSound);
  stopSoundRef.current = stopSound;

  const finish = useCallback(
    (fadeMs: number) => {
      if (doneRef.current) return;
      doneRef.current = true;
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
      stopSoundRef.current();
      if (fadeMs <= 0) {
        onDone();
        return;
      }
      setLeaving(true);
      timersRef.current.push(window.setTimeout(onDone, fadeMs));
    },
    [onDone],
  );

  useEffect(() => {
    if (reduceMotion || !enabled) {
      finish(0);
      return;
    }
    timersRef.current.push(
      window.setTimeout(() => finish(520), OPENING_LAMP_MS),
    );
    const onKey = (event: KeyboardEvent) => {
      // Tab navega até o link do crédito / botão PULAR sem pular; tecla
      // sobre o link do GitHub ativa o link, não pula a abertura.
      if (event.key === "Tab") return;
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("a")) return;
      finish(200);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
      window.removeEventListener("keydown", onKey);
    };
    // A abertura roda uma vez por montagem; props de meio de caminho
    // (settings carregando) só importam para reduceMotion/enabled,
    // tratados no efeito abaixo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Se as configurações chegarem depois da montagem dizendo "sem
  // animação", sai na hora em vez de prender o jogador na abertura.
  useEffect(() => {
    if (reduceMotion || !enabled) finish(0);
  }, [reduceMotion, enabled, finish]);

  if (reduceMotion || !enabled) return null;

  return (
    <div
      onClick={() => finish(200)}
      data-opening-duration-ms={OPENING_LAMP_MS}
      data-opening-audio={audioState}
      className={`fixed inset-0 z-[90] block cursor-pointer overflow-hidden bg-[#02060f] text-center transition-opacity duration-500 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
    >
      <span className="sr-only">
        Abertura do jogo: o farol acende sobre Porto Cinzento. Toque em
        qualquer lugar para pular, ou toque em r_leichter para abrir o
        perfil do criador no GitHub em nova aba.
      </span>
      {/* Farol acendendo: placa inteira, feixe alinhado à lâmpada. */}
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-3 py-6">
        <span
          aria-hidden
          className="opening-plate relative block aspect-[1280/853] overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
          style={{ width: "min(97vw, 940px, 112dvh)" }}
        >
          <InkImg
            eager
            src={cenaFarolNoite}
            small={cenaFarolNoite768}
            alt=""
            ariaHidden
            sizes="(max-width: 640px) 97vw, 940px"
            className="opening-plate-img h-full w-full object-cover"
          />
          {/* Feixe varrendo a partir da lâmpada (15,2% × 11,5% da placa):
              degradê mascarado com feather, sem caixa nem recorte. */}
          <span aria-hidden className="opening-beam" />
          <span aria-hidden className="opening-glow" />
          {/* Vinheta de cinema + escuridão inicial que se dissipa */}
          <span
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(2,6,15,0.55)_100%)]"
          />
          <span aria-hidden className="opening-dark" />
        </span>
        <span className="block">
          <span className="opening-title block">
            <span
              aria-hidden
              className="font-display block text-[clamp(1.55rem,6.8vw,2.7rem)] font-black leading-tight tracking-[0.16em] text-[#f0e6d2]"
            >
              A MARÉ QUE SUSSURRA
            </span>
            <span
              aria-hidden
              className="opening-rule mx-auto mt-3 block h-px w-44 bg-gradient-to-r from-transparent via-[#c8aa6e] to-transparent"
            />
          </span>
          {/* Crédito fora da animação do título: surge com a placa e o
              link fica visível/tocável durante quase toda a abertura. */}
          {/* v10.1.5: crédito empilhado e centrado — "CRIADO POR" numa
              linha, o nome clicável logo abaixo (antes colavam na
              mesma linha). Só aqui; os outros créditos não mudam. O
              pl compensa o tracking para o centro ser ótico. */}
          <span className="opening-credit mt-3 flex flex-col items-center text-[11px] font-bold tracking-[0.32em] text-[#a09b8c]">
            <span className="block pl-[0.32em]">CRIADO POR</span>
            <span className="mt-1.5 block pl-[0.32em]">
              <CreatorLink />
            </span>
          </span>
        </span>
      </span>

      {/* Pular: discreto, sempre no mesmo canto, desde o primeiro
          instante — tocar em qualquer lugar também pula. */}
      <button
        type="button"
        aria-label="Pular a abertura"
        onClick={(e) => {
          e.stopPropagation();
          finish(200);
        }}
        className="opening-skip font-display absolute right-3 top-[max(0.85rem,env(safe-area-inset-top))] block cursor-pointer border border-[#c8aa6e]/50 bg-[#02060f]/55 px-3.5 py-2 text-[11px] font-black tracking-[0.28em] text-[#e8dcc0] backdrop-blur-[2px]"
      >
        PULAR ›
      </button>
    </div>
  );
}

// --- v10.1: página de apresentação do jogo ---------------------------------
// Porta de entrada em nanquim (conceito da landing futura): arte em
// destaque, sinopse sem spoiler, destaques e JOGAR para o menu. Quem já
// tem progresso vê CONTINUAR direto também. Aparece uma vez na primeira
// abertura; depois, só pelo menu (JOGO > Apresentação).
function PresentationScreen({
  profileName,
  continuePlan,
  loading,
  onPlay,
  onContinue,
  onReplayOpening,
}: {
  profileName: string | null;
  continuePlan: ContinuePlan | null;
  loading: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onReplayOpening: () => void;
}) {
  const highlights: { value: string; label: string }[] = [
    { value: "7 capítulos", label: "mais o interlúdio “A Carta de Tobias”" },
    {
      value: `${TOTAL_ENDINGS} finais`,
      label: "desfechos, finais definitivos e segredos",
    },
    {
      value: "Mapa em nanquim",
      label: `${PLACES.length} lugares que se desenham ao explorar`,
    },
    {
      value: "Platina",
      label: "“A Vigília Completa” para quem vigiar tudo",
    },
  ];
  return (
    <main className="min-screen-h">
      <section className="relative overflow-hidden">
        <InkImg
          eager
          src={SCENES.hero.src}
          small={SCENES.hero.srcSmall}
          alt={SCENES.hero.alt}
          sizes="100vw"
          className="h-44s min-h-[320px] w-full object-cover object-[68%_center] md-h-56s"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050d1a] via-[#050d1a]/30 to-[#091428]/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050d1a]/75 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-3xl px-4 pb-5">
            <p className="font-display text-[11px] font-black tracking-[0.32em] text-[#0ac8b9] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] sm:tracking-[0.4em]">
              TERROR CÓSMICO EM NANQUIM
            </p>
            <h1 className="font-display mt-2 text-[clamp(2.1rem,9vw,4rem)] font-black leading-[1.05] tracking-wide text-[#f0e6d2] drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]">
              A MARÉ QUE
              <br />
              SUSSURRA
            </h1>
            <p className="font-story mt-3 max-w-xl text-lg italic leading-snug text-[#d8cfb8] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              “Se a maré sussurrar seu nome, não responda.”
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-10 pt-5">
        <div className="flex flex-col gap-3">
          {continuePlan && (
            <button
              type="button"
              disabled={loading}
              onClick={onContinue}
              className="btn-play pulse-glow flex min-h-[68px] flex-col items-center justify-center gap-0.5 px-4 py-3.5"
            >
              <span className="font-display flex flex-wrap items-center justify-center gap-x-2.5 text-center text-[16px] font-black tracking-[0.06em] min-[420px]:text-[18px] sm:text-2xl sm:tracking-[0.2em]">
                <Play className="h-6 w-6 fill-current" aria-hidden />
                CONTINUAR — CAPÍTULO {CHAPTER_ROMAN[continuePlan.chapter]}
                {continuePlan.ngPlusLabel && (
                  <NgPlusSeal label={continuePlan.ngPlusLabel} />
                )}
              </span>
              <span className="max-w-full truncate text-[13px] font-semibold text-[#d8f4f0]">
                {loading
                  ? "Consultando a maré…"
                  : `${profileName ? `${profileName} • ` : ""}${continuePlan.label}`}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onPlay}
            className={
              continuePlan
                ? "btn-gold font-display flex min-h-[56px] items-center justify-center gap-2.5 px-6 py-3 text-base font-black tracking-[0.3em]"
                : "btn-play pulse-glow font-display flex min-h-[72px] items-center justify-center gap-3 px-8 py-4 text-2xl font-black tracking-[0.35em]"
            }
          >
            {!continuePlan && (
              <Play className="h-6 w-6 fill-current" aria-hidden />
            )}
            JOGAR
          </button>
          <button
            type="button"
            onClick={onReplayOpening}
            className="btn-gold font-display flex min-h-[48px] items-center justify-center gap-2.5 px-6 py-2.5 text-[13px] font-black tracking-[0.24em]"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden />
            VER A ABERTURA
          </button>
        </div>

        <div className="font-story mt-7 grid gap-4 text-[17px] leading-relaxed text-[#d8cfb8]">
          <p>
            Uma carta úmida chama você a{" "}
            <strong className="text-[#f0e6d2]">Porto Cinzento</strong>, vila
            de pescadores sob o Farol de Pedra Negra — onde a maré baixa
            revela o que devia ficar submerso, e a luz do farol gira para o
            lado errado. Investigue, converse, durma com juízo:{" "}
            <strong className="text-[#f0e6d2]">
              cada ação custa tempo
            </strong>{" "}
            no relógio e nas marés, a vila lembra de cada favor e de cada
            mentira, e{" "}
            <strong className="text-[#f0e6d2]">
              escolha feita não tem volta
            </strong>
            .
          </p>
          <p>
            Ficar acordado demais tem preço: sussurros, figuras na borda da
            visão, vozes que respondem. Aos cinco dias de vigília, a maré
            cobra o nome inteiro.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3">
          {highlights.map((item) => (
            <div
              key={item.value}
              className="gold-frame bg-[#0a1428] px-4 py-4 text-center"
            >
              <p className="font-display text-lg font-black leading-tight tracking-wide text-[#c8aa6e] sm:text-xl">
                {item.value}
              </p>
              <p className="mt-1.5 text-[13px] leading-snug text-[#a09b8c]">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-[#a09b8c]">
          Criado por{" "}
          <CreatorLink className="font-display font-black tracking-wider" />
        </p>
        <p className="mt-1 text-center text-[11px] tracking-[0.2em] text-[#a09b8c]">
          VERSÃO {GAME_VERSION} — VERSÃO OFICIAL
        </p>
        <div className="pb-safe" />
      </section>
    </main>
  );
}

function WelcomeSplash({
  profile,
  onContinue,
  onMenu,
}: {
  profile: ProfileRow;
  onContinue: () => void;
  onMenu: () => void;
}) {
  const plan = buildContinuePlan(
    profile,
    profile.endings,
    unlockedChapterFor(profile, profile.endings),
    null,
  );
  return (
    <div
      className="fixed inset-0 z-[65] flex items-end justify-center bg-black/80 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Bem-vindo, ${profile.displayName}`}
    >
      <div className="gold-frame fade-up relative max-h-92s w-full max-w-lg overflow-hidden bg-[#0a1428]">
        <InkImg
          src={SCENES.hero.src}
          small={SCENES.hero.srcSmall}
          alt={SCENES.hero.alt}
          sizes="(max-width: 640px) 100vw, 512px"
          className="h-44 w-full object-cover object-[68%_center] sm:h-56"
        />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-t from-[#0a1428] via-transparent to-transparent sm:h-56" />
        <div className="relative -mt-10 px-6 pb-6 text-center">
          <span className="font-display mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#c8aa6e] bg-[#16263f] text-3xl font-black text-[#c8aa6e] shadow-[0_0_24px_rgba(0,0,0,0.8)]">
            {profile.displayName.slice(0, 1).toUpperCase()}
          </span>
          <p className="font-display mt-4 text-[11px] font-bold tracking-[0.4em] text-[#0ac8b9]">
            PORTO CINZENTO RECEBE VOCÊ
          </p>
          <h2 className="font-display mt-2 flex flex-wrap items-center justify-center gap-2.5 break-words text-3xl font-black tracking-wide text-[#f0e6d2]">
            <span>Bem-vindo, {profile.displayName}</span>
            {hasPlatinum(profile.achievements) && <PlatinumSeal size={34} />}
          </h2>
          <p className="font-story mt-2 text-[16px] italic text-[#a09b8c]">
            {plan
              ? `Sua maré parou no ${plan.label}.`
              : "Uma carta úmida espera por você. A maré ainda não sabe seu nome."}
          </p>
          <p className="mt-3 text-[11px] tracking-[0.22em] text-[#a09b8c]">
            FINAIS {profile.endings.length}/{TOTAL_ENDINGS} • CODEX{" "}
            {profile.codex.length}/{CODEX.length} • CONQUISTAS{" "}
            {baseAchievementCount(profile.achievements)}/{ACHIEVEMENTS.length}
            {hasPlatinum(profile.achievements) ? " • PLATINA" : ""}
          </p>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {plan && (
              <button
                type="button"
                onClick={onContinue}
                className="btn-play font-display flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-black tracking-[0.22em]"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden /> CONTINUAR
                — CAPÍTULO {CHAPTER_ROMAN[plan.chapter]}
                {plan.ngPlusLabel && <NgPlusSeal label={plan.ngPlusLabel} />}
              </button>
            )}
            <button
              type="button"
              onClick={onMenu}
              className={`btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.22em] ${plan ? "" : "sm:col-span-2"}`}
            >
              IR AO MENU
            </button>
          </div>
          <p className="mt-4 text-[11px] tracking-[0.2em] text-[#a09b8c]">
            CRIADO POR <CreatorLink className="font-bold" />
          </p>
        </div>
      </div>
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-3 pb-safe sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="gold-frame fade-up max-h-88s w-full max-w-lg overflow-y-auto overscroll-contain bg-[#0a1428] p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display min-w-0 break-words text-[15px] font-black leading-tight tracking-[0.12em] text-[#f0e6d2] sm:text-lg sm:tracking-[0.18em]">
            {title.toUpperCase()}
          </h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c8aa6e] hover:border-[#c8aa6e]"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function MenuButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  sub,
  badge,
  ariaLabel,
  dot,
  tile,
}: {
  icon: typeof Play;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  sub?: string;
  badge?: string;
  ariaLabel?: string;
  /** v9.8: pontinho dourado de novidade (conteúdo novo não visto). */
  dot?: boolean;
  /** v10.1: cartão centrado do menu principal (ícone, nome e detalhe). */
  tile?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={
        tile
          ? "btn-gold relative flex min-h-[104px] min-w-0 flex-col items-center justify-center gap-1.5 px-3 py-4 text-center"
          : "btn-gold relative flex min-h-[64px] min-w-0 items-center gap-2.5 px-3 py-3 text-left sm:gap-3 sm:px-4"
      }
    >
      {dot && (
        <span
          aria-hidden
          className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-[#e8c877] shadow-[0_0_8px_rgba(232,200,119,0.95)]"
        />
      )}
      <Icon className={`${tile ? "h-6 w-6" : "h-5 w-5"} shrink-0 text-[#c8aa6e]`} aria-hidden />
      <span className={tile ? "min-w-0 max-w-full" : "min-w-0 flex-1"}>
        <span
          className={`font-display flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] font-bold leading-tight tracking-[0.04em] sm:text-[13px] sm:tracking-[0.06em] ${
            tile ? "justify-center text-center" : ""
          }`}
        >
          {/* min-w-0 + overflow-wrap:anywhere: sem isso, o item flex
              tinha largura mínima do conteúdo e uma palavra única
              longa (CONFIGURAÇÕES) vazava da caixa em meia largura. */}
          <span className="min-w-0 max-w-full [overflow-wrap:anywhere]">
            {label.toUpperCase()}
          </span>
          {badge && (
            <span className="border border-[#0ac8b9]/70 bg-[#0ac8b9]/15 px-1.5 py-0.5 text-[9px] font-black tracking-[0.18em] text-[#0ac8b9]">
              {badge}
            </span>
          )}
        </span>
        {sub && (
          <span
            className={`mt-0.5 block break-words text-xs leading-snug normal-case tracking-normal text-[#a09b8c] ${
              tile ? "text-center" : ""
            }`}
          >
            {sub}
          </span>
        )}
      </span>
    </button>
  );
}

// v9.8 — Reportar problema dentro do jogo: categoria + descrição, com
// contexto técnico automático (versão, capítulo, cena, lugar, dificuldade,
// aparelho/navegador, tela, data/hora, últimas 3 escolhas). Nunca inclui
// conteúdo de save nem dados pessoais; nome do perfil só se marcado. O
// texto é mostrado antes de copiar/compartilhar — nada é enviado sozinho.
function ReportProblemModal({
  context,
  onClose,
  showToast,
}: {
  context: ReportContext;
  onClose: () => void;
  showToast: (message: string) => void;
}) {
  const [category, setCategory] = useState<string>(REPORT_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [includeProfileName, setIncludeProfileName] = useState(false);
  const [copied, setCopied] = useState(false);
  const reportText = buildProblemReport(
    category,
    description,
    includeProfileName,
    context,
  );
  const canShare =
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function";
  return (
    <Modal title="Reportar problema" onClose={onClose}>
      <p className="font-story text-[15px] leading-relaxed text-[#a09b8c]">
        Conte o que aconteceu. O jogo monta um relatório com o contexto
        técnico (versão, capítulo, cena, aparelho) pronto para colar onde
        você quiser — sem conteúdo do seu save e sem dados pessoais.
      </p>
      <fieldset className="mt-4">
        <legend className="text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]">
          CATEGORIA
        </legend>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Categoria do problema">
          {REPORT_CATEGORIES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={category === option}
              onClick={() => setCategory(option)}
              className={`min-h-11 px-3.5 py-2.5 text-sm font-semibold ${
                category === option
                  ? "border border-[#c8aa6e] bg-[#16263f] text-[#f0e6d2]"
                  : "border border-[#463714] text-[#a09b8c] hover:border-[#785a28]"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>
      <label
        htmlFor="report-description"
        className="mt-4 block text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]"
      >
        O QUE ACONTECEU?
      </label>
      <textarea
        id="report-description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
        maxLength={1000}
        placeholder="Ex.: toquei em dormir na poltrona e a tela ficou preta…"
        className="mt-2 w-full border border-[#785a28] bg-[#050d1a] px-4 py-3 font-story text-[16px] text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
      />
      {context.profileName && (
        <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm text-[#d8cfb8]">
          <input
            type="checkbox"
            checked={includeProfileName}
            onChange={(e) => setIncludeProfileName(e.target.checked)}
            className="h-5 w-5 accent-[#c8aa6e]"
          />
          Incluir meu nome de perfil ({context.profileName}) no relatório
        </label>
      )}
      <label
        htmlFor="report-text"
        className="mt-4 block text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]"
      >
        RELATÓRIO PRONTO PARA COLAR
      </label>
      <textarea
        id="report-text"
        readOnly
        value={reportText}
        rows={10}
        className="mt-2 w-full border border-[#463714] bg-[#0e1a2e] px-3.5 py-3 font-mono text-[12.5px] leading-relaxed text-[#d8cfb8] outline-none"
      />
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={async () => {
            const ok = await copyTextToClipboard(reportText);
            setCopied(ok);
            showToast(
              ok
                ? "Relatório copiado — cole onde quiser (WhatsApp, e-mail…). Obrigado por reportar!"
                : "Não consegui copiar automaticamente. Selecione o texto do relatório e copie manualmente.",
            );
          }}
          className="btn-play font-display flex flex-1 items-center justify-center gap-2 px-5 py-3.5 text-sm font-black tracking-[0.18em]"
        >
          {copied ? (
            <Check className="h-4 w-4" aria-hidden />
          ) : (
            <Copy className="h-4 w-4" aria-hidden />
          )}
          {copied ? "COPIADO" : "COPIAR RELATÓRIO"}
        </button>
        {canShare && (
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.share({
                  title: "Relatório de problema — A Maré que Sussurra",
                  text: reportText,
                });
              } catch {
                // Compartilhamento cancelado pelo jogador: nada a fazer.
              }
            }}
            className="btn-gold font-display flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold tracking-[0.18em]"
          >
            <Share2 className="h-4 w-4" aria-hidden /> COMPARTILHAR
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em]"
        >
          FECHAR
        </button>
      </div>
    </Modal>
  );
}

function SaveSlots({
  saves,
  mode,
  canSave,
  currentLocation,
  onSave,
  onLoad,
  onDelete,
}: {
  saves: SaveRow[];
  mode: "save" | "load";
  canSave: boolean;
  currentLocation: string | null;
  onSave: (slot: number, label: string | null) => void;
  onLoad: (row: SaveRow) => void;
  onDelete: (slot: number) => void;
}) {
  const slots = mode === "save" ? [1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
  const [labelDraft, setLabelDraft] = useState("");
  const [confirmSlot, setConfirmSlot] = useState<number | null>(null);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);
  return (
    <div className="grid gap-3">
      {mode === "save" && !canSave && (
        <p className="font-story text-[#a09b8c]">
          Comece uma partida para poder salvar.
        </p>
      )}
      {mode === "save" && canSave && (
        <div>
          <label
            htmlFor="save-label"
            className="text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]"
          >
            NOME DO SAVE (OPCIONAL)
          </label>
          <input
            id="save-label"
            {...FIELDS.saveGame.label}
            value={labelDraft}
            onChange={(e) => setLabelDraft(e.target.value)}
            placeholder={currentLocation ?? "Ex.: antes do farol"}
            className="mt-2 w-full border border-[#785a28] bg-[#050d1a] px-4 py-3 font-story text-lg text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
          />
          <p className="mt-1.5 text-xs text-[#a09b8c]">
            Seis espaços manuais por jogador, além do save automático — que
            nunca é apagado ao salvar manualmente.
          </p>
        </div>
      )}
      {slots.map((slot) => {
        const row = saves.find((sv) => sv.slot === slot);
        const chapter = row ? currentChapterFromState(stateFromRow(row)) : null;
        const chapterInfo = chapter ? CHAPTERS[chapter - 1] : null;
        const confirmingOverwrite = confirmSlot === slot;
        const confirmingDelete = confirmDeleteSlot === slot;
        return (
          <div
            key={slot}
            className="flex flex-wrap items-center gap-2.5 border border-[#463714] bg-[#0e1a2e] px-3 py-3 sm:gap-3 sm:px-4"
          >
            <span className="font-display flex h-10 w-10 shrink-0 rotate-45 items-center justify-center border border-[#785a28] text-sm font-black text-[#c8aa6e]">
              <span className="-rotate-45">{slot === 0 ? "A" : slot}</span>
            </span>
            <div className="min-w-[150px] flex-1">
              <p className="font-display break-words text-sm font-bold tracking-wider text-[#f0e6d2]">
                {slot === 0
                  ? "AUTOMÁTICO"
                  : row?.label
                    ? row.label.toUpperCase()
                    : `ESPAÇO ${slot}`}
                {row ? ` — ${row.locationLabel.toUpperCase()}` : " — VAZIO"}
              </p>
              <p className="break-words text-xs leading-relaxed text-[#a09b8c]">
                {row
                  ? `${chapterInfo ? `${chapterInfo.numeral} • ` : ""}${row.playerName} • Dia ${row.day}, ${formatClock(row.clockMinutes)} (${periodLabel(row.clockMinutes)}) • acordado há ${formatAwake(sleepState(row).awakeMinutes)} • Cansaço ${row.fatigue} • ${countLabel(row.clues.length, "pista", "pistas")} • salvo em ${formatSaveDate(row.updatedAt)}`
                  : "Nenhum progresso guardado aqui."}
              </p>
              {confirmingOverwrite && row && (
                <p role="alert" className="mt-1 text-xs font-semibold text-[#e0b4a8]">
                  Sobrescrever “{row.label ?? `Espaço ${slot}`}” ({row.locationLabel})?
                  O save atual deste espaço será substituído.
                </p>
              )}
              {confirmingDelete && row && (
                <p role="alert" className="mt-1 text-xs font-semibold text-[#e0b4a8]">
                  Apagar “{row.label ?? (slot === 0 ? "Automático" : `Espaço ${slot}`)}”
                  para sempre?
                </p>
              )}
            </div>
            {mode === "save" ? (
              confirmingOverwrite ? (
                <span className="flex shrink-0 flex-col gap-1.5">
                  <button
                    type="button"
                    aria-label={`Confirmar sobrescrever o espaço ${slot}`}
                    onClick={() => {
                      onSave(slot, labelDraft.trim() || null);
                      setConfirmSlot(null);
                    }}
                    className="btn-play font-display px-3.5 py-2.5 text-xs font-black tracking-[0.15em]"
                  >
                    CONFIRMAR
                  </button>
                  <button
                    type="button"
                    aria-label="Cancelar sobrescrever"
                    onClick={() => setConfirmSlot(null)}
                    className="btn-gold font-display px-3.5 py-2 text-xs font-bold tracking-[0.15em]"
                  >
                    CANCELAR
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!canSave}
                  aria-label={`Salvar no espaço ${slot}`}
                  onClick={() =>
                    row
                      ? setConfirmSlot(slot)
                      : onSave(slot, labelDraft.trim() || null)
                  }
                  className="btn-gold font-display shrink-0 px-3 py-2.5 text-xs font-bold tracking-[0.1em]"
                >
                  {row ? "SOBRESCREVER" : "SALVAR"}
                </button>
              )
            ) : confirmingDelete ? (
              <span className="flex shrink-0 flex-col gap-1.5">
                <button
                  type="button"
                  aria-label={`Confirmar apagar o save do espaço ${slot}`}
                  onClick={() => {
                    onDelete(slot);
                    setConfirmDeleteSlot(null);
                  }}
                  className="font-display border border-[#c0392b] bg-[#3d0f0f] px-3.5 py-2.5 text-xs font-black tracking-[0.15em] text-[#f0e6d2]"
                >
                  APAGAR
                </button>
                <button
                  type="button"
                  aria-label="Cancelar apagar save"
                  onClick={() => setConfirmDeleteSlot(null)}
                  className="btn-gold font-display px-3.5 py-2 text-xs font-bold tracking-[0.15em]"
                >
                  CANCELAR
                </button>
              </span>
            ) : (
              <>
                <button
                  type="button"
                  disabled={!row}
                  aria-label={`Carregar ${slot === 0 ? "save automático" : `espaço ${slot}`}`}
                  onClick={() => row && onLoad(row)}
                  className="btn-gold font-display shrink-0 px-3 py-2.5 text-xs font-bold tracking-[0.1em]"
                >
                  CARREGAR
                </button>
                {row && (
                  <button
                    type="button"
                    aria-label={`Apagar ${slot === 0 ? "save automático" : `espaço ${slot}`}`}
                    onClick={() => setConfirmDeleteSlot(slot)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c0392b] hover:border-[#c0392b]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

function DiaryModal({
  game,
  difficulty,
  achievements,
  rituals,
  endings,
  endingsMeta,
  onClose,
  onRitual,
}: {
  game: GameState;
  difficulty: Difficulty;
  achievements: string[];
  rituals: string[];
  endings: string[];
  endingsMeta: Record<string, string>;
  onClose: () => void;
  onRitual: (ritual: Ritual) => void;
}) {
  const level = hallucinationLevel(game, difficulty);
  const hour = game.clockMinutes / 60;
  const isNight = hour >= 22 || hour < 5;
  const sleep = sleepState(game);
  const stage = sleepStage(sleep.awakeMinutes);
  const ritualLock = (ritual: Ritual): string | null => {
    if (ritual.id === "cafe-forte") {
      if (sleep.cafeCount >= 3) {
        return "Café demais nesta vigília (3 doses): o coração dispara e o efeito acabou. Só dormir resolve — café nunca apaga a dívida.";
      }
      const cafeFreeAt = sleep.cafeLastAt + 4 * 60;
      if (absMinutes(game) < cafeFreeAt) {
        return `Outra dose só às ${formatClock(cafeFreeAt % 1440)} — café em sequência cobra dívida maior e rende cada vez menos.`;
      }
    }
    const missing = ritual.requiresItems.filter((i) => !game.items.includes(i));
    if (missing.length) {
      return `Falta: ${missing.map((i) => ITEMS[i] ?? i).join(", ")}`;
    }
    if (ritual.requiresClue && !game.clues.includes(ritual.requiresClue)) {
      return `Requer a pista: ${CLUES[ritual.requiresClue] ?? ritual.requiresClue}`;
    }
    if (ritual.requiresKnowledge && game.knowledge < ritual.requiresKnowledge) {
      return `Requer conhecimento ${ritual.requiresKnowledge}`;
    }
    if (ritual.nightOnly && !isNight) {
      return "Só à noite, das 22:00 às 05:00";
    }
    if (ritual.repeat === "uma-vez" && ritual.onceFlag && game.flags.includes(ritual.onceFlag)) {
      return "Já realizado nesta partida";
    }
    if (
      ritual.repeat === "dia" &&
      game.flags.includes(`ritual_${ritual.id}_dia_${game.day}`)
    ) {
      return "Já realizado hoje — tente amanhã";
    }
    return null;
  };

  return (
    <Modal title="Diário do investigador" onClose={onClose}>
      <div className="border border-[#c8aa6e]/60 bg-[#0e1a2e] px-4 py-3">
        <p className="font-display text-[10px] font-bold tracking-[0.25em] text-[#c8aa6e]">
          OBJETIVO ATUAL • MODO {difficultyInfo(difficulty).label.toUpperCase()}
          {game.flags.includes("ng_plus") ? " • NEW GAME+" : ""}
        </p>
        <p className="font-story mt-1 text-[16px] leading-relaxed text-[#f0e6d2]">
          {currentObjective(game)}
        </p>
        {game.flags.includes("ng_plus") && (
          <p className="font-story mt-1.5 text-[15px] italic leading-relaxed text-[#7fb5ad]">
            Eco do NG+: você já viu esta maré antes. As escolhas são novas —
            mas o diário, o Codex e a galeria lembram.
          </p>
        )}
      </div>
      {/* Relógio do jogo, grande e legível */}
      <div className="mt-3 flex items-center gap-4 border border-[#c8aa6e]/60 bg-[#0e1a2e] px-4 py-3.5">
        <AnalogClock clockMinutes={game.clockMinutes} size={64} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-4xl font-black leading-none tabular-nums text-[#f0e6d2]">
            {formatClock(game.clockMinutes)}
          </p>
          <p className="mt-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#c8aa6e]">
            DIA {game.day} • {periodLabel(game.clockMinutes).toUpperCase()}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#a09b8c]">
            <span className="inline-flex items-center gap-1">
              <Waves className="h-3.5 w-3.5" aria-hidden />
              {tideLabel(game.clockMinutes)} (muda às {nextTideChange(game.clockMinutes)})
            </span>
            <span className="inline-flex items-center gap-1">
              <Moon className="h-3.5 w-3.5" aria-hidden />
              {moonLabel(game.day)}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3 text-center">
        <div className="border border-[#463714] bg-[#0e1a2e] px-2 py-3">
          <BedDouble className="mx-auto h-5 w-5 text-[#c8aa6e]" aria-hidden />
          <p className="font-display mt-1 text-lg font-black">{game.fatigue}</p>
          <p className="text-[10px] tracking-[0.16em] text-[#a09b8c]">
            CANSAÇO • {HALLUCINATION_LABELS[level]?.toUpperCase()}
          </p>
        </div>
        <div className="border border-[#463714] bg-[#0e1a2e] px-2 py-3">
          <Brain className="mx-auto h-5 w-5 text-[#c8aa6e]" aria-hidden />
          <p className="font-display mt-1 text-lg font-black">{game.lucidity}</p>
          <p className="text-[10px] tracking-[0.16em] text-[#a09b8c]">CLAREZA</p>
        </div>
        <div className="border border-[#463714] bg-[#0e1a2e] px-2 py-3">
          <BookOpen className="mx-auto h-5 w-5 text-[#c8aa6e]" aria-hidden />
          <p className="font-display mt-1 text-lg font-black">{game.knowledge}</p>
          <p className="text-[9px] leading-snug tracking-[0.12em] text-[#a09b8c]">
            CONHECIMENTO
            <br />
            DÍVIDA DE SONO {game.sleepDebt}
          </p>
        </div>
      </div>

      <div
        className={`mt-3 border px-4 py-3 ${
          stage.index >= 4
            ? "border-[#7a2a1e] bg-[#1a0d14]"
            : stage.index >= 2
              ? "border-[#785a28] bg-[#0e1a2e]"
              : "border-[#463714] bg-[#0e1a2e]"
        }`}
        role="status"
        aria-label={`Vigília: acordado há ${formatAwake(sleep.awakeMinutes)}, estágio ${stage.label}, dívida de sono ${game.sleepDebt}`}
      >
        <p className="font-display flex flex-wrap items-center gap-x-2 text-sm font-black tracking-[0.14em] text-[#f0e6d2]">
          <BedDouble className="h-4 w-4 text-[#c8aa6e]" aria-hidden />
          ACORDADO HÁ {formatAwake(sleep.awakeMinutes).toUpperCase()} •{" "}
          {stage.label.toUpperCase()}
        </p>
        <p className="font-story mt-1 text-[15px] leading-relaxed text-[#a09b8c]">
          Dívida de sono {game.sleepDebt}. Sono completo pede 10h de vigília e
          tem recarga de 12h após acordar; sono curto, 8h e recarga de 8h;
          cochilo, 6h, um por 18h e com ressaca. Estágios: 18h cansaço, 24h
          sussurros, 48h figuras e desconfiança, 72h vozes e microssonos, 96h
          colapso iminente — aos 120h (5 dias), o final de loucura.
          {sleep.awakeMinutes >= 72 * 60 &&
            " Durma para se recuperar: ainda dá tempo, mas uma noite só não apaga a dívida."}
          {absMinutes(game) < sleep.groggyUntil &&
            " Você ainda está sob a ressaca do cochilo."}
        </p>
      </div>

      <h3 className="font-display mt-6 flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        <ScrollText className="h-4 w-4" aria-hidden /> PÁGINAS DO DIÁRIO DE
        TOBIAS
      </h3>
      {(() => {
        const foundHere = DIARY_PAGES.filter((page) =>
          game.items.includes(page.itemId),
        );
        return (
          <>
            <p className="font-story mt-2 text-[15px] italic leading-relaxed text-[#a09b8c]">
              Tobias espalhou o diário pela vila: 12 páginas escondidas nos
              capítulos I a VI. Vasculhar lugares com calma pode revelar uma —
              cada página vira registro permanente no Codex deste perfil, e as
              12 juntas abrem um lugar secreto no álbum. Nesta partida:{" "}
              {foundHere.length} de {DIARY_PAGES.length} páginas com você.
            </p>
            {foundHere.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {foundHere.map((page) => (
                  <li
                    key={page.nodeId}
                    className="border border-[#463714] bg-[#0e1a2e] px-3.5 py-2"
                  >
                    <p className="font-story text-[15px] text-[#d8cfb8]">
                      {page.title}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </>
        );
      })()}

      <h3 className="font-display mt-6 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        REPUTAÇÃO EM PORTO CINZENTO
      </h3>
      <div className="mt-3 grid gap-2.5">
        {(Object.keys(FACTIONS) as Faction[]).map((faction) => {
          const value = game.reputation[faction];
          return (
            <div key={faction} className="flex items-center gap-3">
              <span className="w-36 shrink-0 text-sm text-[#d8cfb8]">
                {FACTIONS[faction]}
              </span>
              <span
                className="relative h-2 flex-1 border border-[#463714] bg-[#050d1a]"
                aria-label={`Reputação com ${FACTIONS[faction]}: ${value}`}
              >
                <span className="absolute left-1/2 top-0 h-full w-px bg-[#785a28]" />
                <span
                  className="absolute top-0 h-full bg-[#c8aa6e]"
                  style={{
                    left: value < 0 ? `${50 + value * 10}%` : "50%",
                    width: `${Math.abs(value) * 10}%`,
                  }}
                />
              </span>
              <span className="font-display w-8 shrink-0 text-right text-sm font-black">
                {value > 0 ? `+${value}` : value}
              </span>
            </div>
          );
        })}
      </div>

      <h3 className="font-display mt-6 flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        <Users className="h-4 w-4" aria-hidden /> O QUE A VILA ANOTOU
      </h3>
      <p className="font-story mt-1.5 text-[15px] italic leading-relaxed text-[#a09b8c]">
        Favores, mentiras, promessas, confissões e rituais desta partida, na
        ordem em que a vila anotou. É isso que muda o que os moradores dizem
        e oferecem.
      </p>
      {(() => {
        const decisions = decisionEntries(game);
        const endingEntries = endings
          .map((id) => {
            const node = Object.values(NODES).find(
              (n) => n.ending?.id === id,
            );
            return node?.ending
              ? {
                  id,
                  title: node.ending.title,
                  chapter: endingChapter(id) ?? 1,
                  discoveredAt: endingsMeta[id],
                }
              : null;
          })
          .filter(Boolean) as {
          id: string;
          title: string;
          chapter: number;
          discoveredAt?: string;
        }[];
        if (decisions.length === 0 && endingEntries.length === 0) {
          return (
            <p className="font-story mt-2 text-[15px] italic text-[#a09b8c]">
              A vila ainda está formando opinião sobre você. Favores,
              mentiras e acordos aparecem aqui — e mudam o que os moradores
              dizem e oferecem.
            </p>
          );
        }
        return (
          <ul className="mt-2 space-y-2">
            {decisions.map((entry) => (
              <li
                key={entry.flag}
                className="border border-[#463714] bg-[#0e1a2e] px-3.5 py-2.5"
              >
                <p className="font-display text-[10px] font-bold tracking-[0.2em] text-[#0ac8b9]">
                  {entry.kind.toUpperCase()} • {entry.who.toUpperCase()} •
                  CAPÍTULO {CHAPTER_ROMAN[entry.chapter as ChapterNumber]}
                  {entry.when
                    ? ` • ${entry.when.toUpperCase()}`
                    : " • ANTES DESTA VERSÃO"}
                </p>
                <p className="font-story mt-1 text-[15px] leading-relaxed text-[#d8cfb8]">
                  {entry.text}
                </p>
              </li>
            ))}
            {endingEntries.map((entry) => (
              <li
                key={entry.id}
                className="border border-[#785a28] bg-[#0e1a2e] px-3.5 py-2.5"
              >
                <p className="font-display text-[10px] font-bold tracking-[0.2em] text-[#c8aa6e]">
                  FINAL OBTIDO NESTE PERFIL • CAPÍTULO{" "}
                  {CHAPTER_ROMAN[entry.chapter as ChapterNumber]}
                  {entry.discoveredAt
                    ? ` • ${new Date(entry.discoveredAt).toLocaleDateString("pt-BR")}`
                    : ""}
                </p>
                <p className="font-story mt-1 text-[15px] leading-relaxed text-[#d8cfb8]">
                  {entry.title}
                </p>
              </li>
            ))}
          </ul>
        );
      })()}

      <h3 className="font-display mt-6 flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        <Sparkles className="h-4 w-4" aria-hidden /> RITUAIS COM O INVENTÁRIO
      </h3>
      <p className="font-story mt-1.5 text-[15px] italic text-[#a09b8c]">
        Rituais usam itens da mochila e consomem tempo do relógio — agora são{" "}
        {formatClock(game.clockMinutes)} ({periodLabel(game.clockMinutes)}).
      </p>
      <div className="mt-3 grid gap-2.5">
        {RITUALS.map((ritual) => {
          const lock = ritualLock(ritual);
          return (
            <div
              key={ritual.id}
              className={`border px-3.5 py-3 ${lock ? "border-[#463714] bg-[#0a1428] opacity-80" : "border-[#785a28] bg-[#0e1a2e]"}`}
            >
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold tracking-wider text-[#f0e6d2]">
                    {ritual.name.toUpperCase()}
                    <span className="ml-2 align-middle text-[10px] font-semibold tracking-[0.14em] text-[#0ac8b9]">
                      +{formatDuration(ritual.minutes)} →{" "}
                      {formatClock((game.clockMinutes + ritual.minutes) % 1440)}
                    </span>
                    {rituals.includes(ritual.id) && (
                      <span className="ml-2 align-middle text-[10px] font-bold tracking-[0.14em] text-[#d7dde8]">
                        ✓ JÁ REALIZADO NESTE PERFIL
                      </span>
                    )}
                  </p>
                  <p className="font-story mt-1 text-[15px] leading-relaxed text-[#a09b8c]">
                    {ritual.description}
                  </p>
                  <p className="mt-1.5 flex flex-wrap gap-1.5">
                    {ritual.requiresItems.map((item) => {
                      const owned = game.items.includes(item);
                      const consumed = ritual.consumesItems?.includes(item);
                      return (
                        <span
                          key={item}
                          className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-semibold ${
                            owned
                              ? "border-[#0ac8b9]/60 text-[#7fb5ad]"
                              : "border-[#7a2a1e] text-[#e08a7a]"
                          }`}
                        >
                          {owned ? (
                            <KeyRound className="h-3 w-3" aria-hidden />
                          ) : (
                            <Lock className="h-3 w-3" aria-hidden />
                          )}
                          {ITEMS[item] ?? item}
                          {consumed ? " (consome)" : ""}
                        </span>
                      );
                    })}
                    {ritual.nightOnly && (
                      <span className="inline-flex items-center gap-1 border border-[#463714] px-2 py-0.5 text-[11px] font-semibold text-[#a09b8c]">
                        <Moon className="h-3 w-3" aria-hidden /> 22:00–05:00
                      </span>
                    )}
                  </p>
                  {lock && (
                    <p className="mt-1.5 text-xs font-semibold text-[#e0b4a8]">
                      {lock}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={!!lock}
                  aria-label={
                    lock
                      ? `Ritual ${ritual.name} indisponível: ${lock}`
                      : `Realizar o ritual ${ritual.name}`
                  }
                  onClick={() => onRitual(ritual)}
                  className="btn-gold font-display min-h-11 shrink-0 px-3.5 text-xs font-bold tracking-[0.14em]"
                >
                  REALIZAR
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <h3 className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
            ITENS
          </h3>
          {game.items.length === 0 ? (
            <p className="font-story mt-2 text-[#a09b8c]">Nenhum item ainda.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {game.items.map((item) => (
                <li key={item} className="flex items-center gap-2 border border-[#463714] bg-[#0e1a2e] px-3 py-2.5">
                  <KeyRound className="h-4 w-4 shrink-0 text-[#c8aa6e]" aria-hidden />
                  <span className="font-story text-[16px]">{ITEMS[item] ?? item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
            CONQUISTAS ({baseAchievementCount(achievements)}/{ACHIEVEMENTS.length})
          </h3>
          {baseAchievementCount(achievements) === 0 &&
          !hasPlatinum(achievements) ? (
            <p className="font-story mt-2 text-[#a09b8c]">
              Nenhuma conquista ainda. A maré observa.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {hasPlatinum(achievements) && (
                <li className="flex items-center gap-2.5 border border-[#d7dde8]/70 bg-[#16263f] px-3 py-2.5">
                  <PlatinumSeal size={28} />
                  <span className="font-story text-[16px]">
                    {PLATINUM_ACHIEVEMENT.title}
                    <span className="ml-2 text-[10px] font-bold tracking-[0.2em] text-[#d7dde8]">
                      PLATINA
                    </span>
                  </span>
                </li>
              )}
              {ACHIEVEMENTS.filter((a) => achievements.includes(a.id)).map((a) => (
                <li key={a.id} className="flex items-center gap-2 border border-[#463714] bg-[#0e1a2e] px-3 py-2.5">
                  <Trophy className="h-4 w-4 shrink-0 text-[#c8aa6e]" aria-hidden />
                  <span className="font-story text-[16px]">{a.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <h3 className="font-display mt-6 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        PISTAS DO DIÁRIO ({game.clues.length})
      </h3>
      {game.clues.length === 0 ? (
        <p className="font-story mt-2 text-[#a09b8c]">Nenhuma pista ainda.</p>
      ) : (
        <ul className="mt-2 space-y-2.5">
          {game.clues.map((clue) => (
            <li key={clue} className="border border-[#463714] bg-[#0e1a2e] px-3.5 py-3">
              <p className="font-display flex items-center gap-2 text-sm font-bold tracking-wider text-[#f0e6d2]">
                <ScrollText className="h-4 w-4 shrink-0 text-[#c8aa6e]" aria-hidden />
                {CLUES[clue] ?? clue}
              </p>
              {CLUE_DETAILS[clue] && (
                <p className="font-story mt-1 text-[15px] leading-relaxed text-[#a09b8c]">
                  {CLUE_DETAILS[clue]}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

function MenuScreen({
  profile,
  autosave,
  continuePlan,
  unlockedChapter,
  codexCount,
  endingsCount,
  achievementsCount,
  placesCount,
  loading,
  difficulty,
  muted,
  onToggleMute,
  onPlay,
  onContinue,
  onChapters,
  onAlbum,
  onCodex,
  onContos,
  onInterludio,
  interludioUnlocked,
  codexNewsCount,
  talesNewsCount,
  onFinais,
  onRotas,
  onNewGamePlus,
  onLoad,
  onSettings,
  gameFullscreen,
  onToggleGameFullscreen,
  onNews,
  newsUnseen,
  platinum,
  onPlatinum,
  onCredits,
  onProfiles,
  onPresentation,
}: {
  profile: ProfileRow | null;
  autosave: SaveRow | null;
  continuePlan: ContinuePlan | null;
  unlockedChapter: ChapterNumber;
  codexCount: number;
  endingsCount: number;
  achievementsCount: number;
  placesCount: number;
  loading: boolean;
  difficulty: Difficulty;
  muted: boolean;
  onToggleMute: () => void;
  onPlay: () => void;
  onContinue: () => void;
  onChapters: () => void;
  onAlbum: () => void;
  onCodex: () => void;
  onContos: () => void;
  onInterludio: () => void;
  interludioUnlocked: boolean;
  codexNewsCount: number;
  talesNewsCount: number;
  onFinais: () => void;
  onRotas: () => void;
  onNewGamePlus: (() => void) | null;
  onLoad: () => void;
  onSettings: () => void;
  /** v10.2: tela cheia do jogo já na tela principal. */
  gameFullscreen: boolean;
  onToggleGameFullscreen: () => void;
  onNews: () => void;
  newsUnseen: boolean;
  platinum: ReturnType<typeof platinumCounts>;
  onPlatinum: () => void;
  onCredits: () => void;
  onProfiles: () => void;
  onPresentation: () => void;
}) {
  return (
    <main>
      <section className="relative overflow-hidden">
        <InkImg
          eager
          src={SCENES.hero.src}
          small={SCENES.hero.srcSmall}
          alt={SCENES.hero.alt}
          className="h-46s min-h-[360px] w-full object-cover object-[68%_center] md-h-54s md:min-h-[420px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050d1a] via-[#050d1a]/35 to-[#091428]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050d1a]/80 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-6xl px-4 pb-5">
            <h1 className="font-display max-w-2xl text-[clamp(2rem,8vw,4rem)] font-black leading-[1.05] tracking-wide text-[#f0e6d2] drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]">
              A MARÉ QUE
              <br />
              SUSSURRA
            </h1>
            <p className="font-story mt-3 max-w-xl text-lg italic leading-snug text-[#d8cfb8] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              “Se a maré sussurrar seu nome, não responda.” Uma história de
              escolhas, relógio, sono e uma luz que gira para o lado errado.
            </p>
            {profile && (
              <div className="mt-4 flex flex-wrap items-stretch gap-3">
                <span className="flex w-full items-center gap-2.5 border border-[#c8aa6e]/60 bg-[#091428]/85 py-1.5 pl-1.5 pr-3.5 sm:w-auto">
                  <span className="font-display flex h-9 w-9 items-center justify-center rounded-full border border-[#c8aa6e] bg-[#16263f] text-base font-black text-[#c8aa6e]">
                    {profile.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[10px] tracking-[0.25em] text-[#a09b8c]">
                      BEM-VINDO DE VOLTA • MODO {difficultyInfo(difficulty).label.toUpperCase()}
                      {profile.ngPlus > 0 ? ` • NG+ ${profile.ngPlus}` : ""}
                    </span>
                    <span className="flex max-w-[240px] items-center gap-2 text-base font-semibold text-[#f0e6d2]">
                      <span className="truncate">{profile.displayName}</span>
                      {hasPlatinum(profile.achievements) && (
                        <PlatinumSeal size={24} />
                      )}
                    </span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={onProfiles}
                  className="btn-gold font-display flex-1 px-4 py-2.5 text-xs font-bold tracking-[0.18em] sm:flex-none"
                >
                  TROCAR JOGADOR
                </button>
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={muted ? "Ligar o som do jogo" : "Silenciar o som do jogo"}
                  aria-pressed={!muted}
                  className="btn-gold font-display flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold tracking-[0.18em] sm:flex-none"
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4" aria-hidden />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden />
                  )}
                  {muted ? "SOM: DESLIGADO" : "SOM: LIGADO"}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 px-4 pb-10 pt-2 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {/* Ação primária monumental: continuar quando há progresso,
              jogar quando ainda não há. A outra fica como secundária. */}
          {continuePlan ? (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={onContinue}
                className="btn-play pulse-glow flex min-h-[72px] flex-col items-center justify-center gap-0.5 px-4 py-3.5"
              >
                <span className="font-display flex flex-wrap items-center justify-center gap-x-2.5 text-center text-[16px] font-black tracking-[0.06em] min-[420px]:text-[18px] sm:text-2xl sm:tracking-[0.2em]">
                  <Play className="h-6 w-6 fill-current" aria-hidden />
                  CONTINUAR — CAPÍTULO {CHAPTER_ROMAN[continuePlan.chapter]}
                  {continuePlan.ngPlusLabel && (
                    <NgPlusSeal label={continuePlan.ngPlusLabel} />
                  )}
                </span>
                <span className="max-w-full truncate text-[13px] font-semibold text-[#d8f4f0]">
                  {loading ? "Consultando a maré…" : continuePlan.label}
                </span>
              </button>
              <button
                type="button"
                onClick={onPlay}
                className="btn-gold font-display flex min-h-[52px] items-center justify-center px-6 py-3 text-sm font-black tracking-[0.3em]"
              >
                {autosave || unlockedChapter > 1 ? "NOVO JOGO" : "JOGAR"}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={onPlay}
                className="btn-play pulse-glow font-display flex min-h-[76px] items-center justify-center gap-3 px-8 py-4 text-2xl font-black tracking-[0.35em]"
              >
                <Play className="h-6 w-6 fill-current" aria-hidden />
                {autosave || unlockedChapter > 1 ? "NOVO JOGO" : "JOGAR"}
              </button>
              <button
                type="button"
                disabled
                className="btn-gold flex min-h-[52px] flex-col items-center justify-center px-6 py-2.5"
              >
                <span className="font-display text-sm font-black tracking-[0.25em]">
                  CONTINUAR
                </span>
                <span className="mt-0.5 max-w-full truncate text-xs text-[#a09b8c]">
                  {loading
                    ? "Consultando a maré…"
                    : profile
                      ? `Nenhum progresso salvo para ${profile.displayName} ainda`
                      : "Nenhum progresso salvo ainda"}
                </span>
              </button>
            </div>
          )}

          <h2 className="font-display mt-7 flex items-center gap-3 text-[11px] font-black tracking-[0.3em] text-[#c8aa6e]">
            HISTÓRIA
            <span aria-hidden className="h-px flex-1 bg-[#463714]" />
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
            <MenuButton tile icon={MapIcon} label="Capítulos" sub="Sete capítulos, em ordem" onClick={onChapters} />
            <MenuButton
              tile
              icon={ScrollText}
              label="A Carta de Tobias"
              sub={interludioUnlocked ? "Interlúdio jogável: a última noite dele" : "Interlúdio — conclua o Capítulo I"}
              onClick={onInterludio}
            />
            <MenuButton
              tile
              icon={ScrollText}
              label="Contos da Vila"
              sub="Histórias curtas dos moradores"
              dot={talesNewsCount > 0}
              ariaLabel={
                talesNewsCount > 0
                  ? talesNewsCount === 1 ? "Contos da Vila — 1 conto novo desbloqueado" : `Contos da Vila — ${talesNewsCount} contos novos desbloqueados`
                  : "Contos da Vila"
              }
              onClick={onContos}
            />
            {onNewGamePlus && (
              <MenuButton
                tile
                icon={RotateCcw}
                label="New Game+"
                sub="Recomeçar mantendo Codex, álbum e galeria"
                onClick={onNewGamePlus}
              />
            )}
          </div>

          <h2 className="font-display mt-7 flex items-center gap-3 text-[11px] font-black tracking-[0.3em] text-[#c8aa6e]">
            COLEÇÃO
            <span aria-hidden className="h-px flex-1 bg-[#463714]" />
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
            <MenuButton
              tile
              icon={Images}
              label="Álbum e Mapa"
              sub={`${placesCount} de ${PLACES.length} lugares visitados`}
              onClick={onAlbum}
            />
            <MenuButton
              tile
              icon={BookOpen}
              label="Codex"
              sub={`${codexCount} de ${CODEX.length} registros`}
              dot={codexNewsCount > 0}
              ariaLabel={
                codexNewsCount > 0
                  ? codexNewsCount === 1 ? "Codex — 1 registro novo não visto" : `Codex — ${codexNewsCount} registros novos não vistos`
                  : "Codex"
              }
              onClick={onCodex}
            />
            <MenuButton
              tile
              icon={Trophy}
              label="Finais"
              sub={`Galeria: ${endingsCount} de ${TOTAL_ENDINGS} descobertos`}
              onClick={onFinais}
            />
            <MenuButton
              tile
              icon={Trophy}
              label="Rumo à platina"
              sub={
                platinum.platinumUnlocked
                  ? "A Vigília Completa conquistada"
                  : `${platinum.percent}% do caminho • ${platinum.total} de ${platinum.totalMax}`
              }
              badge={platinum.platinumUnlocked ? "PLATINA" : undefined}
              ariaLabel={
                platinum.platinumUnlocked
                  ? "Rumo à platina — A Vigília Completa conquistada"
                  : `Rumo à platina — ${platinum.percent}% concluído`
              }
              onClick={onPlatinum}
            />
            <MenuButton tile icon={Route} label="Crônica da Maré" sub="Rotas, decisões e consequências" onClick={onRotas} />
          </div>

          <h2 className="font-display mt-7 flex items-center gap-3 text-[11px] font-black tracking-[0.3em] text-[#c8aa6e]">
            JOGO
            <span aria-hidden className="h-px flex-1 bg-[#463714]" />
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
            <MenuButton
              tile
              icon={Users}
              label="Jogadores"
              sub={profile ? `Jogando como ${profile.displayName}` : "Perfis e saves"}
              onClick={onProfiles}
            />
            <MenuButton tile icon={FolderOpen} label="Carregar" sub="Saves deste jogador" onClick={onLoad} />
            <MenuButton tile icon={SettingsIcon} label="Configurações" sub="Texto, som, saves" onClick={onSettings} />
            {/* v10.2: tela cheia já na tela principal, ao lado das
                Configurações e no mesmo padrão dos outros tiles. */}
            <MenuButton
              tile
              icon={gameFullscreen ? Minimize2 : Maximize2}
              label={gameFullscreen ? "Sair da tela cheia" : "Tela cheia"}
              sub={gameFullscreen ? "Voltar ao tamanho normal" : "O jogo ocupando a tela toda"}
              ariaLabel={gameFullscreen ? "Sair da tela cheia do jogo" : "Entrar em tela cheia do jogo"}
              onClick={onToggleGameFullscreen}
            />
            <MenuButton
              tile
              icon={History}
              label="Novidades"
              sub="Histórico de atualizações"
              badge={newsUnseen ? "NOVO" : undefined}
              ariaLabel={
                newsUnseen
                  ? "Novidades — há atualizações não lidas"
                  : "Novidades"
              }
              onClick={onNews}
            />
            <MenuButton tile icon={Sparkles} label="Créditos" sub="História, arte e o criador" onClick={onCredits} />
            <MenuButton tile icon={Eye} label="Apresentação" sub="A porta de entrada de Porto Cinzento" onClick={onPresentation} />
          </div>

          <details className="menu-howto gold-frame mt-7 bg-[#0a1428] p-5">
            <summary className="font-display flex min-h-11 items-center gap-2 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
              <Waves className="h-4 w-4" aria-hidden /> COMO JOGAR
              <span aria-hidden className="ml-auto text-base leading-none">+</span>
            </summary>
            <div className="font-story mt-3 grid gap-3 text-[16px] leading-relaxed text-[#d8cfb8] sm:grid-cols-3">
              <p>
                <strong className="text-[#f0e6d2]">Cada ação tem seu tempo.</strong>{" "}
                Conversar sobre o clima leva 5 minutos; ler um texto antigo,
                20; catalogar registros, uma hora. O botão mostra a duração e
                o horário em que você termina — e NPCs têm horários próprios.
                Na cena ficam só a barra de estado (toque para ver o detalhe)
                e a Pausa: som, diário, histórico, mapa e modo imersivo
                vivem no menu de Pausa.
              </p>
              <p>
                <strong className="text-[#f0e6d2]">Durma com juízo.</strong>{" "}
                Dormir não é botão livre: sono completo pede cansaço real e
                tem recarga; cochilo é curto, raro e deixa ressaca. Ficar
                acordado escala por estágios — sussurros, figuras, vozes,
                microssonos — e aos 120h (5 dias) vem o final de loucura.
              </p>
              <p>
                <strong className="text-[#f0e6d2]">Rituais e memória.</strong>{" "}
                Use itens do inventário em rituais pelo diário — e cuidado: a
                vila lembra de cada favor e de cada mentira. São 17
                desfechos de capítulo (Capítulos I a V, cada um liberando o
                seguinte), 6 finais definitivos da história — incluindo o
                especial de loucura das 120h — e segredos que a galeria só
                mostra como silhueta, além de um álbum de lugares visitados. E escolha feita não tem volta: a Crônica da Maré mostra o caminho percorrido, mas não desfaz decisões — seus saves são a única rede.
              </p>
            </div>
          </details>
        </div>

        <aside className="min-w-0 space-y-4">
          <div className="gold-frame bg-[#0a1428] p-5">
            <h2 className="font-display flex items-center gap-2 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
              <span className="min-w-0 truncate">
                {profile ? `PROGRESSO DE ${profile.displayName.toUpperCase()}` : "SEU PROGRESSO"}
              </span>
              {profile && hasPlatinum(profile.achievements) && (
                <PlatinumSeal size={26} />
              )}
            </h2>
            <dl className="mt-4 grid grid-cols-4 gap-2 text-center">
              <div>
                <dd className="font-display text-2xl font-black">
                  {endingsCount}
                  <span className="text-sm text-[#a09b8c]">/{TOTAL_ENDINGS}</span>
                </dd>
                <dt className="mt-1 block text-[10px] tracking-[0.18em] text-[#a09b8c]">FINAIS</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-black">
                  {codexCount}
                  <span className="text-sm text-[#a09b8c]">/{CODEX.length}</span>
                </dd>
                <dt className="mt-1 block text-[10px] tracking-[0.18em] text-[#a09b8c]">CODEX</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-black">
                  {achievementsCount}
                  <span className="text-sm text-[#a09b8c]">/{ACHIEVEMENTS.length}</span>
                </dd>
                <dt className="mt-1 block whitespace-nowrap text-[9px] tracking-[0.1em] text-[#a09b8c]">CONQUISTAS</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-black">{1 + endingsCount}</dd>
                <dt className="mt-1 block text-[10px] tracking-[0.18em] text-[#a09b8c]">NÍVEL</dt>
              </div>
            </dl>
            <div className="mt-4 h-2 border border-[#463714] bg-[#050d1a]">
              <div
                className="h-full bg-gradient-to-r from-[#785a28] to-[#c8aa6e] transition-all"
                style={{
                  width: `${platinum.percent}%`,
                }}
              />
            </div>
            <p className="font-story mt-2 text-center text-sm italic text-[#a09b8c]">
              {platinum.platinumUnlocked
                ? "A Vigília Completa: você vigiou todas as noites."
                : endingsCount === 0
                  ? `A maré ainda não sabe seu nome. Rumo à platina: ${platinum.percent}%.`
                  : endingsCount >= TOTAL_ENDINGS
                    ? `Você viu todos os finais. Rumo à platina: ${platinum.percent}%.`
                    : `A maré começou a sussurrar. Rumo à platina: ${platinum.percent}%.`}
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}

function ProfilesScreen({
  profiles,
  activeProfileId,
  loading,
  onSelect,
  onCreated,
  onDelete,
  onBack,
  invalidate,
  showToast,
  settings,
  onImported,
}: {
  profiles: ProfileRow[];
  activeProfileId: number | null;
  loading: boolean;
  onSelect: (profileId: number) => void;
  onCreated: (profileId: number) => void;
  onDelete: (profile: ProfileRow) => void;
  onBack: () => void;
  invalidate: () => void;
  showToast: (message: string) => void;
  settings: Settings;
  onImported: (profileId: number) => void;
}) {
  const [newName, setNewName] = useState("");
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>("mare");
  const [nameError, setNameError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [exportTarget, setExportTarget] = useState<ProfileRow | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [selectingId, setSelectingId] = useState<number | null>(null);
  const atLimit = profiles.length >= 8;
  const nameTaken = (name: string, exceptId?: number) =>
    profiles.some(
      (profile) =>
        profile.id !== exceptId &&
        profile.displayName.trim().toLowerCase() === name.trim().toLowerCase(),
    );

  const createProfile = async () => {
    if (creating) return;
    const displayName = newName.trim();
    if (!displayName) {
      setNameError("Escreva um nome para o novo jogador.");
      return;
    }
    if (atLimit) {
      setNameError("Limite de 8 perfis atingido. Apague um perfil antigo para criar outro.");
      return;
    }
    if (nameTaken(displayName)) {
      setNameError(`Já existe um jogador chamado “${displayName}”. Escolha outro nome para não misturar os saves.`);
      return;
    }
    setNameError(null);
    setCreating(true);
    try {
      const result = await api.createProfile({ displayName, difficulty: newDifficulty });
      setNewName("");
      onCreated(result.profileId);
    } catch (error) {
      setNameError(
        error instanceof Error ? error.message : "Não foi possível criar o perfil.",
      );
    } finally {
      setCreating(false);
    }
  };

  const selectProfile = async (profileId: number) => {
    if (selectingId !== null) return;
    setSelectingId(profileId);
    try {
      await api.selectProfile({ profileId });
      onSelect(profileId);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Não foi possível trocar de jogador.",
      );
    } finally {
      setSelectingId(null);
    }
  };

  const renameProfile = async (profileId: number) => {
    const displayName = editDraft.trim();
    if (!displayName) {
      showToast("O nome não pode ficar vazio.");
      return;
    }
    if (nameTaken(displayName, profileId)) {
      showToast(`Já existe um jogador chamado “${displayName}”. Escolha outro nome.`);
      return;
    }
    try {
      await api.renameProfile({ profileId, displayName });
      setEditingId(null);
      invalidate();
      showToast(`Nome atualizado para ${displayName}.`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Não foi possível renomear.",
      );
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 pb-12 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-black tracking-wide">JOGADORES</h1>
        <button
          type="button"
          onClick={onBack}
          className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.2em]"
        >
          VOLTAR AO MENU
        </button>
      </div>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Cada jogador tem um perfil próprio neste aparelho, com nome
        personalizado, saves, Codex, finais e conquistas separados. Escolha quem
        vai encarar a maré — ou crie um novo perfil para jogar a qualquer
        momento, sem misturar o progresso de ninguém.
      </p>

      {loading ? (
        <p className="font-story mt-8 text-[#a09b8c]">Consultando a maré…</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {profiles.map((profile) => {
            const autosave = profile.saves.find((s) => s.slot === 0) ?? null;
            const isActive = profile.id === activeProfileId;
            return (
              <article
                key={profile.id}
                className={`gold-frame bg-[#0a1428] p-5 ${isActive ? "outline outline-1 outline-[#0ac8b9]" : ""}`}
              >
                <div className="flex items-start gap-3.5">
                  <span className="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#c8aa6e] bg-[#16263f] text-2xl font-black text-[#c8aa6e]">
                    {profile.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    {editingId === profile.id ? (
                      <div className="flex gap-2">
                        <input
                          aria-label="Novo nome do jogador"
                          {...FIELDS.renameProfile.displayName}
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") void renameProfile(profile.id);
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          className="min-w-0 flex-1 border border-[#785a28] bg-[#050d1a] px-3 py-2 font-story text-lg text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
                        />
                        <button
                          type="button"
                          onClick={() => void renameProfile(profile.id)}
                          className="btn-gold font-display shrink-0 px-3 py-2 text-xs font-bold tracking-[0.15em]"
                        >
                          SALVAR
                        </button>
                        <button
                          type="button"
                          aria-label="Cancelar renomear"
                          onClick={() => setEditingId(null)}
                          className="btn-gold font-display shrink-0 px-3 py-2 text-xs font-bold tracking-[0.15em]"
                        >
                          CANCELAR
                        </button>
                      </div>
                    ) : (
                      <h2 className="font-display flex flex-wrap items-center gap-2 break-words text-xl font-black leading-tight">
                        <span>{profile.displayName}</span>
                        {hasPlatinum(profile.achievements) && (
                          <PlatinumSeal size={28} />
                        )}
                        {isActive && (
                          <span className="ml-2 align-middle text-[10px] font-bold tracking-[0.25em] text-[#0ac8b9]">
                            JOGANDO AGORA
                          </span>
                        )}
                      </h2>
                    )}
                    <p className="mt-1 text-xs tracking-wider text-[#a09b8c]">
                      NÍVEL {1 + profile.endings.length} • FINAIS{" "}
                      {profile.endings.length}/{TOTAL_ENDINGS} • CODEX{" "}
                      {profile.codex.length}/{CODEX.length} • CONQUISTAS{" "}
                      {baseAchievementCount(profile.achievements)}/{ACHIEVEMENTS.length}
                      {hasPlatinum(profile.achievements) ? " • PLATINA" : ""} •
                      MODO {difficultyInfo(profile.difficulty).label.toUpperCase()}
                      {profile.ngPlus > 0 ? ` • NG+ ${profile.ngPlus}` : ""}
                    </p>
                    <p className="font-story mt-1.5 text-[15px] italic text-[#a09b8c]">
                      {autosave
                        ? `Parou em ${autosave.locationLabel} — Dia ${autosave.day}, ${formatClock(autosave.clockMinutes)}`
                        : "Ainda não começou a história."}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    disabled={selectingId !== null}
                    onClick={() => void selectProfile(profile.id)}
                    aria-label={`Jogar como ${profile.displayName}`}
                    className="btn-play font-display flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-black tracking-[0.2em]"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden />
                    JOGAR COMO {profile.displayName.toUpperCase()}
                  </button>
                  <button
                    type="button"
                    aria-label={`Exportar o perfil de ${profile.displayName} (backup portátil)`}
                    onClick={() => setExportTarget(profile)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c8aa6e] hover:border-[#c8aa6e]"
                  >
                    <Download className="h-4 w-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={`Renomear ${profile.displayName}`}
                    onClick={() => {
                      setEditingId(profile.id);
                      setEditDraft(profile.displayName);
                    }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c8aa6e] hover:border-[#c8aa6e]"
                  >
                    <Pencil className="h-4 w-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={`Apagar o perfil de ${profile.displayName}`}
                    onClick={() => onDelete(profile)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c0392b] hover:border-[#c0392b]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="gold-frame mt-6 bg-[#0a1428] p-5">
        <h2 className="font-display flex items-center gap-2 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
          <UserPlus className="h-4 w-4" aria-hidden /> NOVO JOGADOR
        </h2>
        <p className="font-story mt-2 text-[16px] text-[#a09b8c]">
          {profiles.length === 0
            ? "Crie seu perfil para começar: seu nome aparece na apresentação e no menu, e seus saves ficam guardados só para você. Você não está preso aqui — dá para voltar ao menu principal pelo botão acima ou pela navegação do topo."
            : "Outra pessoa quer jogar? Crie um perfil separado — o progresso de cada jogador fica guardado no seu próprio nome."}
        </p>
        <fieldset className="mt-4">
          <legend className="text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]">
            DIFICULDADE DO NOVO JOGADOR
          </legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {(Object.keys(DIFFICULTY_INFO) as Difficulty[]).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={newDifficulty === mode}
                onClick={() => setNewDifficulty(mode)}
                className={`border p-3 text-left ${
                  newDifficulty === mode
                    ? "border-[#c8aa6e] bg-[#16263f]"
                    : "border-[#463714] bg-[#0e1a2e] hover:border-[#785a28]"
                }`}
              >
                <span className="font-display block text-sm font-black tracking-[0.18em] text-[#f0e6d2]">
                  {difficultyInfo(mode).label.toUpperCase()}
                  {newDifficulty === mode ? " ✓" : ""}
                </span>
                <span className="font-story mt-1 block text-[14px] leading-snug text-[#a09b8c]">
                  {difficultyInfo(mode).description}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-[#a09b8c]">
            Dá para mudar depois nas configurações, sem apagar progresso.
          </p>
        </fieldset>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="new-profile-name" className="sr-only">
              Nome do novo jogador
            </label>
            <input
              id="new-profile-name"
              {...FIELDS.createProfile.displayName}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void createProfile();
              }}
              placeholder="Nome do jogador"
              className="w-full border border-[#785a28] bg-[#050d1a] px-4 py-3 font-story text-lg text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
            />
            {nameError && (
              <p role="alert" className="mt-2 text-sm text-[#e0b4a8]">
                {nameError}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={creating || atLimit}
            onClick={() => void createProfile()}
            className="btn-play font-display flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-black tracking-[0.22em] disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" aria-hidden /> CRIAR PERFIL
          </button>
        </div>
        <p className="mt-3 text-xs text-[#a09b8c]">
          {atLimit
            ? "Limite de 8 perfis atingido neste aparelho. Apague um perfil antigo acima para criar outro — os demais jogadores não são afetados."
            : "Até 8 perfis neste aparelho. Nenhum número de telefone é pedido: o perfil vive dentro do jogo."}
        </p>
      </section>

      <ImportProfileSection
        profiles={profiles}
        onImported={onImported}
        showToast={showToast}
      />

      {exportTarget && (
        <ExportProfileModal
          profile={exportTarget}
          settings={settings}
          onClose={() => setExportTarget(null)}
          showToast={showToast}
        />
      )}
    </main>
  );
}

// v9.8 — Exportar perfil: arquivo de backup (.json) ou código de
// transferência copiável, com o perfil completo (progresso, conquistas,
// galeria, Codex, álbum, saves e configurações) e soma de verificação.
function ExportProfileModal({
  profile,
  settings,
  onClose,
  showToast,
}: {
  profile: ProfileRow;
  settings: Settings;
  onClose: () => void;
  showToast: (message: string) => void;
}) {
  const bundle = useMemo(
    () => buildProfileBundle(profile, settings),
    [profile, settings],
  );
  const transferCode = useMemo(() => bundleToTransferCode(bundle), [bundle]);
  const [copied, setCopied] = useState(false);
  const slug =
    profile.displayName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "jogador";
  return (
    <Modal title={`Exportar perfil — ${profile.displayName}`} onClose={onClose}>
      <p className="font-story text-[16px] leading-relaxed text-[#d8cfb8]">
        Backup completo de <strong>{profile.displayName}</strong>: progresso,
        conquistas, galeria de finais, Codex, álbum, saves (automático e
        manuais) e as configurações deste aparelho — com soma de verificação
        para detectar arquivo corrompido. Guarde o arquivo ou o código para
        trocar de celular sem perder nada, nem a platina.
      </p>
      <p className="mt-2 text-xs tracking-wider text-[#a09b8c]">
        FINAIS {profile.endings.length}/{TOTAL_ENDINGS} • CODEX{" "}
        {profile.codex.length}/{CODEX.length} • CONQUISTAS{" "}
        {baseAchievementCount(profile.achievements)}/{ACHIEVEMENTS.length}
        {hasPlatinum(profile.achievements) ? " • PLATINA" : ""} •{" "}
        {profile.saves.length} SAVE(S)
      </p>
      <div className="mt-5 grid gap-2.5">
        <button
          type="button"
          onClick={() => {
            const ok = downloadTextFile(
              `a-mare-que-sussurra-perfil-${slug}.json`,
              JSON.stringify(bundle, null, 2),
            );
            showToast(
              ok
                ? `Arquivo de backup de ${profile.displayName} gerado. Guarde-o em lugar seguro.`
                : "Não consegui baixar o arquivo neste aparelho. Use o código de transferência abaixo.",
            );
          }}
          className="btn-play font-display flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-black tracking-[0.18em]"
        >
          <Download className="h-4 w-4" aria-hidden /> BAIXAR ARQUIVO DE
          BACKUP
        </button>
        <label
          htmlFor="transfer-code"
          className="mt-2 block text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]"
        >
          OU COPIE O CÓDIGO DE TRANSFERÊNCIA
        </label>
        <textarea
          id="transfer-code"
          readOnly
          value={transferCode}
          rows={4}
          className="w-full border border-[#463714] bg-[#0e1a2e] px-3.5 py-3 font-mono text-[11px] leading-relaxed text-[#d8cfb8] outline-none"
        />
        <button
          type="button"
          onClick={async () => {
            const ok = await copyTextToClipboard(transferCode);
            setCopied(ok);
            showToast(
              ok
                ? "Código de transferência copiado. Cole na tela de jogadores do outro aparelho, em “Importar perfil”."
                : "Não consegui copiar automaticamente. Selecione o código acima e copie manualmente.",
            );
          }}
          className="btn-gold font-display flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold tracking-[0.18em]"
        >
          {copied ? (
            <Check className="h-4 w-4" aria-hidden />
          ) : (
            <Copy className="h-4 w-4" aria-hidden />
          )}
          {copied ? "CÓDIGO COPIADO" : "COPIAR CÓDIGO"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="btn-gold font-display px-5 py-3 text-sm font-bold tracking-[0.2em]"
        >
          FECHAR
        </button>
      </div>
    </Modal>
  );
}

// v9.8 — Importar perfil: aceita arquivo ou código colado, valida
// estritamente (formato, versão, checksum, limites), mostra prévia e só
// grava depois da confirmação explícita — criar novo perfil (teto de 8)
// ou substituir um existente escolhido. Nunca sobrescreve em silêncio.
function ImportProfileSection({
  profiles,
  onImported,
  showToast,
}: {
  profiles: ProfileRow[];
  onImported: (profileId: number) => void;
  showToast: (message: string) => void;
}) {
  const [pastedCode, setPastedCode] = useState("");
  const [bundle, setBundle] = useState<ProfileBundle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"novo" | "substituir">("novo");
  const [replaceId, setReplaceId] = useState<number | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [applySettings, setApplySettings] = useState(false);
  const [importing, setImporting] = useState(false);
  const atLimit = profiles.length >= 8;

  const readBackup = (text: string) => {
    const result = parseProfileBundle(text);
    if (!result.ok) {
      setBundle(null);
      setError(result.error);
      return;
    }
    setError(null);
    setBundle(result.bundle);
    setNameDraft(result.bundle.profile.displayName);
    const sameName = profiles.find(
      (profile) =>
        profile.displayName.trim().toLowerCase() ===
        result.bundle.profile.displayName.trim().toLowerCase(),
    );
    if (sameName) {
      setMode("substituir");
      setReplaceId(sameName.id);
    } else if (atLimit) {
      setMode("substituir");
      setReplaceId(profiles[0]?.id ?? null);
    } else {
      setMode("novo");
      setReplaceId(null);
    }
  };

  const confirmImport = async () => {
    if (!bundle || importing) return;
    const displayName = nameDraft.trim();
    if (!displayName) {
      setError("Escreva o nome que o perfil importado terá neste aparelho.");
      return;
    }
    if (mode === "novo" && atLimit) {
      setError(
        "Limite de 8 perfis atingido neste aparelho. Apague um perfil antigo ou escolha substituir um existente — nada foi importado.",
      );
      return;
    }
    if (mode === "substituir" && replaceId === null) {
      setError("Escolha qual perfil existente será substituído.");
      return;
    }
    setImporting(true);
    setError(null);
    try {
      const result = await api.importProfile({
        bundle,
        mode,
        replaceProfileId: mode === "substituir" ? replaceId : null,
        displayName,
        applySettings,
      });
      showToast(
        `Perfil de ${displayName} importado com sucesso. Bem-vindo de volta a Porto Cinzento!`,
      );
      onImported(result.profileId);
    } catch (importError) {
      setError(
        importError instanceof Error
          ? importError.message
          : "Não foi possível importar o perfil. Nenhum perfil foi alterado.",
      );
    } finally {
      setImporting(false);
    }
  };

  const previewPlatinum = bundle
    ? platinumCounts({
        achievements: bundle.progress.achievements,
        endings: bundle.progress.endings,
        codex: bundle.progress.codex,
        places: bundle.progress.places.map(
          (entry) => parsePlaceEntry(entry).id,
        ),
        rituals: bundle.progress.rituals,
      })
    : null;
  const previewChapter = bundle
    ? chapterFromBundle(bundle)
    : null;
  const replaceTarget =
    profiles.find((profile) => profile.id === replaceId) ?? null;
  const nameTaken =
    bundle !== null &&
    profiles.some(
      (profile) =>
        profile.id !== (mode === "substituir" ? replaceId : null) &&
        profile.displayName.trim().toLowerCase() ===
          nameDraft.trim().toLowerCase(),
    );

  return (
    <section className="gold-frame mt-6 bg-[#0a1428] p-5">
      <h2 className="font-display flex items-center gap-2 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
        <Upload className="h-4 w-4" aria-hidden /> IMPORTAR PERFIL
      </h2>
      <p className="font-story mt-2 text-[16px] leading-relaxed text-[#a09b8c]">
        Trocou de celular ou quer restaurar um backup? Escolha o arquivo
        exportado ou cole o código de transferência. Você vê uma prévia e
        confirma antes de qualquer gravação — nada é sobrescrito em
        silêncio.
      </p>
      <div className="mt-4 grid gap-3">
        <div>
          <label
            htmlFor="import-file"
            className="text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]"
          >
            ARQUIVO DE BACKUP (.JSON)
          </label>
          <input
            id="import-file"
            type="file"
            accept=".json,application/json,text/plain"
            aria-label="Escolher arquivo de backup do perfil"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              if (file.size > MAX_BUNDLE_TEXT_BYTES) {
                setBundle(null);
                setError(
                  "Este arquivo é grande demais para ser um perfil do jogo (limite de 2 MB). Confira se escolheu o arquivo certo — nenhum perfil foi alterado.",
                );
                return;
              }
              try {
                readBackup(await file.text());
              } catch {
                setBundle(null);
                setError(
                  "Não consegui ler este arquivo. Tente de novo ou use o código de transferência — nenhum perfil foi alterado.",
                );
              }
            }}
            className="mt-2 w-full border border-[#463714] bg-[#0e1a2e] px-3.5 py-3 text-sm text-[#d8cfb8] file:mr-3 file:border file:border-[#785a28] file:bg-[#16263f] file:px-3 file:py-1.5 file:font-display file:text-xs file:font-bold file:tracking-[0.15em] file:text-[#f0e6d2]"
          />
        </div>
        <div>
          <label
            htmlFor="import-code"
            className="text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]"
          >
            OU COLE O CÓDIGO DE TRANSFERÊNCIA
          </label>
          <textarea
            id="import-code"
            value={pastedCode}
            onChange={(e) => setPastedCode(e.target.value)}
            rows={3}
            placeholder="MARE1.…"
            className="mt-2 w-full border border-[#785a28] bg-[#050d1a] px-4 py-3 font-mono text-[12px] text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
          />
          <button
            type="button"
            onClick={() => readBackup(pastedCode)}
            className="btn-gold font-display mt-2 flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold tracking-[0.18em]"
          >
            <Upload className="h-4 w-4" aria-hidden /> LER BACKUP
          </button>
        </div>
        {error && (
          <p role="alert" className="text-sm leading-relaxed text-[#e0b4a8]">
            {error}
          </p>
        )}
        {bundle && previewPlatinum && previewChapter && (
          <div className="border border-[#0ac8b9]/50 bg-[#0e1a2e] p-4">
            <h3 className="font-display text-xs font-black tracking-[0.25em] text-[#0ac8b9]">
              PRÉVIA DO BACKUP
            </h3>
            <p className="font-story mt-2 text-[16px] leading-relaxed text-[#d8cfb8]">
              <strong className="text-[#f0e6d2]">
                {bundle.profile.displayName}
              </strong>{" "}
              • modo {difficultyInfo(bundle.profile.difficulty).label}
              {bundle.profile.ngPlus > 0
                ? ` • NG+ ${bundle.profile.ngPlus}`
                : ""}{" "}
              • capítulos até o {CHAPTER_ROMAN[previewChapter]} • finais{" "}
              {bundle.progress.endings.length}/{TOTAL_ENDINGS} • Codex{" "}
              {bundle.progress.codex.length}/{CODEX.length} • conquistas{" "}
              {baseAchievementCount(bundle.progress.achievements)}/
              {ACHIEVEMENTS.length}
              {hasPlatinum(bundle.progress.achievements)
                ? " • PLATINA"
                : ` • rumo à platina: ${previewPlatinum.percent}%`}{" "}
              • {countLabel(bundle.saves.length, "save incluído", "saves incluídos")}
            </p>
            <p className="mt-1 text-xs text-[#a09b8c]">
              Backup gerado em{" "}
              {new Date(bundle.exportedAt).toLocaleString("pt-BR")} (versão{" "}
              {bundle.gameVersion} do jogo). Soma de verificação conferida.
            </p>
            <div className="mt-4 grid gap-2.5">
              <label className="flex cursor-pointer items-start gap-2.5 text-[15px] text-[#d8cfb8]">
                <input
                  type="radio"
                  name="import-mode"
                  checked={mode === "novo"}
                  onChange={() => setMode("novo")}
                  className="mt-1 h-5 w-5 accent-[#c8aa6e]"
                />
                <span>
                  Criar um <strong>novo perfil</strong> com este backup
                  {atLimit
                    ? " — indisponível: limite de 8 perfis atingido neste aparelho; apague um antigo ou substitua um existente."
                    : ` (${profiles.length} de 8 perfis usados).`}
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-2.5 text-[15px] text-[#d8cfb8]">
                <input
                  type="radio"
                  name="import-mode"
                  checked={mode === "substituir"}
                  onChange={() => setMode("substituir")}
                  className="mt-1 h-5 w-5 accent-[#c8aa6e]"
                />
                <span>
                  <strong>Substituir</strong> um perfil existente deste
                  aparelho pelo backup.
                </span>
              </label>
              {mode === "substituir" && (
                <div className="ml-7">
                  <label
                    htmlFor="import-replace-target"
                    className="text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]"
                  >
                    PERFIL QUE SERÁ SUBSTITUÍDO
                  </label>
                  <select
                    id="import-replace-target"
                    value={replaceId ?? ""}
                    onChange={(e) =>
                      setReplaceId(
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                    className="mt-2 w-full border border-[#785a28] bg-[#050d1a] px-3.5 py-3 font-story text-[16px] text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
                  >
                    <option value="">Escolha o perfil…</option>
                    {profiles.map((profile) => (
                      <option key={profile.id} value={profile.id}>
                        {profile.displayName} — finais{" "}
                        {profile.endings.length}/{TOTAL_ENDINGS}
                      </option>
                    ))}
                  </select>
                  {replaceTarget && (
                    <p role="alert" className="mt-2 text-sm font-semibold leading-relaxed text-[#e0b4a8]">
                      Atenção: o perfil atual de {replaceTarget.displayName}{" "}
                      neste aparelho (saves, Codex, finais e conquistas) será
                      apagado e substituído pelo backup. Não há como desfazer
                      — exporte o perfil atual antes se quiser guardá-lo.
                    </p>
                  )}
                </div>
              )}
              <div>
                <label
                  htmlFor="import-name"
                  className="text-xs font-semibold tracking-[0.2em] text-[#c8aa6e]"
                >
                  NOME NESTE APARELHO
                </label>
                <input
                  id="import-name"
                  {...FIELDS.createProfile.displayName}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="mt-2 w-full border border-[#785a28] bg-[#050d1a] px-4 py-3 font-story text-lg text-[#f0e6d2] outline-none focus:border-[#c8aa6e]"
                />
                {nameTaken && (
                  <p role="alert" className="mt-1.5 text-sm text-[#e0b4a8]">
                    Já existe um jogador chamado “{nameDraft.trim()}” neste
                    aparelho. Mude o nome ou escolha substituir esse perfil.
                  </p>
                )}
              </div>
              <label className="flex cursor-pointer items-start gap-2.5 text-[15px] text-[#d8cfb8]">
                <input
                  type="checkbox"
                  checked={applySettings}
                  onChange={(e) => setApplySettings(e.target.checked)}
                  className="mt-0.5 h-5 w-5 accent-[#c8aa6e]"
                />
                <span>
                  Aplicar também as <strong>configurações</strong> do backup
                  neste aparelho (texto, som, leitura). Sem marcar, as
                  configurações atuais ficam como estão.
                </span>
              </label>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={
                    importing ||
                    (mode === "novo" && atLimit) ||
                    (mode === "substituir" && replaceId === null) ||
                    nameTaken ||
                    !nameDraft.trim()
                  }
                  onClick={() => void confirmImport()}
                  className="btn-play font-display flex flex-1 items-center justify-center gap-2 px-5 py-3.5 text-sm font-black tracking-[0.18em] disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" aria-hidden />
                  {importing
                    ? "IMPORTANDO…"
                    : mode === "novo"
                      ? "IMPORTAR COMO NOVO PERFIL"
                      : "SUBSTITUIR E IMPORTAR"}
                </button>
                <button
                  type="button"
                  disabled={importing}
                  onClick={() => {
                    setBundle(null);
                    setError(null);
                    setPastedCode("");
                  }}
                  className="btn-gold font-display px-5 py-3.5 text-sm font-bold tracking-[0.2em] disabled:opacity-50"
                >
                  CANCELAR
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function pendingText(
  pending: ReturnType<typeof chapterPending>,
): string {
  const parts: string[] = [];
  const add = (count: number, singular: string, plural: string) => {
    if (count > 0) parts.push(`${count} ${count === 1 ? singular : plural}`);
  };
  add(pending.endings, "final", "finais");
  add(pending.pages, "página de Tobias", "páginas de Tobias");
  add(pending.achievements, "conquista", "conquistas");
  add(pending.codex, "registro do Codex", "registros do Codex");
  add(pending.places, "lugar do álbum", "lugares do álbum");
  add(pending.rituals, "ritual", "rituais");
  add(pending.tales, "conto", "contos");
  return parts.length ? `Faltam: ${parts.join(" • ")}` : "Nada pendente neste capítulo.";
}

function ChaptersScreen({
  endingsCount,
  profileName,
  unlockedChapter,
  completedChapters,
  onPlayChapter,
  onContinue,
  onNewGamePlus,
  continueChapter,
  continueLabel,
  ngPlusLabel,
  platinumInput,
}: {
  endingsCount: number;
  profileName: string | null;
  unlockedChapter: ChapterNumber;
  completedChapters: ChapterNumber[];
  onPlayChapter: (chapter: ChapterNumber) => void;
  onContinue: () => void;
  onNewGamePlus: (() => void) | null;
  continueChapter: ChapterNumber | null;
  continueLabel: string | null;
  /** v10.2: partida NG+ em andamento — capítulos à frente da sequência
   *  dela só entram como replay explícito, nunca como avanço. */
  ngPlusLabel: string | null;
  platinumInput: Parameters<typeof platinumCounts>[0];
}) {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display text-3xl font-black tracking-wide">CAPÍTULOS</h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        A história de Porto Cinzento é contada em capítulos, em ordem: cada
        capítulo só é liberado para{" "}
        {profileName ? <strong className="text-[#d8cfb8]">{profileName}</strong> : "este jogador"}{" "}
        depois de concluir o anterior, para não estragar a experiência. Você
        descobriu {endingsCount} de {TOTAL_ENDINGS} finais (17 desfechos de
        capítulo, 6 finais definitivos e 2 secretos). Cada capítulo
        continua a partir de qualquer final do anterior, mantendo itens,
        pistas, reputação — e tudo que a vila lembra de você.
        {ngPlusLabel !== null && continueChapter !== null && (
          <>
            {" "}
            Na sua partida {ngPlusLabel}, a história avança em sequência:
            o próximo capítulo é o {CHAPTER_ROMAN[continueChapter]}, e os
            capítulos à frente dele — já desbloqueados no perfil — só
            entram aqui como replay explícito, sem pular a sequência.
          </>
        )}
      </p>
      {onNewGamePlus && (
        <div className="gold-frame mt-6 flex flex-col gap-3 bg-[#0a1428] p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-black tracking-wide">
              NEW GAME+ DISPONÍVEL
            </h2>
            <p className="font-story mt-1 text-[16px] leading-relaxed text-[#a09b8c]">
              Você concluiu o Capítulo VI. Recomece a história mantendo
              Codex, álbum, conquistas, galeria de finais e desbloqueios.
            </p>
          </div>
          <button
            type="button"
            onClick={onNewGamePlus}
            className="btn-play font-display flex min-h-12 shrink-0 items-center justify-center gap-2 px-6 text-sm font-black tracking-[0.2em]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> COMEÇAR NG+
          </button>
        </div>
      )}
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {CHAPTERS.map((chapter, index) => {
          const chapterNumber = (index + 1) as ChapterNumber;
          const locked = chapterNumber > unlockedChapter;
          const completed = completedChapters.includes(chapterNumber);
          if (locked) {
            return (
              <article
                key={chapter.id}
                aria-label={`${chapter.numeral} bloqueado. Conclua o Capítulo ${CHAPTER_ROMAN[(chapterNumber - 1) as ChapterNumber]} neste perfil para desbloquear.`}
                className="gold-frame flex flex-col overflow-hidden bg-[#0a1428] opacity-90"
              >
                <div className="relative flex h-44 items-center justify-center bg-[radial-gradient(ellipse_at_center,#16263f_0%,#050d1a_75%)]">
                  <Lock className="h-14 w-14 text-[#785a28]" aria-hidden />
                  <span className="font-display absolute left-3 top-3 border border-[#463714] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.25em] text-[#a09b8c]">
                    {chapter.numeral.toUpperCase()}
                  </span>
                  <span className="absolute right-3 top-3 flex items-center gap-1.5 border border-[#463714] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#a09b8c]">
                    <Lock className="h-3.5 w-3.5" aria-hidden /> BLOQUEADO
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-xl font-black leading-tight text-[#a09b8c]">
                    Capítulo bloqueado
                  </h2>
                  <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                    Conclua o Capítulo{" "}
                    {CHAPTER_ROMAN[(chapterNumber - 1) as ChapterNumber]} neste
                    perfil para desbloquear. O título e a história deste
                    capítulo ficam guardados até lá.
                  </p>
                  <button
                    type="button"
                    disabled
                    aria-label={`${chapter.numeral} bloqueado: conclua o capítulo anterior neste perfil`}
                    className="btn-gold font-display mt-4 flex min-h-12 w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 py-2 text-center text-sm font-bold tracking-[0.14em] sm:tracking-[0.25em]"
                  >
                    <Lock className="h-4 w-4" aria-hidden /> BLOQUEADO
                  </button>
                </div>
              </article>
            );
          }
          return (
            <article
              key={chapter.id}
              className="gold-frame flex flex-col overflow-hidden bg-[#0a1428]"
            >
              <div className="relative">
                <InkImg
                  src={SCENES[chapter.scene].src}
                  small={SCENES[chapter.scene].srcSmall}
                  alt={SCENES[chapter.scene].alt}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                  className="h-44 w-full object-cover"
                />
                <span className="font-display absolute left-3 top-3 border border-[#c8aa6e] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.25em] text-[#c8aa6e]">
                  {chapter.numeral.toUpperCase()}
                </span>
                {completed && (
                  <span className="absolute right-3 top-3 flex items-center gap-1.5 border border-[#0ac8b9] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#0ac8b9]">
                    <Trophy className="h-3.5 w-3.5" aria-hidden /> CONCLUÍDO
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-xl font-black leading-tight">
                  {chapter.title}
                </h2>
                <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                  {chapter.description}
                </p>
                {(() => {
                  const pending = chapterPending(chapterNumber, platinumInput);
                  return (
                    <p
                      className={`mt-3 border px-3 py-2.5 text-[13px] font-semibold leading-relaxed ${
                        pending.total === 0
                          ? "border-[#0ac8b9]/60 bg-[#0e1a2e] text-[#7fb5ad]"
                          : "border-[#463714] bg-[#0e1a2e] text-[#d8cfb8]"
                      }`}
                    >
                      <span className="font-display block text-[10px] font-bold tracking-[0.22em] text-[#c8aa6e]">
                        RUMO À PLATINA
                      </span>
                      {pendingText(pending)}
                    </p>
                  );
                })()}
                <div className="mt-4 grid gap-2.5">
                  {continueChapter === chapterNumber ? (
                    <>
                      <button
                        type="button"
                        onClick={onContinue}
                        aria-label={`Continuar no ${chapter.numeral}: ${chapter.title}`}
                        className="btn-play font-display flex min-h-12 flex-col items-center justify-center gap-0.5 px-4 py-2 text-center text-[13px] font-black tracking-[0.08em] sm:text-sm sm:tracking-[0.2em]"
                      >
                        <span className="flex flex-nowrap items-center justify-center gap-2 whitespace-nowrap text-center">
                          <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden />
                          <span>CONTINUAR — {chapter.numeral.toUpperCase()}</span>
                        </span>
                        {continueLabel && (
                          <span className="max-w-full truncate text-[11px] font-semibold normal-case tracking-normal text-[#d8cfb8]">
                            {continueLabel}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onPlayChapter(chapterNumber)}
                        aria-label={`Recomeçar ${chapter.numeral}: ${chapter.title} (replay confirmado)`}
                        className="btn-gold font-display flex min-h-11 items-center justify-center px-4 py-2 text-center text-xs font-bold tracking-[0.12em] sm:tracking-[0.18em]"
                      >
                        RECOMEÇAR ESTE CAPÍTULO
                      </button>
                    </>
                  ) : chapterNumber < unlockedChapter ||
                    (continueChapter !== null &&
                      chapterNumber < continueChapter) ||
                    // v10.2: à frente da sequência da partida NG+ atual,
                    // o capítulo desbloqueado no perfil é só replay
                    // explícito — o avanço do NG+ é capítulo a capítulo.
                    (ngPlusLabel !== null &&
                      continueChapter !== null &&
                      chapterNumber > continueChapter) ? (
                    <button
                      type="button"
                      onClick={() => onPlayChapter(chapterNumber)}
                      aria-label={`Rejogar ${chapter.numeral}: ${chapter.title} (replay confirmado, sem perder desbloqueios${ngPlusLabel !== null && continueChapter !== null && chapterNumber > continueChapter ? `; não avança a sua partida ${ngPlusLabel}, que segue em sequência` : ""})`}
                      className="btn-gold font-display flex min-h-12 flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 py-2 text-center text-sm font-bold tracking-[0.14em] sm:tracking-[0.22em]"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden />
                      REJOGAR {chapter.numeral.toUpperCase()} (REPLAY)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPlayChapter(chapterNumber)}
                      aria-label={`Jogar ${chapter.numeral}: ${chapter.title}`}
                      className="btn-play font-display flex min-h-12 flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 py-2 text-center text-sm font-black tracking-[0.14em] sm:tracking-[0.22em]"
                    >
                      <Play className="h-4 w-4 fill-current" aria-hidden />
                      JOGAR {chapter.numeral.toUpperCase()}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

function AlbumScreen({
  visited,
  profileName,
  clockMinutes,
  onMap,
}: {
  visited: Map<string, string | null>;
  profileName: string | null;
  /** Hora da partida atual: à noite, o álbum mostra as placas noturnas. */
  clockMinutes: number;
  /** v10.1: abre o Mapa de Porto Cinzento sobre o álbum. */
  onMap: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [onlyMissing, setOnlyMissing] = useState(false);
  const selectedPlace = PLACES.find((place) => place.id === selected);
  const selectedVisit = selectedPlace ? visited.get(selectedPlace.id) : undefined;
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display flex items-center gap-2.5 text-2xl font-black leading-tight tracking-wide sm:gap-3 sm:text-3xl">
        <Images className="h-7 w-7 shrink-0 text-[#c8aa6e] sm:h-8 sm:w-8" aria-hidden /> ÁLBUM DE LUGARES
      </h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Os lugares de Porto Cinzento que{" "}
        {profileName ? `${profileName} já visitou` : "você já visitou"}, em
        desenho de nanquim sobre papel de mapa de tesouro. {visited.size} de{" "}
        {PLACES.length} lugares descobertos — cada jogador tem o seu álbum.
        Lugar já visitado tem um ícone de download no canto do desenho para
        guardar a arte; lugar ainda não visitado não mostra nada, sem
        spoiler.
      </p>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onMap}
          aria-label="Abrir o Mapa de Porto Cinzento"
          className="btn-play font-display flex min-h-11 flex-1 items-center justify-center gap-2 px-5 py-2.5 text-xs font-black tracking-[0.16em] sm:tracking-[0.2em]"
        >
          <MapIcon className="h-4 w-4 shrink-0" aria-hidden /> MAPA DE PORTO CINZENTO
        </button>
        <button
          type="button"
          aria-pressed={onlyMissing}
          onClick={() => setOnlyMissing((v) => !v)}
          className={`btn-gold font-display flex min-h-11 items-center justify-center px-4 py-2.5 text-xs font-bold tracking-[0.18em] ${onlyMissing ? "border-[#0ac8b9] text-[#0ac8b9]" : ""}`}
        >
          {onlyMissing ? "MOSTRAR TODOS" : "SÓ O QUE FALTA"}
        </button>
      </div>

      {selectedPlace && selectedVisit !== undefined && (
        <article className="gold-frame fade-up mt-6 overflow-hidden bg-[#0a1428] md:grid md:grid-cols-2">
          <div className="relative">
            <InkImg
              src={sceneArtFor(selectedPlace.scene, clockMinutes).src}
              small={sceneArtFor(selectedPlace.scene, clockMinutes).srcSmall}
              alt={sceneArtFor(selectedPlace.scene, clockMinutes).alt}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="h-56 w-full object-cover md:h-full md:min-h-[320px]"
            />
            <DownloadArtButton
              src={sceneArtFor(selectedPlace.scene, clockMinutes).src}
              fileName={artFileName(selectedPlace.name)}
              label={`Baixar a imagem de ${selectedPlace.name}`}
              className="absolute right-2 top-2 z-[5]"
            />
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#0ac8b9]">
              {selectedPlace.chapter.toUpperCase()}
              {selectedVisit
                ? ` • PRIMEIRA VISITA: ${selectedVisit.toUpperCase()}`
                : " • REGISTRADO NUM SAVE ANTERIOR"}
            </p>
            <h2 className="font-display mt-2 text-2xl font-black leading-tight">
              {selectedPlace.name}
            </h2>
            <div className="my-4 h-px bg-gradient-to-r from-[#c8aa6e] to-transparent" />
            <p className="font-story text-[18px] leading-relaxed text-[#d8cfb8]">
              {selectedPlace.description}
            </p>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="btn-gold font-display mt-5 px-5 py-2.5 text-xs font-bold tracking-[0.2em]"
            >
              FECHAR
            </button>
          </div>
        </article>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PLACES.filter((place) => !onlyMissing || !visited.has(place.id)).map((place) => {
          const firstVisit = visited.get(place.id);
          const isVisited = firstVisit !== undefined;
          return (
            <article
              key={place.id}
              className={`gold-frame flex flex-col overflow-hidden bg-[#0a1428] ${
                isVisited ? "" : "opacity-75"
              }`}
            >
              <div className="relative">
                <InkImg
                  src={sceneArtFor(place.scene, clockMinutes).src}
                  small={sceneArtFor(place.scene, clockMinutes).srcSmall}
                  alt={isVisited ? sceneArtFor(place.scene, clockMinutes).alt : ""}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                  className={`h-44 w-full object-cover ${isVisited ? "" : "grayscale brightness-[0.35] blur-[2px]"}`}
                />
                <span className="font-display absolute left-3 top-3 border border-[#c8aa6e] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.22em] text-[#c8aa6e]">
                  {place.chapter.toUpperCase()}
                </span>
                {!isVisited && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Lock className="h-10 w-10 text-[#f0e6d2]/80" aria-hidden />
                  </span>
                )}
                {/* v10.2: só lugar já visitado baixa a arte — bloqueado
                    não tem ícone, para não entregar spoiler. */}
                {isVisited && (
                  <DownloadArtButton
                    src={sceneArtFor(place.scene, clockMinutes).src}
                    fileName={artFileName(place.name)}
                    label={`Baixar a imagem de ${place.name}`}
                    className="absolute right-2 top-2 z-[5]"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-xl font-black leading-tight">
                  {isVisited ? place.name : "Lugar não visitado"}
                </h2>
                <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                  {isVisited
                    ? place.description
                    : "Este lugar ainda espera por você na história. Visite-o jogando para revelar o desenho e a descrição."}
                </p>
                {isVisited ? (
                  <>
                    <p className="mt-3 text-[11px] font-semibold tracking-[0.18em] text-[#0ac8b9]">
                      {firstVisit
                        ? `PRIMEIRA VISITA: ${firstVisit.toUpperCase()}`
                        : "REGISTRADO NUM SAVE ANTERIOR"}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelected(place.id)}
                      aria-label={`Ver ${place.name} em destaque no álbum`}
                      className="btn-gold font-display mt-3 flex min-h-11 items-center justify-center gap-2 px-4 text-xs font-bold tracking-[0.2em]"
                    >
                      <Images className="h-4 w-4" aria-hidden /> VER EM DESTAQUE
                    </button>
                  </>
                ) : (
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#a09b8c]">
                    <Lock className="h-3.5 w-3.5" aria-hidden /> AINDA NÃO VISITADO
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

function CodexScreen({
  unlocked,
  achievements,
  platinumUnlockedAt,
  endings,
  progress,
}: {
  unlocked: string[];
  achievements: string[];
  platinumUnlockedAt: string | null;
  endings: string[];
  progress: ReturnType<typeof platinumCounts>;
}) {
  const platinumDone = hasPlatinum(achievements);
  const [selected, setSelected] = useState<string | null>(null);
  const [onlyMissing, setOnlyMissing] = useState(false);
  // v10.0: progresso dentro da conquista (contos 4/6, páginas 9/12...).
  const achievementProgress = (id: string): string | null => {
    if (id === "contos-da-vila") return `${progress.tales}/${NPC_TALES.length} contos lidos`;
    if (id === "paginas-de-tobias") return `${progress.pages}/${DIARY_PAGES.length} páginas`;
    if (id === "codex-completo") return `${progress.codex}/${CODEX.length} registros`;
    if (id === "album-lugares") return `${Math.min(progress.places, 8)}/8 lugares`;
    if (id === "primeiro-ritual") return `${Math.min(progress.rituals, 1)}/1 ritual`;
    const chapterEndings: Record<string, string[]> = {
      "todos-finais": CAP1_ENDING_IDS,
      "todos-finais-cap2": CAP2_ENDING_IDS,
      "todos-finais-cap3": CAP3_ENDING_IDS,
      "todos-finais-cap4": CAP4_ENDING_IDS,
      "todos-finais-cap5": CAP5_ENDING_IDS,
      "todos-finais-cap6": CAP6_ENDING_IDS,
    };
    const ids = chapterEndings[id];
    if (ids) return `${ids.filter((e) => endings.includes(e)).length}/${ids.length} registros do capítulo`;
    return null;
  };
  const selectedEntry = CODEX.find((c) => c.id === selected);
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display text-3xl font-black tracking-wide">CODEX</h1>
      <p className="font-story mt-2 max-w-2xl text-lg text-[#a09b8c]">
        Registros do arquivo de Porto Cinzento, desbloqueados conforme você
        explora. {CODEX.filter((entry) => unlocked.includes(entry.id)).length} de {CODEX.length} encontrados.
      </p>
      <button
        type="button"
        aria-pressed={onlyMissing}
        onClick={() => setOnlyMissing((v) => !v)}
        className={`btn-gold font-display mt-4 px-4 py-2.5 text-xs font-bold tracking-[0.18em] ${onlyMissing ? "border-[#0ac8b9] text-[#0ac8b9]" : ""}`}
      >
        {onlyMissing ? "MOSTRAR TODOS" : "SÓ O QUE FALTA"}
      </button>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-3 sm:grid-cols-2">
          {CODEX.filter((entry) => !onlyMissing || !unlocked.includes(entry.id)).map((entry) => {
            const isUnlocked = unlocked.includes(entry.id);
            return (
              <button
                key={entry.id}
                type="button"
                disabled={!isUnlocked}
                aria-label={
                  isUnlocked ? `Ler registro: ${entry.title}` : "Registro ainda não descoberto"
                }
                onClick={() => setSelected(entry.id)}
                className={`border p-4 text-left transition-colors ${
                  selected === entry.id
                    ? "border-[#c8aa6e] bg-[#16263f]"
                    : "border-[#463714] bg-[#0a1428] hover:border-[#785a28]"
                } ${isUnlocked ? "" : "opacity-60"}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold tracking-[0.25em] text-[#0ac8b9]">
                    {entry.category.toUpperCase()}
                  </span>
                  {isUnlocked ? (
                    <BookOpen className="h-4 w-4 text-[#c8aa6e]" aria-hidden />
                  ) : (
                    <Lock className="h-4 w-4 text-[#a09b8c]" aria-hidden />
                  )}
                </span>
                <span className="font-display mt-2 block text-lg font-bold leading-tight text-[#f0e6d2]">
                  {isUnlocked ? entry.title : "Registro selado"}
                </span>
                <span className="font-story mt-1 line-clamp-2 block text-[15px] text-[#a09b8c]">
                  {isUnlocked
                    ? entry.body
                    : "Continue explorando Porto Cinzento para revelar este registro."}
                </span>
              </button>
            );
          })}
        </div>
        <aside className="gold-frame h-fit bg-[#0a1428] p-5 lg:sticky lg:top-24">
          {selectedEntry && unlocked.includes(selectedEntry.id) ? (
            <>
              <p className="text-[10px] font-semibold tracking-[0.3em] text-[#0ac8b9]">
                {selectedEntry.category.toUpperCase()}
              </p>
              <h2 className="font-display mt-2 text-2xl font-black leading-tight">
                {selectedEntry.title}
              </h2>
              <div className="my-4 h-px bg-gradient-to-r from-[#c8aa6e] to-transparent" />
              <p className="font-story text-[18px] leading-relaxed text-[#d8cfb8]">
                {selectedEntry.body}
              </p>
            </>
          ) : (
            <div className="py-8 text-center">
              <Eye className="mx-auto h-10 w-10 text-[#463714]" aria-hidden />
              <p className="font-story mt-3 text-[16px] italic text-[#a09b8c]">
                Selecione um registro descoberto para lê-lo aqui. Os selados
                aguardam suas escolhas.
              </p>
            </div>
          )}
        </aside>
      </div>

      <h2 className="font-display mt-12 flex items-center gap-2 text-2xl font-black tracking-wide">
        <Trophy className="h-6 w-6 text-[#c8aa6e]" aria-hidden /> CONQUISTAS
      </h2>
      <p className="font-story mt-2 max-w-2xl text-lg text-[#a09b8c]">
        {baseAchievementCount(achievements)} de {ACHIEVEMENTS.length} conquistas
        deste jogador — mais a platina, que não conta a si mesma.
      </p>
      <article
        className={`gold-frame mt-5 overflow-hidden bg-[#0a1428] sm:grid sm:grid-cols-[220px_1fr] ${
          platinumDone ? "" : "opacity-90"
        }`}
        aria-label={
          platinumDone
            ? "Platina conquistada: A Vigília Completa"
            : "Platina bloqueada: A Vigília Completa"
        }
      >
        <InkImg
          src={platinaVigiliaCompleta}
          small={platinaVigiliaCompleta540}
          widths={[540, 900]}
          sizes="(max-width: 640px) 100vw, 300px"
          alt={PLATINUM_ART_ALT}
          className={`h-72 w-full object-cover object-top sm:h-full sm:min-h-[340px] ${
            platinumDone ? "" : "grayscale brightness-[0.45]"
          }`}
        />
        <div className="p-5 sm:p-6">
          <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-[#d7dde8]">
            <Trophy className="h-4 w-4" aria-hidden />
            {platinumDone ? "PLATINA CONQUISTADA" : "CONQUISTA MASTER • PLATINA"}
          </p>
          <h3 className="font-display mt-2 flex flex-wrap items-center gap-2.5 text-3xl font-black leading-tight text-[#f0e6d2]">
            {PLATINUM_ACHIEVEMENT.title}
            {platinumDone && <PlatinumSeal size={34} />}
          </h3>
          <p className="font-story mt-2 text-[17px] leading-relaxed text-[#d8cfb8]">
            {PLATINUM_ACHIEVEMENT.description}
          </p>
          <p className="font-story mt-3 text-[15px] leading-relaxed text-[#a09b8c]">
            Requisitos neste perfil, somando todas as partidas e New Game+:
            as {ACHIEVEMENTS.length} conquistas, o álbum completo (
            {PLACES.length}/{PLACES.length} lugares) e os {RITUALS.length}{" "}
            rituais realizados ao menos uma vez. Vale em qualquer
            dificuldade.
          </p>
          {platinumDone && platinumUnlockedAt && (
            <p className="mt-3 text-xs font-semibold tracking-[0.18em] text-[#d7dde8]">
              DESBLOQUEADA EM{" "}
              {new Date(platinumUnlockedAt)
                .toLocaleDateString("pt-BR")
                .toUpperCase()}
            </p>
          )}
        </div>
      </article>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((achievement) => {
          const done = achievements.includes(achievement.id);
          return (
            <div
              key={achievement.id}
              className={`border p-4 ${done ? "border-[#c8aa6e] bg-[#16263f]" : "border-[#463714] bg-[#0a1428] opacity-65"}`}
            >
              <p className="flex items-center gap-2">
                {done ? (
                  <Trophy className="h-5 w-5 shrink-0 text-[#c8aa6e]" aria-hidden />
                ) : (
                  <Lock className="h-5 w-5 shrink-0 text-[#a09b8c]" aria-hidden />
                )}
                <span className="font-display text-base font-bold leading-tight">
                  {achievement.title}
                </span>
              </p>
              <p className="font-story mt-1.5 text-[15px] leading-relaxed text-[#a09b8c]">
                {achievement.description}
              </p>
              {achievementProgress(achievement.id) && (
                <p className="font-display mt-2 text-[11px] font-bold tracking-[0.18em] text-[#0ac8b9]">
                  PROGRESSO: {achievementProgress(achievement.id)?.toUpperCase()}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}


/**
 * v10.0 — Interlúdio jogável "A Carta de Tobias": a última noite do
 * faroleiro, pelas escolhas dele. Vive fora das partidas (não toca em
 * save nenhum), libera depois do Capítulo I e registra o Codex ao fim.
 */
function InterludeScreen({
  settings,
  profileName,
  alreadyRead,
  onFinish,
  onBack,
}: {
  settings: Settings;
  profileName: string | null;
  alreadyRead: boolean;
  onFinish: () => void;
  onBack: () => void;
}) {
  const [nodeId, setNodeId] = useState(INTERLUDE_TOBIAS_START);
  const [path, setPath] = useState<string[]>([INTERLUDE_TOBIAS_START]);
  const node = INTERLUDE_TOBIAS[nodeId] ?? INTERLUDE_TOBIAS[INTERLUDE_TOBIAS_START];
  if (!node) return null;
  const sepia = settings.readingTheme === "sepia";
  const choose = (next: string) => {
    const target = INTERLUDE_TOBIAS[next];
    if (!target) return;
    setNodeId(next);
    setPath((prev) => [...prev, next]);
    if (target.ending) onFinish();
  };
  return (
    <main className="mx-auto max-w-3xl px-4 pb-12 pt-6">
      <button
        type="button"
        onClick={onBack}
        className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
      >
        ← VOLTAR AO MENU
      </button>
      <p className="font-display mt-5 text-[11px] font-black tracking-[0.3em] text-[#0ac8b9]">
        INTERLÚDIO JOGÁVEL{alreadyRead ? " • JÁ REGISTRADO NO CODEX" : ""}
      </p>
      <h1 className="font-display mt-1 text-3xl font-black tracking-wide">
        A CARTA DE TOBIAS
      </h1>
      <p className="font-story mt-2 text-lg leading-relaxed text-[#a09b8c]">
        A última noite do faroleiro, {profileName ?? "jogador"} — pelas
        escolhas dele. Não toca na sua partida nem nos seus saves: é uma
        carta reescrita três vezes, e você decide qual fim ele assina.
      </p>
      <article
        className={`gold-frame fade-up mt-6 overflow-hidden bg-[#0a1428] ${sepia ? "reading-sepia-panel" : ""}`}
        key={node.id}
      >
        <InkImg
          eager
          src={SCENES[node.scene].src}
          small={SCENES[node.scene].srcSmall}
          alt={SCENES[node.scene].alt}
          sizes="(max-width: 768px) 100vw, 768px"
          className="h-56 w-full object-cover sm:h-72"
        />
        <div className="p-5 sm:p-7">
          <p className={`text-[10px] font-semibold tracking-[0.28em] text-[#0ac8b9] ${sepia ? "sepia-accent" : ""}`}>
            {node.location.toUpperCase()}
            {node.speaker ? ` • ${node.speaker.toUpperCase()}` : ""}
          </p>
          <p
            style={{ lineHeight: readingLineHeight(settings, false) }}
            className={`font-story mt-4 text-[19px] text-[#f0e6d2] ${sepia ? "sepia-ink" : ""}`}
          >
            {node.text}
          </p>
          {node.ending ? (
            <div className="mt-6 border-t border-[#463714] pt-5 text-center">
              <Trophy className="mx-auto h-7 w-7 text-[#c8aa6e]" aria-hidden />
              <h2 className={`font-display mt-2 text-xl font-black tracking-wide ${sepia ? "sepia-ink" : ""}`}>
                {node.ending.title.toUpperCase()}
              </h2>
              <p className={`font-story mt-1 text-[16px] italic text-[#a09b8c] ${sepia ? "sepia-dim" : ""}`}>
                {node.ending.subtitle}
              </p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setNodeId(INTERLUDE_TOBIAS_START);
                    setPath([INTERLUDE_TOBIAS_START]);
                  }}
                  className="btn-gold font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-black tracking-[0.16em]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden /> REESCREVER A CARTA
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="btn-play font-display min-h-12 px-4 text-xs font-black tracking-[0.16em]"
                >
                  VOLTAR AO MENU
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-2.5">
              {(node.choices ?? []).map((choice) => (
                <button
                  key={choice.label}
                  type="button"
                  onClick={() => choose(choice.next)}
                  aria-label={choice.label}
                  className={`btn-choice fade-up min-h-[52px] px-4 py-3 text-left sm:px-5 ${sepia ? "reading-sepia-choice" : ""}`}
                >
                  <span className="font-story flex items-center gap-2.5 text-[18px] font-semibold leading-snug">
                    <span aria-hidden className="h-2 w-2 shrink-0 rotate-45 bg-[#c8aa6e]" />
                    <span className="min-w-0 flex-1">{choice.label}</span>
                  </span>
                  {choice.hint && (
                    <span className={`mt-0.5 block pl-7 text-[13px] italic text-[#a09b8c] ${sepia ? "sepia-dim" : ""}`}>
                      {choice.hint}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          <p className={`mt-5 text-[11px] tracking-[0.18em] text-[#a09b8c] ${sepia ? "sepia-dim" : ""}`}>
            PÁGINA {path.length} DA CARTA • TRÊS FINS POSSÍVEIS
          </p>
        </div>
      </article>
    </main>
  );
}

/**
 * v9.0 — Contos da Vila: histórias curtas dos seis moradores, com os
 * retratos em nanquim. Um conto libera quando o perfil já encontrou aquele
 * morador em alguma partida (cena visitada com a voz dele); ler até o fim
 * registra o conto no Codex do perfil.
 */
function TalesScreen({
  settings,
  visitedNodes,
  codexUnlocked,
  profileName,
  onTaleRead,
}: {
  settings: Settings;
  visitedNodes: string[];
  codexUnlocked: string[];
  profileName: string | null;
  onTaleRead: (tale: NpcTale) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const metNpc = (tale: NpcTale) =>
    visitedNodes.some((nodeId) => {
      const speaker = NODES[nodeId]?.speaker;
      return speaker ? speaker.includes(tale.npc) : false;
    });
  const selected = NPC_TALES.find((tale) => tale.id === selectedId) ?? null;
  const readCount = NPC_TALES.filter((tale) =>
    codexUnlocked.includes(tale.codexId),
  ).length;

  if (selected && metNpc(selected)) {
    const portrait = PORTRAITS[selected.npc];
    const safePage = Math.min(
      Math.max(0, page),
      selected.paragraphs.length - 1,
    );
    const isLast = safePage >= selected.paragraphs.length - 1;
    return (
      <main className="mx-auto max-w-3xl px-4 pb-12 pt-6">
        <button
          type="button"
          onClick={() => {
            setSelectedId(null);
            setPage(0);
          }}
          className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
        >
          ← VOLTAR AOS CONTOS
        </button>
        <article className={`gold-frame mt-5 bg-[#0a1428] p-5 sm:p-7 ${settings.readingTheme === "sepia" ? "reading-sepia-panel" : ""}`}>
          <div className="flex items-start gap-4">
            {portrait && (
              <InkImg
                src={portrait.neutra}
                small={portrait.neutraSmall}
                widths={[320, 480]}
                sizes="108px"
                alt={portrait.alt}
                className="h-28 w-[84px] shrink-0 border border-[#785a28] object-cover sm:h-36 sm:w-[108px]"
              />
            )}
            <div className="min-w-0">
              <p className={`text-[10px] font-semibold tracking-[0.25em] text-[#0ac8b9] ${settings.readingTheme === "sepia" ? "sepia-accent" : ""}`}>
                CONTO DA VILA
              </p>
              <h1 className={`font-display mt-1 text-2xl font-black leading-tight sm:text-3xl ${settings.readingTheme === "sepia" ? "sepia-ink" : ""}`}>
                {selected.title}
              </h1>
              <p className={`font-story mt-1 text-[16px] italic text-[#a09b8c] ${settings.readingTheme === "sepia" ? "sepia-dim" : ""}`}>
                {selected.npcName} — página {safePage + 1} de{" "}
                {selected.paragraphs.length}
              </p>
            </div>
          </div>
          <p
            style={{ lineHeight: readingLineHeight(settings, false) }}
            className={`font-story mt-6 min-h-[120px] text-lg text-[#f0e6d2] ${settings.readingTheme === "sepia" ? "sepia-ink" : ""}`}
          >
            {selected.paragraphs[safePage]}
          </p>
          <div className="mt-6">
            <span
              className="flex justify-center gap-1.5"
              aria-hidden
            >
              {selected.paragraphs.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-4 ${i <= safePage ? "bg-[#c8aa6e]" : "bg-[#463714]"}`}
                />
              ))}
            </span>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                aria-label="Página anterior do conto"
                className="btn-gold font-display min-h-12 whitespace-nowrap px-2 text-[11px] font-bold tracking-[0.14em] disabled:opacity-40 sm:px-4 sm:text-xs sm:tracking-[0.18em]"
              >
                ← ANTERIOR
              </button>
              {isLast ? (
                <button
                  type="button"
                  onClick={() => {
                    onTaleRead(selected);
                    setSelectedId(null);
                    setPage(0);
                  }}
                  aria-label="Fechar o conto e registrar no Codex"
                  className="btn-play font-display min-h-12 whitespace-nowrap px-2 text-[11px] font-black tracking-[0.14em] sm:px-4 sm:text-xs sm:tracking-[0.18em]"
                >
                  FECHAR O CONTO
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setPage((p) =>
                      Math.min(selected.paragraphs.length - 1, p + 1),
                    )
                  }
                  aria-label="Próxima página do conto"
                  className="btn-gold font-display min-h-12 whitespace-nowrap px-2 text-[11px] font-bold tracking-[0.14em] sm:px-4 sm:text-xs sm:tracking-[0.18em]"
                >
                  PRÓXIMO →
                </button>
              )}
            </div>
          </div>
        </article>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display flex items-center gap-2.5 text-2xl font-black leading-tight tracking-wide sm:gap-3 sm:text-3xl">
        <ScrollText className="h-7 w-7 shrink-0 text-[#c8aa6e] sm:h-8 sm:w-8" aria-hidden /> CONTOS DA VILA
      </h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Histórias curtas dos moradores de Porto Cinzento
        {profileName ? `, guardadas por ${profileName}` : ""}. Cada conto
        libera quando você encontra aquele morador em alguma partida — e ler
        até o fim registra o conto no Codex. {readCount} de {NPC_TALES.length}{" "}
        contos lidos.
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {NPC_TALES.map((tale) => {
          const unlocked = metNpc(tale);
          const read = codexUnlocked.includes(tale.codexId);
          const portrait = PORTRAITS[tale.npc];
          if (!unlocked) {
            return (
              <article
                key={tale.id}
                aria-label={`Conto de ${tale.npcName} bloqueado. ${tale.unlockHint}`}
                className="gold-frame flex flex-col overflow-hidden bg-[#0a1428] opacity-90"
              >
                <div className="relative flex h-40 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,#16263f_0%,#050d1a_75%)]">
                  {portrait && (
                    <InkImg
                      src={portrait.neutraSmall}
                      alt=""
                      ariaHidden
                      sizes="400px"
                      className="absolute inset-0 h-full w-full object-cover object-[50%_55%] opacity-25 blur-[2px] grayscale"
                    />
                  )}
                  <Lock className="relative h-10 w-10 text-[#785a28]" aria-hidden />
                  <span className="font-display absolute right-3 top-3 flex items-center gap-1.5 border border-[#463714] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#a09b8c]">
                    <Lock className="h-3.5 w-3.5" aria-hidden /> BLOQUEADO
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-lg font-black leading-tight text-[#a09b8c]">
                    {tale.npcName}
                  </h2>
                  <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                    {tale.unlockHint}
                  </p>
                </div>
              </article>
            );
          }
          return (
            <article
              key={tale.id}
              className="gold-frame flex flex-col overflow-hidden bg-[#0a1428]"
            >
              <div className="relative">
                {portrait && (
                  <InkImg
                    src={portrait.neutra}
                    small={portrait.neutraSmall}
                    widths={[320, 480]}
                    sizes="(max-width: 640px) 100vw, 400px"
                    alt={portrait.alt}
                    className="h-40 w-full object-cover object-[50%_55%]"
                  />
                )}
                {read && (
                  <span className="absolute right-3 top-3 flex items-center gap-1.5 border border-[#0ac8b9] bg-[#091428]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#0ac8b9]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden /> NO CODEX
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-lg font-black leading-tight">
                  {tale.title}
                </h2>
                <p className="font-story mt-2 flex-1 text-[16px] leading-relaxed text-[#a09b8c]">
                  {tale.npcName} — uma história de antes de você chegar a
                  Porto Cinzento.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(tale.id);
                    setPage(0);
                  }}
                  aria-label={`Ler o conto ${tale.title}, de ${tale.npcName}`}
                  className="btn-gold font-display mt-4 flex min-h-12 w-full items-center justify-center gap-2 px-4 text-sm font-bold tracking-[0.22em]"
                >
                  <BookOpen className="h-4 w-4" aria-hidden />
                  {read ? "LER DE NOVO" : "LER O CONTO"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

function EndingsGalleryScreen({
  endings,
  endingsMeta,
  profileName,
  unlockedChapter,
}: {
  endings: string[];
  endingsMeta: Record<string, string>;
  profileName: string | null;
  unlockedChapter: ChapterNumber;
}) {
  const [onlyMissing, setOnlyMissing] = useState(false);
  const countIn = (ids: string[]) =>
    ids.filter((id) => endings.includes(id)).length;
  const wings: {
    wing: "desfecho" | "definitivo" | "secreto";
    label: string;
    description: string;
    total: number;
    found: number;
  }[] = [
    {
      wing: "desfecho",
      label: "Desfechos de capítulo",
      description:
        "Capítulos I a V: fecham um capítulo e abrem o seguinte — não são o fim da história.",
      total: CHAPTER_OUTCOME_IDS.length,
      found: countIn(CHAPTER_OUTCOME_IDS),
    },
    {
      wing: "definitivo",
      label: "Finais definitivos",
      description:
        "Capítulo VI, a loucura das 120h e o epílogo da maré baixa: aqui a história de Porto Cinzento termina de verdade.",
      total: DEFINITIVE_ENDING_IDS.length,
      found: countIn(DEFINITIVE_ENDING_IDS),
    },
    {
      wing: "secreto",
      label: "Finais secretos",
      description:
        "Escondidos na última noite. Sem título, sem capítulo, sem spoiler — só silhueta até serem descobertos.",
      total: SECRET_ENDING_IDS.length,
      found: countIn(SECRET_ENDING_IDS),
    },
  ];
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display flex items-center gap-2.5 text-2xl font-black leading-tight tracking-wide sm:gap-3 sm:text-3xl">
        <Trophy className="h-7 w-7 shrink-0 text-[#c8aa6e] sm:h-8 sm:w-8" aria-hidden /> GALERIA DE FINAIS
      </h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Desfecho de capítulo não é final da história,{" "}
        {profileName ?? "jogador"}: são {CHAPTER_OUTCOME_IDS.length} desfechos
        (I–V), {DEFINITIVE_ENDING_IDS.length} finais definitivos e{" "}
        {SECRET_ENDING_IDS.length} secretos — {countIn(ENDING_CATALOG.map((e) => e.id))}{" "}
        de {TOTAL_ENDINGS} registros descobertos neste perfil. Os que faltam
        aparecem como silhueta, sem título nem spoiler.
      </p>
      <button
        type="button"
        aria-pressed={onlyMissing}
        onClick={() => setOnlyMissing((v) => !v)}
        className={`btn-gold font-display mt-4 px-4 py-2.5 text-xs font-bold tracking-[0.18em] ${onlyMissing ? "border-[#0ac8b9] text-[#0ac8b9]" : ""}`}
      >
        {onlyMissing ? "MOSTRAR TODOS" : "SÓ O QUE FALTA"}
      </button>
      {wings.map((wing) => {
        const entries = ENDING_CATALOG.filter(
          (e) =>
            e.wing === wing.wing &&
            (!onlyMissing || !endings.includes(e.id)),
        );
        return (
          <section key={wing.wing} className="mt-10">
            <h2 className="font-display text-base font-black tracking-[0.12em] text-[#c8aa6e] sm:text-lg sm:tracking-[0.22em]">
              {wing.label.toUpperCase()}{" "}
              <span className="whitespace-nowrap">• {wing.found}/{wing.total}</span>
            </h2>
            <p className="font-story mt-1 max-w-2xl text-[16px] italic text-[#a09b8c]">
              {wing.description}
            </p>
            {entries.length === 0 ? (
              <p className="font-story mt-3 text-[16px] text-[#0ac8b9]">
                Nada faltando nesta ala. A maré anotou tudo.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {entries.map((entry) => {
                  const discovered = endings.includes(entry.id);
                  const discoveredAt = endingsMeta[entry.id];
                  const chapterLocked =
                    entry.chapter !== null &&
                    entry.chapter > unlockedChapter;
                  if (!discovered) {
                    return (
                      <article
                        key={entry.id}
                        aria-label="Registro ainda não descoberto"
                        className="border border-[#463714] bg-[#0a1428] p-5 opacity-80"
                      >
                        <div className="flex h-20 items-center justify-center bg-[radial-gradient(ellipse_at_center,#16263f_0%,#050d1a_78%)]">
                          <Eye className="h-10 w-10 text-[#463714]" aria-hidden />
                        </div>
                        <h3 className="font-display mt-3 text-lg font-black tracking-[0.2em] text-[#a09b8c]">
                          ???
                        </h3>
                        <p className="font-story mt-1 flex items-center gap-1.5 text-[15px] italic text-[#a09b8c]">
                          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          {wing.wing === "secreto"
                            ? "Final secreto ainda não descoberto."
                            : chapterLocked
                              ? "Capítulo ainda bloqueado neste perfil."
                              : wing.wing === "definitivo"
                                ? "Final definitivo ainda não descoberto."
                                : `Desfecho do Capítulo ${entry.chapter ? CHAPTER_ROMAN[entry.chapter] : ""} ainda não descoberto.`}
                        </p>
                      </article>
                    );
                  }
                  return (
                    <article
                      key={entry.id}
                      className="gold-frame overflow-hidden bg-[#0a1428]"
                    >
                      {wing.wing !== "desfecho" && (
                        <div className="relative">
                          <InkImg
                            src={SCENES[entry.scene].src}
                            small={SCENES[entry.scene].srcSmall}
                            alt={SCENES[entry.scene].alt}
                            sizes="(max-width: 640px) 100vw, 400px"
                            className="h-36 w-full object-cover"
                          />
                          {/* v10.2: final descoberto baixa a placa;
                              não descoberto continua silhueta, sem ícone. */}
                          <DownloadArtButton
                            src={SCENES[entry.scene].src}
                            fileName={artFileName(`final ${entry.title}`)}
                            label={`Baixar a imagem do final ${entry.title}`}
                            className="absolute right-2 top-2 z-[5]"
                          />
                        </div>
                      )}
                      <div className="p-5">
                        <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.25em] text-[#0ac8b9]">
                          <Trophy className="h-4 w-4" aria-hidden />
                          {wing.wing === "secreto"
                            ? "FINAL SECRETO • DESCOBERTO"
                            : wing.wing === "definitivo"
                              ? "FINAL DEFINITIVO • DESCOBERTO"
                              : `DESFECHO DO CAPÍTULO ${entry.chapter ? CHAPTER_ROMAN[entry.chapter] : ""} • DESCOBERTO`}
                        </p>
                        <h3 className="font-display mt-2 text-lg font-black leading-tight text-[#f0e6d2]">
                          {entry.title}
                        </h3>
                        <p className="font-story mt-1.5 text-[16px] italic leading-relaxed text-[#d8cfb8]">
                          {entry.subtitle}
                        </p>
                        <div className="mt-3 flex items-center gap-3">
                          <p className="min-w-0 flex-1 text-xs tracking-wider text-[#a09b8c]">
                            {profileName ? `${profileName} • ` : ""}
                            {discoveredAt
                              ? `descoberto em ${new Date(discoveredAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })}`
                              : "descoberto neste perfil"}
                          </p>
                          {wing.wing === "desfecho" && (
                            <DownloadArtButton
                              src={SCENES[entry.scene].src}
                              fileName={artFileName(`final ${entry.title}`)}
                              label={`Baixar a imagem do final ${entry.title}`}
                            />
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}

function RouteMapScreen({
  visited,
  profileName,
  unlockedChapter,
  decisions,
  endings,
  endingsMeta,
}: {
  visited: string[];
  profileName: string | null;
  unlockedChapter: ChapterNumber;
  decisions: DecisionEntry[];
  endings: string[];
  endingsMeta: Record<string, string>;
}) {
  const visitedSet = new Set(visited);
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <h1 className="font-display flex items-center gap-2.5 text-2xl font-black leading-tight tracking-wide sm:gap-3 sm:text-3xl">
        <Route className="h-7 w-7 shrink-0 text-[#c8aa6e] sm:h-8 sm:w-8" aria-hidden /> CRÔNICA DA MARÉ
      </h1>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        Os caminhos, as decisões e as consequências de{" "}
        {profileName ?? "você"} em Porto Cinzento, capítulo a capítulo.
        Cenas não visitadas aparecem só como sombra — sem nome, sem spoiler.
        A Crônica é um registro, não uma porta: escolha feita não tem
        volta, aqui você vê o caminho percorrido — não o desfaz.
      </p>
      {(decisions.length > 0 || endings.length > 0) && (
        <section className="gold-frame mt-6 bg-[#0a1428] p-5" aria-label="Linha do tempo de consequências">
          <h2 className="font-display flex items-start gap-2 text-[13px] font-black leading-snug tracking-[0.14em] text-[#c8aa6e] sm:text-sm sm:tracking-[0.25em]">
            <History className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> LINHA DO TEMPO — O QUE A VILA ANOTOU
          </h2>
          {decisions.length > 0 ? (
            <ol className="mt-4 space-y-3 border-l border-[#463714] pl-5">
              {decisions.map((entry) => (
                <li key={entry.flag} className="relative">
                  <span aria-hidden className="absolute -left-[25px] top-1.5 h-2 w-2 rotate-45 bg-[#c8aa6e]" />
                  <p className="font-display text-[11px] font-bold tracking-[0.2em] text-[#0ac8b9]">
                    CAPÍTULO {CHAPTER_ROMAN[(Math.min(7, Math.max(1, entry.chapter)) as ChapterNumber)]} • {entry.kind.toUpperCase()} • {entry.who.toUpperCase()}
                    {entry.when ? ` • ${entry.when.toUpperCase()}` : " • ANTES DESTA VERSÃO"}
                  </p>
                  <p className="font-story mt-0.5 text-[16px] leading-relaxed text-[#d8cfb8]">{entry.text}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="font-story mt-3 text-[16px] italic text-[#a09b8c]">
              Nenhuma decisão registrada na partida atual — favores, mentiras,
              promessas e rituais entram aqui conforme acontecem.
            </p>
          )}
          {endings.length > 0 && (
            <p className="mt-4 border-t border-[#463714] pt-3 text-xs leading-relaxed tracking-wider text-[#a09b8c]">
              REGISTROS DE FIM NESTE PERFIL:{" "}
              {CHAPTER_OUTCOME_IDS.filter((id) => endings.includes(id)).length}/{CHAPTER_OUTCOME_IDS.length} desfechos •{" "}
              {DEFINITIVE_ENDING_IDS.filter((id) => endings.includes(id)).length}/{DEFINITIVE_ENDING_IDS.length} definitivos •{" "}
              {SECRET_ENDING_IDS.filter((id) => endings.includes(id)).length}/{SECRET_ENDING_IDS.length} secretos
              {Object.keys(endingsMeta).length > 0
                ? ` • último registro em ${new Date(Math.max(...Object.values(endingsMeta).map((d) => new Date(d).getTime()))).toLocaleDateString("pt-BR")}`
                : ""}
            </p>
          )}
        </section>
      )}
      {([1, 2, 3, 4, 5, 6, 7] as ChapterNumber[]).map((chapter) => {
        const chapterNodes = Object.values(NODES).filter(
          (node) =>
            chapterOfNodeId(node.id) === chapter && !INTERLUDE_NODES.has(node.id),
        );
        const visitedInChapter = visited.filter(
          (nodeId) =>
            chapterOfNodeId(nodeId) === chapter && !INTERLUDE_NODES.has(nodeId),
        );
        const locked = chapter > unlockedChapter;
        const locations: string[] = [];
        for (const nodeId of visitedInChapter) {
          const location = NODES[nodeId]?.location;
          if (location && !locations.includes(location)) locations.push(location);
        }
        const percent = chapterNodes.length
          ? Math.round((visitedInChapter.length / chapterNodes.length) * 100)
          : 0;
        return (
          <section
            key={chapter}
            className="gold-frame mt-5 bg-[#0a1428] p-5"
            aria-label={
              locked
                ? `Capítulo ${CHAPTER_ROMAN[chapter]} bloqueado neste perfil`
                : `Rotas do Capítulo ${CHAPTER_ROMAN[chapter]}: ${visitedInChapter.length} de ${chapterNodes.length} cenas visitadas`
            }
          >
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-lg font-black tracking-wide">
                CAPÍTULO {CHAPTER_ROMAN[chapter]}
                {!locked && CHAPTERS[chapter - 1]
                  ? ` — ${CHAPTERS[chapter - 1]?.title.toUpperCase()}`
                  : ""}
              </h2>
              {locked ? (
                <span className="flex items-center gap-1.5 border border-[#463714] px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#a09b8c]">
                  <Lock className="h-3.5 w-3.5" aria-hidden /> BLOQUEADO
                </span>
              ) : (
                <span className="text-xs font-semibold tracking-wider text-[#0ac8b9]">
                  {visitedInChapter.length} de {chapterNodes.length} cenas • {percent}%
                </span>
              )}
            </div>
            {locked ? (
              <p className="font-story mt-2 text-[16px] italic text-[#a09b8c]">
                Conclua o capítulo anterior neste perfil para revelar este
                mapa. Nada aqui estraga a experiência.
              </p>
            ) : (
              <>
                <div
                  className="mt-3 h-2 border border-[#463714] bg-[#050d1a]"
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progresso de rotas do Capítulo ${CHAPTER_ROMAN[chapter]}: ${percent}%`}
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#785a28] to-[#c8aa6e]"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                {locations.length ? (
                  <ol className="mt-4 flex flex-wrap items-center gap-2">
                    {locations.map((location, index) => (
                      <li key={location} className="flex items-center gap-2">
                        {index > 0 && (
                          <span aria-hidden className="text-[#785a28]">→</span>
                        )}
                        <span className="border border-[#785a28] bg-[#0e1a2e] px-2.5 py-1.5 text-xs font-semibold tracking-wide text-[#f0e6d2]">
                          {location}
                        </span>
                      </li>
                    ))}
                    {visitedInChapter.length < chapterNodes.length && (
                      <li className="flex items-center gap-2">
                        <span aria-hidden className="text-[#463714]">→</span>
                        <span className="border border-[#463714] bg-[#050d1a] px-2.5 py-1.5 text-xs font-semibold tracking-[0.2em] text-[#a09b8c]">
                          ??? × {chapterNodes.length - visitedInChapter.length} cenas
                          na sombra
                        </span>
                      </li>
                    )}
                  </ol>
                ) : (
                  <p className="font-story mt-3 text-[16px] italic text-[#a09b8c]">
                    Nenhuma cena visitada ainda neste capítulo. A rota inteira
                    está na sombra.
                  </p>
                )}
                <p className="mt-3 text-xs text-[#a09b8c]">
                  {visitedSet.size} cenas visitadas no total neste perfil
                  (incluindo sonhos, rituais e interlúdios).
                </p>
              </>
            )}
          </section>
        );
      })}
    </main>
  );
}

function SettingsScreen({
  settings,
  difficulty,
  onDifficultyChange,
  onChange,
  onBack,
  onReset,
  saves,
  profileName,
  onDeleteSave,
  hasProfile,
  onCreateProfile,
  onReport,
}: {
  settings: Settings;
  difficulty: Difficulty;
  onDifficultyChange: (next: Difficulty) => void;
  onChange: (next: Settings) => void;
  onBack: () => void;
  onReset: () => void;
  saves: SaveRow[];
  profileName: string;
  onDeleteSave: (slot: number) => void;
  hasProfile: boolean;
  onCreateProfile: () => void;
  onReport: () => void;
}) {
  const segment = <T extends string>(
    label: string,
    value: T,
    options: { value: T; label: string }[],
    apply: (v: T) => void,
  ) => (
    <div className="border border-[#463714] bg-[#0e1a2e] p-4">
      <p className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
        {label.toUpperCase()}
      </p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => apply(option.value)}
            className={`px-3.5 py-2.5 text-sm font-semibold ${
              value === option.value
                ? "border border-[#c8aa6e] bg-[#16263f] text-[#f0e6d2]"
                : "border border-[#463714] text-[#a09b8c] hover:border-[#785a28]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );

  const toggle = (
    label: string,
    description: string,
    value: boolean,
    apply: (v: boolean) => void,
    icon?: React.ReactNode,
  ) => (
    <div className="flex items-center gap-4 border border-[#463714] bg-[#0e1a2e] p-4">
      <div className="min-w-0 flex-1">
        <p className="font-display flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
          {icon}
          {label.toUpperCase()}
        </p>
        <p className="font-story mt-1 text-[15px] text-[#a09b8c]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={() => apply(!value)}
        // Alvo de toque de 44px; a pista visual continua com 32px.
        className="relative h-11 w-14 shrink-0"
      >
        <span
          aria-hidden
          className={`absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 rounded-full border transition-colors ${
            value ? "border-[#0ac8b9] bg-[#005a82]" : "border-[#463714] bg-[#050d1a]"
          }`}
        />
        <span
          aria-hidden
          className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-[#f0e6d2] transition-all ${
            value ? "left-7" : "left-1"
          }`}
          style={{ height: 22, width: 22 }}
        />
      </button>
    </div>
  );

  const slider = (
    label: string,
    value: number,
    apply: (v: number) => void,
  ) => (
    <div className="border border-[#463714] bg-[#0e1a2e] p-4">
      <label
        htmlFor={`volume-${label}`}
        className="font-display flex items-center justify-between text-xs font-bold tracking-[0.25em] text-[#c8aa6e]"
      >
        {label.toUpperCase()}
        <span className="tabular-nums text-[#f0e6d2]">{value}%</span>
      </label>
      <input
        id={`volume-${label}`}
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        aria-label={label}
        onChange={(e) => apply(Number(e.target.value))}
        className="mt-3 w-full accent-[#c8aa6e]"
      />
    </div>
  );

  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-12 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display min-w-0 break-words text-2xl font-black tracking-wide sm:text-3xl">CONFIGURAÇÕES</h1>
        <button
          type="button"
          onClick={onBack}
          className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.2em]"
        >
          VOLTAR
        </button>
      </div>

      <h2 className="font-display mt-8 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
        {hasProfile ? `DIFICULDADE DE ${profileName.toUpperCase()}` : "DIFICULDADE"}
      </h2>
      {!hasProfile && (
        <div className="mt-3 flex flex-wrap items-center gap-3 border border-[#463714] bg-[#0e1a2e] p-4">
          <p className="font-story min-w-0 flex-1 text-[16px] text-[#a09b8c]">
            A dificuldade é de cada jogador. Crie um perfil para escolher o
            modo — as outras configurações abaixo já funcionam.
          </p>
          <button
            type="button"
            onClick={onCreateProfile}
            className="btn-play font-display shrink-0 px-4 py-2.5 text-xs font-black tracking-[0.18em]"
          >
            CRIAR PERFIL
          </button>
        </div>
      )}
      <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label="Dificuldade">
        {(Object.keys(DIFFICULTY_INFO) as Difficulty[]).map((mode) => (
          <button
            key={mode}
            type="button"
            disabled={!hasProfile}
            aria-pressed={hasProfile && difficulty === mode}
            onClick={() => onDifficultyChange(mode)}
            className={`border p-3.5 text-left ${
              difficulty === mode
                ? "border-[#c8aa6e] bg-[#16263f]"
                : "border-[#463714] bg-[#0e1a2e] hover:border-[#785a28]"
            }`}
          >
            <span className="font-display block text-sm font-black tracking-[0.18em] text-[#f0e6d2]">
              {difficultyInfo(mode).label.toUpperCase()}
              {hasProfile && difficulty === mode ? " ✓ ATIVO" : ""}
            </span>
            <span className="font-story mt-1 block text-[14px] leading-snug text-[#a09b8c]">
              {difficultyInfo(mode).description}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-[#a09b8c]">
        Mudar de modo vale daqui em diante, sem punição retroativa nem apagar
        progresso. O final de loucura aos 120h existe nos três modos.
      </p>

      <h2 className="font-display mt-8 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
        LEITURA E ACESSIBILIDADE
      </h2>
      <div className="mt-3 grid gap-3">
        {segment("Velocidade do texto", settings.textSpeed, [
          { value: "lenta", label: "Lenta" },
          { value: "normal", label: "Normal" },
          { value: "rapida", label: "Rápida" },
          { value: "instantanea", label: "Instantânea" },
        ], (v) => onChange({ ...settings, textSpeed: v }))}
        {segment("Tamanho da fonte da história", settings.fontSize, [
          { value: "pequena", label: "Pequena" },
          { value: "media", label: "Média" },
          { value: "grande", label: "Grande" },
        ], (v) => onChange({ ...settings, fontSize: v }))}
        {segment("Altura de linha", settings.lineHeight, [
          { value: "compacta", label: "Compacta" },
          { value: "normal", label: "Normal" },
          { value: "espacosa", label: "Espaçosa" },
        ], (v) => onChange({ ...settings, lineHeight: v }))}
        {segment("Largura do texto no modo imersivo", settings.immersiveWidth, [
          { value: "estreita", label: "Estreita" },
          { value: "normal", label: "Normal" },
          { value: "larga", label: "Larga" },
        ], (v) => onChange({ ...settings, immersiveWidth: v }))}
        {segment("Tema de leitura", settings.readingTheme, [
          { value: "noite", label: "Noite" },
          { value: "sepia", label: "Papel sépia" },
        ], (v) => onChange({ ...settings, readingTheme: v }))}
        <div
          className={`gold-frame relative bg-[#0a1428] px-5 pb-4 pt-5 ${settings.readingTheme === "sepia" ? "reading-sepia-panel" : ""}`}
          aria-label="Prévia do conforto de leitura"
        >
          <span className={`font-display absolute -top-3 left-4 border border-[#c8aa6e] bg-[#091428] px-3 py-1 text-[11px] font-black tracking-[0.22em] text-[#c8aa6e] ${settings.readingTheme === "sepia" ? "sepia-chip" : ""}`}>
            PRÉVIA DE LEITURA
          </span>
          <p
            style={{ lineHeight: readingLineHeight(settings, false) }}
            className={`font-story text-[#f0e6d2] ${settings.fontSize === "pequena" ? "text-[17px]" : settings.fontSize === "grande" ? "text-[23px]" : "text-[20px]"} ${settings.readingTheme === "sepia" ? "sepia-ink" : ""}`}
          >
            A maré recuou além do que qualquer mapa antigo ousava desenhar, e
            no lodo exposto as ruas da cidade submersa brilhavam como linhas
            de um livro aberto. Você contou as janelas acesas: três. Contou
            de novo: quatro.
          </p>
          <p className={`mt-2 text-[11px] tracking-[0.2em] text-[#a09b8c] ${settings.readingTheme === "sepia" ? "sepia-dim" : ""}`}>
            FONTE {settings.fontSize.toUpperCase()} • LINHA{" "}
            {settings.lineHeight.toUpperCase()} • TEMA{" "}
            {settings.readingTheme === "sepia" ? "PAPEL SÉPIA" : "NOITE"} •
            IMERSIVO {settings.immersiveWidth.toUpperCase()}
          </p>
        </div>
        {toggle(
          "Abrir cenas no modo imersivo",
          "A história ocupa a tela inteira: a ilustração vira o fundo, relógio, sono e clareza viram uma barrinha discreta no topo e o texto lê num painel confortável. Na cena, entra pelo menu de Pausa; dentro do modo, PAUSA e SAIR ficam no topo, na mesma linha da barrinha e no mesmo lugar da Pausa de antes — nunca sobre o texto ou as escolhas. A preferência fica lembrada.",
          settings.immersiveScenes,
          (v) => onChange({ ...settings, immersiveScenes: v }),
          <Maximize2 className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Toque para avançar o texto",
          "Teste interno: tocar em qualquer lugar da cena (fora de botões e escolhas) completa o texto em digitação e depois avança, no modo normal e no imersivo. Desligue se preferir só o botão de continuar.",
          settings.tapAdvance,
          (v) => onChange({ ...settings, tapAdvance: v }),
          <Play className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Confirmar sono perigoso",
          "Antes de dormir em lugar improvisado ou perigoso, o jogo mostra uma confirmação com o lugar, a qualidade do sono, as horas e os riscos. Sono em lugar seguro nunca pergunta. Desligue se preferir dormir direto.",
          settings.confirmDangerousSleep,
          (v) => onChange({ ...settings, confirmDangerousSleep: v }),
          <BedDouble className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Animação de abertura",
          "Ao abrir o jogo, o farol acende sobre Porto Cinzento com uma trilha suave de mar e sino, por cerca de seis segundos e meio. Toque, clique ou qualquer tecla pula na hora. Desligue para ir direto ao menu — a abertura continua revisível em Jogo > Apresentação > Ver a abertura.",
          settings.showIntro,
          (v) => onChange({ ...settings, showIntro: v }),
          <Play className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Reduzir animações",
          "Desliga transições de cena, tremores, pulsos e movimentos da interface.",
          settings.reduceMotion,
          (v) => onChange({ ...settings, reduceMotion: v }),
          <Pause className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Alto contraste",
          "Texto e bordas mais fortes para leitura em qualquer luz.",
          settings.highContrast,
          (v) => onChange({ ...settings, highContrast: v }),
          <Eye className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Fonte mais legível",
          "Fonte sem serifa, com espaçamento maior entre letras e linhas na história.",
          settings.readableFont,
          (v) => onChange({ ...settings, readableFont: v }),
          <BookOpen className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Efeitos visuais",
          "Vinheta sombria, tremor ao perder clareza, sombras das alucinações e transições de cena.",
          settings.effects,
          (v) => onChange({ ...settings, effects: v }),
          <Sparkles className="h-4 w-4" aria-hidden />,
        )}
      </div>

      <h2 className="font-display mt-8 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
        SOM
      </h2>
      <div className="mt-3 grid gap-3">
        {toggle(
          "Paisagem sonora",
          "Mar, vento do farol, ambiente da vila e da cidade submersa, sussurros que crescem com a privação de sono, tema de menu e cliques discretos. Começa só depois do primeiro toque.",
          settings.ambientSound,
          (v) => onChange({ ...settings, ambientSound: v, muted: v ? settings.muted : settings.muted }),
          settings.ambientSound && !settings.muted ? (
            <Volume2 className="h-4 w-4" aria-hidden />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden />
          ),
        )}
        {toggle(
          "Trilha por ambiente",
          "Teste interno: cada lugar ganha uma paisagem sonora própria, gerada na hora — o cais tem maré, madeira e gaivotas; a pensão, lareira e relógio; a caverna, goteiras e um drone profundo; o Mar de Vidro, quase silêncio. A trilha troca com um crossfade suave ao mudar de lugar. Desligue para voltar ao som clássico (mar, vento e zumbido em todo lugar).",
          settings.envTracks,
          (v) => onChange({ ...settings, envTracks: v }),
          <Music className="h-4 w-4" aria-hidden />,
        )}
        {toggle(
          "Silenciar tudo",
          "Corta todo o som do jogo sem perder os volumes escolhidos.",
          settings.muted,
          (v) => onChange({ ...settings, muted: v }),
          <VolumeX className="h-4 w-4" aria-hidden />,
        )}
        {slider("Volume geral", settings.volumeMaster, (v) =>
          onChange({ ...settings, volumeMaster: v }),
        )}
        {slider("Volume do ambiente", settings.volumeAmbient, (v) =>
          onChange({ ...settings, volumeAmbient: v }),
        )}
        {slider("Volume dos efeitos", settings.volumeEffects, (v) =>
          onChange({ ...settings, volumeEffects: v }),
        )}
        {toggle(
          "Confirmar ao sair da partida",
          "Pergunta antes de voltar ao menu durante o jogo. O progresso é salvo automaticamente de qualquer forma.",
          settings.confirmExit,
          (v) => onChange({ ...settings, confirmExit: v }),
          <Shield className="h-4 w-4" aria-hidden />,
        )}
      </div>

      <h2 className="font-display mt-8 text-sm font-black tracking-[0.25em] text-[#c8aa6e]">
        AJUDA
      </h2>
      <div className="mt-3 grid gap-3">
        <button
          type="button"
          onClick={onReport}
          className="btn-gold flex min-h-[64px] items-center gap-3 px-4 py-3 text-left"
        >
          <Bug className="h-5 w-5 shrink-0 text-[#c8aa6e]" aria-hidden />
          <span className="min-w-0">
            <span className="font-display block text-sm font-bold tracking-[0.14em] text-[#f0e6d2]">
              REPORTAR PROBLEMA
            </span>
            <span className="mt-0.5 block text-[13px] leading-snug text-[#a09b8c]">
              Travou, quebrou ou ficou estranho? Monta o relatório com o
              contexto técnico, pronto para colar — sem conteúdo do seu save.
            </span>
          </span>
        </button>
      </div>

      <h2 className="font-display mt-10 flex items-center gap-2 text-lg font-black tracking-[0.2em] text-[#c8aa6e]">
        <Shield className="h-5 w-5" aria-hidden /> PROTEÇÃO DO JOGO
      </h2>
      <p className="font-story mt-2 text-[16px] leading-relaxed text-[#a09b8c]">
        {hasProfile ? (
          <>
            Os saves abaixo pertencem ao perfil de <strong>{profileName}</strong>.
            Cada jogador tem os seus; apagar um save ou o progresso deste
            perfil é permanente e não afeta os outros.
          </>
        ) : (
          "Nenhum perfil criado ainda — quando houver um jogador, os saves dele aparecem aqui."
        )}
      </p>
      <div className="mt-4 grid gap-3">
        {saves.length === 0 ? (
          <p className="font-story border border-[#463714] bg-[#0e1a2e] p-4 text-[#a09b8c]">
            Nenhum save guardado para {profileName} no momento.
          </p>
        ) : (
          saves.map((row) => (
            <div
              key={row.slot}
              className="flex flex-wrap items-center gap-2.5 border border-[#463714] bg-[#0e1a2e] px-3 py-3 sm:gap-3 sm:px-4"
            >
              <Save className="h-5 w-5 shrink-0 text-[#c8aa6e]" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-display break-words text-sm font-bold tracking-wider">
                  {row.slot === 0
                    ? "AUTOMÁTICO"
                    : row.label
                      ? row.label.toUpperCase()
                      : `ESPAÇO ${row.slot}`}{" "}
                  — {row.locationLabel.toUpperCase()}
                </p>
                <p className="truncate text-xs text-[#a09b8c]">
                  {row.playerName} • Dia {row.day}, {formatClock(row.clockMinutes)} •{" "}
                  {formatSaveDate(row.updatedAt)}
                </p>
              </div>
              {confirmDeleteSlot === row.slot ? (
                <span className="flex shrink-0 flex-col gap-1.5">
                  <button
                    type="button"
                    aria-label={`Confirmar apagar save ${row.slot === 0 ? "automático" : `do espaço ${row.slot}`}`}
                    onClick={() => {
                      onDeleteSave(row.slot);
                      setConfirmDeleteSlot(null);
                    }}
                    className="border border-[#c0392b] bg-[#3d0f0f] px-3 py-2.5 text-xs font-black text-[#f0e6d2]"
                  >
                    APAGAR MESMO
                  </button>
                  <button
                    type="button"
                    aria-label="Cancelar apagar save"
                    onClick={() => setConfirmDeleteSlot(null)}
                    className="btn-gold px-3 py-2 text-xs font-bold"
                  >
                    CANCELAR
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Apagar save ${row.slot === 0 ? "automático" : `do espaço ${row.slot}`}`}
                  onClick={() => setConfirmDeleteSlot(row.slot)}
                  className="flex min-h-11 items-center gap-1.5 border border-[#463714] px-3 py-2.5 text-xs font-semibold text-[#e0b4a8] hover:border-[#c0392b]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden /> Apagar
                </button>
              )}
            </div>
          ))
        )}
        {hasProfile && (
          <button
            type="button"
            onClick={onReset}
            className="font-display flex items-center justify-center gap-2 border border-[#c0392b] bg-[#2a0d0d] px-4 py-3.5 text-sm font-black tracking-[0.2em] text-[#f0e6d2]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            APAGAR O PROGRESSO DE {profileName.toUpperCase()}
          </button>
        )}
      </div>
    </main>
  );
}

// --- v9.6: platina "A Vigília Completa" ------------------------------------
// Tela "Rumo à platina" + pistas da maré em dois níveis + cerimônia.
// Anti-spoiler: finais faltantes aparecem só por contagem/capítulo (nunca
// título), rituais não feitos como "ritual não descoberto" e itens de
// capítulo bloqueado não ganham pista específica.

type PlatinumInput = Parameters<typeof platinumCounts>[0];

interface MissingItem {
  key: string;
  label: string;
  detail?: string;
  hint: TideHint | null;
  lockedChapter?: number;
}

function TideHintItem({ item }: { item: MissingItem }) {
  const [level, setLevel] = useState(0);
  if (item.lockedChapter) {
    return (
      <li className="border border-[#463714] bg-[#0a1428] px-4 py-3 opacity-80">
        <p className="flex items-center gap-2 font-story text-[16px] text-[#d8cfb8]">
          <Lock className="h-4 w-4 shrink-0 text-[#a09b8c]" aria-hidden />
          {item.label}
        </p>
        <p className="font-story mt-1 pl-6 text-[14px] italic text-[#a09b8c]">
          Desbloqueie o Capítulo{" "}
          {CHAPTER_ROMAN[item.lockedChapter as ChapterNumber]} neste perfil
          para a maré sussurrar pistas sobre isto.
        </p>
      </li>
    );
  }
  const hint = item.hint;
  return (
    <li className="border border-[#463714] bg-[#0a1428] px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="min-w-0 flex-1 font-story text-[16px] text-[#d8cfb8]">
          {item.label}
          {item.detail && (
            <span className="ml-2 text-[13px] font-semibold tracking-wide text-[#0ac8b9]">
              {item.detail}
            </span>
          )}
        </p>
        {hint && (
          <button
            type="button"
            aria-expanded={level > 0}
            aria-label={
              level === 0
                ? `Ouvir um sussurro da maré sobre: ${item.label}`
                : level === 1
                  ? `Pedir a pista direta sobre: ${item.label}`
                  : `Esconder as pistas sobre: ${item.label}`
            }
            onClick={() => setLevel((value) => (value + 1) % 3)}
            className="btn-gold font-display min-h-11 shrink-0 px-3.5 text-[11px] font-bold tracking-[0.16em]"
          >
            {level === 0
              ? "OUVIR SUSSURRO"
              : level === 1
                ? "PISTA DIRETA"
                : "ESCONDER PISTAS"}
          </button>
        )}
      </div>
      {hint && level >= 1 && (
        <p className="font-story mt-2 border-l-2 border-[#785a28] pl-3 text-[15px] italic leading-relaxed text-[#d8cfb8]">
          <span className="font-display block text-[10px] font-bold not-italic tracking-[0.25em] text-[#c8aa6e]">
            SUSSURRO DA MARÉ
          </span>
          {hint.whisper}
        </p>
      )}
      {hint && level >= 2 && (
        <p className="font-story mt-2 border-l-2 border-[#0ac8b9] pl-3 text-[15px] leading-relaxed text-[#d8cfb8]">
          <span className="font-display block text-[10px] font-bold tracking-[0.25em] text-[#0ac8b9]">
            PISTA DIRETA
          </span>
          {hint.direct}
        </p>
      )}
    </li>
  );
}

function achievementProgressLabel(
  id: string,
  input: PlatinumInput,
  counts: ReturnType<typeof platinumCounts>,
): string | undefined {
  const endingsOf = (chapter: number) =>
    Object.entries(ENDING_HINTS).filter(
      ([endingId, hint]) =>
        hint.chapter === chapter && input.endings.includes(endingId),
    ).length;
  switch (id) {
    case "todos-finais":
      return `${endingsOf(1)}/5 finais do Capítulo I`;
    case "todos-finais-cap2":
      return `${endingsOf(2)}/3 finais do Capítulo II`;
    case "todos-finais-cap3":
      return `${endingsOf(3)}/3 finais do Capítulo III`;
    case "todos-finais-cap4":
      return `${endingsOf(4)}/3 finais do Capítulo IV`;
    case "todos-finais-cap5":
      return `${endingsOf(5)}/3 finais do Capítulo V`;
    case "todos-finais-cap6":
      return `${endingsOf(6)}/4 finais do Capítulo VI`;
    case "codex-completo":
      return `${counts.codex}/${CODEX.length} registros`;
    case "album-lugares":
      return `${Math.min(counts.places, 8)}/8 lugares`;
    case "paginas-de-tobias":
      return `${counts.pages}/${DIARY_PAGES.length} páginas`;
    case "contos-da-vila":
      return `${counts.tales}/${NPC_TALES.length} contos`;
    case "primeiro-ritual":
      return `${counts.rituals}/${RITUALS.length} rituais`;
    case "primeiro-final":
    case "final-cap2":
    case "final-cap3":
    case "final-cap4":
    case "final-cap5":
    case "final-cap6":
    case "final-cap7":
      return `${counts.endings}/${TOTAL_ENDINGS} finais no perfil`;
    default:
      return undefined;
  }
}

function PlatinumScreen({
  input,
  profileName,
  unlockedChapter,
  platinumUnlockedAt,
  onBack,
  onChapters,
}: {
  input: PlatinumInput;
  profileName: string | null;
  unlockedChapter: ChapterNumber;
  platinumUnlockedAt: string | null;
  ngPlus: number;
  onBack: () => void;
  onChapters: () => void;
}) {
  const counts = platinumCounts(input);
  const done = counts.platinumUnlocked;
  const isLockedChapter = (chapter: number | null | undefined) =>
    chapter != null && chapter > unlockedChapter;

  const categories = [
    { label: "Conquistas", value: counts.achievements, max: ACHIEVEMENTS.length },
    { label: `Registros de fim (${CHAPTER_OUTCOME_IDS.length} desfechos + ${DEFINITIVE_ENDING_IDS.length} definitivos + ${SECRET_ENDING_IDS.length} secretos)`, value: counts.endings, max: TOTAL_ENDINGS },
    { label: "Páginas de Tobias", value: counts.pages, max: DIARY_PAGES.length },
    { label: "Codex", value: counts.codex, max: CODEX.length },
    { label: "Álbum de lugares", value: counts.places, max: PLACES.length },
    { label: "Rituais", value: counts.rituals, max: RITUALS.length },
    { label: "Contos da Vila", value: counts.tales, max: NPC_TALES.length },
  ];

  const endingsByChapter = [1, 2, 3, 4, 5, 6, 7].map((chapter) => {
    const ids = Object.entries(ENDING_HINTS)
      .filter(([, hint]) => hint.chapter === chapter)
      .map(([id]) => id);
    return {
      chapter,
      found: ids.filter((id) => input.endings.includes(id)).length,
      max: ids.length,
      locked: isLockedChapter(chapter),
    };
  });
  const specialFound = input.endings.includes("loucura-vigilia-120");

  // Finais faltantes: contagem por capítulo, sem título. Capítulo
  // desbloqueado ganha um item por final faltante (só "Final não
  // descoberto"); bloqueado vira uma linha única sem pista.
  const endingItems: MissingItem[] = [];
  for (const row of endingsByChapter) {
    const missing = Object.entries(ENDING_HINTS).filter(
      ([id, hint]) => hint.chapter === row.chapter && !input.endings.includes(id),
    );
    if (row.locked) {
      if (missing.length) {
        endingItems.push({
          key: `finais-cap-${row.chapter}`,
          label: `${missing.length} ${missing.length === 1 ? "final" : "finais"} num capítulo ainda bloqueado`,
          hint: null,
          lockedChapter: row.chapter,
        });
      }
    } else {
      missing.forEach(([id], index) => {
        endingItems.push({
          key: `final-${id}`,
          label: `Final não descoberto ${index + 1} do Capítulo ${CHAPTER_ROMAN[row.chapter as ChapterNumber]}`,
          hint: ENDING_HINTS[id] ?? null,
        });
      });
    }
  }
  if (!specialFound) {
    endingItems.push({
      key: "final-especial",
      label: "O final especial, fora dos capítulos",
      hint: ENDING_HINTS["loucura-vigilia-120"] ?? null,
    });
  }

  const pageItems: MissingItem[] = DIARY_PAGES.filter(
    (page) => !input.codex.includes(page.codexId),
  ).map((page) => {
    const hint = PAGE_HINTS[page.codexId] ?? null;
    const locked = isLockedChapter(hint?.chapter);
    return {
      key: `pagina-${page.codexId}`,
      label: locked
        ? "Uma página de Tobias num capítulo ainda bloqueado"
        : `Página ${page.n} do diário de Tobias`,
      hint: locked ? null : hint,
      lockedChapter: locked ? (hint?.chapter ?? undefined) : undefined,
    };
  });

  const ritualItems: MissingItem[] = RITUALS.filter(
    (ritual) => !input.rituals.includes(ritual.id),
  ).map((ritual) => ({
    key: `ritual-${ritual.id}`,
    label: "Ritual não descoberto",
    hint: RITUAL_HINTS[ritual.id] ?? null,
  }));

  const achievementItems: MissingItem[] = ACHIEVEMENTS.filter(
    (achievement) => !input.achievements.includes(achievement.id),
  ).map((achievement) => {
    const hint = ACHIEVEMENT_HINTS[achievement.id] ?? null;
    const locked = isLockedChapter(hint?.chapter);
    return {
      key: `conquista-${achievement.id}`,
      label: locked ? "Conquista de um capítulo ainda bloqueado" : achievement.title,
      detail: locked
        ? undefined
        : achievementProgressLabel(achievement.id, input, counts),
      hint: locked ? null : hint,
      lockedChapter: locked ? (hint?.chapter ?? undefined) : undefined,
    };
  });

  const pageCodexIds = new Set(DIARY_PAGES.map((page) => page.codexId));
  const taleCodexIds = new Set(NPC_TALES.map((tale) => tale.codexId));
  const codexItems: MissingItem[] = CODEX.filter(
    (entry) =>
      !input.codex.includes(entry.id) &&
      !pageCodexIds.has(entry.id) &&
      !taleCodexIds.has(entry.id),
  ).map((entry) => {
    const hint = CODEX_HINTS[entry.id] ?? null;
    const locked = isLockedChapter(hint?.chapter);
    return {
      key: `codex-${entry.id}`,
      label: locked
        ? "Registro selado de um capítulo ainda bloqueado"
        : `Registro selado • ${entry.category}`,
      hint: locked ? null : hint,
      lockedChapter: locked ? (hint?.chapter ?? undefined) : undefined,
    };
  });

  const placeItems: MissingItem[] = PLACES.filter(
    (place) => !input.places.includes(place.id),
  ).map((place) => {
    const hint = PLACE_HINTS[place.id] ?? null;
    const locked = isLockedChapter(hint?.chapter);
    const secret = place.id === SECRET_PLACE_ID;
    return {
      key: `lugar-${place.id}`,
      label: locked
        ? "Lugar não visitado num capítulo ainda bloqueado"
        : secret
          ? "Um lugar secreto do álbum"
          : "Lugar não visitado do álbum",
      hint: locked ? null : hint,
      lockedChapter: locked ? (hint?.chapter ?? undefined) : undefined,
    };
  });

  const taleItems: MissingItem[] = NPC_TALES.filter(
    (tale) => !input.codex.includes(tale.codexId),
  ).map((tale) => ({
    key: `conto-${tale.id}`,
    label: `Conto não lido • ${tale.npcName}`,
    hint: TALE_HINTS[tale.id] ?? null,
  }));

  const sections: { title: string; items: MissingItem[] }[] = [
    { title: "FINAIS QUE FALTAM", items: endingItems },
    { title: "PÁGINAS DE TOBIAS QUE FALTAM", items: pageItems },
    { title: "RITUAIS QUE FALTAM", items: ritualItems },
    { title: "CONQUISTAS QUE FALTAM", items: achievementItems },
    { title: "REGISTROS DO CODEX QUE FALTAM", items: codexItems },
    { title: "LUGARES DO ÁLBUM QUE FALTAM", items: placeItems },
    { title: "CONTOS QUE FALTAM", items: taleItems },
  ].filter((section) => section.items.length > 0);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display flex items-center gap-2.5 text-2xl font-black leading-tight tracking-wide sm:gap-3 sm:text-3xl">
          <Trophy className="h-7 w-7 shrink-0 text-[#d7dde8] sm:h-8 sm:w-8" aria-hidden /> RUMO À PLATINA
        </h1>
        <button
          type="button"
          onClick={onBack}
          className="btn-gold font-display px-4 py-2.5 text-xs font-bold tracking-[0.2em]"
        >
          VOLTAR AO MENU
        </button>
      </div>
      <p className="font-story mt-2 max-w-2xl text-lg leading-relaxed text-[#a09b8c]">
        A conquista master de Porto Cinzento
        {profileName ? ` para ${profileName}` : ""}:{" "}
        <strong className="text-[#f0e6d2]">A Vigília Completa</strong>. Ela
        soma todas as partidas e New Game+ deste perfil — as{" "}
        {ACHIEVEMENTS.length} conquistas, o álbum completo (
        {PLACES.length}/{PLACES.length} lugares) e os {RITUALS.length}{" "}
        rituais realizados ao menos uma vez. Vale em qualquer dificuldade.
        Toque num item que falta para pedir uma pista da maré.
      </p>

      <section className="gold-frame mt-6 overflow-hidden bg-[#0a1428] md:grid md:grid-cols-[300px_1fr]">
        <InkImg
          src={platinaVigiliaCompleta}
          small={platinaVigiliaCompleta540}
          widths={[540, 900]}
          sizes="(max-width: 768px) 100vw, 300px"
          alt={PLATINUM_ART_ALT}
          className={`h-80 w-full object-cover object-top md:h-full md:min-h-[520px] ${
            done ? "" : "grayscale brightness-[0.5]"
          }`}
        />
        <div className="p-5 sm:p-6">
          <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-[#d7dde8]">
            <Trophy className="h-4 w-4" aria-hidden />
            {done ? "PLATINA CONQUISTADA" : "CONQUISTA MASTER • PLATINA"}
          </p>
          <h2 className="font-display mt-2 flex flex-wrap items-center gap-2.5 text-3xl font-black leading-tight">
            {PLATINUM_ACHIEVEMENT.title}
            {done && <PlatinumSeal size={36} />}
          </h2>
          <p className="font-story mt-2 text-[17px] italic leading-relaxed text-[#d8cfb8]">
            {done
              ? "Você vigiou todas as noites. A maré, enfim, piscou."
              : PLATINUM_ACHIEVEMENT.description}
          </p>
          {done && platinumUnlockedAt && (
            <p className="mt-2 text-xs font-semibold tracking-[0.18em] text-[#d7dde8]">
              DESBLOQUEADA EM{" "}
              {new Date(platinumUnlockedAt)
                .toLocaleDateString("pt-BR")
                .toUpperCase()}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-1">
            <p className="font-display text-6xl font-black leading-none tabular-nums">
              {counts.percent}
              <span className="text-3xl text-[#a09b8c]">%</span>
            </p>
            <p className="pb-1 text-sm font-semibold tracking-wide text-[#a09b8c]">
              {counts.total} de {counts.totalMax} marcas da vigília
            </p>
          </div>
          <div
            className="mt-3 h-3 border border-[#463714] bg-[#050d1a]"
            role="progressbar"
            aria-valuenow={counts.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progresso rumo à platina: ${counts.percent}%`}
          >
            <div
              className="h-full bg-gradient-to-r from-[#785a28] via-[#c8aa6e] to-[#e8edf5] transition-all"
              style={{ width: `${counts.percent}%` }}
            />
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {categories.map((category) => (
              <div
                key={category.label}
                className={`border px-3 py-2.5 ${
                  category.value >= category.max
                    ? "border-[#0ac8b9]/60 bg-[#0e1a2e]"
                    : "border-[#463714] bg-[#0e1a2e]"
                }`}
              >
                <dd className="font-display text-xl font-black tabular-nums">
                  {category.value}
                  <span className="text-sm text-[#a09b8c]">/{category.max}</span>
                  {category.value >= category.max && (
                    <span className="ml-1.5 align-middle text-sm text-[#0ac8b9]">✓</span>
                  )}
                </dd>
                <dt className="mt-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#a09b8c]">
                  {category.label.toUpperCase()}
                </dt>
              </div>
            ))}
          </dl>

          <h3 className="font-display mt-6 text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">
            FINAIS POR CAPÍTULO
          </h3>
          <ul className="mt-2.5 grid gap-1.5 text-sm text-[#d8cfb8] sm:grid-cols-2">
            {endingsByChapter.map((row) => (
              <li
                key={row.chapter}
                className="flex items-center justify-between gap-3 border border-[#463714] bg-[#0e1a2e] px-3 py-2"
              >
                <span>
                  {row.locked
                    ? "Capítulo bloqueado"
                    : `Capítulo ${CHAPTER_ROMAN[row.chapter as ChapterNumber]}`}
                </span>
                <span className="font-display font-black tabular-nums">
                  {row.found}/{row.max}
                </span>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 border border-[#463714] bg-[#0e1a2e] px-3 py-2">
              <span>Final especial</span>
              <span className="font-display font-black tabular-nums">
                {specialFound ? "1/1" : "0/1"}
              </span>
            </li>
          </ul>

          <button
            type="button"
            onClick={onChapters}
            className="btn-gold font-display mt-6 px-5 py-3 text-xs font-bold tracking-[0.2em]"
          >
            VER PENDÊNCIAS POR CAPÍTULO
          </button>
        </div>
      </section>

      {done || sections.length === 0 ? (
        <section className="gold-frame mt-6 bg-[#0a1428] p-6 text-center">
          <PlatinumSeal size={72} />
          <h2 className="font-display mt-3 text-2xl font-black tracking-wide">
            NADA FALTA. A VIGÍLIA ESTÁ COMPLETA.
          </h2>
          <p className="font-story mx-auto mt-2 max-w-xl text-[17px] italic leading-relaxed text-[#a09b8c]">
            Todos os finais, páginas, registros, lugares, rituais e contos —
            o céu inteiro piscou, e o farol guarda a sua lente de platina.
          </p>
        </section>
      ) : (
        sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="font-display text-lg font-black tracking-[0.18em] text-[#c8aa6e]">
              {section.title}{" "}
              <span className="text-sm text-[#a09b8c]">
                ({section.items.length})
              </span>
            </h2>
            <ul className="mt-3 grid gap-2.5 lg:grid-cols-2">
              {section.items.map((item) => (
                <TideHintItem key={item.key} item={item} />
              ))}
            </ul>
          </section>
        ))
      )}
    </main>
  );
}

function PlatinumCeremony({
  profileName,
  onContinue,
}: {
  profileName: string;
  onContinue: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === "Escape") onContinue();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onContinue]);
  return (
    <div
      className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-black/92"
      role="dialog"
      aria-modal="true"
      aria-label="Platina desbloqueada: A Vigília Completa"
    >
      <div className="mx-auto flex min-screen-h w-full max-w-2xl flex-col items-center justify-center px-4 py-8 pb-safe text-center">
        <p className="font-display text-[11px] font-bold tracking-[0.45em] text-[#d7dde8]">
          PLATINA DESBLOQUEADA
        </p>
        <InkImg
          eager
          src={platinaVigiliaCompleta}
          small={platinaVigiliaCompleta540}
          widths={[540, 900]}
          sizes="(max-width: 640px) 80vw, 420px"
          alt={PLATINUM_ART_ALT}
          className="gold-frame fade-up mt-5 max-h-52s w-auto max-w-full object-contain"
        />
        <h2 className="font-display mt-6 flex flex-wrap items-center justify-center gap-3 text-4xl font-black leading-tight tracking-wide text-[#f0e6d2]">
          A Vigília Completa
          <PlatinumSeal size={42} />
        </h2>
        <p className="font-story mt-3 max-w-xl text-xl italic leading-relaxed text-[#d8cfb8]">
          Você vigiou todas as noites. A maré, enfim, piscou.
        </p>
        <p className="mt-3 text-xs font-semibold tracking-[0.22em] text-[#a09b8c]">
          {profileName.toUpperCase()} • TODAS AS CONQUISTAS • ÁLBUM COMPLETO •
          TODOS OS RITUAIS
        </p>
        <button
          type="button"
          onClick={onContinue}
          className="btn-play font-display mt-7 flex min-h-12 items-center justify-center gap-2 px-10 py-3.5 text-base font-black tracking-[0.3em]"
        >
          CONTINUAR
        </button>
      </div>
    </div>
  );
}

// --- v9.5: tela de Novidades (histórico de atualizações) -------------------
// Fora do foco da home: o jogador abre quando quer, pelo botão discreto do
// menu. Textos voltados ao jogador, sem spoiler de história — conteúdo novo
// é citado de forma vaga, respeitando o anti-spoiler dos capítulos
// bloqueados. A versão atual abre expandida; as anteriores, recolhidas.
interface NewsEntry {
  version: string;
  tag: string;
  title: string;
  bullets: string[];
}

const NEWS_ENTRIES: NewsEntry[] = [
  {
    version: "10.2",
    tag: "VERSÃO OFICIAL",
    title: "NG+ em sequência, arte para baixar e tela cheia no menu",
    bullets: [
      "Correção de progressão no New Game+, a partir de relato de playtest: terminar o Capítulo I no NG+ jogava o jogador direto no Capítulo VI, porque o jogo usava os capítulos já desbloqueados no perfil como “próximo capítulo”. Agora, mesmo no NG+, a história avança em sequência dentro do ciclo — só joga o próximo capítulo quem finalizou o anterior nesta partida (I→II→III→IV→V→VI→VII, sem pular). Galeria, Codex, álbum, conquistas, platina e capítulos desbloqueados do perfil continuam intactos; capítulo à frente da sequência do NG+ só entra pela tela de Capítulos como replay explícito e marcado, sem virar o caminho principal.",
      "Quem já ficou preso à frente da sequência por esse bug se recupera sozinho ao abrir o jogo: o Continuar recoloca a partida NG+ no capítulo correto do ciclo, com itens, pistas, reputação e desbloqueios preservados — nada se perde.",
      "Baixar as artes em nanquim: no Álbum de Lugares e na Galeria de Finais, imagem já desbloqueada ganhou um pequeno ícone de download no canto do desenho para guardar a placa em boa resolução, sem sair do jogo. Imagem ainda bloqueada não tem ícone, para não entregar spoiler. O Mapa de Porto Cinzento também ganhou o ícone, ao lado do de tela cheia da placa. Se o navegador ou webview bloquear o download direto, a imagem abre em nova aba para salvar por lá.",
      "Tela cheia já na tela principal: ao lado de Configurações, no menu, o novo botão Tela cheia coloca o jogo ocupando a tela toda (e vira Sair da tela cheia), mantendo o mesmo padrão visual dos outros botões e sem perder o estado. Onde o navegador não libera a tela cheia nativa, o jogo expande para a tela toda do mesmo jeito; em cena, Pausa e Sair continuam no topo, sem atrapalhar as escolhas.",
      "Perfis, saves e desbloqueios preservados.",
    ],
  },
  {
    version: "10.1.5",
    tag: "VERSÃO OFICIAL",
    title: "Crédito da abertura alinhado",
    bullets: [
      "Na abertura do farol, o crédito agora aparece empilhado e centralizado — “CRIADO POR” numa linha e “r_leichter” logo abaixo, ainda clicável para o GitHub do criador sem pular a animação. Nada mais mudou.",
    ],
  },
  {
    version: "10.1.4",
    tag: "VERSÃO OFICIAL",
    title: "O nome do criador agora leva ao GitHub",
    bullets: [
      "Onde o crédito “r_leichter” aparece — rodapé, página de apresentação, abertura do farol, boas-vindas, Pausa e Créditos — tocar no nome abre o perfil do criador no GitHub em nova aba, sem sair do jogo nem perder o seu estado. Na abertura, tocar no nome abre o perfil e não pula a animação; tocar em qualquer outro lugar continua pulando.",
      "Nenhuma regra, história, capítulo ou save mudou; perfis e desbloqueios preservados. Versão interna de teste, ainda não sincronizada com o site público.",
    ],
  },
  {
    version: "10.1.3",
    tag: "VERSÃO OFICIAL",
    title: "Polimento dos menus: nenhum texto fora da caixa",
    bullets: [
      "Varredura completa de polimento nos menus, no celular e no desktop: títulos de tela que quebravam em duas linhas com o ícone desalinhado (Álbum de Lugares, Galeria de Finais, Crônica da Maré) agora cabem numa linha só no celular, e o contador de cada ala da Galeria não fica mais órfão na linha de baixo.",
      "Rótulos de botão que quebravam feio foram ajustados: “CONFIGURAÇÕES” não perde mais o S sozinho na segunda linha na Pausa do desktop, e o cartão “Crônica da Maré” do menu cabe numa linha. Títulos de modal longos (como “Carregar jogo”) também cabem sem quebrar, e o botão de fechar dos modais ganhou alvo de toque maior.",
      "Os retratos dos Contos da Vila não são mais cortados no topo do cartão: o enquadramento agora mostra o rosto do morador, liberado ou bloqueado. No cartão de progresso do menu, “CONQUISTAS” não quebra mais no meio da palavra.",
      "Avisos rápidos (toast) não bloqueiam mais o toque nem cobrem o título da Pausa: com um modal ou o mapa abertos, o aviso aparece na base da tela. E a contagem ganhou plural de verdade em todo o jogo — “1 pista”, “1 item”, nada de “1 pistas” ou “pista(s)”.",
      "A barra superior também foi ajustada para larguras intermediárias (tablet e janela estreita), onde marca, navegação e jogador podiam apertar um ao outro. Nenhuma regra, história, capítulo ou save mudou; perfis e desbloqueios preservados. Versão interna de teste, ainda não sincronizada com o site público.",
    ],
  },
  {
    version: "10.1.2",
    tag: "VERSÃO OFICIAL",
    title: "O Continuar agora mostra o selo NG+",
    bullets: [
      "Quem terminou o jogo e começou um New Game+ agora vê um selo dourado NG+ (com o número do ciclo, como NG+ 1 ou NG+ 2) ao lado de “Continuar — Capítulo …” no menu principal — e o mesmo selo na página de apresentação e nas boas-vindas, além de uma linha no resumo “Onde eu estava” ao tocar em Continuar. É só para não haver dúvida de que a partida atual é a do NG+, com a maré lembrando da anterior.",
      "O selo vale para a partida que o Continuar retoma: perfil que nunca fez NG+ não mostra nada, e voltar a um capítulo em replay ou carregar um save antigo de antes do NG+ também não ganha selo. Trocar de jogador atualiza o selo na hora. Nenhuma regra de NG+, capítulos ou saves mudou.",
      "Perfis, saves e desbloqueios preservados.",
    ],
  },
  {
    version: "10.1.1",
    tag: "VERSÃO OFICIAL",
    title: "Correções do playtest: escolhas inteiras, tela cheia firme",
    bullets: [
      "Correção visual, a partir de relato de playtest: quando havia muitas opções de diálogo para selecionar, a primeira opção ficava com o pedaço de cima da caixa cortado — no modo normal e no Modo Imersivo. Agora a lista de escolhas rola dentro da área da cena com a primeira opção inteira e alcançável, até a última; cenas com poucas opções continuam compostas como antes, encostadas no diálogo.",
      "Correção no Modo Imersivo: rolar o texto ou a lista de escolhas não sai mais da tela cheia. A rolagem fica contida dentro do jogo (sem puxar a página nem disparar o gesto do navegador) e, se o navegador encerrar a tela cheia nativa por conta própria, o jogo se mantém expandido ocupando a tela toda — sair continua sendo pelo botão SAIR no topo, ao lado da Pausa.",
      "Perfis, saves e desbloqueios preservados.",
    ],
  },
  {
    version: "10.1",
    tag: "VERSÃO OFICIAL",
    title: "Mapa de Porto Cinzento: toque no lugar, a maré leva",
    bullets: [
      "Novo Mapa de Porto Cinzento em nanquim sobre papel envelhecido, com rosa dos ventos e escala de cem passos. Abra pela Pausa, pelo Álbum ou pelo botão de viagem rápida nos lugares principais — e toque num lugar desenhado para ver o cartão dele, com a descrição do álbum.",
      "O mapa se desenha conforme você explora: lugar ainda não descoberto fica sob uma névoa de papel marcada com um cadeado desenhado em nanquim, sem nome — tocar no cadeado só sussurra que a maré ainda não te levou até lá. Ao visitar pela primeira vez, o cadeado se abre e o lugar entra no mapa nomeado. Um selo azul mostra onde você está, o mapa escurece à noite e a maré alta sobe sobre a praia e a cidade submersa no desenho.",
      "Viajar pelo mapa é a viagem rápida de sempre, agora visual: dos lugares principais do capítulo, toque no destino e confirme em “Ir para lá”, com o mesmo custo de tempo de ir andando e os mesmos horários e travas de antes. Lugares de capítulos anteriores continuam cartografados como memória, mas a maré do capítulo atual não volta no tempo — capítulos, escolhas e desbloqueios seguem exatamente como estavam.",
      "Mapa em tela cheia: o ícone discreto no canto da placa abre o mapa ocupando a tela toda, para apreciar o desenho de Porto Cinzento por inteiro. Selos, cadeados, o marcador de onde você está, os chips de região, o cartão do lugar e a viagem funcionam igual, só maiores — e tocar no mesmo ícone (ou pressionar Esc) volta ao mapa normal sem perder o lugar selecionado.",
      "Menu principal mais limpo e confortável no celular: Continuar (ou Jogar) como ação principal em destaque, e o restante agrupado em História, Coleção e Jogo, com cartões centrados e alvos de toque maiores. Nenhuma função foi removida — o “Como jogar” só ficou recolhido, a um toque.",
      "HUD superior refinado para o celular: relógio menor e uma barra fina de uma linha com cansaço, clareza e o alerta atual sempre visíveis na hora de escolher — a frase longa de estado saiu da tela. Tocar na barra abre o estado completo do investigador (acordado há quanto tempo, vigília, corpo, dívida de sono, sussurros e orientação). Vale também no Modo Imersivo, o texto e as escolhas ganham o espaço, e nenhum valor ou regra do sono mudou.",
      "Interface em jogo mais limpa: na cena ficam só a barra fina de estado e o botão de Pausa (no Modo Imersivo, Pausa e Sair). Som, diário, histórico, mapa e modo imersivo agora vivem organizados no menu de Pausa — nada se perdeu, só saiu da frente da leitura. O horário do relógio também ficou um pouco menor, cabendo folgado na caixa dele. A leitura segue no seu ritmo: toque para avançar e faça suas escolhas.",
      "Em tela cheia, os botões não mudam de lugar: no Modo Imersivo, Pausa e Sair ficam na parte superior da tela, na mesma linha da barra de estado e no mesmo canto onde a Pausa fica antes da tela cheia — nada flutua sobre o texto nem sobre as escolhas, e o mapa em tela cheia mantém o ícone de sair no canto superior da placa.",
      "Nova página de apresentação do jogo: arte em nanquim em destaque, sinopse sem spoiler, os destaques da maré (capítulos, finais, mapa e platina) e o botão Jogar. Ela aparece uma única vez na primeira abertura — quem já tem progresso vê o Continuar direto nela — e depois fica no menu, em Jogo > Apresentação, sem atrapalhar quem volta.",
      "Abertura do farol como vídeo de abertura de jogo: a placa noturna sai da escuridão com zoom lento, o Farol de Pedra Negra acende, o feixe varre o mar sem bordas visíveis e o título se revela — cerca de seis segundos e meio, uma vez por sessão, com uma trilha suave de mar distante, drone grave e sino espaçado (respeitando o som e os volumes das Configurações; no celular, o navegador pode só liberar o som após o primeiro toque). Toque, clique ou qualquer tecla pula na hora (o selo PULAR fica no canto); quem preferir ir direto ao menu desliga a “Animação de abertura” nas Configurações, e a abertura continua revisível em Jogo > Apresentação > Ver a abertura. Com reduzir-animações ligado, ela nem aparece.",
      "Correção no menu de Pausa: ao descer até o fim no celular, o texto do botão de Configurações vazava para fora da caixa do botão. Agora Configurações e Reportar problema empilham em largura total no celular (lado a lado só onde há folga) e nenhum rótulo de botão vaza da caixa em nenhuma tela.",
      "Perfis, saves e desbloqueios preservados.",
    ],
  },
  {
    version: "10.0.5",
    tag: "VERSÃO OFICIAL",
    title: "Correções do playtest: o próximo capítulo é sempre o próximo",
    bullets: [
      "Correção importante, a partir de relato de playtest: em alguns perfis, o botão de próximo capítulo da tela de final podia levar a um capítulo anterior ao já desbloqueado. Agora esse botão — e o Continuar do menu, das boas-vindas, da tela de Capítulos e ao acordar de um sono interrompido — usa o capítulo já registrado no perfil como autoridade: nunca menor. Quem já estava preso num capítulo anterior ao seu progresso volta ao capítulo certo ao abrir o jogo, sem rejogar nada.",
      "Replay e New Game+ continuam existindo como escolha explícita: na tela de final de um replay, o botão principal volta ao seu progresso e um botão separado, claramente marcado, segue o arco do replay.",
      "Texto corrigido na sala da lente: a escolha agora é “Apagar a chama e correr”. Os desfechos do Capítulo I também ganharam o nome certo — desfecho do capítulo, não número solto.",
      "Botões centralizados em todas as telas no celular, com ícone e rótulo na mesma linha — inclusive o de próximo capítulo e o Continuar da tela de Capítulos.",
      "Perfis, saves e desbloqueios preservados. Versão interna de teste.",
    ],
  },
  {
    version: "10.0.4",
    tag: "VERSÃO OFICIAL",
    title: "Correções do playtest: ninguém fica preso no arquivo",
    bullets: [
      "Correção importante, a partir de relato de playtest: no Capítulo III, quem lia o índice e voltava a conversar podia ficar sem caminho para a chave do arquivo subterrâneo — a conversa parecia esgotada e a história não avançava. Agora a chave aparece direto no menu da Inês (travada, com o motivo, até o índice ser lido) e só some depois de entregue. Quem já estava preso no arquivo destrava na próxima conversa com ela, sem perder progresso.",
      "Escolhas travadas agora dizem o que falta e onde resolver — quem guarda a chave, quem tem sal, em que horário cada morador aparece — e a linha “A maré sussurra” nos lugares principais aponta o próximo passo do caminho principal, sem spoiler de final. A decisão da última noite também ganhou saída visível: dá para descer e se preparar melhor.",
      "Correção da época nos modos de leitura automática. (Removidos na 10.1 por decisão do criador, para deixar a interface em jogo limpa: a leitura avança no toque, cena a cena.)",
      "Botões da tela de Capítulos centralizados no celular, e revisão de português em todo o jogo: nomes dos moradores consistentes em todas as telas (Dona Odete, Inês, Lívia…), desfechos de capítulo chamados de desfechos — final, só o da história — e acentos conferidos.",
      "Perfis, saves e desbloqueios preservados. Versão interna de teste.",
    ],
  },
  {
    version: "10.0.3",
    tag: "VERSÃO OFICIAL",
    title: "Correção: o progresso de capítulos nunca volta atrás",
    bullets: [
      "Correção importante, a partir de relato de playtest: terminar um capítulo (por exemplo, apagando o nome com o amuleto de sal ou escrevendo o nome como arquivista) e sair ou recarregar logo em seguida podia fazer o Continuar voltar a um capítulo anterior. Agora o capítulo desbloqueado de cada perfil é um piso que nunca regride: quem parou no Capítulo IV retorna no Capítulo IV.",
      "O Continuar do menu, das boas-vindas e da tela de Capítulos mostra o capítulo certo e recupera saves automáticos defasados para o capítulo já registrado no perfil. Saves de versões anteriores abrem sem perder capítulo.",
      "Voltar a um capítulo anterior agora é sempre uma escolha explícita e confirmada (replay, New Game+ ou save manual antigo), com aviso claro do que acontece — e sem apagar desbloqueios, finais, Codex, álbum ou conquistas.",
    ],
  },
  {
    version: "10.0.2",
    tag: "VERSÃO OFICIAL",
    title: "O site agora se apresenta pelo nome do jogo",
    bullets: [
      "A aba do navegador agora mostra “A Maré que Sussurra” — o site se apresenta pelo nome do jogo, sem mudar mais nada.",
    ],
  },
  {
    version: "10.0.1",
    tag: "VERSÃO OFICIAL",
    title: "Tela inicial mais limpa e novo favicon do farol",
    bullets: [
      "A tela inicial ficou mais limpa: saiu a linha de apresentação acima do título, sem mudar mais nada do menu.",
      "Novo favicon do site: um mini farol em nanquim, derivado do emblema do Farol de Pedra Negra, para a aba do navegador e a tela inicial do celular.",
    ],
  },
  {
    version: "10.0",
    tag: "VERSÃO OFICIAL",
    title: "Mega update: a maré cobra — balanceamento, consequências e finais de verdade",
    bullets: [
      "Balanceamento refeito (pacote A): cansaço 100 agora desmaia no lugar onde você está; cansaço alto deixa ações longas 50% mais lentas e faz as mãos tremerem em escolhas de conhecimento e rituais; clareza baixa traz escolhas falsas, distorce o texto e faz rituais falharem na primeira tentativa. Cochilo não zera mais a vigília — só o sono completo zera.",
      "Capítulo não é mais reset grátis: você atravessa para o próximo capítulo carregando cansaço, dívida e clareza — e quem chega quebrado é recebido como quebrado. Cada capítulo abre com uma cena-ponte que lembra o desfecho anterior e o que a vila anotou de você.",
      "Diálogos sem repetição: sonhos, eventos de sono, alucinações e vigília variam a cada visita e preferem conteúdo novo; moradores reagem se você chegar quebrado — e, no New Game+, estranham quem já viu finais demais. A maré lembra.",
      "Finais reformulados: desfecho de capítulo não é final da história. A galeria agora tem três alas — 17 desfechos (Capítulos I–V), 6 finais definitivos e 2 finais secretos escondidos na última noite — sem perder nenhum desbloqueio antigo. Os finais definitivos variam conforme dívida, mentiras, promessas, rituais e clareza acumulados.",
      "História maior: interlúdio jogável “A Carta de Tobias” no menu (libera após o Capítulo I, três fins possíveis), cenas-ponte entre todos os capítulos e epílogos que reagem ao que você fez.",
      "Arte nova em nanquim: placas exclusivas do interlúdio e de cada final definitivo e secreto — a galeria mostra a placa de cada um descoberto. Os moradores ganharam uma quarta expressão, exausta, para conversas de madrugada e de corpo quebrado; e o cais, a Rua das Redes, a praia, o farol, a pensão e a capela ganharam placas próprias de noite profunda, que aparecem quando a cena acontece à noite ou de madrugada.",
      "Crônica da Maré: o mapa de rotas virou linha do tempo somente-leitura — rotas e todas as consequências anotadas, num lugar só. Escolha feita não tem volta: os pontos de decisão foram removidos, e a Crônica mostra o caminho percorrido sem desfazer nada. Saves manuais e o autosave seguem como sempre.",
      "Contos da Vila corrigidos no celular: os botões Anterior/Próximo agora cabem na tela e navegam por todas as páginas do conto até o Fechar.",
      "Colecionismo fechado: filtro “só o que falta” no Codex, no álbum e na galeria; progresso dentro das conquistas (contos 4/6, páginas 9/12…); objetivos de platina marcados no New Game+.",
      "Áudio novo: trilha própria para o interlúdio (papel, relógio, sino longe) e para os finais definitivos (sino longo, coro sussurrado, coração do abismo).",
      "Versão interna de teste: perfis, saves e progresso preservados. A sincronização pública espera a validação no aparelho real — o site pula da versão atual direto para a 10.0 quando aprovada.",
    ],
  },
  {
    version: "9.8",
    tag: "VERSÃO OFICIAL",
    title: "Perfil portátil, reporte no jogo e conforto de leitura",
    bullets: [
      "Perfil portátil: na tela de jogadores, exporte o perfil completo (progresso, conquistas, galeria, Codex, álbum, saves e configurações) como arquivo de backup ou código de transferência — e importe em outro aparelho com prévia e confirmação, sem sobrescrever ninguém em silêncio. Trocar de celular não custa mais a platina.",
      "Reportar problema dentro do jogo: na pausa e nas Configurações, um formulário curto monta o relatório com o contexto técnico (versão, capítulo, cena, aparelho, últimas escolhas) pronto para colar — sem conteúdo do seu save e sem dados pessoais.",
      "Pontinhos dourados de novidade: aparecem em conversas com assuntos novos, no Codex com registros não vistos e nos Contos da Vila com conto novo — e somem ao abrir. Nunca marcam segredos nem conteúdo bloqueado.",
      "Sono perigoso agora pede confirmação: dormir em lugar improvisado ou perigoso mostra lugar, qualidade, horas e riscos antes — sono seguro continua direto, e dá para desligar nas Configurações.",
      "Voltar a pontos de decisão: o mapa de rotas listava os momentos de escolha já visitados e permitia voltar a um deles. (Removido na 10.0 por decisão do criador: escolha feita não tem volta.)",
      "Conforto de leitura: altura de linha (compacta, normal ou espaçosa), largura do texto no modo imersivo e tema Papel sépia — painel em papel envelhecido com tinta escura — com prévia ao vivo nas Configurações, valendo no modo normal e no imersivo.",
    ],
  },
  {
    version: "9.7",
    tag: "VERSÃO OFICIAL",
    title: "Cada lugar com a sua arte, jogo mais leve",
    bullets: [
      "Dezesseis ilustrações novas em nanquim: Rua das Redes, cais sobre o vidro, amanhecer, vila à noite, escada e trilha do farol, praça e vidro rachado, praia exposta, capela submersa, rua dos ecos, interior da pensão, quarto de Tobias, sonhos, o intervalo e a vigília extrema.",
      "Nenhum lugar distinto repete mais a ilustração de outro — inclusive no álbum, onde cada lugar ganhou a sua própria arte.",
      "O jogo ficou bem mais leve: as ilustrações foram re-codificadas nos tamanhos reais de exibição, com versão leve para o celular, carregamento preguiçoso e pré-carga da próxima cena.",
    ],
  },
  {
    version: "9.6",
    tag: "VERSÃO OFICIAL",
    title: "A platina: A Vigília Completa",
    bullets: [
      "Nova conquista master, a platina “A Vigília Completa”, com ilustração exclusiva em nanquim: o farol de lente em platina sob um céu onde todos os olhos finalmente piscaram.",
      "Para platinar um perfil: todas as conquistas, o álbum completo de lugares e todos os rituais realizados ao menos uma vez — somando todas as partidas e New Game+, em qualquer dificuldade.",
      "Nova tela “Rumo à platina” no menu, com percentual total e contadores de conquistas, finais, páginas, Codex, álbum, rituais e contos — sem spoiler de títulos.",
      "A tela de Capítulos agora mostra as pendências de cada capítulo já desbloqueado; capítulos bloqueados continuam sem título e sem contagens.",
      "“Pistas da maré”: toque num item que falta para ouvir um sussurro vago e, se quiser, pedir a pista direta de onde procurar.",
      "Ao completar o último requisito, uma cerimônia de desbloqueio celebra a platina, e um selo passa a acompanhar o nome do perfil platinado.",
    ],
  },
  {
    version: "9.5",
    tag: "VERSÃO OFICIAL",
    title: "As novidades ganham casa própria",
    bullets: [
      "As notas de atualização saíram da tela inicial e ganharam uma tela própria, aberta pelo botão Novidades do menu — a home fica limpa e centrada no jogo.",
      "Quando houver uma atualização ainda não lida neste aparelho, o botão mostra um selo discreto de “novo”; abrir a tela marca como visto.",
      "Aqui fica o histórico completo das versões, da mais recente à mais antiga, para consultar quando quiser.",
    ],
  },
  {
    version: "9.4",
    tag: "VERSÃO OFICIAL",
    title: "Vigília refeita, cenas sem repetição e diálogos vivos",
    bullets: [
      "A vigília de três horas muda depois da primeira visão — algo passa a olhar de volta — e, se uma visão acontecer, ela some até você dormir, substituída por “Caminhar e clarear a mente”.",
      "Voltar a um lugar não repete mais a mesma descrição: cada retorno reconhece a volta e varia com o período do dia.",
      "Diálogos mais vivos: saudações que rotacionam, frases-ponte ao voltar de um assunto e tópicos já ouvidos marcados no menu.",
      "Viagem rápida entre lugares já visitados do capítulo, com o mesmo custo de tempo de ir andando.",
      "Cartão “Onde eu estava” ao retomar um save, com capítulo, lugar, objetivo e a última decisão importante.",
      "Registro “O que a vila anotou” no diário: favores, mentiras, promessas, rituais e finais em um lugar só.",
      "Toque em qualquer lugar da cena para avançar o texto (dá para desligar nas Configurações).",
    ],
  },
  {
    version: "9.3",
    tag: "VERSÃO OFICIAL",
    title: "Correções do playtest",
    bullets: [
      "Observar e examinar um lugar não pode mais ser repetido infinitamente — nem rende conhecimento de novo.",
      "Quando os assuntos de um morador se esgotam naquele capítulo, ele responde com uma fala própria em vez de repetir a saudação; capítulo novo renova a conversa.",
      "Dormir ficou mais seguro: nenhum lugar de descanso derruba mais o jogo para o menu.",
    ],
  },
  {
    version: "9.2",
    tag: "VERSÃO OFICIAL",
    title: "Uma trilha sonora para cada ambiente",
    bullets: [
      "Cada ambiente do jogo ganhou uma trilha própria, gerada na hora: maré e sino distante na vila, lareira e relógio na pensão, goteiras na caverna, quase silêncio onde o mar para.",
      "A trilha troca com uma transição suave quando você muda de lugar, e os sussurros da privação de sono continuam por cima de tudo.",
      "Para comparar com o som clássico, desligue “Trilha por ambiente” nas Configurações.",
    ],
  },
  {
    version: "9.1",
    tag: "MODO IMERSIVO",
    title: "Modo Imersivo: a história em tela cheia",
    bullets: [
      "O Modo Imersivo abre a leitura em tela cheia: a ilustração vira o fundo, relógio, sono e clareza viram uma barrinha discreta e o texto lê num painel confortável. (Desde a 10.1, entra e sai pelo menu de Pausa.)",
      "A preferência fica lembrada e pode ser ligada direto nas Configurações.",
    ],
  },
  {
    version: "9.0",
    tag: "CONTEÚDO NOVO",
    title: "Epílogo, diário escondido e contos da vila",
    bullets: [
      "Um novo capítulo final de epílogo, liberado ao concluir o capítulo anterior, que reflete o seu final e o que a vila lembra de você.",
      "Páginas escondidas de um diário antigo, espalhadas pelos lugares que você já conhece — vasculhe com calma.",
      "Contos curtos dos moradores, liberados conforme você conhece cada um deles.",
    ],
  },
  {
    version: "8.0",
    tag: "VERSÃO OFICIAL",
    title: "A versão oficial",
    bullets: [
      "Qualidade de vida de visual novel: histórico de diálogos, fonte ajustável, saves nomeados, resumo “anteriormente…” e diário de objetivos.",
      "Três dificuldades — História, Maré e Abismo — e opções de acessibilidade persistentes.",
      "Som ambiente controlável, que reage à privação de sono, e retratos em nanquim dos moradores.",
      "Galeria de finais sem spoiler, mapa de rotas, epílogos dos moradores e New Game+ mantendo Codex, álbum e conquistas.",
    ],
  },
  {
    version: "anteriores",
    tag: "VERSÕES ANTERIORES",
    title: "Como a maré chegou até aqui",
    bullets: [
      "7.0 — Sono balanceado: privação com alucinações em estágios, eventos ao dormir em lugar inseguro e um final especial para quem ficar cinco dias acordado.",
      "6.0 — Os capítulos mais longos do arco principal e o bloqueio sequencial: cada capítulo libera o seguinte, sem spoiler dos bloqueados.",
      "5.0 — Novo capítulo, com moradores que lembram de favores, mentiras e promessas, e um ritual de vigília.",
      "4.0 — Tempo por ação em cada escolha, novo capítulo e o álbum de lugares visitados.",
      "3.0 — Novo capítulo, relógio com maré e lua, sistemas de sono e rituais, e a interface refeita para o celular.",
    ],
  },
];

function NewsScreen({ onBack }: { onBack: () => void }) {
  const [openVersion, setOpenVersion] = useState<string | null>(GAME_VERSION);
  return (
    <main className="mx-auto max-w-3xl px-4 pb-12 pt-6">
      <button
        type="button"
        onClick={onBack}
        className="btn-gold font-display flex items-center gap-2 px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        VOLTAR
      </button>
      <h1 className="font-display mt-5 text-3xl font-black tracking-wide">
        NOVIDADES
      </h1>
      <p className="font-story mt-2 max-w-xl text-[16px] italic leading-relaxed text-[#a09b8c]">
        O que mudou em cada versão de A Maré que Sussurra — sem spoiler da
        história. Você está na versão {GAME_VERSION}.
      </p>

      <div className="mt-6 space-y-3">
        {NEWS_ENTRIES.map((entry) => {
          const isCurrent = entry.version === GAME_VERSION;
          const open = openVersion === entry.version;
          return (
            <article
              key={entry.version}
              className={`gold-frame bg-[#0a1428] ${
                isCurrent ? "border-[#0ac8b9]/60" : ""
              }`}
            >
              <button
                type="button"
                aria-expanded={open}
                aria-label={`Versão ${entry.version} — ${entry.title}`}
                onClick={() => setOpenVersion(open ? null : entry.version)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5"
              >
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-[10px] font-semibold tracking-[0.25em] ${
                      isCurrent ? "text-[#0ac8b9]" : "text-[#a09b8c]"
                    }`}
                  >
                    {entry.version === "anteriores"
                      ? entry.tag
                      : `VERSÃO ${entry.version} • ${entry.tag}`}
                    {isCurrent ? " • VOCÊ ESTÁ AQUI" : ""}
                  </span>
                  <span className="font-display mt-1 block break-words text-base font-bold leading-snug text-[#f0e6d2] sm:text-lg">
                    {entry.title}
                  </span>
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#c8aa6e] transition-transform ${
                    open ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </button>
              {open && (
                <ul className="space-y-2.5 px-4 pb-5 sm:px-5">
                  {entry.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="font-story flex gap-2.5 text-[16px] leading-relaxed text-[#d8cfb8]"
                    >
                      <span
                        className="mt-[9px] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#c8aa6e]"
                        aria-hidden
                      />
                      <span className="min-w-0">{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onBack}
        className="btn-gold font-display mt-6 flex items-center gap-2 px-4 py-2.5 text-xs font-bold tracking-[0.18em]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        VOLTAR AO MENU
      </button>
    </main>
  );
}

function CreditsScreen() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-12 pt-6">
      <h1 className="font-display text-3xl font-black tracking-wide">CRÉDITOS</h1>
      <div className="gold-frame mt-6 overflow-hidden bg-[#0a1428]">
        <InkImg
          src={SCENES.abismo.src}
          small={SCENES.abismo.srcSmall}
          alt={SCENES.abismo.alt}
          sizes="(max-width: 768px) 100vw, 768px"
          className="h-52 w-full object-cover"
        />
        <div className="space-y-5 p-6">
          <div>
            <h2 className="font-display text-xl font-black">A MARÉ QUE SUSSURRA</h2>
            <p className="font-story mt-1 text-[16px] italic text-[#a09b8c]">
              Crônicas do Abismo — sete capítulos, do Farol de Pedra Negra
              ao epílogo da maré baixa, liberados em ordem para cada
              jogador. Versão {GAME_VERSION}.
            </p>
            <p className="mt-3 border border-[#c8aa6e]/50 bg-[#0e1a2e] px-4 py-3 text-center">
              <span className="block text-[10px] tracking-[0.35em] text-[#a09b8c]">
                CRIADO POR
              </span>
              <CreatorLink className="font-display mt-1 text-2xl font-black tracking-wider" />
            </p>
          </div>
          <dl className="grid gap-4 text-[16px] sm:grid-cols-2">
            <div>
              <dt className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">HISTÓRIA E GAME DESIGN</dt>
              <dd className="font-story mt-1 text-[#d8cfb8]">
                Narrativa original de terror cósmico, escrita para este jogo no
                espírito de H. P. Lovecraft — com tempo por ação, relógio,
                sono, alucinações, rituais, memória dos NPCs, reputação,
                álbum de lugares, vinte e dois finais de capítulo e o final
                especial de loucura aos cinco dias acordado.
              </dd>
            </div>
            <div>
              <dt className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">ARTE DAS CENAS</dt>
              <dd className="font-story mt-1 text-[#d8cfb8]">
                Desenhos em nanquim preto e branco sobre papel de mapa de
                tesouro, gerados para o jogo — incluindo os retratos de
                Silas, Dona Odete, Inês, Marta, Anselmo e Lívia, com
                expressões neutra, tensa, estranha e exausta.
              </dd>
            </div>
            <div>
              <dt className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">INTERFACE</dt>
              <dd className="font-story mt-1 text-[#d8cfb8]">
                Menu e botões customizados inspirados nos clientes de jogos
                competitivos — molduras douradas, azul-marinho abissal e o
                botão JOGAR monumental.
              </dd>
            </div>
            <div>
              <dt className="font-display text-xs font-bold tracking-[0.25em] text-[#c8aa6e]">O ARCO FINAL</dt>
              <dd className="font-story mt-1 text-[#d8cfb8]">
                Os Capítulos V e VI, os mais longos do jogo, fecham o arco —
                e o Capítulo VII, “A Maré Baixa”, é o epílogo: o dia seguinte
                à última noite, conforme o seu final e a memória da vila.
                Perfis, saves, Codex, conquistas e álbum são mantidos — e
                cada capítulo libera o seguinte ao ser concluído.
              </dd>
            </div>
          </dl>
          <p className="font-story border-t border-[#463714] pt-4 text-center text-[15px] italic text-[#a09b8c]">
            “Não olhe para a lente quando ela olhar para você.”
          </p>
        </div>
      </div>
    </main>
  );
}

/**
 * v9.3 (defensivo, bug da poltrona): se a cena falhar ao renderizar, o
 * jogador vê uma tela de recuperação — nunca uma tela preta nem a queda
 * silenciosa para o menu. Ele pode tentar a cena de novo, recarregar a
 * cena salva ou, só se quiser, voltar ao menu.
 */
class SceneErrorBoundary extends Component<
  {
    children: ReactNode;
    onReloadSaved: () => void;
    onMenu: () => void;
  },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-4 py-16 text-center">
        <p className="font-display text-sm tracking-[0.3em] text-[#c8aa6e]">
          A MARÉ TROPEÇOU
        </p>
        <p className="font-story text-lg leading-relaxed text-[#e8dfc8]">
          Esta cena falhou ao abrir, mas seu progresso está salvo. Tente a
          cena de novo ou recarregue o ponto salvo — você não perdeu nada.
        </p>
        <button
          type="button"
          className="btn-play font-display w-full max-w-xs px-6 py-3 text-sm tracking-[0.2em]"
          onClick={() => this.setState({ failed: false })}
        >
          TENTAR A CENA DE NOVO
        </button>
        <button
          type="button"
          className="btn-gold font-display w-full max-w-xs px-6 py-3 text-sm tracking-[0.2em]"
          onClick={() => {
            this.setState({ failed: false });
            this.props.onReloadSaved();
          }}
        >
          RECARREGAR A CENA SALVA
        </button>
        <button
          type="button"
          className="font-display px-4 py-2 text-xs tracking-[0.25em] text-[#a09b8c]"
          onClick={this.props.onMenu}
        >
          VOLTAR AO MENU
        </button>
      </div>
    );
  }
}

function GameScreen({
  paused,
  game,
  settings,
  difficulty,
  onReadNode,
  onToggleImmersive,
  shake,
  endingsCount,
  unlockedChapter,
  onAdvance,
  onChoose,
  onFalseChoice,
  onPause,
  onRestart,
  onLoad,
  onContinueChapter,
  onMenu,
  onCodex,
  onMap,
  onAlbum,
  onFinais,
  onNewGamePlus,
}: {
  paused: boolean;
  game: GameState;
  settings: Settings;
  difficulty: Difficulty;
  onReadNode: (nodeId: string) => void;
  onToggleImmersive: (next: boolean) => void;
  shake: boolean;
  endingsCount: number;
  unlockedChapter: ChapterNumber;
  onAdvance: (nextId: string) => void;
  onChoose: (choice: Choice) => void;
  onFalseChoice: () => void;
  onPause: () => void;
  onRestart: () => void;
  onLoad: () => void;
  onContinueChapter: (
    chapter: ChapterNumber,
    opts?: { replayArc?: boolean },
  ) => void;
  onMenu: () => void;
  onCodex: () => void;
  onMap: () => void;
  onAlbum: () => void;
  onFinais: () => void;
  onNewGamePlus: () => void;
}) {
  const lastTapAt = useRef(0);
  // v10.1 refinamento: painel clicável com o estado completo do
  // investigador (a barra superior virou uma linha fina no celular).
  const [statusOpen, setStatusOpen] = useState(false);
  const node = NODES[game.nodeId];
  const resolved = useMemo(
    () =>
      node
        ? resolveNodeText(node, game, { difficulty })
        : { text: "", speaker: undefined as string | undefined },
    // Variantes dependem de flags/histórico/período; recalcular a cada
    // chegada — inclusive no auto-loop da vigília/caminhada, em que o
    // nodeId não muda mas o histórico e o relógio mudam (v9.4).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [node, game.nodeId, game.playerName, game.history.length, game.clockMinutes],
  );
  const fullText =
    resolved.text + (node ? sceneAppendix(node, game, difficulty) : "");
  const [shown, setShown] = useState(0);

  const speedMs =
    settings.textSpeed === "lenta"
      ? 48
      : settings.textSpeed === "rapida"
        ? 9
        : settings.textSpeed === "instantanea"
          ? 0
          : 24;

  useEffect(() => {
    setShown(speedMs === 0 ? fullText.length : 0);
    if (speedMs === 0) return;
    const interval = window.setInterval(() => {
      setShown((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(interval);
    // Restart typing for each new node / text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.nodeId, fullText]);

  const typingDone = shown >= fullText.length;
  const nodeChoices = node ? visibleChoices(node.choices, game) : [];
  // Marca a cena como lida/visitada neste perfil quando o texto termina
  // de aparecer (alimenta a Crônica da Maré e o progresso do perfil).
  useEffect(() => {
    if (node && typingDone) onReadNode(node.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node?.id, typingDone]);

  // --- v9.1: Modo Imersivo -------------------------------------------------
  // Layout próprio de leitura em tela cheia: funciona mesmo onde a
  // Fullscreen API não existe (WebView/iOS). Quando a API existe, ela é
  // pedida junto; se o navegador encerrar o fullscreen nativo, o layout
  // imersivo se mantém expandido (v10.1.1) — sair é só pelo SAIR.
  // A preferência vive nas configurações do aparelho (settings), então a
  // próxima cena abre do jeito que o jogador deixou.
  const [immersive, setImmersive] = useState(settings.immersiveScenes);
  const immersiveRef = useRef(immersive);
  immersiveRef.current = immersive;
  const [hudAwake, setHudAwake] = useState(true);
  const hudIdleTimer = useRef<number | null>(null);

  const wakeHud = useCallback(() => {
    setHudAwake(true);
    if (hudIdleTimer.current !== null) window.clearTimeout(hudIdleTimer.current);
    // Com "reduzir animações" ligado, a barrinha nunca esmaece.
    if (settings.reduceMotion) return;
    hudIdleTimer.current = window.setTimeout(() => setHudAwake(false), 4000);
  }, [settings.reduceMotion]);

  useEffect(() => {
    if (immersive) wakeHud();
    return () => {
      if (hudIdleTimer.current !== null) window.clearTimeout(hudIdleTimer.current);
    };
  }, [immersive, wakeHud]);

  const requestFullscreen = useCallback(() => {
    try {
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };
      const request = el.requestFullscreen ?? el.webkitRequestFullscreen;
      const result = request?.call(el);
      if (result && typeof (result as Promise<void>).catch === "function") {
        (result as Promise<void>).catch(() => {
          // Sem permissão/iframe sem allowfullscreen: o layout imersivo
          // próprio continua valendo, sem erro para o jogador.
        });
      }
    } catch {
      // Fullscreen indisponível: o layout imersivo próprio basta.
    }
  }, []);

  // v10.1 interface limpa: entrar/sair do imersivo é pelo menu de Pausa
  // (ou Configurações), que grava a preferência em settings. A cena
  // reage à mudança sem remontar — cena, texto e escolhas intactos.
  useEffect(() => {
    if (settings.immersiveScenes === immersiveRef.current) return;
    immersiveRef.current = settings.immersiveScenes;
    setImmersive(settings.immersiveScenes);
    if (settings.immersiveScenes) {
      requestFullscreen();
    } else {
      try {
        if (document.fullscreenElement) {
          const done = document.exitFullscreen();
          if (done && typeof done.catch === "function") done.catch(() => {});
        }
      } catch {
        // Nada a sair: o layout já voltou ao normal.
      }
    }
  }, [settings.immersiveScenes, requestFullscreen]);

  const exitImmersive = useCallback(() => {
    immersiveRef.current = false;
    setImmersive(false);
    onToggleImmersive(false);
    try {
      if (document.fullscreenElement) {
        const done = document.exitFullscreen();
        if (done && typeof done.catch === "function") done.catch(() => {});
      }
    } catch {
      // Nada a sair: o layout já voltou ao normal.
    }
  }, [onToggleImmersive]);

  // v10.1.1: sair do fullscreen NATIVO do navegador (gesto do sistema,
  // rolagem que o navegador interpreta como saída, Esc) NÃO derruba o
  // modo imersivo. No site, rolar a lista de escolhas ou o texto fazia o
  // navegador encerrar o fullscreen e o jogo caía de volta ao modo
  // normal no meio da leitura. Agora o layout imersivo se mantém como
  // visualização expandida ocupando a tela toda; sair é só pelo botão
  // SAIR (ou Esc já fora do fullscreen nativo). Por isso não há handler
  // de fullscreenchange mandando no estado imersivo.
  //
  // Enquanto imersivo, o documento fica travado: sem rolagem da página
  // por trás, sem encadeamento de overscroll e sem pull-to-refresh —
  // a rolagem acontece só dentro das listas e painéis do jogo, que têm
  // overscroll-behavior: contain.
  useEffect(() => {
    if (!immersive) return;
    const root = document.documentElement;
    const body = document.body;
    const prev = {
      rootOverflow: root.style.overflow,
      rootOverscroll: root.style.overscrollBehavior,
      bodyOverflow: body.style.overflow,
      bodyOverscroll: body.style.overscrollBehavior,
    };
    root.style.overflow = "hidden";
    root.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";
    return () => {
      root.style.overflow = prev.rootOverflow;
      root.style.overscrollBehavior = prev.rootOverscroll;
      body.style.overflow = prev.bodyOverflow;
      body.style.overscrollBehavior = prev.bodyOverscroll;
    };
  }, [immersive]);

  // Esc sai do modo imersivo quando o fullscreen do navegador não está
  // ativo (nesse caso o próprio navegador cuida da tecla). Modais abertos
  // (pausa, diário…) têm seu próprio Esc e não devem fechar o modo.
  useEffect(() => {
    if (!immersive) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || paused || statusOpen) return;
      if (document.fullscreenElement) return;
      exitImmersive();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [immersive, paused, statusOpen, exitImmersive]);

  // Esc fecha o painel de estado sem avançar a cena nem sair do imersivo.
  useEffect(() => {
    if (!statusOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setStatusOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [statusOpen]);

  if (!node) {
    return (
      <main className="flex screen-h items-center justify-center px-4 text-center">
        <div>
          <p className="font-story text-lg text-[#a09b8c]">
            Esta cena se perdeu na maré.
          </p>
          <button
            type="button"
            onClick={onMenu}
            className="btn-gold font-display mt-5 px-6 py-3 text-sm font-bold tracking-[0.2em]"
          >
            VOLTAR AO MENU
          </button>
        </div>
      </main>
    );
  }

  const typing = shown < fullText.length;
  // v9.8 conforto de leitura: altura de linha escolhida pelo jogador
  // (Compacta/Normal/Espaçosa; "Normal" preserva os valores de sempre) e
  // tema Papel sépia no painel de leitura e nas escolhas, nos dois modos.
  const sepia = settings.readingTheme === "sepia";
  const fontClass =
    settings.fontSize === "pequena"
      ? "text-[17px]"
      : settings.fontSize === "grande"
        ? "text-[23px]"
        : "text-[20px]";

  const level = hallucinationLevel(game, difficulty);
  // v9.0: páginas do diário de Tobias — interação opcional NOVA oferecida
  // nas cenas hospedeiras, sem alterar o texto nem as escolhas originais:
  // some desta partida quando a página é guardada (flag da página).
  const diaryPage = DIARY_PAGE_BY_HOST[node.id];
  const baseChoices =
    diaryPage && !node.ending && !game.flags.includes(diaryPage.itemId)
      ? [
          ...nodeChoices,
          {
            label: "Vasculhar este lugar com calma",
            hint: `Páginas soltas de um diário antigo podem estar escondidas por aqui… (${diaryPage.title})`,
            minutes: 15,
            next: diaryPage.nodeId,
          } as Choice,
        ]
      : nodeChoices;
  // v10.0: finais secretos da última noite — escolhas que só existem para
  // quem chega com a história recomposta ou com o corpo no limite.
  const secretChoices: Choice[] = [];
  if (
    node.id === "c6_arquivo_nomes" &&
    !node.ending &&
    game.flags.includes("paginas_todas") &&
    game.knowledge >= 12
  ) {
    secretChoices.push({
      label: "Procurar a página que não está nos índices",
      hint: "O diário recomposto pesa no bolso como uma chave. Algo aqui reconhece você.",
      minutes: 20,
      next: "c6_final_secreto_nome",
    });
  }
  if (
    node.id === "c6_lente" &&
    !node.ending &&
    game.lucidity <= 25 &&
    sleepState(game).awakeMinutes >= 72 * 60
  ) {
    secretChoices.push({
      label: "Sentar ao lado da lente e piscar de propósito",
      hint: "No limite do corpo, ensinar também é uma arma.",
      minutes: 15,
      next: "c6_final_secreto_piscou",
    });
  }
  const choices = [...baseChoices, ...secretChoices];
  // v10.0: clareza baixa abre a escolha falsa (antes era só alucinação
  // grave); o limiar varia com a dificuldade.
  const showFalseChoice =
    (level >= 3 || game.lucidity <= exhaustion(difficulty).falseChoice) &&
    !node.ending &&
    !INTERLUDE_NODES.has(node.id) &&
    !DIARY_PAGES.some((page) => page.nodeId === node.id) &&
    !game.flags.includes(`voz_${node.id}`);

  // v9.7: pré-carrega as placas dos destinos prováveis desta cena
  // (escolhas visíveis + continuar) para a troca de cena ser imediata.
  useEffect(() => {
    const destinations = new Set<string>();
    if (node.next) destinations.add(node.next);
    for (const choice of choices) destinations.add(choice.next);
    for (const id of destinations) {
      const target = NODES[id];
      if (target && target.scene !== node.scene)
        preloadScene(target.scene, game.clockMinutes);
    }
    // choices muda a cada render; o gatilho é a cena atual.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id]);

  // Debounce por ação: só bloqueia repetir a MESMA ação em <300 ms
  // (clique duplo acidental). Ações diferentes em sequência rápida —
  // completar o texto e avançar, escolher e escolher de novo na cena
  // seguinte — nunca são engolidas.
  const lastTapKey = useRef("");
  const tapGuard = (key: string) => {
    const now = Date.now();
    if (key === lastTapKey.current && now - lastTapAt.current < 300) {
      return false;
    }
    lastTapKey.current = key;
    lastTapAt.current = now;
    return true;
  };
  const handleDialogueTap = () => {
    if (!tapGuard(`dialogo:${game.nodeId}:${typing ? "completar" : "avancar"}`)) return;
    if (typing) {
      setShown(fullText.length);
      return;
    }
    if (node.next) onAdvance(node.next);
  };

  // v9.4: toque em qualquer lugar da área de leitura avança o texto
  // (completa a digitação primeiro), no modo normal e no imersivo.
  // Toques em botões, escolhas, controles e modais nunca avançam; o
  // tapGuard faz o debounce anti-disparo-duplo.
  const handleSceneTap = (event: MouseEvent<HTMLElement>) => {
    if (!settings.tapAdvance || paused || node.ending) return;
    const target = event.target as HTMLElement;
    if (
      target.closest(
        "button, a, input, select, textarea, [role='dialog'], [role='switch']",
      )
    ) {
      return;
    }
    handleDialogueTap();
  };

  const fatigueColor =
    game.fatigue < 45 ? "#0ac8b9" : game.fatigue < 70 ? "#c8aa6e" : "#c0392b";
  const lucidityColor =
    game.lucidity > 55 ? "#0ac8b9" : game.lucidity > 28 ? "#c8aa6e" : "#c0392b";

  // Peças compartilhadas pelos dois layouts da cena (normal e imersivo):
  // arte da cena, linha de avisos do sono, grade de escolhas e os botões
  // de leitura. O que muda é só a moldura ao redor de cada peça.
  const currentArt = sceneArtFor(node.scene, game.clockMinutes);
  const sceneArt = (
    <>
      <InkImg
        key={currentArt.night ? `${node.scene}-noite` : node.scene}
        eager
        src={currentArt.src}
        small={currentArt.srcSmall}
        alt={currentArt.alt}
        className={`h-full w-full object-cover ${settings.effects && !settings.reduceMotion ? "scene-in" : ""}`}
        style={
          settings.effects && level >= 2
            ? { filter: `contrast(${1 + level * 0.08}) saturate(${1 - level * 0.15}) brightness(${1 - level * 0.06})` }
            : undefined
        }
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050d1a]/70 via-transparent to-[#091428]/25" />
      {settings.effects && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-colors duration-700"
          style={{
            background:
              game.clockMinutes < 300 || game.clockMinutes >= 1320
                ? "rgba(4,10,34,0.38)"
                : game.clockMinutes < 420
                  ? "rgba(255,166,88,0.13)"
                  : game.clockMinutes >= 1080
                    ? "rgba(146,64,24,0.16)"
                    : "transparent",
          }}
        />
      )}
      {settings.effects && level >= 2 && !node.ending && (
        <div
          aria-hidden
          className="pointer-events-none absolute right-[8%] top-[12%] h-56 w-24 rounded-[50%] bg-black/55 blur-2xl"
          style={{ opacity: level >= 3 ? 0.85 : 0.5 }}
        />
      )}
      {settings.effects && (game.lucidity <= 28 || level >= 3) && !node.ending && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 45%, rgba(120,10,10,0.45) 100%)",
          }}
        />
      )}
      {immersive && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050d1a]/85 via-[#050d1a]/20 to-[#050d1a]/50"
        />
      )}
    </>
  );

  // --- v10.1 refinamento: HUD superior compacto e clicável ---------------
  // A linha longa de estado ("ACORDADO HÁ 9H15 • VIGÍLIA NORMAL • CORPO:
  // CANSADO (CANSAÇO 31 • DÍVIDA 14 • CLAREZA 38) • SUSSURROS LEVES —
  // PROCURE DORMIR") ocupava um pedaço relevante da tela do celular. Agora
  // o topo é UMA linha fina: relógio menor (mini analógico + digital +
  // dia/marés), chips de cansaço e clareza e o chip de alerta atual —
  // o essencial na hora de escolher. Tocar na barra abre o painel com o
  // detalhe completo (acordado há, vigília, corpo, dívida, sussurros e
  // orientação). Mesmos valores, estágios, limiares e textos: só a
  // apresentação muda. Vale no modo normal e no Imersivo.
  const sleep = sleepState(game);
  const vigil = sleepStage(sleep.awakeMinutes);
  const body = bodyStage(game, difficulty);
  const awakeTail =
    sleep.awakeMinutes >= 120 * 60
      ? "Cinco dias acordado."
      : sleep.awakeMinutes >= 108 * 60
        ? "Faltam menos de 12h para as 120h — durma."
        : sleep.awakeMinutes >= 96 * 60
          ? "Aos 120h, o final de loucura."
          : level === 1
            ? "Sussurros leves — procure dormir."
            : level === 2
              ? "Figuras na borda da visão."
              : level >= 3
                ? "A voz está respondendo."
                : null;
  interface HudAlert {
    short: string;
    full: string;
    severity: number;
    icon: "eye" | "bed" | "warn";
  }
  // Alerta atual: o mais urgente primeiro. Crítico nunca fica escondido
  // no painel — vira chip visível na barra, com ícone e texto (nunca só
  // cor) e a orientação curta quando urgente.
  const hudAlert: HudAlert | null =
    sleep.awakeMinutes >= 120 * 60
      ? { short: "5 DIAS ACORDADO", full: "Cinco dias acordado.", severity: 4, icon: "warn" }
      : sleep.awakeMinutes >= 108 * 60
        ? { short: "DURMA — 120H PERTO", full: "Faltam menos de 12h para as 120h — durma.", severity: 4, icon: "bed" }
        : sleep.awakeMinutes >= 96 * 60
          ? { short: "AOS 120H, LOUCURA", full: "Aos 120h, o final de loucura.", severity: 3, icon: "warn" }
          : body.severity >= 3
            ? {
                short: body.label === "colapso" ? "COLAPSO — DURMA" : "QUEBRADO — DURMA",
                full: body.warning ?? "O corpo não aguenta mais — durma.",
                severity: body.severity,
                icon: "bed",
              }
            : level >= 3
              ? { short: "A VOZ RESPONDE", full: "A voz está respondendo.", severity: 3, icon: "eye" }
              : body.severity === 2
                ? {
                    short: "EXAUSTO +50%",
                    full: body.warning ?? "Exausto — ações longas custam +50% de tempo.",
                    severity: 2,
                    icon: "bed",
                  }
                : level === 2
                  ? { short: "FIGURAS NA VISÃO", full: "Figuras na borda da visão.", severity: 2, icon: "eye" }
                  : level === 1
                    ? { short: "SUSSURROS", full: "Sussurros leves — procure dormir.", severity: 1, icon: "eye" }
                    : body.severity === 1
                      ? { short: "CORPO CANSADO", full: "Corpo cansado.", severity: 1, icon: "bed" }
                      : null;
  const guidanceLines = [
    ...(body.warning ? [body.warning] : []),
    ...(awakeTail ? [awakeTail] : []),
  ];
  if (guidanceLines.length === 0 && hudAlert) guidanceLines.push(hudAlert.full);
  const statusSummary =
    `Dia ${game.day}, ${formatClock(game.clockMinutes)} (${periodLabel(game.clockMinutes)}), ` +
    `${tideLabel(game.clockMinutes)}. Acordado há ${formatAwake(sleep.awakeMinutes)}, ` +
    `${vigil.label}. Corpo ${body.label}: cansaço ${game.fatigue}, dívida de sono ` +
    `${game.sleepDebt}, clareza ${game.lucidity}. ${HALLUCINATION_LABELS[level] ?? ""}.` +
    (guidanceLines.length ? ` ${guidanceLines.join(" ")}` : "");
  const alertChipClass =
    hudAlert && hudAlert.severity >= 3
      ? "border-[#7a2a1e] bg-[#1a0d14]/95 text-[#e8a894]"
      : hudAlert && hudAlert.severity === 2
        ? "border-[#785a28] bg-[#241a08]/95 text-[#e8c877]"
        : "border-[#463714] bg-[#0e1a2e]/95 text-[#d8c690]";
  const tideShort = tideLabel(game.clockMinutes).replace("maré ", "");

  const statusBar = (variant: "normal" | "immersive") => {
    const chipBg = variant === "immersive" ? "bg-[#050d1a]/85" : "bg-[#0e1a2e]";
    return (
      <div
        data-hud-bar
        role="group"
        aria-label="Relógio e estado do investigador"
        className="flex h-11 min-w-0 flex-1 items-stretch gap-1"
      >
        <button
          type="button"
          onClick={() => setStatusOpen((v) => !v)}
          aria-expanded={statusOpen}
          aria-controls="hud-estado-detalhe"
          aria-label={`Estado do investigador: ${statusSummary} Toque para ${statusOpen ? "fechar" : "ver"} o detalhe completo.`}
          className={`flex min-h-11 flex-1 items-center gap-1.5 border border-[#c8aa6e]/60 px-1.5 text-left hover:border-[#c8aa6e] ${chipBg} ${variant === "immersive" ? "min-w-[62px] min-[420px]:min-w-[86px]" : "min-w-[86px]"}`}
        >
          {/* No imersivo em tela estreita, PAUSA+SAIR dividem a linha do
              topo: o mini analógico sai para o alerta nunca truncar. */}
          <span
            className={
              variant === "immersive"
                ? "hidden shrink-0 min-[420px]:block"
                : "shrink-0"
            }
          >
            <AnalogClock clockMinutes={game.clockMinutes} size={24} />
          </span>
          <span className="shrink-0 leading-none">
            <span className="font-display block whitespace-nowrap text-[13px] font-black leading-tight tabular-nums text-[#f0e6d2] sm:text-[14px]">
              {formatClock(game.clockMinutes)}
            </span>
            <span className="mt-0.5 block text-[8px] font-bold tracking-[0.16em] text-[#0ac8b9]">
              DIA {game.day}
            </span>
          </span>
          <span
            className={`min-w-0 items-center gap-1 truncate text-[10px] font-semibold text-[#a09b8c] ${
              hudAlert ? "hidden min-[560px]:flex" : "flex"
            }`}
            aria-hidden
          >
            <Waves
              className={`h-3.5 w-3.5 shrink-0 ${hudAlert ? "hidden min-[560px]:block" : ""}`}
            />
            <span className="truncate">{tideShort}</span>
          </span>
          <span className="font-display hidden min-w-0 flex-1 truncate text-[11px] font-bold tracking-[0.14em] text-[#c8aa6e] min-[720px]:block">
            {node.location.toUpperCase()}
          </span>
          <ChevronDown
            className={`ml-auto h-4 w-4 shrink-0 text-[#c8aa6e] transition-transform ${statusOpen ? "rotate-180" : ""} ${hudAlert ? "hidden min-[480px]:block" : ""}`}
            aria-hidden
          />
        </button>
        <button
          type="button"
          onClick={() => setStatusOpen((v) => !v)}
          aria-expanded={statusOpen}
          aria-controls="hud-estado-detalhe"
          aria-label={`Cansaço ${game.fatigue} de 100. ${HALLUCINATION_LABELS[level] ?? ""}. Abrir o estado completo do investigador.`}
          className={`relative flex min-h-11 shrink-0 items-center gap-0.5 overflow-hidden border border-[#463714] px-1 hover:border-[#c8aa6e] ${chipBg}`}
        >
          <BedDouble className="h-3.5 w-3.5 shrink-0" style={{ color: fatigueColor }} aria-hidden />
          <span className="font-display text-[13px] font-black tabular-nums" style={{ color: fatigueColor }}>
            {game.fatigue}
          </span>
          <span className="hidden text-[9px] font-bold tracking-[0.14em] text-[#a09b8c] min-[640px]:inline">
            CANSAÇO
          </span>
          <span aria-hidden className="absolute bottom-0 left-0 h-[3px]" style={{ width: `${game.fatigue}%`, background: fatigueColor }} />
        </button>
        <button
          type="button"
          onClick={() => setStatusOpen((v) => !v)}
          aria-expanded={statusOpen}
          aria-controls="hud-estado-detalhe"
          aria-label={`Clareza ${game.lucidity} de 100. Abrir o estado completo do investigador.`}
          className={`relative flex min-h-11 shrink-0 items-center gap-0.5 overflow-hidden border border-[#463714] px-1 hover:border-[#c8aa6e] ${chipBg}`}
        >
          <Brain className="h-3.5 w-3.5 shrink-0" style={{ color: lucidityColor }} aria-hidden />
          <span className="font-display text-[13px] font-black tabular-nums" style={{ color: lucidityColor }}>
            {game.lucidity}
          </span>
          <span className="hidden text-[9px] font-bold tracking-[0.14em] text-[#a09b8c] min-[640px]:inline">
            CLAREZA
          </span>
          <span aria-hidden className="absolute bottom-0 left-0 h-[3px]" style={{ width: `${game.lucidity}%`, background: lucidityColor }} />
        </button>
        {hudAlert && (
          <button
            type="button"
            onClick={() => setStatusOpen((v) => !v)}
            aria-expanded={statusOpen}
            aria-controls="hud-estado-detalhe"
            aria-label={`Alerta: ${hudAlert.full} Abrir o estado completo do investigador.`}
            className={`flex min-h-11 min-w-0 shrink items-center gap-1 overflow-hidden border px-1 hover:border-[#c8aa6e] ${alertChipClass}`}
          >
            {hudAlert.icon === "eye" ? (
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden />
            ) : hudAlert.icon === "bed" ? (
              <BedDouble className="h-3.5 w-3.5 shrink-0" aria-hidden />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
            )}
            <span className="truncate whitespace-nowrap text-[9px] font-black tracking-normal">
              {hudAlert.short}
            </span>
          </button>
        )}
      </div>
    );
  };

  const statusPanel = statusOpen ? (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Estado do investigador"
    >
      <button
        type="button"
        aria-label="Fechar estado do investigador"
        onClick={() => setStatusOpen(false)}
        className="absolute inset-0 h-full w-full bg-black/65"
      />
      <div className="pointer-events-none relative mx-auto max-w-xl px-3 pt-safe">
        <div
          id="hud-estado-detalhe"
          className="gold-frame fade-up pointer-events-auto mt-14 max-h-calc-100s overflow-y-auto overscroll-contain bg-[#0a1428]/98 p-4 sm:p-5"
        >
          <div className="flex items-center gap-3">
            <h2 className="font-display min-w-0 flex-1 text-sm font-black tracking-[0.22em] text-[#c8aa6e]">
              ESTADO DO INVESTIGADOR
            </h2>
            <button
              type="button"
              onClick={() => setStatusOpen(false)}
              aria-label="Fechar estado do investigador"
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#463714] text-[#c8aa6e] hover:border-[#c8aa6e]"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <p className="font-display mt-1 truncate text-[11px] font-bold tracking-[0.16em] text-[#a09b8c]">
            {node.location.toUpperCase()} • DIA {game.day},{" "}
            {formatClock(game.clockMinutes)} (
            {periodLabel(game.clockMinutes).toUpperCase()})
          </p>
          {guidanceLines.length > 0 && (
            <div
              role="status"
              className={`mt-3 flex items-start gap-2.5 border px-3.5 py-2.5 ${alertChipClass}`}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <p className="font-story text-[15px] font-semibold leading-snug">
                {guidanceLines.join(" ")}
              </p>
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              {
                label: "RELÓGIO",
                value: formatClock(game.clockMinutes),
                sub: `Dia ${game.day} • ${periodLabel(game.clockMinutes)}`,
              },
              {
                label: "MARÉ",
                value: tideLabel(game.clockMinutes),
                sub: `muda às ${nextTideChange(game.clockMinutes)}`,
              },
              { label: "LUA", value: moonLabel(game.day), sub: "sobre Porto Cinzento" },
              {
                label: "ACORDADO HÁ",
                value: formatAwake(sleep.awakeMinutes),
                sub: vigil.label,
              },
              {
                label: "CORPO",
                value: body.label,
                sub: `dívida de sono ${game.sleepDebt}`,
              },
              {
                label: "CANSAÇO",
                value: String(game.fatigue),
                sub: "de 100",
                bar: game.fatigue,
                color: fatigueColor,
              },
              {
                label: "CLAREZA",
                value: String(game.lucidity),
                sub: "de 100",
                bar: game.lucidity,
                color: lucidityColor,
              },
              {
                label: "SUSSURROS",
                value: HALLUCINATION_LABELS[level] ?? "—",
                sub: level === 0 ? "mente descansada" : "a maré responde",
              },
              {
                label: "CONHECIMENTO",
                value: String(game.knowledge),
                sub: `${countLabel(game.clues.length, "pista", "pistas")} • ${countLabel(game.items.length, "item", "itens")}`,
              },
            ].map((cell, index) => (
              <div
                key={cell.label}
                className={`border border-[#463714] bg-[#0e1a2e] px-3 py-2.5 ${index === 8 ? "col-span-2 sm:col-span-1" : ""}`}
              >
                <p className="text-[9px] font-bold tracking-[0.18em] text-[#a09b8c]">
                  {cell.label}
                </p>
                <p className="font-display mt-1 break-words text-[17px] font-black leading-tight text-[#f0e6d2]">
                  {cell.value}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#a09b8c]">
                  {cell.sub}
                </p>
                {cell.bar !== undefined && (
                  <span aria-hidden className="mt-1.5 block h-1 border border-[#463714] bg-[#050d1a]">
                    <span className="block h-full" style={{ width: `${cell.bar}%`, background: cell.color }} />
                  </span>
                )}
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-[11px] tracking-[0.14em] text-[#a09b8c]">
            SOM, DIÁRIO, HISTÓRICO, MAPA E IMERSIVO VIVEM NO MENU DE PAUSA
            <span className="mt-1 block">TOQUE FORA OU PRESSIONE ESC PARA FECHAR</span>
          </p>
        </div>
      </div>
    </div>
  ) : null;

  const destinations = travelDestinations(game);
  const guidance = criticalGuidance(game);
  const showGuidance =
    guidance !== null &&
    (TRAVEL_HUBS[currentChapterFromState(game)]?.includes(game.nodeId) ||
      game.nodeId === "c3_ines" ||
      game.nodeId === "c2_praia");
  const choicesGrid = (
    <div className={`mx-auto grid gap-2.5 ${immersive ? immersiveWidthClass(settings) : "max-w-xl"}`}>
      {showGuidance && (
        <p className="font-story border border-[#463714] bg-[#0e1a2e]/95 px-4 py-2.5 text-[15px] italic leading-relaxed text-[#d8cfb8]">
          <span className="font-display mr-2 text-[10px] font-bold not-italic tracking-[0.22em] text-[#c8aa6e]">
            A MARÉ SUSSURRA
          </span>
          {guidance}
        </p>
      )}
      {destinations.length > 0 && (
        <button
          type="button"
          aria-label="Abrir o mapa para viajar a lugares já visitados deste capítulo"
          onClick={onMap}
          className="btn-gold font-display flex min-h-[44px] items-center justify-center gap-2 px-4 py-2.5 text-xs font-black tracking-[0.22em]"
        >
          <MapIcon className="h-4 w-4" aria-hidden />
          MAPA — VIAGEM RÁPIDA
        </button>
      )}
      {choices.map((choice) => {
        const lock = choiceLock(choice, game, difficulty);
        const heard = isHeardTopic(choice, game);
        const npcNews = !lock && choiceHasNpcNews(choice, game);
        const effective = effectiveChoiceMinutes(choice, game, difficulty);
        const trembleNote =
          difficulty !== "historia" &&
          game.fatigue >= exhaustion(difficulty).tremble &&
          ((choice.effects?.knowledge ?? 0) > 0 ||
            RITUALS.some((r) => r.nodeId === choice.next))
            ? "suas mãos tremem (-3 de clareza)"
            : null;
        const minutes = effective.minutes;
        const wake = formatClock(
          (game.clockMinutes + minutes) % 1440,
        );
        const timeBadge = choice.sleep
          ? `Dormir ${choice.sleep.hours}h → acorda ${wake}`
          : `+${formatDuration(minutes)} → ${wake}`;
        return (
          <button
            key={choice.label}
            type="button"
            disabled={!!lock}
            aria-label={
              lock
                ? `${choice.label} (${lock})`
                : heard
                  ? `${choice.label} (já ouvido neste capítulo)`
                  : npcNews
                    ? `${choice.label} (assuntos novos para conversar)`
                    : choice.label
            }
            onClick={() => {
              if (tapGuard(`escolha:${game.nodeId}:${choice.label}`)) onChoose(choice);
            }}
            className={`btn-choice fade-up relative min-h-[52px] px-4 py-3 text-left sm:px-5 ${heard ? "opacity-55 saturate-50" : ""} ${sepia ? "reading-sepia-choice" : ""}`}
          >
            {npcNews && (
              <span
                aria-hidden
                className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-[#e8c877] shadow-[0_0_8px_rgba(232,200,119,0.95)]"
              />
            )}
            <span className="font-story flex items-center gap-2.5 text-[18px] font-semibold leading-snug sm:text-[19px]">
              {lock ? (
                <Lock className="h-4 w-4 shrink-0 text-[#a09b8c]" aria-hidden />
              ) : choice.sleep ? (
                <BedDouble className="h-4 w-4 shrink-0 text-[#0ac8b9]" aria-hidden />
              ) : (
                <span aria-hidden className="h-2 w-2 shrink-0 rotate-45 bg-[#c8aa6e]" />
              )}
              <span className="min-w-0 flex-1">
                {choice.label}
                {heard && (
                  <span className={`font-display ml-2 align-middle text-[10px] font-bold tracking-[0.18em] text-[#0ac8b9] ${sepia ? "sepia-accent" : ""}`}>
                    ✓ OUVIDO
                  </span>
                )}
              </span>
              <span className={`font-display shrink-0 border border-[#463714] bg-[#091428]/80 px-1.5 py-0.5 text-[10px] font-bold tabular-nums tracking-wide text-[#0ac8b9] ${sepia ? "sepia-badge" : ""}`}>
                {timeBadge}
              </span>
            </span>
            {(choice.hint || lock || effective.note || trembleNote) && (
              <span className={`mt-0.5 block pl-7 text-[13px] italic text-[#a09b8c] ${sepia ? "sepia-dim" : ""}`}>
                {lock ??
                  [choice.hint, effective.note, trembleNote]
                    .filter(Boolean)
                    .join(" • ")}
              </span>
            )}
          </button>
        );
      })}
      {showFalseChoice && (
        <button
          type="button"
          onClick={() => {
            if (tapGuard(`voz:${game.nodeId}`)) onFalseChoice();
          }}
          aria-label="Responder à voz que chama seu nome"
          className="btn-choice fade-up min-h-[52px] px-4 py-3 text-left sm:px-5"
          style={{ borderColor: "#7a2a1e" }}
        >
          <span className="font-story flex items-center gap-2.5 text-[19px] font-semibold italic leading-snug text-[#e8c9c0]">
            <Eye className="h-4 w-4 shrink-0 text-[#c0392b]" aria-hidden />
            <span className="min-w-0 flex-1">
              Responder à voz que chama seu nome
            </span>
            <span className="font-display shrink-0 border border-[#463714] bg-[#091428]/80 px-1.5 py-0.5 text-[10px] font-bold tabular-nums tracking-wide text-[#0ac8b9]">
              +5 min → {formatClock((game.clockMinutes + 5) % 1440)}
            </span>
          </span>
          <span className="mt-0.5 block pl-7 text-[13px] italic text-[#a09b8c]">
            Ela sabe coisas que você não devia saber…
          </span>
        </button>
      )}
    </div>
  );

  // Painel de final e caixa de diálogo são os mesmos nos dois layouts
  // (normal e imersivo); só a moldura e as medidas ao redor mudam.
  const endingPanel = node.ending ? (
    <div className={`gold-frame fade-up mx-auto max-h-full w-full overflow-y-auto overscroll-contain bg-[#0a1428]/97 p-5 text-center ${immersive ? "max-w-2xl" : "max-w-xl"}`}>
      <Trophy className="mx-auto h-7 w-7 text-[#c8aa6e]" aria-hidden />
      <p className="font-display mt-2 text-[10px] font-black tracking-[0.3em] text-[#0ac8b9]">
        {endingWing(node.ending.id) === "secreto"
          ? "FINAL SECRETO"
          : endingWing(node.ending.id) === "definitivo"
            ? "FINAL DEFINITIVO DA HISTÓRIA"
            : `DESFECHO DO CAPÍTULO ${CHAPTER_ROMAN[endingChapter(node.ending.id) ?? 1]}`}
      </p>
      <h2 className="font-display mt-1 text-2xl font-black tracking-wide">
        {node.ending.title.toUpperCase()}
      </h2>
      <p className="font-story mt-1 text-[16px] italic text-[#a09b8c]">
        {node.ending.subtitle}
      </p>
      <p className="mt-3 text-xs tracking-[0.18em] text-[#a09b8c]">
        DIA {game.day}, {formatClock(game.clockMinutes)} (
        {periodLabel(game.clockMinutes)}) • CLAREZA{" "}
        {game.lucidity} • CANSAÇO {game.fatigue} • CONHECIMENTO{" "}
        {game.knowledge} • {game.clues.length} PISTAS • REGISTROS DE FIM{" "}
        {endingsCount}/{TOTAL_ENDINGS} ({CHAPTER_OUTCOME_IDS.length}{" "}
        DESFECHOS + {DEFINITIVE_ENDING_IDS.length} DEFINITIVOS +{" "}
        {SECRET_ENDING_IDS.length} SECRETOS)
      </p>
      {node.ending.id === MADNESS_ENDING_ID && (
        <p className="font-display mt-3 border border-[#7a2a1e] bg-[#1a0d14] px-3 py-2 text-xs font-bold leading-relaxed tracking-[0.18em] text-[#e0b4a8]">
          FINAL ESPECIAL REGISTRADO NESTE PERFIL — NÃO CONCLUI O
          CAPÍTULO NEM DESBLOQUEIA O SEGUINTE. DESBLOQUEIOS JÁ
          CONQUISTADOS FORAM PRESERVADOS.
        </p>
      )}
      {endingWing(node.ending.id) === "secreto" && (
        <p className="font-display mt-3 border border-[#c8aa6e]/60 bg-[#0e1a2e] px-3 py-2 text-xs font-bold leading-relaxed tracking-[0.18em] text-[#c8aa6e]">
          FINAL SECRETO REGISTRADO NESTE PERFIL — A GALERIA GUARDA A
          PLACA. ELE NÃO DESBLOQUEIA CAPÍTULO: É UM FIM, NÃO UMA PORTA.
        </p>
      )}
      {node.ending.id === "loucura" &&
        currentChapterFromState(game) > 1 && (
          <p className="font-display mt-3 border border-[#7a2a1e] bg-[#1a0d14] px-3 py-2 text-xs font-bold leading-relaxed tracking-[0.18em] text-[#e0b4a8]">
            SUA CLAREZA COLAPSOU NO CAPÍTULO{" "}
            {CHAPTER_ROMAN[currentChapterFromState(game)]} — ISSO NÃO CONCLUI
            O CAPÍTULO NEM VOLTA ATRÁS. DESBLOQUEIOS PRESERVADOS: REINICIE O
            CAPÍTULO, CARREGUE UM SAVE OU VOLTE AO MENU.
          </p>
        )}
      {(() => {
        const chapter =
          node.ending.id === "loucura" && currentChapterFromState(game) > 1
            ? null
            : endingChapter(node.ending.id);
        if (!chapter) return null;
        if (chapter >= 7) {
          return (
            <p className="font-display mt-3 border border-[#c8aa6e]/60 bg-[#0e1a2e] px-3 py-2 text-xs font-bold tracking-[0.22em] text-[#c8aa6e]">
              FIM DA HISTÓRIA DE PORTO CINZENTO
            </p>
          );
        }
        const nextChapter = (chapter + 1) as ChapterNumber;
        // v10.2: no NG+, o botão principal segue a sequência da partida
        // — próximo capítulo é o seguinte ao que acabou de terminar
        // neste ciclo, nunca o piso do perfil (bug: I no NG+ → VI).
        // Fora do NG+ vale a v10.0.5: o piso é a autoridade e nunca
        // oferece capítulo menor que o já desbloqueado neste perfil.
        const ngPlusTarget = isNgPlusRun(game.flags)
          ? (ngPlusRecoveryChapter(game) ?? ngPlusNextChapter(game))
          : null;
        const targetChapter = (
          ngPlusTarget ??
          Math.max(nextChapter, unlockedChapter)
        ) as ChapterNumber;
        const targetInfo = CHAPTERS.find(
          (c) => c.id === `cap${targetChapter}`,
        );
        const replayArcChapter =
          ngPlusTarget === null &&
          nextChapter < targetChapter &&
          hasExplicitChapterReturn(game.flags)
            ? nextChapter
            : null;
        return (
          <>
            <p className="font-display mt-3 border border-[#0ac8b9]/60 bg-[#0e1a2e] px-3 py-2 text-xs font-bold tracking-[0.22em] text-[#0ac8b9]">
              {ngPlusTarget !== null
                ? ngPlusRecoveryChapter(game) !== null
                  ? `SUA PARTIDA NG+ SEGUE EM SEQUÊNCIA — CAPÍTULO ${CHAPTER_ROMAN[targetChapter]} É O PRÓXIMO`
                  : `PRÓXIMO NESTA PARTIDA NG+: CAPÍTULO ${CHAPTER_ROMAN[targetChapter]}`
                : targetChapter > nextChapter
                  ? `SEU PROGRESSO JÁ ESTAVA NO CAPÍTULO ${CHAPTER_ROMAN[targetChapter]}`
                  : `CAPÍTULO ${CHAPTER_ROMAN[targetChapter]} DESBLOQUEADO NESTE PERFIL`}
            </p>
            <div className="mt-4 grid gap-2.5">
              <button
                type="button"
                onClick={() => onContinueChapter(targetChapter)}
                aria-label={`Continuar para o Capítulo ${CHAPTER_ROMAN[targetChapter]}${targetInfo ? `: ${targetInfo.title}` : ""}`}
                className="btn-play pulse-glow font-display flex min-h-12 flex-col items-center justify-center gap-0.5 px-4 py-2.5 text-center"
              >
                <span className="flex flex-nowrap items-center justify-center gap-2 whitespace-nowrap text-[13px] font-black tracking-[0.1em] sm:text-sm sm:tracking-[0.18em]">
                  <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden />
                  CONTINUAR — CAPÍTULO {CHAPTER_ROMAN[targetChapter]}
                </span>
                {targetInfo && (
                  <span className="max-w-full truncate text-[11px] font-bold tracking-[0.14em] text-[#d8cfb8]">
                    {targetInfo.title.toUpperCase()}
                  </span>
                )}
              </button>
              {replayArcChapter && (
                <button
                  type="button"
                  onClick={() =>
                    onContinueChapter(replayArcChapter, { replayArc: true })
                  }
                  aria-label={`Seguir o replay para o Capítulo ${CHAPTER_ROMAN[replayArcChapter]} (sem perder o progresso até o Capítulo ${CHAPTER_ROMAN[targetChapter]})`}
                  className="btn-gold font-display flex min-h-11 flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 py-2 text-center text-xs font-bold tracking-[0.1em] sm:tracking-[0.16em]"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden />
                  SEGUIR O REPLAY — CAPÍTULO{" "}
                  {CHAPTER_ROMAN[replayArcChapter]}
                </button>
              )}
            </div>
          </>
        );
      })()}
      {(() => {
        const chapter = endingChapter(node.ending.id);
        // O Capítulo VII já é o epílogo jogável: sem repetir os
        // epílogos resumidos no painel do próprio final dele.
        if (!chapter || chapter < 5 || chapter > 6) return null;
        return (
          <div className="mt-4 border-t border-[#463714] pt-4 text-left">
            <h3 className="font-display text-center text-xs font-black tracking-[0.25em] text-[#c8aa6e]">
              EPÍLOGOS DE PORTO CINZENTO
            </h3>
            <div className="mt-3 space-y-3">
              {npcEpilogues(game).map((epilogue) => (
                <div key={epilogue.name} className="flex gap-3">
                  {(() => {
                    const portrait = portraitForSpeaker(epilogue.name);
                    return portrait ? (
                      <InkImg
                        src={portrait.neutraSmall}
                        sizes="48px"
                        alt={portrait.alt}
                        className="h-16 w-12 shrink-0 border border-[#785a28] object-cover"
                      />
                    ) : null;
                  })()}
                  <p className="font-story min-w-0 text-[15px] leading-relaxed text-[#d8cfb8]">
                    <strong className="font-display block text-[11px] tracking-[0.18em] text-[#c8aa6e]">
                      {epilogue.name.toUpperCase()}
                    </strong>
                    {epilogue.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
      {node.ending.id === MADNESS_ENDING_ID ? (
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={onRestart}
            className="btn-gold font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-black tracking-[0.14em]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> REINICIAR
            CAPÍTULO {CHAPTER_ROMAN[currentChapterFromState(game)]}
          </button>
          <button
            type="button"
            onClick={onLoad}
            className="btn-gold font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-bold tracking-[0.14em]"
          >
            <FolderOpen className="h-4 w-4" aria-hidden /> CARREGAR
            SAVE
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.14em]"
          >
            MENU PRINCIPAL
          </button>
        </div>
      ) : (
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onRestart}
            className="btn-gold font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-black tracking-[0.18em]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> REJOGAR CAPÍTULO{" "}
            {CHAPTER_ROMAN[currentChapterFromState(game)]}
          </button>
          <button
            type="button"
            onClick={onCodex}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.18em]"
          >
            VER CODEX
          </button>
          <button
            type="button"
            onClick={onAlbum}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.18em]"
          >
            VER ÁLBUM
          </button>
          <button
            type="button"
            onClick={onFinais}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.18em]"
          >
            GALERIA DE FINAIS
          </button>
          {endingChapter(node.ending.id) === 6 && (
            <button
              type="button"
              onClick={onNewGamePlus}
              className="btn-play font-display flex min-h-12 items-center justify-center gap-2 px-4 text-xs font-black tracking-[0.18em]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden /> NEW GAME+
            </button>
          )}
          <button
            type="button"
            onClick={onMenu}
            className="btn-gold font-display min-h-12 px-4 text-xs font-bold tracking-[0.18em]"
          >
            MENU PRINCIPAL
          </button>
        </div>
      )}
    </div>
  ) : null;

  const dialogueBox = (
    <div className={immersive ? "relative z-30 px-3 pb-safe" : "z-30 px-3 pb-safe"}>
      <button
        type="button"
        onClick={handleDialogueTap}
        aria-label={
          typing
            ? "Mostrar o texto completo"
            : node.next
              ? "Avançar a história"
              : choices.length > 0
                ? "Escolha uma opção acima"
                : "Fim do capítulo"
        }
        className={`gold-frame relative ${immersive ? `mx-auto mb-3 block w-full ${immersiveWidthClass(settings)} bg-[#0a1428]/95 px-5 pb-5 pt-6 text-left sm:px-8` : "mx-auto mb-3 block w-full max-w-4xl bg-[#0a1428]/97 px-5 pb-4 pt-5 text-left sm:px-7"} ${sepia ? "reading-sepia-panel" : ""}`}
      >
        {resolved.speaker && (
          <span className={`font-display absolute -top-3 left-4 max-w-[calc(100%-2rem)] truncate border border-[#c8aa6e] bg-[#091428] px-3 py-1 text-[11px] font-black tracking-[0.22em] text-[#c8aa6e] ${sepia ? "sepia-chip" : ""}`}>
            {resolved.speaker.toUpperCase()}
          </span>
        )}
        <span className="flex gap-3.5 sm:gap-4">
          {(() => {
            const portrait = portraitForSpeaker(resolved.speaker);
            if (!portrait) return null;
            const expression = expressionFor(node, level, {
              clockMinutes: game.clockMinutes,
              fatigue: game.fatigue,
              sleepDebt: game.sleepDebt,
              flags: game.flags,
              history: game.history,
              difficulty,
            });
            return (
              <InkImg
                key={`${portrait.name}-${expression}`}
                eager
                src={portrait[expression]}
                small={portrait[`${expression}Small`]}
                widths={[320, 480]}
                sizes="96px"
                alt={`${portrait.alt} — expressão ${expression}`}
                className="h-[104px] w-[78px] shrink-0 self-start border border-[#785a28] object-cover shadow-[0_0_16px_rgba(0,0,0,0.6)] sm:h-[128px] sm:w-24"
              />
            );
          })()}
          <span className="min-w-0 flex-1">
        {level >= 1 && !node.ending && (
          <span
            className={`font-story mb-1.5 block text-[15px] italic ${
              sepia
                ? level >= 3
                  ? "text-[#8a2a1a]"
                  : "sepia-accent"
                : level >= 3
                  ? "text-[#e08a7a]"
                  : "text-[#7fb5ad]"
            }`}
          >
            {whisperFor(node.id, game.playerName)}
          </span>
        )}
        <span
          style={{ lineHeight: readingLineHeight(settings, immersive) }}
          className={`font-story block min-h-[84px] text-[#f0e6d2] sm:min-h-[72px] ${fontClass} ${sepia ? "sepia-ink" : ""} ${
            choices.length > 0 && !typing
              ? immersive
                  ? "max-h-34s touch-pan-y overflow-y-auto overscroll-contain pr-1"
                  : "max-h-24s touch-pan-y overflow-y-auto overscroll-contain pr-1"
              : ""
          }`}
        >
          {fullText.slice(0, shown)}
          {typing && <span aria-hidden className="blink-caret text-[#c8aa6e]">▌</span>}
        </span>
        <span className={`mt-1 flex items-center justify-between text-[11px] tracking-[0.2em] text-[#a09b8c] ${sepia ? "sepia-dim" : ""}`}>
          <span>
            {typing
              ? "TOQUE PARA COMPLETAR"
              : choices.length > 0
                ? "FAÇA SUA ESCOLHA"
                : node.ending
                  ? (() => {
                      if (node.ending.id === MADNESS_ENDING_ID)
                        return "FIM ESPECIAL — SEM DESBLOQUEIO";
                      const chapter = endingChapter(node.ending.id);
                      return chapter
                        ? chapter >= 7
                          ? "FIM DA HISTÓRIA"
                          : `FIM DO CAPÍTULO ${CHAPTER_ROMAN[chapter]}`
                        : "FIM DO CAPÍTULO";
                    })()
                  : "TOQUE PARA AVANÇAR"}
          </span>
          {!typing && node.next && (
            <span className="flex items-center gap-2">
              <span className={`font-display inline-flex items-center gap-1 border border-[#463714] bg-[#091428]/80 px-1.5 py-0.5 text-[10px] font-bold tabular-nums tracking-wide text-[#0ac8b9] ${sepia ? "sepia-chip" : ""}`}>
                <Clock className="h-3 w-3" aria-hidden />
                {sceneMinutes(node.next) === 0
                  ? "voltar"
                  : `+${formatDuration(sceneMinutes(node.next))} • ${formatClock(game.clockMinutes)} → ${formatClock((game.clockMinutes + sceneMinutes(node.next)) % 1440)}`}
              </span>
              <ChevronDown className="blink-caret h-5 w-5 text-[#c8aa6e]" aria-hidden />
            </span>
          )}
        </span>
          </span>
        </span>
      </button>
    </div>
  );

  // --- Layout imersivo (v9.1) ---------------------------------------------
  // A arte ocupa a tela inteira como fundo; relógio, sono, clareza e
  // conhecimento viram uma barrinha compacta que esmaece sem interação
  // (os avisos do sono ficam sempre visíveis); o texto lê num painel
  // confortável de ~68 caracteres por linha, com as escolhas logo acima.
  if (immersive) {
    return (
      <main
        className={`relative flex screen-h touch-pan-y flex-col overflow-hidden overscroll-none bg-[#050d1a] ${shake ? "sanity-shake" : ""}`}
        onPointerMove={wakeHud}
        onPointerDown={wakeHud}
        onTouchStart={wakeHud}
        onClick={handleSceneTap}
      >
        {/* Arte da cena em tela inteira, com véu suave para leitura */}
        <div className={`absolute inset-0 ${settings.effects ? "vignette" : ""}`}>
          {sceneArt}
        </div>

        {/* Barra compacta clicável + PAUSA e SAIR na MESMA linha do topo,
            no mesmo lugar onde a Pausa fica antes da tela cheia (canto
            superior direito, ao lado da barra de estado) — nunca sobre o
            texto nem sobre as escolhas. A barra esmaece ociosa (alerta
            de gravidade 2+ nunca); os botões ficam sempre visíveis. */}
        <div className="relative z-30 pt-safe">
          <div className="mx-auto flex max-w-6xl items-stretch gap-1.5 px-2.5 pt-2 sm:px-4">
            <div
              className={`flex min-w-0 flex-1 transition-opacity duration-500 ${
                hudAwake || statusOpen || (hudAlert && hudAlert.severity >= 2)
                  ? "opacity-100"
                  : "opacity-30"
              }`}
            >
              {statusBar("immersive")}
            </div>
            <button
              type="button"
              onClick={onPause}
              aria-label="Pausar e abrir o menu do jogo"
              className="flex min-h-11 w-11 shrink-0 items-center justify-center gap-1.5 border border-[#463714] bg-[#050d1a]/85 px-2 text-[11px] font-bold tracking-[0.14em] text-[#c8aa6e] hover:border-[#c8aa6e] sm:w-auto sm:px-3.5"
            >
              <Pause className="h-4 w-4 shrink-0" aria-hidden />
              <span className="hidden sm:inline">PAUSA</span>
            </button>
            <button
              type="button"
              onClick={exitImmersive}
              aria-label="Sair do modo imersivo"
              className="flex min-h-11 w-11 shrink-0 items-center justify-center gap-1.5 border border-[#c8aa6e]/70 bg-[#16263f]/90 px-2 text-[11px] font-bold tracking-[0.14em] text-[#f0e6d2] hover:border-[#c8aa6e] sm:w-auto sm:px-3.5"
            >
              <Minimize2 className="h-4 w-4 shrink-0" aria-hidden />
              <span className="hidden sm:inline">SAIR</span>
            </button>
          </div>
        </div>
        {statusPanel}

        {/* Escolhas e painel de final sobre a arte.
            v10.1.1: o contêiner rolável tem topo E base definidos e o
            conteúdo é ancorado embaixo por um invólucro min-h-full —
            lista curta continua encostada no diálogo, lista longa rola
            com a primeira opção inteira e alcançável. Antes ele era
            ancorado só embaixo com max-h-full: ao encher, o topo passava
            da área visível (bottom-2 = 8px no imersivo) e a rolagem
            nunca recuperava esse pedaço da primeira caixa. */}
        <div className="relative z-20 min-h-0 flex-1">
          {!typing && (choices.length > 0 || showFalseChoice) && (
            <div
              data-choices-scroll
              className="absolute inset-x-0 bottom-2 top-2 touch-pan-y overflow-y-auto overscroll-contain px-3"
            >
              <div className="flex min-h-full flex-col justify-end pt-2">
                {choicesGrid}
              </div>
            </div>
          )}
          {!typing && node.ending && (
            <div className="absolute inset-x-0 bottom-2 top-2 flex touch-pan-y flex-col justify-end px-3">
              {endingPanel}
            </div>
          )}
        </div>

        {/* Sem controles embaixo: PAUSA e SAIR vivem na linha do topo,
            junto da barra de estado — texto e escolhas ficam livres. */}
        {dialogueBox}
      </main>
    );
  }

  return (
    <main
      className={`flex screen-h touch-pan-y flex-col overflow-hidden overscroll-none bg-[#050d1a] ${shake ? "sanity-shake" : ""}`}
      onClick={handleSceneTap}
    >
      {/* HUD compacto: uma linha fina de estado (tocável) + controles.
          O espaço ganho vai para a cena, o texto e as escolhas. */}
      <div className="z-30 border-b border-[#463714] bg-[#091428]/97 pt-safe">
        <div className="mx-auto flex max-w-6xl items-stretch gap-1.5 px-3 py-2 sm:px-4">
          {statusBar("normal")}
          {/* v10.1 interface limpa: na cena ficam a barra de estado e a
              Pausa — som, diário, histórico, mapa e imersivo vivem no
              menu de Pausa. */}
          <button
            type="button"
            onClick={onPause}
            aria-label="Pausar e abrir o menu do jogo"
            className="flex min-h-11 w-11 shrink-0 items-center justify-center gap-1.5 border border-[#463714] bg-[#0e1a2e] px-2 text-[11px] font-bold tracking-[0.14em] text-[#c8aa6e] hover:border-[#c8aa6e] sm:w-auto sm:px-3.5"
          >
            <Pause className="h-4 w-4 shrink-0" aria-hidden />
            <span className="hidden sm:inline">PAUSA</span>
          </button>
        </div>
      </div>
      {statusPanel}

      {/* Scene */}
      <div className={`relative min-h-0 flex-1 overflow-hidden ${settings.effects ? "vignette" : ""}`}>
        {sceneArt}

        {/* Choices — v10.1.1: topo e base definidos + invólucro
            min-h-full ancorando embaixo (ver o layout imersivo). Antes,
            ancorado só embaixo com max-h-full, o topo da lista passava
            12px (20px no desktop) da área da cena e a primeira opção
            ficava cortada sem rolagem que a alcançasse. */}
        {!typing && (choices.length > 0 || showFalseChoice) && (
          <div
            data-choices-scroll
            className="absolute inset-x-0 bottom-3 top-2 z-20 touch-pan-y overflow-y-auto overscroll-contain px-3 sm:bottom-5 sm:top-3"
          >
            <div className="flex min-h-full flex-col justify-end pt-2">
              {choicesGrid}
            </div>
          </div>
        )}

        {/* Ending panel */}
        {!typing && node.ending && (
          <div className="absolute inset-x-0 bottom-3 top-2 z-20 flex touch-pan-y flex-col justify-end px-3 sm:bottom-5 sm:top-3">
            {endingPanel}
          </div>
        )}
      </div>

      {/* Dialogue box */}
      {dialogueBox}
    </main>
  );
}
