"use client"

import { createAgent } from "@ui-sdk/react/agent"

export const agente = createAgent({ allow: (paso) => !paso.confirm })
