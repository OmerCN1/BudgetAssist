import { S } from "../../constants/theme"

export default function FieldLabel({ children }) {
  return (
    <div
      className="field-label"
      style={{
        fontSize: 15,
        fontWeight: 700,
        color: S.sub,
        marginBottom: 10,
        marginTop: 0,
      }}
    >
      {children}
    </div>
  )
}
