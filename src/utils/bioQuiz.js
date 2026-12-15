import { bioQuestionTypes } from "../data/contextQuiz.js";
import { bioConceptQuestions, bioVocabScenarios } from "../data/bio/bioQuestions.js";
import { cellPartNames, cellParts } from "../data/bio/bioVisuals.js";
import { getElement } from "../data/bio/periodicTable.js";
import { shuffle } from "./shuffle.js";

// Builds the Bio Midterms Context quiz: every question is multiple choice,
// grouped into pools by type (bioQuestionTypes order) for `buildQuiz`. The
// quiz mode picks the vocab pools, the concept pools or both. Only the
// concepts and terms in `words` (the picked units) are used.

const isNumeric = (text) => /^[−-]?[\d,]*\.?\d+( kcal)?$/.test(text);
const toNumber = (text) => Number(text.replace("−", "-").replace(/[^\d.-]/g, ""));

// The answer and its wrong options, shuffled, or in numeric order when they
// are all numbers.
const optionsFor = (answer, wrong) => {
  const options = [answer, ...wrong.filter((option, index) => option !== answer && wrong.indexOf(option) === index)];
  return options.every(isNumeric) ? options.sort((a, b) => toNumber(a) - toNumber(b)) : shuffle(options);
};

const visualLabel = (visual) => {
  if (!visual) return undefined;
  if (visual.kind === "chart") return visual.id.startsWith("climate") ? "Climograph" : "Graph";
  return {
    foodWeb: "Food web",
    cell: "Cell diagram",
    phScale: "pH scale",
    molecule: "3D molecule",
    atom: "Atom model",
    atomPair: "Atom models",
    pyramid: "Energy pyramid",
  }[visual.kind];
};

const question = ({ id, type, concept, prompt, answer, wrong, info, visual, subject, periodicTable, summary }) => ({
  id,
  type,
  topic: concept,
  // Shown beside the type chip; never for vocab, where it is the answer.
  heading: type.startsWith("vocab") ? undefined : concept,
  label: visualLabel(visual),
  prompt,
  subject,
  answer,
  options: optionsFor(answer, wrong),
  typeable: false,
  info,
  visual,
  periodicTable,
  summary,
});

// ── Vocab ──────────────────────────────────────────────────────

// Up to `count` other entries, those from the same unit first.
const othersFor = (entry, pool, count = 3) => {
  const others = pool.filter((other) => other !== entry);
  const sameUnit = shuffle(others.filter((other) => other.list === entry.list));
  const rest = shuffle(others.filter((other) => other.list !== entry.list));
  return [...sameUnit, ...rest].slice(0, count);
};

const vocabDefinitionQuestions = (vocab) =>
  vocab.flatMap((entry) => [
    question({
      id: `bio:vocab:${entry.word}:term`,
      type: "vocabDefinition",
      concept: entry.word,
      prompt: "Which term matches this definition?",
      subject: { kind: "term", label: "Definition", text: entry.definition },
      answer: entry.word,
      wrong: othersFor(entry, vocab).map((other) => other.word),
    }),
    question({
      id: `bio:vocab:${entry.word}:definition`,
      type: "vocabDefinition",
      concept: entry.word,
      prompt: "What does this term mean?",
      subject: { kind: "term", label: "Term", text: entry.word },
      answer: entry.definition,
      wrong: othersFor(entry, vocab).map((other) => other.definition),
    }),
  ]);

const vocabScenarioQuestions = (vocab) =>
  vocab
    .filter((entry) => bioVocabScenarios[entry.word])
    .map((entry) => {
      const scenario = bioVocabScenarios[entry.word];
      return question({
        id: `bio:scenario:${entry.word}`,
        type: "vocabScenario",
        concept: entry.word,
        prompt: scenario.q,
        answer: entry.word,
        wrong: scenario.w,
        info: `${entry.word}: ${entry.definition}`,
      });
    });

// ── Hand-written concept questions ─────────────────────────────

const writtenConceptQuestions = (concepts) =>
  concepts.flatMap((concept) =>
    (bioConceptQuestions[concept] ?? []).map((item, index) =>
      question({
        id: `bio:concept:${concept}:${index}`,
        type: !item.visual ? "concept" : item.visual.kind === "molecule" ? "molecule" : "diagram",
        concept,
        prompt: item.q,
        answer: item.a,
        wrong: item.w,
        info: item.why,
        visual: item.visual,
      }),
    ),
  );

