import express from "express";
import multer from "multer";
import { extractPdfStructured } from "../services/pdfExtractor.js";
import {
  setStructuredDocument,
  getDocumentMetadata,
  clearDocument,
} from "../data/documentStore.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" ||
      file.originalname?.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return cb(new Error("Please upload a PDF file."));
    }
    cb(null, true);
  },
});

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "Please select a PDF file.",
      });
    }

    console.log(`[Upload] Processing received PDF: ${req.file.originalname} (${req.file.size} bytes)`);

    const extractionResult = await extractPdfStructured(
      req.file.buffer,
      req.file.originalname
    );

    // Validate extracted text
    if (!extractionResult.totalCharacters || extractionResult.totalCharacters < 20) {
      return res.status(422).json({
        success: false,
        error: "Could not extract readable text from this PDF. Please try a clearer or text-based PDF.",
      });
    }

    // Store structured document with page tracking
    setStructuredDocument(extractionResult);

    const metadata = getDocumentMetadata();

    return res.json({
      success: true,
      message: "PDF processed successfully.",
      fileName: metadata.fileName,
      pages: metadata.pageCount,
      extractedCharacters: metadata.totalCharacters,
      chunksCount: metadata.chunkCount,
    });
  } catch (error) {
    console.error("[Upload Error]", error.message);

    return res.status(500).json({
      success: false,
      error: error.message || "PDF processing failed.",
    });
  }
});

// Status check on currently active document
router.get("/status", (req, res) => {
  const metadata = getDocumentMetadata();
  return res.json({
    success: true,
    ...metadata,
  });
});

// Clear active document
router.delete("/", (req, res) => {
  clearDocument();
  return res.json({
    success: true,
    message: "Document cleared successfully.",
  });
});

export default router;
