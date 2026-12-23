import { CATEGORIES, categoryLabel, illustrationSvg, normalizeCategory } from "./illustrations.js";
import { CHARACTERS, characterById, characterSvg } from "./characters.js";
import { createMap } from "./map.js";
import { questsFor } from "./quests.js";
import {
  DEMO_EXPLORERS,
  SEED_COMMENTS,
  awardXp,
  loadState,
  rankForPoints,
  saveState,
  spendXp,
  xpUnlockCost,
} from "./storage.js";

const state = loadState();

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const CATEGORY_NOUN = {
  ghost_town: "Ghost town",
  amusement_park: "Amusement park",
  factory: "Factory or industrial site",
  mine_power: "Mine or power plant",
  theater_mall: "Theatre or mall",
  military: "Military site",
  ship_plane: "Ship, aircraft or transport site",
  hospital: "Hospital or asylum",
  mansion: "Mansion or estate",
  hotel: "Hotel or resort",
  school_church: "School or church",
  other: "Abandoned site",
};

function whatItWas(location) {
  if (location.what_it_was) return location.what_it_was;
  const noun = CATEGORY_NOUN[location.category] || categoryLabel(location.category) || "Abandoned site";
  const where = [location.state, location.country].filter(Boolean).join(", ");
  return where ? noun + " in " + where : noun;
}

function closedInfo(location) {
  return location.closed_info || "Closure date unrecorded";
}
let seedLocations = [];
let mapHandle = null;
let selectedId = null;
let filters = { query: "", category: "all", tier: "all" };
let pendingPick = false;
let movingPin = false;
let spotsLimit = 40;
let viewTimer = 0;

const els = {
  map: document.getElementById("map"),
  search: document.getElementById("search-input"),
  chips: document.getElementById("category-chips"),
  spotsList: document.getElementById("spots-list"),
  spotsCount: document.getElementById("spots-count"),
  drawer: document.getElementById("detail-drawer"),
  backdrop: document.getElementById("drawer-backdrop"),
  settings: document.getElementById("settings-modal"),
  addModal: document.getElementById("add-modal"),
  addForm: document.getElementById("add-form"),
  addCategory: document.getElementById("add-category"),
  toast: document.getElementById("toast"),
  pointsPill: document.getElementById("points-pill"),
  providerLabel: document.getElementById("provider-label"),
  pickBanner: document.getElementById("pick-banner"),
  mapStatus: document.getElementById("map-status"),
  leaderboard: document.getElementById("leaderboard"),
  topSpots: document.getElementById("top-spots"),
  profileCard: document.getElementById("profile-card"),
  visitedList: document.getElementById("visited-list"),
  shopList: document.getElementById("shop-list"),
};

function persist() {
  saveState(state);
}

