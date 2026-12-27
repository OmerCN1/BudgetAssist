// Renkler index.css içindeki değişkenlerden gelir; açık ve koyu tema orada tanımlıdır.
export const S = {
  bg: "var(--bg)",
  card: "var(--paper)",
  border: "var(--line)",
  borderStrong: "var(--line-strong)",
  wash: "var(--wash)",
  text: "var(--text)",
  sub: "var(--sub)",
  muted: "var(--muted)",
  // Metin tonları
  green: "var(--green)",
  cyan: "var(--violet)",
  red: "var(--red)",
  rose: "var(--red)",
  amber: "var(--amber)",
  // Dolgu renkleri: grafikler, çubuklar, rozet zeminleri
  mint: "var(--mint)",
  tomato: "var(--tomato)",
  lilac: "var(--lilac)",
  yellow: "var(--yellow)",
  ink: "var(--ink)",
}

// Rengin saydam tonu. Hem CSS değişkenleriyle hem kullanıcının seçtiği hex renklerle çalışır.
export const tint = (color, percent) =>
  `color-mix(in srgb, ${color || "var(--muted)"} ${percent}%, transparent)`

export const PALETTE = [
  "#45d69b",
  "#ff5c3e",
  "#cbb8ff",
  "#ffd23f",
  "#2f8f6b",
  "#7a5cd6",
  "#ff9d6b",
  "#8fd3ff",
  "#e86fa3",
  "#9fb3a9",
]

export const FONT_BODY = "var(--font-body)"
export const FONT_MONO = "var(--font-mono)"

export const inputStyle = {
  width: "100%",
  background: "var(--bf-field-bg)",
  border: "2px solid var(--bf-field-border)",
  borderRadius: 6,
  padding: "10px 12px",
  color: "var(--bf-field-text)",
  fontSize: 16,
  fontFamily: FONT_BODY,
  outline: "none",
  boxSizing: "border-box",
}

export const btnPrimary = {
  background: "var(--button)",
  color: "var(--button-text)",
  border: "2px solid var(--button)",
  borderRadius: 8,
  padding: "10px 18px",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: 16,
  fontFamily: FONT_BODY,
}

export const btnGhost = {
  background: "transparent",
  color: S.text,
  border: `2px solid ${S.borderStrong}`,
  borderRadius: 8,
  padding: "10px 18px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: 16,
  fontFamily: FONT_BODY,
}

export const btnDanger = {
  background: "transparent",
  color: S.red,
  border: `2px solid ${tint(S.red, 45)}`,
  borderRadius: 8,
  padding: "6px 11px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: 14,
  fontFamily: FONT_BODY,
}
