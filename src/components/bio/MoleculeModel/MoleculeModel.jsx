import { useEffect, useRef, useState } from "react";
import {
  AmbientLight,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { molecules } from "../../../data/bio/molecules.js";
import "./MoleculeModel.css";

const START = { yaw: 0.35, pitch: 0.12 };
const FOV = 28;
// The stage's shape follows the molecule's, between these heights per 360 of width.
const MIN_RATIO = 150 / 360;
const MAX_RATIO = 220 / 360;
// Small molecules are never drawn larger than this many atoms across.
const MIN_HALF_WIDTH = 2.6;
const RADIUS = { H: 0.26, Na: 0.44, Cl: 0.44, P: 0.4 };
const LIGHT_LABEL = new Set(["C", "Na"]);
const ELEMENT_NAMES = { H: "hydrogen", C: "carbon", N: "nitrogen", O: "oxygen", P: "phosphorus", S: "sulfur", Na: "sodium", Cl: "chloride" };
const UP = new Vector3(0, 1, 0);

// Whether this browser can draw WebGL (checked once per model).
const hasWebGL = () => {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
};

const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

// The molecule's center and how far it reaches across (any yaw) and up and
// down (with the small pitch it rocks through), in bond lengths.
const measure = (atoms) => {
  const center = ["x", "y", "z"].map((axis) => atoms.reduce((sum, a) => sum + a[axis], 0) / atoms.length);
  const offsets = atoms.map((a) => [a.x - center[0], a.y - center[1], a.z - center[2]]);
  const extent = Math.max(...offsets.map(([x, y, z]) => Math.hypot(x, y, z))) + 0.55;
  const across = Math.max(...offsets.map(([x, , z]) => Math.hypot(x, z))) + 0.55;
  const tall = Math.min(extent, Math.max(...offsets.map(([, y]) => Math.abs(y))) + 0.2 * across + 0.55);
  return { center, extent, across, tall };
};

// A square canvas texture with `text` in the app's heading font.
const textTexture = (text, color) => {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  context.fillStyle = color;
  context.font = `700 ${text.length > 1 ? 64 : 76}px Fredoka, Nunito, system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, 64, 70);
  const texture = new CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
};

// A ball-and-stick model drawn with three.js: atoms as shaded spheres in the
// theme's element colors, bonds as sticks (double bonds as two), hydrogen bonds
// dashed and ionic attractions dotted. Each atom shows its element symbol and
// any `tag` (like δ−). Drag it, or focus it and use the arrow keys, to turn
// it; until then it rocks gently (unless reduced motion is preferred).
const MoleculeModel = ({ id }) => {
  const molecule = molecules[id];
  const stageRef = useRef(null);
  const resetRef = useRef(() => {});
  const [supported] = useState(hasWebGL);
  const layout = molecule ? measure(molecule.atoms) : null;
  const ratio = layout ? Math.min(MAX_RATIO, Math.max(MIN_RATIO, layout.tall / Math.max(layout.across, MIN_HALF_WIDTH))) : 0.5;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !molecule || !supported) return undefined;
    const { atoms, bonds } = molecule;
    const { center, extent, across, tall } = measure(atoms);

    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = "molecule-model__canvas";
    stage.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 2, 0.1, 200);
    scene.add(new AmbientLight(0xffffff, 1.25));
    const sun = new DirectionalLight(0xffffff, 2.4);
    sun.position.set(-3, 5, 8);
    scene.add(sun);
    const group = new Group();
    group.rotation.order = "XYZ";
    scene.add(group);

    // Everything made here is disposed of on unmount.
    const owned = [];
    const own = (thing) => {
      owned.push(thing);
      return thing;
    };
    const css = (name, fallback) => getComputedStyle(stage).getPropertyValue(name).trim() || fallback;

    const sphere = own(new SphereGeometry(1, 40, 28));
    const stick = own(new CylinderGeometry(1, 1, 1, 20));
    const elementMaterials = new Map();
    const materialFor = (el) => {
      if (!elementMaterials.has(el)) {
        elementMaterials.set(el, own(new MeshStandardMaterial({ roughness: 0.42, metalness: 0 })));
      }
      return elementMaterials.get(el);
    };
    const bondMaterial = own(new MeshStandardMaterial({ roughness: 0.6, metalness: 0 }));
    const hydrogenBondMaterial = own(new MeshStandardMaterial({ roughness: 0.6, metalness: 0 }));

    const positions = atoms.map((a) => new Vector3(a.x - center[0], a.y - center[1], a.z - center[2]));
    const radii = atoms.map((a) => RADIUS[a.el] ?? 0.36);

    atoms.forEach((atom, index) => {
      const mesh = new Mesh(sphere, materialFor(atom.el));
      mesh.position.copy(positions[index]);
      mesh.scale.setScalar(radii[index]);
      group.add(mesh);
    });

    // A stick of radius `r` from a to b, nudged sideways by `offset`.
    const addStick = (a, b, r, material, offset = new Vector3()) => {
      const direction = new Vector3().subVectors(b, a);
      const mesh = new Mesh(stick, material);
      mesh.position.copy(a).add(b).multiplyScalar(0.5).add(offset);
      mesh.quaternion.copy(new Quaternion().setFromUnitVectors(UP, direction.clone().normalize()));
      mesh.scale.set(r, direction.length(), r);
      group.add(mesh);
    };
    bonds.forEach((bond) => {
      const a = positions[bond.a];
      const b = positions[bond.b];
      const direction = new Vector3().subVectors(b, a);
      const length = direction.length();
      direction.normalize();
      if (bond.kind === "covalent") {
        if (bond.order === 1) {
          addStick(a, b, 0.085, bondMaterial);
          return;
        }
        const side = new Vector3().crossVectors(direction, Math.abs(direction.z) > 0.9 ? UP : new Vector3(0, 0, 1)).normalize();
        const gap = 0.12;
        const offsets = bond.order === 2 ? [-gap, gap] : [-gap * 1.6, 0, gap * 1.6];
        offsets.forEach((amount) => addStick(a, b, 0.055, bondMaterial, side.clone().multiplyScalar(amount)));
        return;
      }
      // Hydrogen bonds: short dashes. Ionic attractions: a row of dots.
      const dashed = bond.kind === "hydrogen";
      const step = dashed ? 0.24 : 0.2;
      for (let t = step; t < length - step / 2; t += step) {
        const point = a.clone().addScaledVector(direction, t);
        if (dashed) {
          addStick(point.clone().addScaledVector(direction, -0.06), point.clone().addScaledVector(direction, 0.06), 0.035, hydrogenBondMaterial);
        } else {
          const dot = new Mesh(sphere, bondMaterial);
          dot.position.copy(point);
          dot.scale.setScalar(0.04);
          group.add(dot);
        }
      }
    });

    // Labels are sprites kept on the near side of each atom, so atoms in
    // front still hide the labels of atoms behind them.
    const labels = atoms.flatMap((atom, index) => {
      const made = [];
      const symbol = new Sprite(own(new SpriteMaterial({ transparent: true, depthWrite: false })));
      symbol.scale.setScalar(radii[index] * 1.5);
      made.push({ sprite: symbol, index, text: atom.el, tone: LIGHT_LABEL.has(atom.el) ? "light" : "dark", tag: false });
      if (atom.tag) {
        const tag = new Sprite(own(new SpriteMaterial({ transparent: true, depthWrite: false })));
        tag.scale.setScalar(0.5);
        made.push({ sprite: tag, index, text: atom.tag, tone: "text", tag: true });
      }
      made.forEach(({ sprite }) => scene.add(sprite));
      return made;
    });

    // Colors come from the theme, so they follow light and dark mode.
    let textures = [];
    const applyTheme = () => {
      elementMaterials.forEach((material, el) => material.color.setStyle(css(`--atom-${el.toLowerCase()}`, "#9aa0ad")));
      bondMaterial.color.setStyle(css("--text-muted", "#6b6f7b"));
      hydrogenBondMaterial.color.setStyle(css("--atom-n", "#3b7ddd"));
      const inks = {
        dark: css("--atom-label-dark", "#1a1c22"),
        light: css("--atom-label-light", "#ffffff"),
        text: css("--text", "#23262f"),
      };
      textures.forEach((texture) => texture.dispose());
      textures = labels.map((label) => {
        const texture = textTexture(label.text, inks[label.tone]);
        label.sprite.material.map = texture;
        label.sprite.material.needsUpdate = true;
        return texture;
      });
    };

    const view = { ...START };
    const world = new Vector3();
    const toCamera = new Vector3();
    const render = () => {
      group.rotation.set(view.pitch, view.yaw, 0);
      group.updateMatrixWorld();
      labels.forEach(({ sprite, index, tag }) => {
        world.copy(positions[index]).applyMatrix4(group.matrixWorld);
        toCamera.subVectors(camera.position, world).normalize();
        const r = radii[index];
        sprite.position.copy(world).addScaledVector(toCamera, r * 1.35);
        if (tag) sprite.position.add(new Vector3(r * 0.95, r * 0.95, 0));
      });
      renderer.render(scene, camera);
    };

    // Fits the molecule to the stage's current size.
    const resize = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const halfTan = Math.tan(((FOV / 2) * Math.PI) / 180);
      const distance = Math.max(tall / halfTan, Math.max(across, MIN_HALF_WIDTH) / (halfTan * camera.aspect)) + extent * 0.6;
      camera.position.set(0, 0, distance);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      render();
    };

    // Gentle rocking until the user takes over.
    let frame = 0;
    let touched = false;
    const rock = () => {
      cancelAnimationFrame(frame);
      if (touched || prefersReducedMotion()) return;
      const started = performance.now();
      const tick = (now) => {
        const t = (now - started) / 1000;
        view.yaw = START.yaw + 0.7 * Math.sin(t * 0.7);
        view.pitch = START.pitch + 0.08 * Math.sin(t * 0.45);
        render();
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const turn = (dyaw, dpitch) => {
      touched = true;
      cancelAnimationFrame(frame);
      view.yaw += dyaw;
      view.pitch = Math.max(-1.45, Math.min(1.45, view.pitch + dpitch));
      render();
    };
    resetRef.current = () => {
      Object.assign(view, START);
      touched = false;
      render();
      rock();
    };

    let drag = null;
    const onPointerDown = (event) => {
      stage.setPointerCapture?.(event.pointerId);
      drag = { x: event.clientX, y: event.clientY };
      touched = true;
      cancelAnimationFrame(frame);
    };
    const onPointerMove = (event) => {
      if (!drag) return;
      turn((event.clientX - drag.x) * 0.012, (event.clientY - drag.y) * 0.012);
      drag = { x: event.clientX, y: event.clientY };
    };
    const onPointerUp = () => {
      drag = null;
    };
    const onKeyDown = (event) => {
      const step = 0.18;
      const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
      if (move) {
        event.preventDefault();
        turn(...move);
      }
    };
    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointercancel", onPointerUp);
    stage.addEventListener("keydown", onKeyDown);

    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      applyTheme();
      render();
    };
    scheme.addEventListener("change", onScheme);
    applyTheme();
    resize();
    rock();
    // Redraw the labels once the heading font has loaded.
    document.fonts?.ready.then(() => {
      if (!stage.isConnected) return;
      applyTheme();
      render();
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scheme.removeEventListener("change", onScheme);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", onPointerUp);
      stage.removeEventListener("pointercancel", onPointerUp);
      stage.removeEventListener("keydown", onKeyDown);
      textures.forEach((texture) => texture.dispose());
      owned.forEach((thing) => thing.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      resetRef.current = () => {};
    };
  }, [molecule, supported]);

  if (!molecule) return null;

  // What a screen reader hears instead of seeing the model: its make-up.
  const counts = {};
  molecule.atoms.forEach((atom) => {
    counts[atom.el] = (counts[atom.el] ?? 0) + 1;
  });
  const makeUp = Object.entries(counts)
    .map(([el, count]) => `${count} ${ELEMENT_NAMES[el] ?? el}`)
    .join(", ");

  return (
    <figure className="molecule-model">
      <div
        ref={stageRef}
        className="molecule-model__stage"
        style={{ aspectRatio: `1 / ${ratio.toFixed(3)}` }}
        tabIndex={0}
        role="group"
        aria-label={`3D molecule model made of ${makeUp} atoms. Use the arrow keys to turn it.`}
      >
        {!supported && (
          <p className="molecule-model__fallback">
            The 3D view isn't available in this browser. The molecule is made of {makeUp} atoms.
          </p>
        )}
      </div>
      <figcaption className="molecule-model__hint">
        <span>Drag the model (or use the arrow keys) to turn it.</span>
        <button type="button" className="molecule-model__reset" onClick={() => resetRef.current()}>
          Reset view
        </button>
      </figcaption>
    </figure>
  );
};

export default MoleculeModel;
