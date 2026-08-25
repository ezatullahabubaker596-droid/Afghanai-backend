import axios from "axios";

export async function callOpenRouter({ modelId, message, imageBase64 }) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  const content = imageBase64
    ? [
        { type: "text", text: message },
        { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageBase64}` } },
      ]
    : message;

  const { data } = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: modelId,
      messages: [{ role: "user", content }],
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://afghanai.app",
        "X-Title": "AfghanAI",
      },
      timeout: 25000,
    }
  );

  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("OpenRouter: empty response");
  return { text };
}
