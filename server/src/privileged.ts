// Exportação FIEL do cliente de "A Maré que Sussurra" para reconstrução
// 100% idêntica no GitHub/Vercel: manifesto com sha256, conteúdo textual
// exato dos arquivos do cliente e os bytes ORIGINAIS das imagens em partes
// base64 remontáveis. Somente leitura; nenhum dado de jogador é acessado —
// apenas os arquivos-fonte do próprio artefato (client/, configs e assets).
//
// Este módulo roda no host (Bun) via ctx.executePrivileged; as ações em
// actions.ts importam apenas os descritores de @space/privileged.

import {
  definePrivilegedContracts,
  definePrivilegedHandlers,
  z,
} from "@hatch/space-sdk";

export const FidelityContracts = definePrivilegedContracts({
  readClientManifest: {
    request: z.object({}),
    response: z.object({
      game: z.string(),
      creator: z.string(),
      gameVersion: z.string(),
      textPartMaxBytes: z.number(),
      assetPartMaxBytes: z.number(),
      dependencies: z.record(z.string(), z.string()),
      devDependencies: z.record(z.string(), z.string()),
      fontImports: z.array(z.string()),
      files: z.array(
        z.object({
          path: z.string(),
          bytes: z.number(),
          sha256: z.string(),
          type: z.string(),
          scope: z.string(),
          parts: z.number(),
        }),
      ),
      assets: z.array(
        z.object({
          file: z.string(),
          path: z.string(),
          bytes: z.number(),
          sha256: z.string(),
          width: z.number().nullable(),
          height: z.number().nullable(),
          parts: z.number(),
        }),
      ),
      totals: z.object({
        textFiles: z.number(),
        assets: z.number(),
        webpImages: z.number(),
        totalBytes: z.number(),
      }),
      note: z.string(),
    }),
  },
  readClientFilePart: {
    request: z.object({
      path: z.string(),
      part: z.number().int().min(1),
    }),
    response: z.object({
      path: z.string(),
      part: z.number(),
      totalParts: z.number(),
      totalBytes: z.number(),
      sha256: z.string(),
      partBytes: z.number(),
      partSha256: z.string(),
      content: z.string(),
    }),
  },
  readAssetPart: {
    request: z.object({
      asset: z.string(),
      part: z.number().int().min(1),
    }),
    response: z.object({
      asset: z.string(),
      part: z.number(),
      totalParts: z.number(),
      totalBytes: z.number(),
      sha256: z.string(),
      partBytes: z.number(),
      partSha256: z.string(),
      base64: z.string(),
    }),
  },
});

// ---------------------------------------------------------------------------
// Implementação (host): leitura dos arquivos reais do artefato.
// ---------------------------------------------------------------------------

const TEXT_PART_MAX_BYTES = 200_000;
const ASSET_PART_MAX_BYTES = 262_144;

const TEXT_FILES: Array<{ path: string; type: string; scope: string }> = [
  { path: "package.json", type: "json", scope: "config" },
  { path: "bunfig.toml", type: "toml", scope: "config" },
  { path: "tsconfig.base.json", type: "json", scope: "config" },
  { path: "space.json", type: "json", scope: "config" },
  { path: "client/index.html", type: "html", scope: "client" },
  { path: "client/build.mjs", type: "js", scope: "client" },
  { path: "client/tsconfig.json", type: "json", scope: "config" },
  { path: "client/src/main.tsx", type: "tsx", scope: "client" },
  { path: "client/src/App.tsx", type: "tsx", scope: "client" },
  { path: "client/src/api.ts", type: "ts", scope: "client" },
  { path: "client/src/story.ts", type: "ts", scope: "client" },
  { path: "client/src/theme.css", type: "css", scope: "client" },
  { path: "client/src/globals.d.ts", type: "ts", scope: "client" },
  { path: "server/tsconfig.json", type: "json", scope: "server-reference" },
  { path: "server/src/actions.ts", type: "ts", scope: "server-reference" },
  { path: "server/src/schema.ts", type: "ts", scope: "server-reference" },
  { path: "server/src/exportContent.ts", type: "ts", scope: "server-reference" },
  { path: "server/src/privileged.ts", type: "ts", scope: "server-reference" },
];

let cachedRoot: string | null = null;

async function spaceRoot(): Promise<string> {
  if (cachedRoot) return cachedRoot;
  const base = import.meta.dir;
  const candidates = [
    `${base}/../..`,
    `${base}/../../..`,
    `${base}/..`,
    base,
  ];
  for (const candidate of candidates) {
    if (await Bun.file(`${candidate}/client/src/App.tsx`).exists()) {
      cachedRoot = candidate;
      return candidate;
    }
  }
  throw new Error(
    `Não foi possível localizar a raiz do artefato a partir de ${base}.`,
  );
}

