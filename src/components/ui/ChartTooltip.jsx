import { FONT_BODY, FONT_MONO } from "../../constants/theme"
import { TRY } from "../../utils/helpers"

export default function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div
      style={{
        background: "var(--bf-tooltip-bg)",
        border: "1px solid var(--bf-tooltip-border)",
        borderRadius: 6,
        padding: "10px 14px",
        fontSize: 14,
        color: "var(--bf-tooltip-text)",
      }}
    >
      <div style={{ color: "var(--bf-tooltip-label)", marginBottom: 5, fontFamily: FONT_BODY }}>
        {label}
      </div>
      {payload.map((p, i) => (
        <div
          key={i}
          style={{
            fontFamily: FONT_MONO,
            fontWeight: 600,
          }}
        >
          <i style={{ display: "inline-block", width: 10, height: 10, marginRight: 7, background: p.color }} />
          {p.name}: {TRY(p.value)}
        </div>
      ))}
    </div>
  )
}
