/**
 * Anthropic radial-spike mark — the many-rayed coral "sunburst" used as the
 * Claude brand glyph (greeting header, assistant marker, loading spinner).
 * Rendered as inline SVG so it inherits `currentColor`. Rays are tapered:
 * fat near the hub, pointed at the tip — matching claude.ai's mark.
 */
const RAYS = 12;
const HUB = 1.6; // half-width of a ray at the center
const LEN = 11; // ray length from center

// Build tapered ray paths once at module load (a small triangle per ray,
// then rotated around the 12,12 center).
const paths = Array.from({ length: RAYS }, (_, i) => {
  const angle = (360 / RAYS) * i;
  return (
    <path
      key={i}
      d={`M ${12 - HUB} 12 L 12 ${12 - LEN} L ${12 + HUB} 12 Z`}
      transform={`rotate(${angle} 12 12)`}
    />
  );
});

export function SpikeMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      {paths}
    </svg>
  );
}
