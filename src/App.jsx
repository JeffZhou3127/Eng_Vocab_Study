import { BrowserRouter, Routes, Route } from "react-router";
import Homepage from "./views/Homepage.jsx";
import Learn from "./views/Learn.jsx";
import "./App.css";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/learn" element={<Learn />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
