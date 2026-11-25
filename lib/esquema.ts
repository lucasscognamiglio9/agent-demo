import { createColorScheme, createLocalStorage } from "@ui-sdk/core"

export const esquema = createColorScheme({
  defaultValue: "light",
  global: true,
  storage: createLocalStorage("agente-demo:esquema"),
})
