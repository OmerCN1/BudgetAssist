import { lazy, Suspense, useState, useEffect } from "react"
import { getStoredLanguage, setStoredLanguage } from "./constants/language"
import { useTheme } from "./hooks/useTheme"
import PublicShell from "./components/auth/public/PublicShell"

const LandingPage = lazy(() => import("./components/auth/LandingPage"))
const PublicInfoPage = lazy(() => import("./components/auth/PublicInfoPage"))
const FullApp = lazy(() => import("./FullApp"))

export default function App() {
  const [mode, setMode] = useState(() => window.location.pathname === "/admin" ? "full" : "landing") // "landing" | "info" | "full"
  const [infoPage, setInfoPage] = useState("")
  const [landingSection, setLandingSection] = useState("")
  const [authMode, setAuthMode] = useState("login")
  const [language, setLanguage] = useState(getStoredLanguage)
  useTheme() // kayıtlı temayı <html data-theme> üzerine uygular

  const changeLanguage = (nextLanguage) => {
    setLanguage(nextLanguage)
    setStoredLanguage(nextLanguage)
  }

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  // Deferred session check — load Supabase only after the page is idle
  useEffect(() => {
    const check = async () => {
      try {
        const { hasSupabaseConfig, supabase } = await import("./lib/supabase")
        if (!hasSupabaseConfig) return
        const { data } = await supabase.auth.getSession()
        if (data?.session) setMode("full")
      } catch { /* ignore */ }
    }

    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(check, { timeout: 3000 })
      return () => cancelIdleCallback(id)
    }
    const t = setTimeout(check, 300)
    return () => clearTimeout(t)
  }, [])

  const openAuth = (mode) => { setAuthMode(mode); setMode("full") }
  const openLanding = (section = "top") => { setLandingSection(section); setMode("landing") }
  const openPage = (page) => { setInfoPage(page); setMode("info") }

  if (mode === "full") {
    return (
      <Suspense fallback={<PublicShell title="BudgetAssist" text="Yükleniyor..." />}>
        <FullApp
          initialAuthMode={authMode}
          onBackLanding={() => openLanding()}
          onOpenPage={openPage}
          language={language}
        />
      </Suspense>
    )
  }

  if (mode === "info") {
    return (
      <Suspense fallback={<PublicShell title="Sayfa yükleniyor" text="Bilgi sayfası hazırlanıyor." />}>
        <PublicInfoPage
          page={infoPage}
          onBackLanding={openLanding}
          onLogin={() => openAuth("login")}
          onSignup={() => openAuth("signup")}
          onOpenPage={openPage}
          language={language}
          onLanguageChange={changeLanguage}
        />
      </Suspense>
    )
  }

  return (
    <Suspense fallback={<PublicShell title="BudgetAssist" text="Ana sayfa hazırlanıyor." />}>
      <LandingPage
        onLogin={() => openAuth("login")}
        onSignup={() => openAuth("signup")}
        onOpenPage={openPage}
        language={language}
        onLanguageChange={changeLanguage}
        section={landingSection}
      />
    </Suspense>
  )
}
