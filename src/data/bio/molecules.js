// Ball-and-stick molecule models for the Bio Context quiz, drawn by
// `MoleculeModel`. Each is { atoms: [{ el, x, y, z, tag }], bonds: [{ a, b,
// order, kind }] }, in bond-length units with y pointing up. `tag` is a small
// label beside an atom (a charge such as "δ−"). A bond's `kind` is "covalent"
// (solid, `order` lines), "hydrogen" (dashed) or "ionic" (dotted).

const toRadians = (degrees) => (degrees * Math.PI) / 180;

// Builds a molecule atom by atom. Each step is [element, from, angle, options]:
// the atom is placed one bond from atom `from` (an earlier step's index) in
// the direction `angle` (degrees, counterclockwise from the right), lifted
// toward or away from the viewer by `dz` so the model has depth when turned.
// `order` is the bond's order; `rings` lists extra bonds as [a, b, order].
const build = (steps, rings = []) => {
  const atoms = [];
  const bonds = [];
  steps.forEach(([el, from, angle = 0, options = {}]) => {
    const { order = 1, dz = 0, tag } = options;
    if (from === null) {
      atoms.push({ el, x: 0, y: 0, z: 0, tag });
      return;
    }
    const parent = atoms[from];
    const length = options.length ?? (el === "H" || parent.el === "H" ? 0.72 : 1);
    const flat = Math.sqrt(Math.max(length * length - dz * dz, 0.05));
    atoms.push({
      el,
      x: parent.x + Math.cos(toRadians(angle)) * flat,
      y: parent.y + Math.sin(toRadians(angle)) * flat,
      z: parent.z + dz,
      tag,
    });
    bonds.push({ a: from, b: atoms.length - 1, order, kind: "covalent" });
  });
  rings.forEach(([a, b, order = 1]) => bonds.push({ a, b, order, kind: "covalent" }));
  return { atoms, bonds };
};

// A molecule from fixed 3D coordinates: atoms as [el, x, y, z, tag] and bonds
// as [a, b, order, kind].
const fixed = (atoms, bonds) => ({
  atoms: atoms.map(([el, x, y, z, tag]) => ({ el, x, y, z, tag })),
  bonds: bonds.map(([a, b, order = 1, kind = "covalent"]) => ({ a, b, order, kind })),
});

// Two hydrogens on one carbon, splayed around `outward` and in front of and
// behind the page, as an sp3 carbon's are.
const twoH = (from, outward) => [
  ["H", from, outward - 32, { dz: 0.45 }],
  ["H", from, outward + 32, { dz: -0.45 }],
];

// A straight-chain fatty acid with `carbons` carbons, drawn as a zigzag from
// the carboxyl group. `doubleAt` (if given) puts a C=C between that carbon
// (counting the carboxyl carbon as 1) and the next.
const fattyAcid = (carbons, doubleAt) => {
  const steps = [
    ["C", null],
    ["O", 0, 90, { order: 2 }],
    ["O", 0, 210],
    ["H", 2, 150],
  ];
  let previous = 0;
  for (let n = 2; n <= carbons; n++) {
    const direction = n % 2 === 0 ? -30 : 30;
    steps.push(["C", previous, direction, { order: n - 1 === doubleAt ? 2 : 1 }]);
    const index = steps.length - 1;
    const outward = direction === -30 ? -90 : 90;
    const inDouble = n === doubleAt || n - 1 === doubleAt;
    if (n === carbons) {
      steps.push(["H", index, direction, { dz: 0 }]);
      steps.push(...twoH(index, outward));
    } else if (inDouble) {
      steps.push(["H", index, outward]);
    } else {
      steps.push(...twoH(index, outward));
    }
    previous = index;
  }
  return build(steps);
};

// Glucose (alpha, ring form). Ring: O, C1, C2, C3, C4, C5; up/down groups in
// the usual ring drawing are in front of and behind the page here.
const glucose = build(
  [
    ["O", null], // 0 ring O
    ["C", 0, -30, { dz: -0.15 }], // 1 C1
    ["C", 1, -90, { dz: 0.15 }], // 2 C2
    ["C", 2, -150, { dz: -0.15 }], // 3 C3
    ["C", 3, 150, { dz: 0.15 }], // 4 C4
    ["C", 4, 90, { dz: -0.15 }], // 5 C5
    ["O", 1, 50, { dz: -0.5 }], // 6 C1–OH
    ["H", 6, 20],
    ["H", 1, 10, { dz: 0.5 }],
    ["O", 2, -10, { dz: -0.5 }], // 9 C2–OH
    ["H", 9, -40],
    ["H", 2, -50, { dz: 0.5 }],
    ["O", 3, -70, { dz: 0.5 }], // 12 C3–OH
    ["H", 12, -110],
    ["H", 3, -110, { dz: -0.5 }],
    ["O", 4, 190, { dz: -0.5 }], // 15 C4–OH
    ["H", 15, 220],
    ["H", 4, 230, { dz: 0.5 }],
    ["C", 5, 130, { dz: 0.5 }], // 18 C6
    ["H", 5, 170, { dz: -0.5 }],
    ["O", 18, 90], // 20 C6–OH
    ["H", 20, 40],
    ["H", 18, 170, { dz: 0.45 }],
    ["H", 18, 170, { dz: -0.45 }],
  ],
  [[5, 0]],
);

