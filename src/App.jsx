import { lazy, Suspense, useCallback, useState, useEffect } from "react"
import { getStoredLanguage, setStoredLanguage } from "./constants/language"
import { useTheme } from "./hooks/useTheme"
import PublicShell from "./components/auth/public/PublicShell"

const LandingPage = lazy(() => import("./components/auth/LandingPage"))
const PublicInfoPage = lazy(() => import("./components/auth/PublicInfoPage"))
const FullApp = lazy(() => import("./FullApp"))

const demoInUrl = () => new URLSearchParams(window.location.search).has("demo")

const initialMode = () => {
  if (demoInUrl()) return "demo"
  return window.location.pathname === "/admin" ? "full" : "landing"
}

export default function App() {
  const [mode, setMode] = useState(initialMode) // "landing" | "info" | "full" | "demo"
  const [demoReady, setDemoReady] = useState(false)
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
    if (demoInUrl()) return undefined
    const check = async () => {
      try {
        const { hasSupabaseConfig, supabase } = await import("./lib/supabase")
        if (!hasSupabaseConfig) return
        const { data } = await supabase.auth.getSession()
        if (data?.session && !demoInUrl()) setMode("full")
      } catch { /* ignore */ }
    }

    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(check, { timeout: 3000 })
      return () => cancelIdleCallback(id)
    }
    const t = setTimeout(check, 300)
    return () => clearTimeout(t)
  }, [])

  // Demo: sunucu yerine bellekteki örnek veriler. Adresteki ?demo ile de açılır.
  const openDemo = () => {
    window.history.replaceState(null, "", "/?demo")
    setMode("demo")
  }
  const exitDemo = useCallback(() => {
    window.history.replaceState(null, "", "/")
    setLandingSection("top")
    setMode("landing")
  }, [])

  useEffect(() => {
    if (mode !== "demo") return undefined
    let stop = null
    let cancelled = false
    import("./demo").then(({ startDemo, stopDemo }) => {
      if (cancelled) return
      startDemo({ onSignOut: exitDemo })
      stop = stopDemo
      setDemoReady(true)
    })
    return () => {
      cancelled = true
      stop?.()
      setDemoReady(false)
    }
  }, [mode, exitDemo])

  const openAuth = (mode) => { setAuthMode(mode); setMode("full") }
  const openLanding = (section = "top") => { setLandingSection(section); setMode("landing") }
  const openPage = (page) => { setInfoPage(page); setMode("info") }

  if (mode === "demo") {
    const shell = <PublicShell title="BudgetAssist" text={language === "en" ? "Preparing the demo." : "Demo hazırlanıyor."} />
    return demoReady ? (
      <Suspense fallback={shell}>
        <FullApp key="demo" onExitDemo={exitDemo} language={language} />
      </Suspense>
    ) : shell
  }

  if (mode === "full") {
    return (
      <Suspense fallback={<PublicShell title="BudgetAssist" text="Yükleniyor..." />}>
        <FullApp
          initialAuthMode={authMode}
          onBackLanding={() => openLanding()}
          onOpenPage={openPage}
          onDemo={openDemo}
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
        onDemo={openDemo}
        onOpenPage={openPage}
        language={language}
        onLanguageChange={changeLanguage}
        section={landingSection}
      />
    </Suspense>
  )
}
