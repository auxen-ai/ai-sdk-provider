import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { auxen, createAuxen } from "./auxen-provider";

const SAMPLE_BASE = "https://api.auxen.ai/v1/inst_test/v1";
const SAMPLE_KEY = "auxk_test_fake";

describe("createAuxen", () => {
  let originalBase: string | undefined;
  let originalKey: string | undefined;

  beforeEach(() => {
    originalBase = process.env.AUXEN_API_BASE;
    originalKey = process.env.AUXEN_API_KEY;
    delete process.env.AUXEN_API_BASE;
    delete process.env.AUXEN_API_KEY;
  });

  afterEach(() => {
    if (originalBase !== undefined) process.env.AUXEN_API_BASE = originalBase;
    else delete process.env.AUXEN_API_BASE;
    if (originalKey !== undefined) process.env.AUXEN_API_KEY = originalKey;
    else delete process.env.AUXEN_API_KEY;
  });

  it("constructs with explicit options", () => {
    const provider = createAuxen({ baseURL: SAMPLE_BASE, apiKey: SAMPLE_KEY });
    expect(provider).toBeDefined();
    expect(typeof provider).toBe("function");
    expect(typeof provider.chatModel).toBe("function");
    expect(typeof provider.languageModel).toBe("function");
  });

  it("constructs from env vars", () => {
    process.env.AUXEN_API_BASE = SAMPLE_BASE;
    process.env.AUXEN_API_KEY = SAMPLE_KEY;
    const provider = createAuxen();
    expect(provider).toBeDefined();
    const model = provider("llama-3.1-8b");
    expect(model.provider.startsWith("auxen")).toBe(true);
    expect(model.modelId).toBe("llama-3.1-8b");
  });

  it("default provider export is callable", () => {
    process.env.AUXEN_API_BASE = SAMPLE_BASE;
    process.env.AUXEN_API_KEY = SAMPLE_KEY;
    const model = auxen("llama-3.1-8b");
    expect(model.provider.startsWith("auxen")).toBe(true);
    expect(model.modelId).toBe("llama-3.1-8b");
  });

  it("explicit options override env vars", () => {
    process.env.AUXEN_API_BASE = "https://wrong.example/v1";
    process.env.AUXEN_API_KEY = "wrong-key";
    const provider = createAuxen({ baseURL: SAMPLE_BASE, apiKey: SAMPLE_KEY });
    const model = provider("qwen2.5-7b");
    expect(model.provider.startsWith("auxen")).toBe(true);
  });

  it("throws when baseURL is missing", () => {
    expect(() => createAuxen({ apiKey: SAMPLE_KEY })).toThrow();
  });

  it("throws when apiKey is missing", () => {
    expect(() => createAuxen({ baseURL: SAMPLE_BASE })).toThrow();
  });

  it("returns a model that accepts any string id (open-set)", () => {
    const provider = createAuxen({ baseURL: SAMPLE_BASE, apiKey: SAMPLE_KEY });
    const customModel = provider("custom-org/custom-model");
    expect(customModel.modelId).toBe("custom-org/custom-model");
  });
});
