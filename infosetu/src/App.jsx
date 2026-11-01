import { useState, useEffect } from "react";
import Sidebar from "./components/sidebar.jsx";
import Home from "./pages/home.jsx";
import Chat from "./pages/chat.jsx";
import { translations } from "./utils/i18n.js";
import { getDocumentStatus } from "./services/chatService.js";
import "./styles/global.css";

export default function App() {
  const [page, setPage] = useState("home");
  const [language, setLanguage] = useState("en");
  const [initialPrompt, setInitialPrompt] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDocName, setActiveDocName] = useState(null);

  const t = translations[language] || translations.en;

  useEffect(() => {
    getDocumentStatus()
      .then((res) => {
        if (res?.isLoaded) {
          setActiveDocName(res.fileName);
        } else {
          setActiveDocName(null);
        }
      })
      .catch(() => {});
  }, [page]);

  const openChatWithPrompt = (prompt = "") => {
    setInitialPrompt(prompt);
    setPage("chat");
  };

  return (
    <div className="app-shell">
      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        page={page}
        setPage={setPage}
        language={language}
        setLanguage={setLanguage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenQuickPrompt={openChatWithPrompt}
      />

      {/* Main Content Area */}
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-hamburger-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Toggle navigation menu"
            >
              ☰
            </button>

            <div className="breadcrumb">
              <span className="brand-breadcrumb">NOETIS AI</span>
              <span className="breadcrumb-divider">/</span>
              <span className="current-view-breadcrumb">
                {page === "home"
                  ? t.overview
                  : page === "chat"
                  ? t.aiAssistant
                  : t.myDocuments}
              </span>
            </div>
          </div>

          <div className="topbar-actions">
            {activeDocName && (
              <span className="topbar-doc-pill" title={activeDocName}>
                📄 {activeDocName}
              </span>
            )}

            <span className="status-indicator">
              <span className="status-dot" />
              {t.workspaceTag}
            </span>

            <button
              className="language-button"
              onClick={() =>
                setLanguage((old) => (old === "en" ? "hi" : "en"))
              }
              aria-label="Switch interface language"
            >
              {language === "en" ? "हिंदी" : "English"}
            </button>
          </div>
        </header>

        {/* Home Screen */}
        {page === "home" && (
          <Home
            language={language}
            onOpenChat={openChatWithPrompt}
            onOpenDocuments={() => setPage("documents")}
          />
        )}

        {/* Chat / AI Assistant Screen */}
        {page === "chat" && (
          <Chat
            key="chat"
            language={language}
            initialPrompt={initialPrompt}
            onOpenDocuments={() => setPage("documents")}
            onLanguageChange={(lang) => setLanguage(lang)}
          />
        )}

        {/* Documents Workspace Screen */}
        {page === "documents" && (
          <section className="page-content">
            <div className="eyebrow">{t.libraryEyebrow}</div>
            <h1 className="page-title">{t.libraryTitle}</h1>
            <p className="page-description">{t.libraryDesc}</p>

            <Chat
              key="documents"
              language={language}
              documentMode
              onOpenDocuments={() => setPage("documents")}
              onLanguageChange={(lang) => setLanguage(lang)}
            />
          </section>
        )}
      </main>
    </div>
  );
}