function normalizeLocation(raw) {
  const lat = Number(raw.lat);
  const lng = Number(raw.lng);
  return {
    ...raw,
    id: String(raw.id),
    name: raw.name || "Untitled site",
    lat,
    lng,
    state: raw.state_or_region || raw.state || "",
    city: raw.city || "",
    country: raw.country || "",
    continent: raw.continent || "",
    category: normalizeCategory(raw.category),
    description: raw.description || "",
    what_it_was: raw.what_it_was || "",
    closed_info: raw.closed_info || "",
    source_url: raw.source_url || "",
    google_maps_url:
      raw.google_maps_url || `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    points: Number(raw.points) || 40,
    tier: raw.tier === "pro" ? "pro" : "free",
    sitelinks: Number(raw.sitelinks) || 0,
  };
}

function allLocations() {
  return [...seedLocations, ...state.userSpots.map(normalizeLocation)];
}

function locationById(id) {
  return allLocations().find((location) => location.id === id) || null;
}

function xpCost(location) {
  return xpUnlockCost(location);
}

function isXpLocked(location) {
  const cost = xpCost(location);
  return cost > 0 && !state.unlocked[location.id];
}

function isProLocked(location) {
  return location.tier === "pro" && !state.pro;
}

function isLocked(location) {
  return isProLocked(location) || isXpLocked(location);
}

function googleMapsUrl(location) {
  return location.google_maps_url || `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`;
}

function commentsFor(id) {
  return [...(SEED_COMMENTS[id] || []), ...(state.comments[id] || [])];
}

function searchScore(location, query) {
  const name = location.name.toLowerCase();
  if (name === query) return 100;
  if (name.startsWith(query)) return 80;
  if (name.includes(query)) return 60;
  const place = [location.city, location.state, location.country, location.continent]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (place.includes(query)) return 20;
  return 0;
}

function filteredLocations() {
  const query = filters.query.trim().toLowerCase();
  return allLocations()
    .filter((location) => {
      if (filters.category !== "all" && location.category !== filters.category) return false;
      if (filters.tier === "free" && location.tier !== "free") return false;
      if (filters.tier === "pro" && location.tier !== "pro") return false;
      if (filters.tier === "xp" && !isXpLocked(location) && !(xpCost(location) && state.unlocked[location.id])) {
        return false;
      }
      if (!query) return true;
      return searchScore(location, query) > 0;
    })
    .sort((a, b) => {
      if (query) return searchScore(b, query) - searchScore(a, query);
      return (b.sitelinks || 0) - (a.sitelinks || 0) || (b.points || 0) - (a.points || 0);
    });
}

function isIconic(location) {
  return location.tier === "pro" || location.sitelinks >= 18 || location.points >= 170;
}

function farEnough(location, picked, minDeg) {
  return picked.every((other) => Math.hypot(location.lat - other.lat, location.lng - other.lng) >= minDeg);
}

function pickWorldMarkers(locations, limit) {
  const iconic = locations.filter(isIconic);
  const buckets = CATEGORIES.map((category) => iconic.filter((location) => location.category === category.id));
  const picked = [];
  let added = true;
  while (picked.length < limit && added) {
    added = false;
    for (const bucket of buckets) {
      if (picked.length >= limit) break;
      const next = bucket.find(
        (location) => !picked.some((item) => item.id === location.id) && farEnough(location, picked, 8)
      );
      if (next) {
        picked.push(next);
        added = true;
      }
    }
  }
  for (const location of iconic) {
    if (picked.length >= limit) break;
    if (!picked.some((item) => item.id === location.id) && farEnough(location, picked, 5)) picked.push(location);
  }
  return picked;
}

function mapLocations() {
  const filtered = filteredLocations();
  const query = filters.query.trim();
  const view = mapHandle?.engine.getView?.();
  const selected = selectedId ? locationById(selectedId) : null;

  let visible = filtered;
  if (query.length > 1) {
    visible = filtered.slice(0, 80);
  } else if (filters.category !== "all") {
    visible = filtered;
  } else if (view) {
    if (view.zoom < 4) {
      visible = pickWorldMarkers(filtered, 48);
    } else if (view.zoom < 6) {
      visible = filtered
        .filter((location) => view.contains(location.lat, location.lng) && (isIconic(location) || location.sitelinks >= 4))
        .slice(0, 140);
    } else {
      visible = filtered.filter((location) => view.contains(location.lat, location.lng));
    }
  }

  if (selected && !visible.some((location) => location.id === selected.id)) {
    visible = [selected, ...visible];
  }
  return visible;
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => els.toast.classList.add("hidden"), 1800);
}

function showView(name) {
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("is-active", view.id === `view-${name}`);
  });
  document.querySelectorAll(".nav-btn[data-view]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === name);
  });
  if (name === "map") requestAnimationFrame(() => mapHandle?.engine.invalidate());
  if (name === "spots") renderSpots();
  if (name === "shop") renderShop();
}

function renderChips() {
  const items = [{ id: "all", label: "All" }, ...CATEGORIES];
  els.chips.innerHTML = items
    .map(
      (item) =>
        `<button type="button" class="chip${filters.category === item.id ? " is-active" : ""}" data-category="${item.id}">${item.label}</button>`
    )
    .join("");
}

function locationCard(location) {
  const locked = isLocked(location);
  const visited = Boolean(state.visited[location.id]);
  const cost = xpCost(location);
  return `
    <article class="spot-card${locked ? " is-locked" : ""}" data-id="${location.id}">
      <div class="spot-art">${illustrationSvg(location.category)}</div>
      <div class="spot-body">
        <div class="spot-kicker">
          <span>${categoryLabel(location.category)}</span>
          <span class="tier-badge ${location.tier}">${location.tier === "pro" ? "PRO" : "FREE"}</span>
          ${cost ? `<span class="tier-badge xp">${state.unlocked[location.id] ? "UNLOCKED" : `${cost} XP`}</span>` : ""}
        </div>
        <h3>${esc(location.name)}</h3>
        <p class="spot-place">${esc([location.state, location.country].filter(Boolean).join(", "))}</p>
        <dl class="spot-facts">
          <div><span class="k">What it was</span><span class="v">${esc(whatItWas(location))}</span></div>
          <div><span class="k">When it closed</span><span class="v${closedInfo(location) === "Closure date unrecorded" ? " is-unknown" : ""}">${esc(closedInfo(location))}</span></div>
        </dl>
        <div class="spot-meta">
          <span>${location.points || 40} XP</span>
          ${visited ? "<span>Visited</span>" : ""}
          ${locked ? "<span>Locked</span>" : ""}
        </div>
        <a class="maps-link" href="${googleMapsUrl(location)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
      </div>
    </article>
  `;
}

function renderSpots() {
  const locations = filteredLocations();
  els.spotsCount.textContent = `${locations.length} place${locations.length === 1 ? "" : "s"}`;
  const slice = locations.slice(0, spotsLimit);
  els.spotsList.innerHTML =
    (slice.map(locationCard).join("") || `<p class="empty">No places match those filters.</p>`) +
    (locations.length > spotsLimit
      ? `<button type="button" class="btn ghost" id="load-more-spots">Show more spots</button>`
      : "");
}

function renderRank() {
  const you = {
    name: state.explorerName || "You",
    points: state.xpEarned,
    visited: Object.keys(state.visited).length,
    you: true,
  };
  const rows = [...DEMO_EXPLORERS, you].sort((a, b) => b.points - a.points);
  els.leaderboard.innerHTML = rows
    .map(
      (row, index) => `
        <div class="rank-row${row.you ? " is-you" : ""}">
          <span class="rank-n">${index + 1}</span>
          <div>
            <strong>${row.name}${row.you ? " (you)" : ""}</strong>
            <small>${row.visited} visited · ${rankForPoints(row.points).current.name}</small>
          </div>
          <span>${row.points} XP</span>
        </div>
      `
    )
    .join("");

  const top = [...allLocations()].sort((a, b) => (b.points || 0) - (a.points || 0)).slice(0, 8);
  els.topSpots.innerHTML = top.map(locationCard).join("");
}

function renderShop() {
  els.shopList.innerHTML = CHARACTERS.map((character) => {
    const owned = state.ownedCharacters.includes(character.id);
    const equipped = state.equippedCharacter === character.id;
    return `
      <article class="shop-card${equipped ? " is-equipped" : ""}">
        <div class="shop-art">${characterSvg(character.id)}</div>
        <div>
          <h3>${character.name}</h3>
          <p>${character.blurb}</p>
          <p class="hint">${character.cost ? `${character.cost} XP` : "Free"}</p>
          ${
            owned
              ? `<button type="button" class="btn ${equipped ? "ghost" : "primary"}" data-equip="${character.id}">${equipped ? "Equipped" : "Equip"}</button>`
              : `<button type="button" class="btn primary" data-buy="${character.id}">Buy for ${character.cost} XP</button>`
          }
        </div>
      </article>
    `;
  }).join("");
}

function renderProfile() {
  const rank = rankForPoints(state.xpEarned);
  const visitedCount = Object.keys(state.visited).length;
  const nextCopy = rank.next ? `${rank.next.min - state.xpEarned} XP to ${rank.next.name}` : "Highest rank reached";
  const character = characterById(state.equippedCharacter);
  els.profileCard.innerHTML = `
    <p class="eyebrow">Explorer profile</p>
    <div class="profile-hero">
      <div class="shop-art">${characterSvg(character.id)}</div>
      <div>
        <h1>${state.explorerName || "You"}</h1>
        <p class="hint">${character.name}</p>
      </div>
    </div>
    <div class="profile-stats">
      <div><strong>${state.points}</strong><span>Spendable XP</span></div>
      <div><strong>${state.xpEarned}</strong><span>Lifetime XP</span></div>
      <div><strong>${rank.current.name}</strong><span>Rank tier</span></div>
      <div><strong>${visitedCount}</strong><span>Visited</span></div>
    </div>
    <p class="hint">${nextCopy}</p>
    <p class="hint">${state.pro ? "Urbex Pro demo is on — iconic spots are unlocked." : "Urbex Pro demo is off — iconic spots stay locked."}</p>
  `;
  renderRank();
  const visited = allLocations().filter((location) => state.visited[location.id]);
  els.visitedList.innerHTML = visited.map(locationCard).join("") || `<p class="empty">No check-ins yet. Open a pin and mark it visited.</p>`;
}

function xpLockedMap() {
  const map = {};
  for (const location of allLocations()) {
    if (isXpLocked(location)) map[location.id] = true;
  }
  return map;
}

function refreshMap() {
  if (!mapHandle) return;
  const visible = mapLocations();
  const query = filters.query.trim();
  mapHandle.engine.setMarkers(visible, {
    proEnabled: state.pro,
    visited: state.visited,
    selectedId,
    xpLocked: xpLockedMap(),
    forceNames: query.length > 1 || (mapHandle.engine.getView?.().zoom || 0) >= 10,
  });
  mapHandle.engine.setAvatar({
    lat: state.avatar.lat,
    lng: state.avatar.lng,
    characterId: state.equippedCharacter,
  });
  const total = filteredLocations().length;
  const zoom = mapHandle.engine.getView?.().zoom || 2;
  els.mapStatus.textContent =
    query.length > 1
      ? `${visible.length} search matches on the map`
      : filters.category !== "all"
        ? `${visible.length} ${categoryLabel(filters.category)} spot${visible.length === 1 ? "" : "s"}`
        : zoom < 4
        ? `${visible.length} featured of ${total} · zoom in`
        : `${visible.length} of ${total} places in view`;
}

function refreshProPill() {
  const pill = document.getElementById("pro-pill");
  if (!pill) return;
  pill.classList.toggle("is-on", Boolean(state.pro));
  pill.setAttribute("aria-pressed", state.pro ? "true" : "false");
  pill.title = state.pro ? "Urbex Pro demo is on" : "Urbex Pro demo is off";
}

function refreshChrome() {
  const pv = document.getElementById("points-value");
  if (pv) pv.textContent = `${state.points} XP`;
  else els.pointsPill.textContent = `${state.points} XP`;
  renderChips();
  renderSpots();
  renderShop();
  refreshProPill();
  refreshMap();
}

function closeDrawer() {
  selectedId = null;
  els.drawer.classList.add("hidden");
  els.backdrop.classList.add("hidden");
  document.body.classList.remove("drawer-open");
  refreshMap();
}

function questState(questId) {
  return state.quests[questId] || null;
}

function renderQuests(location) {
  const quests = questsFor(location);
  return `
    <section class="quests">
      <h3>Quests</h3>
      ${quests
        .map((quest) => {
          const done = questState(quest.id);
          return `
            <article class="quest-card${done ? " is-done" : ""}" data-quest="${quest.id}">
              <div>
                <strong>${quest.title}</strong>
                <small>${quest.xp} bonus XP${done?.photo ? " · demo photo attached" : ""}</small>
              </div>
              ${
                done
                  ? `<label class="quest-check is-done"><input type="checkbox" checked disabled /> Done</label>`
                  : `<div class="quest-actions">
                      <label class="quest-check">
                        <input type="checkbox" data-complete-quest="${quest.id}" />
                        Check off quest
                      </label>
                      <label class="btn ghost file-btn">Attach demo photo
                        <input type="file" accept="image/*" data-quest-photo="${quest.id}" hidden />
                      </label>
                      <button type="button" class="btn primary" data-complete-quest="${quest.id}">Complete Quest</button>
                    </div>`
              }
            </article>
          `;
        })
        .join("")}
    </section>
  `;
}

function openDrawer(id) {
  if (movingPin || pendingPick) return;
  const location = locationById(id);
  if (!location) return;
  selectedId = id;
  const proLocked = isProLocked(location);
  const xpLocked = isXpLocked(location);
  const locked = proLocked || xpLocked;
  const visited = Boolean(state.visited[id]);
  const rating = state.ratings[id] || 0;
  const comments = commentsFor(id);
  const cost = xpCost(location);

  els.drawer.innerHTML = `
    <div class="drawer-handle"></div>
    <button type="button" class="icon-btn drawer-close" id="close-drawer" aria-label="Close details">✕</button>
    <div class="drawer-hero">
      <div class="drawer-art">${illustrationSvg(location.category)}</div>
      <div>
        <p class="eyebrow">${categoryLabel(location.category)} · ${location.tier === "pro" ? "Urbex Pro" : "Free"}${cost ? ` · ${cost} XP unlock` : ""}</p>
        <h2 id="detail-name">${esc(location.name)}</h2>
        <p class="drawer-place">${esc([location.state, location.country, location.continent].filter(Boolean).join(", "))}</p>
      </div>
    </div>
    <div class="fact-grid">
      <div class="fact">
        <div class="fact-label">What it was</div>
        <div class="fact-value">${esc(whatItWas(location))}</div>
      </div>
      <div class="fact">
        <div class="fact-label">When it closed</div>
        <div class="fact-value${closedInfo(location) === "Closure date unrecorded" ? " is-unknown" : ""}">${esc(closedInfo(location))}</div>
      </div>
    </div>
    <div class="badge-row">
      <span class="badge">${location.sitelinks || 0} sitelinks</span>
      <span class="badge amber">${location.points || 40} XP</span>
      ${cost ? `<span class="badge">${state.unlocked[id] ? "XP unlocked" : `${cost} XP lock`}</span>` : ""}
    </div>
    ${
      proLocked
        ? `<div class="lock-panel">
            <strong>Super-popular spot locked</strong>
            <p>This iconic ruin is part of the Urbex Pro demo. Turn on the demo toggle in Settings to unlock details, check-in, ratings, comments, and quests.</p>
            <button type="button" class="btn primary" id="unlock-pro">Enable Urbex Pro demo</button>
          </div>`
        : xpLocked
          ? `<div class="lock-panel">
              <strong>XP-locked location</strong>
              <p>Spend ${cost} XP to permanently unlock this high-value free spot. You have ${state.points} XP.</p>
              <button type="button" class="btn primary" id="unlock-xp">Unlock for ${cost} XP</button>
            </div>`
          : `${location.description && location.description !== location.what_it_was ? `<p class="description">${esc(location.description)}</p>` : ""}
             ${location.source_url ? `<p><a class="source-link" href="${esc(location.source_url)}" target="_blank" rel="noopener noreferrer">Source: ${location.source_url.includes("wikipedia") ? "Wikipedia" : "Wikidata"}</a></p>` : ""}`
    }
    <p class="coords">${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}</p>
    <a class="btn maps-btn" href="${googleMapsUrl(location)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
    ${
      locked
        ? ""
        : `
      <button type="button" class="btn primary" id="check-in">${visited ? "Visited · XP awarded" : "Check In / Mark Visited"}</button>
      ${renderQuests(location)}
      <div class="rating" id="rating-row" aria-label="Star rating">
        ${[1, 2, 3, 4, 5]
          .map((star) => `<button type="button" class="star${rating >= star ? " is-on" : ""}" data-star="${star}" aria-label="${star} stars">★</button>`)
          .join("")}
      </div>
      <section class="comments">
        <h3>Comments</h3>
        <div class="comment-list">
          ${
            comments
              .map(
                (comment) => `
                  <article class="comment">
                    <strong>${comment.author}</strong>
                    <p>${comment.text}</p>
                  </article>
                `
              )
              .join("") || `<p class="empty">No comments yet. Leave the first note.</p>`
          }
        </div>
        <form id="comment-form" class="comment-form">
          <textarea name="text" rows="2" maxlength="400" placeholder="Share a field note" required></textarea>
          <button type="submit" class="btn primary">Post comment</button>
        </form>
      </section>
    `
    }
  `;

  els.drawer.classList.remove("hidden");
  els.backdrop.classList.remove("hidden");
  refreshMap();
  document.body.classList.add("drawer-open");
  mapHandle?.engine.flyTo(location.lat, location.lng, 12);
}

function checkIn(id) {
  const location = locationById(id);
  if (!location || isLocked(location)) return;
  if (state.visited[id]) {
    toast("Already checked in here.");
    return;
  }
  state.visited[id] = new Date().toISOString();
  awardXp(state, location.points || 40);
  persist();
  refreshChrome();
  openDrawer(id);
  toast(`+${location.points || 40} XP`);
}

function completeQuest(questId, photo) {
  const location = selectedId ? locationById(selectedId) : null;
  if (!location || isLocked(location) || state.quests[questId]) return;
  const quest = questsFor(location).find((item) => item.id === questId);
  if (!quest) return;
  state.quests[questId] = { completedAt: new Date().toISOString(), photo: Boolean(photo) };
  awardXp(state, quest.xp);
  persist();
  refreshChrome();
  openDrawer(location.id);
  toast(`Quest complete · +${quest.xp} XP`);
}

function unlockXp(id) {
  const location = locationById(id);
  if (!location || !isXpLocked(location)) return;
  const cost = xpCost(location);
  if (!spendXp(state, cost)) {
    toast(`Need ${cost} XP to unlock this spot.`);
    return;
  }
  state.unlocked[id] = new Date().toISOString();
  persist();
  refreshChrome();
  openDrawer(id);
  toast(`Unlocked ${location.name}`);
}

function setRating(id, stars) {
  if (isLocked(locationById(id))) return;
  state.ratings[id] = stars;
  if (!state.ratedXp[id]) {
    state.ratedXp[id] = true;
    awardXp(state, 10);
    toast("+10 XP for rating");
  }
  persist();
  refreshChrome();
  openDrawer(id);
}

function addComment(id, text) {
  const location = locationById(id);
  if (!location || isLocked(location)) return;
  const entry = {
    id: `c-${Date.now()}`,
    author: state.explorerName || "You",
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };
  state.comments[id] = [...(state.comments[id] || []), entry];
  if (!state.commentedXp[id]) {
    state.commentedXp[id] = true;
    awardXp(state, 15);
  }
  persist();
  refreshChrome();
  openDrawer(id);
  toast(state.commentedXp[id] ? "Comment posted" : "Comment posted");
}

function buyCharacter(id) {
  const character = characterById(id);
  if (state.ownedCharacters.includes(id)) return;
  if (!spendXp(state, character.cost)) {
    toast(`Need ${character.cost} XP for ${character.name}.`);
    return;
  }
  state.ownedCharacters.push(id);
  state.equippedCharacter = id;
  persist();
  refreshChrome();
  toast(`${character.name} equipped`);
}

function equipCharacter(id) {
  if (!state.ownedCharacters.includes(id)) return;
  state.equippedCharacter = id;
  persist();
  refreshChrome();
}

function setAvatar(lat, lng, source) {
  state.avatar = { lat, lng, source };
  persist();
  refreshMap();
}

function locateUser({ quiet = false } = {}) {
  if (!navigator.geolocation) {
    if (!quiet) toast("Geolocation unavailable. Using the fallback pin.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (position) => {
      setAvatar(position.coords.latitude, position.coords.longitude, "gps");
      if (!quiet) toast("Explorer placed at your location.");
    },
    () => {
      if (!quiet) toast("Location permission denied. Use Move My Pin.");
    },
    { enableHighAccuracy: true, timeout: 8000 }
  );
}

async function bootMap() {
  if (mapHandle) {
    mapHandle.engine.destroy();
    mapHandle = null;
  }
  els.map.innerHTML = "";
  const { engine, provider } = await createMap(
    els.map,
    {
      onSelect: (id) => openDrawer(id),
      onViewChange: () => {
        clearTimeout(viewTimer);
        viewTimer = setTimeout(() => refreshMap(), 80);
      },
      onMovePin: (lat, lng) => {
        if (!movingPin) return;
        movingPin = false;
        engine.setMovePinMode(false);
        document.body.classList.remove("picking-pin");
        els.pickBanner.classList.add("hidden");
        setAvatar(lat, lng, "manual");
        toast("Explorer pin moved.");
      },
      onMapClick: (lat, lng) => {
        if (!pendingPick) return;
        els.addForm.lat.value = lat.toFixed(6);
        els.addForm.lng.value = lng.toFixed(6);
        pendingPick = false;
        engine.setPickMode(false);
        document.body.classList.remove("picking-pin");
        els.pickBanner.classList.add("hidden");
        els.addModal.classList.remove("hidden");
        toast("Pin dropped. Finish the spot details.");
      },
    },
    { apiKey: state.apiKey.trim(), layer: state.mapLayer }
  );
  mapHandle = { engine, provider };
  els.providerLabel.textContent = provider === "google" ? "Google Maps · dark urbex" : "Leaflet world map";
  if (state.apiKey && provider !== "google") {
    toast("Google Maps could not load. Using the Leaflet fallback.");
  }
  refreshMap();
  engine.invalidate();
}

function openSettings() {
  document.getElementById("explorer-name").value = state.explorerName || "You";
  document.getElementById("api-key-input").value = state.apiKey || "";
  document.getElementById("pro-toggle").checked = Boolean(state.pro);
  els.settings.classList.remove("hidden");
}

function bindEvents() {
  document.querySelectorAll(".nav-btn[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => showView(btn.dataset.view));
  });

  document.getElementById("open-settings").addEventListener("click", openSettings);
  document.getElementById("points-pill").addEventListener("click", () => showView("shop"));
  document.getElementById("pro-pill").addEventListener("click", () => {
    state.pro = !state.pro;
    persist();
    refreshChrome();
    if (selectedId) openDrawer(selectedId);
    toast(state.pro ? "Urbex Pro demo on — iconic spots unlocked." : "Urbex Pro demo off.");
  });
  document.getElementById("world-view").addEventListener("click", () => mapHandle?.engine.showWorld?.());

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => document.getElementById(btn.dataset.close).classList.add("hidden"));
  });

  document.getElementById("save-settings").addEventListener("click", async () => {
    state.explorerName = document.getElementById("explorer-name").value.trim() || "You";
    state.apiKey = document.getElementById("api-key-input").value.trim();
    state.pro = document.getElementById("pro-toggle").checked;
    persist();
    els.settings.classList.add("hidden");
    await bootMap();
    refreshChrome();
    toast("Settings saved.");
  });

  document.getElementById("clear-key").addEventListener("click", async () => {
    state.apiKey = "";
    persist();
    document.getElementById("api-key-input").value = "";
    await bootMap();
    toast("Google Maps key cleared. Leaflet fallback is active.");
  });

  document.getElementById("pro-toggle").addEventListener("change", (event) => {
    state.pro = event.target.checked;
    persist();
    refreshChrome();
    if (selectedId) openDrawer(selectedId);
  });

  const spotsSearch = document.getElementById("spots-search");
  function onSearch(value) {
    filters.query = value;
    if (els.search.value !== value) els.search.value = value;
    if (spotsSearch && spotsSearch.value !== value) spotsSearch.value = value;
    spotsLimit = 40;
    refreshChrome();
    const first = filteredLocations()[0];
    if (first && filters.query.trim().length > 2 && document.getElementById("view-map").classList.contains("is-active")) {
      mapHandle?.engine.flyTo(first.lat, first.lng, 11);
    }
  }
  els.search.addEventListener("input", () => onSearch(els.search.value));
  spotsSearch?.addEventListener("input", () => onSearch(spotsSearch.value));

  els.chips.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-category]");
    if (!chip) return;
    filters.category = chip.dataset.category;
    spotsLimit = 40;
    selectedId = null;
    els.drawer.classList.add("hidden");
    els.backdrop.classList.add("hidden");
    document.body.classList.remove("drawer-open");
    mapHandle?.engine.showWorld?.();
    refreshChrome();
    chip.scrollIntoView?.({ behavior: "smooth", inline: "center", block: "nearest" });
  });

  document.querySelectorAll("[data-tier]").forEach((chip) => {
    chip.addEventListener("click", () => {
      filters.tier = chip.dataset.tier;
      document.querySelectorAll("[data-tier]").forEach((item) => {
        item.classList.toggle("is-active", item.dataset.tier === filters.tier);
      });
      spotsLimit = 40;
      refreshChrome();
    });
  });

  document.getElementById("layer-toggle").addEventListener("click", (event) => {
    state.mapLayer = state.mapLayer === "dark" ? "satellite" : "dark";
    persist();
    mapHandle?.engine.setLayer(state.mapLayer);
    event.currentTarget.classList.toggle("is-active", state.mapLayer === "satellite");
  });

  document.getElementById("locate-me").addEventListener("click", locateUser);
  document.getElementById("move-pin").addEventListener("click", () => {
    movingPin = true;
    showView("map");
    mapHandle?.engine.setMovePinMode(true);
    document.body.classList.add("picking-pin");
    els.pickBanner.textContent = "Tap the map to move your explorer.";
    els.pickBanner.classList.remove("hidden");
  });
  document.getElementById("find-avatar").addEventListener("click", () => {
    showView("map");
    mapHandle?.engine.flyTo(state.avatar.lat, state.avatar.lng, 11);
  });

  document.getElementById("open-add").addEventListener("click", () => {
    els.addModal.classList.remove("hidden");
  });

  document.getElementById("pick-on-map").addEventListener("click", () => {
    pendingPick = true;
    els.addModal.classList.add("hidden");
    showView("map");
    mapHandle?.engine.setPickMode(true);
    document.body.classList.add("picking-pin");
    els.pickBanner.textContent = "Tap the map to drop a pin for the new spot.";
    els.pickBanner.classList.remove("hidden");
  });

  els.addCategory.innerHTML = CATEGORIES.map((item) => `<option value="${item.id}">${item.label}</option>`).join("");

  els.addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(els.addForm);
    const lat = Number(data.get("lat"));
    const lng = Number(data.get("lng"));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      toast("Enter a valid latitude and longitude.");
      return;
    }
    const spot = normalizeLocation({
      id: `user-${Date.now()}`,
      name: String(data.get("name")).trim(),
      city: String(data.get("city") || "").trim(),
      state_or_region: String(data.get("state") || "").trim(),
      country: String(data.get("country") || "").trim(),
      lat,
      lng,
      category: String(data.get("category")),
      tier: "free",
      points: 40,
      description: String(data.get("description") || "").trim() || "Explorer-submitted abandoned place.",
      what_it_was: String(data.get("what_it_was") || "").trim(),
      closed_info: String(data.get("closed_info") || "").trim(),
      userSubmitted: true,
    });
    state.userSpots.push(spot);
    persist();
    els.addForm.reset();
    els.addModal.classList.add("hidden");
    refreshChrome();
    showView("map");
    openDrawer(spot.id);
    toast("Spot saved on this device.");
  });

  els.backdrop.addEventListener("click", closeDrawer);

  els.drawer.addEventListener("click", (event) => {
    if (event.target.id === "close-drawer") closeDrawer();
    if (event.target.id === "check-in" && selectedId) checkIn(selectedId);
    if (event.target.id === "unlock-xp" && selectedId) unlockXp(selectedId);
    if (event.target.id === "unlock-pro") {
      state.pro = true;
      persist();
      refreshChrome();
      openDrawer(selectedId);
      toast("Urbex Pro demo enabled.");
    }
    const complete = event.target.closest("[data-complete-quest]");
    if (complete) {
      if (complete.matches("input[type='checkbox']") && !complete.checked) return;
      completeQuest(complete.dataset.completeQuest, false);
    }
    const star = event.target.closest("[data-star]");
    if (star && selectedId) setRating(selectedId, Number(star.dataset.star));
  });

  els.drawer.addEventListener("change", (event) => {
    const input = event.target.closest("[data-quest-photo]");
    if (!input || !input.files?.[0]) return;
    completeQuest(input.dataset.questPhoto, true);
  });

  els.drawer.addEventListener("submit", (event) => {
    if (event.target.id !== "comment-form") return;
    event.preventDefault();
    const text = new FormData(event.target).get("text");
    if (selectedId && String(text).trim()) addComment(selectedId, String(text));
  });

  document.body.addEventListener("click", (event) => {
    if (event.target.id === "load-more-spots") {
      spotsLimit += 40;
      renderSpots();
      return;
    }
    const buy = event.target.closest("[data-buy]");
    if (buy) {
      buyCharacter(buy.dataset.buy);
      return;
    }
    const equip = event.target.closest("[data-equip]");
    if (equip) {
      equipCharacter(equip.dataset.equip);
      return;
    }
    const card = event.target.closest(".spot-card");
    if (!card) return;
    if (event.target.closest(".maps-link")) return;
    showView("map");
    openDrawer(card.dataset.id);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDrawer();
      els.settings.classList.add("hidden");
      els.addModal.classList.add("hidden");
    }
  });
}

async function loadLocations() {
  const response = await fetch("./data/locations.json");
  if (!response.ok) throw new Error("Could not load data/locations.json");
  const payload = await response.json();
  const rows = Array.isArray(payload) ? payload : payload.locations || [];
  seedLocations = rows.map(normalizeLocation).filter((location) => Number.isFinite(location.lat) && Number.isFinite(location.lng));
}

async function registerWorker() {
  if (!("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register("./sw.js");
  } catch (error) {
    console.warn("Service worker registration failed", error);
  }
}

async function init() {
  bindEvents();
  renderChips();
  try {
    await loadLocations();
  } catch (error) {
    toast("Could not load locations.json. Serve the app over HTTP.");
    console.error(error);
  }
  await bootMap();
  refreshChrome();
  locateUser({ quiet: true });
  registerWorker();
}

init();
