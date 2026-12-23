/** Colorful floating SVG illustrations for each abandoned-place category. */

export const CATEGORIES = [
  { id: "ghost_town", label: "Ghost town" },
  { id: "amusement_park", label: "Park" },
  { id: "factory", label: "Factory" },
  { id: "mine_power", label: "Mine" },
  { id: "theater_mall", label: "Theater" },
  { id: "military", label: "Military" },
  { id: "ship_plane", label: "Wreck" },
  { id: "hospital", label: "Hospital" },
  { id: "mansion", label: "Mansion" },
  { id: "hotel", label: "Hotel" },
  { id: "school_church", label: "School" },
  { id: "other", label: "Other" },
];

const ALIASES = {
  "ghost-town": "ghost_town",
  amusement: "amusement_park",
  mine: "mine_power",
  theater: "theater_mall",
  school: "school_church",
  prison: "other",
};

const SVG_OPEN =
  '<svg class="illo" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
const SVG_CLOSE = "</svg>";

const ILLUSTRATIONS = {
  hospital: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="22" ry="4" fill="#000" opacity=".28"/>
    <rect x="16" y="28" width="48" height="40" rx="3" fill="#F8FAFC"/>
    <rect x="16" y="28" width="48" height="8" fill="#EF4444"/>
    <rect x="34" y="14" width="12" height="18" rx="1" fill="#F8FAFC"/>
    <rect x="37" y="17" width="6" height="12" fill="#EF4444"/>
    <rect x="39" y="15" width="2" height="16" fill="#EF4444"/>
    <rect x="22" y="42" width="8" height="8" rx="1" fill="#38BDF8"/>
    <rect x="36" y="42" width="8" height="8" rx="1" fill="#38BDF8"/>
    <rect x="50" y="42" width="8" height="8" rx="1" fill="#38BDF8"/>
    <rect x="22" y="54" width="8" height="8" rx="1" fill="#7DD3FC"/>
    <rect x="50" y="54" width="8" height="8" rx="1" fill="#7DD3FC"/>
    <rect x="35" y="54" width="10" height="14" rx="1" fill="#0F766E"/>
    <rect x="12" y="66" width="56" height="4" rx="1" fill="#CBD5E1"/>
  ${SVG_CLOSE}`,

  factory: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="24" ry="4" fill="#000" opacity=".28"/>
    <rect x="14" y="38" width="40" height="30" fill="#F97316"/>
    <polygon points="14,38 24,26 34,38" fill="#EA580C"/>
    <polygon points="34,38 44,26 54,38" fill="#C2410C"/>
    <rect x="54" y="18" width="8" height="50" fill="#78716C"/>
    <rect x="64" y="24" width="7" height="44" fill="#57534E"/>
    <ellipse cx="58" cy="14" rx="7" ry="4" fill="#D6D3D1" opacity=".85"/>
    <ellipse cx="68" cy="18" rx="6" ry="3.5" fill="#A8A29E" opacity=".8"/>
    <rect x="20" y="46" width="8" height="8" fill="#FDE68A"/>
    <rect x="32" y="46" width="8" height="8" fill="#FDE68A"/>
    <rect x="20" y="58" width="8" height="10" fill="#7C2D12"/>
    <rect x="36" y="58" width="10" height="10" fill="#431407"/>
  ${SVG_CLOSE}`,

  amusement_park: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="24" ry="4" fill="#000" opacity=".28"/>
    <path d="M8 58 C18 58 20 28 32 28 C44 28 42 50 52 50 C62 50 64 22 74 22" fill="none" stroke="#F43F5E" stroke-width="4" stroke-linecap="round"/>
    <path d="M8 62 C18 62 20 32 32 32 C44 32 42 54 52 54 C62 54 64 26 74 26" fill="none" stroke="#FBBF24" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="18" y="46" width="3" height="20" fill="#64748B"/>
    <rect x="30" y="30" width="3" height="36" fill="#64748B"/>
    <rect x="50" y="50" width="3" height="16" fill="#64748B"/>
    <rect x="68" y="24" width="3" height="42" fill="#64748B"/>
    <rect x="24" y="40" width="14" height="8" rx="2" fill="#22D3EE"/>
    <circle cx="27" cy="50" r="2" fill="#0F172A"/>
    <circle cx="35" cy="50" r="2" fill="#0F172A"/>
    <circle cx="58" cy="18" r="7" fill="#A78BFA"/>
    <circle cx="58" cy="18" r="3" fill="#FDE68A"/>
  ${SVG_CLOSE}`,

  hotel: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="22" ry="4" fill="#000" opacity=".28"/>
    <rect x="18" y="22" width="44" height="46" rx="2" fill="#F5D0FE"/>
    <rect x="18" y="22" width="44" height="8" fill="#A21CAF"/>
    <rect x="34" y="12" width="12" height="12" fill="#F0ABFC"/>
    <polygon points="32,12 40,6 48,12" fill="#E879F9"/>
    <rect x="24" y="36" width="7" height="7" fill="#FDE68A"/>
    <rect x="36" y="36" width="7" height="7" fill="#FDE68A"/>
    <rect x="48" y="36" width="7" height="7" fill="#FDE68A"/>
    <rect x="24" y="48" width="7" height="7" fill="#FACC15"/>
    <rect x="36" y="48" width="7" height="7" fill="#FACC15"/>
    <rect x="48" y="48" width="7" height="7" fill="#FACC15"/>
    <rect x="35" y="58" width="10" height="10" fill="#701A75"/>
    <rect x="14" y="66" width="52" height="4" fill="#E9D5FF"/>
  ${SVG_CLOSE}`,

  school_church: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="22" ry="4" fill="#000" opacity=".28"/>
    <rect x="16" y="34" width="48" height="34" fill="#FECACA"/>
    <polygon points="14,34 40,16 66,34" fill="#B91C1C"/>
    <rect x="37" y="8" width="6" height="12" fill="#F8FAFC"/>
    <rect x="35" y="12" width="10" height="3" fill="#F8FAFC"/>
    <rect x="36" y="42" width="8" height="10" rx="4" fill="#7DD3FC"/>
    <rect x="22" y="44" width="8" height="8" fill="#38BDF8"/>
    <rect x="50" y="44" width="8" height="8" fill="#38BDF8"/>
    <rect x="35" y="56" width="10" height="12" fill="#7F1D1D"/>
    <rect x="12" y="66" width="56" height="4" fill="#FCA5A5"/>
  ${SVG_CLOSE}`,

  ghost_town: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="24" ry="4" fill="#000" opacity=".28"/>
    <rect x="12" y="36" width="56" height="32" fill="#D97706"/>
    <rect x="10" y="28" width="60" height="10" fill="#92400E"/>
    <rect x="18" y="18" width="44" height="12" rx="1" fill="#FBBF24"/>
    <text x="40" y="27" text-anchor="middle" font-size="7" font-family="Georgia, serif" fill="#78350F">SALOON</text>
    <rect x="18" y="44" width="10" height="12" fill="#FDE68A"/>
    <rect x="52" y="44" width="10" height="12" fill="#FDE68A"/>
    <rect x="34" y="48" width="12" height="20" fill="#451A03"/>
    <rect x="36" y="50" width="3" height="16" fill="#78350F"/>
    <rect x="8" y="66" width="64" height="4" fill="#A16207"/>
  ${SVG_CLOSE}`,

  military: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="24" ry="4" fill="#000" opacity=".28"/>
    <path d="M10 66 L18 34 L62 34 L70 66 Z" fill="#4D7C0F"/>
    <path d="M18 34 L40 22 L62 34 Z" fill="#3F6212"/>
    <rect x="28" y="46" width="24" height="20" fill="#1A2E05"/>
    <rect x="36" y="52" width="8" height="14" fill="#365314"/>
    <rect x="22" y="40" width="8" height="5" fill="#A3E635"/>
    <rect x="50" y="40" width="8" height="5" fill="#A3E635"/>
    <circle cx="40" cy="30" r="3" fill="#FACC15"/>
  ${SVG_CLOSE}`,

  mansion: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="22" ry="4" fill="#000" opacity=".28"/>
    <rect x="20" y="32" width="40" height="36" fill="#C4B5FD"/>
    <rect x="14" y="28" width="12" height="40" fill="#A78BFA"/>
    <rect x="54" y="28" width="12" height="40" fill="#A78BFA"/>
    <polygon points="14,28 20,16 26,28" fill="#7C3AED"/>
    <polygon points="54,28 60,16 66,28" fill="#7C3AED"/>
    <polygon points="20,32 40,14 60,32" fill="#6D28D9"/>
    <rect x="24" y="40" width="7" height="8" fill="#FDE68A"/>
    <rect x="49" y="40" width="7" height="8" fill="#FDE68A"/>
    <rect x="36" y="50" width="8" height="18" fill="#4C1D95"/>
    <rect x="16" y="36" width="6" height="6" fill="#DDD6FE"/>
    <rect x="58" y="36" width="6" height="6" fill="#DDD6FE"/>
  ${SVG_CLOSE}`,

  theater_mall: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="22" ry="4" fill="#000" opacity=".28"/>
    <rect x="14" y="24" width="52" height="44" rx="2" fill="#1E1B4B"/>
    <path d="M14 24 Q40 8 66 24" fill="#BE123C"/>
    <rect x="18" y="30" width="10" height="32" fill="#E11D48"/>
    <rect x="52" y="30" width="10" height="32" fill="#E11D48"/>
    <rect x="30" y="34" width="20" height="18" rx="1" fill="#FDE68A"/>
    <polygon points="36,38 36,48 46,43" fill="#9F1239"/>
    <rect x="22" y="58" width="36" height="6" fill="#F59E0B"/>
    <circle cx="28" cy="20" r="2" fill="#FDE68A"/>
    <circle cx="40" cy="16" r="2" fill="#FDE68A"/>
    <circle cx="52" cy="20" r="2" fill="#FDE68A"/>
  ${SVG_CLOSE}`,

  mine_power: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="24" ry="4" fill="#000" opacity=".28"/>
    <polygon points="18,66 28,28 36,28 46,66" fill="#78716C"/>
    <polygon points="28,28 32,16 36,28" fill="#A8A29E"/>
    <rect x="30" y="34" width="4" height="32" fill="#44403C"/>
    <rect x="22" y="44" width="20" height="3" fill="#57534E"/>
    <path d="M48 66 L52 30 Q60 18 68 30 L72 66 Z" fill="#94A3B8"/>
    <ellipse cx="60" cy="30" rx="8" ry="4" fill="#E2E8F0"/>
    <rect x="54" y="48" width="12" height="4" fill="#38BDF8"/>
    <circle cx="60" cy="22" r="3" fill="#F97316"/>
  ${SVG_CLOSE}`,

  ship_plane: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="24" ry="4" fill="#000" opacity=".28"/>
    <path d="M12 50 L22 42 L58 42 L70 50 L62 60 L20 60 Z" fill="#38BDF8"/>
    <rect x="28" y="30" width="22" height="12" fill="#E0F2FE"/>
    <rect x="34" y="22" width="8" height="10" fill="#F97316"/>
    <polygon points="50,34 68,28 68,38" fill="#F43F5E"/>
    <circle cx="32" cy="52" r="3" fill="#0F172A"/>
    <circle cx="48" cy="52" r="3" fill="#0F172A"/>
    <path d="M18 36 L30 28 L34 36" fill="#FDE68A"/>
  ${SVG_CLOSE}`,

  other: `${SVG_OPEN}
    <ellipse cx="40" cy="72" rx="22" ry="4" fill="#000" opacity=".28"/>
    <rect x="18" y="30" width="44" height="38" fill="#A8A29E"/>
    <polygon points="16,30 40,14 64,30" fill="#78716C"/>
    <rect x="24" y="40" width="10" height="10" fill="#1C1917"/>
    <rect x="46" y="40" width="10" height="10" fill="#1C1917"/>
    <rect x="34" y="52" width="12" height="16" fill="#44403C"/>
    <rect x="20" y="24" width="8" height="4" fill="#F59E0B"/>
    <rect x="52" y="22" width="10" height="3" fill="#84CC16"/>
  ${SVG_CLOSE}`,
};

export function normalizeCategory(category) {
  return ALIASES[category] || category || "other";
}

export function illustrationSvg(category) {
  const key = normalizeCategory(category);
  return ILLUSTRATIONS[key] || ILLUSTRATIONS.other;
}

export function categoryLabel(category) {
  const key = normalizeCategory(category);
  return CATEGORIES.find((item) => item.id === key)?.label || key;
}
