// Hand-written multiple-choice questions for the Bio Midterms Context quiz,
// aligned with NGSS high school life science (HS-LS1, HS-LS2, HS-LS4) and
// HS-PS1 for the chemistry unit, at an honors level.
//
// `bioConceptQuestions[concept]` holds questions for one concept row of the
// CSV: { q, a, w (three wrong options), why (shown after answering), visual }.
// `visual` points at a graph or diagram: { kind: "chart" | "foodWeb" |
// "phScale", id } from bioVisuals.js, { kind: "cell", id } or { kind:
// "molecule", id } from molecules.js.
//
// `bioVocabScenarios[term]` holds real-world examples whose answer is the term
// itself: { q, w (three wrong terms), why }.
//
// Atom and ion models, energy pyramids and cell labels are generated in
// src/utils/bioQuiz.js.

const chart = (id) => ({ kind: "chart", id });
const molecule = (id) => ({ kind: "molecule", id });
const web = (id) => ({ kind: "foodWeb", id });
const cell = (id) => ({ kind: "cell", id });

// What each macromolecule's model shows, for the "Which type?" questions.
const MACROMOLECULES = ["Carbohydrate", "Lipid", "Protein", "Nucleic acid"];
const macromolecule = (id, answer, why) => ({
  q: "Which type of macromolecule is this molecule part of?",
  a: answer,
  w: MACROMOLECULES.filter((type) => type !== answer),
  why,
  visual: molecule(id),
});

const BIOMES = ["Tropical rainforest", "Desert", "Tundra", "Temperate deciduous forest"];
const biome = (id, answer, why) => ({
  q: "Which biome does this climograph most likely show?",
  a: answer,
  w: BIOMES.filter((type) => type !== answer),
  why,
  visual: chart(id),
});

const SELECTION = ["Directional selection", "Stabilizing selection", "Disruptive selection", "No selection"];
const selection = (id, answer, why) => ({
  q: "Which pattern of natural selection does this graph show? (dashed = before, solid = after)",
  a: answer,
  w: SELECTION.filter((type) => type !== answer),
  why,
  visual: chart(id),
});

const CELL_TYPES = ["Prokaryotic cell", "Eukaryotic animal cell", "Eukaryotic plant cell", "Virus"];
const cellType = (id, answer, why) => ({
  q: "What type of cell is shown?",
  a: answer,
  w: CELL_TYPES.filter((type) => type !== answer),
  why,
  visual: cell(id),
});

