import "./ListBreakdown.css";

const percentOf = (count, total) => (total > 0 ? Math.round((count / total) * 100) : 0);

// Per-list results for a combined set, weakest first: one row per list with a
// bar split by outcome and the counts. `results` is [{ list, counts, total }];
// `outcomes` is [{ key, label, color }] in bar order. `goodKey` is the outcome
// that counts as a success (its share is the row's score) and `badKey` the
// outright miss that breaks ties. The weakest list(s) are marked
// "Practice next" unless every answer was a success. `noun` names the lists
// (e.g. "unit").
const ListBreakdown = ({ results, outcomes, goodKey, badKey, noun = "list" }) => {
  // Weakest first: the lowest share of successes, then the most misses.
  const byWeakest = (a, b) =>
    a.counts[goodKey] / a.total - b.counts[goodKey] / b.total || b.counts[badKey] / b.total - a.counts[badKey] / a.total;
  const sorted = [...results].sort(byWeakest);
  const weakest = sorted[0];
  const needsPractice = (result) => result.counts[goodKey] < result.total && byWeakest(result, weakest) === 0;

  return (
    <div className="list-breakdown">
      <h3 className="list-breakdown__title">By {noun}, weakest first</h3>
      <ol className="list-breakdown__rows">
        {sorted.map((result) => (
          <li
            key={result.list}
            className={`list-breakdown__row${needsPractice(result) ? " list-breakdown__row--weak" : ""}`}
          >
            <div className="list-breakdown__head">
              <span className="list-breakdown__name">{result.list}</span>
              {needsPractice(result) && <span className="list-breakdown__badge">Practice next</span>}
              <span className="list-breakdown__score">{percentOf(result.counts[goodKey], result.total)}%</span>
            </div>
            <div className="list-breakdown__bar" aria-hidden="true">
              {outcomes.map((outcome) =>
                result.counts[outcome.key] > 0 ? (
                  <span
                    key={outcome.key}
                    className="list-breakdown__segment"
                    style={{
                      width: `${(result.counts[outcome.key] / result.total) * 100}%`,
                      background: outcome.color,
                    }}
                  />
                ) : null,
              )}
            </div>
            <p className="list-breakdown__detail">
              {outcomes.map((outcome) => (
                <span key={outcome.key} style={{ "--outcome-color": outcome.color }}>
                  {result.counts[outcome.key]} {outcome.label.toLowerCase()}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default ListBreakdown;
