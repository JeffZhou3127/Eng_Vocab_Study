import "./WordChips.css";

// A list of words shown as chips. `variant` is "synonym" or "antonym".
const WordChips = ({ words, variant }) => {
  return (
    <ul className={`word-chips word-chips--${variant}`}>
      {words.map((word) => (
        <li key={word} className="word-chips__chip">
          {word}
        </li>
      ))}
    </ul>
  );
};

export default WordChips;
