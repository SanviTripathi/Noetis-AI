import { getDocumentChunks } from "../data/documentStore.js";

const STOP_WORDS = new Set([
  // English stopwords
  "the", "a", "an", "is", "are", "was", "were", "to", "of",
  "in", "on", "for", "and", "or", "with", "my", "this", "that",
  "what", "who", "how", "can", "could", "please", "tell", "me",
  "from", "about", "document", "uploaded", "pdf", "summarize",
  "summarise", "summary", "explain", "give", "it", "its", "at",
  "by", "as", "if", "then", "into", "which", "whose", "where",
  "when", "any", "some", "all", "each", "do", "does", "did",
  // Romanized Hindi / Hinglish stopwords
  "hai", "ka", "ki", "ke", "mein", "kya", "bataye", "batao",
  "aur", "hain", "kaun", "kise", "liye", "ko", "se", "par",
  "karo", "bhi", "yeh", "woh", "ab", "kab",
  // Devanagari Hindi stopwords
  "बताइए", "बताओ", "क्या", "कौन", "कैसे", "और", "में", "है",
  "हैं", "के", "की", "का", "लिए", "को", "से", "पर", "यह", "वह",
  "भी", "तो", "या", "इस", "उस", "कि", "था", "थी", "थे", "दस्तावेज़",
  "पीडीएफ",
]);

/**
 * Tokenize text into words and preserve key numerical/financial identifiers.
 */
function tokenize(text) {
  if (!text || typeof text !== "string") return [];
  return text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}₹%\.]/gu, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^\.+|\.+$/g, "")) // trim dots
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));
}

/**
 * Extract 2-grams (adjacent word pairs) from tokens for phrase scoring.
 */
function getBiGrams(tokens) {
  const biGrams = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    biGrams.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return biGrams;
}

/**
 * Retrieve relevant chunks based on semantic-keyword hybrid ranking.
 * Returns array of chunk objects:
 * [{ id, text, pageNumber, fileName, isOcr, score, isFallback }]
 */
export function retrieveRelevantChunks(question, limit = 6) {
  const chunks = getDocumentChunks();

  if (!chunks.length) return [];

  const rawQuestion = (question || "").trim();
  const questionWords = [...new Set(tokenize(rawQuestion))];
  const questionBiGrams = getBiGrams(tokenize(rawQuestion));

  // If question has no meaningful keywords (e.g. "Tell me everything"), return overview
  if (!questionWords.length) {
    const fallback = chunks.slice(0, Math.min(limit, chunks.length)).map((c) => ({
      ...c,
      score: 1,
      isFallback: true,
    }));
    return fallback;
  }

  const normalizedLowerQuestion = rawQuestion.toLowerCase();

  const ranked = chunks.map((chunk) => {
    const chunkText = typeof chunk === "string" ? chunk : chunk.text;
    const chunkLower = chunkText.toLowerCase();
    const chunkTokens = tokenize(chunkText);
    const tokenSet = new Set(chunkTokens);

    let score = 0;

    // 1. Exact phrase match bonus
    if (rawQuestion.length > 5 && chunkLower.includes(normalizedLowerQuestion)) {
      score += 8;
    }

    // 2. Bi-gram matches (phrase alignment)
    for (const bg of questionBiGrams) {
      if (chunkLower.includes(bg)) {
        score += 3.5;
      }
    }

    // 3. Keyword token matches
    for (const qWord of questionWords) {
      if (tokenSet.has(qWord)) {
        // High weight for numbers, percentages, currency
        if (/[\d₹%]/.test(qWord)) {
          score += 4.0;
        } else {
          score += 2.5;
        }
        continue;
      }

      // 4. Substring / morphological stem match
      if (qWord.length >= 4) {
        const hasPrefixMatch = chunkTokens.some(
          (cWord) =>
            cWord.length >= 4 &&
            (cWord.startsWith(qWord) || qWord.startsWith(cWord))
        );
        if (hasPrefixMatch) {
          score += 1.2;
        }
      }
    }

    // Normalize by chunk length to avoid penalizing concise pages
    const lengthFactor = Math.log10(Math.max(chunkTokens.length, 10)) / 2;
    const normalizedScore = score > 0 ? score / lengthFactor : 0;

    return {
      ...(typeof chunk === "string" ? { text: chunk, pageNumber: 1, fileName: "document.pdf" } : chunk),
      score: normalizedScore,
      isFallback: false,
    };
  });

  const matched = ranked
    .filter((item) => item.score > 0.8)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const topScore = matched.length > 0 ? matched[0].score.toFixed(2) : "0";

  // Safe diagnostic log (no sensitive user text or chunk contents)
  console.log(
    `[RAG] Query evaluated. Retrieved: ${matched.length} chunks (total available: ${chunks.length}, topScore: ${topScore})`
  );

  if (matched.length > 0) {
    return matched;
  }

  // Fallback: If no keyword matched, for short documents supply the full context,
  // or first few pages, tagged as fallback.
  const fallbackCount = Math.min(chunks.length <= 8 ? chunks.length : limit, chunks.length);
  const fallback = chunks.slice(0, fallbackCount).map((c) => ({
    ...(typeof c === "string" ? { text: c, pageNumber: 1, fileName: "document.pdf" } : c),
    score: 0.1,
    isFallback: true,
  }));

  console.log(`[RAG] Fallback applied: providing ${fallback.length} general document chunks.`);
  return fallback;
}
