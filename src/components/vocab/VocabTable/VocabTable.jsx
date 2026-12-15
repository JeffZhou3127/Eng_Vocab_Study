import { Fragment, useEffect, useRef, useState } from "react";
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
// the header hides or shows columns (all but # and Word). `wordLabel` and
// `definitionLabel` rename those headings, and Part of speech is left out when
// no word has one.
const VocabTable = ({ words, filter = () => true, wordLabel = "Word", definitionLabel = "Definition" }) => {
  const [hidden, setHidden] = useState(() => new Set());
  const rootRef = useRef(null);
  const coverRef = useRef(null);
  const frameRef = useRef(null);
  const headRef = useRef(null);
  // Whether the table is wider than its frame, which then scrolls sideways.
  const [scrolls, setScrolls] = useState(false);

  // When the frame scrolls sideways, it is the header's scroll container, so
  // `position: sticky` can't hold the header to the page. Instead, move the
  // header down just under the sticky cover as the page scrolls, but never
  // past the table's last row. When the table fits, the frame only clips and
  // CSS sticky does the job.
  useEffect(() => {
    const root = rootRef.current;
    const cover = coverRef.current;
    const frame = frameRef.current;
    const head = headRef.current;
    const table = head.parentElement;

    const update = () => {
      // The ⋮ menu's strip matches the header's height.
      root.style.setProperty("--head-height", `${head.offsetHeight}px`);
      // The table's width doesn't depend on whether the frame scrolls.
      const tooWide = table.offsetWidth > frame.clientWidth;
      setScrolls(tooWide);
      let offset = 0;
      if (tooWide) {
        const maxOffset = table.offsetHeight - head.offsetHeight;
        offset = Math.min(Math.max(cover.offsetHeight - frame.getBoundingClientRect().top, 0), maxOffset);
      }
      head.style.setProperty("--head-offset", `${offset}px`);
    };

    update();
    // The table's width changes with the shown columns and words.
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(frame);
    resizeObserver.observe(table);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const columns = [
    { key: "number", label: "#", menuLabel: "Number", className: "vocab-table__number", locked: true },
    { key: "word", label: wordLabel, locked: true },
    { key: "pos", label: "Part of speech", available: words.some((entry) => entry.partOfSpeech) },
    { key: "definition", label: definitionLabel },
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
  const menuColumns = columns.map(({ key, label, menuLabel, locked }) => ({ key, label: menuLabel ?? label, locked }));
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
    <div ref={rootRef} className={`vocab-table${scrolls ? " vocab-table--scroll" : ""}`}>
      <div ref={coverRef} className="vocab-table__cover" aria-hidden="true" />
      {/* Outside the frame, so it stays at the header's right end even when
          the table scrolls sideways. */}
      <div className="vocab-table__menu">
        <div className="vocab-table__menu-bar">
          <ColumnMenu columns={menuColumns} hidden={hidden} onToggle={toggleColumn} />
        </div>
      </div>
      <div ref={frameRef} className="vocab-table__frame">
        <table className="vocab-table__table">
          <thead ref={headRef}>
            <tr>
              {shownColumns.map((column, columnIndex) => {
                const last = !filler && columnIndex === shownColumns.length - 1;
                const classes = [column.className, last && "vocab-table__last-head"].filter(Boolean).join(" ");

                return (
                  <th key={column.key} scope="col" className={classes || undefined}>
                    {column.label}
                  </th>
                );
              })}
              {filler && <td className="vocab-table__filler vocab-table__last-head" />}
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