function sha256Hex(bytes: Uint8Array): string {
  return new Bun.CryptoHasher("sha256").update(bytes).digest("hex");
}

async function readBytes(path: string): Promise<Uint8Array> {
  return new Uint8Array(await Bun.file(path).arrayBuffer());
}

/**
 * Limites das partes de texto: fatias de até TEXT_PART_MAX_BYTES dos bytes
 * UTF-8 do arquivo, sem nunca partir uma sequência UTF-8 ao meio — a
 * concatenação das partes decodificadas reproduz o texto exato do arquivo.
 */
function textPartBounds(bytes: Uint8Array): Array<[number, number]> {
  const bounds: Array<[number, number]> = [];
  let start = 0;
  while (start < bytes.length) {
    let end = Math.min(start + TEXT_PART_MAX_BYTES, bytes.length);
    while (end > start && end < bytes.length && ((bytes[end] ?? 0) & 0xc0) === 0x80) {
      end--;
    }
    bounds.push([start, end]);
    start = end;
  }
  if (bounds.length === 0) bounds.push([0, 0]);
  return bounds;
}

function webpDimensions(
  bytes: Uint8Array,
): { width: number; height: number } | null {
  if (bytes.length < 30) return null;
  const tag = (offset: number, length: number) =>
    String.fromCharCode(...bytes.subarray(offset, offset + length));
  if (tag(0, 4) !== "RIFF" || tag(8, 4) !== "WEBP") return null;
  const chunk = tag(12, 4);
  const u16le = (o: number) => (bytes[o] ?? 0) | ((bytes[o + 1] ?? 0) << 8);
  const u24le = (o: number) =>
    (bytes[o] ?? 0) | ((bytes[o + 1] ?? 0) << 8) | ((bytes[o + 2] ?? 0) << 16);
  if (chunk === "VP8X") {
    return { width: u24le(24) + 1, height: u24le(27) + 1 };
  }
  if (chunk === "VP8 ") {
    if (bytes[23] !== 0x9d || bytes[24] !== 0x01 || bytes[25] !== 0x2a) {
      return null;
    }
    return { width: u16le(26) & 0x3fff, height: u16le(28) & 0x3fff };
  }
  if (chunk === "VP8L") {
    if (bytes[20] !== 0x2f) return null;
    const b0 = bytes[21] ?? 0;
    const b1 = bytes[22] ?? 0;
    const b2 = bytes[23] ?? 0;
    const b3 = bytes[24] ?? 0;
    return {
      width: (b0 | ((b1 & 0x3f) << 8)) + 1,
      height: ((b1 >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10)) + 1,
    };
  }
  return null;
}

