import { FONT_BODY } from "../constants/theme"

const TEXT = {
  tr: { note: "Demo: rakamlar örnek, değişiklikler kaydedilmez.", exit: "Demodan çık" },
  en: { note: "Demo: sample figures, nothing is saved. The app itself is in Turkish.", exit: "Leave the demo" },
}

export default function DemoBar({ language, onExit }) {
  const text = TEXT[language] || TEXT.tr
  return (
    <div role="note" lang={language} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px", marginBottom: 16, padding: "6px 8px 6px 16px", borderRadius: 8, background: "#45d69b", color: "#0b2219", fontFamily: FONT_BODY, fontSize: 15, fontWeight: 600 }}>
      <span>{text.note}</span>
      <button type="button" onClick={onExit} style={{ minHeight: 44, padding: "0 8px 0 0", border: 0, background: "none", color: "inherit", font: "inherit", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 4, cursor: "pointer" }}>
        {text.exit}
      </button>
    </div>
  )
}
