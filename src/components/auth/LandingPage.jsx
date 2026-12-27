import { useEffect, useRef, useState } from "react"
import { COPY } from "./landing/copy"
import { ITEMS } from "./landing/data"
import Receipt from "./landing/Receipt"
import SortScene from "./landing/SortScene"
import Modules from "./landing/Modules"
import MonthChart from "./landing/MonthChart"
import PublicNav from "./public/PublicNav"
import PublicFooter from "./public/PublicFooter"
import "./public/base.css"
import "./landing/landing.css"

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

export default function LandingPage({ onLogin, onSignup, onDemo, onOpenPage, language = "tr", onLanguageChange, section }) {
  const t = COPY[language] ?? COPY.tr
  const rootRef = useRef(null)

  useEffect(() => {
    // İçerik her zaman görünür; gözlemci yalnızca giriş hareketini başlatır.
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add("is-in")
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.2 })
    rootRef.current.querySelectorAll("[data-rise]").forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  // Bilgi sayfasından "Planlar" gibi bir bölüme dönüldüğünde oraya in.
  useEffect(() => {
    if (section) document.getElementById(section)?.scrollIntoView({ behavior: "instant" })
  }, [section])

  return (
    <div className="ld" lang={language} ref={rootRef}>
      <PublicNav t={t} language={language} onLanguageChange={onLanguageChange} onLogin={onLogin} onSignup={onSignup} onOpenPage={onOpenPage} />

      <main id="top">
        <section className="ld-hero">
          <div className="ld-wrap ld-hero-grid">
            <div className="ld-hero-text">
              <h1>{t.hero.title.map((line, i) => <span key={i}><span style={{ "--i": i }}>{line}</span></span>)}</h1>
              <p>{t.hero.text}</p>
              <div className="ld-actions">
                <button type="button" className="ld-button" onClick={onDemo}>{t.hero.demo}</button>
                <button type="button" className="ld-text-link" onClick={onSignup}>{t.hero.cta}</button>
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
            {[t.receipt.income, ...ITEMS.slice(0, 8).map((item) => item[language])].map((line, i) => <div key={i}>{line}</div>)}
            <b>{t.receipt.left}</b>
          </div>
        </section>
      </main>

      <PublicFooter t={t} onSignup={onSignup} onOpenPage={onOpenPage} />
    </div>
  )
}
