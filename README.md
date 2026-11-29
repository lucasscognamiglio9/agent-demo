# Agente de IA · Demo

Un agente que atiende a los clientes de un negocio por chat y por voz, y el panel donde el negocio ve todo en vivo. No es de ningún rubro: agenda turnos y reservas, responde con la información del negocio, toma pedidos y deriva a una persona cuando hace falta.

- **Izquierda, el celular.** Chat con el agente o llamada con la voz Carina de Grok. Tocar el teléfono arranca la llamada en un toque. El orb (Persona de AI Elements) sigue si el agente escucha, piensa o habla, y una tarjeta muestra la última acción.
- **Derecha, el panel.** Resumen con las conversaciones en vivo (chat o llamada), las que esperan al equipo, costo y minutos de voz, y la actividad por hora con su pico. Cualquier conversación se abre en un panel lateral sin salir del Resumen. Pestañas aparte para Conversaciones (con las herramientas que usó el agente y la opción de tomar el control escribiendo), Agenda (calendario con los turnos de cada día), Pedidos y Capacidades.
- **Capacidades.** Se prenden y apagan desde el panel. El agente deja de ofrecer lo que está apagado desde el próximo mensaje o llamada.

## Correr

```bash
pnpm install
cp .env.example .env.local   # poné AI_GATEWAY_API_KEY
pnpm dev
```

Para que tu agente de código use ui-sdk como corresponde, instalale su skill: `npx skills@latest add vercel-labs/ui --skill ui-sdk`.

La única credencial es la de [Vercel AI Gateway](https://vercel.com/docs/ai-gateway), que da créditos gratis cada 30 días. En un deploy de Vercel no hace falta: el Gateway toma la identidad del proyecto (OIDC).

- `/`: la demo.
- `/persona`: los cinco estados del orb lado a lado.

## Cómo está hecho

- Next.js 16, React 19, Tailwind 4, Geist. Mismo stack que `barberias-ia`.
- Chat: AI SDK 7 (`useChat`) contra `spacexai/grok-4.7` por AI Gateway.
- Voz: `experimental_useRealtime` con `spacexai/grok-voice-3.0`. El servidor solo cambia la clave del Gateway por un secreto de un solo uso (`/api/voz/token`); el audio va directo del navegador al Gateway.
- Las herramientas se definen una vez (`negocio/herramientas.ts`) y las usan el chat y la llamada. Corren en el navegador contra el estado del negocio, así el celular y el panel ven la misma reserva en el mismo instante.
- El orb es [Persona](https://elements.ai-sdk.dev/components/persona) de AI Elements, variante `obsidian` (Rive, monocromo, sigue el tema claro u oscuro). Está en `components/ai-elements/persona.tsx` tal como lo instala `npx ai-elements@latest add persona`. Sigue los estados reales de la llamada: escuchando, pensando, hablando y en pausa cuando se silencia.
- La interfaz usa vidrio estilo iOS (Liquid Glass) en CSS: `vidrio` y `vidrio-barra` en `app/globals.css`, con alternativa sólida si el sistema pide menos transparencia.
- La interfaz usa [ui-sdk](https://ui-sdk.dev) (`@ui-sdk/react` y su `web.css`). El estilo sale de sus tokens `--ui-*` y de sus `data-slot`, con variantes propias en `app/globals.css` (`ghost`, `fila`, `flush`). El tema claro u oscuro es un `createColorScheme` aplicado con `Preferences`. Cada control tiene nombre y está expuesto a agentes con `createAgent` y WebMCP (`registerTools`); `components/demo/demo.test.tsx` comprueba que un agente encuentra y usa los controles.

Los modelos y la voz se cambian por entorno (`MODELO_TEXTO`, `MODELO_VOZ`, `VOZ`). El negocio se cambia en `negocio/config.ts`: servicios, horarios, catálogo y lo que sabe. Las conversaciones del panel al abrir son de ejemplo (`negocio/historial.ts`) y pasan por las mismas herramientas que el agente en vivo.

## Grabar el video

Ventana de 1440 × 900, tema claro, y permiso de micrófono para la llamada. Un recorrido que muestra todo en un minuto: pedir un turno por chat, llamar y pedir otro por voz, tomar el control de la conversación desde el panel y responder como negocio.

## Verificar

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```
