import { useId } from "react";
import Combobox from "../../common/Combobox/Combobox.jsx";
import "./ExamMatching.css";

// Exam section: match each definition to its word and part of speech.
// `answers` maps a row id to { word, partOfSpeech }; `onAnswer(id, field, value)`
// updates one field.
const ExamMatching = ({ rows, wordOptions, partOfSpeechOptions, answers, onAnswer }) => {
  const id = useId();

  return (
    <div className="exam-matching">
      <table className="exam-matching__table">
        <thead>
          <tr>
            <th scope="col" className="exam-matching__word-col">Word</th>
            <th scope="col" className="exam-matching__pos-col">Part of speech</th>
            <th scope="col">Definition</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const answer = answers[row.id] ?? {};
            const definitionId = `${id}-definition-${index}`;
            return (
              <tr key={row.id} className="exam-matching__row">
                <td className="exam-matching__word-cell">
                  <Combobox
                    options={wordOptions}
                    value={answer.word ?? ""}
                    onChange={(word) => onAnswer(row.id, "word", word)}
                    placeholder="Type or pick a word"
                    emptyText="No matching words"
                    aria-label={`Word for definition ${index + 1}`}
                    aria-describedby={definitionId}
                  />
                </td>
                <td className="exam-matching__pos-cell">
                  <div className="exam-matching__select-wrap">
                    <select
                      className="exam-matching__select"
                      value={answer.partOfSpeech ?? ""}
                      onChange={(event) => onAnswer(row.id, "partOfSpeech", event.target.value)}
                      aria-label={`Part of speech for definition ${index + 1}`}
                      aria-describedby={definitionId}
                    >
                      <option value="">Select…</option>
                      {partOfSpeechOptions.map((part) => (
                        <option key={part} value={part}>
                          {part}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td id={definitionId} className="exam-matching__definition">
                  <span className="exam-matching__number">{index + 1}.</span>
                  {row.definition}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ExamMatching;
