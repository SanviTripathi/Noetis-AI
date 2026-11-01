import { createCanvas } from "@napi-rs/canvas";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { createWorker } from "tesseract.js";

/**
 * Creates and initializes a Tesseract worker with English and Hindi support.
 */
export async function getOcrWorker() {
  const worker = await createWorker("eng+hin");
  return worker;
}

/**
 * Renders a PDF.js page onto a canvas and returns a PNG Buffer.
 */
export async function renderPageToImageBuffer(page, scale = 2) {
  const viewport = page.getViewport({ scale });
  const canvas = createCanvas(
    Math.ceil(viewport.width),
    Math.ceil(viewport.height)
  );
  const context = canvas.getContext("2d");

  await page.render({ canvasContext: context, viewport }).promise;
  return canvas.toBuffer("image/png");
}

/**
 * OCR a single PDF.js page.
 */
export async function ocrPage(page, worker) {
  let localWorker = null;
  try {
    const activeWorker = worker || (localWorker = await getOcrWorker());
    const imageBuffer = await renderPageToImageBuffer(page);
    const result = await activeWorker.recognize(imageBuffer);
    return (result?.data?.text || "").trim();
  } finally {
    if (localWorker) {
      await localWorker.terminate();
    }
  }
}

/**
 * Extract an entire PDF buffer using OCR across all pages.
 */
export async function extractPdfWithOCR(buffer) {
  let worker = null;
  try {
    const pdf = await pdfjs.getDocument({
      data: new Uint8Array(buffer),
      useSystemFonts: true,
    }).promise;

    worker = await getOcrWorker();
    const pageTexts = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const text = await ocrPage(page, worker);
      pageTexts.push(text);
      console.log(`[OCR] Processed page ${pageNumber}/${pdf.numPages} (${text.length} chars)`);
    }

    return pageTexts.join("\n\n").trim();
  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
}