// An amino acid: amino group, alpha carbon with H and side chain R, carboxyl.
// `methyl` makes R a CH3 (alanine) instead of an H (glycine).
const aminoAcid = (methyl) =>
  build([
    ["N", null], // 0
    ["H", 0, 90],
    ["H", 0, 210],
    ["C", 0, -30], // 3 alpha carbon
    ["H", 3, 70, { dz: 0.5 }],
    ...(methyl
      ? [
          ["C", 3, -90, { dz: -0.2 }], // 5
          ["H", 5, -150, { dz: 0.35 }],
          ["H", 5, -90, { dz: -0.5 }],
          ["H", 5, -30, { dz: 0.35 }],
        ]
      : [["H", 3, -90, { dz: -0.5 }]]),
    ["C", 3, 30], // carboxyl carbon
  ]);

// Finishes an amino acid's carboxyl group (=O and –OH) on atom `carbon`.
const withCarboxyl = (molecule) => {
  const carbon = molecule.atoms.length - 1;
  const steps = molecule.atoms.map((atom) => atom);
  const add = (el, from, angle, order = 1) => {
    const parent = steps[from];
    const length = el === "H" ? 0.72 : 1;
    steps.push({
      el,
      x: parent.x + Math.cos(toRadians(angle)) * length,
      y: parent.y + Math.sin(toRadians(angle)) * length,
      z: parent.z,
    });
    molecule.bonds.push({ a: from, b: steps.length - 1, order, kind: "covalent" });
  };
  add("O", carbon, 90, 2);
  add("O", carbon, -30);
  add("H", steps.length - 1, 30);
  return { atoms: steps, bonds: molecule.bonds };
};

// Glycine–alanine: two amino acids joined by a peptide bond.
const dipeptide = build([
  ["N", null], // 0
  ["H", 0, 90],
  ["H", 0, 210],
  ["C", 0, -30], // 3 Cα of glycine
  ...twoH(3, -90),
  ["C", 3, 30], // 6 carbonyl C
  ["O", 6, 90, { order: 2 }],
  ["N", 6, -30], // 8 peptide N
  ["H", 8, -90],
  ["C", 8, 30], // 10 Cα of alanine
  ["H", 10, 50, { dz: 0.5 }],
  ["C", 10, 115, { dz: -0.3 }], // 12 CH3
  ["H", 12, 175, { dz: 0.35 }],
  ["H", 12, 115, { dz: -0.5 }],
  ["H", 12, 60, { dz: 0.35 }],
  ["C", 10, -30], // 16 carboxyl C
  ["O", 16, -90, { order: 2 }],
  ["O", 16, 30],
  ["H", 18, -30],
]);

// A DNA nucleotide (deoxycytidine monophosphate): phosphate, deoxyribose and
// the base cytosine.
const nucleotide = build(
  [
    ["O", null], // 0 O4' (ring)
    ["C", 0, -36], // 1 C1'
    ["C", 1, -108], // 2 C2'
    ["C", 2, 180], // 3 C3'
    ["C", 3, 108], // 4 C4'
    ["H", 1, 60, { dz: 0.55 }],
    ...twoH(2, -54),
    ["O", 3, -150, { dz: -0.5 }], // 8 O3'
    ["H", 8, -110],
    ["H", 3, -100, { dz: 0.5 }],
    ["H", 4, 210, { dz: -0.5 }],
    ["C", 4, 150, { dz: 0.4 }], // 12 C5'
    ["H", 12, 70, { dz: 0.45 }],
    ["H", 12, 110, { dz: -0.45 }],
    ["O", 12, 210], // 15 O5'
    ["P", 15, 180], // 16
    ["O", 16, 90, { order: 2 }],
    ["O", 16, 180], // 18
    ["H", 18, 210],
    ["O", 16, -90], // 20
    ["H", 20, -150],
    // Cytosine, joined at N1 to C1'.
    ["N", 1, 0], // 22 N1
    ["C", 22, -60], // 23 C2
    ["O", 23, -120, { order: 2 }],
    ["N", 23, 0], // 25 N3
    ["C", 25, 60, { order: 2 }], // 26 C4
    ["N", 26, 0], // 27 amino N
    ["H", 27, 30],
    ["H", 27, -30],
    ["C", 26, 120], // 30 C5
    ["H", 30, 60],
    ["C", 30, 180, { order: 2 }], // 32 C6
    ["H", 32, 120],
  ],
  [
    [4, 0],
    [32, 22],
  ],
);

// Methane, ammonia and the other small molecules use measured 3D shapes.
const t = 0.6;
const methane = fixed(
  [
    ["C", 0, 0, 0],
    ["H", t, t, t],
    ["H", t, -t, -t],
    ["H", -t, t, -t],
    ["H", -t, -t, t],
  ],
  [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
  ],
);