export const bioConceptQuestions = {
  // ── Chemistry ──────────────────────────────────────────────
  "Experimental design": [
    {
      q: "Students gave bean plants different amounts of fertilizer each week. What is the independent variable?",
      a: "The amount of fertilizer added",
      w: ["The average plant height", "The type of bean plant", "The amount of water given"],
      why: "The independent variable is the one the scientist changes on purpose.",
      visual: chart("fertilizer"),
    },
    {
      q: "In this fertilizer experiment, what is the dependent variable?",
      a: "The average plant height",
      w: ["The amount of fertilizer", "The number of weeks", "The size of the pots"],
      why: "The dependent variable is what is measured: it depends on the independent variable.",
      visual: chart("fertilizer"),
    },
    {
      q: "Which group is the control group in this experiment?",
      a: "The plants given 0 g of fertilizer",
      w: ["The plants given 20 g", "The plants given 10 g", "Every plant that got fertilizer"],
      why: "The control group gets no treatment, so the other groups can be compared to it.",
      visual: chart("fertilizer"),
    },
    {
      q: "Which of these should stay constant in the fertilizer experiment?",
      a: "The amount of water and light each plant gets",
      w: ["The amount of fertilizer", "The height of the plants", "Which plants get fertilizer"],
      why: "Constants are kept the same for every group, so only the independent variable can explain the results.",
    },
    {
      q: "A student tests whether music changes how fast mice finish a maze. What is the dependent variable?",
      a: "The time it takes to finish the maze",
      w: ["Whether music is played", "The shape of the maze", "The number of mice"],
      why: "Time is what gets measured; the music is what the student changes.",
    },
    {
      q: "Why should an experiment use many test subjects and be repeated?",
      a: "So the results are reliable and not just due to chance",
      w: ["So the independent variable changes more", "So no control group is needed", "So the hypothesis is proven correct"],
      why: "More trials make it less likely that one odd result drives the conclusion.",
    },
    {
      q: "What does the experimental group get that the control group does not?",
      a: "The treatment (the independent variable being tested)",
      w: ["The constants", "The dependent variable", "Nothing; both groups are treated the same"],
      why: "Only the experimental group receives the change being tested.",
    },
  ],
  "Graph analysis": [
    {
      q: "What trend does this graph show from 0 g to 15 g of fertilizer?",
      a: "Plant height increases as fertilizer increases",
      w: ["Plant height decreases as fertilizer increases", "Plant height stays the same", "There is no pattern"],
      why: "Each bar from 0 g to 15 g is taller than the one before it.",
      visual: chart("fertilizer"),
    },
    {
      q: "What happens to plant height between 15 g and 20 g of fertilizer?",
      a: "It levels off: more fertilizer adds no extra growth",
      w: ["It keeps rising at the same rate", "It drops sharply", "It doubles"],
      why: "The 15 g and 20 g bars are the same height, so the effect has leveled off.",
      visual: chart("fertilizer"),
    },
    {
      q: "What happens to the bubble rate as light gets brighter past about 60%?",
      a: "It still rises, but more and more slowly",
      w: ["It rises faster and faster", "It drops to zero", "It stops being measured"],
      why: "The curve flattens: something other than light starts to limit photosynthesis.",
      visual: chart("lightPhotosynthesis"),
    },
    {
      q: "About how many bubbles per minute were made at 20% light?",
      a: "About 20",
      w: ["About 5", "About 35", "About 40"],
      why: "Go up from 20 on the x-axis to the curve, then across to the y-axis: about 20.",
      visual: chart("lightPhotosynthesis"),
    },
    {
      q: "Which statement best describes the two populations on this graph?",
      a: "When hares increase, lynx increase a little later",
      w: ["Lynx always peak before hares", "Neither population changes", "Both peak at exactly the same time"],
      why: "Each lynx peak comes shortly after a hare peak.",
      visual: chart("predatorPrey"),
    },
    {
      q: "Which variable usually goes on a graph's x-axis?",
      a: "The independent variable",
      w: ["The dependent variable", "The constants", "The control group"],
      why: "The x-axis shows what was changed; the y-axis shows what was measured.",
    },
    {
      q: "Which kind of graph best shows how something changes continuously over time?",
      a: "A line graph",
      w: ["A pie chart", "A bar graph of separate categories", "A Venn diagram"],
      why: "Line graphs connect measurements so the trend over time is easy to see.",
    },
  ],
  "Subatomic particle calculations": [
    {
      q: "What does an element's atomic number tell you?",
      a: "The number of protons in each atom",
      w: ["The number of neutrons", "Protons plus neutrons", "The number of electron shells"],
      why: "Every atom of an element has the same number of protons: its atomic number.",
    },
    {
      q: "How do you find the number of neutrons in an atom?",
      a: "Mass number − atomic number",
      w: ["Atomic number − mass number", "Mass number + atomic number", "It always equals the number of protons"],
      why: "The mass number counts protons + neutrons, so subtract the protons.",
    },
    {
      q: "In a neutral atom, the number of electrons equals the number of…",
      a: "Protons",
      w: ["Neutrons", "Protons plus neutrons", "Electron shells"],
      why: "Equal positive and negative charges cancel out, so the atom is neutral.",
    },
    {
      q: "Why are electrons left out of the mass number?",
      a: "Their mass is tiny compared to protons and neutrons",
      w: ["They have no charge", "They are inside the nucleus", "They weigh as much as a proton"],
      why: "An electron's mass is about 1/1,836 of a proton's.",
    },
  ],
  "Atom diagram": [
    {
      q: "Where are an atom's protons and neutrons found?",
      a: "In the nucleus",
      w: ["In the electron shells", "Orbiting the nucleus", "Spread evenly through the atom"],
      why: "Protons and neutrons are packed in the nucleus; electrons move around it.",
    },
    {
      q: "Which subatomic particle has no charge?",
      a: "Neutron",
      w: ["Proton", "Electron", "Nucleus"],
      why: "Protons are positive, electrons are negative and neutrons are neutral.",
    },
    {
      q: "What is the overall charge of an atom's nucleus?",
      a: "Positive",
      w: ["Negative", "Neutral", "It changes constantly"],
      why: "The nucleus holds the positive protons and neutral neutrons.",
    },
    {
      q: "Most of an atom's volume is…",
      a: "Space around the nucleus where electrons move",
      w: ["The nucleus", "Neutrons", "Tightly packed protons"],
      why: "The nucleus is tiny; the electrons occupy a much larger region around it.",
    },
  ],
  "Ions vs. isotopes": [
    {
      q: "Carbon-12 and carbon-14 are…",
      a: "Isotopes: same protons, different neutrons",
      w: ["Ions: same protons, different electrons", "Two different elements", "Identical atoms"],
      why: "Both have 6 protons (carbon), but 6 vs. 8 neutrons.",
    },
    {
      q: "What happens when a chlorine atom gains one electron?",
      a: "It becomes a negative ion (Cl⁻)",
      w: ["It becomes a positive ion (Cl⁺)", "It becomes an isotope of chlorine", "It becomes argon"],
      why: "One extra electron gives 17 protons and 18 electrons: a charge of −1.",
    },
    {
      q: "What happens when a sodium atom loses one electron?",
      a: "It becomes a positive ion (Na⁺)",
      w: ["It becomes a negative ion (Na⁻)", "It becomes neon", "Its mass number drops by one"],
      why: "11 protons and 10 electrons give a charge of +1. It is still sodium: protons didn't change.",
    },
    {
      q: "Which change would turn an atom into a different element?",
      a: "Changing its number of protons",
      w: ["Changing its number of neutrons", "Changing its number of electrons", "Heating it up"],
      why: "The number of protons defines the element.",
    },
    {
      q: "Isotopes of the same element have different…",
      a: "Mass numbers",
      w: ["Atomic numbers", "Numbers of protons", "Chemical symbols"],
      why: "Different numbers of neutrons change the mass number, not the atomic number.",
    },
  ],
  "Types of chemical bonds": [
    {
      q: "What holds the particles in this crystal together?",
      a: "Ionic bonds",
      w: ["Covalent bonds", "Hydrogen bonds", "Peptide bonds"],
      why: "Na⁺ and Cl⁻ ions have opposite charges and attract each other: ionic bonds.",
      visual: molecule("saltCrystal"),
    },
    {
      q: "What kind of bond is the dashed line between the two water molecules?",
      a: "Hydrogen bond",
      w: ["Covalent bond", "Ionic bond", "Peptide bond"],
      why: "A slightly positive H of one water molecule is attracted to the slightly negative O of another.",
      visual: molecule("waterPair"),
    },
    {
      q: "What kind of bonds hold this molecule's atoms together?",
      a: "Covalent bonds (shared electrons)",
      w: ["Ionic bonds (transferred electrons)", "Hydrogen bonds", "No bonds at all"],
      why: "Carbon and hydrogen are both nonmetals that share electron pairs: covalent bonds.",
      visual: molecule("methane"),
    },
    {
      q: "Each C–O connection in this molecule is drawn with two lines. What does that mean?",
      a: "Two pairs of electrons are shared (a double bond)",
      w: ["One pair of electrons is shared", "The electrons are transferred (ionic)", "It is a hydrogen bond"],
      why: "Each line stands for one shared pair, so two lines make a double covalent bond.",
      visual: molecule("carbonDioxide"),
    },
    {
      q: "In an ionic bond, electrons are…",
      a: "Transferred from one atom to another",
      w: ["Shared equally", "Shared between two hydrogens", "Destroyed"],
      why: "One atom gives electrons away and the other takes them, forming oppositely charged ions.",
    },
    {
      q: "Which of these bonds is the weakest?",
      a: "Hydrogen bond",
      w: ["Covalent bond", "Ionic bond", "They are all equally strong"],
      why: "Hydrogen bonds are attractions between partial charges, much weaker than covalent or ionic bonds.",
    },
  ],
  "Water polarity": [
    {
      q: "Why is the oxygen end of this water molecule slightly negative (δ−)?",
      a: "Oxygen pulls the shared electrons closer to itself",
      w: ["Oxygen has extra protons", "Hydrogen gives oxygen its neutrons", "Water steals electrons from the air"],
      why: "Oxygen attracts electrons more strongly than hydrogen, so the electrons spend more time near it.",
      visual: molecule("polarWater"),
    },
    {
      q: "What shape helps make this molecule polar?",
      a: "Bent, with both hydrogens on one side",
      w: ["A straight line", "A flat ring", "A pyramid with four hydrogens"],
      why: "Because it's bent, the δ+ hydrogens are on one side and the δ− oxygen on the other.",
      visual: molecule("water"),
    },
    {
      q: "Which statement describes a polar molecule?",
      a: "It has a slightly positive end and a slightly negative end",
      w: ["It has a full positive charge", "It has no charge anywhere", "It is made of ions"],
      why: "Polar molecules share electrons unequally, giving partial charges at each end.",
    },
    {
      q: "Because water is polar, water molecules…",
      a: "Attract each other through hydrogen bonds",
      w: ["Repel each other", "Form ionic bonds with each other", "Cannot dissolve anything"],
      why: "The δ+ H of one molecule is drawn to the δ− O of the next.",
    },
  ],
  "Cohesion vs. adhesion": [
    {
      q: "Water forms round beads on a freshly waxed car. Which property is mainly responsible?",
      a: "Cohesion",
      w: ["Adhesion", "Evaporation", "Density"],
      why: "The water molecules attract each other more than they attract the wax.",
    },
    {
      q: "Water climbs up a paper towel dipped in a spill. Which property is mainly responsible?",
      a: "Adhesion",
      w: ["Cohesion alone", "High specific heat", "Density"],
      why: "Water is attracted to the towel's fibers, a different substance.",
    },
    {
      q: "A water strider walks on a pond's surface. Which property makes this possible?",
      a: "Cohesion (surface tension)",
      w: ["Adhesion", "Ionic bonding", "High heat of vaporization"],
      why: "Water molecules at the surface hold tightly to each other, forming a 'skin'.",
    },
    {
      q: "Water rises through thin tubes in a plant's stem. Which properties help?",
      a: "Both cohesion and adhesion",
      w: ["Only adhesion", "Only cohesion", "Neither; only gravity"],
      why: "Water sticks to the tube walls (adhesion) and pulls the molecules behind it along (cohesion).",
    },
    {
      q: "Raindrops stick to a glass window. This shows…",
      a: "Adhesion",
      w: ["Cohesion", "Evaporation", "Density"],
      why: "Water is attracted to the glass, a different substance.",
    },
  ],
  "What water can dissolve": [
    {
      q: "Which of these dissolves easily in water?",
      a: "Table salt",
      w: ["Vegetable oil", "Candle wax", "Butter"],
      why: "Salt is ionic, and water's charged ends pull its ions apart.",
    },
    {
      q: "Why doesn't oil dissolve in water?",
      a: "Oil is nonpolar, so water isn't attracted to it",
      w: ["Oil is too heavy", "Oil is ionic", "Oil is polar"],
      why: "Water dissolves charged and polar substances; nonpolar oil has no charges to attract it.",
    },
    {
      q: "Water dissolves substances that are…",
      a: "Polar or ionic",
      w: ["Only nonpolar", "Only metals", "Only fats"],
      why: "Water's partial charges attract other charged or polar particles.",
    },
    {
      q: "What happens when this crystal is dropped into water?",
      a: "Water molecules pull the ions apart and surround them",
      w: ["Nothing; it can't dissolve", "The ions share electrons with water", "The crystal turns into oil"],
      why: "The δ− oxygens surround Na⁺ and the δ+ hydrogens surround Cl⁻, so the salt dissolves.",
      visual: molecule("saltCrystal"),
    },
    {
      q: "What does 'like dissolves like' mean?",
      a: "Polar dissolves polar; nonpolar dissolves nonpolar",
      w: ["Everything dissolves in water", "Only identical molecules can mix", "Solids dissolve only solids"],
      why: "Substances mix when their particles attract each other in similar ways.",
    },
  ],
  "Components of a solution": [
    {
      q: "In salt water, what is the solute?",
      a: "Salt",
      w: ["Water", "Salt water", "The container"],
      why: "The solute is the substance that gets dissolved.",
    },
    {
      q: "In sweet tea, what is the solvent?",
      a: "Water",
      w: ["Sugar", "Tea leaves", "The sweet tea itself"],
      why: "The solvent does the dissolving and is usually present in the largest amount.",
    },
    {
      q: "Air is about 78% nitrogen. In air, nitrogen is the…",
      a: "Solvent",
      w: ["Solute", "Product", "Catalyst"],
      why: "The substance present in the largest amount is the solvent, even in a gas mixture.",
    },
    {
      q: "Sugar is stirred into water until it disappears evenly. What is the mixture called?",
      a: "A solution",
      w: ["A solute", "A solvent", "A polymer"],
      why: "Solute + solvent = solution, a mixture that is the same throughout.",
    },
    {
      q: "Why is water called the 'universal solvent'?",
      a: "It dissolves more substances than any other liquid",
      w: ["It dissolves every substance", "It is a solute in every solution", "It is the only liquid on Earth"],
      why: "Water's polarity lets it dissolve many polar and ionic substances, but not nonpolar ones.",
    },
  ],
  "Properties of water": [
    {
      q: "Why does ice float on liquid water?",
      a: "Hydrogen bonds hold ice in an open pattern, so it is less dense",
      w: ["Ice is denser than water", "Ice has a smaller mass than water", "Ice repels liquid water"],
      why: "In ice, molecules are held farther apart, so the same mass takes up more space.",
    },
    {
      q: "How does floating ice help fish survive winter?",
      a: "It insulates the water below so it stays liquid",
      w: ["It heats the lake bottom", "It adds oxygen to the water", "It makes the lake freeze solid faster"],
      why: "A layer of ice on top keeps the water underneath from freezing.",
    },
    {
      q: "Coastal cities have milder temperatures than inland cities. Which property of water explains this?",
      a: "High specific heat",
      w: ["Low density of ice", "Adhesion", "Cohesion"],
      why: "Water absorbs and releases a lot of heat with only small temperature changes.",
    },
    {
      q: "Sweating cools you down. Which property of water explains this?",
      a: "High heat of vaporization",
      w: ["Low density of ice", "Cohesion", "Adhesion"],
      why: "Evaporating sweat carries a lot of heat away from your skin.",
    },
    {
      q: "What does it mean that water has a high specific heat?",
      a: "It takes a lot of energy to change its temperature",
      w: ["It heats up very quickly", "It boils at a low temperature", "It is denser as a solid"],
      why: "That's why oceans and your body's water keep temperatures stable.",
    },
  ],
  "Acids, bases, and pH": [
    {
      q: "Which substance on this scale is the most acidic?",
      a: "A: stomach acid",
      w: ["B: tomato juice", "C: pure water", "E: bleach"],
      why: "The lower the pH, the more acidic the substance.",
      visual: { kind: "phScale", id: "household" },
    },
    {
      q: "Which substance on this scale is a base?",
      a: "D: baking soda",
      w: ["A: stomach acid", "B: tomato juice", "C: pure water"],
      why: "Bases have a pH above 7.",
      visual: { kind: "phScale", id: "household" },
    },
    {
      q: "Pure water has a pH of 7. What does that tell you?",
      a: "It is neutral",
      w: ["It is a strong acid", "It is a weak acid", "It is a strong base"],
      why: "At pH 7, H⁺ and OH⁻ are balanced.",
      visual: { kind: "phScale", id: "household" },
    },
    {
      q: "Acids release which ion into a solution?",
      a: "Hydrogen ions (H⁺)",
      w: ["Hydroxide ions (OH⁻)", "Sodium ions (Na⁺)", "Chloride ions (Cl⁻)"],
      why: "More H⁺ means a more acidic solution and a lower pH.",
    },
    {
      q: "Bases release or produce which ion in water?",
      a: "Hydroxide ions (OH⁻)",
      w: ["Hydrogen ions (H⁺)", "Chloride ions (Cl⁻)", "Sodium ions (Na⁺)"],
      why: "OH⁻ ions make a solution basic and raise its pH.",
    },
    {
      q: "A solution has an H⁺ concentration of 10⁻⁴ M. What is its pH?",
      a: "4",
      w: ["−4", "10", "0.0001"],
      why: "pH = −log[H⁺], so 10⁻⁴ gives a pH of 4.",
    },
    {
      q: "A solution at pH 3 has how many times more H⁺ than one at pH 5?",
      a: "100 times",
      w: ["2 times", "10 times", "1,000 times"],
      why: "Each pH step is 10×, so two steps is 10 × 10 = 100×.",
    },
  ],
  "Four macromolecules": [
    macromolecule(
      "glucose",
      "Carbohydrate",
      "Only C, H and O, in about a 1:2:1 ratio, in a ring with many –OH groups: this is glucose, a sugar.",
    ),
    macromolecule(
      "alanine",
      "Protein",
      "It has nitrogen in an amino group (–NH₂) and a carboxyl group (–COOH): an amino acid, the monomer of proteins.",
    ),
    macromolecule(
      "glycine",
      "Protein",
      "An amino group with nitrogen on one end and a carboxyl group on the other: an amino acid.",
    ),
    macromolecule(
      "dipeptide",
      "Protein",
      "Two amino acids joined by a peptide bond (C–N). Long chains of these make proteins.",
    ),
    macromolecule(
      "saturatedFattyAcid",
      "Lipid",
      "A long chain of carbon and hydrogen with very little oxygen and no nitrogen: a fatty acid.",
    ),
    macromolecule(
      "unsaturatedFattyAcid",
      "Lipid",
      "A long hydrocarbon chain with a carboxyl group: a fatty acid. The C=C double bond makes it unsaturated.",
    ),
    macromolecule(
      "nucleotide",
      "Nucleic acid",
      "It contains phosphorus in a phosphate group, a five-carbon sugar and a nitrogen base: a nucleotide.",
    ),
    {
      q: "Which elements make up this molecule?",
      a: "Carbon, hydrogen and oxygen",
      w: ["Carbon, hydrogen, oxygen and nitrogen", "Carbon and hydrogen only", "Carbon, hydrogen, oxygen, nitrogen and phosphorus"],
      why: "Carbohydrates like glucose contain only C, H and O.",
      visual: molecule("glucose"),
    },
    {
      q: "Which element is found in nucleic acids but not in carbohydrates?",
      a: "Phosphorus",
      w: ["Carbon", "Oxygen", "Hydrogen"],
      why: "Nucleotides have a phosphate group; sugars are only C, H and O.",
    },
    {
      q: "Which two macromolecules always contain nitrogen?",
      a: "Proteins and nucleic acids",
      w: ["Carbohydrates and lipids", "Lipids and proteins", "Carbohydrates and nucleic acids"],
      why: "Amino acids have an amino group, and nucleotides have nitrogen bases.",
    },
    {
      q: "Which macromolecule is made of C, H and O but has much less oxygen than a carbohydrate?",
      a: "Lipids",
      w: ["Proteins", "Nucleic acids", "Carbohydrates"],
      why: "Fats are mostly long C–H chains with only a little oxygen.",
    },
  ],
  "Macromolecule monomers, functions, examples": [
    {
      q: "This molecule is a monomer. What kind of polymer do many of them build?",
      a: "Carbohydrates such as starch",
      w: ["Proteins", "Nucleic acids", "Fats"],
      why: "Glucose (a monosaccharide) links into starch, glycogen and cellulose.",
      visual: molecule("glucose"),
    },
    {
      q: "Many molecules like this join together to form…",
      a: "A protein",
      w: ["Starch", "DNA", "A fat"],
      why: "This is an amino acid, the monomer of proteins.",
      visual: molecule("alanine"),
    },
    {
      q: "Many molecules like this join together to form…",
      a: "DNA or RNA",
      w: ["A protein", "Cellulose", "A fat"],
      why: "This is a nucleotide, the monomer of nucleic acids.",
      visual: molecule("nucleotide"),
    },
    {
      q: "What is the monomer of proteins?",
      a: "Amino acids",
      w: ["Monosaccharides", "Nucleotides", "Fatty acids"],
      why: "Proteins are chains of amino acids.",
    },
    {
      q: "Which macromolecule stores genetic information?",
      a: "Nucleic acids",
      w: ["Carbohydrates", "Lipids", "Proteins"],
      why: "DNA and RNA are nucleic acids.",
    },
    {
      q: "Which macromolecule is the body's main source of quick energy?",
      a: "Carbohydrates",
      w: ["Nucleic acids", "Proteins", "Lipids"],
      why: "Sugars like glucose are broken down quickly for energy.",
    },
    {
      q: "Enzymes, antibodies and hemoglobin are all examples of…",
      a: "Proteins",
      w: ["Carbohydrates", "Lipids", "Nucleic acids"],
      why: "Proteins do many jobs: speeding reactions, fighting disease and carrying oxygen.",
    },
    {
      q: "Which macromolecule stores long-term energy and forms cell membranes?",
      a: "Lipids",
      w: ["Carbohydrates", "Nucleic acids", "Proteins"],
      why: "Fats store energy, and phospholipids make up cell membranes.",
    },
    {
      q: "Cellulose in plant cell walls is an example of a…",
      a: "Carbohydrate",
      w: ["Lipid", "Protein", "Nucleic acid"],
      why: "Cellulose is a long chain of glucose units.",
    },
  ],
  "Reactants and products": [
    {
      q: "In 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂, which are the reactants?",
      a: "CO₂ and H₂O",
      w: ["C₆H₁₂O₆ and O₂", "Only O₂", "CO₂ and O₂"],
      why: "Reactants are on the left side of the arrow.",
    },
    {
      q: "In C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + energy, which are the products?",
      a: "CO₂, H₂O and energy",
      w: ["C₆H₁₂O₆ and O₂", "Only glucose", "O₂ and CO₂"],
      why: "Products are on the right side of the arrow.",
    },
    {
      q: "What does the arrow in a chemical equation mean?",
      a: "'Yields' or 'changes into'",
      w: ["'Equals exactly'", "'Is added to'", "'Is a catalyst'"],
      why: "Reactants on the left change into products on the right.",
    },
    {
      q: "Why must each type of atom appear the same number of times on both sides of an equation?",
      a: "Atoms are rearranged, not created or destroyed",
      w: ["Products are always heavier", "Reactants disappear", "Catalysts add atoms"],
      why: "Matter is conserved in chemical reactions.",
    },
    {
      q: "In 2H₂O₂ → 2H₂O + O₂, what is this molecule?",
      a: "A reactant",
      w: ["A product", "An enzyme", "A solvent"],
      why: "This is hydrogen peroxide (H₂O₂), on the left side of the arrow.",
      visual: molecule("hydrogenPeroxide"),
    },
    {
      q: "In 2H₂O₂ → 2H₂O + O₂, what is this molecule?",
      a: "A product",
      w: ["A reactant", "An enzyme", "A substrate"],
      why: "This is oxygen gas (O₂), on the right side of the arrow.",
      visual: molecule("oxygen"),
    },
  ],
  "Purpose of enzymes": [
    {
      q: "What is the main job of an enzyme?",
      a: "To speed up chemical reactions",
      w: ["To supply energy to reactions", "To become a product", "To slow reactions down"],
      why: "Enzymes are biological catalysts.",
    },
    {
      q: "How does the enzyme change the reaction on this graph?",
      a: "It lowers the activation energy",
      w: ["It raises the energy of the products", "It makes the reaction endothermic", "It adds energy to the reactants"],
      why: "The dashed curve's hump is lower, so less energy is needed to start the reaction.",
      visual: chart("energyWithEnzyme"),
    },
    {
      q: "Does the enzyme change how much energy this reaction releases overall?",
      a: "No: the reactants (R) and products (P) stay at the same levels",
      w: ["Yes, it releases more energy", "Yes, it absorbs energy instead", "Yes, it makes P higher than R"],
      why: "Only the hump changes; the start and end energy levels are the same with or without the enzyme.",
      visual: chart("energyWithEnzyme"),
    },
    {
      q: "Why can one enzyme molecule be used over and over?",
      a: "It isn't changed or used up by the reaction",
      w: ["It turns into the product", "It is a carbohydrate", "It splits into new enzymes"],
      why: "Catalysts come out of the reaction unchanged.",
    },
    {
      q: "Without enzymes, most reactions in your cells would…",
      a: "Happen too slowly to keep you alive",
      w: ["Happen too quickly", "Need no activation energy", "Release too much energy"],
      why: "Enzymes speed reactions up enough for life to work.",
    },
  ],
  "How enzymes work": [
    {
      q: "Where on an enzyme does the substrate bind?",
      a: "The active site",
      w: ["The product site", "The nucleus", "Anywhere on the enzyme"],
      why: "The active site is the pocket shaped to fit the substrate.",
    },
    {
      q: "Why does each enzyme work on only certain substrates?",
      a: "Its active site's shape fits only certain substrates",
      w: ["Enzymes are too small", "All substrates are the same", "Enzymes need light"],
      why: "Like a key in a lock, the shapes have to match.",
    },
    {
      q: "Put the steps in order: (1) products are released, (2) the substrate binds, (3) the reaction happens at the active site.",
      a: "2 → 3 → 1",
      w: ["1 → 2 → 3", "3 → 2 → 1", "2 → 1 → 3"],
      why: "Bind, react, release, and the enzyme is ready again.",
    },
    {
      q: "Why does the reaction rate level off at point B?",
      a: "All the enzymes' active sites are busy",
      w: ["The enzyme was used up", "The substrate was denatured", "The temperature dropped"],
      why: "Once every enzyme is working, more substrate can't make the reaction go faster.",
      visual: chart("substrateRate"),
    },
    {
      q: "At point A, what would speed up the reaction the most?",
      a: "Adding more substrate",
      w: ["Removing some enzyme", "Cooling it to 0 °C", "Changing the pH far from the optimum"],
      why: "At A many active sites are empty, so more substrate means more reactions.",
      visual: chart("substrateRate"),
    },
  ],
  "Factors affecting enzymes": [
    {
      q: "What is Enzyme A's optimal temperature?",
      a: "About 37 °C",
      w: ["About 0 °C", "About 75 °C", "About 100 °C"],
      why: "Enzyme A's curve peaks at about 37 °C, human body temperature.",
      visual: chart("enzymeTemperature"),
    },
    {
      q: "Enzyme B most likely comes from…",
      a: "Bacteria living in a hot spring",
      w: ["A human", "A fish in icy water", "A houseplant"],
      why: "Enzyme B works best around 75 °C, which only organisms in very hot places need.",
      visual: chart("enzymeTemperature"),
    },
    {
      q: "Why does Enzyme A's activity drop sharply above about 45 °C?",
      a: "The heat denatures it, changing the active site's shape",
      w: ["The substrate runs out", "Its molecules move too slowly", "It turns into a carbohydrate"],
      why: "High heat breaks the bonds holding the enzyme's shape, so the substrate no longer fits.",
      visual: chart("enzymeTemperature"),
    },
    {
      q: "What is pepsin's optimal pH?",
      a: "About 2",
      w: ["About 7", "About 8", "About 12"],
      why: "Pepsin works in the very acidic stomach.",
      visual: chart("enzymePH"),
    },
    {
      q: "Why would pepsin stop working in the small intestine (pH 8)?",
      a: "The pH is far from its optimum, so it changes shape",
      w: ["There's no substrate there", "The temperature is too low", "It gets too much substrate"],
      why: "pH far from the optimum changes the enzyme's shape, so it stops working.",
      visual: chart("enzymePH"),
    },
    {
      q: "Which four factors affect how fast an enzyme works?",
      a: "Temperature, pH, enzyme concentration and substrate concentration",
      w: ["Color, size, shape and light", "Temperature only", "Pressure, gravity, sound and time"],
      why: "Each of these changes how often enzyme and substrate meet, or the enzyme's shape.",
    },
    {
      q: "What happens to most enzymes in cold temperatures?",
      a: "They slow down but are not destroyed",
      w: ["They denature permanently", "They speed up", "They become substrates"],
      why: "Cold slows molecules down; warming them back up restores activity.",
    },
  ],
  "Catalase and hydrogen peroxide": [
    {
      q: "Students added hydrogen peroxide to liver at different temperatures. At which temperature did catalase work best?",
      a: "37 °C",
      w: ["4 °C", "60 °C", "90 °C"],
      why: "The tallest foam (the most oxygen) was made at 37 °C.",
      visual: chart("catalaseFoam"),
    },
    {
      q: "Why was almost no foam made at 90 °C?",
      a: "The heat denatured the catalase",
      w: ["The hydrogen peroxide froze", "Too much oxygen was made", "Catalase works best when hot"],
      why: "Boiling-hot liver's catalase has lost its shape and can't break down hydrogen peroxide.",
      visual: chart("catalaseFoam"),
    },
    {
      q: "Which gas makes the bubbles in this experiment's foam?",
      a: "Oxygen",
      w: ["Carbon dioxide", "Hydrogen", "Nitrogen"],
      why: "Catalase breaks hydrogen peroxide into water and oxygen gas.",
      visual: chart("catalaseFoam"),
    },
    {
      q: "What is the independent variable in this experiment?",
      a: "The temperature of the liver",
      w: ["The foam height", "The amount of hydrogen peroxide", "The kind of liver"],
      why: "Temperature is what the students changed; foam height is what they measured.",
      visual: chart("catalaseFoam"),
    },
    {
      q: "Which equation shows the reaction catalase speeds up?",
      a: "2H₂O₂ → 2H₂O + O₂",
      w: ["H₂O → H₂ + O", "2H₂O + O₂ → 2H₂O₂", "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O"],
      why: "Catalase breaks hydrogen peroxide into water and oxygen.",
    },
    {
      q: "Why do cells need catalase?",
      a: "Hydrogen peroxide is a harmful byproduct that must be broken down",
      w: ["Cells need extra hydrogen peroxide", "It makes glucose", "It builds DNA"],
      why: "Catalase quickly turns toxic hydrogen peroxide into harmless water and oxygen.",
    },
    {
      q: "In the catalase reaction, what is the substrate?",
      a: "Hydrogen peroxide",
      w: ["Catalase", "Water", "Oxygen"],
      why: "The substrate is the molecule the enzyme acts on.",
      visual: molecule("hydrogenPeroxide"),
    },
  ],

  // ── Cells & Human Body ─────────────────────────────────────
  "Prokaryotic vs. eukaryotic cells": [
    cellType("bacterium", "Prokaryotic cell", "Its DNA floats in the cytoplasm with no nucleus, and it has no membrane-bound organelles."),
    cellType("animal", "Eukaryotic animal cell", "It has a nucleus and mitochondria but no cell wall or chloroplasts."),
    cellType("plant", "Eukaryotic plant cell", "It has a nucleus plus a cell wall, chloroplasts and a large central vacuole."),
    {
      q: "Which structure do prokaryotic and eukaryotic cells both have?",
      a: "Ribosomes",
      w: ["A nucleus", "Mitochondria", "Chloroplasts"],
      why: "Every cell makes proteins, so every cell has ribosomes.",
    },
    {
      q: "Which kind of cell is usually larger and more complex?",
      a: "Eukaryotic",
      w: ["Prokaryotic", "They are the same", "Bacterial"],
      why: "Eukaryotic cells have a nucleus and many membrane-bound organelles.",
    },
    {
      q: "Where is the DNA in a prokaryotic cell?",
      a: "Loose in the cytoplasm",
      w: ["Inside a nucleus", "Inside the mitochondria", "In the cell wall"],
      why: "Prokaryotes have no nucleus.",
    },
  ],
  "Cell theory": [
    {
      q: "Which statement is NOT part of the cell theory?",
      a: "All cells have a nucleus",
      w: ["All living things are made of cells", "Cells are the basic unit of life", "All cells come from existing cells"],
      why: "Prokaryotic cells have no nucleus, and they are still cells.",
    },
    {
      q: "A cut on your skin heals as new cells fill it in. Which part of cell theory does this show?",
      a: "All cells come from existing cells",
      w: ["All living things are made of cells", "Cells are the basic unit of life", "Cells contain DNA"],
      why: "The new skin cells come from cells dividing nearby.",
    },
    {
      q: "Is a virus alive according to the cell theory?",
      a: "No, because it is not made of cells",
      w: ["Yes, because it has genetic material", "Yes, because it makes copies of itself", "Yes, because it is very small"],
      why: "The cell theory says all living things are made of cells.",
    },
    {
      q: "Which invention made it possible to develop the cell theory?",
      a: "The microscope",
      w: ["The telescope", "The thermometer", "The computer"],
      why: "Cells are too small to see without magnification.",
    },
  ],
  "Levels of organization (body)": [
    {
      q: "Which list goes from simplest to most complex?",
      a: "Cell → tissue → organ → organ system → organism",
      w: [
        "Tissue → cell → organ → organism → organ system",
        "Organ → tissue → cell → organ system → organism",
        "Cell → organ → tissue → organ system → organism",
      ],
      why: "Cells form tissues, tissues form organs, organs form systems, and systems make an organism.",
    },
    {
      q: "The heart is an example of…",
      a: "An organ",
      w: ["A tissue", "A cell", "An organ system"],
      why: "The heart is made of several tissues working together.",
    },
    {
      q: "Cardiac muscle is an example of…",
      a: "A tissue",
      w: ["An organ", "A cell", "An organ system"],
      why: "It is a group of similar muscle cells working together.",
    },
    {
      q: "The stomach, intestines and liver working together form…",
      a: "An organ system",
      w: ["An organ", "A tissue", "An organism"],
      why: "Several organs working together make the digestive system.",
    },
  ],
  "Human organ systems": [
    {
      q: "Which system carries oxygen and nutrients to cells?",
      a: "Circulatory",
      w: ["Respiratory", "Digestive", "Lymphatic"],
      why: "The heart pumps blood through blood vessels to every cell.",
    },
    {
      q: "Which system exchanges oxygen and carbon dioxide in the lungs?",
      a: "Respiratory",
      w: ["Circulatory", "Excretory", "Integumentary"],
      why: "Gas exchange happens in the lungs' tiny air sacs.",
    },
    {
      q: "Which system uses hormones to send slower, longer-lasting signals?",
      a: "Endocrine",
      w: ["Nervous", "Muscular", "Skeletal"],
      why: "Glands release hormones into the blood.",
    },
    {
      q: "Which system sends fast electrical signals?",
      a: "Nervous",
      w: ["Endocrine", "Lymphatic", "Digestive"],
      why: "Neurons carry quick electrical impulses.",
    },
    {
      q: "The kidneys and bladder belong to which system?",
      a: "Excretory",
      w: ["Digestive", "Circulatory", "Endocrine"],
      why: "The kidneys filter wastes from the blood to make urine.",
    },
    {
      q: "Skin, hair and nails make up which system?",
      a: "Integumentary",
      w: ["Skeletal", "Excretory", "Muscular"],
      why: "The integumentary system covers and protects the body.",
    },
    {
      q: "Which system fights infection and returns fluid to the blood?",
      a: "Lymphatic",
      w: ["Respiratory", "Endocrine", "Integumentary"],
      why: "Lymph vessels and nodes collect fluid and hold white blood cells.",
    },
    {
      q: "Which two systems work together most directly to get oxygen to your cells?",
      a: "Respiratory and circulatory",
      w: ["Digestive and skeletal", "Nervous and integumentary", "Excretory and muscular"],
      why: "The lungs take in oxygen, and the blood carries it to cells.",
    },
    {
      q: "Which system breaks food into molecules the body can absorb?",
      a: "Digestive",
      w: ["Excretory", "Lymphatic", "Endocrine"],
      why: "The digestive system breaks food down and absorbs nutrients.",
    },
  ],
  "Feedback loops": [
    {
      q: "Your body temperature rises, so you sweat until you cool down. What kind of feedback is this?",
      a: "Negative feedback",
      w: ["Positive feedback", "Disruptive selection", "Cell differentiation"],
      why: "The response (cooling) reverses the change (heating), bringing the body back to normal.",
    },
    {
      q: "During childbirth, contractions release a hormone that causes even stronger contractions. What kind of feedback is this?",
      a: "Positive feedback",
      w: ["Negative feedback", "Homeostasis", "Gene flow"],
      why: "The response makes the change bigger until an endpoint (birth) is reached.",
    },
    {
      q: "After a meal, blood sugar rises and insulin brings it back down. What kind of feedback is this?",
      a: "Negative feedback",
      w: ["Positive feedback", "Coevolution", "Natural selection"],
      why: "Insulin reverses the rise, returning blood sugar to its normal range.",
    },
    {
      q: "Platelets at a cut release chemicals that attract more platelets. What kind of feedback is this?",
      a: "Positive feedback",
      w: ["Negative feedback", "Homeostasis", "Commensalism"],
      why: "Each step adds to the change until the clot is formed.",
    },
    {
      q: "What is the main purpose of negative feedback?",
      a: "To keep the body's conditions stable (homeostasis)",
      w: ["To make a change grow bigger", "To stop the body from growing", "To speed up every reaction"],
      why: "Negative feedback reverses changes away from a set point.",
    },
  ],

  // ── Ecology ────────────────────────────────────────────────
  "Ecological levels of organization": [
    {
      q: "Which list goes from smallest to largest?",
      a: "Organism → population → community → ecosystem → biome → biosphere",
      w: [
        "Population → organism → ecosystem → community → biome → biosphere",
        "Organism → community → population → biome → ecosystem → biosphere",
        "Biosphere → biome → ecosystem → community → population → organism",
      ],
      why: "Each level includes everything in the level below it.",
    },
    {
      q: "All the largemouth bass living in one lake make up a…",
      a: "Population",
      w: ["Community", "Ecosystem", "Biome"],
      why: "A population is one species in one area.",
    },
    {
      q: "All the fish, plants and insects in a pond make up a…",
      a: "Community",
      w: ["Population", "Ecosystem", "Biosphere"],
      why: "A community is all the populations of different species in one area.",
    },
    {
      q: "Which is the first level that includes abiotic (nonliving) factors?",
      a: "Ecosystem",
      w: ["Population", "Community", "Organism"],
      why: "An ecosystem is the community plus its physical environment.",
    },
    {
      q: "The tundra, the desert and the tropical rainforest are examples of…",
      a: "Biomes",
      w: ["Populations", "Communities", "Habitats"],
      why: "Biomes are large regions defined by climate and their plant communities.",
    },
  ],
  "Keystone species": [
    {
      q: "Sea otters eat sea urchins, and sea urchins eat kelp. If sea otters disappear, what most likely happens?",
      a: "Sea urchins increase and kelp forests shrink",
      w: ["Kelp forests grow larger", "Sea urchins disappear", "Nothing changes"],
      why: "Without otters to control them, urchins overeat the kelp.",
    },
    {
      q: "What makes a species a keystone species?",
      a: "It affects its ecosystem far more than its numbers suggest",
      w: ["It is the most common species", "It is always the top predator", "It is always a producer"],
      why: "Removing a keystone species changes the whole ecosystem.",
    },
    {
      q: "When wolves returned to Yellowstone, elk grazed less near rivers and willow trees grew back. What does this show?",
      a: "Wolves are a keystone species",
      w: ["Elk are producers", "Willows are predators", "Wolves are decomposers"],
      why: "One predator's return changed the plants and many other species.",
    },
    {
      q: "Beavers build dams that create ponds used by many other species. Beavers are…",
      a: "A keystone species",
      w: ["A producer", "A decomposer", "A parasite"],
      why: "Their dams reshape the habitat that many other species rely on.",
    },
    {
      q: "Removing a keystone species from an ecosystem usually causes…",
      a: "Big changes and a loss of biodiversity",
      w: ["No change", "More biodiversity", "Changes to the keystone species only"],
      why: "Many other species depend on the keystone species' role.",
    },
  ],
  "Importance of producers": [
    {
      q: "Why are producers the base of every food chain?",
      a: "They capture energy from the sun and pass it on to consumers",
      w: ["They eat the most food", "They are the largest organisms", "They break down dead matter"],
      why: "All the energy in a food chain first enters through producers.",
    },
    {
      q: "What would happen to this food web if the grass died out?",
      a: "Every other organism would lose its energy source and decline",
      w: ["Only the rabbits would be affected", "The hawks would increase", "Nothing would change"],
      why: "Every arrow in this web traces back to the grass.",
      visual: web("meadow"),
    },
    {
      q: "Which organism in this food chain is the producer?",
      a: "Phytoplankton",
      w: ["Zooplankton", "Herring", "Seal"],
      why: "Phytoplankton are tiny ocean organisms that photosynthesize.",
      visual: web("ocean"),
    },
    {
      q: "Besides food, which gas do producers release that other organisms need?",
      a: "Oxygen",
      w: ["Carbon dioxide", "Nitrogen", "Methane"],
      why: "Photosynthesis releases oxygen.",
    },
  ],
  "Trophic and consumer levels": [
    {
      q: "What is the grasshopper's trophic level?",
      a: "2nd trophic level (primary consumer)",
      w: ["1st trophic level (producer)", "3rd trophic level (secondary consumer)", "4th trophic level (tertiary consumer)"],
      why: "It eats the producer (grass) directly.",
      visual: web("meadow"),
    },
    {
      q: "In the chain grass → grasshopper → frog → snake, what is the snake?",
      a: "Tertiary consumer (4th trophic level)",
      w: ["Secondary consumer (3rd trophic level)", "Primary consumer (2nd trophic level)", "Producer (1st trophic level)"],
      why: "Count up from grass (1st): grasshopper 2nd, frog 3rd, snake 4th.",
      visual: web("meadow"),
    },
    {
      q: "When the mouse eats a grasshopper, what is the mouse?",
      a: "Secondary consumer (primary carnivore)",
      w: ["Primary consumer (herbivore)", "Producer", "Tertiary consumer (secondary carnivore)"],
      why: "It eats a primary consumer. When it eats grass, it is a primary consumer instead.",
      visual: web("meadow"),
    },
    {
      q: "What do the arrows in this food web show?",
      a: "The direction energy flows, from the food to the eater",
      w: ["Which animal is bigger", "Where animals migrate", "Which animal eats the other, pointing at the food"],
      why: "Arrows point from what is eaten to what eats it.",
      visual: web("meadow"),
    },
    {
      q: "If the frog population crashed, which population would most likely grow at first?",
      a: "Grasshoppers",
      w: ["Snakes", "Hawks", "Foxes"],
      why: "Frogs eat grasshoppers, so fewer frogs means fewer grasshoppers get eaten.",
      visual: web("meadow"),
    },
    {
      q: "Which organisms in this food web are primary consumers?",
      a: "Grasshopper, rabbit and mouse",
      w: ["Frog, snake and hawk", "Grass only", "Fox and hawk"],
      why: "They all eat the grass, a producer.",
      visual: web("meadow"),
    },
    {
      q: "What is the seal in this food chain?",
      a: "Tertiary consumer (secondary carnivore)",
      w: ["Secondary consumer (primary carnivore)", "Primary consumer (herbivore)", "Producer"],
      why: "Phytoplankton 1st, zooplankton 2nd, herring 3rd, seal 4th.",
      visual: web("ocean"),
    },
    {
      q: "What is the herring's trophic level?",
      a: "3rd",
      w: ["1st", "2nd", "4th"],
      why: "Phytoplankton (1st) → zooplankton (2nd) → herring (3rd).",
      visual: web("ocean"),
    },
  ],
  "Energy pyramid calculations": [
    {
      q: "About what percent of energy passes from one trophic level to the next?",
      a: "10%",
      w: ["50%", "90%", "100%"],
      why: "This is the 10% rule.",
    },
    {
      q: "What happens to the other 90% of the energy at each level?",
      a: "It is used for life processes and lost as heat",
      w: ["It is stored for the next level", "It goes back to the producers", "It turns back into sunlight"],
      why: "Organisms use most energy to live, and it leaves as heat.",
    },
    {
      q: "Why are there usually far fewer top predators than herbivores?",
      a: "Less energy is available at higher trophic levels",
      w: ["Predators reproduce faster", "Herbivores eat predators", "Producers prefer herbivores"],
      why: "With only about 10% passed up each level, there is little energy left at the top.",
    },
  ],
  "Species interactions": [
    {
      q: "A clownfish hides in a sea anemone's tentacles and keeps it clean. Both benefit. This is…",
      a: "Mutualism",
      w: ["Parasitism", "Commensalism", "Competition"],
      why: "Both species benefit.",
    },
    {
      q: "A tick feeds on a dog's blood. This is…",
      a: "Parasitism",
      w: ["Mutualism", "Commensalism", "Predation"],
      why: "The tick benefits and the dog is harmed, but not usually killed.",
    },
    {
      q: "Barnacles ride on a whale. The barnacles get around, and the whale is unaffected. This is…",
      a: "Commensalism",
      w: ["Mutualism", "Parasitism", "Competition"],
      why: "One species benefits; the other is neither helped nor harmed.",
    },
    {
      q: "Two lions fight over the same zebra carcass. What kind of interaction is this?",
      a: "Intraspecific competition",
      w: ["Interspecific competition", "Mutualism", "Predation"],
      why: "Competition between members of the same species is intraspecific.",
    },
    {
      q: "Hawks and foxes hunt the same mice in a field. What kind of interaction is this?",
      a: "Interspecific competition",
      w: ["Intraspecific competition", "Mutualism", "Commensalism"],
      why: "Two different species compete for the same resource.",
    },
    {
      q: "Why does each lynx peak come after a hare peak?",
      a: "Lynx numbers grow after their food supply (hares) increases",
      w: ["Lynx eat other lynx", "Hares hunt lynx", "The two populations are unrelated"],
      why: "This is predation: more prey feeds more predators, a little later.",
      visual: chart("predatorPrey"),
    },
    {
      q: "Why does the hare population fall after the lynx population rises?",
      a: "More lynx eat more hares",
      w: ["Hares leave every winter", "Lynx and hares compete for grass", "Hares turn into lynx"],
      why: "More predators means more prey get eaten.",
      visual: chart("predatorPrey"),
    },
  ],
  "Climate factors and zones": [
    {
      q: "Why do cities near the ocean have milder winters and summers?",
      a: "Water heats and cools slowly, evening out nearby temperatures",
      w: ["The ocean produces its own heat", "The ocean blocks sunlight", "Salt in the air warms the land"],
      why: "Water's high specific heat moderates coastal climates.",
    },
    {
      q: "Moist air rises over a mountain and drops rain on the side facing the wind. What is the other side usually like?",
      a: "Dry (a rain shadow)",
      w: ["Very wet", "Always snowy", "Tropical"],
      why: "The air has lost most of its moisture by the time it crosses the mountain.",
    },
    {
      q: "Which climate zone is near the equator?",
      a: "Tropical",
      w: ["Temperate", "Polar", "Arctic"],
      why: "Near the equator, sunlight is strong and direct all year.",
    },
    {
      q: "Why are the poles colder than the equator?",
      a: "Sunlight hits the poles at a low angle, spreading its energy out",
      w: ["The poles are farther from the sun", "The poles have more oceans", "The equator has more volcanoes"],
      why: "The same sunlight covers a larger area at a low angle, so each spot gets less energy.",
    },
    {
      q: "Which climate zone lies between the tropics and the poles and has distinct seasons?",
      a: "Temperate",
      w: ["Tropical", "Polar", "Equatorial"],
      why: "Temperate zones have warm summers and cool or cold winters.",
    },
  ],
  Climographs: [
    biome("climateRainforest", "Tropical rainforest", "It is warm all year (about 27 °C) with heavy rain most months."),
    biome("climateDesert", "Desert", "There is very little precipitation in any month, and summers are hot."),
    biome("climateTundra", "Tundra", "It is below freezing most of the year, with little precipitation."),
    biome(
      "climateTemperate",
      "Temperate deciduous forest",
      "It has four seasons, with cold winters, warm summers and steady rain all year.",
    ),
    {
      q: "On a climograph, what do the bars show?",
      a: "Average monthly precipitation",
      w: ["Average monthly temperature", "Population size", "Elevation"],
      why: "The line shows temperature and the bars show precipitation.",
      visual: chart("climateTemperate"),
    },
    {
      q: "What is the warmest month at this location?",
      a: "July",
      w: ["January", "April", "October"],
      why: "The temperature line peaks in July at about 24 °C.",
      visual: chart("climateTemperate"),
    },
    {
      q: "How many months here have an average temperature above 0 °C?",
      a: "3",
      w: ["0", "6", "9"],
      why: "Only June, July and August are above freezing.",
      visual: chart("climateTundra"),
    },
    {
      q: "Which month has the least precipitation here?",
      a: "August",
      w: ["March", "January", "December"],
      why: "August's bar is the shortest, at about 60 mm.",
      visual: chart("climateRainforest"),
    },
    {
      q: "What most limits plant growth at this location?",
      a: "Water: there is very little precipitation",
      w: ["Cold temperatures", "Too much rain", "Too little sunlight"],
      why: "Every month's bar is tiny, so water is scarce.",
      visual: chart("climateDesert"),
    },
    {
      q: "About how much does the temperature vary between the coldest and warmest months?",
      a: "About 26 °C",
      w: ["About 10 °C", "About 50 °C", "About 2 °C"],
      why: "From about −2 °C in January to about 24 °C in July is a range of 26 °C.",
      visual: chart("climateTemperate"),
    },
  ],
  "Carrying capacity and limiting factors": [
    {
      q: "What does the dashed line at 1,000 deer represent?",
      a: "The carrying capacity",
      w: ["The birth rate", "The starting population", "The number of predators"],
      why: "The population levels off at the largest size the environment can support.",
      visual: chart("populationGrowth"),
    },
    {
      q: "At which point is the population growing fastest?",
      a: "B",
      w: ["A", "C", "It grows at the same rate everywhere"],
      why: "The curve is steepest at B.",
      visual: chart("populationGrowth"),
    },
    {
      q: "Why does growth slow down near point C?",
      a: "Limiting factors like food and space run short",
      w: ["The deer stop reproducing completely", "All the predators disappear", "The carrying capacity keeps rising"],
      why: "As the population nears carrying capacity, resources limit further growth.",
      visual: chart("populationGrowth"),
    },
    {
      q: "A disease spreads faster through a crowded population. This is a…",
      a: "Density-dependent limiting factor",
      w: ["Density-independent limiting factor", "Carrying capacity", "Form of mutualism"],
      why: "Its effect gets stronger as the population gets denser.",
    },
    {
      q: "A wildfire kills deer whether there are 50 or 5,000 of them. This is a…",
      a: "Density-independent limiting factor",
      w: ["Density-dependent limiting factor", "Carrying capacity", "Form of competition"],
      why: "Its effect doesn't depend on how crowded the population is.",
    },
    {
      q: "Which of these is a density-dependent limiting factor?",
      a: "Competition for food",
      w: ["A hurricane", "A drought", "A volcanic eruption"],
      why: "Competition grows stronger as more individuals share the same food.",
    },
  ],

  // ── Evolution ──────────────────────────────────────────────
  "Darwin's natural selection": [
    {
      q: "A frog lays 5,000 eggs, but only a few tadpoles survive to adulthood. Which principle does this show?",
      a: "Overproduction",
      w: ["Variation", "Descent with modification", "Adaptation"],
      why: "Organisms produce more offspring than can survive.",
    },
    {
      q: "In one beetle population, some beetles are green and some are brown. Which principle does this show?",
      a: "Variation",
      w: ["Overproduction", "Descent with modification", "Adaptation"],
      why: "Individuals in a population differ in their traits.",
    },
    {
      q: "Brown beetles are harder for birds to see, so more brown beetles survive and reproduce. Which principle does this show?",
      a: "Adaptation",
      w: ["Variation", "Overproduction", "Descent with modification"],
      why: "A helpful inherited trait becomes more common because its owners survive better.",
    },
    {
      q: "After many generations, a population's descendants look different from their ancestors. Which principle does this show?",
      a: "Descent with modification",
      w: ["Variation", "Overproduction", "Adaptation"],
      why: "Species change over time as helpful traits build up.",
    },
    {
      q: "What must be true of a trait for natural selection to act on it?",
      a: "It must be heritable (passed to offspring)",
      w: ["It must be learned", "Every individual must have it", "It must appear only in adults"],
      why: "Only inherited traits can be passed on and become more common.",
    },
    {
      q: "What evolves through natural selection?",
      a: "Populations, over many generations",
      w: ["Individuals, during their lifetimes", "Only single cells", "Nothing; species never change"],
      why: "An individual's genes don't change; the population's mix of traits does.",
    },
  ],
  "Speciation and reproductive isolation": [
    {
      q: "Two frog species share a pond, but one breeds in spring and the other in summer. Which isolation is this?",
      a: "Temporal isolation",
      w: ["Behavioral isolation", "Geographic isolation", "Mechanical isolation"],
      why: "They reproduce at different times.",
    },
    {
      q: "A new river splits a squirrel population in two. Which isolation is this?",
      a: "Geographic isolation",
      w: ["Temporal isolation", "Behavioral isolation", "Mechanical isolation"],
      why: "A physical barrier separates the populations.",
    },
    {
      q: "Two bird populations sing different mating songs, so females ignore males from the other group. Which isolation is this?",
      a: "Behavioral isolation",
      w: ["Temporal isolation", "Geographic isolation", "Mechanical isolation"],
      why: "Differences in courtship behavior keep them from mating.",
    },
    {
      q: "Two insect species can't mate because their reproductive parts don't fit together. Which isolation is this?",
      a: "Mechanical isolation",
      w: ["Behavioral isolation", "Geographic isolation", "Temporal isolation"],
      why: "Their body structures prevent mating.",
    },
    {
      q: "Why does reproductive isolation lead to new species?",
      a: "Without gene flow, the populations' gene pools change separately",
      w: ["It stops all mutations", "It makes the populations merge", "It increases gene flow"],
      why: "Over time the groups become too different to interbreed.",
    },
  ],
  "Hardy-Weinberg calculations": [
    {
      q: "The recessive allele's frequency (q) is 0.3. What is p?",
      a: "0.7",
      w: ["0.3", "0.09", "0.49"],
      why: "p + q = 1, so p = 1 − 0.3 = 0.7.",
    },
    {
      q: "If q = 0.3, what fraction of the population is homozygous recessive?",
      a: "0.09",
      w: ["0.3", "0.6", "0.49"],
      why: "Homozygous recessive = q² = 0.3 × 0.3 = 0.09.",
    },
    {
      q: "If p = 0.6 and q = 0.4, what is the frequency of heterozygotes?",
      a: "0.48",
      w: ["0.24", "0.36", "0.16"],
      why: "Heterozygotes = 2pq = 2 × 0.6 × 0.4 = 0.48.",
    },
    {
      q: "16% of a population shows the recessive phenotype. What is q?",
      a: "0.4",
      w: ["0.16", "0.84", "0.6"],
      why: "q² = 0.16, so q = √0.16 = 0.4.",
    },
    {
      q: "If p = 0.8, what is the frequency of homozygous dominant individuals?",
      a: "0.64",
      w: ["0.8", "0.32", "0.04"],
      why: "Homozygous dominant = p² = 0.8 × 0.8 = 0.64.",
    },
    {
      q: "A population of 100 has 36 AA, 48 Aa and 16 aa individuals. What is the frequency of allele A?",
      a: "0.6",
      w: ["0.36", "0.4", "0.84"],
      why: "A alleles = 2 × 36 + 48 = 120 out of 200 total alleles = 0.6.",
    },
    {
      q: "Which condition would break Hardy-Weinberg equilibrium?",
      a: "Natural selection favoring one allele",
      w: ["No mutations", "Random mating", "A very large population"],
      why: "Equilibrium needs no selection, no mutation, no migration, random mating and a large population.",
    },
    {
      q: "What do the three terms of p² + 2pq + q² = 1 stand for?",
      a: "The frequencies of the three genotypes",
      w: ["The frequencies of the two alleles", "The number of individuals", "The mutation rate"],
      why: "p² = homozygous dominant, 2pq = heterozygous, q² = homozygous recessive.",
    },
  ],
  "Patterns of natural selection": [
    selection("directionalSelection", "Directional selection", "The whole curve shifted toward one extreme (deeper beaks)."),
    selection("stabilizingSelection", "Stabilizing selection", "The average stayed the same, but the curve got narrower and taller."),
    selection("disruptiveSelection", "Disruptive selection", "Both extremes became more common, and the middle became rare."),
    {
      q: "Why are very small and very large babies selected against here?",
      a: "Babies at both extremes are less likely to survive",
      w: ["Medium-weight babies are less healthy", "The largest babies always survive best", "Birth weight isn't inherited"],
      why: "Average weights survive best, so the curve narrows around the middle.",
      visual: chart("stabilizingSelection"),
    },
    {
      q: "What could cause the shift in this graph?",
      a: "A drought leaves only hard, large seeds to crack",
      w: ["The food supply stays exactly the same", "Medium beaks become favored", "Small and large beaks are both favored"],
      why: "Birds with deeper beaks can crack the hard seeds, so they survive and reproduce more.",
      visual: chart("directionalSelection"),
    },
    {
      q: "What could cause the pattern in this graph?",
      a: "Snails live on light sand and dark rocks, and medium shells stand out on both",
      w: ["All snails live on medium-colored ground", "Predators can't see any snails", "Only medium snails survive"],
      why: "Light and dark shells are both camouflaged somewhere; medium shells aren't.",
      visual: chart("disruptiveSelection"),
    },
  ],
  "Gene flow vs. genetic drift": [
    {
      q: "Wind carries pollen from one field of wildflowers to another. This is…",
      a: "Gene flow",
      w: ["Genetic drift", "Mutation", "Stabilizing selection"],
      why: "Alleles move from one population into another.",
    },
    {
      q: "A storm randomly kills most of a small beetle population, changing its allele frequencies. This is…",
      a: "Genetic drift",
      w: ["Gene flow", "Directional selection", "Sexual selection"],
      why: "The change happened by chance, not because of any trait.",
    },
    {
      q: "Genetic drift has the biggest effect on…",
      a: "Small populations",
      w: ["Large populations", "Populations with lots of gene flow", "All populations equally"],
      why: "In a small population, chance events change allele frequencies a lot.",
    },
    {
      q: "How does gene flow usually affect two populations?",
      a: "It makes their gene pools more similar",
      w: ["It makes them more different", "It creates new species", "It removes all variation"],
      why: "Sharing alleles evens out the differences between populations.",
    },
    {
      q: "What is the key difference between genetic drift and natural selection?",
      a: "Drift is random; selection favors traits that help survival",
      w: ["Drift needs migration", "Selection is random", "There is no difference"],
      why: "Drift changes allele frequencies by chance; selection depends on traits.",
    },
  ],
  "Evolutionary patterns": [
    {
      q: "Sharks (fish) and dolphins (mammals) both have streamlined bodies and fins. This is an example of…",
      a: "Convergent evolution",
      w: ["Divergent evolution", "Coevolution", "Adaptive radiation"],
      why: "Unrelated species evolved similar traits for similar environments.",
    },
    {
      q: "A flower and the one moth that pollinates it each evolve in response to the other. This is…",
      a: "Coevolution",
      w: ["Convergent evolution", "Gradualism", "Divergent evolution"],
      why: "Two species shape each other's evolution.",
    },
    {
      q: "One finch species reached the Galápagos and quickly evolved into many species with different beaks. This is…",
      a: "Adaptive radiation",
      w: ["Convergent evolution", "Coevolution", "Gradualism"],
      why: "One ancestor rapidly gave rise to many species filling different niches.",
    },
    {
      q: "Fossils show long periods of little change, then short bursts of rapid change. This pattern is…",
      a: "Punctuated equilibrium",
      w: ["Gradualism", "Coevolution", "Convergent evolution"],
      why: "Stability is 'punctuated' by quick change.",
    },
    {
      q: "Slow, steady change over a very long time is called…",
      a: "Gradualism",
      w: ["Punctuated equilibrium", "Adaptive radiation", "Coevolution"],
      why: "Small changes build up gradually.",
    },
    {
      q: "Arctic foxes and desert foxes share a common ancestor but now look very different. This is…",
      a: "Divergent evolution",
      w: ["Convergent evolution", "Coevolution", "Punctuated equilibrium"],
      why: "Related populations adapted to different environments and grew apart.",
    },
  ],
  "Anatomical evidence for evolution": [
    {
      q: "A human arm, a whale flipper and a bat wing have the same bones but different jobs. These are…",
      a: "Homologous structures",
      w: ["Analogous structures", "Vestigial structures", "Mutations"],
      why: "Same structure, different function: a sign of a common ancestor.",
    },
    {
      q: "A butterfly wing and a bird wing both allow flight but are built completely differently. These are…",
      a: "Analogous structures",
      w: ["Homologous structures", "Vestigial structures", "Mutations"],
      why: "Same function, different structure.",
    },
    {
      q: "The human tailbone and a whale's tiny hip bones are examples of…",
      a: "Vestigial structures",
      w: ["Homologous structures", "Analogous structures", "Adaptations"],
      why: "These structures were useful in ancestors but have lost their original function.",
    },
    {
      q: "What do homologous structures suggest about species?",
      a: "They share a common ancestor",
      w: ["They live in the same habitat", "They are unrelated", "Their body parts have the same function"],
      why: "Similar bone structure was inherited from a shared ancestor.",
    },
    {
      q: "Analogous structures are evidence of…",
      a: "Convergent evolution",
      w: ["A recent common ancestor", "Genetic drift", "Gene flow"],
      why: "Unrelated species evolved similar solutions to similar problems.",
    },
  ],
};

