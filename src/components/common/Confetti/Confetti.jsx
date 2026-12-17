import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CONFETTI_DELAY_SECONDS,
  CONFETTI_FALL_SECONDS,
  CONFETTI_PIECES,
} from "../../../data/celebration.js";
import { getConfettiIcons } from "../../../utils/confettiIcons.js";
import "./Confetti.css";

// Each piece is painted with one of these, all set on the view's <main> (the
// course color is set here from `course`).
const pieceColors = ["var(--course-color)", "var(--set-color)", "var(--method-color)"];

const between = (min, max) => min + Math.random() * (max - min);
const pick = (items) => items[Math.floor(Math.random() * items.length)];

const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const buildPieces = (icons) =>
  Array.from({ length: CONFETTI_PIECES }, (_, index) => ({
    id: index,
    icon: pick(icons),
    color: pick(pieceColors),
    left: between(0, 100),
    size: between(16, 30),
    fall: between(CONFETTI_FALL_SECONDS.min, CONFETTI_FALL_SECONDS.max),
    delay: between(0, CONFETTI_DELAY_SECONDS),
    drift: between(-80, 80),
    spin: between(-540, 540),
  }));

// A one-time shower of the course's icons over the whole page (see
// confettiIcons.js), removed once the last piece has fallen. Shows nothing
// when the user prefers reduced motion. The pieces are portaled into the
// view's <main>: the results cards animate a transform, which would trap a
// fixed overlay inside them, and <main> still passes down the set and method
// colors.
const Confetti = ({ course }) => {
  const anchorRef = useRef(null);
  const [pieces] = useState(() => (prefersReducedMotion() ? [] : buildPieces(getConfettiIcons(course?.id))));
  const [target, setTarget] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setTarget(anchorRef.current?.closest("main") ?? document.body);
    const timer = setTimeout(
      () => setDone(true),
      (CONFETTI_FALL_SECONDS.max + CONFETTI_DELAY_SECONDS) * 1000 + 200,
    );
    return () => clearTimeout(timer);
  }, []);

  if (done || pieces.length === 0) return null;

  const shower = (
    <div className="confetti" style={{ "--course-color": course?.color ?? "var(--set-color)" }} aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti__piece"
          style={{
            "--icon": `url("${piece.icon}")`,
            "--piece-color": piece.color,
            "--drift": `${piece.drift}px`,
            "--spin": `${piece.spin}deg`,
            left: `${piece.left}%`,
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            animationDuration: `${piece.fall}s`,
            animationDelay: `${piece.delay}s`,
          }}
        />
      ))}
    </div>
  );

  return (
    <>
      <span ref={anchorRef} hidden />
      {target && createPortal(shower, target)}
    </>
  );
};

export default Confetti;
