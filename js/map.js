import { illustrationSvg } from "./illustrations.js";
import { characterSvg } from "./characters.js";

const DARK_TILES =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";
const DARK_LABELS =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}";
const SAT_TILES =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

function darkLayer() {
  return L.layerGroup([
    L.tileLayer(DARK_TILES, {
      attribution: "Tiles &copy; Esri",
      maxZoom: 16,
    }),
    L.tileLayer(DARK_LABELS, {
      attribution: "Tiles &copy; Esri",
      maxZoom: 16,
    }),
  ]);
}

const GOOGLE_DARK_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#1a1d21" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9aa0a6" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0b0c0e" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#3f3f46" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#262a30" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#8b9198" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0b0c0e" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4b5563" }] },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function markerHtml(location, { locked, xpLocked, visited, selected, compact }) {
  const classes = [
    "float-marker",
    locked ? "is-locked" : "",
    xpLocked ? "is-xp-locked" : "",
    visited ? "is-visited" : "",
    selected ? "is-selected" : "",
    compact ? "is-compact" : "",
    location.tier === "pro" ? "is-pro" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const badge = locked
    ? '<span class="float-lock" aria-hidden="true">🔒</span>'
    : xpLocked
      ? '<span class="float-lock xp" aria-hidden="true">XP</span>'
      : "";

  return `
    <button type="button" class="${classes}" data-id="${escapeHtml(location.id)}" aria-label="${escapeHtml(location.name)}">
      <span class="float-art">
        ${illustrationSvg(location.category)}
        ${badge}
      </span>
      <span class="float-name">${escapeHtml(location.name)}</span>
    </button>
  `;
}

function avatarHtml(characterId) {
  return `<div class="map-avatar" aria-label="Your explorer">${characterSvg(characterId)}</div>`;
}

function loadGoogleMaps(apiKey) {
  return new Promise((resolve, reject) => {
    if (window.google?.maps) {
      resolve(window.google.maps);
      return;
    }
    const existing = document.querySelector("script[data-urbex-gmaps]");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google.maps));
      existing.addEventListener("error", reject);
      return;
    }
    const script = document.createElement("script");
    script.dataset.urbexGmaps = "true";
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps failed to initialize"));
    };
    script.onerror = () => reject(new Error("Google Maps script failed to load"));
    document.head.appendChild(script);
  });
}

class LeafletEngine {
  constructor(container, handlers) {
    this.container = container;
    this.handlers = handlers;
    this.markers = new Map();
    this.layer = "dark";
    this.pickMode = false;
    this.movePinMode = false;
    this.avatarMarker = null;
    this.map = L.map(container, {
      zoomControl: false,
      worldCopyJump: true,
      minZoom: 0,
      maxZoom: 18,
      zoomSnap: 0,
      zoomDelta: 0.5,
    }).setView([20, 0], 1);
    this.showWorld();

    L.control.zoom({ position: "bottomright" }).addTo(this.map);
    this.tileLayer = darkLayer().addTo(this.map);

    this.map.on("click", (event) => {
      if (this.movePinMode) {
        this.handlers.onMovePin?.(event.latlng.lat, event.latlng.lng);
        return;
      }
      if (this.pickMode) this.handlers.onMapClick?.(event.latlng.lat, event.latlng.lng);
    });
    this.map.on("zoomend", () => this.refreshCompact());
    this.map.on("moveend", () => this.handlers.onViewChange?.());
  }

  setLayer(layer) {
    this.layer = layer;
    this.map.removeLayer(this.tileLayer);
    this.tileLayer = layer === "satellite"
      ? L.tileLayer(SAT_TILES, { attribution: "Tiles &copy; Esri", maxZoom: 19 })
      : darkLayer();
    this.tileLayer.addTo(this.map);
  }

  setPickMode(enabled) {
    this.pickMode = enabled;
    this.container.classList.toggle("is-picking", enabled || this.movePinMode);
  }

  setMovePinMode(enabled) {
    this.movePinMode = enabled;
    this.container.classList.toggle("is-picking", enabled || this.pickMode);
  }

  compact() {
    return this.map.getZoom() < 10;
  }

  refreshCompact() {
    const compact = this.compact();
    for (const marker of this.markers.values()) {
      const el = marker.getElement()?.querySelector(".float-marker");
      if (el) el.classList.toggle("is-compact", compact);
    }
  }

  getView() {
    const bounds = this.map.getBounds().pad(0.25);
    return {
      zoom: this.map.getZoom(),
      contains(lat, lng) {
        return bounds.contains([lat, lng]);
      },
    };
  }

