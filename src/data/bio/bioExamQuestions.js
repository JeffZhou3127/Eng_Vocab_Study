// Questions only the Bio Midterms Exam uses (src/utils/bioExam.js), aligned
// with NGSS high school life science (HS-LS1, HS-LS2, HS-LS4) and HS-PS1,
// like the Context questions. Each is tied to a concept row of the CSV
// (`concept`), so only the picked units' questions are used.
//
// Drag and drop:
// - `bioOrderQuestions`: { concept, prompt, first, last, items } with
//   `items` in the right order; `first` and `last` name the two ends.
// - `bioMatchQuestions`: { concept, prompt, pairs: [[target, item]] }: each
//   item is dragged onto its target.
//
// Categorization, `bioSortQuestions`: { concept, prompt, buckets: { name:
// [items] } }. An exam shows up to SORT_ITEM_COUNT items, some from every bucket.
//
// Free response, `bioFreeResponses`: { concept, prompt, rubric } where
// `rubric` lists what a strong answer includes, shown after submitting.

export const bioOrderQuestions = [
  {
    concept: "Levels of organization (body)",
    prompt: "Put the levels of organization in the body in order.",
    first: "Smallest",
    last: "Largest",
    items: ["Cell", "Tissue", "Organ", "Organ system", "Organism"],
  },
  {
    concept: "Ecological levels of organization",
    prompt: "Put the ecological levels of organization in order.",
    first: "Smallest",
    last: "Largest",
    items: ["Organism", "Population", "Community", "Ecosystem", "Biome", "Biosphere"],
  },
  {
    concept: "Four macromolecules",
    prompt: "Put these in order by size.",
    first: "Smallest",
    last: "Largest",
    items: ["Atom", "Molecule (like glucose)", "Macromolecule (like starch)", "Organelle", "Cell"],
  },
  {
    concept: "Experimental design",
    prompt: "Put the steps of a scientific investigation in order.",
    first: "First",
    last: "Last",
    items: [
      "Ask a testable question",
      "Form a hypothesis",
      "Run a controlled experiment",
      "Analyze the data",
      "Draw a conclusion",
    ],
  },
  {
    concept: "How enzymes work",
    prompt: "Put the steps of an enzyme reaction in order.",
    first: "First",
    last: "Last",
    items: [
      "The substrate enters the active site",
      "The enzyme-substrate complex forms",
      "The reaction happens with less activation energy",
      "The products are released",
      "The enzyme is ready to be used again",
    ],
  },
  {
    concept: "Acids, bases, and pH",
    prompt: "Put these substances in order by pH.",
    first: "Most acidic",
    last: "Most basic",
    items: ["Stomach acid", "Lemon juice", "Black coffee", "Pure water", "Baking soda in water", "Bleach"],
  },
  {
    concept: "Feedback loops",
    prompt: "Put the steps of this negative feedback loop in order.",
    first: "First",
    last: "Last",
    items: [
      "Body temperature rises above normal",
      "Sensors detect the change",
      "The brain signals the sweat glands",
      "Sweat evaporates and cools the skin",
      "Body temperature returns to normal",
    ],
  },
  {
    concept: "Trophic and consumer levels",
    prompt: "Put this food chain in order, following the flow of energy.",
    first: "Energy starts",
    last: "Energy ends",
    items: ["Sun", "Grass", "Grasshopper", "Frog", "Snake", "Hawk"],
  },
  {
    concept: "Energy pyramid calculations",
    prompt: "Put the trophic levels in order by how much energy they have.",
    first: "Most energy",
    last: "Least energy",
    items: ["Producers", "Primary consumers", "Secondary consumers", "Tertiary consumers"],
  },
  {
    concept: "Darwin's natural selection",
    prompt: "Put the steps of natural selection in order.",
    first: "First",
    last: "Last",
    items: [
      "Individuals in a population vary in a trait",
      "More offspring are born than can survive",
      "Individuals with a helpful trait survive and reproduce more",
      "They pass the helpful trait to their offspring",
      "Over generations, the trait becomes more common",
    ],
  },
  {
    concept: "Speciation and reproductive isolation",
    prompt: "Put the steps of speciation by geographic isolation in order.",
    first: "First",
    last: "Last",
    items: [
      "A river splits a population in two",
      "Gene flow between the two groups stops",
      "Each group changes as it adapts to its own conditions",
      "The groups can no longer interbreed",
      "Two separate species exist",
    ],
  },
];

