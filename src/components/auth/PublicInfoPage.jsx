import { useLayoutEffect } from "react"
import { PROJECT_REPOSITORY_URL, PROJECT_ISSUES_URL, PROJECT_SECURITY_URL } from "../../constants/project"
import { COPY } from "./landing/copy"
import InfoReceipt from "./public/InfoReceipt"
import PublicFooter from "./public/PublicFooter"
import PublicNav from "./public/PublicNav"
import { INFO_PAGES } from "./public/infoContent"
import "./public/base.css"
import "./public/info.css"

const PAGE_IDS = ["privacy", "terms", "security", "contact"]

const UI_TEXT = {
  tr: { back: "Ana sayfaya dön", updated: "Son güncelleme", other: "Diğer sayfalar", repo: "Depoyu incele" },
  en: { back: "Back to home", updated: "Last updated", other: "Other pages", repo: "Explore the repository" },
}

export default function PublicInfoPage({ page = "privacy", onBackLanding, onLogin, onSignup, onOpenPage, language = "tr", onLanguageChange }) {
  const t = COPY[language] ?? COPY.tr
  const ui = UI_TEXT[language] ?? UI_TEXT.tr
  const pages = INFO_PAGES[language] ?? INFO_PAGES.tr
  const id = pages[page] ? page : "privacy"
  const content = pages[id]
  const hasLinks = id === "contact" || id === "security"

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [page])

  return (
    <div className={`ld ld-info is-${id}`} lang={language}>
      <PublicNav t={t} language={language} onLanguageChange={onLanguageChange} onLogin={onLogin} onSignup={onSignup} onOpenPage={onOpenPage} onSection={onBackLanding} page={id} />

      <main>
        <section className="ld-info-hero">
          <div className="ld-wrap" key={id}>
            <div>
              <button type="button" className="ld-text-link" onClick={() => onBackLanding()}>{ui.back}</button>
              <h1>{content.label}</h1>
              <p>{content.summary}</p>
              <p className="ld-small">{ui.updated}: {content.updated}. {content.stat}.</p>
            </div>
            <InfoReceipt page={id} t={t} language={language} />
          </div>
        </section>

        <section className="ld-info-body">
          <div className="ld-wrap">
            <div>
              <h2>{content.title}</h2>
              {hasLinks && (
                <div className="ld-info-links">
                  <a className="ld-button" href={id === "security" ? PROJECT_SECURITY_URL : PROJECT_ISSUES_URL} target="_blank" rel="noopener noreferrer">
                    {id === "security" ? "SECURITY.md" : "GitHub Issues"}
                  </a>
                  <a className="ld-text-link" href={PROJECT_REPOSITORY_URL} target="_blank" rel="noopener noreferrer">{ui.repo}</a>
                </div>
              )}
            </div>
            <dl>
              {[...content.cards, ...content.sections].map(([title, text]) => (
                <div key={title}><dt>{title}</dt><dd>{text}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <nav className="ld-info-more" aria-label={ui.other}>
          {PAGE_IDS.filter((other) => other !== id).map((other) => (
            <button key={other} type="button" className={`is-${other}`} onClick={() => onOpenPage(other)}><span>{pages[other].label}</span></button>
          ))}
        </nav>
      </main>

      <PublicFooter t={t} onSignup={onSignup} onOpenPage={onOpenPage} onSection={onBackLanding} />
    </div>
  )
}
