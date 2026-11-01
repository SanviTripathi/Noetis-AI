import { translations } from "../utils/i18n.js";

export default function Sidebar({
  page,
  setPage,
  language,
  setLanguage,
  mobileOpen = false,
  onCloseMobile,
  onOpenQuickPrompt,
}) {
  const t = translations[language] || translations.en;

  const navigation = [
    { id: "home", icon: "⌂", label: t.navHome },
    { id: "chat", icon: "✳", label: t.navChat },
    { id: "documents", icon: "▤", label: t.navDocuments },
  ];

  const quickTopics = [
    {
      label: t.quickScholarships,
      prompt: language === "hi"
        ? "मुझे भारत सरकार की प्रमुख छात्रवृत्ति योजनाओं और पात्रता के बारे में बताएँ।"
        : "Explain major Government of India scholarship schemes and eligibility criteria.",
    },
    {
      label: t.quickEmployment,
      prompt: language === "hi"
        ? "कौशल विकास, पीएम इंटर्नशिप और रोजगार सहायता योजनाओं की जानकारी दें।"
        : "Provide information on skill development, PM Internship, and employment assistance schemes.",
    },
    {
      label: t.quickBusiness,
      prompt: language === "hi"
        ? "मुद्रा लोन (PMMY) और छोटे व्यवसाय के लिए सरकारी ऋण योजनाओं के नियम समझाएँ।"
        : "Explain Mudra Loan (PMMY) categories and government credit support for small businesses.",
    },
    {
      label: t.quickPublicServices,
      prompt: language === "hi"
        ? "आय, जाति और निवास प्रमाणपत्र बनवाने की आधिकारिक प्रक्रिया और आवश्यक दस्तावेज़ क्या हैं?"
        : "What is the official procedure and required documents for income, caste, and residence certificates?",
    },
  ];

  const handleNavClick = (id) => {
    setPage(id);
    onCloseMobile?.();
  };

  const handleQuickClick = (prompt) => {
    if (onOpenQuickPrompt) {
      onOpenQuickPrompt(prompt);
    } else {
      setPage("chat");
    }
    onCloseMobile?.();
  };

  return (
    <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-top">
        <button
          className="brand"
          onClick={() => handleNavClick("home")}
          aria-label={t.brandName}
        >
          <span className="brand-mark">N.</span>
          <span className="brand-copy">
            <strong>{t.brandName}</strong>
            <small>{t.brandSubtitle}</small>
          </span>
        </button>

        {mobileOpen && (
          <button
            className="mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation"
          >
            ✕
          </button>
        )}
      </div>

      <div className="sidebar-label">{t.navWorkspace}</div>

      <nav className="sidebar-nav">
        {navigation.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${page === item.id ? "active" : ""}`}
            onClick={() => handleNavClick(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            {page === item.id && <span className="nav-active-mark" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-divider" />

      <div className="sidebar-label">{t.quickExplore}</div>

      <div className="quick-links">
        {quickTopics.map((item) => (
          <button
            key={item.label}
            onClick={() => handleQuickClick(item.prompt)}
            className="quick-link"
          >
            <span>{item.label}</span>
            <span>↗</span>
          </button>
        ))}
      </div>

      <div className="sidebar-bottom">
        <div className="language-label">{t.preferredLanguage}</div>

        <div className="language-switch">
          <button
            className={language === "en" ? "selected" : ""}
            onClick={() => setLanguage("en")}
            aria-label="English"
          >
            English
          </button>
          <button
            className={language === "hi" ? "selected" : ""}
            onClick={() => setLanguage("hi")}
            aria-label="हिंदी"
          >
            हिंदी
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="avatar">N</div>
          <div>
            <strong>Noetis AI</strong>
            <small>{t.brandFooterQuote}</small>
          </div>
        </div>
      </div>
    </aside>
  );
}
