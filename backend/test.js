import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

console.log("API Key Found:", !!process.env.GEMINI_API_KEY);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
  try {
    const model = genAI.getGenerativeModel({
       model: "gemini-2.5-flash",
    });

    const result = await model.generateContent("Say hello in one sentence.");

    console.log("Gemini Response:");
    console.log(result.response.text());
  } catch (error) {
    console.error("Gemini Error:");
    console.error(error);
  }
}

test();