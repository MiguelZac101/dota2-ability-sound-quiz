import { Suspense } from "react";
import { connection } from "next/server";
import GameScreen from "@/components/GameScreen";
import ScreenFrame from "@/components/ScreenFrame";
import { verifiedAbilities } from "@/lib/data";
import { createRound, parseDifficulty } from "@/lib/game";

type SearchParams = Promise<{ difficulty?: string }>;

async function Game({ searchParams }: { searchParams: SearchParams }) {
  // The first round is random, so render it at request time, not at build time
  await connection();

  const { difficulty: raw } = await searchParams;
  const difficulty = parseDifficulty(raw);

  // Created on the server and passed as a prop, so server and client
  // render the same thing (no hydration mismatch).
  const initialRound = createRound(verifiedAbilities, [], difficulty);

  return <GameScreen initialRound={initialRound} difficulty={difficulty} />;
}

export default function PlayPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <ScreenFrame>
          <p className="m-auto text-sm font-bold uppercase tracking-widest text-white/50">
            Loading...
          </p>
        </ScreenFrame>
      }
    >
      <Game searchParams={searchParams} />
    </Suspense>
  );
}