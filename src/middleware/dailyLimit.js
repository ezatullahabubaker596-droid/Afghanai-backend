// پام: دا یوازې د لومړني ازموینې لپاره In-memory حل دی — سرور چې restart شي، شمېرنه له سره پیلیږي.
// د تولید (production) لپاره دا باید Redis یا Postgres ته لاړ شي (README کې یادونه شوې).

const usage = new Map(); // key: `${userId}:${YYYY-MM-DD}` → count

function todayKey(userId) {
  const date = new Date().toISOString().slice(0, 10);
  return `${userId}:${date}`;
}

export function dailyLimitMiddleware(req, res, next) {
  const userId = req.body.userId || req.ip; // که Login شتون ونلري، IP کاروي
  const limit = Number(process.env.DAILY_LIMIT_PER_USER || 200);
  const key = todayKey(userId);

  const count = usage.get(key) || 0;
  if (count >= limit) {
    return res.status(429).json({
      ok: false,
      error: "daily_limit_reached",
      message: "ستاسو نننۍ ورځنۍ کوټه پوره شوه. سبا بیا هڅه وکړئ.",
    });
  }

  usage.set(key, count + 1);
  next();
}
