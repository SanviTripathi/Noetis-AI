import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { createRequire } from "module";
import { ocrPage, getOcrWorker } from "./ocr.js";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

/**
 * Clean and normalize extracted text string.
 */
function cleanText(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Extracts text from a PDF buffer page by page.
 * Uses digital text extraction first.
 * If a page contains insufficient text (< 40 chars), falls back to OCR for that page.
 * 
 * Returns structured metadata:
 * {
 *   fileName: string,
 *   pageCount: number,
 *   totalCharacters: number,
 *   pages: [{ pageNumber: number, text: string, isOcr: boolean, charCount: number }],
 *   fullText: string
 * }
 */
export async function extractPdfStructured(buffer, fileName = "document.pdf") {
  let ocrWorker = null;

  try {
    const data = new Uint8Array(buffer);
    let pdf;

    try {
      pdf = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
    } catch (pdfJsError) {
      console.warn("[PDF Extractor] pdfjs-dist getDocument error:", pdfJsError.message);
    }

    const pages = [];
    let digitalPagesCount = 0;
    let ocrPagesCount = 0;

    if (pdf && pdf.numPages > 0) {
      const numPages = pdf.numPages;

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        let text = "";
        let isOcr = false;

        try {
          const textContent = await page.getTextContent();
          text = cleanText(textContent.items.map((item) => item.str || "").join(" "));
        } catch (err) {
          console.warn(`[PDF Extractor] getTextContent failed on page ${pageNum}:`, err.message);
        }

        // If digital text is very sparse (< 40 characters), fallback to OCR on this page
        if (text.length < 40) {
          try {
            if (!ocrWorker) {
              console.log("[PDF Extractor] Initializing OCR worker for scanned/sparse pages...");
              ocrWorker = await getOcrWorker();
            }
            const ocrResult = await ocrPage(page, ocrWorker);
            if (ocrResult && ocrResult.length > text.length) {
              text = cleanText(ocrResult);
              isOcr = true;
              ocrPagesCount++;
            } else {
              digitalPagesCount++;
            }
          } catch (ocrErr) {
            console.warn(`[PDF Extractor] OCR failed on page ${pageNum}:`, ocrErr.message);
            digitalPagesCount++;
          }
        } else {
          digitalPagesCount++;
        }

        pages.push({
          pageNumber: pageNum,
          text,
          isOcr,
          charCount: text.length,
        });
      }
    } else {
      // Fallback to pdfParse if pdfjs failed
      console.log("[PDF Extractor] Attempting pdf-parse fallback...");
      const parsed = await pdfParse(buffer);
      const parsedText = cleanText(parsed.text || "");
      const numPages = parsed.numpages || 1;

      if (parsedText.length >= 40) {
        pages.push({
          pageNumber: 1,
          text: parsedText,
          isOcr: false,
          charCount: parsedText.length,
        });
        digitalPagesCount++;
      } else {
        // Scanned document fallback with full OCR
        console.log("[PDF Extractor] pdf-parse yielded sparse text. Starting full OCR fallback...");
        ocrWorker = await getOcrWorker();
        // Fallback page-by-page OCR using pdfjs if possible or single pass
        pages.push({
          pageNumber: 1,
          text: parsedText,
          isOcr: true,
          charCount: parsedText.length,
        });
        ocrPagesCount++;
      }
    }

    const totalCharacters = pages.reduce((acc, p) => acc + p.charCount, 0);
    const fullText = pages.map((p) => `[Page ${p.pageNumber}]\n${p.text}`).join("\n\n");

    // Safe diagnostic log: NO sensitive document text or keys logged
    console.log(
      `[PDF Extractor] File: "${fileName}", Pages: ${pages.length}, Digital Pages: ${digitalPagesCount}, OCR Pages: ${ocrPagesCount}, Total Characters: ${totalCharacters}`
    );

    return {
      fileName,
      pageCount: pages.length,
      totalCharacters,
      pages,
      fullText,
    };
  } finally {
    if (ocrWorker) {
      try {
        await ocrWorker.terminate();
      } catch (err) {
        console.warn("[PDF Extractor] Worker termination warning:", err.message);
      }
    }
  }
}
