import { Fragment } from "react";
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
// word's number stay as they are for the full list.
const VocabTable = ({ words, filter = () => true }) => {
  const showRoots = words.some((entry) => entry.roots.length > 0);
  const showSynonyms = words.some((entry) => entry.synonyms.length > 0);
  const showAntonyms = words.some((entry) => entry.antonyms.length > 0);
  const columnCount = 4 + [showRoots, showSynonyms, showAntonyms].filter(Boolean).length;
  const visible = words
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => filter(entry));

  return (
    <div className="vocab-table">
      <div className="vocab-table__cover" aria-hidden="true" />
      <div className="vocab-table__frame">
        <table className="vocab-table__table">
          <thead>
            <tr>
              <th scope="col" className="vocab-table__number">#</th>
              <th scope="col">Word</th>
              <th scope="col">Part of speech</th>
              <th scope="col">Definition</th>
              {showRoots && <th scope="col">Root / Etymology</th>}
              {showSynonyms && <th scope="col">Synonyms</th>}
              {showAntonyms && <th scope="col">Antonyms</th>}
            </tr>
          </thead>
          {visible.map(({ entry, index }, visibleIndex) => {
            const senses = getSenses(entry);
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
                          <td rowSpan={span} className="vocab-table__number">{index + 1}</td>
                          <th scope="rowgroup" rowSpan={span} className="vocab-table__word-cell">
                            <span className="vocab-table__word">{entry.word}</span>
                          </th>
                        </>
                      )}
                      <td className="vocab-table__pos-cell">
                        {sense.partOfSpeech ? <span className="vocab-table__pos">{sense.partOfSpeech}</span> : <Empty />}
                      </td>
                      <td className="vocab-table__definition">{sense.definition || <Empty />}</td>
                      {senseIndex === 0 && (
                        <>
                          {showRoots && (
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
                          {showSynonyms && (
                            <td rowSpan={span}>
                              {entry.synonyms.length > 0 ? (
                                <WordChips words={entry.synonyms} variant="synonym" />
                              ) : (
                                <Empty />
                              )}
                            </td>
                          )}
                          {showAntonyms && (
                            <td rowSpan={span}>
                              {entry.antonyms.length > 0 ? (
                                <WordChips words={entry.antonyms} variant="antonym" />
                              ) : (
                                <Empty />
                              )}
                            </td>
                          )}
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
