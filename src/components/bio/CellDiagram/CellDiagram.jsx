import Callout from "../Callout/Callout.jsx";
import "./CellDiagram.css";

// A mitochondrion: an oval with a folded inner membrane, centered at (x, y).
const Mitochondrion = ({ x, y, rotate, size = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`}>
    <ellipse className="cell-diagram__mito" rx={26} ry={12} />
    <polyline className="cell-diagram__cristae" points="-19,0 -14,-7 -9,7 -4,-7 1,7 6,-7 11,7 16,-6 19,0" />
  </g>
);

// A chloroplast: a green oval with stacks of thylakoids.
const Chloroplast = ({ x, y, rotate }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
    <ellipse className="cell-diagram__chloroplast" rx={22} ry={11} />
    {[-11, 0, 11].map((dx) => (
      <rect key={dx} className="cell-diagram__grana" x={dx - 3.5} y={-6} width={7} height={12} rx={1.5} />
    ))}
  </g>
);

const Ribosomes = ({ points }) =>
  points.map(([x, y]) => <circle key={`${x},${y}`} className="cell-diagram__ribosome" cx={x} cy={y} r={3.2} />);

// Each kind of cell: its drawing and, per part, the callout's [label x, label
// y, target x, target y].
const cells = {
  animal: {
    name: "a cell",
    draw: () => (
      <>
        <ellipse className="cell-diagram__membrane" cx={200} cy={130} rx={150} ry={100} />
        <circle className="cell-diagram__nucleus" cx={170} cy={125} r={40} />
        <circle className="cell-diagram__nucleolus" cx={178} cy={118} r={13} />
        <Mitochondrion x={285} y={88} rotate={20} />
        <Mitochondrion x={262} y={182} rotate={-20} />
        <Ribosomes
          points={[
            [110, 80],
            [118, 175],
            [236, 128],
            [304, 138],
            [214, 206],
            [150, 205],
            [240, 62],
            [88, 132],
          ]}
        />
      </>
    ),
    callouts: {
      membrane: [380, 225, 330, 180],
      nucleus: [40, 22, 147, 100],
      mitochondrion: [380, 30, 290, 88],
      ribosome: [22, 72, 107, 80],
      cytoplasm: [200, 250, 222, 162],
    },
  },
  plant: {
    name: "a cell",
    draw: () => (
      <>
        <rect className="cell-diagram__wall" x={40} y={25} width={320} height={210} rx={16} />
        <rect className="cell-diagram__membrane" x={50} y={35} width={300} height={190} rx={10} />
        <rect className="cell-diagram__vacuole" x={150} y={58} width={140} height={122} rx={32} />
        <circle className="cell-diagram__nucleus" cx={95} cy={88} r={28} />
        <circle className="cell-diagram__nucleolus" cx={100} cy={83} r={9} />
        <Chloroplast x={92} y={168} rotate={-20} />
        <Chloroplast x={155} y={205} rotate={10} />
        <Chloroplast x={312} y={70} rotate={30} />
        <Chloroplast x={318} y={196} rotate={-10} />
        <Chloroplast x={235} y={206} rotate={0} />
        <Mitochondrion x={312} y={145} rotate={80} size={0.7} />
        <Mitochondrion x={115} y={128} rotate={10} size={0.7} />
      </>
    ),
    callouts: {
      wall: [16, 215, 42, 200],
      membrane: [16, 45, 51, 62],
      nucleus: [95, 12, 95, 60],
      chloroplast: [386, 34, 318, 66],
      vacuole: [386, 112, 270, 112],
      mitochondrion: [386, 168, 318, 150],
    },
  },
  bacterium: {
    name: "a cell",
    draw: () => (
      <>
        <path
          className="cell-diagram__flagellum"
          d="M310,130 c12,-16 24,16 36,0 s24,16 36,0"
        />
        <rect className="cell-diagram__wall" x={70} y={70} width={240} height={120} rx={60} />
        <rect className="cell-diagram__membrane" x={80} y={80} width={220} height={100} rx={50} />
        <path
          className="cell-diagram__dna"
          d="M150,125 C160,100 185,150 200,120 S235,105 240,130 S210,160 190,145 S145,150 150,125 Z"
        />
        <Ribosomes
          points={[
            [112, 112],
            [122, 152],
            [262, 102],
            [272, 156],
            [232, 166],
            [166, 96],
            [178, 162],
          ]}
        />
      </>
    ),
    callouts: {
      wall: [60, 24, 118, 72],
      membrane: [150, 248, 150, 180],
      dna: [200, 22, 200, 120],
      ribosome: [24, 130, 109, 113],
      flagellum: [382, 80, 364, 128],
      cytoplasm: [300, 248, 256, 132],
    },
  },
};

// A simple drawing of an animal, plant or bacterial cell. `labels` maps a
// part (see cellParts in bioVisuals.js) to the letter shown on it.
const CellDiagram = ({ id, labels }) => {
  const cell = cells[id];
  if (!cell) return null;
  const lettered = labels ? Object.entries(labels) : [];
  const description = `Drawing of ${cell.name}${lettered.length > 0 ? ` with ${lettered.length} lettered parts` : ""}.`;

  return (
    <figure className="cell-diagram">
      <svg className="cell-diagram__svg" viewBox="0 0 400 260" role="img" aria-label={description}>
        {cell.draw()}
        {lettered.map(([part, letter]) => {
          const callout = cell.callouts[part];
          return callout ? (
            <Callout key={part} x={callout[0]} y={callout[1]} tx={callout[2]} ty={callout[3]} letter={letter} />
          ) : null;
        })}
      </svg>
    </figure>
  );
};

export default CellDiagram;
