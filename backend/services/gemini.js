import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const FALLBACK_MODELS = ["gemini-2.0-flash", "gemini-1.5-flash"];

/**
 * Strips any potential API key or URL parameters from error messages.
 */
function sanitizeErrorMessage(msg) {
  if (!msg || typeof msg !== "string") return "AI service encountered an error.";
  return msg
    .replace(/key=[a-zA-Z0-9_\-]+/gi, "key=[REDACTED]")
    .replace(/AIza[a-zA-Z0-9_\-]{35}/g, "[REDACTED_API_KEY]");
}

/**
 * Execute Gemini generateContent with resilient error handling and model fallback.
 */
export async function generateAnswer(prompt, { search = false } = {}) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    const error = new Error("GEMINI_API_KEY is not configured.");
    error.status = 503;
    error.code = "API_KEY_MISSING";
    throw error;
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelsToTry = [PRIMARY_MODEL, ...FALLBACK_MODELS.filter((m) => m !== PRIMARY_MODEL)];

  let lastError = null;

  for (let i = 0; i < modelsToTry.length; i++) {
    const currentModel = modelsToTry[i];

    try {
      const response = await ai.models.generateContent({
        model: currentModel,
        contents: prompt,
        config: {
          temperature: 0.2,
          ...(search ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

      const text = response.text?.trim();

      if (!text) {
        throw new Error("Gemini returned an empty response.");
      }

      // Extract search grounding sources if present
      const chunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      const seen = new Set();
      const sources = chunks
        .map((chunk) => chunk.web)
        .filter((web) => {
          if (!web?.uri || !/^https?:\/\//i.test(web.uri)) return false;
          if (seen.has(web.uri)) return false;
          seen.add(web.uri);
          return true;
        })
        .map((web) => ({
          title: web.title || web.uri,
          url: web.uri,
        }));

      return { text, sources, modelUsed: currentModel };
    } catch (err) {
      lastError = err;
      const errorMsg = err.message || "";
      const isQuotaError =
        err.status === 429 ||
        errorMsg.includes("RESOURCE_EXHAUSTED") ||
        errorMsg.includes("quota");

      // If it's a quota error, do NOT spam retries with multiple models
      if (isQuotaError) {
        console.warn(`[Gemini API] Quota limit reached on model ${currentModel}`);
        const quotaError = new Error("Quota exceeded");
        quotaError.status = 429;
        quotaError.code = "QUOTA_EXCEEDED";
        throw quotaError;
      }

      // If model not found (404) or unavailable (503), try next fallback model
      const isModelNotFound =
        err.status === 404 ||
        errorMsg.includes("not found") ||
        errorMsg.includes("is not supported");

      if (isModelNotFound && i < modelsToTry.length - 1) {
        console.warn(
          `[Gemini API] Model ${currentModel} not available. Falling back to ${modelsToTry[i + 1]}...`
        );
        continue;
      }

      // If auth error, fail immediately without retrying
      if (err.status === 401 || err.status === 403 || errorMsg.includes("API key not valid")) {
        const authError = new Error("Invalid API key or unauthorized.");
        authError.status = 401;
        authError.code = "AUTH_ERROR";
        throw authError;
      }

      // Other fatal error
      break;
    }
  }

  // If all attempts failed, throw a sanitized error
  const sanitized = sanitizeErrorMessage(lastError?.message);
  const failureError = new Error(sanitized);
  failureError.status = lastError?.status || 500;
  failureError.code = lastError?.code || "GENERATION_FAILED";
  throw failureError;
}
