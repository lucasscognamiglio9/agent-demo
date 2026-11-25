## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Realtime y AI Gateway

La voz usa `experimental_useRealtime` (AI SDK 7) y `gateway.experimental_realtime`. Antes de tocarlos, leé los tipos instalados (`node_modules/ai/dist/*.d.ts`, `node_modules/@ai-sdk/gateway/dist/index.d.ts`): son la fuente de verdad, no la memoria.

## ui-sdk

La interfaz usa `@ui-sdk/react` con `@ui-sdk/core/web.css`. Antes de tocarla, leé `node_modules/@ui-sdk/react/docs/llms.txt` y la página del componente. No escribas a mano un `role=` que ui-sdk ya trae. La skill oficial está en `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`: seguila, incluido el test de agente (`components/demo/demo.test.tsx`) para cada control nuevo.

## Commits

Commit messages are in English. Never add `Co-Authored-By` trailers or any other credit to an AI assistant or tool in commits, PR descriptions or code.
