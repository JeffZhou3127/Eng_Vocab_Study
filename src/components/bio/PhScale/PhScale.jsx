import { useId } from "react";
import "./PhScale.css";

const LEFT = 30;
const RIGHT = 530;
const BAR_TOP = 70;
const toX = (ph) => LEFT + (ph / 14) * (RIGHT - LEFT);

// The pH scale from 0 to 14, with lettered substances at their pH. Names
// alternate between two rows so neighbors don't overlap.
const PhScale = ({ scale }) => {
  const gradientId = `ph-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const description = `pH scale from 0 (most acidic) to 14 (most basic). ${scale.markers
    .map((marker) => `${marker.label}: ${marker.name}, pH ${marker.ph}`)
    .join(". ")}.`;

  return (
    <figure className="ph-scale">
      <svg className="ph-scale__svg" viewBox="0 0 560 150" role="img" aria-label={description}>
        <defs>
          <linearGradient id={gradientId}>
            <stop offset="0%" style={{ stopColor: "var(--ph-acid)" }} />
            <stop offset="50%" style={{ stopColor: "var(--ph-neutral)" }} />
            <stop offset="100%" style={{ stopColor: "var(--ph-base)" }} />
          </linearGradient>
        </defs>
        <rect x={LEFT} y={BAR_TOP} width={RIGHT - LEFT} height={22} rx={11} fill={`url(#${gradientId})`} />
        {Array.from({ length: 15 }, (_, ph) => (
          <text key={ph} className="ph-scale__tick" x={toX(ph)} y={BAR_TOP + 40} textAnchor="middle">
            {ph}
          </text>
        ))}
        <text className="ph-scale__zone" x={toX(3)} y={BAR_TOP + 62} textAnchor="middle">
          ← More acidic
        </text>
        <text className="ph-scale__zone" x={toX(7)} y={BAR_TOP + 62} textAnchor="middle">
          Neutral
        </text>
        <text className="ph-scale__zone" x={toX(11)} y={BAR_TOP + 62} textAnchor="middle">
          More basic →
        </text>
        {scale.markers.map((marker, index) => {
          const x = toX(marker.ph);
          const nameY = index % 2 === 0 ? 14 : 30;
          return (
            <g key={marker.label}>
              <line className="ph-scale__pin" x1={x} x2={x} y1={nameY + 6} y2={BAR_TOP + 22} />
              <circle className="ph-scale__badge" cx={x} cy={BAR_TOP + 11} r={10} />
              <text className="ph-scale__letter" x={x} y={BAR_TOP + 11} dy="0.35em" textAnchor="middle">
                {marker.label}
              </text>
              <text className="ph-scale__name" x={x} y={nameY} textAnchor="middle">
                {marker.name}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
};

export default PhScale;
