import { useEffect, useRef, useState } from "react"
import { LANGUAGE_OPTIONS } from "../../../constants/language"

const LOGO = "/assets/ba_logo_black.svg"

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

// onSection verilirse (bilgi sayfaları) bölüm linkleri önce landing'e döner.
export default function PublicNav({ t, language, onLanguageChange, onLogin, onSignup, onOpenPage, onSection, page }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef(null)

  useEffect(() => {
    const onScroll = () => navRef.current?.classList.toggle("is-scrolled", window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event) => { if (event.key === "Escape") setMenuOpen(false) }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen])

  const goTo = (section) => (event) => {
    setMenuOpen(false)
    if (!onSection) return
    event.preventDefault()
    onSection(section)
  }
  const open = (id) => () => { setMenuOpen(false); onOpenPage(id) }

  return (
    <header className={`ld-nav${menuOpen ? " is-open" : ""}`} ref={navRef}>
      <div className="ld-wrap">
        <a className="ld-logo" href="#top" aria-label="BudgetAssist" onClick={goTo("top")}><img src={LOGO} alt="" /></a>
        <nav id="ld-menu" aria-label={t.nav.label}>
          <a href="#features" onClick={goTo("features")}>{t.nav.features}</a>
          <a href="#plans" onClick={goTo("plans")}>{t.nav.plans}</a>
          <button type="button" onClick={open("security")} aria-current={page === "security" ? "page" : undefined}>{t.nav.security}</button>
          <button type="button" onClick={open("contact")} aria-current={page === "contact" ? "page" : undefined}>{t.nav.contact}</button>
        </nav>
        <LanguageSwitch language={language} onChange={onLanguageChange} label={t.nav.lang} />
        <button type="button" className="ld-login" onClick={onLogin}>{t.nav.login}</button>
        <button type="button" className="ld-button is-small" onClick={onSignup}>{t.nav.signup}</button>
        <button type="button" className="ld-burger" aria-expanded={menuOpen} aria-controls="ld-menu" aria-label={menuOpen ? t.nav.close : t.nav.open} onClick={() => setMenuOpen((v) => !v)}><i /><i /></button>
      </div>
    </header>
  )
}
