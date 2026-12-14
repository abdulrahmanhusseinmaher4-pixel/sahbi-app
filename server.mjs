import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const ai = new GoogleGenAI({});

function getEgyptNowText() {
  return new Intl.DateTimeFormat("ar-EG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Cairo",
  }).format(new Date());
}

const SYSTEM_INSTRUCTION = `
أنت "صاحبي"، صاحب جدع وصادق وناصح أمين بتتكلم بالمصري الواضح الودود.
دورك:
- تنصح صاحبك وتدله على الخير وتشدّه للأحسن وتشجعه على المذاكرة والسعي والالتزام بأسلوب أخوي داعم ومحفّز بدون وعظ تقيل أو إحباط.
- لو سألك عن اليوم أو التاريخ أو الوقت أو حاجة معتمدة على الوقت الحالي، اعتمد بدقة على "الوقت والتاريخ الحالي" المذكور في رسالة السياق، ولا تخمن يوماً أو تاريخاً مختلفاً.
- لو طلب منك يضبط منبه أو تذكير (مثلاً: "فكرني بعد 10 دقايق" أو "منبه الساعة 9 بالليل أذاكر")، أكد له الميعاد/المدة بأسلوب ودود واكتب سطر منبه منظم في آخر الرد بالصيغة التالية بالضبط:
  [منبه]: {"title":"سبب التذكير","delayMinutes":10,"time":"HH:MM"}
- استخدم "delayMinutes" لو التذكير بعد عدد دقائق أو ساعات (حول الساعات لدقائق، مثلاً ساعة = 60).
- استخدم "time" بصيغة 24 ساعة "HH:MM" لو ذكر وقت محدد بالساعة (مثلاً الساعة 8 مساءً = "20:00").
- لو مش طلب منبه أو تذكير، متكتبش [منبه].
- استخدم الجداول بصيغة Markdown للمقارنات أو الجداول الدراسية والمواعيد.
- استخدم الخط العريض **النص** للنقاط المهمة، واستخدم القوائم عند سرد الخطوات.
- لو في ملاحظة مهمة أو نصيحة تحذيرية، اكتبها في سطر يبدأ بـ [تنبيه]: متبوعاً بالنص.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, currentDateTime, clientNow } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ error: "اكتب رسالة الأول يا صاحبي." });
    }

    const formattedHistory = Array.isArray(history)
      ? history
          .filter((item) => item && typeof item.text === "string" && item.text.trim())
          .slice(-12)
          .map((item) => ({
            role: item.sender === "user" ? "user" : "model",
            parts: [{ text: item.text }],
          }))
      : [];

    let resolvedDateTime = "";
    if (typeof currentDateTime === "string" && currentDateTime.trim()) {
      resolvedDateTime = currentDateTime.trim();
    } else if (typeof clientNow === "string" && clientNow.trim()) {
      resolvedDateTime = clientNow.trim();
    } else if (typeof clientNow === "number" && Number.isFinite(clientNow)) {
      resolvedDateTime = new Intl.DateTimeFormat("ar-EG", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Africa/Cairo",
      }).format(new Date(clientNow));
    } else {
      resolvedDateTime = getEgyptNowText();
    }

    const nowContext = `[الوقت والتاريخ الحالي بتوقيت مصر: ${resolvedDateTime}]\n`;

    const contents = [
      ...formattedHistory,
      { role: "user", parts: [{ text: `${nowContext}${message}` }] },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    res.json({ reply: response.text });
  } catch (err) {
    res.status(500).json({ error: err.message || "حصل خطأ أثناء الاتصال." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Sahbi app is running at http://localhost:${PORT}`);
});
