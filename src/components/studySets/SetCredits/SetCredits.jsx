import "./SetCredits.css";

// A "Credits" dropdown, closed by default: opening it lists each contributor's
// name in bold with their roles beside it, contributors separated by commas.
// `credits` is [{ name, roles }]; with none, nothing is shown.
const SetCredits = ({ credits }) => {
  if (!credits?.length) return null;

  return (
    <details className="set-credits">
      <summary className="set-credits__toggle">
        <span className="set-credits__arrow" aria-hidden="true" />
        Credits
      </summary>
      <ul className="set-credits__list">
        {credits.map(({ name, roles }, index) => (
          <li key={name} className="set-credits__person">
            <strong className="set-credits__name">{name}</strong> {roles.join(" & ")}
            {index < credits.length - 1 && ","}
          </li>
        ))}
      </ul>
    </details>
  );
};

export default SetCredits;
