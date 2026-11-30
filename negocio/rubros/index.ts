import type { Rubro } from "../config"
import { BARBERIA } from "./barberia"
import { ODONTOLOGIA } from "./odontologia"
import { RESTAURANTE } from "./restaurante"
import { TALLER } from "./taller"

export const RUBROS = {
  barberia: BARBERIA,
  restaurante: RESTAURANTE,
  taller: TALLER,
  odontologia: ODONTOLOGIA,
} satisfies Record<string, Rubro>

export type RubroId = keyof typeof RUBROS

export const RUBRO_INICIAL: RubroId = "barberia"

export const esRubro = (valor: unknown): valor is RubroId =>
  typeof valor === "string" && valor in RUBROS

export const rubroDe = (id: RubroId): Rubro => RUBROS[id]
