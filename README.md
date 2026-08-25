# AfghanAI Backend (لومړۍ نسخه)

دا د ستاسو د بشپړ سند یوه **کوچنۍ خو حقیقتاً کارنده نسخه** ده: Smart Router + Automatic Failover + خوندي API keys. د 100 میلیون کاروونکو Scale، Database، او Login دلته لا شامل نه دي — دا په دویمه مرحله کې اضافه کیدی شي.

## دا کوډ اوس څه کوي
- **Smart Router**: پوښتنه لولي (متن/کلمې)، پریکړه کوي چې دا کوډ/reasoning/vision/general ډول دی
- **Automatic Failover**: که یو موډل 429 (quota)، 401 (کیلي ناسمه)، timeout، یا هر بل error راکړي، خپله بل موډل ته لاړ شي
- **Manual Mode**: کارونکی کولی شي modelId مستقیم ورکړي
- **خوندي کیلۍ**: ټولې API keys یوازې سرور کې (`.env`) دي — هیڅکله Android APK ته نه ورځي
- **ساده ورځنی حد**: د هر IP/user لپاره (فعلا In-memory)

## دا کوډ اوس څه نه کوي (راتلونکې مرحله)
| اړتیا | اوسنی حالت | راتلونکی ګام |
|---|---|---|
| Database | نشته (In-memory) | Postgres/MongoDB + Prisma |
| Login/Users | نشته | Firebase Auth یا Auth0 |
| Model Health Monitoring | نشته | Cron job چې هر موډل تعقیبوي |
| 100M users Scale | نشته | Load Balancer + horizontal scaling (اړتیا وخت سره رامنځته کیږي) |
| Cloudflare/SambaNova/Cohere/Mistral | نشته | ورته adapter بڼه (لکه `src/providers/gemini.js`) اضافه کړئ |

## چلول (لومړی ازموینه)
```bash
npm install
cp .env.example .env
# .env کې لږترلږه یوه کیلي ورکړئ (GEMINI_API_KEY یا OPENROUTER_API_KEY یا GROQ_API_KEY)
npm run dev
```

سرور به `http://localhost:3000` کې پیل شي. ازموینه:
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "سلام، څنګه یې؟", "mode": "auto"}'
```

## Android اپ سره وصلول
اوس ستاسو اپ مستقیم OpenRouter/Gemini ته لاړ شي. د دې backend کارولو لپاره باید:
1. `NetworkClient.kt` کې base URL دې ستاسو د backend URL شي (نه OpenRouter/Gemini مستقیم)
2. اپ به یوازې `POST /api/chat` ته `{message, mode, userId}` لیږي — کوم API key نور په اپ کې اړین نه دي
3. `local.properties` کې د OpenRouter/Gemini کیلۍ لرې کیدی شي (دا کیلۍ اوس یوازې سرور کې دي)

## Deploy (وړیا انتخابونه)
- **Render.com** — وړیا tier شتون لري، ساده Node.js deploy
- **Railway.app** — وړیا $5 credit میاشتنی
- **Fly.io** — وړیا allowance

هره یوه یې Node.js project مستقیم له GitHub نه لولي؛ یوازې environment variables (`.env` بڼه) ورته دومره اضافه کوئ.

## بل ګام څه دی؟
که دا کوډ ستاسو خوښیږي، بیا زه کولی شم:
1. یو ریښتینی Database (Postgres) اضافه کړم
2. Login (Google/Email) اضافه کړم
3. Android اپ د دې backend سره وصل کړم (NetworkClient.kt بدلون)
4. نور Providers (Mistral, Cloudflare, Cohere) اضافه کړم
