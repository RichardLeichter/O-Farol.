// Shim local do @hatch/space-sdk/fields para a versão pública.
//
// No Muse, `actionFields` é uma macro do Bun que gera, em tempo de build, os
// atributos HTML dos campos de entrada das ações a partir dos schemas zod do
// servidor (limites de tamanho dos nomes). Fora do Muse, este módulo devolve
// os mesmos atributos derivados dos mesmos limites:
//
// - displayName (createProfile/renameProfile): trim, 1–24 caracteres
// - saveGame.state.playerName: trim, 1–24 caracteres
// - saveGame.label: trim, até 40 caracteres

interface FieldProps {
  maxLength?: number;
  required?: boolean;
}

interface ActionFields {
  createProfile: { displayName: FieldProps };
  renameProfile: { displayName: FieldProps };
  saveGame: {
    state: { playerName: FieldProps };
    label: FieldProps;
  };
}

const FIELDS: ActionFields = {
  createProfile: { displayName: { maxLength: 24, required: true } },
  renameProfile: { displayName: { maxLength: 24, required: true } },
  saveGame: {
    state: { playerName: { maxLength: 24, required: true } },
    label: { maxLength: 40 },
  },
};

export function actionFields<TActions = unknown>(): ActionFields & {
  // TActions documenta de quais ações os campos derivam (no Muse, a macro
  // lia o tipo; aqui os atributos são fixos, derivados dos mesmos limites).
  readonly __actions?: TActions;
} {
  return FIELDS;
}
