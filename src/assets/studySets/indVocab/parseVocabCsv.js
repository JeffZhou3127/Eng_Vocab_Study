// Parses the vocab CSVs in this folder into study sets.
// Expected header: Word,Part of Speech,Definition,Root / Prefix / Suffix / Etymology,Synonyms,Antonyms
// Multiple values in one cell: synonyms and antonyms are separated by commas,
// roots by semicolons (e.g. "gyne- = woman; -cracy = rule").

// Splits CSV text into rows of fields. Handles quoted fields, "" escapes,
// commas and newlines inside quotes, and \r\n line endings.
export const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const input = text.replace(/^﻿/, "");

  const endField = () => {
    row.push(field);
    field = "";
  };

  const endRow = () => {
    endField();
    if (row.some((value) => value.trim() !== "")) {
      rows.push(row);
    }
    row = [];
  };

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (inQuotes) {
      if (char === "\"") {
        if (input[i + 1] === "\"") {
          field += "\"";
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
    } else if (char === "\"") {
      inQuotes = true;
    } else if (char === ",") {
      endField();
    } else if (char === "\n") {
      endRow();
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field !== "" || row.length > 0) {
    endRow();
  }

  return rows;
};

const splitList = (value, separator) =>
  value
    .split(separator)
    .map((item) => item.trim())
    .filter((item) => item !== "");

// Turns a vocab CSV into word objects, skipping the header row.
export const parseVocabCsv = (text) => {
  const [, ...rows] = parseCsv(text);

  return rows.map(([word = "", partOfSpeech = "", definition = "", etymology = "", synonyms = "", antonyms = ""]) => ({
    word: word.trim(),
    partOfSpeech: partOfSpeech.trim(),
    definition: definition.trim(),
    roots: splitList(etymology, ";"),
    synonyms: splitList(synonyms, ","),
    antonyms: splitList(antonyms, ","),
  }));
};

// Every CSV in this folder, keyed by file name (e.g. "Vocab_List_5").
const csvFiles = import.meta.glob("./*.csv", { query: "?raw", import: "default", eager: true });

export const indVocabSets = Object.fromEntries(
  Object.entries(csvFiles).map(([path, text]) => {
    const name = path.replace(/^\.\//, "").replace(/\.csv$/, "");
    return [name, { name, title: name.replace(/_/g, " "), words: parseVocabCsv(text) }];
  }),
);