export const bioMatchQuestions = [
  {
    concept: "Macromolecule monomers, functions, examples",
    prompt: "Drag each monomer to the macromolecule it builds.",
    pairs: [
      ["Carbohydrate", "Monosaccharide (simple sugar)"],
      ["Protein", "Amino acid"],
      ["Nucleic acid", "Nucleotide"],
      ["Lipid", "Fatty acids and glycerol"],
    ],
  },
  {
    concept: "Macromolecule monomers, functions, examples",
    prompt: "Drag each job to the macromolecule that does it.",
    pairs: [
      ["Carbohydrate", "Quick energy"],
      ["Lipid", "Long-term energy storage"],
      ["Protein", "Speeding up reactions as enzymes"],
      ["Nucleic acid", "Storing genetic information"],
    ],
  },
  {
    concept: "Subatomic particle calculations",
    prompt: "Drag each description to its subatomic particle.",
    pairs: [
      ["Proton", "Positive, in the nucleus"],
      ["Neutron", "No charge, in the nucleus"],
      ["Electron", "Negative, outside the nucleus"],
    ],
  },
  {
    concept: "Experimental design",
    prompt:
      "A student tests how the amount of fertilizer affects how tall bean plants grow. Drag each part of the experiment to its role.",
    pairs: [
      ["Independent variable", "Amount of fertilizer"],
      ["Dependent variable", "Height of the plants"],
      ["Control group", "Plants given no fertilizer"],
      ["Constant", "Amount of water each plant gets"],
    ],
  },
  {
    concept: "Catalase and hydrogen peroxide",
    prompt:
      "A student adds liver (which contains catalase) to hydrogen peroxide at different temperatures and measures the bubbles. Drag each part to its role.",
    pairs: [
      ["Independent variable", "Temperature"],
      ["Dependent variable", "Amount of bubbles (oxygen)"],
      ["Enzyme", "Catalase"],
      ["Substrate", "Hydrogen peroxide"],
    ],
  },
  {
    concept: "Components of a solution",
    prompt: "Sugar is stirred into a glass of tea until it disappears. Drag each part to its role.",
    pairs: [
      ["Solute", "Sugar"],
      ["Solvent", "Tea (mostly water)"],
      ["Solution", "Sweet tea"],
    ],
  },
  {
    concept: "Properties of water",
    prompt: "Drag each example to the property of water it shows.",
    pairs: [
      ["Cohesion", "A water strider walks on a pond's surface"],
      ["Adhesion", "Water climbs up a paper towel"],
      ["High specific heat", "Coastal cities have milder temperatures"],
      ["Ice is less dense than water", "Lakes freeze from the top down"],
    ],
  },
  {
    concept: "Types of chemical bonds",
    prompt: "Drag each example to the type of bond it shows.",
    pairs: [
      ["Ionic bond", "Sodium gives an electron to chlorine"],
      ["Covalent bond", "Two hydrogen atoms share electrons"],
      ["Hydrogen bond", "Attraction between neighboring water molecules"],
    ],
  },
  {
    concept: "Human organ systems",
    prompt: "Drag each job to the organ system that does it.",
    pairs: [
      ["Circulatory", "Carries oxygen and nutrients in the blood"],
      ["Respiratory", "Takes in oxygen and gets rid of carbon dioxide"],
      ["Digestive", "Breaks food down into nutrients"],
      ["Nervous", "Sends signals that control the body"],
      ["Excretory", "Filters wastes out of the blood"],
    ],
  },
  {
    concept: "Species interactions",
    prompt: "Drag each example to the species interaction it shows.",
    pairs: [
      ["Mutualism", "Bees get nectar while pollinating flowers"],
      ["Commensalism", "Barnacles ride on a whale without harming it"],
      ["Parasitism", "A tick feeds on a dog's blood"],
      ["Predation", "An owl catches and eats a mouse"],
      ["Competition", "Two bird species eat the same seeds"],
    ],
  },
  {
    concept: "Trophic and consumer levels",
    prompt: "Drag each organism to its role in the ecosystem.",
    pairs: [
      ["Producer", "Oak tree"],
      ["Herbivore", "Deer"],
      ["Carnivore", "Wolf"],
      ["Decomposer", "Mushroom"],
      ["Detritivore", "Earthworm"],
    ],
  },
  {
    concept: "Patterns of natural selection",
    prompt: "Drag each example to the pattern of selection it shows.",
    pairs: [
      ["Directional selection", "After a drought, finches with bigger beaks become more common"],
      ["Stabilizing selection", "Babies of medium birth weight survive best"],
      ["Disruptive selection", "Very light and very dark mice survive, but medium ones are eaten"],
      ["Sexual selection", "Peacocks with larger tails attract more mates"],
    ],
  },
  {
    concept: "Anatomical evidence for evolution",
    prompt: "Drag each example to the type of evidence it shows.",
    pairs: [
      ["Homologous structures", "A human arm and a bat wing have the same bones"],
      ["Analogous structures", "A butterfly wing and a bird wing both allow flight"],
      ["Vestigial structures", "Whales have tiny hip bones"],
    ],
  },
  {
    concept: "Evolutionary patterns",
    prompt: "Drag each example to the evolutionary pattern it shows.",
    pairs: [
      ["Convergent evolution", "Sharks and dolphins have similar body shapes"],
      ["Divergent evolution", "Galápagos finches evolved many beak shapes"],
      ["Coevolution", "A flower's shape fits the beak of the bird that pollinates it"],
    ],
  },
];

