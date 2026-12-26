import Barcode from "./Barcode"
import { ITEMS, MONTHS, money } from "../landing/data"

const ROWS = ITEMS.slice(0, 7)
const TOTAL = ROWS.reduce((sum, item) => sum + item.amounts[0], 0)
const WRONG_TOTAL = TOTAL + 900

// Aynı fiş, her sayfada başka bir müdahale: karalama, damga, kilit ya da düzeltme.
export default function InfoReceipt({ page, t, language }) {
  return (
    <div className="ld-info-receipt" aria-hidden="true">
      <div className="ld-paper">
        <div className="ld-paper-head">
          <b>{MONTHS[0][language]}</b>
          <span>{t.receipt.title}</span>
        </div>
        <hr />
        {ROWS.map((item, i) => (
          <div key={i} className="ld-line" style={{ "--i": i }}>
            <span><i>{String(item.day).padStart(2, "0")}</i><s>{item[language]}</s></span>
            <span><s>{money(item.amounts[0], language)}</s></span>
          </div>
        ))}
        <hr />
        <div className="ld-line is-total">
          <span>{language === "en" ? "Total" : "Toplam"}</span>
          <span>
            {money(page === "contact" ? WRONG_TOTAL : TOTAL, language)}
            {page === "contact" && (
              <>
                <svg className="ld-pen" viewBox="0 0 100 40" preserveAspectRatio="none"><path pathLength="1" d="M2 26C30 8 62 30 98 10" /></svg>
                <em>{money(TOTAL, language)}</em>
              </>
            )}
          </span>
        </div>
        <Barcode />
      </div>
      {page === "terms" && <div className="ld-stamp">{language === "en" ? "Sample" : "Örnektir"}</div>}
      {page === "security" && (
        <svg className="ld-lock" viewBox="0 0 200 230">
          <path className="ld-shackle" d="M52 112V68a48 48 0 0 1 96 0v44" fill="none" stroke="#0b2219" strokeWidth="22" />
          <rect x="18" y="104" width="164" height="118" rx="16" fill="#ff5c3e" />
          <path d="M18 186h164v20a16 16 0 0 1-16 16H34a16 16 0 0 1-16-16Z" fill="#0b2219" opacity=".16" />
          <circle cx="100" cy="150" r="14" fill="#0b2219" /><path d="M94 154h12l5 34H89Z" fill="#0b2219" />
        </svg>
      )}
    </div>
  )
}
