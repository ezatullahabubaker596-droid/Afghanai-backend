import { Router } from "express";
import { classifyQuery } from "../router/classify.js";
import { getProvidersFor, getDefaultProvider, PROVIDERS } from "../config/providers.js";
import { askWithFailover } from "../router/failover.js";
import { dailyLimitMiddleware } from "../middleware/dailyLimit.js";

const router = Router();

/**
 * POST /api/chat
 * body: { message: string, imageBase64?: string, mode: "auto" | "manual", modelId?: string, userId?: string }
 */
router.post("/chat", dailyLimitMiddleware, async (req, res) => {
  const { message, imageBase64, mode = "auto", modelId, userId } = req.body;

  if (!message && !imageBase64) {
    return res.status(400).json({ ok: false, error: "empty_message" });
  }

  let candidates;

  if (mode === "manual" && modelId) {
    // کارونکي پخپله موډل غوره کړی — لومړی هماغه هڅه کوي، بیا د همغې کټیګورۍ نور موډلونه د failover لپاره
    const chosen = PROVIDERS.find((p) => p.id === modelId);
    if (!chosen) {
      return res.status(400).json({ ok: false, error: "unknown_model" });
    }
    const category = chosen.capabilities[0];
    const rest = getProvidersFor(category).filter((p) => p.id !== chosen.id);
    candidates = [chosen, ...rest];
  } else {
    // Auto Mode — Smart Router پخپله د پوښتنې ډول معلومباوي
    const category = classifyQuery({ text: message, hasImage: !!imageBase64 });
    candidates = getProvidersFor(category);
    if (candidates.length === 0) {
      const fallback = getDefaultProvider();
      if (fallback) candidates = [fallback];
    }
  }

  if (candidates.length === 0) {
    return res.status(503).json({
      ok: false,
      error: "no_provider_configured",
      message: "هیڅ فعال AI Provider ونه موندل شو. مهرباني وکړئ سرور کې لږترلږه یو API key تنظیم کړئ.",
    });
  }

  const result = await askWithFailover({ candidates, message, imageBase64 });

  if (!result.ok) {
    return res.status(502).json({
      ok: false,
      error: "all_providers_failed",
      message: "ټول فعال AI موډلونه ناکام شول. مهرباني وکړئ بیا هڅه وکړئ.",
      attempts: result.attempts,
    });
  }

  return res.json({
    ok: true,
    text: result.text,
    modelUsed: result.modelUsed,
    fallbackOccurred: result.attempts.length > 0,
  });
});

/** GET /api/models — UI کې د Model Selector لپاره د فعالو موډلونو لیست */
router.get("/models", (req, res) => {
  const active = PROVIDERS.filter((p) => !!process.env[p.envKey]).map((p) => ({
    id: p.id,
    displayName: p.displayName,
    capabilities: p.capabilities,
    isDefault: !!p.isDefault,
  }));
  res.json({ ok: true, models: active });
});

export default router;
