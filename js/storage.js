const KEY = "urbex.v1";

const DEFAULT_STATE = {
  apiKey: "",
  pro: false,
  explorerName: "You",
  points: 0,
  xpEarned: 0,
  visited: {},
  ratings: {},
  comments: {},
  userSpots: [],
  mapLayer: "dark",
  quests: {},
  unlocked: {},
  ownedCharacters: ["scout"],
  equippedCharacter: "scout",
  avatar: { lat: 39.8283, lng: -98.5795, source: "fallback" },
  ratedXp: {},
  commentedXp: {},
};

function cloneDefaults() {
  return {
    ...DEFAULT_STATE,
    visited: {},
    ratings: {},
    comments: {},
    userSpots: [],
    quests: {},
    unlocked: {},
    ownedCharacters: ["scout"],
    ratedXp: {},
    commentedXp: {},
    avatar: { ...DEFAULT_STATE.avatar },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw);
    const points = Number(parsed.points) || 0;
    return {
      ...cloneDefaults(),
      ...parsed,
      points,
      xpEarned: Number(parsed.xpEarned ?? points) || 0,
      visited: parsed.visited || {},
      ratings: parsed.ratings || {},
      comments: parsed.comments || {},
      userSpots: Array.isArray(parsed.userSpots) ? parsed.userSpots : [],
      quests: parsed.quests || {},
      unlocked: parsed.unlocked || {},
      ownedCharacters: Array.isArray(parsed.ownedCharacters) && parsed.ownedCharacters.length
        ? parsed.ownedCharacters
        : ["scout"],
      equippedCharacter: parsed.equippedCharacter || "scout",
      avatar: parsed.avatar || { ...DEFAULT_STATE.avatar },
      ratedXp: parsed.ratedXp || {},
      commentedXp: parsed.commentedXp || {},
    };
  } catch {
    return cloneDefaults();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function awardXp(state, amount) {
  const value = Math.max(0, Number(amount) || 0);
  state.points += value;
  state.xpEarned += value;
  return value;
}

export function spendXp(state, amount) {
  const value = Math.max(0, Number(amount) || 0);
  if (state.points < value) return false;
  state.points -= value;
  return true;
}

export const RANK_TIERS = [
  { name: "Novice", min: 0 },
  { name: "Scout", min: 100 },
  { name: "Pathfinder", min: 300 },
  { name: "Ghost", min: 700 },
  { name: "Urban Legend", min: 1500 },
];

export function rankForPoints(points) {
  let current = RANK_TIERS[0];
  for (const tier of RANK_TIERS) {
    if (points >= tier.min) current = tier;
  }
  const next = RANK_TIERS.find((tier) => tier.min > current.min) || null;
  return { current, next };
}

export const DEMO_EXPLORERS = [
  { name: "Mara Voss", points: 1840, visited: 18 },
  { name: "Kenji Sato", points: 920, visited: 11 },
  { name: "Lila Okonkwo", points: 410, visited: 6 },
  { name: "Reed Calder", points: 160, visited: 3 },
];

export const SEED_COMMENTS = {};

export function hashId(value) {
  let hash = 0;
  for (const char of String(value)) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

export function xpUnlockCost(location) {
  if (!location || location.tier !== "free" || location.userSubmitted) return 0;
  const hash = hashId(location.id);
  if (hash % 10 !== 0) return 0;
  return 150 + (Math.floor(hash / 10) % 6) * 50;
}
