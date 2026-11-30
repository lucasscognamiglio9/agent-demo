# Agente de IA · Demo

Un agente que atiende a los clientes de un negocio por chat y por voz, y el panel donde el negocio ve todo en vivo. Es un solo agente general, para cualquier rubro: agenda turnos y reservas, responde con la información del negocio, toma pedidos y presupuestos, y deriva a una persona cuando hace falta. Lo que ofrece el negocio sale de un catálogo. El de la demo mezcla categorías (belleza, gastronomía, autos y salud dental) para mostrar que el mismo agente reserva un corte, una mesa o un turno para el auto.

- **Izquierda, el celular.** Chat con el agente o llamada con la voz Carina de Grok. Abajo, ideas de qué escribir que se renuevan con un botón, y el botón de enviar aparece al escribir. Tocar el teléfono arranca la llamada en un toque. El orb (Persona de AI Elements) sigue si el agente escucha, piensa o habla, y una tarjeta muestra la última acción.
- **Derecha, el panel.** Resumen con conversaciones, minutos y costo de voz, la actividad por hora de los últimos tres días, las llamadas en vivo (solo mientras hay una) y, al pie, todas las conversaciones: lista a la izquierda y el hilo a la derecha, con las herramientas que usó el agente y la opción de tomar el control escribiendo. Además, Agenda y pedidos (calendario y lo registrado) y Capacidades.
- **Capacidades.** Se prenden y apagan desde el panel. El agente deja de ofrecer lo que está apagado desde el próximo mensaje o llamada.

## Correr

```bash
pnpm install
cp .env.example .env.local   # GOOGLE_GENERATIVE_AI_API_KEY y AI_GATEWAY_API_KEY
pnpm dev
```

Para que tu agente de código use ui-sdk como corresponde, instalale su skill: `npx skills@latest add vercel-labs/ui --skill ui-sdk`.

Hacen falta dos claves: la de la API de Gemini para el chat ([gratis en AI Studio](https://aistudio.google.com/apikey)) y la de [Vercel AI Gateway](https://vercel.com/docs/ai-gateway) para la voz, que pide secretos de un solo uso.

- `/`: la demo.
- `/llms.txt`: qué es el sitio y qué puede hacer el agente, para otros agentes ([llmstxt.org](https://llmstxt.org)). También hay `robots.txt`, `sitemap.xml` y `manifest.webmanifest`, generados con las convenciones de metadatos de Next.

## Cómo está hecho

- Next.js 16, React 19, Tailwind 4, Geist. Mismo stack que `barberias-ia`.
- Chat: AI SDK 7 (`useChat`) contra `gemini-3.5-flash`, directo a la API de Gemini con `GOOGLE_GENERATIVE_AI_API_KEY` (gratis). Sin esa clave usa `gemini-2.5-flash` por AI Gateway.
- Voz: `experimental_useRealtime` con `spacexai/grok-voice-3.0`. El servidor solo cambia la clave del Gateway por un secreto de un solo uso (`/api/voz/token`); el audio va directo del navegador al Gateway.
- Las herramientas se definen una vez (`negocio/herramientas.ts`) y las usan el chat y la llamada. Corren en el navegador contra el estado del negocio, así el celular y el panel ven la misma reserva en el mismo instante.
- El orb es [Persona](https://elements.ai-sdk.dev/components/persona) de AI Elements, variante `obsidian` (Rive, monocromo, sigue el tema claro u oscuro). Está en `components/ai-elements/persona.tsx` tal como lo instala `npx ai-elements@latest add persona`. Sigue los estados reales de la llamada: escuchando, pensando, hablando y en pausa cuando se silencia.
- El vidrio es [Liquid Glass UI](https://liquidglass.onemorethink.dev) de Bilal Gürşen (MIT), copiado sin cambios en `components/liquid-glass/` como indica su instalación. Refracta en WebGL2 y toma el comportamiento de ui-sdk. Va solo donde hay algo detrás para refractar, como pide su documentación: en el celular (contacto, botón de llamar, campo de mensaje, controles de la llamada) y en el panel (lente de las pestañas, interruptores de Capacidades, campo de respuesta y avisos). El `web.css` de ui-sdk no pinta esos controles: `app/globals.css` lo anula para ellos. El kit queda fuera de ESLint y Prettier, y `noUncheckedIndexedAccess` está apagado porque el kit no compila con esa opción.
- La interfaz usa [ui-sdk](https://ui-sdk.dev) (`@ui-sdk/react` y su `web.css`). El estilo sale de sus tokens `--ui-*` y de sus `data-slot`, con variantes propias en `app/globals.css` (`ghost`, `fila`, `flush`). El tema claro u oscuro es un `createColorScheme` aplicado con `Preferences`. Cada control tiene nombre y está expuesto a agentes con `createAgent` y WebMCP (`registerTools`); `components/demo/demo.test.tsx` comprueba que un agente encuentra y usa los controles.

Los modelos y la voz se cambian por entorno (`MODELO_TEXTO`, `MODELO_VOZ`, `VOZ`). El negocio está en `negocio/negocio.ts` (nombre, horario, recursos y políticas generales) y el catálogo en `negocio/catalogo/`, un archivo por categoría. Cada categoría trae sus servicios (descripción, duración, precio y, si hace falta, horario propio), productos, lo que se cotiza, preguntas frecuentes, sugerencias para el chat y conversaciones de ejemplo. Para otro negocio se cambia el catálogo; el agente queda igual. Las conversaciones de ejemplo pasan por las mismas herramientas que el agente en vivo, y un test comprueba que ninguna falla.

Las instrucciones (`negocio/instrucciones.ts`) siguen la [guía de prompts de Grok Voice](https://docs.x.ai/developers/model-capabilities/audio/speech-to-speech/prompting-guide): rol, objetivo, datos del negocio, cómo conversar, límites y derivación, estilo. Son cortas y no nombran ningún rubro. El catálogo y las políticas no van en el prompt: el agente los consulta con `search_catalog` y `search_knowledge`, como recomienda la guía para la información larga. Solo nombran las herramientas que están prendidas.

## Grabar el video

Ventana de 1440 × 900, tema claro, y permiso de micrófono para la llamada. Un recorrido que muestra todo en un minuto: pedir un turno por chat, llamar y pedir otro por voz, tomar el control de la conversación desde el panel y responder como negocio.

## Rendimiento

- El panel solo existe en escritorio: llega en su propio chunk (`next/dynamic`) y en un celular no se descarga. En escritorio empieza a bajar apenas carga la página.
- Las pestañas Agenda y pedidos y Capacidades se montan al elegirlas, con un esqueleto mientras llega su código (`components/panel/esqueletos.tsx`); pasar el puntero por la pestaña ya lo precarga.
- El orb (Rive) y la pantalla de llamada se cargan al abrir la llamada.
- Las conversaciones de ejemplo se siembran recién cuando el panel las pide.
- Las listas largas usan `content-visibility` (`fila-diferida` en `app/globals.css`).
- El vidrio dibuja con WebGL2. En una máquina sin GPU (como el Chrome sin GPU que usa Lighthouse en un servidor) cada vidrio cuesta decenas de milisegundos al cargar; con GPU es casi gratis.

## Verificar

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```
