# Urbex

Mobile-first PWA map of abandoned places. Explore a zoomable world map, open a ruin, complete quests, earn XP, rate it, and leave comments. Progress is stored in the browser (`localStorage`) so the app can be hosted as static files on GitHub Pages.

The home screen is the full zoomable world map. Each place is a **floating colorful illustration** for its category. At world zoom the map shows top iconic sites so 1,060 markers stay readable. Zoom in or search to reveal every location in view, with the unique name underneath the illustration. Tap the illustration or the name to open the info drawer.

## Run locally

The app loads `data/locations.json` with `fetch`, so open it over HTTP rather than as a `file://` page:

```bash
python3 -m http.server 8080
```

Then visit [http://localhost:8080](http://localhost:8080).

## GitHub Pages

1. Push this repository to GitHub.
2. In **Settings → Pages**, serve the root of the default branch.
3. The included `.nojekyll` file keeps Pages from ignoring folders that start with `_`.

All paths are relative, so the app works from a project site such as `https://<user>.github.io/<repo>/`.

## Add a Google Maps API key

The map works immediately with Leaflet. Dark mode uses Esri World Dark Gray Canvas, and satellite mode uses Esri World Imagery. To switch to embedded Google Maps:

1. Create a [Google Maps JavaScript API](https://developers.google.com/maps/documentation/javascript/get-api-key) key.
2. Restrict the key to your Pages domain and to the Maps JavaScript API.
3. In Urbex, open **Settings** (gear icon).
4. Paste the key into **Google Maps API key** and tap **Save & reload map**.

The key is stored only in `localStorage` on that device. Clear it in Settings to return to the Leaflet fallback. If the key is rejected, Urbex falls back to Leaflet automatically.

Every location card and the detail drawer also include an **Open in Google Maps** link. The app uses each record’s `google_maps_url` when present.

## Urbex Pro demo

Super-popular places use `"tier": "pro"`. They appear as locked gold-labeled illustrations until **Urbex Pro** is enabled. The Settings toggle is a **demo** for now: it unlocks those spots in this browser and does not charge anyone.

## `data/locations.json`

The live catalog is [`data/locations.json`](data/locations.json): 1,060 verified abandoned places (North America, South America, and worldwide). The file may be a raw array or an object with a `locations` array.

Each location should include:

```json
{
  "id": "Q277880",
  "name": "Deer Park",
  "lat": 31.2169,
  "lng": -88.3172,
  "state_or_region": "Alabama",
  "country": "United States",
  "continent": "North America",
  "category": "ghost_town",
  "description": "Short history and access notes.",
  "source_url": "https://en.wikipedia.org/wiki/Deer_Park,_Alabama",
  "google_maps_url": "https://www.google.com/maps/search/?api=1&query=31.2169,-88.3172",
  "points": 161,
  "tier": "pro",
  "sitelinks": 25
}
```

Supported `category` values:

- `ghost_town`
- `amusement_park`
- `factory`
- `mine_power`
- `theater_mall`
- `military`
- `ship_plane`
- `hospital`
- `mansion`
- `hotel`
- `school_church`
- `other`

`tier` is `"free"` or `"pro"`. Keep `id` unique. Coordinates must be decimal degrees. Older field names such as `state` still load.

User-submitted spots from **Add** are stored separately in `localStorage` and are merged with the JSON file at runtime.

## Quests, XP, and characters

Every location has 2–3 deterministic quests based on its category and name. Complete a quest, or attach a demo photo, to earn bonus XP.

XP comes from check-ins, quests, the first rating on a site (+10), and the first comment on a site (+15). About 10% of free spots are XP-locked and cost 150–400 XP to open permanently.

The **Shop** tab sells explorer characters:

| Character | Cost |
| --- | --- |
| Default Scout | Free |
| Urban Sprinter | 150 XP |
| Night Stalker | 250 XP |
| Hazmat Explorer | 400 XP |
| Drone Operator | 600 XP |
| Ghost Hunter | 900 XP |

The equipped character appears on the map. Urbex uses browser geolocation when allowed, otherwise a fallback pin in the central United States. **Move My Pin** lets you place the explorer anywhere for testing.

Rank tiers use lifetime XP:

| Rank | XP |
| --- | --- |
| Novice | 0 |
| Scout | 100 |
| Pathfinder | 300 |
| Ghost | 700 |
| Urban Legend | 1500 |

Ratings, comments, visits, quests, unlocks, characters, Pro demo state, and the optional Maps key persist in `localStorage` under `urbex.v1`.

## Safety

Many of these sites are private, unstable, or legally restricted. Urbex is a catalog, not permission to trespass. Respect closures, memorials, and local law.
