import "./Callout.css";

// A lettered label for a diagram part: a line from (x, y) to the part at
// (tx, ty), with the letter in a circle at (x, y). Drawn inside an <svg>.
const Callout = ({ x, y, tx, ty, letter }) => (
  <g className="callout">
    <line className="callout__line" x1={x} y1={y} x2={tx} y2={ty} />
    <circle className="callout__dot" cx={tx} cy={ty} r={2.5} />
    <circle className="callout__badge" cx={x} cy={y} r={11} />
    <text className="callout__letter" x={x} y={y} dy="0.35em" textAnchor="middle">
      {letter}
    </text>
  </g>
);

export default Callout;
