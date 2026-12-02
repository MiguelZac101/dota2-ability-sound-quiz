export type AudioStatus = "ok" | "review";

// What kind of clip the audio file is, taken from the file name suffix.
// base     = no suffix (could be the full sound or just the cast, not confirmed)
// cast     = sound when the ability is cast (_cast)
// pre_cast = sound before the effect, only a part of it (_pre_cast)
// start    = start of the ability (_start)
// target   = sound on the target when it hits (_target)
// loop     = continuous sound meant to repeat (_loop)
// alt      = alternate variant of the sound (_alt)
export type AudioType =
  | "base"
  | "cast"
  | "pre_cast"
  | "start"
  | "target"
  | "loop"
  | "alt";

export type Ability = {
  id: string; // unique id used in the game (same as key for now)
  key: string; // Dota internal ability key (matches dotaconstants)
  hero: string;
  abilityName: string;
  isUltimate: boolean;
  iconUrl: string;
  audioUrl: string;
  audioType: AudioType; // kind of clip, to spot at a glance what to replace
  audioStatus: AudioStatus; // "review" = clip still needs a manual check
  audioNote?: string; // why it needs review, or what kind of clip it is
};

export type Round = {
  correct: Ability;
  options: Ability[]; // 4 options, including the correct one
};