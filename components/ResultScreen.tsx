"use client";

import Link from "next/link";
import ScreenFrame from "./ScreenFrame";

type ResultScreenProps = {
  score?: number;
  total?: number;
  // One boolean per round: true = correct, false = wrong
  rounds?: boolean[];
  difficulty?: string;
  // If provided, "Play again" restarts in place instead of navigating
  onPlayAgain?: () => void;
};

// Mock data, only for the layout
const MOCK_ROUNDS = [true, true, false, true, true, true, false, true, true, false];

function getMessage(ratio: number) {
  if (ratio === 1) return "Flawless. Your ears are legendary.";
  if (ratio >= 0.7) return "Great ear. You know your abilities.";
  if (ratio >= 0.4) return "Not bad. A few more games and you'll nail it.";
  return "Keep practicing. Every game trains your ear.";
}

export default function ResultScreen({
  score = 7,
  total = 10,
  rounds = MOCK_ROUNDS,
  difficulty = "normal",
  onPlayAgain,
}: ResultScreenProps) {
  const ratio = total > 0 ? score / total : 0;

  return (
    <ScreenFrame>
      <p className="text-center text-xs font-bold tracking-[0.25em] text-white/45">
        DOTA 2 <span className="mx-2 text-white/25">/</span> RESULTS
      </p>

      <div className="flex flex-1 flex-col justify-center py-10">
        <h1 className="text-center text-[clamp(2rem,9vw,3rem)] font-extrabold uppercase leading-[1.02] tracking-tight">
          Game over
        </h1>

        {/* Score */}
        <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-7 text-center">
          <p className="text-[clamp(3.5rem,18vw,5rem)] font-extrabold leading-none text-amber-300">
            {score}
            <span className="text-white/30"> / {total}</span>
          </p>
          <p className="mt-2 text-sm font-bold uppercase tracking-widest text-white/50">
            Correct answers
          </p>

          {/* Progress bar */}
          <div className="mx-auto mt-5 h-1.5 w-3/4 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-amber-300"
              style={{ width: `${Math.round(ratio * 100)}%` }}
            />
          </div>
        </div>

        <p className="mx-auto mt-5 max-w-xs text-center text-[15px] leading-relaxed text-white/60">
          {getMessage(ratio)}
        </p>

        {/* Per-round breakdown */}
        <ul
          aria-label="Results by round"
          className="mt-6 flex flex-wrap justify-center gap-2"
        >
          {rounds.map((ok, i) => (
            <li
              key={i}
              aria-label={`Round ${i + 1}: ${ok ? "correct" : "wrong"}`}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-extrabold ${
                ok
                  ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300"
                  : "border-red-400/60 bg-red-400/10 text-red-300"
              }`}
            >
              {i + 1}
            </li>
          ))}
        </ul>

        {/* Actions */}
        {onPlayAgain ? (
          <button
            type="button"
            onClick={onPlayAgain}
            className="mt-10 rounded-2xl bg-amber-300 py-4 text-center text-lg font-extrabold uppercase tracking-wide text-[#150f2b] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Play again
          </button>
        ) : (
          <Link
            href={`/play?difficulty=${difficulty}`}
            className="mt-10 rounded-2xl bg-amber-300 py-4 text-center text-lg font-extrabold uppercase tracking-wide text-[#150f2b] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Play again
          </Link>
        )}
        <Link
          href="/"
          className="mt-3 rounded-2xl border border-white/20 py-3.5 text-center text-sm font-bold text-white/70 transition hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        >
          Change difficulty
        </Link>
      </div>
    </ScreenFrame>
  );
}