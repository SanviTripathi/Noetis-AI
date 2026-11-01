/**
 * Controlled Voice Command Interpreter
 * Maps recognized spoken phrases to verified, safe application actions.
 */

export const IntentType = {
  SUMMARIZE_DOCUMENT: "SUMMARIZE_DOCUMENT",
  READ_ALOUD: "READ_ALOUD",
  STOP_SPEAKING: "STOP_SPEAKING",
  CLEAR_INPUT: "CLEAR_INPUT",
  SWITCH_LANGUAGE: "SWITCH_LANGUAGE",
  DRAFT_APPLICATION: "DRAFT_APPLICATION",
  OPEN_DOCUMENTS: "OPEN_DOCUMENTS",
  NORMAL_QUERY: "NORMAL_QUERY",
};

/**
 * Parses spoken text to determine if it is a specific system command or a standard question.
 */
export function interpretVoiceCommand(text) {
  if (!text || typeof text !== "string") {
    return { intent: IntentType.NORMAL_QUERY, text: "" };
  }

  const clean = text.trim().toLowerCase();

  // 1. Stop audio playback
  if (
    /^(stop speaking|stop reading|stop audio|be quiet|stop|रोकें|बंद करें|चुप रहो)$/i.test(clean)
  ) {
    return {
      intent: IntentType.STOP_SPEAKING,
      descriptionEn: "Stop audio playback",
      descriptionHi: "ऑडियो प्लेबैक रोकें",
    };
  }

  // 2. Read answer aloud
  if (
    /^(read (the )?answer( aloud)?|read aloud|speak( answer)?|बोलकर सुनाओ|पढ़कर सुनाओ|सुनाइए)$/i.test(clean)
  ) {
    return {
      intent: IntentType.READ_ALOUD,
      descriptionEn: "Read the latest answer aloud",
      descriptionHi: "नवीनतम उत्तर बोलकर सुनाएँ",
    };
  }

  // 3. Clear current input
  if (
    /^(clear (the )?(current )?input|clear text|clear|हटाओ|साफ करो|मिटाओ)$/i.test(clean)
  ) {
    return {
      intent: IntentType.CLEAR_INPUT,
      descriptionEn: "Clear input field",
      descriptionHi: "इनपुट फ़ील्ड खाली करें",
    };
  }

  // 4. Summarize document
  if (
    /^(summarize (this |my )?(uploaded )?(document|pdf)|give me a summary|दस्तावेज़ का सारांश दें|पीडीएफ का सारांश|सारांश बताओ)$/i.test(clean)
  ) {
    return {
      intent: IntentType.SUMMARIZE_DOCUMENT,
      descriptionEn: "Summarize uploaded document",
      descriptionHi: "अपलोड किए गए दस्तावेज़ का सारांश दें",
    };
  }

  // 5. Language switching
  if (
    /^(switch to hindi|translate (into|to) hindi|speak in hindi|हिंदी में बात करो|हिंदी में)$/i.test(clean)
  ) {
    return {
      intent: IntentType.SWITCH_LANGUAGE,
      language: "hi",
      descriptionEn: "Switch interface to Hindi",
      descriptionHi: "इंटरफ़ेस को हिंदी में बदलें",
    };
  }

  if (
    /^(switch to english|translate (into|to) english|speak in english|अंग्रेजी में)$/i.test(clean)
  ) {
    return {
      intent: IntentType.SWITCH_LANGUAGE,
      language: "en",
      descriptionEn: "Switch interface to English",
      descriptionHi: "इंटरफ़ेस को अंग्रेजी में बदलें",
    };
  }

  // 6. Open documents workspace
  if (
    /^(open (my )?documents|go to documents|upload pdf|दस्तावेज़ खोलो|दस्तावेज़ सेक्शन)$/i.test(clean)
  ) {
    return {
      intent: IntentType.OPEN_DOCUMENTS,
      descriptionEn: "Open Documents Workspace",
      descriptionHi: "दस्तावेज़ कार्यक्षेत्र खोलें",
    };
  }

  // 7. Draft an official application / letter
  const draftMatch = clean.match(
    /^(?:draft|write|compose|generate)\s+(?:an?|the)?\s*(?:formal\s+)?(?:application|letter|email|request)\s+(?:for|regarding|about)?\s*(.*)$/i
  );
  if (draftMatch) {
    const topic = draftMatch[1] || "";
    return {
      intent: IntentType.DRAFT_APPLICATION,
      topic: topic.trim(),
      descriptionEn: `Draft an application for: ${topic || "specified purpose"}`,
      descriptionHi: `आवेदन पत्र का प्रारूप तैयार करें: ${topic || "उद्देश्य"}`,
    };
  }

  // Hindi application command
  const hiDraftMatch = clean.match(
    /^(?:आवेदन पत्र|प्रार्थना पत्र|पत्र|ईमेल)\s*(?:लिखो|तैयार करो|बनाओ)\s*(.*)$/i
  );
  if (hiDraftMatch) {
    const topic = hiDraftMatch[1] || "";
    return {
      intent: IntentType.DRAFT_APPLICATION,
      topic: topic.trim(),
      descriptionEn: `Draft an application for: ${topic}`,
      descriptionHi: `आवेदन पत्र का प्रारूप तैयार करें: ${topic}`,
    };
  }

  // Default: Normal user query to be reviewed and sent
  return {
    intent: IntentType.NORMAL_QUERY,
    text: text.trim(),
  };
}
