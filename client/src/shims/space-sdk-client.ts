// Shim local do @hatch/space-sdk/client para a versão pública.
//
// No Muse, o SDK fornece o QueryClient compartilhado do espaço e o aviso de
// falha das ações. Fora do Muse (GitHub/Vercel) não há SDK: este módulo
// oferece os mesmos dois símbolos com comportamento equivalente — um
// QueryClient comum e o registro do texto de falha (a interface já trata os
// erros das ações com seus próprios avisos, como no original).

import { QueryClient } from "@tanstack/react-query";

export const spaceQueryClient = new QueryClient();

let failureNoticeText: (() => string) | null = null;

export function setFailureNoticeText(getText: () => string): void {
  failureNoticeText = getText;
}

export function getFailureNoticeText(): string | null {
  return failureNoticeText ? failureNoticeText() : null;
}
