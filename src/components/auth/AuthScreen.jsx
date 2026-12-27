import { useEffect, useRef, useState } from "react"
import { supabase } from "../../lib/supabase"
import { prefersReducedMotion } from "./landing/data"
import Barcode from "./public/Barcode"
import { usePrint } from "./public/usePrint"
import "./public/base.css"
import "./public/auth.css"

const LOGO = "/assets/ba_logo_black.svg"

const IconEye = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" />
  </svg>
)

const IconEyeOff = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" y1="2" x2="22" y2="22" />
  </svg>
)

const IconGoogle = () => (
  <svg width="18" height="18" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
)

const IconApple = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.4c1.36.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.32 2.99-2.53 4zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </svg>
)

const SOCIAL_PROVIDERS = [
  { id: "google", label: "Google", Icon: IconGoogle },
  { id: "apple", label: "Apple", Icon: IconApple },
]

const AUTH_TEXT = {
  tr: {
    home: "Ana sayfaya dön",
    panelBadge: "Eğitim amaçlı demodur. Yalnızca test verileri kullanın.",
    loginTitle: ["Tekrar", "hoş geldiniz."],
    signupTitle: ["Yeni ay,", "yeni fiş."],
    loginSub: "Fişiniz kaldığı yerde duruyor. Giriş yapıp devam edin.",
    signupSub: "Ücretsiz hesabınızı açın, ilk satırı yazın.",
    login: "Giriş Yap",
    signup: "Kayıt Ol",
    fullName: "Ad Soyad",
    email: "E-posta Adresi",
    password: "Şifre",
    hidePassword: "Şifreyi gizle",
    showPassword: "Şifreyi göster",
    forgotPassword: "Şifremi Unuttum",
    forgotMessage: "Şifre sıfırlama için Supabase e-posta ayarlarını etkinleştirin.",
    submitSignup: "Ücretsiz Kayıt Ol",
    divider: "veya şununla devam et",
    socialDisabled: "girişi bu kurulumda etkin değil.",
    hasAccount: "Zaten hesabınız var mı?",
    noAccount: "Hesabınız yok mu?",
    demo: "Hesap açmadan demoyu gezin",
    privacy: "Gizlilik",
    terms: "Kullanım Koşulları",
    security: "Güvenlik",
    configWarning: "Supabase bağlantısı eksik.",
    configWarningAction: "dosyasına",
    and: "ve",
    configWarningValues: "değerlerini ekleyin.",
    signupPending: "Kayıt alındı. E-posta onayı açıksa gelen kutunuzu kontrol edin.",
    signupSuccess: "Hesabınız oluşturuldu.",
    loginSuccess: "Giriş başarılı.",
    rateLimit: "Supabase e-posta gönderim limiti doldu. Biraz bekleyip tekrar deneyin.",
    invalidEmail: "E-posta adresi geçersiz görünüyor. Boşluk olmadığından emin olun.",
    invalidCredentials: "Geçersiz e-posta veya şifre. Lütfen bilgilerinizi kontrol edin.",
    passwordLabels: ["Çok zayıf", "Zayıf", "Orta", "Güçlü", "Çok güçlü"],
  },
  en: {
    home: "Back to home",
    panelBadge: "This is an educational demo. Use synthetic test data only.",
    loginTitle: ["Welcome", "back."],
    signupTitle: ["New month,", "new receipt."],
    loginSub: "Your receipt is where you left it. Log in to carry on.",
    signupSub: "Open a free account and write the first line.",
    login: "Log In",
    signup: "Sign Up",
    fullName: "Full Name",
    email: "Email Address",
    password: "Password",
    hidePassword: "Hide password",
    showPassword: "Show password",
    forgotPassword: "Forgot Password",
    forgotMessage: "Enable Supabase email settings for password reset.",
    submitSignup: "Sign Up Free",
    divider: "or continue with",
    socialDisabled: "sign-in is not enabled in this setup.",
    hasAccount: "Already have an account?",
    noAccount: "Do not have an account?",
    demo: "Try the demo without an account",
    privacy: "Privacy",
    terms: "Terms of Use",
    security: "Security",
    configWarning: "Supabase connection is missing.",
    configWarningAction: "Add",
    and: "and",
    configWarningValues: "to your file.",
    signupPending: "Registration received. If email confirmation is enabled, please check your inbox.",
    signupSuccess: "Your account has been created.",
    loginSuccess: "Login successful.",
    rateLimit: "Supabase email rate limit has been reached. Please wait a bit and try again.",
    invalidEmail: "The email address looks invalid. Make sure it does not contain spaces.",
    invalidCredentials: "Invalid email or password. Please check your details.",
    passwordLabels: ["Very weak", "Weak", "Medium", "Strong", "Very strong"],
  },
}

function getAuthErrorMessage(authError, labels) {
  const msg = authError.message.toLowerCase()
  if (msg.includes("rate limit"))
    return labels.rateLimit
  if (msg.includes("email address") && msg.includes("is invalid"))
    return labels.invalidEmail
  if (msg.includes("invalid login credentials") || msg.includes("invalid credentials"))
    return labels.invalidCredentials
  return authError.message
}

