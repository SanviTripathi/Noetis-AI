import {
  getDocument,
  getDocumentChunks,
  getDocumentMetadata,
  hasDocument,
} from "../data/documentStore.js";
import { retrieveRelevantChunks } from "../services/rag.js";
import { generateAnswer } from "../services/gemini.js";

const CURRENT_INFO_PATTERN =
  /\b(currently|current|latest|today|right now|at present|active|open for applications|accepting applications|application deadline|last date|newly launched|recently announced|updated list|this year|2026)\b|अभी|वर्तमान|फिलहाल|आज|अंतिम तिथि|आवेदन खुले|चालू योजनाएँ/i;

const SUMMARY_PATTERN =
  /\b(summarize|summarise|summary|overview|key points|main points|document overview|give me an overview|gist|brief)\b|सारांश|संक्षेप|मुख्य बिंदु|सार बताइए|दस्तावेज़ का सार/i;

const DOCUMENT_SPECIFIC_PATTERN =
  /\b(document|pdf|file|uploaded|page|clause|guideline|notice|circular|certificate|in this|according to)\b|दस्तावेज़|पीडीएफ|फ़ाइल|पेज|पृष्ठ|नियम|इस दस्तावेज़/i;

function getLocalizedMessages(language) {
  const isHi = language === "hi";
  return {
    noDocument: isHi
      ? "कृपया पहले एक PDF दस्तावेज़ अपलोड करें। इसके बाद आप उसका सारांश माँग सकते हैं या उससे संबंधित प्रश्न पूछ सकते हैं।"
      : "Please upload a PDF document first. You can then request a summary or ask questions about its contents.",
    quotaError: isHi
      ? "AI सेवा की दैनिक/अस्थायी उपयोग सीमा समाप्त हो गई है। कृपया थोड़ी देर बाद पुनः प्रयास करें।"
      : "The AI service has reached its usage quota. Please try again in a few moments.",
    configError: isHi
      ? "AI सेवा अभी उपलब्ध नहीं है। कृपया व्यवस्थापक से संपर्क करें।"
      : "The AI service is not properly configured.",
    generalError: isHi
      ? "आपके प्रश्न का उत्तर तैयार करने में समस्या आई। कृपया पुनः प्रयास करें।"
      : "Unable to generate a response. Please try again.",
    noDocEvidence: isHi
      ? "उपलब्ध दस्तावेज़ में इस प्रश्न की जानकारी नहीं मिली। कृपया दस्तावेज़ की जांच करें या आधिकारिक पोर्टल देखें।"
      : "I couldn't verify this information from the uploaded document. Please check the original document or consult the relevant department.",
  };
}

/**
 * Summarize uploaded document preserving structure and page citations
 */
async function summarizeDocument(chunks, language, metadata) {
  const isHi = language === "hi";
  const languageName = isHi ? "Hindi" : "English";

  // Use up to 8 representative chunks across the document
  const sampleChunks = chunks.length <= 8
    ? chunks
    : [
        ...chunks.slice(0, 4),
        ...chunks.slice(Math.floor(chunks.length / 2), Math.floor(chunks.length / 2) + 2),
        ...chunks.slice(-2),
      ];

  const prompt = `
You are Noetis AI, a trustworthy public document and scheme assistant.

Respond strictly in ${languageName}.
Document Title: "${metadata.fileName}" (${metadata.pageCount} pages).

Summarize the uploaded document concisely:
1. Purpose & Overview of the document
2. Target Beneficiaries or Audience (if applicable)
3. Key Provisions / Eligibility Criteria (if stated)
4. Required Documents or Steps to Apply (if stated)
5. Deadlines, Fees, or Important Contacts (if stated)

STRICT ANTI-HALLUCINATION RULES:
- Only include facts that explicitly appear in the document excerpts below.
- Do NOT assume or invent missing rules, dates, or benefits.
- At the end of each bullet point, cite the relevant page number like (Page X).
- Use clear bullet points and bold headings.

DOCUMENT EXCERPTS:
${sampleChunks.map((c) => `[Page ${c.pageNumber}]\n${c.text}`).join("\n\n")}
`;

  const result = await generateAnswer(prompt);
  return result.text;
}

/**
 * Format page-level citations for frontend inspection
 */
function extractCitations(passages, fileName) {
  const uniquePages = new Map();

  for (const passage of passages) {
    const page = passage.pageNumber || 1;
    if (!uniquePages.has(page)) {
      const cleanSnippet = (passage.text || "")
        .replace(/\s+/g, " ")
        .slice(0, 160)
        .trim();

      uniquePages.set(page, {
        fileName: passage.fileName || fileName || "document.pdf",
        pageNumber: page,
        isOcr: Boolean(passage.isOcr),
        excerpt: cleanSnippet + (passage.text.length > 160 ? "..." : ""),
      });
    }
  }

  return Array.from(uniquePages.values()).slice(0, 4);
}

