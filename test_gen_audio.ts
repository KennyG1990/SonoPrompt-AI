import { config } from "dotenv";
import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";
config();

async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  // Create a dummy text file to act as base64
  const base64Data = Buffer.from("dummy").toString('base64');
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: "Analyze this:" },
        { inlineData: { mimeType: "audio/mp3", data: base64Data } },
        { text: "Say 'Hello Audio'" }
      ]
    });
    console.log("Success:", response.text);
  } catch (e) {
    console.error("Error:", e.message);
  }
}
run().catch(console.error);
