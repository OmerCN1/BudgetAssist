import { FONT_BODY } from "../../../constants/theme"

// Landing, bilgi ve giriş ekranları yüklenirken görünen bekleme ekranı.
export default function PublicShell({ title, text }) {
  return (
    <div role="status" style={{ minHeight: "100vh", display: "grid", placeContent: "center", textAlign: "center", background: "#45d69b", color: "#0b2219", fontFamily: FONT_BODY, padding: 20 }}>
      <strong style={{ fontSize: 28 }}>{title}</strong>
      <span style={{ fontSize: 17 }}>{text}</span>
    </div>
  )
}
