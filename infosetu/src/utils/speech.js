/**
 * Speech Recognition and Text-to-Speech Utilities
 * Browser-native Web Speech API with fallback handling.
 */

export function isSpeechRecognitionSupported() {
  return typeof window !== "undefined" && Boolean(
    window.SpeechRecognition || window.webkitSpeechRecognition
  );
}

export function isSpeechSynthesisSupported() {
  return typeof window !== "undefined" && Boolean(window.speechSynthesis);
}

/**
 * Clean markdown and technical syntax so Text-to-Speech sounds natural and dignified.
 */
export function cleanTextForSpeech(markdown) {
  if (!markdown || typeof markdown !== "string") return "";

  return markdown
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    // Replace markdown links [title](url) with just title
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    // Remove standalone URLs
    .replace(/https?:\/\/[^\s]+/g, " ")
    // Remove markdown symbols #, *, _, >, -
    .replace(/[#*_~>]/g, " ")
    .replace(/^\s*[-•]\s*/gm, " ")
    // Remove source citations headers
    .replace(/###\s*(Sources|स्रोत)[\s\S]*/gi, " ")
    // Normalize whitespace
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Initialize Speech Recognition instance
 */
export function createSpeechRecognizer({
  language = "en",
  onResult,
  onError,
  onEnd,
  onStart,
}) {
  if (!isSpeechRecognitionSupported()) {
    onError?.({ error: "not_supported", message: "Speech recognition is not supported in this browser." });
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = language === "hi" ? "hi-IN" : "en-IN";

  recognition.onstart = () => {
    onStart?.();
  };

  recognition.onresult = (event) => {
    let interim = "";
    let final = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        final += transcript;
      } else {
        interim += transcript;
      }
    }

    onResult?.({
      transcript: (final || interim).trim(),
      isFinal: Boolean(final),
    });
  };

  recognition.onerror = (event) => {
    onError?.(event);
  };

  recognition.onend = () => {
    onEnd?.();
  };

  return recognition;
}

/**
 * Text-to-Speech synthesis controller
 */
class SpeechSynthesizer {
  constructor() {
    this.currentUtterance = null;
    this.isSpeaking = false;
    this.isPaused = false;
  }

  speak(text, language = "en", { onStart, onEnd, onError } = {}) {
    if (!isSpeechSynthesisSupported()) {
      onError?.("Text-to-speech is not supported in this browser.");
      return;
    }

    // Stop any currently playing audio
    this.stop();

    const clean = cleanTextForSpeech(text);
    if (!clean) return;

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = language === "hi" ? 0.95 : 1.0;
    utterance.pitch = 1.0;

    // Pick best available voice
    const voices = window.speechSynthesis.getVoices?.() || [];
    const targetLang = language === "hi" ? "hi" : "en";
    const voice = voices.find(
      (v) => v.lang.toLowerCase().startsWith(targetLang)
    );
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.isPaused = false;
      onStart?.();
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentUtterance = null;
      onEnd?.();
    };

    utterance.onerror = (e) => {
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentUtterance = null;
      onError?.(e);
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  pause() {
    if (isSpeechSynthesisSupported() && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      this.isPaused = true;
    }
  }

  resume() {
    if (isSpeechSynthesisSupported() && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      this.isPaused = false;
    }
  }

  stop() {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentUtterance = null;
    }
  }
}

export const speechSynthesizer = new SpeechSynthesizer();
