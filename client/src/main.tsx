import { spaceQueryClient } from "@hatch/space-sdk/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { Component, StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./theme.css";

// Rede de segurança: se qualquer erro de renderização acontecer, o jogador
// vê uma tela de recuperação com botão de recarregar — nunca uma tela preta
// silenciosa. A mensagem do erro fica visível para facilitar o relato do bug.
class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  override state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override componentDidCatch(error: Error) {
    console.error("[A Maré que Sussurra] Erro de renderização:", error);
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#050d1a",
          color: "#f0e6d2",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          fontFamily: "Georgia, serif",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: "480px" }}>
          <p style={{ letterSpacing: "0.25em", color: "#c8aa6e", fontSize: "12px" }}>
            A MARÉ QUE SUSSURRA
          </p>
          <h1 style={{ fontSize: "26px", margin: "16px 0 8px" }}>
            A maré tropeçou por um instante
          </h1>
          <p style={{ color: "#a09b8c", lineHeight: 1.6 }}>
            Algo deu errado ao montar esta tela. Seus perfis e saves estão
            guardados neste aparelho — recarregue a página para continuar de
            onde estava.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: "20px",
              background: "#c8aa6e",
              color: "#091428",
              border: "none",
              padding: "14px 28px",
              fontWeight: 700,
              letterSpacing: "0.15em",
              cursor: "pointer",
            }}
          >
            RECARREGAR O JOGO
          </button>
          <p
            style={{
              marginTop: "24px",
              color: "#6b6656",
              fontSize: "12px",
              wordBreak: "break-word",
            }}
          >
            Detalhe técnico para relatar o problema: {this.state.error.message}
          </p>
        </div>
      </div>
    );
  }
}

const rootEl = document.querySelector<HTMLElement>("[data-generated-space-root]");
if (!rootEl) {
  throw new Error("missing generated space root element");
}

// Cache offline (só na versão pública): registra o service worker de forma
// defensiva — se o navegador não suportar ou o registro falhar, o jogo
// funciona normalmente online. O HTML é sempre buscado da rede primeiro,
// então uma nova versão nunca fica presa atrás de um cache velho.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Sem service worker o jogo continua jogável; só perde o offline.
    });
  });
}

// If you edit this file: keep `<QueryClientProvider client={spaceQueryClient}>`
// wrapping the app (every space shares the SDK's QueryClient), and keep
// BOTH the `hatch-space-root` class AND the `data-hatch-space-root`
// attribute on the outer div. The SDK styles select on
// `.hatch-space-root[data-hatch-space-root]` to apply mobile safe-area
// insets (notches, gesture bars, etc.), correct viewport sizing, and the
// hosting header/chrome offsets — dropping either breaks layout silently.
createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={spaceQueryClient}>
      <div className="hatch-space-root" data-hatch-space-root>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </div>
    </QueryClientProvider>
  </StrictMode>,
);