// ── Atoms and ions ─────────────────────────────────────────────

// Each element's most common mass number (1–20) and other isotopes worth asking about.
const MAIN_MASS = [1, 4, 7, 9, 11, 12, 14, 16, 19, 20, 23, 24, 27, 28, 31, 32, 35, 40, 39, 40];
const OTHER_ISOTOPES = {
  1: [2, 3],
  2: [3],
  3: [6],
  5: [10],
  6: [13, 14],
  7: [15],
  8: [17, 18],
  10: [22],
  12: [25, 26],
  14: [29, 30],
  16: [34],
  17: [37],
  18: [36],
  19: [41],
  20: [44],
};
// Common ions: [atomic number, charge].
const IONS = [
  [1, 1],
  [3, 1],
  [4, 2],
  [7, -3],
  [8, -2],
  [9, -1],
  [11, 1],
  [12, 2],
  [13, 3],
  [15, -3],
  [16, -2],
  [17, -1],
  [19, 1],
  [20, 2],
];
const ANION_NAMES = { 7: "Nitride", 8: "Oxide", 9: "Fluoride", 15: "Phosphide", 16: "Sulfide", 17: "Chloride" };
const SUPERSCRIPT = { 1: "", 2: "²", 3: "³" };

const chargeText = (charge) => (charge === 0 ? "" : `${SUPERSCRIPT[Math.abs(charge)]}${charge > 0 ? "⁺" : "⁻"}`);
const ionSymbol = (number, charge) => `${getElement(number).symbol}${chargeText(charge)}`;
const particleLabel = (number, charge) => {
  const element = getElement(number);
  if (charge === 0) return `${element.name} atom (${element.symbol})`;
  const name = charge < 0 ? (ANION_NAMES[number] ?? element.name) : element.name;
  return `${name} ion (${ionSymbol(number, charge)})`;
};
const elementLabel = (number) => `${getElement(number).name} (${getElement(number).symbol})`;
const isotopeLabel = (number, mass) => `${getElement(number).name}-${mass}`;
const count = (number, noun) => `${number} ${noun}${number === 1 ? "" : "s"}`;
const describeModel = (protons, neutrons, electrons) =>
  `Model: ${count(protons, "proton")}, ${count(neutrons, "neutron")}, ${count(electrons, "electron")}`;

// The first few distinct values from `candidates` that pass `keep`.
const pick = (candidates, keep, count = 3) => {
  const picked = [];
  candidates.forEach((candidate) => {
    if (picked.length < count && keep(candidate) && !picked.includes(candidate)) picked.push(candidate);
  });
  return picked;
};
const inRange = (number) => number >= 1 && number <= 36;

