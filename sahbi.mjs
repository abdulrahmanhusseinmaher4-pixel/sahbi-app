import { GoogleGenAI } from "@google/genai";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const rl = readline.createInterface({ input, output });

async function startSahbi() {
  console.log("أهلاً بيك! أنا صاحبي، اسألني أي حاجة في المذاكرة (واكتب خروج عشان تقفل).\n");

  while (true) {
    const question = (await rl.question("إنت: ")).trim();

    if (!question) {
      continue;
    }

    if (question === "خروج" || question.toLowerCase() === "exit") {
      console.log("\nصاحبي: بالتوفيق يا بطل، أشوفك على خير!");
      break;
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: question,
        config: {
          systemInstruction: "أنت مساعد شخصي ودود للطلاب اسمك صاحبي. اشرح ببساطة ووضوح وبأسلوب مشجع.",
        },
      });

      console.log("\nصاحبي:\n" + response.text + "\n");
    } catch (err) {
      console.log("\nصاحبي: حصلت مشكلة في الاتصال، تأكد من مفتاح GEMINI_API_KEY ومن الإنترنت.\n");
    }
  }

  rl.close();
}

startSahbi();