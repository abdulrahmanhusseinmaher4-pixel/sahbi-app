  import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body || {};
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "الرسالة مطلوبة" });
    }

    const contents = Array.isArray(history) && history.length > 0
      ? [...history, { role: "user", parts: [{ text: message }] }]
      : message;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction:
          "أنت «صاحبي»، مساعد شخصي ودود ومشجع للمذاكرة وتنظيم المواعيد والمنبهات. أجب بوضوح وبأسلوب داعم ومفيد."
      }
    });

    res.json({ reply: response.text || "" });
  } catch (err) {
    console.error("Gemini API error:", err);
    res.status(500).json({ error: "حدث خطأ أثناء الاتصال بالمساعد" });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Sahbi server running on http://localhost:${PORT}`);
  });
}

export default app;