  setMarkers(locations, options) {
    const keep = new Set(locations.map((location) => location.id));
    for (const [id, marker] of this.markers) {
      if (!keep.has(id)) {
        this.map.removeLayer(marker);
        this.markers.delete(id);
      }
    }

    for (const location of locations) {
      const locked = location.tier === "pro" && !options.proEnabled;
      const xpLocked = Boolean(options.xpLocked?.[location.id]);
      const html = markerHtml(location, {
        locked,
        xpLocked,
        visited: Boolean(options.visited[location.id]),
        selected: options.selectedId === location.id,
        compact: this.compact() && !options.forceNames,
      });
      const icon = L.divIcon({
        className: "float-marker-wrap",
        html,
        iconSize: [120, 92],
        iconAnchor: [60, 92],
      });

      const existing = this.markers.get(location.id);
      const zIndexOffset =
        (options.selectedId === location.id ? 800 : 0) + (location.tier === "pro" ? 200 : 100);
      if (existing) {
        existing.setLatLng([location.lat, location.lng]);
        existing.setIcon(icon);
        existing.setZIndexOffset(zIndexOffset);
      } else {
        const marker = L.marker([location.lat, location.lng], {
          icon,
          keyboard: true,
          riseOnHover: true,
          zIndexOffset,
        }).addTo(this.map);
        marker.on("click", (event) => {
          L.DomEvent.stop(event);
          if (this.movePinMode) {
            this.handlers.onMovePin?.(event.latlng?.lat ?? location.lat, event.latlng?.lng ?? location.lng);
            return;
          }
          if (this.pickMode) {
            this.handlers.onMapClick?.(event.latlng?.lat ?? location.lat, event.latlng?.lng ?? location.lng);
            return;
          }
          this.handlers.onSelect?.(location.id);
        });
        this.markers.set(location.id, marker);
      }
    }
  }

  setAvatar(avatar) {
    if (!avatar) return;
    const icon = L.divIcon({
      className: "map-avatar-wrap",
      html: avatarHtml(avatar.characterId),
      iconSize: [64, 72],
      iconAnchor: [32, 72],
    });
    if (this.avatarMarker) {
      this.avatarMarker.setLatLng([avatar.lat, avatar.lng]);
      this.avatarMarker.setIcon(icon);
    } else {
      this.avatarMarker = L.marker([avatar.lat, avatar.lng], {
        icon,
        zIndexOffset: 1200,
        keyboard: false,
      }).addTo(this.map);
    }
  }

  flyTo(lat, lng, zoom = 8) {
    this.map.flyTo([lat, lng], zoom, { duration: 0.8 });
  }

  showWorld() {
    // Fit the whole world (about -170..170 lng, -58..80 lat) inside the visible map area.
    this.map.invalidateSize();
    const bounds = L.latLngBounds([[-58, -170], [80, 170]]);
    let zoom = this.map.getBoundsZoom(bounds, false, L.point(24, 230));
    if (!Number.isFinite(zoom)) zoom = 1;
    zoom = Math.max(this.map.getMinZoom(), Math.min(zoom, 3));
    this.map.setView([20, 0], zoom, { animate: false });
  }

  invalidate() {
    this.map.invalidateSize();
  }

  destroy() {
    this.map.remove();
  }
}

class GoogleEngine {
  constructor(container, handlers, maps) {
    this.container = container;
    this.handlers = handlers;
    this.maps = maps;
    this.overlays = [];
    this.avatarOverlay = null;
    this.layer = "dark";
    this.pickMode = false;
    this.movePinMode = false;
    this.locations = [];
    this.options = { proEnabled: false, visited: {}, selectedId: null, xpLocked: {} };
    this.map = new maps.Map(container, {
      center: { lat: 22, lng: 8 },
      zoom: 1,
      minZoom: 1,
      disableDefaultUI: true,
      zoomControl: true,
      gestureHandling: "greedy",
      styles: GOOGLE_DARK_STYLE,
      backgroundColor: "#0b0c0e",
    });
    this.map.addListener("click", (event) => {
      if (!event.latLng) return;
      if (this.movePinMode) {
        this.handlers.onMovePin?.(event.latLng.lat(), event.latLng.lng());
        return;
      }
      if (this.pickMode) this.handlers.onMapClick?.(event.latLng.lat(), event.latLng.lng());
    });
    this.map.addListener("idle", () => this.handlers.onViewChange?.());
  }

  setLayer(layer) {
    this.layer = layer;
    if (layer === "satellite") {
      this.map.setMapTypeId("hybrid");
      this.map.setOptions({ styles: [] });
    } else {
      this.map.setMapTypeId("roadmap");
      this.map.setOptions({ styles: GOOGLE_DARK_STYLE });
    }
  }

  setPickMode(enabled) {
    this.pickMode = enabled;
    this.container.classList.toggle("is-picking", enabled || this.movePinMode);
  }

  setMovePinMode(enabled) {
    this.movePinMode = enabled;
    this.container.classList.toggle("is-picking", enabled || this.pickMode);
  }

