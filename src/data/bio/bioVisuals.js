// Graphs and diagrams for the Bio Context quiz, by id. Questions point at
// them as { kind, id }; `BioVisual` draws them.
//
// chart: `QuizChart`. x is { min, max, step } or `categories` (bars and lines
// then sit at each category). `series` are lines ([x, y] points, `dashed`,
// `tone` 1–4), `bars` one bar series, on the right-hand axis `y2` if given.
// `hideTicks` drops the numbers on both axes for shape-only graphs.
// `markers` put a lettered point on the plot, `hLines` a dashed level.

const sample = (fn, min, max, step) => {
  const points = [];
  for (let x = min; x <= max + 1e-9; x += step) points.push([Number(x.toFixed(3)), Math.max(0, fn(x))]);
  return points;
};

const bell = (center, width, height = 100) => (x) => height * Math.exp(-(((x - center) / width) ** 2));

// Enzyme activity: a slow rise to the optimum, then a steep fall as the
// enzyme denatures.
const enzymeCurve = (optimum, rise, fall) => (x) =>
  100 * Math.exp(-(((x - optimum) / (x <= optimum ? rise : fall)) ** 2));

// Potential energy along a reaction: start level, a hump, end level.
const energyCurve = (start, peak, end) => (x) => {
  if (x <= 3) return start;
  if (x >= 7) return end;
  const level = x < 5 ? start : end;
  return level + (peak - level) * Math.cos(((x - 5) / 2) * (Math.PI / 2)) ** 2;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Climograph: monthly temperature (line, °C, left) and precipitation (bars, mm, right).
const climograph = (temperatures, precipitation) => ({
  kind: "chart",
  categories: MONTHS,
  xLabel: "Month",
  yLabel: "Temperature (°C)",
  y: { min: -30, max: 40, step: 10 },
  y2: { min: 0, max: 350, step: 50, label: "Precipitation (mm)" },
  bars: { label: "Precipitation", values: precipitation, tone: 1 },
  series: [{ label: "Temperature", points: temperatures.map((value, index) => [index, value]), tone: 2 }],
});

export const charts = {
  enzymeTemperature: {
    kind: "chart",
    xLabel: "Temperature (°C)",
    yLabel: "Enzyme activity (%)",
    x: { min: 0, max: 100, step: 20 },
    y: { min: 0, max: 100, step: 25 },
    series: [
      { label: "Enzyme A", points: sample(enzymeCurve(37, 22, 9), 0, 100, 2), tone: 1 },
      { label: "Enzyme B", points: sample(enzymeCurve(75, 30, 8), 0, 100, 2), tone: 2, dashed: true },
    ],
  },
  enzymePH: {
    kind: "chart",
    xLabel: "pH",
    yLabel: "Enzyme activity (%)",
    x: { min: 0, max: 14, step: 2 },
    y: { min: 0, max: 100, step: 25 },
    series: [
      { label: "Pepsin (stomach)", points: sample(bell(2, 1.4), 0, 14, 0.25), tone: 1 },
      { label: "Trypsin (small intestine)", points: sample(bell(8, 1.4), 0, 14, 0.25), tone: 2, dashed: true },
    ],
  },
  energyWithEnzyme: {
    kind: "chart",
    xLabel: "Reaction progress",
    yLabel: "Energy",
    x: { min: 0, max: 10, step: 2 },
    y: { min: 0, max: 100, step: 25 },
    hideTicks: true,
    series: [
      { label: "Without enzyme", points: sample(energyCurve(60, 95, 25), 0, 10, 0.1), tone: 1 },
      { label: "With enzyme", points: sample(energyCurve(60, 75, 25), 0, 10, 0.1), tone: 2, dashed: true },
    ],
    markers: [
      { x: 1.5, y: 60, label: "R" },
      { x: 8.5, y: 25, label: "P" },
    ],
  },
  energyEndothermic: {
    kind: "chart",
    xLabel: "Reaction progress",
    yLabel: "Energy",
    x: { min: 0, max: 10, step: 2 },
    y: { min: 0, max: 100, step: 25 },
    hideTicks: true,
    series: [{ label: "Reaction", points: sample(energyCurve(25, 85, 65), 0, 10, 0.1), tone: 3 }],
    markers: [
      { x: 1.5, y: 25, label: "R" },
      { x: 8.5, y: 65, label: "P" },
    ],
  },
  substrateRate: {
    kind: "chart",
    xLabel: "Substrate concentration",
    yLabel: "Reaction rate",
    x: { min: 0, max: 20, step: 5 },
    y: { min: 0, max: 100, step: 25 },
    hideTicks: true,
    series: [{ label: "Reaction rate", points: sample((s) => (100 * s) / (2.5 + s), 0, 20, 0.25), tone: 1 }],
    markers: [
      { x: 2, y: 44.4, label: "A" },
      { x: 17, y: 87.2, label: "B" },
    ],
  },
  populationGrowth: {
    kind: "chart",
    xLabel: "Time (years)",
    yLabel: "Population size",
    x: { min: 0, max: 20, step: 5 },
    y: { min: 0, max: 1200, step: 300 },
    series: [
      { label: "Deer population", points: sample((t) => 1000 / (1 + 49 * Math.exp(-0.55 * t)), 0, 20, 0.25), tone: 4 },
    ],
    hLines: [{ y: 1000, label: "Dashed line" }],
    markers: [
      { x: 3, y: 1000 / (1 + 49 * Math.exp(-0.55 * 3)), label: "A" },
      { x: 7, y: 1000 / (1 + 49 * Math.exp(-0.55 * 7)), label: "B" },
      { x: 16, y: 1000 / (1 + 49 * Math.exp(-0.55 * 16)), label: "C" },
    ],
  },
  predatorPrey: {
    kind: "chart",
    xLabel: "Time (years)",
    yLabel: "Population (thousands)",
    x: { min: 0, max: 20, step: 5 },
    y: { min: 0, max: 100, step: 25 },
    series: [
      { label: "Hares", points: sample((t) => 50 + 35 * Math.sin((t * Math.PI) / 5), 0, 20, 0.2), tone: 3 },
      {
        label: "Lynx",
        points: sample((t) => 22 + 12 * Math.sin(((t - 1.6) * Math.PI) / 5), 0, 20, 0.2),
        tone: 1,
        dashed: true,
      },
    ],
  },
  fertilizer: {
    kind: "chart",
    categories: ["0 g", "5 g", "10 g", "15 g", "20 g"],
    xLabel: "Fertilizer added per week",
    yLabel: "Average plant height (cm)",
    y: { min: 0, max: 30, step: 10 },
    bars: { label: "Plant height", values: [12, 17, 22, 25, 25], tone: 3 },
  },
  catalaseFoam: {
    kind: "chart",
    categories: ["4 °C", "22 °C", "37 °C", "60 °C", "90 °C"],
    xLabel: "Temperature of the liver",
    yLabel: "Foam height (cm)",
    y: { min: 0, max: 6, step: 2 },
    bars: { label: "Foam height", values: [1.5, 3.2, 5.1, 1.2, 0.1], tone: 2 },
  },
  lightPhotosynthesis: {
    kind: "chart",
    xLabel: "Light intensity (% of full sun)",
    yLabel: "O₂ bubbles per minute",
    x: { min: 0, max: 100, step: 20 },
    y: { min: 0, max: 40, step: 10 },
    series: [
      { label: "Bubbles", points: sample((light) => (40 * light) / (25 + light) * 1.15, 0, 100, 2), tone: 4 },
    ],
  },
  directionalSelection: {
    kind: "chart",
    xLabel: "Beak depth",
    yLabel: "Number of birds",
    x: { min: 0, max: 10, step: 2 },
    y: { min: 0, max: 100, step: 25 },
    hideTicks: true,
    series: [
      { label: "Before", points: sample(bell(4, 1.5, 90), 0, 10, 0.1), tone: 1, dashed: true },
      { label: "After", points: sample(bell(6.3, 1.5, 90), 0, 10, 0.1), tone: 2 },
    ],
  },
  stabilizingSelection: {
    kind: "chart",
    xLabel: "Birth weight",
    yLabel: "Number of babies",
    x: { min: 0, max: 10, step: 2 },
    y: { min: 0, max: 100, step: 25 },
    hideTicks: true,
    series: [
      { label: "Before", points: sample(bell(5, 2, 60), 0, 10, 0.1), tone: 1, dashed: true },
      { label: "After", points: sample(bell(5, 0.9, 95), 0, 10, 0.1), tone: 2 },
    ],
  },
  disruptiveSelection: {
    kind: "chart",
    xLabel: "Shell color (light → dark)",
    yLabel: "Number of snails",
    x: { min: 0, max: 10, step: 2 },
    y: { min: 0, max: 100, step: 25 },
    hideTicks: true,
    series: [
      { label: "Before", points: sample(bell(5, 1.8, 85), 0, 10, 0.1), tone: 1, dashed: true },
      { label: "After", points: sample((x) => bell(2.4, 1.1, 70)(x) + bell(7.6, 1.1, 70)(x), 0, 10, 0.1), tone: 2 },
    ],
  },
  climateRainforest: climograph(
    [27, 27, 27, 27, 27, 27, 27, 28, 28, 28, 28, 27],
    [260, 290, 300, 290, 250, 120, 90, 60, 80, 120, 180, 220],
  ),
  climateDesert: climograph(
    [13, 15, 18, 22, 27, 32, 35, 34, 31, 24, 17, 12],
    [20, 20, 25, 8, 3, 1, 25, 25, 15, 15, 15, 25],
  ),
  climateTundra: climograph(
    [-26, -28, -26, -18, -7, 2, 5, 4, -1, -9, -18, -24],
    [5, 5, 4, 5, 5, 8, 25, 25, 18, 12, 7, 5],
  ),
  climateTemperate: climograph(
    [-2, 0, 5, 11, 17, 22, 24, 23, 19, 13, 6, 1],
    [80, 70, 90, 90, 100, 95, 105, 95, 90, 85, 90, 85],
  ),
};

// food web: `FoodWeb`. Nodes at { x, y } on a 100 × 64 grid; each edge
// [from, to] is an arrow pointing the way energy flows (to the eater).
export const foodWebs = {
  meadow: {
    kind: "foodWeb",
    nodes: {
      grass: { label: "Grass", x: 50, y: 58 },
      grasshopper: { label: "Grasshopper", x: 18, y: 42 },
      rabbit: { label: "Rabbit", x: 82, y: 42 },
      mouse: { label: "Mouse", x: 50, y: 36 },
      frog: { label: "Frog", x: 14, y: 22 },
      snake: { label: "Snake", x: 36, y: 12 },
      fox: { label: "Fox", x: 84, y: 16 },
      hawk: { label: "Hawk", x: 60, y: 4 },
    },
    edges: [
      ["grass", "grasshopper"],
      ["grass", "rabbit"],
      ["grass", "mouse"],
      ["grasshopper", "frog"],
      ["grasshopper", "mouse"],
      ["frog", "snake"],
      ["mouse", "snake"],
      ["mouse", "hawk"],
      ["mouse", "fox"],
      ["rabbit", "fox"],
      ["rabbit", "hawk"],
      ["snake", "hawk"],
    ],
  },
  ocean: {
    kind: "foodWeb",
    nodes: {
      phytoplankton: { label: "Phytoplankton", x: 50, y: 58 },
      zooplankton: { label: "Zooplankton", x: 50, y: 40 },
      herring: { label: "Herring", x: 50, y: 22 },
      seal: { label: "Seal", x: 50, y: 4 },
    },
    edges: [
      ["phytoplankton", "zooplankton"],
      ["zooplankton", "herring"],
      ["herring", "seal"],
    ],
  },
};

// cell: `CellDiagram` draws each kind; a question's `labels` maps a letter to
// one of its parts.
export const cellParts = {
  animal: ["membrane", "nucleus", "mitochondrion", "ribosome", "cytoplasm"],
  plant: ["wall", "membrane", "nucleus", "chloroplast", "vacuole", "mitochondrion"],
  bacterium: ["wall", "membrane", "dna", "ribosome", "flagellum", "cytoplasm"],
};

export const cellPartNames = {
  membrane: "Cell membrane",
  wall: "Cell wall",
  nucleus: "Nucleus",
  mitochondrion: "Mitochondrion",
  chloroplast: "Chloroplast",
  ribosome: "Ribosome",
  cytoplasm: "Cytoplasm",
  vacuole: "Central vacuole",
  dna: "DNA (no nucleus)",
  flagellum: "Flagellum",
};

// pH scale: `PhScale`, with lettered substances at their pH.
export const phScales = {
  household: {
    kind: "phScale",
    markers: [
      { ph: 1.5, label: "A", name: "Stomach acid" },
      { ph: 4.2, label: "B", name: "Tomato juice" },
      { ph: 7, label: "C", name: "Pure water" },
      { ph: 9, label: "D", name: "Baking soda" },
      { ph: 12.5, label: "E", name: "Bleach" },
    ],
  },
};
