/**
 * BrandMark — reusable SS Cake Factory monogram.
 *
 * Pure SVG (no image request, renders instantly on the splash),
 * scales crisply at any size. Sized via className or an explicit
 * `size` prop; colors default to the brand gold/cream but can be
 * overridden for light surfaces later (navbar, receipts, emails).
 */
export default function BrandMark({
  className = "h-24 w-24",
  ringColor = "#cfa85c",
  textColor = "#f5ead8",
  title = "SS Cake Factory logo",
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label={title}
      className={className}
    >
      {/* Outer hairline ring */}
      <circle
        cx="60"
        cy="60"
        r="57"
        fill="none"
        stroke={ringColor}
        strokeWidth="1.5"
        opacity="0.9"
      />
      {/* Inner ring — the classic double-band patisserie badge */}
      <circle
        cx="60"
        cy="60"
        r="49"
        fill="none"
        stroke={ringColor}
        strokeWidth="0.75"
        opacity="0.55"
      />
      {/* Monogram */}
      <text
        x="60"
        y="72"
        textAnchor="middle"
        fill={textColor}
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontSize="44"
        fontWeight="600"
        letterSpacing="2"
      >
        SS
      </text>
      {/* Accent dot flourishes flanking the monogram */}
      <circle cx="24" cy="60" r="1.5" fill={ringColor} />
      <circle cx="96" cy="60" r="1.5" fill={ringColor} />
    </svg>
  );
}
