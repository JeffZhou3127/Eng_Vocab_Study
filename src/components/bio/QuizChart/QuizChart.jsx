import { useId } from "react";
import "./QuizChart.css";

const WIDTH = 560;
const HEIGHT = 320;

const ticks = ({ min, max, step }) => {
  const values = [];
  for (let value = min; value <= max + 1e-9; value += step) values.push(Number(value.toFixed(6)));
  return values;
};

// A line or bar graph for a quiz question (see bioVisuals.js for the spec).
// Lines are told apart by color, dash and the legend; bars by position. There
// is no hover readout on purpose: reading values off the axes is the skill
// being practiced. Climographs keep their usual second y-axis (precipitation),
// since reading one is part of the course.
const QuizChart = ({ chart }) => {
  const clipId = `plot-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { categories, series = [], bars, y, y2, hideTicks, markers = [], hLines = [] } = chart;
  const margin = { top: 16, right: y2 ? 68 : 22, bottom: 56, left: 70 };
  const plot = { left: margin.left, right: WIDTH - margin.right, top: margin.top, bottom: HEIGHT - margin.bottom };

  const x = categories ? { min: -0.5, max: categories.length - 0.5 } : chart.x;
  const scaleX = (value) => plot.left + ((value - x.min) / (x.max - x.min)) * (plot.right - plot.left);
  const scaleY = (value, axis = y) => plot.bottom - ((value - axis.min) / (axis.max - axis.min)) * (plot.bottom - plot.top);
  const band = categories ? (plot.right - plot.left) / categories.length : 0;

  const path = (points) =>
    points.map(([px, py], index) => `${index === 0 ? "M" : "L"}${scaleX(px).toFixed(1)},${scaleY(py).toFixed(1)}`).join(" ");

  const legend = [
    ...(bars ? [{ label: bars.label, tone: bars.tone, bar: true }] : []),
    ...series.map((item) => ({ label: item.label, tone: item.tone, dashed: item.dashed })),
  ];
  const description = `Graph of ${chart.yLabel}${y2 ? ` and ${y2.label}` : ""} against ${chart.xLabel}${
    legend.length > 1 ? `, showing ${legend.map((item) => item.label).join(" and ")}` : ""
  }.`;

  return (
    <figure className="quiz-chart">
      <svg className="quiz-chart__svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={description}>
        <defs>
          <clipPath id={clipId}>
            <rect x={plot.left} y={plot.top - 4} width={plot.right - plot.left} height={plot.bottom - plot.top + 4} />
          </clipPath>
        </defs>

        {ticks(y).map((value) => (
          <g key={`y${value}`}>
            <line className="quiz-chart__grid" x1={plot.left} x2={plot.right} y1={scaleY(value)} y2={scaleY(value)} />
            {!hideTicks && (
              <text className="quiz-chart__tick" x={plot.left - 8} y={scaleY(value)} dy="0.32em" textAnchor="end">
                {value.toLocaleString("en-US")}
              </text>
            )}
          </g>
        ))}
        {y2 &&
          ticks(y2).map((value) => (
            <text
              key={`y2${value}`}
              className="quiz-chart__tick"
              x={plot.right + 8}
              y={scaleY(value, y2)}
              dy="0.32em"
              textAnchor="start"
            >
              {value}
            </text>
          ))}
        {categories
          ? categories.map((label, index) => (
              <text key={label + index} className="quiz-chart__tick" x={scaleX(index)} y={plot.bottom + 18} textAnchor="middle">
                {label}
              </text>
            ))
          : !hideTicks &&
            ticks(chart.x).map((value) => (
              <text key={`x${value}`} className="quiz-chart__tick" x={scaleX(value)} y={plot.bottom + 18} textAnchor="middle">
                {value}
              </text>
            ))}
        {y.min < 0 && (
          <line className="quiz-chart__zero" x1={plot.left} x2={plot.right} y1={scaleY(0)} y2={scaleY(0)} />
        )}

        {bars &&
          bars.values.map((value, index) => {
            const axis = y2 ?? y;
            const top = scaleY(Math.max(value, axis.min), axis);
            const base = scaleY(Math.max(axis.min, 0), axis);
            const width = Math.min(band * 0.62, 56);
            return (
              <path
                key={index}
                className={`quiz-chart__bar quiz-chart__tone--${bars.tone}`}
                d={`M${scaleX(index) - width / 2},${base} V${top + 4} q0,-4 4,-4 H${scaleX(index) + width / 2 - 4} q4,0 4,4 V${base} Z`}
              />
            );
          })}

        <g clipPath={`url(#${clipId})`}>
          {hLines.map((line) => (
            <line key={line.y} className="quiz-chart__level" x1={plot.left} x2={plot.right} y1={scaleY(line.y)} y2={scaleY(line.y)} />
          ))}
          {series.map((item) => (
            <path
              key={item.label}
              className={`quiz-chart__line quiz-chart__tone--${item.tone}${item.dashed ? " quiz-chart__line--dashed" : ""}`}
              d={path(item.points)}
            />
          ))}
        </g>

        {markers.map((marker) => (
          <g key={marker.label}>
            <circle className="quiz-chart__marker" cx={scaleX(marker.x)} cy={scaleY(marker.y)} r={5.5} />
            <text className="quiz-chart__marker-label" x={scaleX(marker.x) - 9} y={scaleY(marker.y) - 10} textAnchor="end">
              {marker.label}
            </text>
          </g>
        ))}

        <line className="quiz-chart__axis" x1={plot.left} x2={plot.left} y1={plot.top} y2={plot.bottom} />
        <line className="quiz-chart__axis" x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} />
        {y2 && <line className="quiz-chart__axis" x1={plot.right} x2={plot.right} y1={plot.top} y2={plot.bottom} />}

        <text className="quiz-chart__axis-label" x={(plot.left + plot.right) / 2} y={HEIGHT - 10} textAnchor="middle">
          {chart.xLabel}
        </text>
        <text
          className="quiz-chart__axis-label"
          transform={`translate(18 ${(plot.top + plot.bottom) / 2}) rotate(-90)`}
          textAnchor="middle"
        >
          {chart.yLabel}
        </text>
        {y2 && (
          <text
            className="quiz-chart__axis-label"
            transform={`translate(${WIDTH - 12} ${(plot.top + plot.bottom) / 2}) rotate(90)`}
            textAnchor="middle"
          >
            {y2.label}
          </text>
        )}
      </svg>
      {legend.length > 1 && (
        <ul className="quiz-chart__legend">
          {legend.map((item) => (
            <li key={item.label} className="quiz-chart__legend-item">
              <svg className="quiz-chart__swatch" viewBox="0 0 28 12" aria-hidden="true">
                {item.bar ? (
                  <rect className={`quiz-chart__bar quiz-chart__tone--${item.tone}`} x="6" y="0" width="16" height="12" rx="2" />
                ) : (
                  <line
                    className={`quiz-chart__line quiz-chart__tone--${item.tone}${item.dashed ? " quiz-chart__line--dashed" : ""}`}
                    x1="1"
                    x2="27"
                    y1="6"
                    y2="6"
                  />
                )}
              </svg>
              {item.label}
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
};

export default QuizChart;
