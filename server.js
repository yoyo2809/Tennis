import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(express.static("public"));
app.post("/api/minimax", async (req, res) => {
  try {
    const { messages } = req.body;

    const apiKey = process.env.MINIMAX_API_KEY;
    const baseUrl = process.env.MINIMAX_BASE_URL || "https://api.minimax.io";
    const model = process.env.MINIMAX_MODEL || "MiniMax-Text-01";

    if (!apiKey) {
      return res.status(500).json({ error: "Missing MINIMAX_API_KEY" });
    }

    const resp = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.2,
        max_tokens: 300,
      }),
    });

    const data = await resp.json();

    if (!resp.ok) {
      return res.status(500).json({ error: "MiniMax API error", detail: data });
    }

    const text = data?.choices?.[0]?.message?.content ?? "";
    return res.json({ text });
  } catch (e) {
    return res.status(500).json({ error: "Server error", detail: String(e?.message ?? e) });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("✅ Server running at http://localhost:3000");
});