export const bioVocabScenarios = {
  // Chemistry
  molecule: { q: "H₂O is three atoms held together by covalent bonds. What is it?", w: ["monomer", "solution", "product"] },
  "ionic bond": {
    q: "Sodium gives an electron to chlorine, and the Na⁺ and Cl⁻ ions attract each other. What holds them together?",
    w: ["covalent bond", "hydrogen bond", "adhesion"],
  },
  "covalent bond": {
    q: "Two hydrogen atoms share a pair of electrons to make H₂. What bond forms?",
    w: ["ionic bond", "hydrogen bond", "cohesion"],
  },
  "hydrogen bond": {
    q: "The H of one water molecule is attracted to the O of a neighboring water molecule. What is this attraction?",
    w: ["covalent bond", "ionic bond", "catalyst"],
  },
  cohesion: { q: "Water drops pull together into a round bead on a leaf. What is this?", w: ["adhesion", "solution", "equilibrium"] },
  adhesion: { q: "Water clings to the inside of a glass straw. What is this?", w: ["cohesion", "solvent", "hydrogen bond"] },
  solution: {
    q: "Drink powder is stirred into water until the color is even throughout. What is the result?",
    w: ["solute", "solvent", "polymer"],
  },
  solvent: { q: "In ocean water, what is the water?", w: ["solute", "solution", "substrate"] },
  solute: { q: "In ocean water, what is the salt?", w: ["solvent", "solution", "product"] },
  monomer: {
    q: "A single glucose molecule can link with others to build starch. What is one glucose molecule?",
    w: ["polymer", "solution", "enzyme"],
  },
  polymer: { q: "Starch is a long chain of many glucose units. What is starch?", w: ["monomer", "solute", "substrate"] },
  reactant: { q: "In 2H₂O₂ → 2H₂O + O₂, what is the hydrogen peroxide (H₂O₂)?", w: ["product", "catalyst", "solvent"] },
  product: { q: "In 2H₂O₂ → 2H₂O + O₂, what is the oxygen gas (O₂)?", w: ["reactant", "substrate", "catalyst"] },
  equilibrium: {
    q: "In a sealed bottle of soda, CO₂ dissolves as fast as it escapes, so nothing seems to change. What is this state?",
    w: ["activation energy", "exothermic", "cohesion"],
  },
  "activation energy": {
    q: "A match won't light until you strike it, giving it a burst of energy. What is that starting energy?",
    w: ["equilibrium", "product", "exothermic"],
  },
  exothermic: { q: "A campfire releases heat and light as wood burns. What kind of reaction is this?", w: ["endothermic", "equilibrium", "catalyst"] },
  endothermic: {
    q: "An instant cold pack gets cold because its reaction absorbs heat. What kind of reaction is this?",
    w: ["exothermic", "equilibrium", "activation energy"],
  },
  catalyst: {
    q: "Platinum in a car's exhaust system speeds up reactions without being used up. What is the platinum?",
    w: ["reactant", "product", "solute"],
  },
  enzyme: {
    q: "Amylase, a protein in saliva, speeds up the breakdown of starch. What is amylase?",
    w: ["substrate", "product", "monomer"],
  },
  substrate: { q: "Amylase binds starch at its active site. What is the starch?", w: ["product", "catalyst", "solvent"] },

  // Cells & Human Body
  cytoplasm: { q: "A cell's organelles sit in a jelly-like fluid. What is it called?", w: ["nucleus", "cell membrane", "ribosome"] },
  organelle: {
    q: "Mitochondria, chloroplasts and the nucleus are each an example of what?",
    w: ["tissue", "organ", "stem cell"],
  },
  "prokaryotic cell": {
    q: "A bacterium has its DNA loose in the cytoplasm and no membrane-bound organelles. What kind of cell is it?",
    w: ["eukaryotic cell", "stem cell", "organelle"],
  },
  "eukaryotic cell": {
    q: "A human skin cell has a nucleus and mitochondria. What kind of cell is it?",
    w: ["prokaryotic cell", "organelle", "clone"],
  },
  "cell membrane": { q: "Which structure controls what enters and leaves every cell?", w: ["nucleus", "cytoplasm", "ribosome"] },
  phospholipid: {
    q: "Molecules with a phosphate 'head' and two fatty acid 'tails' line up in a double layer around the cell. What are they?",
    w: ["ribosome", "organelle", "cytoplasm"],
  },
  "selective permeability": {
    q: "The cell membrane lets water and oxygen through but blocks many large molecules. What is this ability called?",
    w: ["cell differentiation", "cell determination", "gene therapy"],
  },
  nucleus: { q: "Which organelle stores most of a eukaryotic cell's DNA?", w: ["ribosome", "mitochondria", "cytoplasm"] },
  ribosome: { q: "Which structure links amino acids together to build proteins?", w: ["nucleus", "chloroplast", "mitochondria"] },
  mitochondria: {
    q: "Muscle cells use lots of energy, so they have many of which organelle?",
    w: ["chloroplast", "nucleus", "ribosome"],
  },
  chloroplast: {
    q: "Leaf cells are green because of the organelles that capture sunlight. What are they?",
    w: ["mitochondria", "ribosome", "nucleus"],
  },
  "cell determination": {
    q: "An embryo's stem cell becomes committed to becoming a nerve cell, though it doesn't look like one yet. What is this step?",
    w: ["cell differentiation", "gene therapy", "clone"],
  },
  "cell differentiation": {
    q: "A committed stem cell grows long branches and becomes a working nerve cell. What is this process?",
    w: ["cell determination", "selective permeability", "genetic engineering"],
  },
  "stem cell": {
    q: "Bone marrow has unspecialized cells that keep dividing and can become different blood cells. What are they?",
    w: ["organelle", "clone", "tissue"],
  },
  tissue: { q: "Many muscle cells working together to contract form what?", w: ["organ", "organ system", "organelle"] },
  organ: {
    q: "The stomach is made of muscle, nerve and lining tissues working together. What is it?",
    w: ["tissue", "organ system", "organelle"],
  },
  "organ system": {
    q: "The mouth, stomach and intestines work together to digest food. What do they form?",
    w: ["organ", "tissue", "organelle"],
  },
  clone: {
    q: "Dolly the sheep was genetically identical to the sheep her DNA came from. What was Dolly?",
    w: ["stem cell", "gene therapy", "organ"],
  },
  "genetic engineering": {
    q: "Scientists put a jellyfish gene into a plant so the plant glows. What is this?",
    w: ["gene therapy", "cell differentiation", "clone"],
  },
  "gene therapy": {
    q: "Doctors replace a faulty gene in a patient's cells to treat their disease. What is this?",
    w: ["clone", "cell determination", "selective permeability"],
  },

  // Ecology
  population: { q: "All the gray squirrels living in one park make up what?", w: ["community", "ecosystem", "biome"] },
  community: {
    q: "The squirrels, oak trees, robins and insects in a park together make up what?",
    w: ["population", "ecosystem", "habitat"],
  },
  ecosystem: {
    q: "A coral reef's fish and coral, plus its water, sunlight and sand, form what?",
    w: ["community", "population", "ecological niche"],
  },
  biome: {
    q: "Deserts cover large regions around the world with a similar hot, dry climate and similar plants. What is the desert?",
    w: ["ecosystem", "habitat", "community"],
  },
  biotic: { q: "Trees, fungi and a fallen log are all which kind of factor?", w: ["abiotic", "autotroph", "generalist"] },
  abiotic: { q: "Sunlight, temperature and soil minerals are all which kind of factor?", w: ["biotic", "heterotroph", "detritivore"] },
  biodiversity: {
    q: "A rainforest has far more kinds of living things than a parking lot. What does the rainforest have more of?",
    w: ["habitat", "competition", "predation"],
  },
  "keystone species": {
    q: "When sea otters were hunted, sea urchins exploded and kelp forests vanished. What are sea otters?",
    w: ["generalist", "decomposer", "detritivore"],
  },
  autotroph: { q: "A sunflower makes its own food from sunlight. What is it?", w: ["heterotroph", "decomposer", "detritivore"] },
  heterotroph: { q: "A deer must eat plants to get energy. What is it?", w: ["autotroph", "decomposer", "abiotic"] },
  detritivore: {
    q: "Earthworms and millipedes eat bits of dead leaves. What are they?",
    w: ["autotroph", "generalist", "keystone species"],
  },
  decomposer: {
    q: "Mushrooms break dead logs down into simple nutrients that return to the soil. What are they?",
    w: ["autotroph", "generalist", "keystone species"],
  },
  generalist: {
    q: "Raccoons eat fruit, insects, fish and even garbage. What kind of consumer are they?",
    w: ["keystone species", "autotroph", "detritivore"],
  },
  habitat: {
    q: "A frog lives in a wetland with water, insects and plants to hide in. What is the wetland to the frog?",
    w: ["ecological niche", "biome", "community"],
  },
  "ecological niche": {
    q: "A bat's role of eating night-flying insects and pollinating certain flowers is its what?",
    w: ["habitat", "biome", "population"],
  },
  competition: {
    q: "Two kinds of birds both need the same tree holes for nests. What is this relationship?",
    w: ["mutualism", "commensalism", "predation"],
  },
  predation: { q: "A lion chases down and eats a zebra. What is this?", w: ["parasitism", "competition", "commensalism"] },
  mutualism: {
    q: "Bees get nectar from flowers, and the flowers get pollinated. What is this relationship?",
    w: ["commensalism", "parasitism", "competition"],
  },
  commensalism: {
    q: "A bird builds a nest in a tree, and the tree is not affected. What is this relationship?",
    w: ["mutualism", "parasitism", "predation"],
  },
  parasitism: {
    q: "A tapeworm lives in a dog's intestine and absorbs its food. What is this relationship?",
    w: ["predation", "mutualism", "commensalism"],
  },

  // Evolution
  variation: {
    q: "In a litter of puppies, some are spotted and some are solid black. What are these differences?",
    w: ["adaptation", "fitness", "speciation"],
  },
  adaptation: {
    q: "Over many generations, polar bears with thicker fat survived better, so thick fat became common. What is thick fat?",
    w: ["variation", "mutation", "gene flow"],
  },
  heritability: {
    q: "Eye color can be passed from parents to their offspring. What is this ability called?",
    w: ["fitness", "variation", "biogeography"],
  },
  fitness: {
    q: "A rabbit that survives and has 20 offspring has more of what than a rabbit that has 2?",
    w: ["heritability", "speciation", "variation"],
  },
  mutation: {
    q: "A copying mistake changes one base in a gene's DNA. What is this?",
    w: ["gene flow", "genetic drift", "adaptation"],
  },
  speciation: {
    q: "One finch species splits into two species that can no longer interbreed. What is this?",
    w: ["gene flow", "coevolution", "mutation"],
  },
  "gene pool": {
    q: "All the alleles of every gene in a population of frogs make up its what?",
    w: ["gene flow", "genetic drift", "variation"],
  },
  "directional selection": {
    q: "Only the fastest cheetahs catch enough food, so over time the whole population gets faster. What is this?",
    w: ["stabilizing selection", "disruptive selection", "sexual selection"],
  },
  "stabilizing selection": {
    q: "Babies of average weight survive best, so very light and very heavy babies become rare. What is this?",
    w: ["directional selection", "disruptive selection", "genetic drift"],
  },
  "disruptive selection": {
    q: "Birds with very small or very large beaks survive, but medium beaks do poorly. What is this?",
    w: ["stabilizing selection", "directional selection", "gene flow"],
  },
  "gene flow": {
    q: "A wolf leaves its pack, joins another and has pups there, bringing in new alleles. What is this?",
    w: ["genetic drift", "mutation", "speciation"],
  },
  "genetic drift": {
    q: "By pure chance, a flood kills most of the red-flowered plants in a small population. What is this?",
    w: ["gene flow", "directional selection", "sexual selection"],
  },
  "sexual selection": {
    q: "Peacocks with the biggest, brightest tails attract the most mates. What is this?",
    w: ["stabilizing selection", "coevolution", "gene flow"],
  },
  "convergent evolution": {
    q: "Bats and birds are unrelated, but both evolved wings for flying. What is this?",
    w: ["divergent evolution", "coevolution", "gene flow"],
  },
  "divergent evolution": {
    q: "Polar bears and grizzly bears share an ancestor but adapted to very different environments. What is this?",
    w: ["convergent evolution", "coevolution", "genetic drift"],
  },
  coevolution: {
    q: "Over time, cheetahs got faster as gazelles got faster, each pushing the other. What is this?",
    w: ["convergent evolution", "sexual selection", "gene flow"],
  },
  biogeography: {
    q: "Scientists study why kangaroos live only in Australia. What is this field?",
    w: ["heritability", "gene pool", "speciation"],
  },
  "homologous structures": {
    q: "A cat's leg and a whale's flipper have the same bones but different jobs. What are they?",
    w: ["analogous structures", "vestigial structures", "convergent evolution"],
  },
  "analogous structures": {
    q: "An insect wing and a bird wing both allow flight but are built in totally different ways. What are they?",
    w: ["homologous structures", "vestigial structures", "divergent evolution"],
  },
  "vestigial structures": {
    q: "Whales have tiny hip bones that no longer help them walk. What are these?",
    w: ["homologous structures", "analogous structures", "adaptation"],
  },
};