export const bioSortQuestions = [
  {
    concept: "Ecological levels of organization",
    prompt: "Sort each part of a forest ecosystem.",
    buckets: {
      Biotic: ["Oak tree", "Mushrooms", "Soil bacteria", "Deer", "Fallen leaves", "Moss"],
      Abiotic: ["Sunlight", "Temperature", "Rainfall", "Minerals in soil", "Wind", "Rocks"],
    },
  },
  {
    concept: "Prokaryotic vs. eukaryotic cells",
    prompt: "Sort each feature by the cells that have it.",
    buckets: {
      "Prokaryotic only": ["No nucleus", "DNA in a loop in the cytoplasm", "Bacteria"],
      "Eukaryotic only": ["A nucleus", "Mitochondria", "Plant and animal cells"],
      Both: ["Cell membrane", "Ribosomes", "Cytoplasm", "DNA"],
    },
  },
  {
    concept: "Four macromolecules",
    prompt: "Sort each example by the type of macromolecule it is.",
    buckets: {
      Carbohydrate: ["Glucose", "Starch", "Cellulose"],
      Lipid: ["Olive oil", "Phospholipids", "Wax", "Butter"],
      Protein: ["Catalase", "Hemoglobin", "Keratin in hair"],
      "Nucleic acid": ["DNA", "RNA"],
    },
  },
  {
    concept: "Acids, bases, and pH",
    prompt: "Sort each by whether it is acidic, neutral or basic.",
    buckets: {
      Acidic: ["Lemon juice (pH 2)", "Stomach acid (pH 1.5)", "Black coffee (pH 5)", "More H⁺ than OH⁻ ions"],
      Neutral: ["Pure water (pH 7)", "Equal H⁺ and OH⁻ ions"],
      Basic: ["Bleach (pH 12.5)", "Baking soda in water (pH 9)", "Ammonia (pH 11)", "More OH⁻ than H⁺ ions"],
    },
  },
  {
    concept: "Feedback loops",
    prompt: "Sort each by the type of feedback loop.",
    buckets: {
      "Negative feedback": [
        "Sweating when you are hot",
        "Shivering when you are cold",
        "Insulin lowering high blood sugar",
        "Breathing faster when CO₂ rises",
      ],
      "Positive feedback": [
        "Contractions getting stronger during childbirth",
        "Platelets piling up to clot a cut",
        "One ripening fruit making nearby fruit ripen",
      ],
    },
  },
  {
    concept: "Carrying capacity and limiting factors",
    prompt: "Sort each limiting factor.",
    buckets: {
      "Density-dependent": ["Competition for food", "Disease spreading", "Predation", "Parasites"],
      "Density-independent": ["Wildfire", "Flood", "Hurricane", "An unusually cold winter"],
    },
  },
  {
    concept: "Importance of producers",
    prompt: "Sort each organism by how it gets energy.",
    buckets: {
      Producer: ["Grass", "Algae", "Phytoplankton", "Oak tree"],
      Consumer: ["Rabbit", "Hawk", "Snake", "Grasshopper"],
      Decomposer: ["Mushroom", "Bacteria breaking down a log", "Mold"],
    },
  },
  {
    concept: "Anatomical evidence for evolution",
    prompt: "Sort each example by the type of structure.",
    buckets: {
      Homologous: ["Human arm and whale flipper", "Cat leg and bat wing", "Horse front leg and human arm"],
      Analogous: ["Bird wing and insect wing", "Shark fin and dolphin flipper", "Octopus eye and human eye"],
      Vestigial: ["Whale hip bones", "Human tailbone", "Tiny wings of a kiwi"],
    },
  },
  {
    concept: "Ions vs. isotopes",
    prompt: "Sort each by whether it describes an ion or an isotope.",
    buckets: {
      Ion: ["Na⁺", "Cl⁻", "Ca²⁺", "An atom with 8 protons and 10 electrons", "Gained or lost electrons"],
      Isotope: ["Carbon-14", "Hydrogen-2", "Uranium-235", "An atom with 6 protons and 8 neutrons", "Different number of neutrons"],
    },
  },
  {
    concept: "Types of chemical bonds",
    prompt: "Sort each by the type of bond.",
    buckets: {
      Covalent: ["Atoms share electrons", "The O–H bonds inside a water molecule", "The bonds holding glucose together"],
      Ionic: ["One atom gives electrons to another", "Table salt (NaCl)", "Attraction between Na⁺ and Cl⁻"],
      Hydrogen: ["Between two water molecules", "Holds DNA's two strands together", "Weakest of the three"],
    },
  },
  {
    concept: "What water can dissolve",
    prompt: "Sort each substance by whether it dissolves in water.",
    buckets: {
      "Dissolves in water": ["Table salt", "Sugar", "Vinegar", "Ammonia"],
      "Does not dissolve": ["Vegetable oil", "Candle wax", "Butter", "Gasoline"],
    },
  },
  {
    concept: "Reactants and products",
    prompt: "Photosynthesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Sort each substance.",
    buckets: {
      Reactant: ["Carbon dioxide (CO₂)", "Water (H₂O)"],
      Product: ["Glucose (C₆H₁₂O₆)", "Oxygen (O₂)"],
    },
  },
  {
    concept: "Factors affecting enzymes",
    prompt: "Sort each change by its effect on an enzyme's reaction rate.",
    buckets: {
      "Speeds it up": [
        "Warming toward the optimum temperature",
        "Adding more substrate (before every enzyme is busy)",
        "Adding more enzyme",
        "Moving the pH toward the optimum",
      ],
      "Slows it down": [
        "Heating far above the optimum",
        "Making the pH much more acidic than the optimum",
        "A molecule blocking the active site",
        "Cooling far below the optimum",
      ],
    },
  },
  {
    concept: "Cell theory",
    prompt: "Sort each statement by whether it is part of cell theory.",
    buckets: {
      "Part of cell theory": [
        "All living things are made of cells",
        "The cell is the basic unit of life",
        "All cells come from existing cells",
      ],
      "Not part of cell theory": [
        "Cells can form from nonliving matter",
        "All cells have a nucleus",
        "All cells have a cell wall",
      ],
    },
  },
  {
    concept: "Gene flow vs. genetic drift",
    prompt: "Sort each example.",
    buckets: {
      "Gene flow": [
        "Wind carries pollen to a distant population",
        "A wolf leaves its pack and joins another",
        "Alleles move between populations",
      ],
      "Genetic drift": [
        "A flood randomly kills most of a small population",
        "A few birds start a new island population",
        "Allele frequencies change by chance",
      ],
    },
  },
  {
    concept: "Speciation and reproductive isolation",
    prompt: "Sort each example by the type of reproductive isolation.",
    buckets: {
      Geographic: ["A canyon separates two squirrel populations", "A new river splits a population of mice"],
      Behavioral: ["Two bird groups sing different mating songs", "Fireflies use different flash patterns"],
      Temporal: ["Two frog species breed in different months", "Two flowers bloom at different times of year"],
    },
  },
  {
    concept: "Climate factors and zones",
    prompt: "Sort each by whether it makes a place warmer or colder.",
    buckets: {
      Warmer: ["Being closer to the equator", "Lower elevation", "A warm ocean current nearby"],
      Colder: ["Being closer to a pole", "Higher elevation, like a mountaintop", "A cold ocean current nearby"],
    },
  },
];

