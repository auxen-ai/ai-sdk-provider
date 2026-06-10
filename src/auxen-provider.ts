import {
  createOpenAICompatible,
  type OpenAICompatibleProvider,
  type OpenAICompatibleProviderSettings,
} from "@ai-sdk/openai-compatible";
import { loadApiKey, loadSetting } from "@ai-sdk/provider-utils";

/**
 * Auxen model identifiers. Open-set: Auxen instances are dedicated, so any
 * string the customer's instance has been provisioned to serve is valid.
 * Recommended catalog values are listed here for editor autocomplete.
 */
export type AuxenChatModelId =
  | "llama-3.1-8b"
  | "llama-3.1-70b"
  | "llama-3.2-3b"
  | "qwen2.5-7b"
  | "qwen2.5-14b"
  | "qwen2.5-32b"
  | "mistral-7b"
  | "mistral-nemo-12b"
  | "mixtral-8x7b"
  | "gemma2-9b"
  | "phi-3-mini"
  | "command-r-7b"
  | (string & {});

export interface AuxenProviderSettings
  extends Omit<OpenAICompatibleProviderSettings, "name" | "baseURL"> {
  /**
   * Per-instance base URL issued by the Auxen dashboard, of the form
   * `https://api.auxen.ai/v1/inst_xxx/v1`. Defaults to the AUXEN_API_BASE
   * environment variable.
   */
  baseURL?: string;

  /**
   * Per-instance bearer token (auxk_*) issued by the Auxen dashboard.
   * Defaults to the AUXEN_API_KEY environment variable.
   */
  apiKey?: string;
}

export type AuxenProvider = OpenAICompatibleProvider<
  AuxenChatModelId,
  string,
  string,
  string
>;

/**
 * Create an Auxen provider for the Vercel AI SDK. Auxen instances expose an
 * OpenAI-compatible /v1/chat/completions endpoint, so this provider is a
 * thin wrapper over `@ai-sdk/openai-compatible` with Auxen-specific
 * defaults for the base URL and bearer-token header.
 *
 * @example
 * ```ts
 * import { createAuxen } from "@auxen-ai/ai-sdk-provider";
 * import { generateText } from "ai";
 *
 * const auxen = createAuxen({
 *   baseURL: "https://api.auxen.ai/v1/inst_xxx/v1",
 *   apiKey: "auxk_...",
 * });
 *
 * const { text } = await generateText({
 *   model: auxen("llama-3.1-8b"),
 *   prompt: "Hello",
 * });
 * ```
 */
export function createAuxen(
  options: AuxenProviderSettings = {},
): AuxenProvider {
  const baseURL = loadSetting({
    settingValue: options.baseURL,
    settingName: "baseURL",
    environmentVariableName: "AUXEN_API_BASE",
    description: "Auxen API base URL",
  });

  const apiKey = loadApiKey({
    apiKey: options.apiKey,
    environmentVariableName: "AUXEN_API_KEY",
    description: "Auxen API key",
  });

  return createOpenAICompatible({
    ...options,
    name: "auxen",
    baseURL,
    apiKey,
  }) as AuxenProvider;
}

/**
 * Default Auxen provider instance.
 *
 * Lazy: the provider is built on first access so that simply importing the
 * module does not require AUXEN_API_BASE / AUXEN_API_KEY to be set yet.
 * Reads AUXEN_API_BASE + AUXEN_API_KEY from the environment at first use.
 */
let _defaultProvider: AuxenProvider | undefined;
const lazyAuxenProvider = ((modelId: AuxenChatModelId) => {
  if (!_defaultProvider) _defaultProvider = createAuxen();
  return _defaultProvider(modelId);
}) as AuxenProvider;

export const auxen: AuxenProvider = new Proxy(lazyAuxenProvider, {
  get(_target, prop) {
    if (!_defaultProvider) _defaultProvider = createAuxen();
    return Reflect.get(_defaultProvider, prop);
  },
  apply(_target, _thisArg, args) {
    if (!_defaultProvider) _defaultProvider = createAuxen();
    return (_defaultProvider as unknown as (...args: unknown[]) => unknown)(
      ...args,
    );
  },
}) as AuxenProvider;
