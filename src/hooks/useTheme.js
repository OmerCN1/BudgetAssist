import { useState, useEffect } from "react"

// Eski "bf_theme" anahtarı seçim yapılmasa da "dark" yazıyordu; yeni tasarım açık temayla başlar.
const STORAGE_KEY = "ba_theme"

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || "light"
    } catch {
      return "light"
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {}
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"))

  return { theme, toggleTheme }
}
