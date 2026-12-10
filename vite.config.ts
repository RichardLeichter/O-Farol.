import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const shim = (name: string) =>
  fileURLToPath(new URL(`./client/src/shims/${name}`, import.meta.url));

// Build da versão pública. O cliente é o mesmo do Muse (client/src);
// apenas o empacotador muda: no Muse era o Bun.build do @hatch/space-sdk,
// aqui é o Vite, com aliases para os shims locais do SDK.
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
  },
});
