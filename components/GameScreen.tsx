"use client";

import { useState } from "react";

type Option = {
  id: string;
  label: string;
  // Placeholder hasta tener los íconos reales (luego será iconUrl)
  from: string;
  to: string;
};

// Datos falsos solo para maquetar
const OPTIONS: Option[] = [
  { id: "earth_spike", label: "Earth Spike", from: "#c2410c", to: "#7c2d12" },
  { id: "fissure", label: "Fissure", from: "#a16207", to: "#451a03" },
  { id: "slithereen_crush", label: "Slithereen Crush", from: "#4c1d95", to: "#1e3a8a" },
  { id: "hoof_stomp", label: "Hoof Stomp", from: "#b91c1c", to: "#450a0a" },
];

const LETTERS = ["A", "B", "C", "D"];
const CORRECT_ID = "fissure"; // mock: luego vendrá de la lógica de la ronda

// Alturas de la onda de sonido (determinísticas para evitar errores de hidratación)
const BARS = Array.from({ length: 48 }, (_, i) => {
  const decay = Math.max(0.08, 1 - i / 40);
  const wave = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6));
  return Math.round(Math.max(4, 44 * decay * wave));
});
const PLAYED_BARS = 34;

function Corner({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute h-3.5 w-3.5 border-white/25 ${className}`}
    />
  );
}

export default function GameScreen() {
  const [selected, setSelected] = useState<string | null>(null);
  const answered = selected !== null;

  function cardStyle(id: string) {
    if (!answered) {
      return "border-white/15 bg-white/[0.04] hover:border-amber-300/60 hover:bg-white/[0.08]";
    }
    if (id === CORRECT_ID) return "border-emerald-400 bg-emerald-400/10";
    if (id === selected) return "border-red-400 bg-red-400/10";
    return "border-white/10 bg-white/[0.02] opacity-50";
  }

  return (
    <div className="relative mx-auto flex min-h-dvh w-full flex-col bg-[radial-gradient(120%_70%_at_50%_0%,#2a1f4d_0%,#150f2b_55%,#0d0a1c_100%)] px-10 pb-10 pt-12 text-white md:w-3/5 lg:w-1/3 lg:min-w-[420px] lg:border-x lg:border-white/10">
      
      {/* Esquinas decorativas */}
      <Corner className="left-6 top-6 border-l-2 border-t-2" />
      <Corner className="right-6 top-6 border-r-2 border-t-2" />
      <Corner className="bottom-6 left-6 border-b-2 border-l-2" />
      <Corner className="bottom-6 right-6 border-b-2 border-r-2" />

      {/* Encabezado */}
      <p className="text-center text-xs font-bold tracking-[0.25em] text-white/45">
        DOTA 2 <span className="mx-2 text-white/25">/</span> NO ULTS
      </p>

      <h1 className="mt-6 text-center text-[clamp(2rem,9vw,3rem)] font-extrabold uppercase leading-[1.02] tracking-tight">
        Guess the
        <br />
        <span className="text-amber-300">ability</span>
        <br />
        by the sound
      </h1>

      {/* Dificultad + ronda */}
      <div className="mt-7 flex items-center justify-between">
        <span className="rounded-full border border-amber-300/50 bg-amber-300/10 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300">
          Difficult
        </span>
        <span className="text-xs font-bold uppercase tracking-widest text-white/50">
          Round 1 / 3
        </span>
      </div>

      {/* Onda de sonido (botón de reproducir) */}
      <button
        type="button"
        aria-label="Reproducir sonido"
        className="mt-3 flex h-[76px] w-full items-center justify-between gap-[3px] rounded-2xl border border-white/15 bg-white/[0.04] px-4 transition hover:border-amber-300/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
      >
        {BARS.map((h, i) => (
          <span
            key={i}
            style={{ height: i < PLAYED_BARS ? h : 3 }}
            className={`w-[3px] shrink-0 rounded-full ${
              i < PLAYED_BARS ? "bg-amber-300" : "bg-white/20"
            }`}
          />
        ))}
      </button>

      {/* Opciones 2x2 */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {OPTIONS.map((opt, i) => (
          <button
            key={opt.id}
            type="button"
            disabled={answered}
            onClick={() => setSelected(opt.id)}
            className={`relative flex flex-col items-center gap-3 rounded-2xl border px-3 pb-4 pt-5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${cardStyle(
              opt.id
            )}`}
          >
            <span className="absolute left-2.5 top-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-md border border-white/20 bg-[#0d0a1c] text-[11px] font-extrabold text-amber-300">
              {LETTERS[i]}
            </span>

            {/* Reemplazar por <Image src={iconUrl} ... /> cuando tengas los íconos */}
            <span
              className="aspect-square w-[62%] max-w-[120px] rounded-lg border border-white/20 shadow-lg"
              style={{ background: `linear-gradient(135deg, ${opt.from}, ${opt.to})` }}
            />

            <span className="text-center text-[15px] font-bold leading-tight">
              {opt.label}
            </span>
          </button>
        ))}
      </div>

      {/* Mensaje inferior */}
      <div className="mt-9 text-center">
        <p className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
          {answered
            ? selected === CORRECT_ID
              ? "¡Correct!"
              : "You failed"
            : "Turn on the sound"}
        </p>
        <p className="mt-2 text-[15px] text-white/50">
          {answered ? "Next round in a few seconds" : "¿Which of the four?"}
        </p>
      </div>

      {/* Barra de progreso */}
      <div className="mx-auto mt-8 h-1.5 w-3/4 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-[30%] rounded-full bg-amber-300" />
      </div>
    </div>
  );
}