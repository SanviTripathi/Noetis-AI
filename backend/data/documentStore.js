/**
 * Document Store with Page-level Tracking and Metadata
 */

let currentDocument = {
  fileName: "",
  pageCount: 0,
  totalCharacters: 0,
  uploadedAt: null,
  pages: [],
  chunks: [],
  fullText: "",
};

/**
 * Creates chunks from pages while preserving exact page number metadata.
 */
function createPageGroundedChunks(pages, fileName) {
  const chunks = [];
  let globalChunkIndex = 0;
  const CHUNK_SIZE_WORDS = 220;
  const OVERLAP_WORDS = 35;

  for (const page of pages) {
    const pageNum = page.pageNumber || 1;
    const pageText = (page.text || "").trim();
    if (!pageText) continue;

    // Split page into words
    const words = pageText.split(/\s+/).filter(Boolean);

    if (words.length <= CHUNK_SIZE_WORDS) {
      chunks.push({
        id: `p${pageNum}-c${globalChunkIndex++}`,
        chunkIndex: globalChunkIndex,
        pageNumber: pageNum,
        fileName: fileName || "document.pdf",
        isOcr: Boolean(page.isOcr),
        text: pageText,
        wordCount: words.length,
      });
      continue;
    }

    // Long page: chunk with sliding window while remaining on the same page
    for (let start = 0; start < words.length; start += (CHUNK_SIZE_WORDS - OVERLAP_WORDS)) {
      const chunkWords = words.slice(start, start + CHUNK_SIZE_WORDS);
      const chunkText = chunkWords.join(" ").trim();

      if (chunkText) {
        chunks.push({
          id: `p${pageNum}-c${globalChunkIndex++}`,
          chunkIndex: globalChunkIndex,
          pageNumber: pageNum,
          fileName: fileName || "document.pdf",
          isOcr: Boolean(page.isOcr),
          text: chunkText,
          wordCount: chunkWords.length,
        });
      }

      if (start + CHUNK_SIZE_WORDS >= words.length) break;
    }
  }

  return chunks;
}

/**
 * Set structured document extracted with page numbers.
 */
export function setStructuredDocument({
  fileName = "uploaded_document.pdf",
  pageCount = 1,
  totalCharacters = 0,
  pages = [],
  fullText = "",
}) {
  const chunks = createPageGroundedChunks(pages, fileName);

  currentDocument = {
    fileName,
    pageCount,
    totalCharacters,
    uploadedAt: new Date().toISOString(),
    pages,
    chunks,
    fullText: fullText || pages.map((p) => p.text).join("\n\n"),
  };

  // Safe diagnostic log
  console.log(
    `[DocumentStore] Stored "${fileName}": ${pageCount} pages, ${chunks.length} chunks, ${totalCharacters} characters.`
  );
}

/**
 * Backward-compatible setDocument: accepts string or structured object.
 */
export function setDocument(input, fileName = "document.pdf") {
  if (typeof input === "object" && input !== null && Array.isArray(input.pages)) {
    return setStructuredDocument(input);
  }

  const text = typeof input === "string" ? input.trim() : "";
  const words = text.split(/\s+/).filter(Boolean);
  const pages = [
    {
      pageNumber: 1,
      text,
      isOcr: false,
      charCount: text.length,
    },
  ];

  setStructuredDocument({
    fileName,
    pageCount: 1,
    totalCharacters: text.length,
    pages,
    fullText: text,
  });
}

export function getDocument() {
  return currentDocument.fullText;
}

export function getDocumentChunks() {
  return [...currentDocument.chunks];
}

export function getDocumentMetadata() {
  return {
    fileName: currentDocument.fileName,
    pageCount: currentDocument.pageCount,
    totalCharacters: currentDocument.totalCharacters,
    uploadedAt: currentDocument.uploadedAt,
    chunkCount: currentDocument.chunks.length,
    isLoaded: currentDocument.chunks.length > 0,
  };
}

export function hasDocument() {
  return currentDocument.chunks.length > 0 && currentDocument.totalCharacters > 0;
}

export function clearDocument() {
  currentDocument = {
    fileName: "",
    pageCount: 0,
    totalCharacters: 0,
    uploadedAt: null,
    pages: [],
    chunks: [],
    fullText: "",
  };
  console.log("[DocumentStore] Active document cleared.");
}
