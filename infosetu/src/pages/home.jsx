import { useState, useMemo } from "react";
import { curatedSchemes, schemeCategories } from "../data/schemes.js";
import { translations } from "../utils/i18n.js";

export default function Home({
  language = "en",
  onOpenChat,
  onOpenDocuments,
}) {
  const isHi = language === "hi";
  const t = translations[language] || translations.en;

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSchemes = useMemo(() => {
    return curatedSchemes.filter((scheme) => {
      const matchesCategory =
        selectedCategory === "all" || scheme.category === selectedCategory;

      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase().trim();
      const name = (isHi ? scheme.nameHi : scheme.nameEn).toLowerCase();
      const desc = (isHi ? scheme.shortDescHi : scheme.shortDescEn).toLowerCase();
      const beneficiary = (isHi ? scheme.beneficiaryHi : scheme.beneficiaryEn).toLowerCase();

      return name.includes(q) || desc.includes(q) || beneficiary.includes(q);
    });
  }, [selectedCategory, searchQuery, isHi]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onOpenChat(searchQuery.trim());
    }
  };

  return (
    <div className="home-page">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            {t.heroEyebrow}
          </div>

          <h1 className="hero-title">
            {t.heroTitlePrefix}
            <br />
            <span>{t.heroTitleSuffix}</span>
          </h1>

          <p className="hero-description">{t.heroDescription}</p>

          <form className="hero-search-form" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              className="hero-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
            />
            <button type="submit" className="button-primary">
              {t.askNoetis} <span>↗</span>
            </button>
          </form>

          <div className="hero-actions">
            <button className="button-secondary" onClick={onOpenDocuments}>
              <span>▤</span>
              {t.readDocument}
            </button>
          </div>

          <div className="hero-note">
            <span className="status-dot" />
            {t.bilingualBadge}
          </div>
        </div>

        <div className="hero-art">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />

          <div className="art-paper">
            <div className="paper-top">
              <span className="paper-emblem">N</span>
              <span>PUBLIC DOCUMENT</span>
            </div>

            <div className="paper-heading">Verified Guidelines.</div>
            <div className="paper-line wide" />
            <div className="paper-line" />
            <div className="paper-line medium" />

            <div className="paper-highlight">
              <span>01</span>
              <div>
                <strong>Eligibility & Beneficiary</strong>
                <div className="paper-line wide" />
              </div>
            </div>

            <div className="paper-highlight">
              <span>02</span>
              <div>
                <strong>Official Portal Links</strong>
                <div className="paper-line medium" />
              </div>
            </div>
          </div>

          <div className="floating-note">
            <span className="floating-note-icon">✳</span>
            <div>
              <strong>Evidence Grounded.</strong>
              <small>Zero invented citations or rules.</small>
            </div>
          </div>

          <div className="art-caption">
            OFFICIAL PORTALS · STRICT ANTI-HALLUCINATION
          </div>
        </div>
      </section>

      {/* CURATED SCHEMES DIRECTORY */}
      <section className="schemes-directory-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">{t.schemeCatalogueEyebrow}</div>
            <h2>{t.schemeCatalogueTitle}</h2>
            <p className="section-subtext">{t.schemeCatalogueSubtitle}</p>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="category-filter-bar">
          {schemeCategories.map((cat) => (
            <button
              key={cat.id}
              className={`filter-pill ${selectedCategory === cat.id ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {isHi ? cat.labelHi : cat.labelEn}
            </button>
          ))}
        </div>

        {/* Schemes Cards Grid */}
        <div className="schemes-grid">
          {filteredSchemes.map((scheme) => {
            const schemeName = isHi ? scheme.nameHi : scheme.nameEn;
            const schemeDesc = isHi ? scheme.shortDescHi : scheme.shortDescEn;
            const beneficiary = isHi ? scheme.beneficiaryHi : scheme.beneficiaryEn;
            const questions = isHi
              ? scheme.suggestedQuestionsHi
              : scheme.suggestedQuestionsEn;

            return (
              <article className="scheme-card" key={scheme.id}>
                <div className="scheme-card-header">
                  <div className="scheme-badge-row">
                    <span className="verified-badge">
                      ✓ {scheme.verificationStatus}
                    </span>
                    <span className="date-badge">{scheme.verifiedDate}</span>
                  </div>
                  <h3 className="scheme-title">{schemeName}</h3>
                  <p className="scheme-desc">{schemeDesc}</p>
                </div>

                <div className="scheme-beneficiary">
                  <span className="label-dim">{t.intendedFor}</span>
                  <strong>{beneficiary}</strong>
                </div>

                <div className="scheme-questions-block">
                  <span className="label-dim">{t.suggestedQuestions}</span>
                  <div className="question-chips">
                    {questions.map((q, idx) => (
                      <button
                        key={idx}
                        className="question-chip"
                        onClick={() => onOpenChat(q)}
                        title={q}
                      >
                        <span>{q}</span>
                        <span className="chip-arrow">↗</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="scheme-card-footer">
                  <a
                    href={scheme.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portal-link-btn"
                  >
                    <span>{t.officialPortal}</span>
                    <span>↗</span>
                  </a>

                  <button
                    className="ask-scheme-btn"
                    onClick={() =>
                      onOpenChat(
                        isHi
                          ? `${schemeName} की पात्रता, लाभ और आवेदन प्रक्रिया की पूरी जानकारी दें।`
                          : `Explain complete eligibility, benefits, and application procedure for ${schemeName}.`
                      )
                    }
                  >
                    {t.askThisScheme} →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS / FEATURES */}
      <section className="features-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">{t.howItWorksEyebrow}</div>
            <h2>{t.howItWorksTitle}</h2>
          </div>
        </div>

        <div className="features-grid">
          <article className="feature-item">
            <div className="feature-top">
              <span>01</span>
              <span>▤</span>
            </div>
            <h3>{t.feat1Title}</h3>
            <p>{t.feat1Desc}</p>
          </article>

          <article className="feature-item">
            <div className="feature-top">
              <span>02</span>
              <span>⌕</span>
            </div>
            <h3>{t.feat2Title}</h3>
            <p>{t.feat2Desc}</p>
          </article>

          <article className="feature-item">
            <div className="feature-top">
              <span>03</span>
              <span>文</span>
            </div>
            <h3>{t.feat3Title}</h3>
            <p>{t.feat3Desc}</p>
          </article>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <span className="brand-mark small-mark">N.</span>
        <span>NOETIS AI</span>
        <span className="footer-divider">·</span>
        <span>{t.brandFooterQuote}</span>
      </footer>
    </div>
  );
}
