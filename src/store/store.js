import { configureStore } from "@reduxjs/toolkit";
import vocabReducer from "./vocabSlice.js";

const store = configureStore({
  reducer: {
    vocab: vocabReducer,
  },
});

export default store;