async function listAssetNames(root: string): Promise<string[]> {
  const names: string[] = [];
  const glob = new Bun.Glob("*");
  for await (const name of glob.scan({
    cwd: `${root}/client/src/assets`,
    onlyFiles: true,
  })) {
    names.push(name);
  }
  names.sort((a, b) => a.localeCompare(b, "en"));
  return names;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

export const FidelityHandlers = definePrivilegedHandlers(FidelityContracts, {
  async readClientManifest() {
    const root = await spaceRoot();
    const files = [];
    let totalBytes = 0;
    for (const entry of TEXT_FILES) {
      const bytes = await readBytes(`${root}/${entry.path}`);
      totalBytes += bytes.length;
      files.push({
        path: entry.path,
        bytes: bytes.length,
        sha256: sha256Hex(bytes),
        type: entry.type,
        scope: entry.scope,
        parts: textPartBounds(bytes).length,
      });
    }
    const assets = [];
    let webpImages = 0;
    for (const name of await listAssetNames(root)) {
      const bytes = await readBytes(`${root}/client/src/assets/${name}`);
      totalBytes += bytes.length;
      const isWebp = name.toLowerCase().endsWith(".webp");
      if (isWebp) webpImages++;
      const dims = isWebp ? webpDimensions(bytes) : null;
      assets.push({
        file: name,
        path: `client/src/assets/${name}`,
        bytes: bytes.length,
        sha256: sha256Hex(bytes),
        width: dims?.width ?? null,
        height: dims?.height ?? null,
        parts: Math.max(1, Math.ceil(bytes.length / ASSET_PART_MAX_BYTES)),
      });
    }
    let dependencies: Record<string, string> = {};
    let devDependencies: Record<string, string> = {};
    try {
      const pkg: unknown = JSON.parse(
        await Bun.file(`${root}/package.json`).text(),
      );
      if (pkg && typeof pkg === "object") {
        const record = pkg as Record<string, unknown>;
        if (record.dependencies && typeof record.dependencies === "object") {
          dependencies = record.dependencies as Record<string, string>;
        }
        if (
          record.devDependencies &&
          typeof record.devDependencies === "object"
        ) {
          devDependencies = record.devDependencies as Record<string, string>;
        }
      }
    } catch {
      // package.json ilegível: dependências ficam vazias, o arquivo em si
      // continua exportável via readClientFilePart.
    }
    let fontImports: string[] = [];
    try {
      const appText = await Bun.file(`${root}/client/src/App.tsx`).text();
      fontImports = [
        ...new Set(appText.match(/@fontsource\/[a-z0-9\-/.]+/g) ?? []),
      ].sort();
    } catch {
      fontImports = [];
    }
    return {
      game: "A Maré que Sussurra",
      creator: "r_leichter",
      gameVersion: "8.0.1",
      textPartMaxBytes: TEXT_PART_MAX_BYTES,
      assetPartMaxBytes: ASSET_PART_MAX_BYTES,
      dependencies,
      devDependencies,
      fontImports,
      files,
      assets,
      totals: {
        textFiles: files.length,
        assets: assets.length,
        webpImages,
        totalBytes,
      },
      note:
        "Manifesto fiel do cliente: 'files' são os arquivos de texto/configuração servidos por exportClientFile (partes de até 200000 bytes UTF-8, 1-based); 'assets' são os arquivos binários de client/src/assets servidos por exportAssetPart (partes de até 262144 bytes binários em base64, 1-based). sha256 é o hash do arquivo completo; remontar as partes em ordem reproduz cada arquivo byte a byte. As fontes Cinzel e Crimson Pro vêm dos pacotes npm @fontsource listados em dependencies e importados no topo de client/src/App.tsx (ver fontImports). Os sons não têm arquivos: são sintetizados por WebAudio no próprio App.tsx (hook useSoundscape).",
    };
  },

  async readClientFilePart(args) {
    const entry = TEXT_FILES.find((f) => f.path === args.path);
    if (!entry) {
      throw new Error(
        `Arquivo fora da lista de exportação fiel: ${args.path}. Use exportClientManifest para ver os caminhos válidos.`,
      );
    }
    const root = await spaceRoot();
    const bytes = await readBytes(`${root}/${entry.path}`);
    const bounds = textPartBounds(bytes);
    const bound = bounds[args.part - 1];
    if (!bound) {
      throw new Error(
        `${entry.path} tem ${bounds.length} parte(s); a parte ${args.part} não existe.`,
      );
    }
    const slice = bytes.subarray(bound[0], bound[1]);
    return {
      path: entry.path,
      part: args.part,
      totalParts: bounds.length,
      totalBytes: bytes.length,
      sha256: sha256Hex(bytes),
      partBytes: slice.length,
      partSha256: sha256Hex(slice),
      content: new TextDecoder().decode(slice),
    };
  },

  async readAssetPart(args) {
    if (
      args.asset.includes("/") ||
      args.asset.includes("\\") ||
      args.asset === "." ||
      args.asset === ".."
    ) {
      throw new Error(
        `Nome de asset inválido: ${args.asset}. Use só o nome do arquivo, como em exportClientManifest.`,
      );
    }
    const root = await spaceRoot();
    const names = await listAssetNames(root);
    if (!names.includes(args.asset)) {
      throw new Error(
        `Asset não encontrado: ${args.asset}. Use exportClientManifest para ver os nomes válidos.`,
      );
    }
    const bytes = await readBytes(`${root}/client/src/assets/${args.asset}`);
    const totalParts = Math.max(
      1,
      Math.ceil(bytes.length / ASSET_PART_MAX_BYTES),
    );
    if (args.part > totalParts) {
      throw new Error(
        `${args.asset} tem ${totalParts} parte(s); a parte ${args.part} não existe.`,
      );
    }
    const start = (args.part - 1) * ASSET_PART_MAX_BYTES;
    const slice = bytes.subarray(
      start,
      Math.min(start + ASSET_PART_MAX_BYTES, bytes.length),
    );
    return {
      asset: args.asset,
      part: args.part,
      totalParts,
      totalBytes: bytes.length,
      sha256: sha256Hex(bytes),
      partBytes: slice.length,
      partSha256: sha256Hex(slice),
      base64: toBase64(slice),
    };
  },
});