  compact() {
    return this.map.getZoom() < 10;
  }

  getView() {
    const bounds = this.map.getBounds();
    const zoom = this.map.getZoom();
    return {
      zoom,
      contains(lat, lng) {
        if (!bounds) return true;
        return bounds.contains({ lat, lng });
      },
    };
  }

  clearOverlays() {
    for (const overlay of this.overlays) overlay.setMap(null);
    this.overlays = [];
  }

  renderOverlays() {
    this.clearOverlays();
    const maps = this.maps;
    const engine = this;

    for (const location of this.locations) {
      const locked = location.tier === "pro" && !this.options.proEnabled;
      const html = markerHtml(location, {
        locked,
        xpLocked: Boolean(this.options.xpLocked?.[location.id]),
        visited: Boolean(this.options.visited[location.id]),
        selected: this.options.selectedId === location.id,
        compact: this.compact() && !this.options.forceNames,
      });

      class HtmlOverlay extends maps.OverlayView {
        constructor() {
          super();
          this.location = location;
        }
        onAdd() {
          this.div = document.createElement("div");
          this.div.className = "gmaps-marker-wrap";
          this.div.innerHTML = html;
          this.div.addEventListener("click", (event) => {
            event.stopPropagation();
            if (engine.movePinMode) {
              engine.handlers.onMovePin?.(this.location.lat, this.location.lng);
              return;
            }
            if (engine.pickMode) {
              engine.handlers.onMapClick?.(this.location.lat, this.location.lng);
              return;
            }
            engine.handlers.onSelect?.(this.location.id);
          });
          this.getPanes().overlayMouseTarget.appendChild(this.div);
        }
        draw() {
          const point = this.getProjection().fromLatLngToDivPixel(
            new maps.LatLng(this.location.lat, this.location.lng)
          );
          if (!point || !this.div) return;
          this.div.style.left = `${point.x}px`;
          this.div.style.top = `${point.y}px`;
        }
        onRemove() {
          this.div?.remove();
        }
      }

      const overlay = new HtmlOverlay();
      overlay.setMap(this.map);
      this.overlays.push(overlay);
    }
  }

  setMarkers(locations, options) {
    this.locations = locations;
    this.options = options;
    this.renderOverlays();
  }

  setAvatar(avatar) {
    if (!avatar) return;
    if (this.avatarOverlay) this.avatarOverlay.setMap(null);
    const maps = this.maps;
    class AvatarOverlay extends maps.OverlayView {
      onAdd() {
        this.div = document.createElement("div");
        this.div.className = "gmaps-avatar-wrap";
        this.div.innerHTML = avatarHtml(avatar.characterId);
        this.getPanes().overlayMouseTarget.appendChild(this.div);
      }
      draw() {
        const point = this.getProjection().fromLatLngToDivPixel(new maps.LatLng(avatar.lat, avatar.lng));
        if (!point || !this.div) return;
        this.div.style.left = `${point.x}px`;
        this.div.style.top = `${point.y}px`;
      }
      onRemove() {
        this.div?.remove();
      }
    }
    this.avatarOverlay = new AvatarOverlay();
    this.avatarOverlay.setMap(this.map);
  }

  flyTo(lat, lng, zoom = 8) {
    this.map.panTo({ lat, lng });
    this.map.setZoom(zoom);
  }

  showWorld() {
    const maps = this.maps;
    const w = this.container.clientWidth || 393;
    const h = this.container.clientHeight || 700;
    // World width in px at zoom z is 256 * 2^z.
    const usableH = Math.max(200, h - 230);
    const zoom = Math.max(1, Math.min(Math.log2((w - 16) / 256), Math.log2(usableH / 200)));
    this.map.setCenter({ lat: 20, lng: 0 });
    this.map.setZoom(Math.round(zoom * 4) / 4);
  }

  invalidate() {}

  destroy() {
    this.clearOverlays();
    this.avatarOverlay?.setMap(null);
    this.container.innerHTML = "";
  }
}

export async function createMap(container, handlers, { apiKey, layer }) {
  if (apiKey) {
    try {
      let authFailed = false;
      window.gm_authFailure = () => {
        authFailed = true;
      };
      const maps = await loadGoogleMaps(apiKey);
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (authFailed) throw new Error("Google Maps API key was rejected");
      const engine = new GoogleEngine(container, handlers, maps);
      engine.setLayer(layer || "dark");
      return { engine, provider: "google" };
    } catch (error) {
      console.warn(error);
      container.innerHTML = "";
    }
  }

  if (!window.L) throw new Error("Leaflet failed to load");
  const engine = new LeafletEngine(container, handlers);
  engine.setLayer(layer || "dark");
  return { engine, provider: "leaflet" };
}
