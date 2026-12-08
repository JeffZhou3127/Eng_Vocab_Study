import { BrowserRouter, Routes, Route } from "react-router";
import Homepage from "./views/Homepage/Homepage.jsx";
import Learn from "./views/Learn/Learn.jsx";
import Recall from "./views/Recall/Recall.jsx";
import Context from "./views/Context/Context.jsx";
import Exam from "./views/Exam/Exam.jsx";
import "./App.css";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/recall" element={<Recall />} />
        <Route path="/context" element={<Context />} />
        <Route path="/exam" element={<Exam />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
