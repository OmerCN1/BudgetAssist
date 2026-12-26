import { useEffect, useRef, useState } from "react"
import { LANGUAGE_OPTIONS } from "../../constants/language"
import { PROJECT_REPOSITORY_URL, PROJECT_README_URL, PROJECT_ISSUES_URL } from "../../constants/project"
import { COPY } from "./landing/copy"
import { ITEMS } from "./landing/data"
import Receipt from "./landing/Receipt"
import SortScene from "./landing/SortScene"
import Modules from "./landing/Modules"
import MonthChart from "./landing/MonthChart"
import "./landing/landing.css"

const LOGO_DARK = "/assets/ba_logo_black.svg"
const LOGO_LIGHT = "/assets/ba_logo_white.svg"

function LanguageSwitch({ language, onChange, label }) {
  return (
    <div className="ld-lang" role="group" aria-label={label}>
      {LANGUAGE_OPTIONS.map((option) => (
        <button key={option.code} type="button" onClick={() => onChange?.(option.code)} aria-pressed={language === option.code} aria-label={option.name}>
          {option.label}
        </button>
      ))}
    </div>
  )
}

function Plans({ t, onSignup }) {
  const [yearly, setYearly] = useState(true)
  return (
    <section className="ld-plans" id="plans">
      <div className="ld-wrap">
        <div className="ld-plans-head">
          <h2>{t.plans.title}</h2>
          <div className="ld-billing" role="group" aria-label={t.plans.period}>
            <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>{t.plans.monthly}</button>
            <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>{t.plans.yearly}</button>
          </div>
        </div>
        <div className="ld-tags">
          {t.plans.list.map((plan) => {
            const price = yearly ? Math.round(plan.monthly * 0.8) : plan.monthly
            return (
              <article key={plan.name} className="ld-tag" data-rise>
                <div className="ld-tag-paper">
                  <h3>{plan.name}</h3>
                  <div className="ld-price"><sup>₺</sup><b key={price}>{price}</b><span>{t.plans.per}</span></div>
                  <ul>{plan.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
                  <button type="button" className="ld-button" onClick={onSignup}>{plan.action}</button>
                </div>
              </article>
            )
          })}
        </div>
        <p className="ld-small">{t.plans.note}</p>
      </div>
    </section>
  )
}

function Faq({ t, onOpenPage }) {
  const [open, setOpen] = useState(0)
  return (
    <section className="ld-faq">
      <div className="ld-wrap ld-faq-grid">
        <div>
          <h2>{t.faq.title}</h2>
          <button type="button" className="ld-text-link" onClick={() => onOpenPage("security")}>{t.faq.more}</button>
        </div>
        <div>
          {t.faq.list.map(([question, answer], i) => (
            <div key={i} className={`ld-qa${open === i ? " is-open" : ""}`}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`ld-qa-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                  {question}<i aria-hidden="true" />
                </button>
              </h3>
              <div className="ld-qa-body" id={`ld-qa-${i}`}><p>{answer}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function LandingPage({ onLogin, onSignup, onOpenPage, language = "tr", onLanguageChange }) {
  const t = COPY[language] ?? COPY.tr
  const [menuOpen, setMenuOpen] = useState(false)
  const rootRef = useRef(null)
  const navRef = useRef(null)

  useEffect(() => {
    const onScroll = () => navRef.current?.classList.toggle("is-scrolled", window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    // İçerik her zaman görünür; gözlemci yalnızca giriş hareketini başlatır.
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add("is-in")
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.2 })
    rootRef.current.querySelectorAll("[data-rise]").forEach((node) => observer.observe(node))
    return () => {
      window.removeEventListener("scroll", onScroll)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event) => { if (event.key === "Escape") setMenuOpen(false) }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen])

  const close = (action) => () => { setMenuOpen(false); action?.() }

  return (
    <div className="ld" lang={language} ref={rootRef}>
      <header className={`ld-nav${menuOpen ? " is-open" : ""}`} ref={navRef}>
        <div className="ld-wrap">
          <a className="ld-logo" href="#top" aria-label="BudgetAssist"><img src={LOGO_DARK} alt="" /></a>
          <nav id="ld-menu" aria-label={t.nav.label}>
            <a href="#features" onClick={close()}>{t.nav.features}</a>
            <a href="#plans" onClick={close()}>{t.nav.plans}</a>
            <button type="button" onClick={close(() => onOpenPage("security"))}>{t.nav.security}</button>
            <button type="button" onClick={close(() => onOpenPage("contact"))}>{t.nav.contact}</button>
          </nav>
          <LanguageSwitch language={language} onChange={onLanguageChange} label={t.nav.lang} />
          <button type="button" className="ld-login" onClick={onLogin}>{t.nav.login}</button>
          <button type="button" className="ld-button is-small" onClick={onSignup}>{t.nav.signup}</button>
          <button type="button" className="ld-burger" aria-expanded={menuOpen} aria-controls="ld-menu" aria-label={menuOpen ? t.nav.close : t.nav.open} onClick={() => setMenuOpen((v) => !v)}><i /><i /></button>
        </div>
      </header>

      <main id="top">
        <section className="ld-hero">
          <div className="ld-wrap ld-hero-grid">
            <div className="ld-hero-text">
              <h1>{t.hero.title.map((line, i) => <span key={i}><span style={{ "--i": i }}>{line}</span></span>)}</h1>
              <p>{t.hero.text}</p>
              <div className="ld-actions">
                <button type="button" className="ld-button" onClick={onSignup}>{t.hero.cta}</button>
                <button type="button" className="ld-text-link" onClick={onLogin}>{t.nav.login}</button>
              </div>
              <p className="ld-small">{t.hero.note}</p>
            </div>
            <Receipt t={t} language={language} />
          </div>
        </section>

        <SortScene t={t} language={language} />
        <Modules t={t} language={language} />

        <section className="ld-monthly">
          <div className="ld-wrap">
            <div className="ld-monthly-head">
              <h2>{t.month.title}</h2>
              <p>{t.month.text}</p>
            </div>
            <MonthChart t={t} language={language} />
          </div>
        </section>

        <Plans t={t} onSignup={onSignup} />
        <Faq t={t} onOpenPage={onOpenPage} />

        <section className="ld-end" data-rise>
          <div className="ld-wrap">
            <h2>{t.end.title.map((line, i) => <span key={i}>{line}</span>)}</h2>
            <button type="button" className="ld-button" onClick={onSignup}>{t.end.cta}</button>
          </div>
          <div className="ld-end-roll" aria-hidden="true">
            {[t.receipt.income, ...ITEMS.slice(0, 6).map((item) => item[language]), t.receipt.left].map((line, i) => <div key={i}>{line}</div>)}
            <b>{t.end.thanks}</b>
          </div>
        </section>
      </main>

      <footer className="ld-footer">
        <div className="ld-wrap">
          <div className="ld-footer-brand">
            <span className="ld-logo"><img src={LOGO_LIGHT} alt="BudgetAssist" loading="lazy" /></span>
            <p>{t.footer.demo}</p>
          </div>
          <div>
            <strong>{t.footer.product}</strong>
            <a href="#features">{t.nav.features}</a>
            <a href="#plans">{t.nav.plans}</a>
            <button type="button" onClick={onSignup}>{t.nav.signup}</button>
          </div>
          <div>
            <strong>{t.footer.project}</strong>
            <button type="button" onClick={() => onOpenPage("contact")}>{t.footer.about}</button>
            <a href={PROJECT_REPOSITORY_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={PROJECT_README_URL} target="_blank" rel="noopener noreferrer">{t.footer.readme}</a>
            <a href={PROJECT_ISSUES_URL} target="_blank" rel="noopener noreferrer">{t.footer.issues}</a>
          </div>
          <div>
            <strong>{t.footer.info}</strong>
            <button type="button" onClick={() => onOpenPage("privacy")}>{t.footer.privacy}</button>
            <button type="button" onClick={() => onOpenPage("terms")}>{t.footer.terms}</button>
            <button type="button" onClick={() => onOpenPage("security")}>{t.nav.security}</button>
          </div>
          <small>{t.footer.rights}</small>
        </div>
      </footer>
    </div>
  )
}
