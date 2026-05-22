# `@auxen-ai/ai-sdk-provider`

[Vercel AI SDK](https://sdk.vercel.ai/) provider for **[Auxen](https://auxen.ai)** — dedicated, OpenAI-compatible LLM endpoints.

Each Auxen instance is a per-customer GPU running one open-source model (Llama, Qwen, Mistral, Gemma, etc.) on a stable HTTPS endpoint. This provider lets you call any Auxen instance from any AI SDK call site.

## Install

```bash
npm install @auxen-ai/ai-sdk-provider
# or pnpm add / yarn add / bun add
```

## Usage

```ts
import { createAuxen } from "@auxen-ai/ai-sdk-provider";
import { generateText, streamText } from "ai";

const auxen = createAuxen({
  baseURL: "https://api.auxen.ai/v1/inst_xxx/v1", // from the Auxen dashboard
  apiKey:  "auxk_...",                            // from the Auxen dashboard
});

// Non-streaming
const { text } = await generateText({
  model: auxen("llama-3.1-8b"),
  prompt: "Say hi.",
});

// Streaming
const result = streamText({
  model: auxen("llama-3.1-8b"),
  prompt: "Count: 1, 2, 3.",
});
for await (const chunk of result.textStream) process.stdout.write(chunk);
```

## Environment variables

The provider reads these by default — set them once and call `createAuxen()` with no arguments:

| Variable          | Description                                                  |
| ----------------- | ------------------------------------------------------------ |
| `AUXEN_API_BASE`  | Per-instance base URL, e.g. `https://api.auxen.ai/v1/inst_xxx/v1` |
| `AUXEN_API_KEY`   | Per-instance `auxk_*` bearer token                           |

```ts
import { auxen } from "@auxen-ai/ai-sdk-provider";

const { text } = await generateText({
  model: auxen("llama-3.1-8b"),
  prompt: "Hello",
});
```

## Catalog

Auxen-hosted models (open-set — your instance is provisioned to serve one model, this list is for editor autocomplete):

- `llama-3.1-8b`, `llama-3.1-70b`, `llama-3.2-3b`
- `qwen2.5-7b`, `qwen2.5-14b`, `qwen2.5-32b`
- `mistral-7b`, `mistral-nemo-12b`, `mixtral-8x7b`
- `gemma2-9b`, `phi-3-mini`, `command-r-7b`

Any string ID is accepted at runtime — the provider passes it through to the Auxen instance, which knows which model it's serving.

## Pricing model

Auxen bills **per-minute of dedicated GPU runtime, not per token**. See [auxen.ai/pricing](https://auxen.ai/pricing) for hourly rates.

## How this works

Auxen instances expose an OpenAI-compatible `/v1/chat/completions` endpoint with bearer auth. This provider is a thin wrapper over [`@ai-sdk/openai-compatible`](https://www.npmjs.com/package/@ai-sdk/openai-compatible) with Auxen-specific defaults.

## License

Apache-2.0
