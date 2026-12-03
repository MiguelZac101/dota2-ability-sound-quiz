"use client";

import { useState } from "react";
import Link from "next/link";
import ScreenFrame from "./ScreenFrame";

type Difficulty = "easy" | "normal" | "hard";

const DIFFICULTIES: { id: Difficulty; label: string; description: string }[] = [
  { id: "easy", label: "Easy", description: "Popular heroes • 1.0s audio" },
  { id: "normal", label: "Normal", description: "All heroes • 0.7s audio" },
  { id: "hard", label: "Hard", description: "Lesser-known abilities • 0.3s audio" },
];

export default function HomeScreen() {
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const current = DIFFICULTIES.find((d) => d.id === difficulty)!;

  return (
    <ScreenFrame>
      <p className="text-center text-xs font-bold tracking-[0.25em] text-white/45">
        DOTA 2
      </p>

      {/* Main content, vertically centered */}
      <div className="flex flex-1 flex-col justify-center py-10">
        <h1 className="text-center text-[clamp(2rem,9vw,3rem)] font-extrabold uppercase leading-[1.02] tracking-tight">
          Guess the
          <br />
          <span className="text-amber-300">ability</span>
          <br />
          by sound
        </h1>

        <p className="mx-auto mt-6 max-w-xs text-center text-[15px] leading-relaxed text-white/60">
          Listen to the sound and pick which of the four abilities makes it.
        </p>

        {/* Difficulty selector */}
        <div
          role="radiogroup"
          aria-label="Difficulty"
          className="mt-10 grid grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-white/[0.04] p-1.5"
        >
          {DIFFICULTIES.map((d) => {
            const active = d.id === difficulty;
            return (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setDifficulty(d.id)}
                className={`rounded-xl px-2 py-2.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                  active
                    ? "bg-amber-300 text-[#150f2b]"
                    : "text-white/60 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-center text-sm text-white/45">
          {current.description}
        </p>

        {/* Main button */}
        <Link
          href={`/play?difficulty=${difficulty}`}
          className="mt-8 rounded-2xl bg-amber-300 py-4 text-center text-lg font-extrabold uppercase tracking-wide text-[#150f2b] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        >
          Play
        </Link>
      </div>

      <footer className="text-center text-xs leading-relaxed text-white/35">
        <p className="mb-1.5 text-white/50">
          Built by{" "}
          <a
            href="https://miguelzack.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-amber-300/80 underline-offset-4 transition hover:text-amber-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Miguel Zack
          </a>
          {" • "}
          Inspired by{" "}
          <a
            href="https://www.tiktok.com/@aibabyk/video/7712097064791969044"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/60 underline-offset-4 transition hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            @aibabyk
          </a>
        </p>
        <p>
          Fan project, not affiliated with Valve.
          <br />
          Dota 2 is a trademark of Valve Corporation.
        </p>
      </footer>
    </ScreenFrame>
  );
}
