import type { Ability, Round } from "./types";

export type Difficulty = "easy" | "normal" | "hard";

export const ROUNDS_PER_GAME = 10;

export function parseDifficulty(value?: string): Difficulty {
  return value === "easy" || value === "hard" ? value : "normal";
}

function shuffle<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds one round: a correct ability + 3 distractors, shuffled.
 * - easy:   distractors prefer the opposite type (ultimate vs. regular)
 * - normal: fully random distractors
 * - hard:   distractors prefer the same type, so they are harder to tell apart
 */
export function createRound(
  pool: Ability[],
  usedIds: string[] = [],
  difficulty: Difficulty = "normal"
): Round {
  const available = pool.filter((a) => !usedIds.includes(a.id));
  if (available.length === 0) {
    throw new Error("No abilities left to create a round");
  }

  const correct = shuffle(available)[0];
  const others = pool.filter((a) => a.id !== correct.id);
  const same = shuffle(others.filter((a) => a.isUltimate === correct.isUltimate));
  const different = shuffle(others.filter((a) => a.isUltimate !== correct.isUltimate));

  let ordered: Ability[];
  if (difficulty === "hard") ordered = [...same, ...different];
  else if (difficulty === "easy") ordered = [...different, ...same];
  else ordered = shuffle(others);

  return {
    correct,
    options: shuffle([correct, ...ordered.slice(0, 3)]),
  };
}