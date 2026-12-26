export default function Barcode() {
  return (
    <svg className="ld-barcode" viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 50 }, (_, i) => (
        <rect key={i} x={i * 4} width={[1, 2.6, 1.6, 3][(i * 7 + (i % 5)) % 4]} height="34" />
      ))}
    </svg>
  )
}
