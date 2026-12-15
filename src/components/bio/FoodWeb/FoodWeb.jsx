import { useId } from "react";
import "./FoodWeb.css";

const WIDTH = 520;
const HEIGHT = 340;
const toX = (x) => 36 + x * 4.48;
const toY = (y) => 24 + y * 4.6;
const BOX_HEIGHT = 28;
const boxWidth = (label) => label.length * 8 + 22;

// Where the line from a box's center toward (dx, dy) leaves the box.
const edgePoint = (cx, cy, halfWidth, halfHeight, dx, dy) => {
  const t = Math.min(halfWidth / Math.abs(dx || 1e-9), halfHeight / Math.abs(dy || 1e-9));
  return { x: cx + dx * t, y: cy + dy * t };
};

// A food web: organisms in boxes, with arrows pointing the way energy flows
// (from the food to the eater).
const FoodWeb = ({ web }) => {
  const markerId = `arrow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const nodes = Object.fromEntries(
    Object.entries(web.nodes).map(([key, node]) => [key, { ...node, cx: toX(node.x), cy: toY(node.y), w: boxWidth(node.label) }]),
  );
  const description = `Food web. ${web.edges
    .map(([from, to]) => `${nodes[from].label} is eaten by ${nodes[to].label}`)
    .join(". ")}.`;

  return (
    <figure className="food-web">
      <svg className="food-web__svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={description}>
        <defs>
          <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path className="food-web__head" d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        {web.edges.map(([from, to]) => {
          const a = nodes[from];
          const b = nodes[to];
          const dx = b.cx - a.cx;
          const dy = b.cy - a.cy;
          const start = edgePoint(a.cx, a.cy, a.w / 2 + 2, BOX_HEIGHT / 2 + 2, dx, dy);
          const end = edgePoint(b.cx, b.cy, b.w / 2 + 4, BOX_HEIGHT / 2 + 4, -dx, -dy);
          return (
            <line
              key={`${from}-${to}`}
              className="food-web__arrow"
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              markerEnd={`url(#${markerId})`}
            />
          );
        })}
        {Object.entries(nodes).map(([key, node]) => (
          <g key={key}>
            <rect
              className="food-web__box"
              x={node.cx - node.w / 2}
              y={node.cy - BOX_HEIGHT / 2}
              width={node.w}
              height={BOX_HEIGHT}
              rx={8}
            />
            <text className="food-web__label" x={node.cx} y={node.cy} dy="0.35em" textAnchor="middle">
              {node.label}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="food-web__caption">Arrows point from the food to the organism that eats it.</figcaption>
    </figure>
  );
};

export default FoodWeb;
