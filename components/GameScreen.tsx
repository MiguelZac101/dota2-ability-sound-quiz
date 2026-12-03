"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import ScreenFrame from "./ScreenFrame";
import ResultScreen from "./ResultScreen";
import { verifiedAbilities } from "@/lib/data";
import { createRound, ROUNDS_PER_GAME, type Difficulty } from "@/lib/game";
import { playLastTick, playTick, unlockAudio } from "@/lib/sounds";
import { getWaveform } from "@/lib/waveform";
import type { Round } from "@/lib/types";

const POOL = verifiedAbilities;
const TOTAL_ROUNDS = Math.min(ROUNDS_PER_GAME, POOL.length);
const COUNTDOWN_SECONDS = 3;
const NEXT_ROUND_DELAY_MS = 1000;

const PLAY_SECONDS_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 1,
  normal: 0.7,
  hard: 0.3,
};

const LETTERS = ["A", "B", "C", "D"];

const BAR_COUNT = 48;
const MAX_BAR_PX = 44;

// Bar heights are values from 0 to 1.
// Flat bars while the real waveform is loading:
const LOADING_BARS = Array.from({ length: BAR_COUNT }, () => 0.1);
// Generic waveform if the real one can't be read (deterministic, no hydration errors):
const FALLBACK_BARS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const decay = Math.max(0.25, 1 - i / 70);
  const wave = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6));
  return Math.max(6 / MAX_BAR_PX, decay * wave);
});

