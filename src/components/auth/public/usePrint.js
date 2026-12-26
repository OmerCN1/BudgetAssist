import { useEffect, useState } from "react"
import { prefersReducedMotion } from "../landing/data"

// Termal yazıcı gibi satır satır ilerleyen easing: her satırda kısa bir çekiş, sonra duraklama.
const easingFor = (lines) => `linear(0, ${Array.from({ length: lines }, (_, i) => {
  const value = ((i + 1) / lines).toFixed(4)
  return `${value} ${(((i + 0.45) / lines) * 100).toFixed(2)}%, ${value} ${(((i + 1) / lines) * 100).toFixed(2)}%`
}).join(", ")})`

// printKey her değiştiğinde kâğıdı yeniden basar; basım sürerken true döner.
export function usePrint(paperRef, printKey, { duration = 3000, lines = 22, delay = 0 } = {}) {
  const [printing, setPrinting] = useState(true)

  useEffect(() => {
    const paper = paperRef.current
    if (!paper?.animate || prefersReducedMotion()) {
      setPrinting(false)
      return
    }
    setPrinting(true)
    const frames = [{ transform: "translateY(-101%)" }, { transform: "translateY(0)" }]
    const timing = { duration, delay, fill: "backwards" }
    let animation
    try {
      animation = paper.animate(frames, { ...timing, easing: easingFor(lines) })
    } catch {
      animation = paper.animate(frames, { ...timing, easing: `steps(${lines})` })
    }
    animation.onfinish = () => setPrinting(false)
    return () => animation.cancel()
  }, [paperRef, printKey, duration, lines, delay])

  return printing
}
