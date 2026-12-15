import { lazy, Suspense } from "react";
import { charts, foodWebs, phScales } from "../../../data/bio/bioVisuals.js";
import AtomModel from "../AtomModel/AtomModel.jsx";
import CellDiagram from "../CellDiagram/CellDiagram.jsx";
import EnergyPyramid from "../EnergyPyramid/EnergyPyramid.jsx";
import FoodWeb from "../FoodWeb/FoodWeb.jsx";
import PhScale from "../PhScale/PhScale.jsx";
import QuizChart from "../QuizChart/QuizChart.jsx";
import "./BioVisual.css";

// three.js is large, so the 3D model (and three.js) loads only when a
// molecule question first appears.
const MoleculeModel = lazy(() => import("../MoleculeModel/MoleculeModel.jsx"));

// The graph, diagram or model a Bio quiz question shows, from its `visual`
// ({ kind, ... }; see src/data/bio/bioQuestions.js and src/utils/bioQuiz.js).
const BioVisual = ({ visual }) => {
  const content = (() => {
    switch (visual.kind) {
      case "chart":
        return charts[visual.id] && <QuizChart chart={charts[visual.id]} />;
      case "foodWeb":
        return foodWebs[visual.id] && <FoodWeb web={foodWebs[visual.id]} />;
      case "phScale":
        return phScales[visual.id] && <PhScale scale={phScales[visual.id]} />;
      case "molecule":
        return (
          <Suspense fallback={<p className="bio-visual__loading">Loading the 3D model…</p>}>
            <MoleculeModel id={visual.id} />
          </Suspense>
        );
      case "cell":
        return <CellDiagram id={visual.id} labels={visual.labels} />;
      case "pyramid":
        return <EnergyPyramid levels={visual.levels} />;
      case "atom":
        return <AtomModel {...visual} />;
      case "atomPair":
        return (
          <div className="bio-visual__pair">
            <AtomModel {...visual.atoms[0]} caption="X" hideLegend />
            <AtomModel {...visual.atoms[1]} caption="Y" hideLegend />
          </div>
        );
      default:
        return null;
    }
  })();

  if (!content) return null;
  return (
    <div className="bio-visual">
      {content}
      {visual.kind === "atomPair" && (
        <p className="bio-visual__note">Red (+) = proton · gray = neutron · blue = electron</p>
      )}
    </div>
  );
};

export default BioVisual;
