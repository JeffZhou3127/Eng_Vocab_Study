import WordChips from "../WordChips/WordChips.jsx";
import "./VocabTable.css";

const Empty = () => (
  <span className="vocab-table__empty" aria-label="None">
    —
  </span>
);

// Shows vocab words (as parsed by parseVocabCsv) in a table.
const VocabTable = ({ words }) => {
  return (
    <div className="vocab-table">
      <table className="vocab-table__table">
        <thead>
          <tr>
            <th scope="col" className="vocab-table__number">#</th>
            <th scope="col">Word</th>
            <th scope="col">Definition</th>
            <th scope="col">Root / Etymology</th>
            <th scope="col">Synonyms</th>
            <th scope="col">Antonyms</th>
          </tr>
        </thead>
        <tbody>
          {words.map((entry, index) => (
            <tr key={entry.word} className="vocab-table__row">
              <td className="vocab-table__number">{index + 1}</td>
              <th scope="row" className="vocab-table__word-cell">
                <span className="vocab-table__word">{entry.word}</span>
                {entry.partOfSpeech && (
                  <span className="vocab-table__pos">{entry.partOfSpeech}</span>
                )}
              </th>
              <td className="vocab-table__definition">{entry.definition || <Empty />}</td>
              <td className="vocab-table__roots-cell">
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
              <td>
                {entry.synonyms.length > 0 ? (
                  <WordChips words={entry.synonyms} variant="synonym" />
                ) : (
                  <Empty />
                )}
              </td>
              <td>
                {entry.antonyms.length > 0 ? (
                  <WordChips words={entry.antonyms} variant="antonym" />
                ) : (
                  <Empty />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default VocabTable;