export default function AuthScreen({ isConfigured, initialMode = "login", onBackLanding, onOpenPage, onDemo, language = "tr" }) {
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const paperRef = useRef(null)
  const retractRef = useRef(null)
  const printing = usePrint(paperRef, mode, { duration: 1100, lines: 12 })

  const isSignup = mode === "signup"
  const copy = AUTH_TEXT[language] || AUTH_TEXT.tr

  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
    return () => retractRef.current?.cancel()
  }, [])

  // Kâğıt yazıcıya geri çekilir, sonra yeni form basılır.
  const switchMode = (newMode) => {
    if (newMode === mode || retractRef.current) return
    setError("")
    setMessage("")
    const paper = paperRef.current
    if (!paper?.animate || prefersReducedMotion()) {
      setMode(newMode)
      return
    }
    const retract = paper.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-101%)" }],
      { duration: 260, easing: "cubic-bezier(.6, 0, .9, .4)", fill: "forwards" },
    )
    retractRef.current = retract
    retract.onfinish = () => {
      setMode(newMode)
      requestAnimationFrame(() => {
        retract.cancel()
        retractRef.current = null
      })
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError("")
    setMessage("")

    const cleanEmail = email.trim().toLowerCase()
    const cleanDisplayName = displayName.trim()

    const authCall = isSignup
      ? supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { display_name: cleanDisplayName } },
        })
      : supabase.auth.signInWithPassword({ email: cleanEmail, password })

    const { data, error: authError } = await authCall

    setLoading(false)

    if (authError) {
      setError(getAuthErrorMessage(authError, copy))
      return
    }

    if (isSignup && !data.session) {
      setMessage(copy.signupPending)
      return
    }

    setMessage(isSignup ? copy.signupSuccess : copy.loginSuccess)
  }

  const field = (id, label, input) => (
    <div className="ld-field">
      <label htmlFor={id}>{label}</label>
      {input}
    </div>
  )

  return (
    <div className={`ld ld-auth${isSignup ? " is-signup" : ""}`} lang={language}>
      <div className="ld-wrap">
        <div className="ld-auth-side">
          <button type="button" className="ld-logo" onClick={onBackLanding} aria-label={`BudgetAssist, ${copy.home}`}><img src={LOGO} alt="" /></button>
          <div className="ld-auth-title">
            <h1 key={mode}>{(isSignup ? copy.signupTitle : copy.loginTitle).map((line, i) => <span key={i}><span style={{ "--i": i }}>{line}</span></span>)}</h1>
            <p>{isSignup ? copy.signupSub : copy.loginSub}</p>
          </div>
          <div className="ld-auth-foot">
            <p>{copy.panelBadge}</p>
            <div>
              <button type="button" onClick={onBackLanding}>{copy.home}</button>
              <button type="button" onClick={() => onOpenPage("privacy")}>{copy.privacy}</button>
              <button type="button" onClick={() => onOpenPage("terms")}>{copy.terms}</button>
              <button type="button" onClick={() => onOpenPage("security")}>{copy.security}</button>
            </div>
          </div>
        </div>

        <main className={`ld-printer${printing ? " is-printing" : ""}`}>
          <div className="ld-printer-body">
            <span className="ld-printer-led" aria-hidden="true" />
            <div className="ld-auth-modes" role="group" aria-label={`${copy.login}, ${copy.signup}`}>
              <button type="button" aria-pressed={!isSignup} onClick={() => switchMode("login")}>{copy.login}</button>
              <button type="button" aria-pressed={isSignup} onClick={() => switchMode("signup")}>{copy.signup}</button>
            </div>
            <span className="ld-printer-slot" aria-hidden="true" />
          </div>
          <div className="ld-paper-clip">
            <div className="ld-paper" ref={paperRef}>
              {!isConfigured ? (
                <p className="ld-note">
                  {copy.configWarning} <code>.env.local</code> {copy.configWarningAction}{" "}
                  <code>VITE_SUPABASE_URL</code> {copy.and} <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>{" "}
                  {copy.configWarningValues}
                </p>
              ) : (
                <form onSubmit={submit} noValidate>
                  {isSignup && field("displayName", copy.fullName,
                    <input type="text" id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="name" />)}

                  {field("email", copy.email,
                    <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />)}

                  {field("password", copy.password,
                    <>
                      <input type={showPassword ? "text" : "password"} id="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required autoComplete={isSignup ? "new-password" : "current-password"} />
                      <button type="button" className="ld-eye" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? copy.hidePassword : copy.showPassword}>
                        {showPassword ? <IconEyeOff /> : <IconEye />}
                      </button>
                    </>)}

                  {isSignup
                    ? password.length > 0 && <PasswordStrength password={password} labels={copy.passwordLabels} />
                    : <button type="button" className="ld-forgot" onClick={() => setMessage(copy.forgotMessage)}>{copy.forgotPassword}</button>}

                  <div aria-live="polite">
                    {error && <p className="ld-note auth2-alert-error">{error}</p>}
                    {message && <p className="ld-note is-ok">{message}</p>}
                  </div>

                  <button type="submit" className="ld-button" disabled={loading} aria-busy={loading}>
                    {isSignup ? copy.submitSignup : copy.login}
                  </button>

                  <div className="ld-or"><span>{copy.divider}</span></div>
                  <div className="ld-social">
                    {SOCIAL_PROVIDERS.map(({ id, label, Icon }) => (
                      <button key={id} type="button" onClick={() => setError(`${label} ${copy.socialDisabled}`)}><Icon />{label}</button>
                    ))}
                  </div>

                  <p className="ld-switch">
                    {isSignup ? copy.hasAccount : copy.noAccount}{" "}
                    <button type="button" onClick={() => switchMode(isSignup ? "login" : "signup")}>{isSignup ? copy.login : copy.signup}</button>
                  </p>
                </form>
              )}
              {onDemo && <p className="ld-switch"><button type="button" onClick={onDemo}>{copy.demo}</button></p>}
              <Barcode />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function PasswordStrength({ password, labels }) {
  const score = [password.length >= 8, /[A-Z]/.test(password), /[0-9]/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length
  return (
    <div className="ld-strength" data-score={score}>
      {[0, 1, 2, 3].map((i) => <i key={i} className={i < score ? "is-on" : ""} />)}
      <span>{labels[score]}</span>
    </div>
  )
}
