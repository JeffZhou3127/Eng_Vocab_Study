import { useId } from "react";
import Combobox from "../../common/Combobox/Combobox.jsx";
import { markClass } from "../../../utils/examGrade.js";
import ExamMark from "../ExamMark/ExamMark.jsx";
import "./ExamMatching.css";

// Exam section: match each definition to its word and part of speech.
// `answers` maps a row id to { word, partOfSpeech }; `onAnswer(id, field, value)`
// updates one field. After grading, `marks` maps a row id to
// { word, partOfSpeech } (true when correct).
const ExamMatching = ({ rows, wordOptions, partOfSpeechOptions, answers, onAnswer, marks }) => {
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
            const mark = marks?.[row.id];
            return (
              <tr key={row.id} className="exam-matching__row">
                <td className={markClass("exam-matching__word-cell", mark?.word)}>
                  <Combobox
                    options={wordOptions}
                    value={answer.word ?? ""}
                    onChange={(word) => onAnswer(row.id, "word", word)}
                    placeholder="Type or pick a word"
                    emptyText="No matching words"
                    aria-label={`Word for definition ${index + 1}`}
                    aria-describedby={definitionId}
                  />
                  {mark && <ExamMark correct={mark.word} answer={row.word} />}
                </td>
                <td className={markClass("exam-matching__pos-cell", mark?.partOfSpeech)}>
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
                  {mark && <ExamMark correct={mark.partOfSpeech} answer={row.partOfSpeech.toLowerCase()} />}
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
