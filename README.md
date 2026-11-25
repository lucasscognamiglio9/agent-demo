# Agente de IA · Demo

Un agente que atiende a los clientes de un negocio por chat y por voz, y el panel donde el negocio ve todo en vivo. No es de ningún rubro: agenda turnos y reservas, responde con la información del negocio, toma pedidos y deriva a una persona cuando hace falta.

- **Izquierda, el celular.** Chat con el agente o llamada con voz de Grok. El orb cambia según el agente escucha, piensa o habla, y la tarjeta de abajo muestra lo que hace en ese momento.
- **Derecha, el panel.** Resumen con las llamadas recientes (idioma, turnos hablados, tiempo de respuesta y herramientas que el agente usó mientras hablaba), conversaciones por hora y costos de voz reales del Gateway. Además, todas las conversaciones, lo que hizo el agente en cada una, la agenda y los pedidos. Cualquier conversación se puede tomar: el agente queda en pausa y el negocio escribe directo al cliente.
- **Capacidades.** Se prenden y apagan desde el panel. El agente deja de ofrecer lo que está apagado desde el próximo mensaje o llamada.

## Correr

```bash
pnpm install
cp .env.example .env.local   # poné AI_GATEWAY_API_KEY
pnpm dev
```

La única credencial es la de [Vercel AI Gateway](https://vercel.com/docs/ai-gateway), que da créditos gratis cada 30 días. En un deploy de Vercel no hace falta: el Gateway toma la identidad del proyecto (OIDC).

- `/`: la demo.
- `/orb`: los cinco estados del orb lado a lado.

## Cómo está hecho

- Next.js 16, React 19, Tailwind 4, Geist. Mismo stack que `barberias-ia`.
- Chat: AI SDK 7 (`useChat`) contra `spacexai/grok-4.7` por AI Gateway.
- Voz: `experimental_useRealtime` con `spacexai/grok-voice-3.0`. El servidor solo cambia la clave del Gateway por un secreto de un solo uso (`/api/voz/token`); el audio va directo del navegador al Gateway.
- Las herramientas se definen una vez (`negocio/herramientas.ts`) y las usan el chat y la llamada. Corren en el navegador contra el estado del negocio, así el celular y el panel ven la misma reserva en el mismo instante.
- El orb es WebGL propio (`components/orb.tsx`): nubes de ruido simplex con borde difuso, sin three.js. Escuchando sigue el volumen del micrófono; hablando, el del audio del agente, agendado al ritmo en que suena. Se pausa fuera de pantalla y con la pestaña oculta.
- La interfaz usa [ui-sdk](https://ui-sdk.dev) (`@ui-sdk/react` y su `web.css`). Cada control tiene nombre y está expuesto a agentes con `createAgent` y WebMCP (`registerTools`). `components/demo/demo.test.tsx` comprueba que un agente encuentra y usa los controles.

Los modelos y la voz se cambian por entorno (`MODELO_TEXTO`, `MODELO_VOZ`, `VOZ`). El negocio se cambia en `negocio/config.ts`: servicios, horarios, catálogo y lo que sabe. Las conversaciones del panel al abrir son de ejemplo (`negocio/historial.ts`) y pasan por las mismas herramientas que el agente en vivo.

## Grabar el video

Ventana de 1440 × 900, tema claro, y permiso de micrófono para la llamada. Un recorrido que muestra todo en un minuto: pedir un turno por chat, llamar y pedir otro por voz, tomar el control de la conversación desde el panel y responder como negocio.

## Verificar

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```
