import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  sendChatMessage,
  uploadDocument,
  getDocumentStatus,
  clearActiveDocument,
} from "../services/chatService.js";
import { translations } from "../utils/i18n.js";
import {
  createSpeechRecognizer,
  speechSynthesizer,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
} from "../utils/speech.js";
import { interpretVoiceCommand, IntentType } from "../utils/voiceCommands.js";

const suggestionsByLanguage = {
  en: [
    "Summarize my uploaded document",
    "What are the eligibility criteria?",
    "What supporting documents are mandatory?",
    "Explain the official application process",
  ],
  hi: [
    "मेरे अपलोड किए गए दस्तावेज़ का सारांश दें",
    "इसके लिए कौन पात्र है और कौन अपात्र?",
    "आवेदन के लिए कौन से दस्तावेज़ आवश्यक हैं?",
    "आधिकारिक आवेदन की चरणबद्ध प्रक्रिया समझाएँ",
  ],
};

export default function Chat({
  language = "en",
  documentMode = false,
  initialPrompt = "",
  onOpenDocuments,
  onLanguageChange,
}) {
  const isHi = language === "hi";
  const t = translations[language] || translations.en;
  const suggestions = suggestionsByLanguage[isHi ? "hi" : "en"];

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState(initialPrompt);
  const [busy, setBusy] = useState(false);
  const [activeDocInfo, setActiveDocInfo] = useState(null);
  const [error, setError] = useState("");

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const recognizerRef = useRef(null);

  // Audio playback state
  const [playingMessageIndex, setPlayingMessageIndex] = useState(null);
  const [isAudioPaused, setIsAudioPaused] = useState(false);

  // Citation inspector modal state
  const [inspectedCitation, setInspectedCitation] = useState(null);

  // Application drafter modal
  const [draftModalContent, setDraftModalContent] = useState(null);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const fileInput = useRef(null);
  const messageEnd = useRef(null);

  // Check initial active document status
  useEffect(() => {
    getDocumentStatus()
      .then((res) => {
        if (res?.isLoaded) {
          setActiveDocInfo(res);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    messageEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
    }
  }, [initialPrompt]);

  // Clean up speech recognition & synthesizer on unmount
  useEffect(() => {
    return () => {
      speechSynthesizer.stop();
      if (recognizerRef.current) {
        recognizerRef.current.stop?.();
      }
    };
  }, []);

  // Send Chat Message
  async function handleSend(value = input) {
    const question = value.trim();
    if (!question || busy) return;

    setError("");
    setInput("");
    setVoiceTranscript("");

    setMessages((prev) => [
      ...prev,
      { role: "user", text: question },
    ]);

    setBusy(true);

    try {
      const response = await sendChatMessage(question, language);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: response.reply,
          sourceType: response.sourceType,
          verificationStatus: response.verificationStatus,
          citations: response.citations || [],
          officialSources: response.officialSources || [],
        },
      ]);

      if (response.activeDocument && !activeDocInfo) {
        setActiveDocInfo({ fileName: response.activeDocument });
      }
    } catch (err) {
      if (err.status === 429 || err.errorCode === "QUOTA_EXCEEDED") {
        setError(t.quotaExceededMsg);
      } else {
        setError(err.message || t.networkErrorMsg);
      }
    } finally {
      setBusy(false);
    }
  }

  // Handle PDF Upload
  async function handleUpload(file) {
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError(t.uploadFailedMsg);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError(isHi ? "PDF का आकार 10 MB से कम होना चाहिए।" : "PDF must be under 10 MB.");
      return;
    }

    setBusy(true);
    setError("");

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: `${isHi ? "दस्तावेज़ अपलोड किया गया" : "Uploaded Document"}: ${file.name}`,
      },
    ]);

    try {
      const result = await uploadDocument(file);

      setActiveDocInfo({
        fileName: result.fileName,
        pageCount: result.pages,
        totalCharacters: result.extractedCharacters,
        chunkCount: result.chunksCount,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: isHi
            ? `**${file.name}** (${result.pages} पृष्ठ) सफलतापूर्वक अनुक्रमित हो गया है। आप इसके सारांश या किसी भी विशिष्ट खंड के बारे में प्रश्न पूछ सकते हैं।`
            : `**${file.name}** (${result.pages} pages, ${result.chunksCount} chunks) successfully indexed with page-level tracking. You can now request an executive summary or ask questions about any rule or clause.`,
          sourceType: "document",
          verificationStatus: "document_grounded",
        },
      ]);
    } catch (err) {
      setError(err.message || t.uploadFailedMsg);
    } finally {
      setBusy(false);
      if (fileInput.current) {
        fileInput.current.value = "";
      }
    }
  }

  // Handle Document Removal
  async function handleClearDocument() {
    try {
      await clearActiveDocument();
      setActiveDocInfo(null);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: isHi
            ? "सक्रिय दस्तावेज़ हटा दिया गया है। अब Noetis सामान्य सरकारी जानकारी मोड में है।"
            : "Active document removed. Noetis is now operating in general government public information mode.",
          sourceType: "general_knowledge",
        },
      ]);
    } catch (err) {
      setError(err.message);
    }
  }

  // Voice Recording Toggle
  function toggleVoiceRecording() {
    if (isRecording) {
      recognizerRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setError(t.micUnsupported);
      return;
    }

    setError("");
    setVoiceTranscript("");

    const recognizer = createSpeechRecognizer({
      language,
      onStart: () => {
        setIsRecording(true);
      },
      onResult: ({ transcript }) => {
        setVoiceTranscript(transcript);
        setInput(transcript);
      },
      onError: (event) => {
        setIsRecording(false);
        if (event.error === "not-allowed") {
          setError(t.micPermissionDenied);
        } else if (event.error !== "no-speech") {
          setError(event.message || "Speech recognition error.");
        }
      },
      onEnd: () => {
        setIsRecording(false);
      },
    });

    if (recognizer) {
      recognizerRef.current = recognizer;
      try {
        recognizer.start();
      } catch (err) {
        setError(err.message);
        setIsRecording(false);
      }
    }
  }

  // Handle Voice Command Execution
  function handleExecuteVoiceTranscript() {
    if (!input.trim()) return;

    const command = interpretVoiceCommand(input);

    switch (command.intent) {
      case IntentType.STOP_SPEAKING:
        speechSynthesizer.stop();
        setPlayingMessageIndex(null);
        setInput("");
        setVoiceTranscript("");
        return;

      case IntentType.CLEAR_INPUT:
        setInput("");
        setVoiceTranscript("");
        return;

      case IntentType.READ_ALOUD:
        // Read latest assistant message
        const lastAssistantMsg = [...messages].reverse().find((m) => m.role === "assistant");
        if (lastAssistantMsg) {
          const idx = messages.indexOf(lastAssistantMsg);
          handleSpeak(lastAssistantMsg.text, idx);
        }
        setInput("");
        setVoiceTranscript("");
        return;

      case IntentType.SWITCH_LANGUAGE:
        if (onLanguageChange && command.language) {
          onLanguageChange(command.language);
        }
        setInput("");
        setVoiceTranscript("");
        return;

      case IntentType.DRAFT_APPLICATION:
        handleDraftApplication(command.topic);
        setInput("");
        setVoiceTranscript("");
        return;

      case IntentType.SUMMARIZE_DOCUMENT:
        handleSend(isHi ? "दस्तावेज़ का सारांश दें" : "Summarize my uploaded document");
        return;

      case IntentType.OPEN_DOCUMENTS:
        onOpenDocuments?.();
        setInput("");
        setVoiceTranscript("");
        return;

      default:
        // Normal query
        handleSend(input);
        break;
    }
  }

  // Generate Formal Application Draft
  async function handleDraftApplication(topic) {
    setBusy(true);
    const draftPrompt = `
You are a formal administrative correspondence assistant.
Draft a professional, respectful application or letter in ${isHi ? "Hindi" : "English"}.
Topic / Request: "${topic || (isHi ? 'प्रमाणपत्र हेतु आवेदन' : 'Application for public service certificate')}"

FORMAT REQUIREMENTS:
- Proper formal salutation (e.g. To the Competent Authority / सेवा में, सक्षम अधिकारी)
- Clear Subject line (विषय)
- Respectful body paragraphs stating the request clearly
- Leave clear placeholders in brackets like [Your Name / आपका नाम], [Father's Name], [Address / पता], [Date / दिनांक]
- DO NOT invent fake personal identities or registration numbers.
`;

    try {
      const response = await sendChatMessage(draftPrompt, language);
      setDraftModalContent({
        topic: topic || "Application Draft",
        text: response.reply,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  // Text to Speech playback
  function handleSpeak(text, index) {
    if (playingMessageIndex === index) {
      if (isAudioPaused) {
        speechSynthesizer.resume();
        setIsAudioPaused(false);
      } else {
        speechSynthesizer.pause();
        setIsAudioPaused(true);
      }
      return;
    }

    speechSynthesizer.speak(text, language, {
      onStart: () => {
        setPlayingMessageIndex(index);
        setIsAudioPaused(false);
      },
      onEnd: () => {
        setPlayingMessageIndex(null);
        setIsAudioPaused(false);
      },
      onError: () => {
        setPlayingMessageIndex(null);
        setIsAudioPaused(false);
      },
    });
  }

  function handleStopSpeech() {
    speechSynthesizer.stop();
    setPlayingMessageIndex(null);
    setIsAudioPaused(false);
  }

  return (
    <section className={`chat-workspace ${documentMode ? "document-mode" : ""}`}>
      {/* MAIN CHAT AREA */}
      <div className="chat-main">
        {/* Header */}
        <div className="chat-heading">
          <div>
            <div className="eyebrow">
              {documentMode ? t.chatEyebrowDoc : t.chatEyebrowGeneral}
            </div>

            <h1 className="page-title">
              {documentMode ? t.chatTitleDoc : t.chatTitleGeneral}
            </h1>

            <p className="page-description">{t.chatDesc}</p>
          </div>

          <div className="chat-status-group">
            {activeDocInfo && (
              <span className="active-doc-badge" title={activeDocInfo.fileName}>
                📄 {activeDocInfo.fileName}
                <button
                  className="clear-doc-btn"
                  onClick={handleClearDocument}
                  title={t.clearDoc}
                  aria-label={t.clearDoc}
                >
                  ✕
                </button>
              </span>
            )}

            <div className="chat-status">
              <span className="status-dot" />
              {t.statusReady}
            </div>
          </div>
        </div>

        {/* Conversation Stream */}
        <div className="conversation">
          {messages.length === 0 && (
            <div className="welcome-panel">
              <div className="welcome-icon">N.</div>
              <div>
                <h2>{t.welcomeTitle}</h2>
                <p>{t.welcomeDesc}</p>
              </div>
            </div>
          )}

          {messages.map((message, index) => {
            const isAssistant = message.role === "assistant";
            const isPlayingThis = playingMessageIndex === index;

            return (
              <article
                className={`message-row ${message.role === "user" ? "user-row" : ""}`}
                key={`${index}-${message.role}`}
              >
                {isAssistant && <div className="message-avatar">N.</div>}

                <div className={`message-bubble ${message.role}`}>
                  {/* Markdown Reply or User Text */}
                  {isAssistant ? (
                    <div className="markdown-body">
                      <ReactMarkdown>{message.text}</ReactMarkdown>
                    </div>
                  ) : (
                    <p>{message.text}</p>
                  )}

                  {/* Evidence & Verification Badges */}
                  {isAssistant && (
                    <div className="message-evidence-footer">
                      {/* Verification Status Badge */}
                      {message.verificationStatus === "document_grounded" && (
                        <span className="evidence-badge doc-badge">
                          ✓ {t.documentSource}
                        </span>
                      )}
                      {message.verificationStatus === "verified" && (
                        <span className="evidence-badge verified-badge">
                          ✓ {t.officialWebSource}
                        </span>
                      )}

                      {/* Traceable Document Citations */}
                      {message.citations && message.citations.length > 0 && (
                        <div className="citations-tray">
                          <span className="citations-label">{t.citationsHeading}</span>
                          <div className="citation-pills">
                            {message.citations.map((cite, cIdx) => (
                              <button
                                key={cIdx}
                                className="citation-pill"
                                onClick={() => setInspectedCitation(cite)}
                                title={cite.excerpt}
                              >
                                <span>
                                  📄 {t.pageCitation} {cite.pageNumber}
                                </span>
                                <span className="citation-inspect-icon">🔍</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Official Web Portals */}
                      {message.officialSources && message.officialSources.length > 0 && (
                        <div className="official-links-tray">
                          <span className="citations-label">{t.officialLinksHeading}</span>
                          <div className="official-links-list">
                            {message.officialSources.map((src, sIdx) => (
                              <a
                                key={sIdx}
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="official-src-link"
                              >
                                {src.title || src.url} ↗
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Text-to-Speech Controls */}
                      {isSpeechSynthesisSupported() && (
                        <div className="audio-actions">
                          <button
                            className={`audio-btn ${isPlayingThis ? "active-audio" : ""}`}
                            onClick={() => handleSpeak(message.text, index)}
                            title={isPlayingThis ? (isAudioPaused ? t.resumeAudio : t.pauseAudio) : t.readAloud}
                            aria-label={t.readAloud}
                          >
                            <span>
                              {isPlayingThis ? (isAudioPaused ? "▶" : "⏸") : "🔊"}
                            </span>
                            <small>
                              {isPlayingThis ? (isAudioPaused ? t.resumeAudio : t.pauseAudio) : t.readAloud}
                            </small>
                          </button>

                          {isPlayingThis && (
                            <button
                              className="audio-stop-btn"
                              onClick={handleStopSpeech}
                              title={t.stopAudio}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}

          {busy && (
            <div className="typing-indicator">
              <span />
              <span />
              <span />
              <small>{t.statusWorking}</small>
            </div>
          )}

          <div ref={messageEnd} />
        </div>

        {/* Error Banner */}
        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button onClick={() => setError("")}>{t.dismiss}</button>
          </div>
        )}

        {/* Voice Recognition Review Bar */}
        {voiceTranscript && (
          <div className="voice-preview-bar">
            <span className="voice-indicator-dot" />
            <div className="voice-preview-text">
              <small>{t.reviewTranscript}</small>
              <strong>{voiceTranscript}</strong>
            </div>
            <div className="voice-preview-actions">
              <button
                className="voice-confirm-btn"
                onClick={handleExecuteVoiceTranscript}
              >
                {t.confirmSend} ↑
              </button>
              <button
                className="voice-discard-btn"
                onClick={() => {
                  setVoiceTranscript("");
                  setInput("");
                }}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Composer */}
        <div className="composer">
          <input
            ref={fileInput}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={(event) => handleUpload(event.target.files?.[0])}
          />

          <div className="composer-input-row">
            <button
              className="attach-button"
              onClick={() => fileInput.current?.click()}
              disabled={busy}
              aria-label={t.attachPdfLabel}
              title={t.attachPdfLabel}
            >
              ＋
            </button>

            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleExecuteVoiceTranscript();
                }
              }}
              placeholder={t.composerPlaceholder}
              disabled={busy}
              aria-label={t.composerPlaceholder}
            />

            {/* Voice Input Microphone Button */}
            {isSpeechRecognitionSupported() && (
              <button
                className={`mic-button ${isRecording ? "recording" : ""}`}
                onClick={toggleVoiceRecording}
                disabled={busy}
                title={isRecording ? t.micListening : t.micStart}
                aria-label={t.micStart}
              >
                {isRecording ? "🔴" : "🎙"}
              </button>
            )}

            <button
              className="send-button"
              onClick={handleExecuteVoiceTranscript}
              disabled={busy || !input.trim()}
              aria-label={t.sendButtonLabel}
            >
              {busy ? "…" : "↑"}
            </button>
          </div>

          <div className="composer-footer">
            <span>
              {activeDocInfo
                ? `${t.currentUpload} ${activeDocInfo.fileName}`
                : t.pdfLimitHint}
            </span>
            <span>{t.verifyDisclaimer}</span>
          </div>
        </div>
      </div>

      {/* ASIDE PANEL */}
      <aside className="chat-aside">
        <div className="aside-heading">
          <div className="eyebrow">{t.suggestedQuestions}</div>
          <h3>{isHi ? "ये सवाल पूछें" : "Try asking"}</h3>
        </div>

        {suggestions.map((suggestion) => (
          <button
            className="suggestion-button"
            key={suggestion}
            onClick={() => handleSend(suggestion)}
            disabled={busy}
          >
            <span>{suggestion}</span>
            <span>↗</span>
          </button>
        ))}

        <div className="aside-divider" />

        <div className="document-card">
          <span className="document-card-icon">▤</span>
          <h3>{isHi ? "दस्तावेज़ का विश्लेषण" : "Analyze Official PDF"}</h3>
          <p>
            {isHi
              ? "दिशानिर्देश या परिपत्र अपलोड करें। पृष्ठ संख्या के साथ साक्ष्य प्राप्त करें।"
              : "Upload scheme circulars or guidelines to query rules with page-level evidence."}
          </p>

          <button
            className="button-secondary full-button"
            onClick={() => fileInput.current?.click()}
            disabled={busy}
          >
            {t.attachPdfLabel} ↗
          </button>
        </div>

        <div className="trust-note">
          <strong>{isHi ? "सत्यापित स्रोत सूचना" : "Evidence Policy"}</strong>
          <p>
            {isHi
              ? "Noetis अपलोड किए गए दस्तावेज़ों और आधिकारिक सरकारी पोर्टलों के आधार पर ही उत्तर तैयार करता है।"
              : "Noetis grounds factual answers exclusively in uploaded document excerpts or verified official portals."}
          </p>
        </div>

        {onOpenDocuments && (
          <button className="text-link" onClick={onOpenDocuments}>
            {t.myDocuments} ↗
          </button>
        )}
      </aside>

      {/* CITATION INSPECTOR MODAL */}
      {inspectedCitation && (
        <div
          className="modal-backdrop"
          onClick={() => setInspectedCitation(null)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-header">
              <div>
                <span className="eyebrow">DOCUMENT CITATION EXCERPT</span>
                <h3>
                  {inspectedCitation.fileName} · {t.pageCitation} {inspectedCitation.pageNumber}
                </h3>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setInspectedCitation(null)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="citation-excerpt-box">
                <p>"{inspectedCitation.excerpt}"</p>
              </div>
              {inspectedCitation.isOcr && (
                <small className="ocr-note">
                  ℹ️ {isHi ? "यह पृष्ठ OCR तकनीक द्वारा पढ़ा गया है।" : "Extracted via OCR from a scanned document page."}
                </small>
              )}
            </div>
            <div className="modal-footer">
              <button
                className="button-primary"
                onClick={() => setInspectedCitation(null)}
              >
                {t.dismiss}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* APPLICATION DRAFTER MODAL */}
      {draftModalContent && (
        <div
          className="modal-backdrop"
          onClick={() => setDraftModalContent(null)}
        >
          <div
            className="modal-card wide-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-header">
              <div>
                <span className="eyebrow">{t.draftModalTitle}</span>
                <h3>{draftModalContent.topic}</h3>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setDraftModalContent(null)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p className="modal-disclaimer">{t.draftModalSubtitle}</p>
              <textarea
                className="draft-editor"
                rows={12}
                value={draftModalContent.text}
                onChange={(e) =>
                  setDraftModalContent((prev) => ({
                    ...prev,
                    text: e.target.value,
                  }))
                }
              />
              <small className="draft-warn-note">{t.draftDisclaimer}</small>
            </div>
            <div className="modal-footer">
              <button
                className="button-secondary"
                onClick={() => {
                  navigator.clipboard.writeText(draftModalContent.text);
                  setCopiedDraft(true);
                  setTimeout(() => setCopiedDraft(false), 2500);
                }}
              >
                {copiedDraft ? t.copied : t.copyDraft}
              </button>
              <button
                className="button-primary"
                onClick={() => setDraftModalContent(null)}
              >
                {t.closeModal}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