export const chatWithAI = async (req, res) => {
  try {
    const { message, language = "en" } = req.body;
    const i18n = getLocalizedMessages(language);

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: language === "hi" ? "कृपया एक प्रश्न दर्ज करें।" : "Please enter a question.",
      });
    }

    const question = message.trim();
    const isHi = language === "hi";
    const selectedLanguage = isHi ? "Hindi" : "English";

    const docLoaded = hasDocument();
    const docMetadata = getDocumentMetadata();
    const chunks = getDocumentChunks();

    const wantsSummary = SUMMARY_PATTERN.test(question);
    const mentionsDocument = DOCUMENT_SPECIFIC_PATTERN.test(question);
    const needsCurrentInfo = CURRENT_INFO_PATTERN.test(question);

    // ==========================================
    // CASE 1: Document Summary Request
    // ==========================================
    if (wantsSummary) {
      if (!docLoaded) {
        return res.json({
          success: true,
          reply: i18n.noDocument,
          sourceType: "general_knowledge",
          verificationStatus: "insufficient_evidence",
        });
      }

      const reply = await summarizeDocument(chunks, language, docMetadata);
      const citations = extractCitations(chunks.slice(0, 4), docMetadata.fileName);

      return res.json({
        success: true,
        reply,
        sourceType: "document",
        verificationStatus: "document_grounded",
        activeDocument: docMetadata.fileName,
        citations,
      });
    }

    // ==========================================
    // CASE 2: Active Document Question
    // If document is loaded and question either explicitly refers to it
    // OR matches high-confidence chunks in the document.
    // ==========================================
    if (docLoaded) {
      const passages = retrieveRelevantChunks(question, 6);
      const hasStrongMatch = passages.some((p) => !p.isFallback && p.score > 2.0);

      // If user specifically asked about the document OR the query matched document content strongly
      if (mentionsDocument || hasStrongMatch) {
        const citations = extractCitations(passages, docMetadata.fileName);

        const prompt = `
You are Noetis AI, a strict, evidence-grounded document question answering system.

Respond entirely in ${selectedLanguage}.
Source Document: "${docMetadata.fileName}"

USER QUESTION: "${question}"

DOCUMENT EVIDENCE PASSAGES:
${passages.map((p) => `[Page ${p.pageNumber}]\n${p.text}`).join("\n\n")}

CRITICAL INSTRUCTIONS:
1. Answer the question using ONLY the facts explicitly stated in the document passages above.
2. If the passages contain the answer, explain it clearly with exact citations (e.g. "According to page X...").
3. If the evidence in the excerpts is INSUFFICIENT or does NOT mention the answer, state honestly:
   "${isHi ? 'इस दस्तावेज़ में इस प्रश्न का स्पष्ट उल्लेख नहीं है।' : 'The uploaded document does not provide sufficient information to answer this question.'}"
4. NEVER invent eligibility criteria, amounts, dates, or requirements that are not in the text.
5. Format key points with bullet points and bold text where helpful.
`;

        const result = await generateAnswer(prompt);

        return res.json({
          success: true,
          reply: result.text,
          sourceType: "document",
          verificationStatus: hasStrongMatch ? "document_grounded" : "insufficient_evidence",
          activeDocument: docMetadata.fileName,
          citations,
        });
      }
    }

    // ==========================================
    // CASE 3: Current / Real-time Government Scheme Inquiry (with Search Grounding)
    // ==========================================
    if (needsCurrentInfo) {
      const prompt = `
You are Noetis AI, a public information assistant specializing in Indian government schemes and civic services.

Respond entirely in ${selectedLanguage}.
The user is asking for current / latest information about Indian government initiatives or services.
Question: "${question}"

GUIDELINES:
- Provide verified, accurate, official government details.
- Clearly outline eligibility, key benefits, required documents, and the official portal to apply.
- Explicitly note deadlines or active application windows if verified.
- If certain details cannot be verified from official government portals, explicitly state:
  "${isHi ? 'वर्तमान में इस जानकारी की आधिकारिक पुष्टि उपलब्ध नहीं है।' : 'Current official verification for this specific detail is unavailable.'}"
- Use simple, dignified language with markdown bullet points.
`;

      const result = await generateAnswer(prompt, { search: true });

      return res.json({
        success: true,
        reply: result.text,
        sourceType: "official_scheme",
        verificationStatus: result.sources?.length > 0 ? "verified" : "official_source",
        officialSources: result.sources || [],
      });
    }

    // ==========================================
    // CASE 4: General Government Scheme / Civic Information
    // ==========================================
    const prompt = `
You are Noetis AI, an Indian government scheme and public information guide.

Respond entirely in ${selectedLanguage}.
Question: "${question}"

STANDARDS:
1. Explain schemes, rights, public services, or administrative processes in clear, understandable language.
2. Structure answers into:
   - What the scheme/service is
   - Who is eligible (key criteria)
   - Benefits / financial assistance
   - Required documents
   - How to apply (official government channels)
3. If the user asks for eligibility for a specific situation and insufficient details are provided, ask clarifying questions instead of making assumptions.
4. Do NOT invent URLs, scheme guidelines, or dates.
5. Always advise the user to verify critical decisions with the relevant ministry or official portal.
`;

    const result = await generateAnswer(prompt);

    return res.json({
      success: true,
      reply: result.text,
      sourceType: "official_scheme",
      verificationStatus: "verified",
      officialSources: result.sources || [],
    });
  } catch (error) {
    console.error("[Chat Controller Error]", error.message);

    const i18n = getLocalizedMessages(req.body?.language || "en");

    if (error.status === 429 || error.code === "QUOTA_EXCEEDED") {
      return res.status(429).json({
        success: false,
        error: i18n.quotaError,
        errorCode: "QUOTA_EXCEEDED",
      });
    }

    if (error.status === 503 || error.code === "API_KEY_MISSING") {
      return res.status(503).json({
        success: false,
        error: i18n.configError,
        errorCode: "API_CONFIG_ERROR",
      });
    }

    return res.status(error.status || 500).json({
      success: false,
      error: error.message || i18n.generalError,
      errorCode: error.code || "INTERNAL_ERROR",
    });
  }
};
