import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const shim = (name: string) =>
  fileURLToPath(new URL(`./client/src/shims/${name}`, import.meta.url));

// Build da versão pública. O cliente é o mesmo do Muse (client/src);
// apenas o empacotador muda: no Muse era o Bun.build do @hatch/space-sdk,
// aqui é o Vite, com aliases para os shims locais do SDK.
//
// Code-splitting (otimização pública, sem mudar comportamento): o código é
// dividido em três chunks com hash próprio —
// - "vendor": bibliotecas (react, react-dom, react-query, lucide, zod),
//   que mudam raramente e ficam em cache entre versões;
// - "story": o conteúdo da história (story.ts), grande e estável;
// - "index": o App em si.
// Com o service worker (client/public/sw.js), uma atualização do jogo
// baixa só os chunks que mudaram; o primeiro carregamento baixa os três
// em paralelo. As imagens já são arquivos separados com hash, carregadas
// sob demanda pelas tags <img> com srcset (v9.7).
export default defineConfig({
  root: "client",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@hatch/space-sdk/client": shim("space-sdk-client.ts"),
      "@hatch/space-sdk/fields": shim("space-sdk-fields.ts"),
    },
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) return "vendor";
          if (id.endsWith("/client/src/story.ts")) return "story";
          return undefined;
        },
      },
    },
  },
});