const ammonia = fixed(
  [
    ["N", 0, 0.25, 0],
    ["H", 0.94, -0.13, 0],
    ["H", -0.47, -0.13, 0.81],
    ["H", -0.47, -0.13, -0.81],
  ],
  [
    [0, 1],
    [0, 2],
    [0, 3],
  ],
);

const water = fixed(
  [
    ["O", 0, 0.2, 0],
    ["H", 0.76, -0.39, 0],
    ["H", -0.76, -0.39, 0],
  ],
  [
    [0, 1],
    [0, 2],
  ],
);

// Water with its partial charges shown.
const polarWater = fixed(
  [
    ["O", 0, 0.2, 0, "δ−"],
    ["H", 0.76, -0.39, 0, "δ+"],
    ["H", -0.76, -0.39, 0, "δ+"],
  ],
  [
    [0, 1],
    [0, 2],
  ],
);

// Two water molecules joined by a hydrogen bond (dashed).
const waterPair = fixed(
  [
    ["O", 0, 0, 0, "δ−"],
    ["H", 0.76, -0.59, 0, "δ+"],
    ["H", -0.76, -0.59, 0, "δ+"],
    ["O", 2.21, -1.71, 0, "δ−"],
    ["H", 2.46, -2.64, 0, "δ+"],
    ["H", 3.05, -1.24, 0.2, "δ+"],
  ],
  [
    [0, 1],
    [0, 2],
    [3, 4],
    [3, 5],
    [1, 3, 1, "hydrogen"],
  ],
);

const carbonDioxide = fixed(
  [
    ["O", -1.16, 0, 0],
    ["C", 0, 0, 0],
    ["O", 1.16, 0, 0],
  ],
  [
    [0, 1, 2],
    [1, 2, 2],
  ],
);

const oxygen = fixed(
  [
    ["O", -0.6, 0, 0],
    ["O", 0.6, 0, 0],
  ],
  [[0, 1, 2]],
);

const hydrogenPeroxide = fixed(
  [
    ["O", -0.73, 0, 0],
    ["O", 0.73, 0, 0],
    ["H", -1.0, 0.92, 0],
    ["H", 1.0, -0.33, 0.86],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 3],
  ],
);

// A small piece of a salt crystal: sodium and chloride ions alternating at
// the corners of a cube, held by ionic attractions (dotted).
const saltCrystal = (() => {
  const corners = [];
  [-1, 1].forEach((x) =>
    [-1, 1].forEach((y) =>
      [-1, 1].forEach((z) => {
        const sodium = x * y * z > 0;
        corners.push(sodium ? ["Na", x * 1.1, y * 1.1, z * 1.1, "+"] : ["Cl", x * 1.1, y * 1.1, z * 1.1, "−"]);
      }),
    ),
  );
  const bonds = [];
  corners.forEach((a, i) =>
    corners.forEach((b, j) => {
      const sameSides = [1, 2, 3].filter((k) => a[k] === b[k]).length;
      if (i < j && sameSides === 2) bonds.push([i, j, 1, "ionic"]);
    }),
  );
  return fixed(corners, bonds);
})();

// Every model by id, with its name and formula (shown after answering).
export const molecules = {
  water: { name: "water", formula: "H₂O", ...water },
  polarWater: { name: "water", formula: "H₂O", ...polarWater },
  waterPair: { name: "two water molecules", formula: "H₂O", ...waterPair },
  carbonDioxide: { name: "carbon dioxide", formula: "CO₂", ...carbonDioxide },
  oxygen: { name: "oxygen gas", formula: "O₂", ...oxygen },
  hydrogenPeroxide: { name: "hydrogen peroxide", formula: "H₂O₂", ...hydrogenPeroxide },
  methane: { name: "methane", formula: "CH₄", ...methane },
  ammonia: { name: "ammonia", formula: "NH₃", ...ammonia },
  saltCrystal: { name: "sodium chloride (table salt)", formula: "NaCl", ...saltCrystal },
  glucose: { name: "glucose", formula: "C₆H₁₂O₆", ...glucose },
  glycine: { name: "glycine (an amino acid)", formula: "C₂H₅NO₂", ...withCarboxyl(aminoAcid(false)) },
  alanine: { name: "alanine (an amino acid)", formula: "C₃H₇NO₂", ...withCarboxyl(aminoAcid(true)) },
  dipeptide: { name: "a dipeptide (glycine–alanine)", formula: "C₅H₁₀N₂O₃", ...dipeptide },
  saturatedFattyAcid: { name: "a saturated fatty acid", formula: "C₈H₁₆O₂", ...fattyAcid(8) },
  unsaturatedFattyAcid: { name: "an unsaturated fatty acid", formula: "C₈H₁₄O₂", ...fattyAcid(8, 4) },
  nucleotide: { name: "a DNA nucleotide", formula: "C₉H₁₄N₃O₇P", ...nucleotide },
};
