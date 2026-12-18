# AI agent demo

An agent that handles a business's customers by chat and by voice, next to the panel where the business sees everything live. The same agent works for any kind of business. It books appointments and tables, answers from the business's own information, takes orders and quote requests, and passes the conversation to a person when needed.

Live demo: https://agent-demo-blond.vercel.app

- **Phone (left).** Chat with the agent, or call it and talk to Grok's Carina voice. The orb shows whether the agent is listening, thinking or speaking.
- **Panel (right).** Conversations, voice minutes and cost, live calls, the agenda and orders, and every thread with the tools the agent used. The business can take over a conversation by typing.
- **Capabilities.** The business turns each one on or off in the panel. From the next message or call, the agent stops offering what is off.

## Run

```bash
pnpm install
cp .env.example .env.local   # GOOGLE_GENERATIVE_AI_API_KEY and AI_GATEWAY_API_KEY
pnpm dev
```

The chat uses a Gemini API key ([free in AI Studio](https://aistudio.google.com/apikey)). The voice uses [Vercel AI Gateway](https://vercel.com/docs/ai-gateway), which issues one-time tokens.

## How it works

- Next.js 16, React 19, Tailwind 4.
- Chat: AI SDK 7 (`useChat`) with `gemini-3.5-flash`, falling back to `gemini-2.5-flash` through AI Gateway.
- Voice: `experimental_useRealtime` with `spacexai/grok-voice-3.0`. The server only trades the Gateway key for a one-time token (`/api/voz/token`). Audio goes straight from the browser to the Gateway.
- Tools are defined once (`negocio/herramientas.ts`) and shared by chat and voice. They run against the business state in the browser, so the phone and the panel see the same booking at the same moment.
- The business lives in `negocio/negocio.ts` and its catalog in `negocio/catalogo/`, one file per category. A different business only needs a different catalog. The agent stays the same.
- The prompt (`negocio/instrucciones.ts`) follows the [Grok Voice prompting guide](https://docs.x.ai/developers/model-capabilities/audio/speech-to-speech/prompting-guide). The catalog and policies are not in it. The agent looks them up with `search_catalog` and `search_knowledge`.
- UI: [ui-sdk](https://ui-sdk.dev), [AI Elements Persona](https://elements.ai-sdk.dev/components/persona) for the orb and [Liquid Glass UI](https://liquidglass.onemorethink.dev) (MIT). WebMCP exposes every control to browser agents, and a test checks that an agent can find and use them.

## Verify

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```
