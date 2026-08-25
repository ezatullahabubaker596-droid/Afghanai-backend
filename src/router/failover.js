import { callGemini } from "../providers/gemini.js";
import { callGroq } from "../providers/groq.js";
import { callOpenRouter } from "../providers/openrouter.js";

const ADAPTERS = {
  gemini: callGemini,
  groq: callGroq,
  openrouter: callOpenRouter,
};

/**
 * د یو موډل غوښتنه — که Rate limit (429)، Timeout، یا API error راشي، لیست کې بل ته لاړ شي.
 * د لومړي بریالي ځواب سره سمدلاسه ودریږي.
 */
export async function askWithFailover({ candidates, message, imageBase64 }) {
  const attempts = [];

  for (const model of candidates) {
    const call = ADAPTERS[model.provider];
    if (!call) continue;

    try {
      const result = await call({ modelId: model.modelId, message, imageBase64 });
      return {
        ok: true,
        text: result.text,
        modelUsed: model.displayName,
        attempts,
      };
    } catch (err) {
      const status = err.response?.status;
      attempts.push({
        model: model.displayName,
        status: status || "network_error",
        message: err.message,
      });
      // 429 (quota/rate limit)، 401/403 (کیلي ناسمه)، 5xx، timeout — ټول یو ډول کیږي: بل موډل ته ورشه
      continue;
    }
  }

  // ټول Providers ناکام شول — کاروونکي ته باید حقیقي پیغام ورکړل شي، نه جعلي ځواب
  return { ok: false, attempts };
}
