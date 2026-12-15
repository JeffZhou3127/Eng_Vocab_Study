import "./EnergyPyramid.css";

const LEVEL_HEIGHT = 50;
const BASE_WIDTH = 260;
const STEP = 60;
const LEFT = 20;

// An energy pyramid, producers at the bottom. Each level's name and energy
// sit to its right; a level with value "?" is the one asked about, and an
// empty value is left blank.
const EnergyPyramid = ({ levels }) => {
  const height = levels.length * LEVEL_HEIGHT + 20;
  const center = LEFT + BASE_WIDTH / 2;
  const description = `Energy pyramid. ${levels
    .map((level) => `${level.label}: ${level.value === "?" ? "unknown" : level.value || "not given"}`)
    .join(". ")}.`;

  return (
    <figure className="energy-pyramid">
      <svg className="energy-pyramid__svg" viewBox={`0 0 520 ${height}`} role="img" aria-label={description}>
        {levels.map((level, index) => {
          const bottom = height - 10 - index * LEVEL_HEIGHT;
          const top = bottom - LEVEL_HEIGHT + 3;
          const bottomHalf = (BASE_WIDTH - index * STEP) / 2;
          const topHalf = Math.max((BASE_WIDTH - (index + 1) * STEP) / 2, 8);
          const middle = (top + bottom) / 2;
          return (
            <g key={level.label} className={`energy-pyramid__level energy-pyramid__level--${index}`}>
              <path
                className="energy-pyramid__shape"
                d={`M${center - bottomHalf},${bottom} L${center - topHalf},${top} L${center + topHalf},${top} L${
                  center + bottomHalf
                },${bottom} Z`}
              />
              <line className="energy-pyramid__guide" x1={center + bottomHalf - 6} x2={312} y1={middle} y2={middle} />
              <text className="energy-pyramid__name" x={320} y={middle - 4}>
                {level.label}
              </text>
              <text
                className={`energy-pyramid__value${level.value === "?" ? " energy-pyramid__value--unknown" : ""}`}
                x={320}
                y={middle + 15}
              >
                {level.value === "?" ? "? kcal" : level.value}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
};

export default EnergyPyramid;
