// د هر AI Provider/Model پروفایل — Router او Failover دواړه له همدې لیست نه کار اخلي.
// نوی Provider اضافه کول = یوازې دلته یو object ورزیات کړئ + providers/ کې یو کوچنی adapter ولیکئ.

export const PROVIDERS = [
  {
    id: "gemini-flash",
    provider: "gemini",
    modelId: "gemini-2.5-flash",
    displayName: "Gemini 2.5 Flash",
    envKey: "GEMINI_API_KEY",
    capabilities: ["general", "vision", "reasoning"],
    isDefault: true,
    priority: 1,
  },
  {
    id: "groq-llama",
    provider: "groq",
    modelId: "llama-3.3-70b-versatile",
    displayName: "Llama 3.3 70B (Groq)",
    envKey: "GROQ_API_KEY",
    capabilities: ["general", "reasoning"],
    priority: 2,
  },
  {
    id: "openrouter-deepseek",
    provider: "openrouter",
    modelId: "deepseek/deepseek-chat", // ورځ راوړئ ID تازه کړئ — وګورئ openrouter.ai/models?max_price=0
    displayName: "DeepSeek (OpenRouter)",
    envKey: "OPENROUTER_API_KEY",
    capabilities: ["reasoning", "general"],
    priority: 3,
  },
  {
    id: "openrouter-qwen-coder",
    provider: "openrouter",
    modelId: "qwen/qwen3-coder", // ورځ راوړئ ID تازه کړئ
    displayName: "Qwen Coder (OpenRouter)",
    envKey: "OPENROUTER_API_KEY",
    capabilities: ["code"],
    priority: 2,
  },
  {
    id: "openrouter-vision",
    provider: "openrouter",
    modelId: "nvidia/nemotron-nano-12b-v2-vl:free", // ورځ راوړئ ID تازه کړئ
    displayName: "Vision Model (OpenRouter)",
    envKey: "OPENROUTER_API_KEY",
    capabilities: ["vision"],
    priority: 2,
  },
];

/** د یوې کټیګورۍ لپاره فعال (env key موجوده) موډلونه، د priority له مخې ترتیب شوي */
export function getProvidersFor(capability) {
  return PROVIDERS.filter(
    (p) => p.capabilities.includes(capability) && !!process.env[p.envKey]
  ).sort((a, b) => a.priority - b.priority);
}

export function getDefaultProvider() {
  return PROVIDERS.find((p) => p.isDefault && !!process.env[p.envKey]) || PROVIDERS.find((p) => !!process.env[p.envKey]);
}
