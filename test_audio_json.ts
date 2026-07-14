import { config } from "dotenv";
import { GoogleGenAI } from "@google/genai";
config();

async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const base64Data = Buffer.from("dummy audio data").toString('base64');
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: "Analyze this:" },
        { inlineData: { mimeType: "audio/mp3", data: base64Data } },
        { text: "Output JSON with { \"status\": \"ok\" }" }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });
    console.log("Success text length:", response.text ? response.text.length : 0);
  } catch (e) {
    console.error("Error:", e.message);
  }
}
run().catch(console.error);
