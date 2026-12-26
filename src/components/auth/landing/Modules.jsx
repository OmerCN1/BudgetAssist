import { useId, useLayoutEffect, useRef, useState } from "react"
import { CATEGORIES, ITEMS, money, spentIn } from "./data"

const m = (value, language) => money(value, language)
const L = (language, tr, en) => (language === "en" ? en : tr)

const Ledger = ({ l }) => (
  <div className="ldv-sheet">
    <div className="ldv-row is-in"><i>01</i><span>{L(l, "Maaş", "Salary")}</span><b>+{m(58000, l)}</b></div>
    {ITEMS.slice(0, 6).map((item, i) => (
      <div className="ldv-row" key={i} style={{ "--i": i + 1 }}><i>{String(item.day).padStart(2, "0")}</i><span>{item[l]}</span><b>−{m(item.amounts[0], l)}</b></div>
    ))}
  </div>
)

const Coach = ({ l }) => (
  <div className="ldv-chat">
    <p className="is-me">{L(l, "Bu ay nereden kısabilirim?", "Where can I cut back this month?")}</p>
    <p style={{ "--i": 5 }}>{L(l, "Abonelikleriniz ayda ₺2.260 tutuyor. En büyüğü spor salonu, ₺1.250.", "Your subscriptions come to ₺2,260 a month. The largest is the gym at ₺1,250.")}</p>
    <p style={{ "--i": 11 }}>{L(l, "Bırakırsanız yılda ₺15.000 cebinizde kalır.", "Drop it and you keep ₺15,000 a year.")}</p>
  </div>
)

const Reports = ({ l }) => {
  const totals = [0, 1, 2].map(spentIn)
  const max = Math.max(...totals)
  const names = l === "en" ? ["May", "June", "July"] : ["Mayıs", "Haziran", "Temmuz"]
  return (
    <div className="ldv-bars">
      {totals.map((total, month) => (
        <div key={month}>
          <b>{m(total, l)}</b>
          <div className="ldv-stack" style={{ height: `${(total / max) * 78}%`, "--i": month * 2 }}>
            {CATEGORIES.map((cat) => {
              const sum = ITEMS.filter((item) => item.cat === cat.id).reduce((acc, item) => acc + item.amounts[month], 0)
              return <i key={cat.id} style={{ flexGrow: sum, background: cat.color }} />
            })}
          </div>
          <span>{names[month]}</span>
        </div>
      ))}
    </div>
  )
}

const Cards = ({ l }) => (
  <div className="ldv-cards">
    {[["#ff5c3e", "4127", 14200, 40000, L(l, "Son ödeme 12 Mayıs", "Due May 12")], ["#0b2219", "8803", 6350, 25000, L(l, "Son ödeme 21 Mayıs", "Due May 21")]].map(([color, no, debt, limit, due], i) => (
      <div key={no} className={`ldv-card${i ? " is-dark" : ""}`} style={{ background: color, "--i": i * 2 }}>
        <div><svg viewBox="0 0 40 30" width="40" aria-hidden="true"><rect width="40" height="30" rx="5" fill="#ffd23f" /><path d="M0 10h13v10H0M40 10H27v10h13M13 0v30M27 0v30" fill="none" stroke="#0b2219" strokeWidth="1.4" /></svg><span>•••• {no}</span></div>
        <strong>{m(debt, l)}</strong>
        <u><i style={{ width: `${(debt / limit) * 100}%` }} /></u>
        <small><span>{L(l, "Limit", "Limit")} {m(limit, l)}</span><span>{due}</span></small>
      </div>
    ))}
  </div>
)

const Debts = ({ l }) => (
  <svg className="ldv-scale" viewBox="0 0 420 330" role="img" aria-label={L(l, "Borç 4.000 lira, alacak 1.500 lira", "Owed 4,000 lira, receivable 1,500 lira")}>
    <path d="M210 60V292M140 300h140" stroke="#0b2219" strokeWidth="12" strokeLinecap="round" />
    <g className="ldv-beam">
      <path d="M70 62H350" stroke="#0b2219" strokeWidth="10" strokeLinecap="round" />
      <g className="ldv-pan"><path d="M70 62 20 170M70 62l50 108" stroke="#0b2219" strokeWidth="3" /><path d="M8 170h124a62 40 0 0 1-124 0Z" fill="#0b2219" /><rect x="26" y="104" width="88" height="62" rx="5" fill="#fff" /><text x="70" y="128" textAnchor="middle">{L(l, "Borç", "I owe")}</text><text x="70" y="154" textAnchor="middle" className="is-big">{m(4000, l)}</text></g>
      <g className="ldv-pan is-right"><path d="M350 62l-50 108M350 62l50 108" stroke="#0b2219" strokeWidth="3" /><path d="M288 170h124a62 40 0 0 1-124 0Z" fill="#0b2219" /><rect x="306" y="118" width="88" height="48" rx="5" fill="#45d69b" /><text x="350" y="136" textAnchor="middle">{L(l, "Alacak", "Owed to me")}</text><text x="350" y="159" textAnchor="middle" className="is-big">{m(1500, l)}</text></g>
    </g>
    <circle cx="210" cy="60" r="13" fill="#ff5c3e" stroke="#0b2219" strokeWidth="6" />
  </svg>
)

