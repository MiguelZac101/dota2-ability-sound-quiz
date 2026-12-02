"use client";

import { useEffect, useRef, useState } from "react";
import ScreenFrame from "./ScreenFrame";
import ResultScreen from "./ResultScreen";
import { verifiedAbilities } from "@/lib/data";
import { createRound, ROUNDS_PER_GAME, type Difficulty } from "@/lib/game";
import type { Round } from "@/lib/types";

const POOL = verifiedAbilities;
const TOTAL_ROUNDS = Math.min(ROUNDS_PER_GAME, POOL.length);
const NEXT_ROUND_DELAY_MS = 1800;
const LETTERS = ["A", "B", "C", "D"];

// Sound wave bar heights (deterministic to avoid hydration errors)
const BARS = Array.from({ length: 48 }, (_, i) => {
  const decay = Math.max(0.25, 1 - i / 70);
  const wave = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6));
  return Math.round(Math.max(6, 44 * decay * wave));
});

type GameScreenProps = {
  initialRound: Round;
  difficulty: Difficulty;
};

export default function GameScreen({ initialRound, difficulty }: GameScreenProps) {
  const [round, setRound] = useState<Round>(initialRound);
  const [usedIds, setUsedIds] = useState<string[]>([initialRound.correct.id]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1, how much of the clip has played
  const [playing, setPlaying] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear the pending "next round" timer if the component unmounts
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const answered = selected !== null;

  function playSound() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch((err) => console.warn("Audio play blocked or failed:", err));
  }

  function handleAnswer(id: string) {
    if (answered) return;
    audioRef.current?.pause();

    const ok = id === round.correct.id;
    setSelected(id);
    setScore((s) => s + (ok ? 1 : 0));
    setResults((r) => [...r, ok]);

    timerRef.current = setTimeout(() => {
      if (index + 1 >= TOTAL_ROUNDS) {
        setFinished(true);
        return;
      }
      const next = createRound(POOL, usedIds, difficulty);
      setUsedIds([...usedIds, next.correct.id]);
      setRound(next);
      setIndex(index + 1);
      setSelected(null);
      setProgress(0);
      setPlaying(false);
    }, NEXT_ROUND_DELAY_MS);
  }

  // If a clip fails to load (e.g. the wiki removed it), swap it for another ability
  function handleAudioError() {
    if (answered) return;
    const stillAvailable = POOL.some((a) => !usedIds.includes(a.id));
    if (!stillAvailable) {
      setAudioFailed(true);
      return;
    }
    const next = createRound(POOL, usedIds, difficulty);
    setUsedIds([...usedIds, next.correct.id]);
    setRound(next);
    setProgress(0);
    setPlaying(false);
  }

  function restart() {
    const first = createRound(POOL, [], difficulty);
    setRound(first);
    setUsedIds([first.correct.id]);
    setIndex(0);
    setScore(0);
    setResults([]);
    setSelected(null);
    setFinished(false);
    setProgress(0);
    setPlaying(false);
    setAudioFailed(false);
  }

  function cardStyle(id: string) {
    if (!answered) {
      return "border-white/15 bg-white/[0.04] hover:border-amber-300/60 hover:bg-white/[0.08]";
    }
    if (id === round.correct.id) return "border-emerald-400 bg-emerald-400/10";
    if (id === selected) return "border-red-400 bg-red-400/10";
    return "border-white/10 bg-white/[0.02] opacity-50";
  }

  if (finished) {
    return (
      <ResultScreen
        score={score}
        total={TOTAL_ROUNDS}
        rounds={results}
        difficulty={difficulty}
        onPlayAgain={restart}
      />
    );
  }

  const difficultyLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const correct = round.correct;

  let message = playing ? "Listening..." : "Tap the wave to play";
  let subMessage = "Which of the four?";
  if (audioFailed) {
    message = "Couldn't load the sound";
    subMessage = "Try again in a few minutes";
  } else if (answered) {
    message = selected === correct.id ? "Correct!" : "Wrong";
    subMessage = `${correct.hero} — ${correct.abilityName}`;
  }

  return (
    <ScreenFrame>
      {/* Hidden audio element; key resets it on every new round */}
      <audio
        key={correct.id}
        ref={audioRef}
        src={correct.audioUrl}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setProgress(1);
        }}
        onTimeUpdate={(e) => {
          const { currentTime, duration } = e.currentTarget;
          if (Number.isFinite(duration) && duration > 0) {
            setProgress(currentTime / duration);
          }
        }}
        onError={handleAudioError}
      />

      {/* Header */}
      <p className="text-center text-xs font-bold tracking-[0.25em] text-white/45">
        DOTA 2 <span className="mx-2 text-white/25">/</span> ABILITY SOUNDS
      </p>

      <h1 className="mt-6 text-center text-[clamp(2rem,9vw,3rem)] font-extrabold uppercase leading-[1.02] tracking-tight">
        Guess the
        <br />
        <span className="text-amber-300">ability</span>
        <br />
        by sound
      </h1>

      {/* Difficulty + round */}
      <div className="mt-7 flex items-center justify-between">
        <span className="rounded-full border border-amber-300/50 bg-amber-300/10 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300">
          {difficultyLabel}
        </span>
        <span className="text-xs font-bold uppercase tracking-widest text-white/50">
          Round {index + 1} / {TOTAL_ROUNDS}
        </span>
      </div>

      {/* Sound wave (play button) */}
      <button
        type="button"
        aria-label={playing ? "Replay sound" : "Play sound"}
        onClick={playSound}
        className="mt-3 flex h-[76px] w-full items-center justify-between gap-[3px] rounded-2xl border border-white/15 bg-white/[0.04] px-4 transition hover:border-amber-300/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
      >
        {BARS.map((h, i) => (
          <span
            key={i}
            style={{ height: h }}
            className={`w-[3px] shrink-0 rounded-full transition-colors ${
              (i + 1) / BARS.length <= progress ? "bg-amber-300" : "bg-white/20"
            }`}
          />
        ))}
      </button>

      {/* 2x2 options */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {round.options.map((opt, i) => (
          <button
            key={opt.id}
            type="button"
            disabled={answered}
            onClick={() => handleAnswer(opt.id)}
            className={`relative flex flex-col items-center gap-3 rounded-2xl border px-3 pb-4 pt-5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${cardStyle(
              opt.id
            )}`}
          >
            <span className="absolute left-2.5 top-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-md border border-white/20 bg-[#0d0a1c] text-[11px] font-extrabold text-amber-300">
              {LETTERS[i]}
            </span>

            {/* Plain <img> for now; switch to next/image once the icon domain is confirmed */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={opt.iconUrl}
              alt=""
              className="aspect-square w-[62%] max-w-[120px] rounded-lg border border-white/20 bg-white/10 object-cover shadow-lg"
            />

            <span className="text-center text-[15px] font-bold leading-tight">
              {opt.abilityName}
            </span>
          </button>
        ))}
      </div>

      {/* Bottom message */}
      <div className="mt-9 text-center" aria-live="polite">
        <p className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
          {message}
        </p>
        <p className="mt-2 text-[15px] text-white/50">{subMessage}</p>
      </div>

      {/* Progress bar */}
      <div className="mx-auto mt-8 h-1.5 w-3/4 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-amber-300 transition-all"
          style={{ width: `${((index + (answered ? 1 : 0)) / TOTAL_ROUNDS) * 100}%` }}
        />
      </div>
    </ScreenFrame>
  );
}