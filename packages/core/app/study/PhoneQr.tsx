/** Plain QR code for the phone drill URL (no tokens or secrets in the link). Rendered as SVG nodes, no innerHTML. */
import { useMemo } from "preact/hooks";
import { encodeMatrix } from "../../vendor/qr.js";

export function PhoneQr(props: { url: string; size?: number }) {
  const { d, dim } = useMemo(() => {
    try {
      const grid = encodeMatrix(props.url);
      const margin = 2;
      const parts: string[] = [];
      for (let r = 0; r < grid.length; r++) {
        const row = grid[r]!;
        for (let c = 0; c < row.length; c++) if (row[c]) parts.push(`M${c + margin},${r + margin}h1v1h-1z`);
      }
      return { d: parts.join(""), dim: grid.length + margin * 2 };
    } catch {
      return { d: "", dim: 0 };
    }
  }, [props.url]);
  if (!dim) return null;
  const size = props.size ?? 120;
  return (
    <div class="qr-box" data-testid="phone-qr">
      <svg viewBox={`0 0 ${dim} ${dim}`} width={size} height={size} role="img" aria-label={`QR code for ${props.url}`} shape-rendering="crispEdges">
        <rect width="100%" height="100%" fill="var(--qr-bg)" />
        <path d={d} fill="var(--qr-fg)" />
      </svg>
    </div>
  );
}
