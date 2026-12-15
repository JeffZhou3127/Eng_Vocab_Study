import Callout from "../Callout/Callout.jsx";
import "./AtomModel.css";

const SIZE = 240;
const CENTER = SIZE / 2;
const SHELL_CAPACITY = [2, 8, 8, 18];
const PARTICLE_RADIUS = 6.5;
// Nuclei with more particles than this show their counts as text instead.
const MAX_DRAWN_PARTICLES = 24;

// Places `count` nucleus particles in a tight sunflower spiral. Protons are
// spread evenly among the neutrons so both show from the outside.
const packNucleus = (protons, neutrons) => {
  const count = protons + neutrons;
  const spacing = PARTICLE_RADIUS * 1.55;
  return Array.from({ length: count }, (_, index) => {
    const radius = spacing * Math.sqrt(index + 0.5) * 0.82;
    const angle = index * 2.39996;
    const isProton = Math.floor(((index + 1) * protons) / count) > Math.floor((index * protons) / count);
    return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle), isProton };
  });
};

// Fills shells 2, 8, 8, 18 and spaces each shell's electrons evenly.
const placeElectrons = (electrons, nucleusRadius) => {
  const shells = [];
  let left = electrons;
  SHELL_CAPACITY.forEach((capacity) => {
    if (left > 0) {
      shells.push(Math.min(capacity, left));
      left -= capacity;
    }
  });
  const gap = shells.length > 3 ? 19 : 22;
  return shells.map((count, index) => {
    const radius = nucleusRadius + 18 + index * gap;
    return {
      radius,
      electrons: Array.from({ length: count }, (_, j) => {
        const angle = -Math.PI / 2 + (j * 2 * Math.PI) / count + index * 0.4;
        return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) };
      }),
    };
  });
};

// A Bohr model of an atom or ion: the nucleus (drawn particles, or counts for
// big nuclei) and electrons on shells. `labels` maps "proton", "neutron",
// "electron" or "nucleus" to a letter shown on that part; `caption` names
// the model (for pairs). The legend is hidden when the parts are labeled.
const AtomModel = ({ protons, neutrons, electrons, labels, hideLegend = false, caption }) => {
  const drawn = protons + neutrons <= MAX_DRAWN_PARTICLES;
  const particles = drawn ? packNucleus(protons, neutrons) : [];
  const nucleusRadius = drawn
    ? Math.max(...particles.map((p) => Math.hypot(p.x - CENTER, p.y - CENTER)), 0) + PARTICLE_RADIUS + 3
    : 30;
  const shells = placeElectrons(electrons, nucleusRadius);
  const allElectrons = shells.flatMap((shell) => shell.electrons);

  // Callouts point at a representative part from a corner.
  const target = {
    nucleus: { x: CENTER - nucleusRadius * 0.72, y: CENTER + nucleusRadius * 0.72 },
    proton: particles.find((p) => p.isProton) ?? { x: CENTER, y: CENTER },
    neutron: [...particles].reverse().find((p) => !p.isProton) ?? { x: CENTER, y: CENTER },
    electron: allElectrons.reduce((best, e) => (!best || e.x + e.y > best.x + best.y ? e : best), null),
  };
  const corners = { proton: [20, 20], neutron: [SIZE - 20, 20], nucleus: [20, SIZE - 20], electron: [SIZE - 20, SIZE - 20] };

  const summary = `Atom model: ${protons} ${protons === 1 ? "proton" : "protons"}, ${neutrons} ${
    neutrons === 1 ? "neutron" : "neutrons"
  } and ${electrons} ${electrons === 1 ? "electron" : "electrons"}${labels ? ", with lettered parts" : ""}`;

  return (
    <figure className="atom-model">
      {caption && <figcaption className="atom-model__caption">{caption}</figcaption>}
      <svg className="atom-model__svg" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={summary}>
        {shells.map((shell) => (
          <circle key={shell.radius} className="atom-model__shell" cx={CENTER} cy={CENTER} r={shell.radius} />
        ))}
        <circle className="atom-model__nucleus" cx={CENTER} cy={CENTER} r={nucleusRadius} />
        {drawn ? (
          particles.map((p, index) => (
            <g key={index}>
              <circle
                className={`atom-model__particle atom-model__particle--${p.isProton ? "proton" : "neutron"}`}
                cx={p.x}
                cy={p.y}
                r={PARTICLE_RADIUS}
              />
              {p.isProton && (
                <text className="atom-model__sign" x={p.x} y={p.y} dy="0.35em" textAnchor="middle">
                  +
                </text>
              )}
            </g>
          ))
        ) : (
          <text className="atom-model__counts" x={CENTER} y={CENTER} textAnchor="middle">
            <tspan x={CENTER} dy="-0.2em">
              {protons} p⁺
            </tspan>
            <tspan x={CENTER} dy="1.2em">
              {neutrons} n⁰
            </tspan>
          </text>
        )}
        {allElectrons.map((e, index) => (
          <circle key={index} className="atom-model__electron" cx={e.x} cy={e.y} r={5} />
        ))}
        {labels &&
          Object.entries(labels).map(([part, letter]) =>
            target[part] ? (
              <Callout
                key={part}
                x={corners[part][0]}
                y={corners[part][1]}
                tx={target[part].x}
                ty={target[part].y}
                letter={letter}
              />
            ) : null,
          )}
      </svg>
      {!hideLegend && (
        <ul className="atom-model__legend" aria-hidden="true">
          <li>
            <span className="atom-model__key atom-model__key--proton">+</span>Proton
          </li>
          <li>
            <span className="atom-model__key atom-model__key--neutron" />
            Neutron
          </li>
          <li>
            <span className="atom-model__key atom-model__key--electron" />
            Electron
          </li>
        </ul>
      )}
    </figure>
  );
};

export default AtomModel;
