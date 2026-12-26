import { useEffect, useRef, useState } from "react"
import { ITEMS, SALARY, money, prefersReducedMotion } from "./data"

const DAYS = 31
const SPENT_BY_DAY = Array.from({ length: DAYS + 1 }, (_, day) =>
  ITEMS.filter((item) => item.day === day).reduce((sum, item) => sum + item.amounts[0], 0))
const BALANCE = SPENT_BY_DAY.map((_, day) =>
  SALARY - SPENT_BY_DAY.slice(0, day + 1).reduce((sum, value) => sum + value, 0))

const W = 1000
const H = 360
const x = (day) => ((day - 1) / DAYS) * W
const y = (value) => H - (value / SALARY) * H

const LINE = BALANCE.slice(1).reduce((path, value, i) => {
  const day = i + 1
  return `${path} V${y(value).toFixed(1)} H${x(day + 1).toFixed(1)}`
}, `M0 ${y(SALARY)}`)
const AREA = `${LINE} V${H} H0 Z`

export default function MonthChart({ t, language }) {
  const [day, setDay] = useState(DAYS)
  const rootRef = useRef(null)
  const playRef = useRef(0)

  // Bölüm görünür olunca ay bir kez baştan sona oynar.
  useEffect(() => {
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = (now) => {
        const p = Math.min((now - start) / 2800, 1)
        setDay(Math.max(1, Math.round(p * DAYS)))
        if (p < 1) playRef.current = requestAnimationFrame(tick)
      }
      playRef.current = requestAnimationFrame(tick)
    }, { threshold: 0.45 })
    observer.observe(rootRef.current)
    return () => { observer.disconnect(); cancelAnimationFrame(playRef.current) }
  }, [])

  const change = (event) => {
    cancelAnimationFrame(playRef.current)
    setDay(Number(event.target.value))
  }

  const today = ITEMS.filter((item) => item.day === day)
  const edge = (day / DAYS) * 100

  return (
    <div className="ld-month" ref={rootRef}>
      <div className="ld-month-read" aria-live="off">
        <div>
          <span>{t.month.left}</span>
          <strong>{money(BALANCE[day], language)}</strong>
        </div>
        <div className="ld-month-day">
          <b>{t.month.day(day)}</b>
          <span>
            {day === 1 && `${t.month.salary}, `}
            {today.length ? today.map((item) => `${item[language]} −${money(item.amounts[0], language)}`).join(", ") : t.month.quiet}
          </span>
        </div>
      </div>
      <div className="ld-month-plot">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="ld-month-ghost" d={LINE} vectorEffect="non-scaling-stroke" />
          <g style={{ clipPath: `inset(-10px ${100 - edge}% -10px 0)` }}>
            <path className="ld-month-area" d={AREA} />
            <path className="ld-month-line" d={LINE} vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
        <div className="ld-month-head" style={{ left: `${edge}%`, "--y": `${(y(BALANCE[day]) / H) * 100}%` }} aria-hidden="true"><i /></div>
        <input type="range" min="1" max={DAYS} value={day} onChange={change} aria-label={t.month.slider} aria-valuetext={`${t.month.day(day)}, ${money(BALANCE[day], language)}`} />
      </div>
      <div className="ld-month-ticks" aria-hidden="true">
        {Array.from({ length: DAYS }, (_, i) => (
          <span key={i} className={`${SPENT_BY_DAY[i + 1] ? "has-spend" : ""}${i + 1 === day ? " is-now" : ""}`}>{i + 1}</span>
        ))}
      </div>
    </div>
  )
}
