import { normalizeCategory } from "./illustrations.js";

const QUEST_BANK = {
  ghost_town: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the main street or iconic ruin at ${name}` },
    { key: "find", xp: 25, title: (name) => `Find a faded storefront sign or saloon doorway in ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one surviving building name or date in ${name}` },
  ],
  amusement_park: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the main entrance or iconic structure at ${name}` },
    { key: "find", xp: 25, title: (name) => `Spot a rusted coaster support or old ticket booth at ${name}` },
    { key: "note", xp: 20, title: (name) => `Identify one ride name or park sign still visible at ${name}` },
  ],
  factory: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the main gate or iconic structure at ${name}` },
    { key: "find", xp: 25, title: (name) => `Spot vintage machinery or smokestacks at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one factory mark, crane, or loading dock at ${name}` },
  ],
  mine_power: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the headframe, stack, or iconic structure at ${name}` },
    { key: "find", xp: 25, title: (name) => `Find a conveyor, turbine housing, or ore chute at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one warning sign or plant marking at ${name}` },
  ],
  theater_mall: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the marquee or main entrance at ${name}` },
    { key: "find", xp: 25, title: (name) => `Spot a ticket booth, concession stand, or empty storefront at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one surviving poster, seat row, or mall directory at ${name}` },
  ],
  military: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the gate, bunker, or iconic structure at ${name}` },
    { key: "find", xp: 25, title: (name) => `Find a watch post, blast door, or barracks corridor at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one unit marking or restricted-area sign at ${name}` },
  ],
  ship_plane: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the hull, fuselage, or iconic wreck at ${name}` },
    { key: "find", xp: 25, title: (name) => `Spot a porthole, propeller, or cockpit remnant at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one registration mark or vessel name at ${name}` },
  ],
  hospital: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the main entrance or iconic structure at ${name}` },
    { key: "find", xp: 25, title: (name) => `Find an old hospital sign or corridor at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one ward name, gurney, or medical marking at ${name}` },
  ],
  mansion: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the facade or iconic structure at ${name}` },
    { key: "find", xp: 25, title: (name) => `Find a grand stair, ballroom detail, or gatehouse at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one family crest, date stone, or room name at ${name}` },
  ],
  hotel: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the lobby entrance or iconic structure at ${name}` },
    { key: "find", xp: 25, title: (name) => `Spot a room key rack, pool, or neon hotel sign at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one room number or resort amenity still visible at ${name}` },
  ],
  school_church: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the main entrance or iconic structure at ${name}` },
    { key: "find", xp: 25, title: (name) => `Find a chalkboard, pew, or steeple detail at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one school or parish name still visible at ${name}` },
  ],
  other: [
    { key: "photo", xp: 30, title: (name) => `Snap a photo of the main entrance or iconic structure at ${name}` },
    { key: "find", xp: 25, title: (name) => `Find a surviving sign, doorway, or piece of original hardware at ${name}` },
    { key: "note", xp: 20, title: (name) => `Note one detail that shows what ${name} used to be` },
  ],
};

function hashId(value) {
  let hash = 0;
  for (const char of String(value)) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

export function questsFor(location) {
  const category = normalizeCategory(location.category);
  const bank = QUEST_BANK[category] || QUEST_BANK.other;
  const count = 2 + (hashId(location.id) % 2);
  return bank.slice(0, count).map((quest) => ({
    id: `${location.id}:${quest.key}`,
    key: quest.key,
    xp: quest.xp,
    title: quest.title(location.name),
  }));
}
