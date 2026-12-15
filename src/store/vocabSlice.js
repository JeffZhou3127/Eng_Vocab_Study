import { createSlice } from "@reduxjs/toolkit";
import { indVocabSets } from "../assets/studySets/indVocab/parseVocabCsv.js";
import { allVocabSets } from "../assets/studySets/allVocab/parseAllVocabCsv.js";
import { bioMidtermsSets } from "../assets/studySets/bioMidterms/parseBioMidtermsCsv.js";

const vocabSlice = createSlice({
  name: "vocab",
  initialState: {
    sets: { ...indVocabSets, ...allVocabSets, ...bioMidtermsSets },
  },
  reducers: {},
});

export const selectVocabSets = (state) => state.vocab.sets;

export const selectVocabSet = (name) => (state) => state.vocab.sets[name];

export default vocabSlice.reducer;