const Calendar = ({ l }) => {
  const marks = { 1: ["#cbb8ff", L(l, "Kira", "Rent")], 5: ["#fff", L(l, "Dizi", "TV")], 10: ["#fff", L(l, "Spor", "Gym")], 15: ["#cbb8ff", L(l, "Net", "Web")], 17: ["#fff", L(l, "Bulut", "Cloud")], 22: ["#cbb8ff", L(l, "Gaz", "Gas")] }
  return (
    <div className="ldv-cal">
      {(l === "en" ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] : ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"]).map((d) => <b key={d}>{d}</b>)}
      {/* 1 Mayıs 2026 cuma */}
      {Array.from({ length: 35 }, (_, i) => {
        const day = i - 3
        const mark = marks[day]
        return <span key={i} className={day < 1 ? "is-empty" : ""}>{day > 0 && day}{mark && <em style={{ background: mark[0], "--i": day / 2 }}>{mark[1]}</em>}</span>
      })}
    </div>
  )
}

const Goal = ({ l }) => {
  const clip = useId()
  return (
  <svg className="ldv-jar" viewBox="0 0 420 340" role="img" aria-label={L(l, "Tatil hedefi yüzde 68 tamamlandı", "Holiday goal 68 percent complete")}>
    <defs><clipPath id={clip}><path d="M92 78h136c0 22 34 26 34 66v126c0 26-16 42-42 42H100c-26 0-42-16-42-42V144c0-40 34-44 34-66Z" /></clipPath></defs>
    <g clipPath={`url(#${clip})`}>
      <rect x="50" y="70" width="220" height="250" fill="#fff" />
      <g className="ldv-fill"><path d="M-60 158q27-14 55 0t55 0 55 0 55 0 55 0 55 0 55 0v170H-60Z" fill="#45d69b" /></g>
    </g>
    <path d="M92 78h136c0 22 34 26 34 66v126c0 26-16 42-42 42H100c-26 0-42-16-42-42V144c0-40 34-44 34-66Z" fill="none" stroke="#0b2219" strokeWidth="9" />
    <rect x="80" y="50" width="160" height="30" rx="7" fill="#0b2219" />
    <circle className="ldv-coin" cx="160" cy="16" r="15" fill="#ffd23f" stroke="#0b2219" strokeWidth="5" />
    <text x="160" y="248" textAnchor="middle" className="is-huge">{L(l, "%68", "68%")}</text>
    <text x="288" y="170" className="is-big">{L(l, "Tatil", "Holiday")}</text>
    <text x="288" y="196">{m(20400, l)}</text>
    <text x="288" y="218">/ {m(30000, l)}</text>
  </svg>
  )
}

const Scan = ({ l }) => (
  <div className="ldv-scan">
    <div className="ldv-photo">
      <b>{L(l, "Köşe Market", "Corner Shop")}</b>
      <span>12.05</span>
      {["62%", "78%", "54%", "70%"].map((w, i) => <i key={i} style={{ width: w }} />)}
      <strong>{m(1860, l)}</strong>
      <u />
    </div>
    <dl>
      {[[L(l, "Mağaza", "Shop"), L(l, "Köşe Market", "Corner Shop")], [L(l, "Tutar", "Amount"), m(1860, l)], [L(l, "Tarih", "Date"), L(l, "12 Mayıs", "May 12")], [L(l, "Kategori", "Category"), L(l, "Market", "Groceries")]].map(([k, v], i) => (
        <div key={k} style={{ "--i": i * 3 + 4 }}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  </div>
)

const VIEWS = [
  [Ledger, "#45d69b"], [Coach, "#cbb8ff"], [Reports, "#0b2219"], [Cards, "#ffd23f"],
  [Debts, "#ff8f78"], [Calendar, "#45d69b"], [Goal, "#cbb8ff"], [Scan, "#ffd23f"],
]

export default function Modules({ t, language }) {
  const [active, setActive] = useState(0)
  const anchorRef = useRef(null)

  const open = (index, button) => {
    anchorRef.current = { button, top: button.getBoundingClientRect().top }
    setActive(index)
  }

  // Dar ekranda üstteki panel kapanınca dokunulan başlık yerinden kaymasın.
  useLayoutEffect(() => {
    const anchor = anchorRef.current
    anchorRef.current = null
    if (!anchor || !window.matchMedia("(max-width: 860px)").matches) return
    window.scrollBy({ top: anchor.button.getBoundingClientRect().top - anchor.top, behavior: "instant" })
  }, [active])

  return (
    <section className="ld-modules" id="features">
      <div className="ld-wrap">
        <h2>{t.modules.title}</h2>
        <div className="ld-modules-grid">
          <ul>
            {t.modules.list.map(([name, text], i) => {
              const [View, color] = VIEWS[i]
              const isActive = active === i
              return (
                <li key={i} className={isActive ? "is-active" : ""}>
                  <button
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={`ld-module-${i}`}
                    onClick={(event) => open(i, event.currentTarget)}
                  >
                    {name}
                  </button>
                  <div className="ld-module-body" id={`ld-module-${i}`} inert={isActive ? undefined : ""}>
                    <div>
                      <p>{text}</p>
                      <div className="ld-module-view is-inline" style={{ background: color }}>{isActive && <View l={language} />}</div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="ld-module-pane" aria-hidden="true">
            <div className="ld-module-view" key={active} style={{ background: VIEWS[active][1] }}>
              {(() => { const View = VIEWS[active][0]; return <View l={language} /> })()}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
