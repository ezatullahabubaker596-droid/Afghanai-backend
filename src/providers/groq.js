import axios from "axios";

export async function callGroq({ modelId, message }) {
  const apiKey = process.env.GROQ_API_KEY;

  const { data } = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model: modelId,
      messages: [{ role: "user", content: message }],
    },
    {
      headers: { Authorization: `Bearer ${apiKey}` },
      timeout: 20000,
    }
  );

  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Groq: empty response");
  return { text };
}