export const bioFreeResponses = [
  {
    concept: "Factors affecting enzymes",
    prompt:
      "A student boils a piece of liver (which contains catalase) and then drops it into hydrogen peroxide. Predict what happens and explain why. Use the words active site and denature.",
    rubric: [
      "Predicts few or no bubbles (little or no oxygen is made)",
      "Explains that high heat denatures the enzyme, changing its shape",
      "Explains that the substrate no longer fits the active site",
      "Notes that the reaction can't be sped up without a working enzyme",
    ],
  },
  {
    concept: "Water polarity",
    prompt: "Explain why water is a polar molecule. Then describe one property of water that comes from its polarity and why it matters to living things.",
    rubric: [
      "Oxygen pulls the shared electrons more strongly than hydrogen",
      "Oxygen end is slightly negative, hydrogen ends slightly positive",
      "Names a property (cohesion, adhesion, high specific heat, dissolving, ice floating)",
      "Connects that property to living things (like water moving up plants or stable body temperature)",
    ],
  },
  {
    concept: "Energy pyramid calculations",
    prompt:
      "Producers in an ecosystem capture 20,000 kcal of energy. How much energy reaches the secondary consumers? Explain why there are usually fewer top predators than producers.",
    rubric: [
      "Uses the 10% rule: 20,000 → 2,000 → 200 kcal",
      "About 90% of energy is lost at each level, mostly as heat",
      "Less energy can support fewer organisms at higher levels",
    ],
  },
  {
    concept: "Keystone species",
    prompt:
      "Sea otters eat sea urchins, and sea urchins eat kelp. Predict what would happen to a kelp forest if the sea otters were removed, and explain why sea otters are called a keystone species.",
    rubric: [
      "Sea urchin population would grow",
      "Urchins would eat much of the kelp, so the kelp forest shrinks",
      "Other species that depend on kelp lose their habitat, lowering biodiversity",
      "A keystone species has a much larger effect on its ecosystem than its numbers suggest",
    ],
  },
  {
    concept: "Darwin's natural selection",
    prompt: "Explain how a population of bacteria can become resistant to an antibiotic over time. Use the ideas of variation, selection and inheritance.",
    rubric: [
      "Variation: some bacteria already have a mutation that helps them survive the antibiotic",
      "Selection: the antibiotic kills most of the bacteria without it",
      "Inheritance: survivors reproduce and pass the resistance to their offspring",
      "Over generations, most of the population becomes resistant",
    ],
  },
  {
    concept: "Experimental design",
    prompt:
      "Design an experiment to test whether temperature affects how fast catalase breaks down hydrogen peroxide. Name the independent variable, the dependent variable, a control and two constants.",
    rubric: [
      "Independent variable: temperature",
      "Dependent variable: rate of the reaction (like bubbles or foam height)",
      "A control, such as room temperature",
      "Two constants, like the amount of catalase and of hydrogen peroxide",
      "Repeats trials for reliable results",
    ],
  },
  {
    concept: "Feedback loops",
    prompt: "Explain how the body uses negative feedback to keep body temperature stable when you exercise on a hot day.",
    rubric: [
      "A change (body temperature rising) is detected by sensors",
      "The brain sends signals to respond, like sweating or widening blood vessels",
      "The response cools the body, reversing the change",
      "This keeps the body in homeostasis",
    ],
  },
  {
    concept: "Prokaryotic vs. eukaryotic cells",
    prompt: "Compare prokaryotic and eukaryotic cells. Give two differences and two things they have in common.",
    rubric: [
      "Differences: eukaryotes have a nucleus and membrane-bound organelles; prokaryotes don't",
      "Prokaryotes are usually much smaller and simpler",
      "Both have a cell membrane, cytoplasm, ribosomes and DNA",
    ],
  },
  {
    concept: "Speciation and reproductive isolation",
    prompt: "Explain how a geographic barrier, such as a new river, can lead to the formation of two new species.",
    rubric: [
      "The barrier splits one population into two groups",
      "Gene flow between the groups stops",
      "Different conditions, mutations and drift change each group over many generations",
      "Eventually the groups can't interbreed even if they meet, so they are separate species",
    ],
  },
  {
    concept: "Carrying capacity and limiting factors",
    prompt: "Describe what happens to a population of deer as it approaches its ecosystem's carrying capacity. Name and explain two limiting factors.",
    rubric: [
      "Population growth slows and levels off near the carrying capacity",
      "Names two limiting factors (like food, water, space, predators or disease)",
      "Explains how each one limits growth",
    ],
  },
  {
    concept: "Anatomical evidence for evolution",
    prompt: "A human arm, a whale flipper and a bat wing look different but have the same bones. Explain what this suggests about these animals and why it is evidence for evolution.",
    rubric: [
      "Names these as homologous structures",
      "Suggests the animals share a common ancestor",
      "The structures changed over time for different functions (divergent evolution)",
    ],
  },
  {
    concept: "Four macromolecules",
    prompt: "Choose two of the four macromolecules. For each, name its monomer, one function and one food or example.",
    rubric: [
      "Correct monomer for each (monosaccharide, amino acid, nucleotide, fatty acids and glycerol)",
      "A correct function for each",
      "A correct example for each",
    ],
  },
];
