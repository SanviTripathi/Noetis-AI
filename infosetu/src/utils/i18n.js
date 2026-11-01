/**
 * Application-wide Bilingual Localization Dictionary (English & Hindi)
 */

export const translations = {
  en: {
    // Brand & Header
    brandName: "Noetis",
    brandSubtitle: "Public Knowledge Assistant",
    workspaceTag: "AI Workspace",
    overview: "Overview",
    aiAssistant: "AI Assistant",
    myDocuments: "My Documents",
    switchLanguage: "हिंदी",
    activeDoc: "Active Document",

    // Navigation (Sidebar)
    navWorkspace: "WORKSPACE",
    navHome: "Overview",
    navChat: "AI Assistant",
    navDocuments: "My Documents",
    quickExplore: "EXPLORE TOPICS",
    quickScholarships: "Education & Scholarships",
    quickEmployment: "Employment & Skills",
    quickBusiness: "Business & Mudra Loans",
    quickPublicServices: "Public Services & Schemes",
    preferredLanguage: "PREFERRED LANGUAGE",
    brandFooterQuote: "Simple. Fact-Checked. Accessible.",

    // Home Page
    heroEyebrow: "PUBLIC INFORMATION, MADE CLEAR",
    heroTitlePrefix: "Government schemes.",
    heroTitleSuffix: "Without the complexity.",
    heroDescription:
      "Understand public schemes, simplify lengthy official documents, and find the verified information that matters to you.",
    askNoetis: "Ask Noetis",
    readDocument: "Upload & Read PDF",
    bilingualBadge: "English & Hindi · Grounded in Official Sources",
    schemeCatalogueEyebrow: "CURATED SCHEMES DIRECTORY",
    schemeCatalogueTitle: "Explore Verified Government Schemes",
    schemeCatalogueSubtitle:
      "Direct guidance on eligibility, required documents, financial assistance, and official application portals.",
    searchPlaceholder: "Search schemes by name, keyword, or benefit...",
    allCategories: "All Schemes",
    officialPortal: "Official Portal",
    verifiedStatus: "Verified from Official Portal",
    intendedFor: "Intended Beneficiary:",
    suggestedQuestions: "Suggested Inquiries:",
    askThisScheme: "Ask about this scheme",
    howItWorksEyebrow: "A BETTER WAY TO UNDERSTAND",
    howItWorksTitle: "Less searching. More understanding.",
    feat1Title: "Understand Any Document",
    feat1Desc: "Turn dense government circulars into readable summaries with exact page references.",
    feat2Title: "Find What Matters",
    feat2Desc: "Pinpoint eligibility conditions, benefit amounts, and application checklists without ambiguity.",
    feat3Title: "Voice & Multilingual",
    feat3Desc: "Speak naturally in Hindi or English, draft applications, and listen to spoken answers.",

    // Chat Page
    chatEyebrowDoc: "DOCUMENT WORKSPACE",
    chatEyebrowGeneral: "YOUR AI ASSISTANT",
    chatTitleDoc: "Read, verify, and understand.",
    chatTitleGeneral: "Ask anything about schemes & guidelines.",
    chatDesc:
      "Ask in plain language. Every document answer includes page citations, and scheme answers link to official government portals.",
    statusReady: "Ready to help",
    statusWorking: "Analyzing official evidence…",
    welcomeTitle: "Hello, I'm Noetis AI.",
    welcomeDesc:
      "Need help understanding a scheme or analyzing a government PDF? Ask a question below or choose a suggested topic.",
    currentUpload: "Active Document:",
    noUploadYet: "No document uploaded",
    pdfLimitHint: "PDF · Maximum 10 MB · Hybrid OCR enabled",
    verifyDisclaimer: "Verify critical legal & financial decisions on official ministry portals.",
    composerPlaceholder: "Ask about a scheme or document… (or click mic to speak)",
    sendButtonLabel: "Send question",
    attachPdfLabel: "Upload PDF guideline",

    // Citations & Evidence
    sourceLabel: "Evidence Source:",
    documentSource: "Uploaded Document",
    officialWebSource: "Official Government Portal",
    pageCitation: "Page",
    viewSnippet: "Inspect Excerpt",
    citationsHeading: "Traceable References:",
    officialLinksHeading: "Official Portals:",

    // Voice & Audio
    micStart: "Speak your question",
    micListening: "Listening... speak now",
    micProcessing: "Recognizing speech...",
    micUnsupported: "Voice recognition is not supported in this browser.",
    micPermissionDenied: "Microphone permission was denied. Please allow microphone access in browser settings.",
    readAloud: "Read aloud",
    pauseAudio: "Pause audio",
    resumeAudio: "Resume audio",
    stopAudio: "Stop audio",
    speakingNow: "Reading aloud...",
    reviewTranscript: "Spoken text (click to edit before sending):",
    confirmSend: "Send Voice Question",
    discardVoice: "Clear",

    // Document Workspace (Library)
    libraryEyebrow: "DOCUMENT WORKSPACE",
    libraryTitle: "Analyze Official Guidelines & PDFs",
    libraryDesc:
      "Upload scheme guidelines, circulars, or notifications. Noetis will extract the text, run OCR on scanned pages, and answer your questions with page-level citations.",
    uploadNewDoc: "Upload New PDF",
    clearDoc: "Remove Document",
    docStatsPages: "Pages",
    docStatsChars: "Characters",
    docStatsChunks: "Retrieval Chunks",

    // Application Drafter
    draftModalTitle: "Draft Formal Application / Letter",
    draftModalSubtitle: "AI-generated draft for official requests. Please fill in your personal details before submitting.",
    copyDraft: "Copy to Clipboard",
    copied: "Copied!",
    closeModal: "Close",
    draftDisclaimer: "This is an AI-generated template. It does NOT constitute an official government certificate.",

    // Errors & Alerts
    errorBannerTitle: "Error",
    dismiss: "Dismiss",
    quotaExceededMsg: "The AI service has reached its usage limit. Please try again shortly.",
    networkErrorMsg: "Unable to reach the server. Please verify your connection.",
    uploadSuccessMsg: "Document processed and indexed successfully. You can now ask questions about it.",
    uploadFailedMsg: "Could not process PDF. Please ensure the file is under 10 MB and readable.",
  },

  hi: {
    // Brand & Header
    brandName: "Noetis",
    brandSubtitle: "सरकारी जानकारी सहायक",
    workspaceTag: "AI कार्यक्षेत्र",
    overview: "अवलोकन",
    aiAssistant: "AI सहायक",
    myDocuments: "मेरे दस्तावेज़",
    switchLanguage: "English",
    activeDoc: "सक्रिय दस्तावेज़",

    // Navigation (Sidebar)
    navWorkspace: "कार्यक्षेत्र",
    navHome: "अवलोकन",
    navChat: "AI सहायक",
    navDocuments: "मेरे दस्तावेज़",
    quickExplore: "विषय खोजें",
    quickScholarships: "शिक्षा और छात्रवृत्तियाँ",
    quickEmployment: "रोजगार और कौशल",
    quickBusiness: "व्यवसाय और मुद्रा लोन",
    quickPublicServices: "नागरिक सेवाएँ और योजनाएँ",
    preferredLanguage: "पसंदीदा भाषा",
    brandFooterQuote: "सरल। प्रामाणिक। सुलभ।",

    // Home Page
    heroEyebrow: "सरकारी जानकारी, सरल और स्पष्ट भाषा में",
    heroTitlePrefix: "सरकारी योजनाएँ।",
    heroTitleSuffix: "बिना किसी जटिलता के।",
    heroDescription:
      "योजनाओं को समझें, लंबे सरकारी दस्तावेज़ों को सरल बनाएँ और सत्यापित जानकारी तक आसानी से पहुँचें।",
    askNoetis: "Noetis से पूछें",
    readDocument: "दस्तावेज़ अपलोड करें",
    bilingualBadge: "हिंदी और English · आधिकारिक स्रोतों पर आधारित",
    schemeCatalogueEyebrow: "प्रमुख सरकारी योजनाएँ",
    schemeCatalogueTitle: "सत्यापित योजनाओं की जानकारी प्राप्त करें",
    schemeCatalogueSubtitle:
      "पात्रता, आवश्यक दस्तावेज़, वित्तीय सहायता और आधिकारिक आवेदन पोर्टल की सीधी जानकारी।",
    searchPlaceholder: "योजना के नाम या लाभ से खोजें...",
    allCategories: "सभी योजनाएँ",
    officialPortal: "आधिकारिक पोर्टल",
    verifiedStatus: "आधिकारिक पोर्टल से सत्यापित",
    intendedFor: "लाभार्थी वर्ग:",
    suggestedQuestions: "सुझाए गए प्रश्न:",
    askThisScheme: "इस योजना के बारे में पूछें",
    howItWorksEyebrow: "जानकारी समझने का बेहतर तरीका",
    howItWorksTitle: "कम खोज। अधिक स्पष्ट समझ।",
    feat1Title: "किसी भी दस्तावेज़ को समझें",
    feat1Desc: "लंबे सरकारी आदेशों को पृष्ठ संख्या संदर्भ के साथ सरल सारांश में बदलें।",
    feat2Title: "ज़रूरी बातें तुरंत जानें",
    feat2Desc: "पात्रता की शर्तें, लाभ की राशि और आवश्यक दस्तावेज़ों की सूची बिना किसी भ्रम के पाएँ।",
    feat3Title: "आवाज़ और बहुभाषी सुविधा",
    feat3Desc: "हिंदी या अंग्रेजी में बोलकर सवाल पूछें, आवेदन पत्र का प्रारूप बनवाएँ और उत्तर सुनें।",

    // Chat Page
    chatEyebrowDoc: "दस्तावेज़ कार्यक्षेत्र",
    chatEyebrowGeneral: "आपका AI सहायक",
    chatTitleDoc: "दस्तावेज़ पढ़ें और सत्यापित करें।",
    chatTitleGeneral: "योजनाओं और दिशानिर्देशों के बारे में पूछें।",
    chatDesc:
      "सरल भाषा में सवाल पूछें। दस्तावेज़ आधारित उत्तरों में पृष्ठ संदर्भ मिलेंगे और योजना के उत्तरों में आधिकारिक पोर्टल लिंक।",
    statusReady: "मदद के लिए तैयार",
    statusWorking: "आधिकारिक साक्ष्य का विश्लेषण हो रहा है…",
    welcomeTitle: "नमस्ते! मैं Noetis AI हूँ।",
    welcomeDesc:
      "सरकारी योजनाओं या किसी सरकारी पीडीएफ को समझने में मदद चाहिए? नीचे सवाल पूछें या सुझाए गए विषयों में से चुनें।",
    currentUpload: "सक्रिय दस्तावेज़:",
    noUploadYet: "कोई दस्तावेज़ अपलोड नहीं है",
    pdfLimitHint: "PDF · अधिकतम 10 MB · हाइब्रिड OCR सक्षम",
    verifyDisclaimer: "अंतिम कानूनी या वित्तीय निर्णय से पूर्व आधिकारिक मंत्रालय पोर्टल पर अवश्य जांच करें।",
    composerPlaceholder: "योजना या दस्तावेज़ के बारे में पूछें… (बोलने के लिए माइक दबाएँ)",
    sendButtonLabel: "सवाल भेजें",
    attachPdfLabel: "PDF फ़ाइल जोड़ें",

    // Citations & Evidence
    sourceLabel: "प्रमाण स्रोत:",
    documentSource: "अपलोड किया गया दस्तावेज़",
    officialWebSource: "आधिकारिक सरकारी पोर्टल",
    pageCitation: "पृष्ठ",
    viewSnippet: "अंश देखें",
    citationsHeading: "सत्यापित संदर्भ (Citations):",
    officialLinksHeading: "आधिकारिक पोर्टल लिंक:",

    // Voice & Audio
    micStart: "बोलकर सवाल पूछें",
    micListening: "सुन रहा हूँ... बोलिए",
    micProcessing: "आवाज़ पहचानी जा रही है...",
    micUnsupported: "इस ब्राउज़र में आवाज़ पहचान (Speech Recognition) समर्थित नहीं है।",
    micPermissionDenied: "माइक्रोफ़ोन की अनुमति अस्वीकार कर दी गई है। कृपया ब्राउज़र सेटिंग्स में माइक्रोफ़ोन चालू करें।",
    readAloud: "बोलकर सुनाएँ",
    pauseAudio: "रोकें",
    resumeAudio: "पुनः चलाएँ",
    stopAudio: "बंद करें",
    speakingNow: "उत्तर पढ़ा जा रहा है...",
    reviewTranscript: "बोला गया वाक्य (भेजने से पहले सुधार सकते हैं):",
    confirmSend: "सवाल भेजें",
    discardVoice: "हटाएँ",

    // Document Workspace (Library)
    libraryEyebrow: "दस्तावेज़ कार्यक्षेत्र",
    libraryTitle: "सरकारी दिशानिर्देश और पीडीएफ का विश्लेषण",
    libraryDesc:
      "योजना दिशानिर्देश या परिपत्र अपलोड करें। Noetis पाठ्य सामग्री को पढ़कर पृष्ठ संख्या के साथ आपके सवालों के सटीक उत्तर देगा।",
    uploadNewDoc: "नई PDF अपलोड करें",
    clearDoc: "दस्तावेज़ हटाएँ",
    docStatsPages: "कुल पृष्ठ",
    docStatsChars: "अक्षर",
    docStatsChunks: "सर्च इंडेक्स",

    // Application Drafter
    draftModalTitle: "औपचारिक आवेदन पत्र का प्रारूप",
    draftModalSubtitle: "AI द्वारा तैयार किया गया प्रारूप। कृपया जमा करने से पहले अपना व्यक्तिगत विवरण भरें।",
    copyDraft: "कॉपी करें",
    copied: "कॉपी हो गया!",
    closeModal: "बंद करें",
    draftDisclaimer: "यह केवल एक प्रारूप है। यह कोई आधिकारिक सरकारी प्रमाणपत्र या दस्तावेज़ नहीं है।",

    // Errors & Alerts
    errorBannerTitle: "त्रुटि",
    dismiss: "हटाएँ",
    quotaExceededMsg: "AI सेवा की उपयोग सीमा समाप्त हो गई है। कृपया कुछ समय बाद पुनः प्रयास करें।",
    networkErrorMsg: "सर्वर से संपर्क नहीं हो सका। कृपया अपना इंटरनेट कनेक्शन जांचें।",
    uploadSuccessMsg: "दस्तावेज़ सफलतापूर्वक संसाधित और इंडेक्स हो गया है। अब आप इससे सवाल पूछ सकते हैं।",
    uploadFailedMsg: "PDF संसाधित नहीं हो सकी। कृपया 10 MB से कम आकार की पठनीय PDF चुनें।",
  },
};