const atomQuestions = (concepts) => {
  const has = (concept) => concepts.includes(concept);
  const questions = [];
  const calculations = "Subatomic particle calculations";
  const ionsConcept = "Ions vs. isotopes";
  const diagram = "Atom diagram";

  if (has(calculations)) {
    // Which element is this neutral atom?
    MAIN_MASS.forEach((mass, index) => {
      const protons = index + 1;
      const neutrons = mass - protons;
      questions.push(
        question({
          id: `bio:atom:element:${protons}`,
          type: "atom",
          concept: calculations,
          prompt: "Which element does this atom model show?",
          answer: elementLabel(protons),
          wrong: pick([neutrons, protons + 1, protons - 1, protons + 2, protons - 2, protons + 3], (n) => inRange(n) && n !== protons).map(
            elementLabel,
          ),
          info: `It has ${protons} protons, so its atomic number is ${protons}: ${getElement(protons).name}. Neutrons and electrons don't decide the element.`,
          visual: { kind: "atom", protons, neutrons, electrons: protons },
          periodicTable: true,
          summary: describeModel(protons, neutrons, protons),
        }),
      );
    });

    // How many neutrons does an isotope have?
    Object.entries(OTHER_ISOTOPES).forEach(([key, masses]) => {
      const protons = Number(key);
      [MAIN_MASS[protons - 1], ...masses].forEach((mass) => {
        const neutrons = mass - protons;
        questions.push(
          question({
            id: `bio:atom:neutrons:${protons}:${mass}`,
            type: "atom",
            concept: calculations,
            prompt: `How many neutrons are in an atom of ${isotopeLabel(protons, mass).toLowerCase()}?`,
            answer: String(neutrons),
            wrong: pick([protons, mass, mass + protons, neutrons + 1, neutrons - 1, neutrons + 2, neutrons + 3], (n) => n >= 0 && n !== neutrons).map(String),
            info: `${getElement(protons).name} has atomic number ${protons}. Neutrons = mass number − protons = ${mass} − ${protons} = ${neutrons}.`,
            periodicTable: true,
          }),
        );
      });
    });

    // How many electrons does an ion have?
    IONS.forEach(([protons, charge]) => {
      const electrons = protons - charge;
      questions.push(
        question({
          id: `bio:atom:electrons:${protons}`,
          type: "atom",
          concept: calculations,
          prompt: `How many electrons does the ion ${ionSymbol(protons, charge)} have?`,
          answer: String(electrons),
          wrong: pick([protons, protons + charge, MAIN_MASS[protons - 1], electrons + 1, electrons - 1, electrons + 2, electrons + 3], (n) => n >= 0 && n !== electrons).map(
            String,
          ),
          info: `${getElement(protons).name} has ${protons} protons. A charge of ${charge > 0 ? "+" : "−"}${Math.abs(charge)} means it ${charge > 0 ? "lost" : "gained"} ${Math.abs(charge)} electron${Math.abs(charge) > 1 ? "s" : ""}: ${protons} ${charge > 0 ? "−" : "+"} ${Math.abs(charge)} = ${electrons}.`,
          periodicTable: true,
        }),
      );
    });
  }

  if (has(ionsConcept)) {
    // Which atom or ion is this?
    IONS.forEach(([protons, charge]) => {
      const electrons = protons - charge;
      const neutrons = MAIN_MASS[protons - 1] - protons;
      const sameElectrons = IONS.filter(([p, c]) => p !== protons && p - c === electrons).map(([p, c]) => particleLabel(p, c));
      const wrong = pick(
        [
          particleLabel(protons, 0),
          ...(electrons > 0 ? [particleLabel(electrons, 0)] : []),
          ...shuffle(sameElectrons),
          particleLabel(protons + 1, 0),
          particleLabel(protons + 2, 0),
        ],
        (label) => label !== particleLabel(protons, charge),
      );
      questions.push(
        question({
          id: `bio:atom:ion:${protons}`,
          type: "atom",
          concept: ionsConcept,
          prompt: "Which atom or ion does this model show?",
          answer: particleLabel(protons, charge),
          wrong,
          info: `${protons} protons make it ${getElement(protons).name}. With ${electrons} electrons, its charge is ${protons} − ${electrons} = ${charge > 0 ? "+" : "−"}${Math.abs(charge)}.`,
          visual: { kind: "atom", protons, neutrons, electrons },
          periodicTable: true,
          summary: describeModel(protons, neutrons, electrons),
        }),
      );
    });

    // Which isotope is this?
    Object.entries(OTHER_ISOTOPES).forEach(([key, masses]) => {
      const protons = Number(key);
      masses.forEach((mass) => {
        const neutrons = mass - protons;
        questions.push(
          question({
            id: `bio:atom:isotope:${protons}:${mass}`,
            type: "atom",
            concept: ionsConcept,
            prompt: "Which isotope does this atom model show?",
            answer: isotopeLabel(protons, mass),
            wrong: pick(
              [
                isotopeLabel(protons, MAIN_MASS[protons - 1]),
                ...(inRange(neutrons) && neutrons !== protons ? [isotopeLabel(neutrons, mass)] : []),
                isotopeLabel(protons, neutrons),
                isotopeLabel(protons, mass + 1),
                ...(inRange(protons + 1) ? [isotopeLabel(protons + 1, mass)] : []),
              ],
              (label) => label !== isotopeLabel(protons, mass),
            ),
            info: `${protons} protons make it ${getElement(protons).name}; ${protons} protons + ${neutrons} neutrons = mass number ${mass}.`,
            visual: { kind: "atom", protons, neutrons, electrons: protons },
            periodicTable: true,
            summary: describeModel(protons, neutrons, protons),
          }),
        );
      });
    });

    // How are these two particles related?
    const RELATIONS = [
      "Isotopes of the same element",
      "An atom and an ion of the same element",
      "Atoms of two different elements",
      "Exactly the same kind of atom",
    ];
    const pairs = [];
    Object.entries(OTHER_ISOTOPES).forEach(([key, masses]) => {
      const protons = Number(key);
      const main = MAIN_MASS[protons - 1] - protons;
      pairs.push({
        answer: RELATIONS[0],
        atoms: [
          { protons, neutrons: main, electrons: protons },
          { protons, neutrons: masses[0] - protons, electrons: protons },
        ],
        why: "Both have the same number of protons, so they are the same element, but their neutrons differ.",
      });
    });
    IONS.forEach(([protons, charge]) => {
      const neutrons = MAIN_MASS[protons - 1] - protons;
      pairs.push({
        answer: RELATIONS[1],
        atoms: [
          { protons, neutrons, electrons: protons },
          { protons, neutrons, electrons: protons - charge },
        ],
        why: "Same protons and neutrons, but one has a different number of electrons, so it is an ion.",
      });
    });
    [
      [6, 14, 7, 14],
      [18, 40, 20, 40],
      [5, 11, 6, 12],
      [7, 14, 8, 16],
      [1, 3, 2, 3],
    ].forEach(([p1, m1, p2, m2]) => {
      pairs.push({
        answer: RELATIONS[2],
        atoms: [
          { protons: p1, neutrons: m1 - p1, electrons: p1 },
          { protons: p2, neutrons: m2 - p2, electrons: p2 },
        ],
        why: "They have different numbers of protons, so they are different elements, even if their masses match.",
      });
    });
    pairs.forEach(({ answer, atoms, why }, index) => {
      const [first, second] = Math.random() < 0.5 ? atoms : [...atoms].reverse();
      questions.push(
        question({
          id: `bio:atom:pair:${index}`,
          type: "atom",
          concept: ionsConcept,
          prompt: "How are particles X and Y related?",
          answer,
          wrong: RELATIONS.filter((relation) => relation !== answer),
          info: why,
          visual: { kind: "atomPair", atoms: [first, second] },
          summary: `X: ${first.protons}p, ${first.neutrons}n, ${first.electrons}e · Y: ${second.protons}p, ${second.neutrons}n, ${second.electrons}e`,
        }),
      );
    });
  }

  if (has(diagram)) {
    // Which part is labeled? A fresh lettering each time.
    const PARTS = { proton: "Proton", neutron: "Neutron", electron: "Electron", nucleus: "Nucleus" };
    [4, 6, 8].forEach((protons) => {
      const letters = shuffle(["A", "B", "C", "D"]);
      const labels = Object.fromEntries(Object.keys(PARTS).map((part, index) => [part, letters[index]]));
      Object.entries(labels).forEach(([part, letter]) => {
        questions.push(
          question({
            id: `bio:atom:label:${protons}:${part}`,
            type: "atom",
            concept: diagram,
            prompt: `Which part of the atom is labeled ${letter}?`,
            answer: PARTS[part],
            wrong: Object.values(PARTS).filter((name) => name !== PARTS[part]),
            info: {
              proton: "Protons (+) sit in the nucleus.",
              neutron: "Neutrons (no charge) sit in the nucleus with the protons.",
              electron: "Electrons (−) move in shells around the nucleus.",
              nucleus: "The nucleus is the dense center holding the protons and neutrons.",
            }[part],
            visual: {
              kind: "atom",
              protons,
              neutrons: MAIN_MASS[protons - 1] - protons,
              electrons: protons,
              labels,
              hideLegend: true,
            },
          }),
        );
      });
    });
  }

  return questions;
};

