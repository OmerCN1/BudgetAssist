import { useEffect, useRef, useState } from "react"
import { ITEMS, MONTHS, SALARY, money, spentIn, prefersReducedMotion } from "./data"

// Termal yazıcı gibi satır satır ilerleyen easing: her satırda kısa bir çekiş, sonra duraklama.
const LINES = 22
const PRINT_EASING = `linear(0, ${Array.from({ length: LINES }, (_, i) => {
  const value = ((i + 1) / LINES).toFixed(4)
  return `${value} ${(((i + 0.45) / LINES) * 100).toFixed(2)}%, ${value} ${(((i + 1) / LINES) * 100).toFixed(2)}%`
}).join(", ")})`

const Barcode = () => (
  <svg className="ld-barcode" viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 50 }, (_, i) => (
      <rect key={i} x={i * 4} width={[1, 2.6, 1.6, 3][(i * 7 + (i % 5)) % 4]} height="34" />
    ))}
  </svg>
)

export default function Receipt({ t, language }) {
  const [month, setMonth] = useState(0)
  const [printing, setPrinting] = useState(true)
  const paperRef = useRef(null)
  const swingRef = useRef(null)
  const spent = spentIn(month)

  useEffect(() => {
    const paper = paperRef.current
    if (!paper?.animate || prefersReducedMotion()) {
      setPrinting(false)
      return
    }
    setPrinting(true)
    const frames = [{ transform: "translateY(-101%)" }, { transform: "translateY(0)" }]
    const timing = { duration: 3000, delay: month === 0 ? 250 : 0, fill: "backwards" }
    let animation
    try {
      animation = paper.animate(frames, { ...timing, easing: PRINT_EASING })
    } catch {
      animation = paper.animate(frames, { ...timing, easing: `steps(${LINES})` })
    }
    animation.onfinish = () => setPrinting(false)
    return () => animation.cancel()
  }, [month])

  // Kağıt, kaydırma hızına göre hafifçe sallanır.
  useEffect(() => {
    if (prefersReducedMotion()) return
    let frame = 0
    let angle = 0
    let velocity = 0
    let lastY = window.scrollY
    const tick = () => {
      velocity += -angle * 0.035
      velocity *= 0.93
      angle += velocity
      if (swingRef.current) swingRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`
      frame = Math.abs(angle) + Math.abs(velocity) > 0.01 ? requestAnimationFrame(tick) : 0
    }
    const push = (amount) => {
      velocity = Math.max(-0.5, Math.min(0.5, velocity + amount))
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      push((window.scrollY - lastY) * 0.002)
      lastY = window.scrollY
    }
    const onMove = (event) => {
      if (event.pointerType === "mouse") push(event.movementX * 0.0025)
    }
    const node = swingRef.current
    window.addEventListener("scroll", onScroll, { passive: true })
    node?.addEventListener("pointermove", onMove)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      node?.removeEventListener("pointermove", onMove)
    }
  }, [])

  return (
    <div className={`ld-printer${printing ? " is-printing" : ""}`}>
      <div className="ld-printer-body">
        <span className="ld-printer-led" aria-hidden="true" />
        <button type="button" onClick={() => setMonth((m) => (m + 1) % MONTHS.length)} disabled={printing}>
          {t.receipt.again}
        </button>
        <span className="ld-printer-slot" aria-hidden="true" />
      </div>
      <div className="ld-paper-clip">
        <div ref={swingRef} className="ld-paper-swing">
          <div ref={paperRef} className="ld-paper" role="img" aria-label={`${t.receipt.aria}: ${MONTHS[month][language]}, ${t.receipt.spent} ${money(spent, language)}, ${t.receipt.left} ${money(SALARY - spent, language)}`}>
            <div className="ld-paper-head">
              <b>{MONTHS[month][language]}</b>
              <span>{t.receipt.title}<br />{ITEMS.length} {t.receipt.items}</span>
            </div>
            <div className="ld-line is-income"><span>{t.receipt.income}</span><span>+{money(SALARY, language)}</span></div>
            <hr />
            {ITEMS.map((item, index) => (
              <div key={index} className={`ld-line${item.marked ? " is-marked" : ""}`}>
                <span><i>{String(item.day).padStart(2, "0")}</i>{item[language]}</span>
                <span>{money(item.amounts[month], language)}</span>
                {item.marked && (
                  <>
                    <svg className="ld-pen" viewBox="0 0 300 48" preserveAspectRatio="none" aria-hidden="true">
                      <path pathLength="1" d="M36 9C96 1 226 0 278 11c26 7 20 25-22 31C190 50 70 49 24 38-4 30 4 13 62 6c40-4 96-4 138-1" />
                    </svg>
                    <em>{t.receipt.mark}</em>
                  </>
                )}
              </div>
            ))}
            <hr />
            <div className="ld-line"><span>{t.receipt.spent}</span><span>{money(spent, language)}</span></div>
            <div className="ld-line is-total"><span>{t.receipt.left}</span><span>{money(SALARY - spent, language)}</span></div>
            <Barcode />
          </div>
        </div>
      </div>
    </div>
  )
}
