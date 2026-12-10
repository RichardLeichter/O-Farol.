// Decodifica as imagens originais do jogo (WebP) a partir dos arquivos
// .b64 versionados em assets-b64/, gravando os binários nos caminhos que o
// cliente espera (client/src/assets/*.webp) e conferindo o sha256 de cada
// arquivo contra assets-b64/manifest.json.
//
// O push ao GitHub só transporta texto UTF-8, por isso as imagens viajam em
// base64; este script roda no build (local e na Vercel) antes do Vite.

import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(
  await readFile(join(root, "assets-b64", "manifest.json"), "utf8"),
);

let ok = 0;
for (const asset of manifest.assets) {
  // Arquivos grandes viajam em partes `${file}.b64.partNNN` (limite de
  // tamanho por push); arquivos pequenos ficam num único `${file}.b64`.
  const entries = await readdir(join(root, "assets-b64"));
  const parts = entries
    .filter((name) => name.startsWith(`${asset.file}.b64.part`))
    .sort();
  const b64 =
    parts.length > 0
      ? (
          await Promise.all(
            parts.map((name) => readFile(join(root, "assets-b64", name), "utf8")),
          )
        ).join("")
      : await readFile(join(root, "assets-b64", `${asset.file}.b64`), "utf8");
  const bytes = Buffer.from(b64.trim(), "base64");
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (sha256 !== asset.sha256 || bytes.length !== asset.bytes) {
    throw new Error(
      `sha256 divergente em ${asset.file}: esperado ${asset.sha256}, obtido ${sha256}`,
    );
  }
  const target = join(root, asset.path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, bytes);
  ok += 1;
}

console.log(`Imagens originais decodificadas e conferidas: ${ok}/${manifest.assets.length}`);