// ── Energy pyramids ────────────────────────────────────────────

const LEVELS = ["Producers", "Primary consumers", "Secondary consumers", "Tertiary consumers"];
const kcal = (value) => `${value.toLocaleString("en-US", { maximumFractionDigits: 2 })} kcal`;

const pyramidQuestions = (concepts) => {
  const concept = "Energy pyramid calculations";
  if (!concepts.includes(concept)) return [];
  const questions = [];
  [1000, 5000, 10000, 20000, 50000, 100000].forEach((producers) => {
    const values = LEVELS.map((_, level) => producers / 10 ** level);
    const add = (id, prompt, shown, asked, info, wrong) =>
      questions.push(
        question({
          id: `bio:pyramid:${producers}:${id}`,
          type: "diagram",
          concept,
          prompt,
          answer: kcal(values[asked]),
          wrong: wrong.map(kcal),
          info,
          visual: {
            kind: "pyramid",
            levels: LEVELS.map((label, level) => ({
              label,
              value: level === asked ? "?" : shown.includes(level) ? kcal(values[level]) : "",
            })),
          },
          summary: `Producers: ${kcal(producers)}`,
        }),
      );
    add(
      "top",
      "About how much energy reaches the tertiary consumers?",
      [0],
      3,
      `Only about 10% passes up each level: ${kcal(producers)} → ${kcal(values[1])} → ${kcal(values[2])} → ${kcal(values[3])}.`,
      [values[2], values[3] / 10, producers * 0.3],
    );
    add(
      "secondary",
      "About how much energy reaches the secondary consumers?",
      [0],
      2,
      `10% of ${kcal(producers)} is ${kcal(values[1])}, and 10% of that is ${kcal(values[2])}.`,
      [values[1], values[3], producers * 0.2],
    );
    add(
      "producers",
      "The primary consumers get the energy shown. About how much energy did the producers have?",
      [1],
      0,
      `The primary consumers get about 10% of the producers' energy, so the producers had about 10 × ${kcal(values[1])} = ${kcal(producers)}.`,
      [values[1], values[1] * 2, producers * 10],
    );
  });
  return questions;
};

