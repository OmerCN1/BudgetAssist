import { useEffect, useRef } from "react"
import { CATEGORIES, ITEMS, money, prefersReducedMotion } from "./data"

const SLIPS = ITEMS.filter((item) => !item.rent).map((item) => ({ ...item, amount: item.amounts[0] }))
const TOTALS = CATEGORIES.map((cat) => SLIPS.filter((s) => s.cat === cat.id).reduce((sum, s) => sum + s.amount, 0))
const MAX_TOTAL = Math.max(...TOTALS)
const TOP_INDEX = TOTALS.indexOf(MAX_TOTAL)

// Sabit "rastgele" dağılım: x ve y sahneye oranlı, r derece.
const SCATTER = [
  [0.03, 0.10, -9], [0.44, 0.02, 6], [0.88, 0.14, -5], [0.23, 0.30, 11], [0.64, 0.26, -12],
  [0.98, 0.42, 8], [0.05, 0.50, 5], [0.42, 0.52, -7], [0.72, 0.56, 10], [0.20, 0.72, -4],
  [0.95, 0.74, -11], [0.52, 0.78, 4], [0.02, 0.88, 9], [0.76, 0.90, -3],
]

const clamp = (v) => Math.max(0, Math.min(1, v))
const ease = (v) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2)
const mix = (a, b, p) => a + (b - a) * p

export default function SortScene({ t, language }) {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const slipRefs = useRef([])

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const reduced = prefersReducedMotion()
    let frame = 0

    const draw = () => {
      frame = 0
      const width = stage.clientWidth
      const height = stage.clientHeight
      const rect = section.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      const progress = reduced || travel <= 0 ? 1 : clamp(-rect.top / travel)
      const gap = width < 640 ? 6 : 20
      const column = (width - gap * (CATEGORIES.length - 1)) / CATEGORIES.length
      const headroom = width < 640 ? 62 : 84
      const scale = (height - headroom) / MAX_TOTAL
      const slipWidth = Math.min(250, width * 0.5)
      const slipHeight = width < 640 ? 38 : 50
      const filled = CATEGORIES.map(() => 0)

      SLIPS.forEach((slip, index) => {
        const node = slipRefs.current[index]
        if (!node) return
        const col = CATEGORIES.findIndex((cat) => cat.id === slip.cat)
        const targetHeight = slip.amount * scale
        const targetY = height - filled[col] - targetHeight
        filled[col] += targetHeight

        const start = 0.06 + (index / SLIPS.length) * 0.46
        const p = ease(clamp((progress - start) / 0.32))
        const [sx, sy, rotation] = SCATTER[index]
        const drift = (1 - p) * progress * -40
        const x = mix(sx * (width - slipWidth), col * (column + gap), p)
        const y = mix(sy * (height - slipHeight), targetY, p) + drift - Math.sin(p * Math.PI) * 50
        node.style.width = `${mix(slipWidth, column, p)}px`
        node.style.height = `${mix(slipHeight, targetHeight - 3, p)}px`
        node.style.transform = `translate(${x}px, ${y}px) rotate(${rotation * (1 - p)}deg)`
        node.style.backgroundColor = `color-mix(in srgb, ${CATEGORIES[col].color} ${Math.round(p * 100)}%, #fff)`
        node.classList.toggle("is-placed", p > 0.6)
      })

      CATEGORIES.forEach((_, i) => {
        stage.style.setProperty(`--top-${i}`, `${height - TOTALS[i] * scale}px`)
      })
      stage.style.setProperty("--column", `${column}px`)
      stage.style.setProperty("--gap", `${gap}px`)
      section.classList.toggle("is-sorted", progress > 0.84)
    }

    const request = () => { if (!frame) frame = requestAnimationFrame(draw) }
    draw()
    const resize = new ResizeObserver(request)
    resize.observe(stage)
    window.addEventListener("scroll", request, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener("scroll", request)
    }
  }, [])

  return (
    <section className="ld-sort" ref={sectionRef}>
      <div className="ld-sort-pin">
        <div className="ld-wrap ld-sort-head">
          <h2>{t.sort.title}</h2>
          <p>{t.sort.text}</p>
        </div>
        <div className="ld-wrap ld-sort-body">
          <div className="ld-stage" ref={stageRef}>
            {SLIPS.map((slip, index) => (
              <div key={index} className="ld-slip" ref={(node) => { slipRefs.current[index] = node }}>
                <span>{slip[language]}</span>
                <b>{money(slip.amount, language)}</b>
              </div>
            ))}
            {CATEGORIES.map((cat, i) => (
              <div key={cat.id} className="ld-total" style={{ left: `calc(${i} * (var(--column) + var(--gap)))`, top: `var(--top-${i})`, transitionDelay: `${i * 60}ms` }}>
                {i === TOP_INDEX && <small>{t.sort.top}</small>}
                <b>{money(TOTALS[i], language)}</b>
              </div>
            ))}
          </div>
          <div className="ld-axis">
            {CATEGORIES.map((cat) => <span key={cat.id}>{cat[language]}</span>)}
          </div>
          <p className="ld-sort-foot">{t.sort.foot}</p>
        </div>
      </div>
    </section>
  )
}
