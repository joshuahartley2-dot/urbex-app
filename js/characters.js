export const CHARACTERS = [
  {
    id: "scout",
    name: "Default Scout",
    cost: 0,
    blurb: "Starter explorer with a field pack and amber jacket.",
  },
  {
    id: "sprinter",
    name: "Urban Sprinter",
    cost: 150,
    blurb: "Fast city scout in a teal hoodie.",
  },
  {
    id: "stalker",
    name: "Night Stalker",
    cost: 250,
    blurb: "Low-light explorer with a violet visor.",
  },
  {
    id: "hazmat",
    name: "Hazmat Explorer",
    cost: 400,
    blurb: "Sealed suit for industrial ruins.",
  },
  {
    id: "drone",
    name: "Drone Operator",
    cost: 600,
    blurb: "Headset, tablet, and a hovering scout drone.",
  },
  {
    id: "ghost",
    name: "Ghost Hunter",
    cost: 900,
    blurb: "Detector rig for the strangest sites.",
  },
];

const ART = {
  scout: `
    <svg class="char-art" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="40" cy="72" rx="16" ry="4" fill="#000" opacity=".3"/>
      <circle cx="40" cy="22" r="10" fill="#F8D7B0"/>
      <rect x="28" y="32" width="24" height="24" rx="6" fill="#F59E0B"/>
      <rect x="24" y="36" width="8" height="16" rx="3" fill="#D97706"/>
      <rect x="48" y="36" width="8" height="16" rx="3" fill="#D97706"/>
      <rect x="32" y="54" width="7" height="14" fill="#1F2937"/>
      <rect x="41" y="54" width="7" height="14" fill="#1F2937"/>
      <rect x="34" y="18" width="12" height="4" fill="#111827"/>
    </svg>`,
  sprinter: `
    <svg class="char-art" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="40" cy="72" rx="16" ry="4" fill="#000" opacity=".3"/>
      <circle cx="40" cy="22" r="10" fill="#F8D7B0"/>
      <path d="M26 34 L40 30 L54 34 L50 56 L30 56 Z" fill="#14B8A6"/>
      <rect x="22" y="38" width="8" height="14" rx="3" fill="#0F766E"/>
      <rect x="50" y="38" width="8" height="14" rx="3" fill="#0F766E"/>
      <rect x="31" y="54" width="7" height="14" fill="#111827"/>
      <rect x="42" y="54" width="7" height="14" fill="#111827"/>
      <rect x="28" y="66" width="12" height="4" rx="2" fill="#F43F5E"/>
      <rect x="42" y="66" width="12" height="4" rx="2" fill="#F43F5E"/>
    </svg>`,
  stalker: `
    <svg class="char-art" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="40" cy="72" rx="16" ry="4" fill="#000" opacity=".3"/>
      <circle cx="40" cy="22" r="10" fill="#E5E7EB"/>
      <rect x="30" y="18" width="20" height="6" rx="2" fill="#7C3AED"/>
      <path d="M24 34 L40 30 L56 34 L54 58 L26 58 Z" fill="#312E81"/>
      <rect x="32" y="56" width="7" height="12" fill="#1F2937"/>
      <rect x="41" y="56" width="7" height="12" fill="#1F2937"/>
      <circle cx="52" cy="44" r="4" fill="#A78BFA"/>
    </svg>`,
  hazmat: `
    <svg class="char-art" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="40" cy="72" rx="16" ry="4" fill="#000" opacity=".3"/>
      <circle cx="40" cy="22" r="11" fill="#FDE047"/>
      <rect x="33" y="18" width="14" height="8" rx="2" fill="#38BDF8"/>
      <rect x="26" y="32" width="28" height="26" rx="6" fill="#FACC15"/>
      <rect x="30" y="56" width="8" height="12" fill="#CA8A04"/>
      <rect x="42" y="56" width="8" height="12" fill="#CA8A04"/>
      <rect x="36" y="40" width="8" height="8" fill="#111827"/>
    </svg>`,
  drone: `
    <svg class="char-art" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="40" cy="72" rx="16" ry="4" fill="#000" opacity=".3"/>
      <circle cx="34" cy="24" r="9" fill="#F8D7B0"/>
      <rect x="24" y="20" width="20" height="4" fill="#0EA5E9"/>
      <rect x="24" y="34" width="22" height="22" rx="5" fill="#0284C7"/>
      <rect x="28" y="54" width="6" height="14" fill="#1F2937"/>
      <rect x="36" y="54" width="6" height="14" fill="#1F2937"/>
      <rect x="50" y="18" width="18" height="8" rx="2" fill="#E5E7EB"/>
      <circle cx="54" cy="22" r="3" fill="#111827"/>
      <circle cx="64" cy="22" r="3" fill="#111827"/>
      <rect x="57" y="26" width="4" height="8" fill="#94A3B8"/>
    </svg>`,
  ghost: `
    <svg class="char-art" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="40" cy="72" rx="16" ry="4" fill="#000" opacity=".3"/>
      <circle cx="40" cy="22" r="10" fill="#D1FAE5"/>
      <path d="M26 34 L40 30 L54 34 L52 58 L28 58 Z" fill="#065F46"/>
      <rect x="32" y="56" width="7" height="12" fill="#064E3B"/>
      <rect x="41" y="56" width="7" height="12" fill="#064E3B"/>
      <circle cx="54" cy="40" r="7" fill="none" stroke="#84CC16" stroke-width="3"/>
      <rect x="52" y="46" width="4" height="12" fill="#84CC16"/>
    </svg>`,
};

export function characterById(id) {
  return CHARACTERS.find((item) => item.id === id) || CHARACTERS[0];
}

export function characterSvg(id) {
  return ART[id] || ART.scout;
}
