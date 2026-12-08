import { createSlice } from "@reduxjs/toolkit";
import { indVocabSets } from "../assets/studySets/indVocab/parseVocabCsv.js";

const vocabSlice = createSlice({
  name: "vocab",
  initialState: {
    sets: indVocabSets,
  },
  reducers: {},
});

export const selectVocabSets = (state) => state.vocab.sets;

export const selectVocabSet = (name) => (state) => state.vocab.sets[name];

export default vocabSlice.reducer;
