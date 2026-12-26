import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { LANGUAGE_OPTIONS } from "../../../constants/language"

const LOGO = "/assets/ba_logo_black.svg"
const BANDS = "main > section, .ld-info-more button, .ld-footer"

const isDark = (color) => {
  const [r, g, b] = color.match(/[\d.]+/g)?.map(Number) ?? [255, 255, 255]
  return r * 0.299 + g * 0.587 + b * 0.114 < 90
}

// Menü şeffaf görünür: altından geçen bölümlerin rengi, tam sınırlarıyla menüye
// boyanır. Gerçek şeffaflıkta kayan başlıklar menü yazılarının üstüne binerdi.
function paintNav(nav) {
  const box = nav.getBoundingClientRect()
  const middle = box.top + box.height / 2
  const layers = []
  let base = ""
  nav.parentElement.querySelectorAll(BANDS).forEach((band) => {
    const rect = band.getBoundingClientRect()
    if (rect.bottom <= box.top || rect.top >= box.bottom) return
    const style = getComputedStyle(band)
    // Alt bilginin yırtık kenarı önceki bölümün üstüne biner; düz kısmından başlat.
    const overlap = Math.max(0, -(parseFloat(style.marginTop) || 0))
    const top = Math.round(rect.top + overlap - box.top)
    const height = Math.round(rect.bottom - box.top) - top
    const color = /, 0\)$/.test(style.backgroundColor) ? "rgb(255, 255, 255)" : style.backgroundColor
    layers.unshift(`linear-gradient(${color}, ${color}) ${Math.round(rect.left - box.left)}px ${top}px / ${Math.ceil(rect.width)}px ${height}px no-repeat`)
    if (rect.top + overlap <= middle && rect.bottom > middle && (!base || rect.left <= box.left)) base = color
  })
  nav.style.background = layers.length ? `${layers.join(", ")}, var(--field)` : ""
  if (base) nav.style.setProperty("--nav", base)
  else nav.style.removeProperty("--nav")
  // Sınıf değil nitelik: className React'e ait, menü açılınca silinirdi.
  nav.toggleAttribute("data-dark", Boolean(base) && isDark(base))
}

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

  useLayoutEffect(() => {
    const nav = navRef.current
    let frame = 0
    const paint = () => { frame = 0; paintNav(nav) }
    const request = () => { if (!frame) frame = requestAnimationFrame(paint) }
    paint()
    const resize = new ResizeObserver(request)
    resize.observe(nav.parentElement)
    window.addEventListener("scroll", request, { passive: true })
    window.addEventListener("resize", request)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", request)
    }
  }, [page])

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