// idle      -> waiting for the first play (options locked)
// playing   -> audio is playing (you can already answer)
// countdown -> audio ended, 3-2-1 to answer
// result    -> answer checked (or time ran out), waiting to go to the next round
type Phase = "idle" | "playing" | "countdown" | "result";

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
  const [phase, setPhase] = useState<Phase>("idle");
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [progress, setProgress] = useState(0); // 0..1, how much of the clip has played
  const [finished, setFinished] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  // Real shape of the current clip (bars: null means it could not be read)
  const [wave, setWave] = useState<{ url: string; bars: number[] | null } | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userActivatedRef = useRef(false); // browsers only allow autoplay after a first tap
  const resumeAudioRef = useRef(false); // was the audio playing when we paused?
  const resumeNextRef = useRef(false); // was a "next round" timer pending when we paused?

  const correct = round.correct;
  const isCorrect = selected === correct.id;
  const canAnswer = (phase === "playing" || phase === "countdown") && !paused;

  const maxPlaySeconds = PLAY_SECONDS_BY_DIFFICULTY[difficulty];

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  useEffect(() => clearTimer, []);

  const goNext = useCallback(() => {
    clearTimer();
    if (index + 1 >= TOTAL_ROUNDS) {
      setFinished(true);
      return;
    }
    const next = createRound(POOL, usedIds, difficulty);
    setUsedIds([...usedIds, next.correct.id]);
    setRound(next);
    setIndex(index + 1);
    setSelected(null);
    setPhase("idle");
    setCountdown(COUNTDOWN_SECONDS);
    setProgress(0);
  }, [index, usedIds, difficulty]);

  const finishClip = useCallback(() => {
    setProgress(1);
    if (phase === "playing") {
      setCountdown(COUNTDOWN_SECONDS);
      setPhase("countdown");
    } else if (phase === "result" && isCorrect) {
      // Replay finished: one second pause, then next round
      timerRef.current = setTimeout(goNext, NEXT_ROUND_DELAY_MS);
    }
  }, [phase, isCorrect, goNext]);

  // Update the wave progress on every frame while the audio plays (capped at maxPlaySeconds)
  useEffect(() => {
    if (!audioPlaying) return;
    let frame = 0;
    const tick = () => {
      const audio = audioRef.current;
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        const maxDuration = Math.min(audio.duration, maxPlaySeconds);
        setProgress(Math.min(1, audio.currentTime / maxDuration));

        if (audio.currentTime >= maxDuration) {
          audio.pause();
          finishClip();
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [audioPlaying, finishClip,maxPlaySeconds]);

  // Read the real shape of the first maxPlaySeconds of the audio
  useEffect(() => {
    const url = round.correct.audioUrl;
    const controller = new AbortController();
    getWaveform(url, BAR_COUNT, controller.signal, maxPlaySeconds)
      .then((bars) => setWave({ url, bars }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.warn("Could not read waveform, using the generic one:", err);
        setWave({ url, bars: null });
      });
    return () => controller.abort();
  }, [round.correct.audioUrl,maxPlaySeconds]);

  // After the first tap, try to autoplay each new round (falls back to tap if blocked)
  useEffect(() => {
    if (!userActivatedRef.current) return;
    audioRef.current?.play().catch(() => {});
  }, [round]);

  // Checks the answer (id = chosen option, or null if time ran out)
  const resolveRound = useCallback(
    (id: string | null) => {
      const audio = audioRef.current;
      audio?.pause();

      const ok = id === round.correct.id;
      setSelected(id);
      setPhase("result");
      setScore((s) => s + (ok ? 1 : 0));
      setResults((r) => [...r, ok]);

      if (ok && audio) {
        // Correct: replay the sound; the next round starts when it ends (see finishClip)
        audio.currentTime = 0;
        setProgress(0);
        audio.play().catch(() => {
          timerRef.current = setTimeout(goNext, NEXT_ROUND_DELAY_MS);
        });
      } else {
        // Wrong or out of time: wait one second and move on
        timerRef.current = setTimeout(goNext, NEXT_ROUND_DELAY_MS);
      }
    },
    [round, goNext]
  );

  // 3 -> 2 -> 1, then the answer is checked as "no answer"
  useEffect(() => {
    if (phase !== "countdown" || paused) return;
    if (countdown <= 0) {
      resolveRound(null);
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown, paused, resolveRound]);

  // Beep on every number of the countdown (higher pitch on the last one)
  useEffect(() => {
    if (phase !== "countdown" || countdown <= 0) return;
    if (countdown === 1) playLastTick();
    else playTick();
  }, [phase, countdown]);

  function playSound() {
    const audio = audioRef.current;
    if (!audio || phase !== "idle" || paused) return;
    userActivatedRef.current = true;
    unlockAudio();
    audio.currentTime = 0;
    audio.play().catch((err) => console.warn("Audio play blocked or failed:", err));
  }

  function handleEnded() {
    finishClip();
  }

  // If a clip fails to load (e.g. the wiki removed it), swap it for another ability
  function handleAudioError() {
    if (phase === "result") {
      timerRef.current = setTimeout(goNext, NEXT_ROUND_DELAY_MS);
      return;
    }
    const stillAvailable = POOL.some((a) => !usedIds.includes(a.id));
    if (!stillAvailable) {
      setAudioFailed(true);
      return;
    }
    const next = createRound(POOL, usedIds, difficulty);
    setUsedIds([...usedIds, next.correct.id]);
    setRound(next);
    setPhase("idle");
    setProgress(0);
  }

  function restart() {
    clearTimer();
    const first = createRound(POOL, [], difficulty);
    setRound(first);
    setUsedIds([first.correct.id]);
    setIndex(0);
    setScore(0);
    setResults([]);
    setSelected(null);
    setPhase("idle");
    setCountdown(COUNTDOWN_SECONDS);
    setProgress(0);
    setFinished(false);
    setAudioFailed(false);
    setPaused(false);
    resumeAudioRef.current = false;
    resumeNextRef.current = false;
  }

  function pauseGame() {
    if (paused) return;
    const audio = audioRef.current;
    resumeAudioRef.current = !!audio && !audio.paused && !audio.ended;
    audio?.pause();
    // If a "next round" timer was running, stop it and remember to restart it
    resumeNextRef.current = timerRef.current !== null;
    clearTimer();
    setPaused(true);
  }

  function resumeGame() {
    if (!paused) return;
    setPaused(false);
    if (resumeAudioRef.current) audioRef.current?.play().catch(() => {});
    if (resumeNextRef.current) {
      timerRef.current = setTimeout(goNext, NEXT_ROUND_DELAY_MS);
    }
    resumeAudioRef.current = false;
    resumeNextRef.current = false;
  }

  // Escape toggles pause
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (paused) resumeGame();
      else pauseGame();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function cardStyle(id: string) {
    if (phase !== "result") {
      return canAnswer
        ? "border-white/15 hover:border-amber-300/70 hover:ring-2 hover:ring-amber-300/40"
        : "border-white/15 opacity-70";
    }
    if (id === correct.id) return "border-emerald-400 ring-2 ring-emerald-400/60";
    if (id === selected) return "border-red-400 ring-2 ring-red-400/60";
    return "border-white/10 opacity-50";
  }

  // Color wash over the image once the answer is checked
  function cardTint(id: string) {
    if (phase !== "result") return "";
    if (id === correct.id) return "bg-emerald-400/20";
    if (id === selected) return "bg-red-400/25";
    return "";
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
  const waveFill =
    phase === "result" && isCorrect ? "bg-emerald-300" : "bg-amber-300";
  const bars =
    wave?.url === correct.audioUrl ? (wave.bars ?? FALLBACK_BARS) : LOADING_BARS;

  // Bottom message (the 3-2-1 circle is rendered separately)
  let message = "Tap the wave to play";
  let subMessage = "Which of the four?";
  if (audioFailed) {
    message = "Couldn't load the sound";
    subMessage = "Try again in a few minutes";
  } else if (phase === "playing") {
    message = "Listening...";
  } else if (phase === "result") {
    message = isCorrect ? "Correct!" : selected === null ? "Time's up" : "Wrong";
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
        onPlay={() => {
          setAudioPlaying(true);
          setPhase((p) => (p === "idle" ? "playing" : p));
        }}
        onPause={() => setAudioPlaying(false)}
        onEnded={() => {
          setAudioPlaying(false);
          handleEnded();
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
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-widest text-white/50">
            Round {index + 1} / {TOTAL_ROUNDS}
          </span>
          <button
            type="button"
            aria-label="Pause game"
            onClick={pauseGame}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-white/70 transition hover:border-amber-300/50 hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden="true">
              <rect x="0" y="0" width="4" height="14" rx="1" />
              <rect x="8" y="0" width="4" height="14" rx="1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Sound wave (play button) */}
      <button
        type="button"
        aria-label="Play sound"
        disabled={phase !== "idle"}
        onClick={playSound}
        className={`mt-3 flex h-[76px] w-full items-center justify-between gap-[3px] rounded-2xl border bg-white/[0.04] px-4 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-default ${
          phase === "idle"
            ? "border-white/15 hover:border-amber-300/50"
            : "border-white/15"
        }`}
      >
        {bars.map((v, i) => (
          <span
            key={i}
            style={{ height: Math.max(4, Math.round(v * MAX_BAR_PX)) }}
            className={`w-[3px] shrink-0 rounded-full transition-[height] duration-300 ${
              (i + 1) / bars.length <= progress ? waveFill : "bg-white/20"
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
            disabled={!canAnswer}
            onClick={() => canAnswer && resolveRound(opt.id)}
            className={`relative aspect-square overflow-hidden rounded-2xl border bg-[#0d0a1c] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-default md:aspect-square ${cardStyle(
              opt.id
            )}`}
          >
            {/* Plain <img> for now; switch to next/image once the icon domain is confirmed */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={opt.iconUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Color wash after answering */}
            <span className={`absolute inset-0 transition-colors ${cardTint(opt.id)}`} />

            {/* Letter badge */}
            <span className="absolute left-2.5 top-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-md border border-white/20 bg-[#0d0a1c]/90 text-[11px] font-extrabold text-amber-300">
              {LETTERS[i]}
            </span>

            {/* Ability name over a dark gradient so it stays readable on any image */}
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-3 pt-10 text-center text-[15px] font-bold leading-tight">
              {opt.abilityName}
            </span>
          </button>
        ))}
      </div>

      {/* Bottom area: countdown or message */}
      <div
        className="mt-8 flex min-h-[96px] flex-col items-center justify-center text-center"
        aria-live="polite"
      >
        {phase === "countdown" ? (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-300 bg-amber-300/10 text-2xl font-extrabold text-amber-300">
              {countdown}
            </div>
            <p className="mt-3 text-[17px] font-semibold text-white">Your answer?</p>
          </>
        ) : (
          <>
            <p
              className={`text-2xl font-extrabold uppercase tracking-wide ${
                phase === "result" && isCorrect ? "text-emerald-300" : "text-amber-300"
              }`}
            >
              {message}
            </p>
            <p className="mt-2 text-[15px] text-white/50">{subMessage}</p>
          </>
        )}
      </div>

      {/* Round progress: one segment per round, filled as you answer */}
      <div
        role="progressbar"
        aria-label="Round progress"
        aria-valuemin={0}
        aria-valuemax={TOTAL_ROUNDS}
        aria-valuenow={results.length}
        className="mx-auto mt-6 flex w-3/4 gap-1.5"
      >
        {Array.from({ length: TOTAL_ROUNDS }, (_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              i < results.length
                ? results[i]
                  ? "bg-emerald-400"
                  : "bg-red-400"
                : i === index
                  ? "bg-amber-300/40"
                  : "bg-white/10"
            }`}
          />
        ))}
      </div>

      {/* Pause menu */}
      {paused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Game paused"
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#0d0a1c]/90 px-8 backdrop-blur-sm"
        >
          <p className="text-xs font-bold tracking-[0.25em] text-white/45">
            ROUND {index + 1} / {TOTAL_ROUNDS} <span className="mx-2 text-white/25">/</span> SCORE {score}
          </p>
          <h2 className="text-4xl font-extrabold uppercase tracking-tight text-amber-300">
            Paused
          </h2>

          <button
            type="button"
            autoFocus
            onClick={resumeGame}
            className="mt-6 w-full max-w-xs rounded-2xl bg-amber-300 py-4 text-center text-lg font-extrabold uppercase tracking-wide text-[#150f2b] transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={restart}
            className="w-full max-w-xs rounded-2xl border border-white/20 py-3.5 text-center text-sm font-bold text-white/70 transition hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Restart
          </button>
          <Link
            href="/"
            className="w-full max-w-xs rounded-2xl border border-white/20 py-3.5 text-center text-sm font-bold text-white/70 transition hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Main menu
          </Link>
        </div>
      )}
    </ScreenFrame>
  );
}