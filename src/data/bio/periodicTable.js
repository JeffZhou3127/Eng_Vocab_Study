// Every element for the periodic table popup: atomic number, symbol, name,
// standard atomic mass (rounded; a bracketed mass number for elements with no
// stable isotope) and category (see `elementCategories`).
const ELEMENT_ROWS = `
1|H|Hydrogen|1.008|nm
2|He|Helium|4.003|ng
3|Li|Lithium|6.94|am
4|Be|Beryllium|9.012|ae
5|B|Boron|10.81|md
6|C|Carbon|12.011|nm
7|N|Nitrogen|14.007|nm
8|O|Oxygen|15.999|nm
9|F|Fluorine|18.998|hg
10|Ne|Neon|20.180|ng
11|Na|Sodium|22.990|am
12|Mg|Magnesium|24.305|ae
13|Al|Aluminum|26.982|pt
14|Si|Silicon|28.085|md
15|P|Phosphorus|30.974|nm
16|S|Sulfur|32.06|nm
17|Cl|Chlorine|35.45|hg
18|Ar|Argon|39.948|ng
19|K|Potassium|39.098|am
20|Ca|Calcium|40.078|ae
21|Sc|Scandium|44.956|tm
22|Ti|Titanium|47.867|tm
23|V|Vanadium|50.942|tm
24|Cr|Chromium|51.996|tm
25|Mn|Manganese|54.938|tm
26|Fe|Iron|55.845|tm
27|Co|Cobalt|58.933|tm
28|Ni|Nickel|58.693|tm
29|Cu|Copper|63.546|tm
30|Zn|Zinc|65.38|tm
31|Ga|Gallium|69.723|pt
32|Ge|Germanium|72.630|md
33|As|Arsenic|74.922|md
34|Se|Selenium|78.971|nm
35|Br|Bromine|79.904|hg
36|Kr|Krypton|83.798|ng
37|Rb|Rubidium|85.468|am
38|Sr|Strontium|87.62|ae
39|Y|Yttrium|88.906|tm
40|Zr|Zirconium|91.224|tm
41|Nb|Niobium|92.906|tm
42|Mo|Molybdenum|95.95|tm
43|Tc|Technetium|[98]|tm
44|Ru|Ruthenium|101.07|tm
45|Rh|Rhodium|102.91|tm
46|Pd|Palladium|106.42|tm
47|Ag|Silver|107.87|tm
48|Cd|Cadmium|112.41|tm
49|In|Indium|114.82|pt
50|Sn|Tin|118.71|pt
51|Sb|Antimony|121.76|md
52|Te|Tellurium|127.60|md
53|I|Iodine|126.90|hg
54|Xe|Xenon|131.29|ng
55|Cs|Cesium|132.91|am
56|Ba|Barium|137.33|ae
57|La|Lanthanum|138.91|ln
58|Ce|Cerium|140.12|ln
59|Pr|Praseodymium|140.91|ln
60|Nd|Neodymium|144.24|ln
61|Pm|Promethium|[145]|ln
62|Sm|Samarium|150.36|ln
63|Eu|Europium|151.96|ln
64|Gd|Gadolinium|157.25|ln
65|Tb|Terbium|158.93|ln
66|Dy|Dysprosium|162.50|ln
67|Ho|Holmium|164.93|ln
68|Er|Erbium|167.26|ln
69|Tm|Thulium|168.93|ln
70|Yb|Ytterbium|173.05|ln
71|Lu|Lutetium|174.97|ln
72|Hf|Hafnium|178.49|tm
73|Ta|Tantalum|180.95|tm
74|W|Tungsten|183.84|tm
75|Re|Rhenium|186.21|tm
76|Os|Osmium|190.23|tm
77|Ir|Iridium|192.22|tm
78|Pt|Platinum|195.08|tm
79|Au|Gold|196.97|tm
80|Hg|Mercury|200.59|tm
81|Tl|Thallium|204.38|pt
82|Pb|Lead|207.2|pt
83|Bi|Bismuth|208.98|pt
84|Po|Polonium|[209]|pt
85|At|Astatine|[210]|hg
86|Rn|Radon|[222]|ng
87|Fr|Francium|[223]|am
88|Ra|Radium|[226]|ae
89|Ac|Actinium|[227]|an
90|Th|Thorium|232.04|an
91|Pa|Protactinium|231.04|an
92|U|Uranium|238.03|an
93|Np|Neptunium|[237]|an
94|Pu|Plutonium|[244]|an
95|Am|Americium|[243]|an
96|Cm|Curium|[247]|an
97|Bk|Berkelium|[247]|an
98|Cf|Californium|[251]|an
99|Es|Einsteinium|[252]|an
100|Fm|Fermium|[257]|an
101|Md|Mendelevium|[258]|an
102|No|Nobelium|[259]|an
103|Lr|Lawrencium|[266]|an
104|Rf|Rutherfordium|[267]|tm
105|Db|Dubnium|[268]|tm
106|Sg|Seaborgium|[269]|tm
107|Bh|Bohrium|[270]|tm
108|Hs|Hassium|[269]|tm
109|Mt|Meitnerium|[278]|tm
110|Ds|Darmstadtium|[281]|tm
111|Rg|Roentgenium|[282]|tm
112|Cn|Copernicium|[285]|tm
113|Nh|Nihonium|[286]|pt
114|Fl|Flerovium|[289]|pt
115|Mc|Moscovium|[290]|pt
116|Lv|Livermorium|[293]|pt
117|Ts|Tennessine|[294]|hg
118|Og|Oganesson|[294]|ng
`;

// Category codes, in legend order, each tinted by its own set color.
export const elementCategories = [
  { key: "am", label: "Alkali metal" },
  { key: "ae", label: "Alkaline earth metal" },
  { key: "tm", label: "Transition metal" },
  { key: "pt", label: "Post-transition metal" },
  { key: "md", label: "Metalloid" },
  { key: "nm", label: "Nonmetal" },
  { key: "hg", label: "Halogen" },
  { key: "ng", label: "Noble gas" },
  { key: "ln", label: "Lanthanide" },
  { key: "an", label: "Actinide" },
];

// Where an element sits in the table: `row` 1–7 for the main table and 9–10
// for the lanthanide and actinide rows below it, `column` 1–18.
const placeElement = (number) => {
  if (number === 1) return { row: 1, column: 1 };
  if (number === 2) return { row: 1, column: 18 };
  const periods = [
    [3, 10, 2],
    [11, 18, 3],
  ];
  for (const [start, end, row] of periods) {
    if (number >= start && number <= end) {
      const offset = number - start;
      return { row, column: offset < 2 ? offset + 1 : offset + 11 };
    }
  }
  if (number <= 36) return { row: 4, column: number - 18 };
  if (number <= 54) return { row: 5, column: number - 36 };
  const [start, row] = number <= 86 ? [55, 6] : [87, 7];
  const offset = number - start;
  if (offset < 2) return { row, column: offset + 1 };
  if (offset <= 16) return { row: row + 3, column: offset + 1 };
  return { row, column: offset - 13 };
};

export const elements = ELEMENT_ROWS.trim()
  .split("\n")
  .map((line) => {
    const [number, symbol, name, mass, category] = line.split("|");
    return { number: Number(number), symbol, name, mass, category, ...placeElement(Number(number)) };
  });

export const getElement = (number) => elements[number - 1];
