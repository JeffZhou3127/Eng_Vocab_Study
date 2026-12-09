import { Fragment, useState } from "react";
import ColumnMenu from "../ColumnMenu/ColumnMenu.jsx";
import WordChips from "../WordChips/WordChips.jsx";
import "./VocabTable.css";

const Empty = () => (
  <span className="vocab-table__empty" aria-label="None">
    —
  </span>
);

// A word's meanings: its `senses` if the parser split them, else one sense.
const getSenses = (entry) =>
  entry.senses?.length > 0 ? entry.senses : [{ partOfSpeech: entry.partOfSpeech, definition: entry.definition }];

// Shows vocab words (as parsed by parseVocabCsv or parseAllVocabCsv) in a table.
// Each word is its own <tbody>, with one row per sense (part of speech +
// definition); the other cells span them. Columns no word has data for are
// left out, and words with a `list` get a heading row at the start of each list.
// `filter` (optional) hides words it returns false for; the columns and each
// word's number stay as they are for the full list. The ⋮ menu at the right of
// the header hides or shows columns (all but # and Word).
const VocabTable = ({ words, filter = () => true }) => {
  const [hidden, setHidden] = useState(() => new Set());
  const columns = [
    { key: "number", label: "#", menuLabel: "Number", className: "vocab-table__number", locked: true },
    { key: "word", label: "Word", locked: true },
    { key: "pos", label: "Part of speech" },
    { key: "definition", label: "Definition" },
    { key: "roots", label: "Root / Etymology", available: words.some((entry) => entry.roots.length > 0) },
    { key: "synonyms", label: "Synonyms", available: words.some((entry) => entry.synonyms.length > 0) },
    { key: "antonyms", label: "Antonyms", available: words.some((entry) => entry.antonyms.length > 0) },
  ].filter((column) => column.available !== false);
  const shownColumns = columns.filter((column) => column.locked || !hidden.has(column.key));
  const show = Object.fromEntries(columns.map((column) => [column.key, shownColumns.includes(column)]));
  // Without Definition (the column that soaks up spare width), an empty column
  // at the end does, so the shown columns stay packed next to Word.
  const filler = !show.definition;
  const columnCount = shownColumns.length + (filler ? 1 : 0);
  const menuColumns =columns.map(({ key, label, menuLabel, locked }) => ({ key, label: menuLabel ?? label, locked }));
  const visible = words
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => filter(entry));

  const toggleColumn = (key) => {
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="vocab-table">
      <div className="vocab-table__cover" aria-hidden="true" />
      <div className="vocab-table__frame">
        <table className="vocab-table__table">
          <thead>
            <tr>
              {shownColumns.map((column, columnIndex) => {
                const last = !filler && columnIndex === shownColumns.length - 1;
                const classes = [column.className, last && "vocab-table__last-head"].filter(Boolean).join(" ");

                return (
                  <th key={column.key} scope="col" className={classes || undefined}>
                    {column.label}
                    {last && <ColumnMenu columns={menuColumns} hidden={hidden} onToggle={toggleColumn} />}
                  </th>
                );
              })}
              {filler && (
                <td className="vocab-table__filler vocab-table__last-head">
                  <ColumnMenu columns={menuColumns} hidden={hidden} onToggle={toggleColumn} />
                </td>
              )}
            </tr>
          </thead>
          {visible.map(({ entry, index }, visibleIndex) => {
            // With neither sense column shown, one row per word is enough.
            const senses = show.pos || show.definition ? getSenses(entry) : getSenses(entry).slice(0, 1);
            const span = senses.length;
            const groupClass = `vocab-table__group${visibleIndex % 2 === 1 ? " vocab-table__group--alt" : ""}`;

            return (
              <Fragment key={`${entry.list ?? ""}:${entry.word}`}>
                {entry.list && entry.list !== visible[visibleIndex - 1]?.entry.list && (
                  <tbody className="vocab-table__list-group">
                    <tr>
                      <th scope="colgroup" colSpan={columnCount} className="vocab-table__list">
                        {entry.list}
                      </th>
                    </tr>
                  </tbody>
                )}
                <tbody className={groupClass}>
                  {senses.map((sense, senseIndex) => (
                    <tr key={senseIndex} className="vocab-table__row">
                      {senseIndex === 0 && (
                        <>
                          {show.number && (
                            <td rowSpan={span} className="vocab-table__number">{index + 1}</td>
                          )}
                          <th scope="rowgroup" rowSpan={span} className="vocab-table__word-cell">
                            <span className="vocab-table__word">{entry.word}</span>
                          </th>
                        </>
                      )}
                      {show.pos && (
                        <td className="vocab-table__pos-cell">
                          {sense.partOfSpeech ? <span className="vocab-table__pos">{sense.partOfSpeech}</span> : <Empty />}
                        </td>
                      )}
                      {show.definition && <td className="vocab-table__definition">{sense.definition || <Empty />}</td>}
                      {senseIndex === 0 && (
                        <>
                          {show.roots && (
                            <td rowSpan={span} className="vocab-table__roots-cell">
                              {entry.roots.length > 0 ? (
                                <ul className="vocab-table__roots">
                                  {entry.roots.map((root) => (
                                    <li key={root}>{root}</li>
                                  ))}
                                </ul>
                              ) : (
                                <Empty />
                              )}
                            </td>
                          )}
                          {show.synonyms && (
                            <td rowSpan={span} className="vocab-table__chips-cell">
                              {entry.synonyms.length > 0 ? (
                                <WordChips words={entry.synonyms} variant="synonym" />
                              ) : (
                                <Empty />
                              )}
                            </td>
                          )}
                          {show.antonyms && (
                            <td rowSpan={span} className="vocab-table__chips-cell">
                              {entry.antonyms.length > 0 ? (
                                <WordChips words={entry.antonyms} variant="antonym" />
                              ) : (
                                <Empty />
                              )}
                            </td>
                          )}
                          {filler && <td rowSpan={span} className="vocab-table__filler" />}
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </Fragment>
            );
          })}
        </table>
      </div>
    </div>
  );
};

export default VocabTable;
