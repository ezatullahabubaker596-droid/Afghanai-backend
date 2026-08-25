// د پوښتنې ډول معلومول — د Android اپ د QueryRouter.kt سره ورته منطق، خو دلته د Cloud لخوا کنترول کیږي
// ترڅو د موډل بدلون یوازې سرور اپډیټ ته اړتیا ولري، نه د APK نوې نسخې خپرولو ته.

const CODE_WORDS = [
  "code", "function", "error", "bug", "python", "kotlin", "java",
  "javascript", "html", "css", "sql", "debug", "کوډ", "پروګرام", "غلطي",
];

const REASONING_WORDS = [
  "تحلیل", "پرتله", "ولې", "why", "compare", "analyze", "logic", "explain",
  "استدلال", "ثابت", "prove",
];

export function classifyQuery({ text = "", hasImage = false }) {
  if (hasImage) return "vision";

  const lower = text.toLowerCase();
  if (CODE_WORDS.some((w) => lower.includes(w))) return "code";
  if (REASONING_WORDS.some((w) => lower.includes(w))) return "reasoning";
  return "general";
}
