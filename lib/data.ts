import type { Ability } from "./types";

// Audio hosted on the Dota 2 wiki CDN (Fandom). Fan project, not affiliated with Valve.
const WIKI_IMAGES = "https://static.wikia.nocookie.net/dota2_gamepedia/images/";
const audio = (path: string) => `${WIKI_IMAGES}${path}/revision/latest`;

// TODO: verify this base domain against OpenDota's docs / dotaconstants usage
const ICON_BASE =
  "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/abilities/";
const icon = (key: string) => `${ICON_BASE}${key}.png`;

type Entry = Omit<Ability, "id" | "iconUrl" | "audioUrl"> & { audioPath: string };

const entries: Entry[] = [
  { key: "pudge_meat_hook", hero: "Pudge", abilityName: "Meat Hook", isUltimate: false, audioType: "alt", audioStatus: "review", audioNote: "File ends in _alt: may be an alternate variant, compare with the base clip", audioPath: "9/9e/Meat_Hook_alt.mp3" },
  { key: "invoker_sun_strike", hero: "Invoker", abilityName: "Sun Strike", isUltimate: false, audioType: "cast", audioStatus: "ok", audioPath: "2/2c/Sun_Strike_cast.mp3" },
  { key: "axe_berserkers_call", hero: "Axe", abilityName: "Berserker's Call", isUltimate: false, audioType: "cast", audioStatus: "ok", audioPath: "d/d1/Berserker%27s_Call_cast.mp3" },
  { key: "crystal_maiden_frostbite", hero: "Crystal Maiden", abilityName: "Frostbite", isUltimate: false, audioType: "base", audioStatus: "ok", audioPath: "f/f3/Crystal_Maiden_Frostbite.mp3" },
  { key: "nevermore_requiem", hero: "Shadow Fiend", abilityName: "Requiem of Souls", isUltimate: true, audioType: "cast", audioStatus: "ok", audioPath: "5/5d/Requiem_of_Souls_cast.mp3" },
  { key: "earthshaker_fissure", hero: "Earthshaker", abilityName: "Fissure", isUltimate: false, audioType: "cast", audioStatus: "ok", audioPath: "0/05/Fissure_cast.mp3" },
  { key: "sniper_assassinate", hero: "Sniper", abilityName: "Assassinate", isUltimate: true, audioType: "pre_cast", audioStatus: "review", audioNote: "File ends in _pre_cast: may be only the pre-shot sound", audioPath: "6/66/Assassinate_pre_cast.mp3" },
  { key: "zuus_thundergods_wrath", hero: "Zeus", abilityName: "Thundergod's Wrath", isUltimate: true, audioType: "pre_cast", audioStatus: "review", audioNote: "File ends in _pre_cast: may be only the pre-effect sound", audioPath: "d/df/Thundergod%27s_Wrath_pre_cast.mp3" },
  { key: "tinker_laser", hero: "Tinker", abilityName: "Laser", isUltimate: false, audioType: "pre_cast", audioStatus: "review", audioNote: "File ends in _pre_cast: may be only the pre-effect sound", audioPath: "8/88/Laser_pre_cast.mp3" },
  { key: "lina_laguna_blade", hero: "Lina", abilityName: "Laguna Blade", isUltimate: true, audioType: "target", audioStatus: "ok", audioNote: "Target impact sound (_target), not the cast; optional check", audioPath: "b/b2/Laguna_Blade_target.mp3" },
  { key: "juggernaut_blade_fury", hero: "Juggernaut", abilityName: "Blade Fury", isUltimate: false, audioType: "loop", audioStatus: "review", audioNote: "File ends in _loop: continuous sound, may be too short or flat", audioPath: "6/6f/Blade_Fury_loop.mp3" },
  { key: "antimage_blink", hero: "Anti-Mage", abilityName: "Blink", isUltimate: false, audioType: "start", audioStatus: "ok", audioNote: "Blink start sound (_start)", audioPath: "c/c9/Blink_start_%28AM%29.mp3" },
  { key: "rattletrap_hookshot", hero: "Clockwerk", abilityName: "Hookshot", isUltimate: true, audioType: "cast", audioStatus: "ok", audioPath: "e/e4/Hookshot_cast.mp3" },
  { key: "sven_storm_bolt", hero: "Sven", abilityName: "Storm Hammer", isUltimate: false, audioType: "cast", audioStatus: "ok", audioPath: "3/39/Storm_Hammer_cast.mp3" },
  { key: "windrunner_powershot", hero: "Windranger", abilityName: "Powershot", isUltimate: false, audioType: "cast", audioStatus: "ok", audioPath: "5/5d/Powershot_cast.mp3" },
  { key: "mirana_arrow", hero: "Mirana", abilityName: "Sacred Arrow", isUltimate: false, audioType: "cast", audioStatus: "ok", audioPath: "f/f8/Sacred_Arrow_cast.mp3" },
  { key: "tidehunter_ravage", hero: "Tidehunter", abilityName: "Ravage", isUltimate: true, audioType: "base", audioStatus: "ok", audioPath: "3/3d/Ravage.mp3" },
  { key: "enigma_black_hole", hero: "Enigma", abilityName: "Black Hole", isUltimate: true, audioType: "loop", audioStatus: "review", audioNote: "File ends in _loop: continuous sound, may be too short or flat", audioPath: "7/76/Black_Hole_loop.mp3" },
  { key: "necrolyte_reapers_scythe", hero: "Necrophos", abilityName: "Reaper's Scythe", isUltimate: true, audioType: "cast", audioStatus: "ok", audioPath: "a/ae/Reaper%27s_Scythe_cast.mp3" },
  { key: "shadow_shaman_ether_shock", hero: "Shadow Shaman", abilityName: "Ether Shock", isUltimate: false, audioType: "base", audioStatus: "ok", audioPath: "4/46/Ether_Shock.mp3" },
];

export const abilities: Ability[] = entries.map(({ audioPath, ...rest }) => ({
  ...rest,
  id: rest.key,
  iconUrl: icon(rest.key),
  audioUrl: audio(audioPath),
}));

// Only clips already checked by hand. Use this pool in the game until the
// "review" ones are verified.
export const verifiedAbilities: Ability[] = abilities.filter(
  (a) => a.audioStatus === "ok"
);