// ── Cell diagrams ──────────────────────────────────────────────

const CELL_PART_INFO = {
  membrane: "The cell membrane is the thin boundary that controls what enters and leaves the cell.",
  wall: "The cell wall is the stiff outer layer of plant and bacterial cells.",
  nucleus: "The nucleus holds most of a eukaryotic cell's DNA.",
  mitochondrion: "Mitochondria release energy from food through cellular respiration.",
  chloroplast: "Chloroplasts capture sunlight for photosynthesis.",
  ribosome: "Ribosomes are tiny dots that build proteins.",
  cytoplasm: "The cytoplasm is the jelly-like fluid that fills the cell.",
  vacuole: "The large central vacuole stores water and helps hold up a plant cell.",
  dna: "A prokaryote's DNA floats in the cytoplasm, with no nucleus around it.",
  flagellum: "The flagellum is a whip-like tail used for moving.",
};

const cellLabelQuestions = (concepts) => {
  const concept = "Prokaryotic vs. eukaryotic cells";
  if (!concepts.includes(concept)) return [];
  return Object.entries(cellParts).flatMap(([id, parts]) => {
    const chosen = shuffle(parts).slice(0, 4);
    const labels = Object.fromEntries(chosen.map((part, index) => [part, "ABCD"[index]]));
    return chosen.map((part) =>
      question({
        id: `bio:cell:${id}:${part}`,
        type: "diagram",
        concept,
        prompt: `Which structure is labeled ${labels[part]}?`,
        answer: cellPartNames[part],
        wrong: shuffle(parts.filter((other) => other !== part))
          .slice(0, 3)
          .map((other) => cellPartNames[other]),
        info: CELL_PART_INFO[part],
        visual: { kind: "cell", id, labels },
      }),
    );
  });
};

// Every question for the picked words and mode, grouped by type.
export const buildBioQuestionPools = (words, mode = "both") => {
  const concepts = words.filter((entry) => entry.type === "Concept").map((entry) => entry.word);
  const vocab = words.filter((entry) => entry.type === "Vocabulary");
  const all = [
    ...vocabDefinitionQuestions(vocab),
    ...vocabScenarioQuestions(vocab),
    ...writtenConceptQuestions(concepts),
    ...atomQuestions(concepts),
    ...pyramidQuestions(concepts),
    ...cellLabelQuestions(concepts),
  ];
  return bioQuestionTypes.map((type) =>
    mode === "both" || mode === type.group ? all.filter((item) => item.type === type.key) : [],
  );
};
