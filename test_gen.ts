import { config } from "dotenv";
import { GoogleGenAI } from "@google/genai";
config();

async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: "Write a short JSON with { \"hello\": \"world\" }",
    config: {
      responseMimeType: "application/json"
    }
  });
  console.log("Type of response.text:", typeof response.text);
  console.log("Value:", response.text);
}
run().catch(console.error);
