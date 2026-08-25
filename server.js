import "dotenv/config";
import express from "express";
import cors from "cors";
import chatRouter from "./src/routes/chat.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" })); // د انځورونو (base64) لپاره ځای

app.get("/health", (req, res) => res.json({ ok: true, service: "afghanai-backend" }));
app.use("/api", chatRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AfghanAI backend running on port ${PORT}`);
});
