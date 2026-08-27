# Today's Weather

A single-page React app that looks up current weather by city and country using the
[OpenWeatherMap API](https://openweathermap.org/api), with a re-runnable / deletable
search history and a light / dark theme switcher. The layout follows the project's
Figma design (search bar above two frosted cards, large rounded temperature, a glass
cloud overlapping the weather card, history rows as pills). Run `npm run dev` to see it
in both themes.

## Stack

- **React 19 + TypeScript**, bundled with **Vite 6**
- **Tailwind CSS 3** (`darkMode: 'class'`)
- **Vitest + React Testing Library** for tests, **ESLint 9** (flat config) for linting
- No runtime dependencies beyond React; state is handled with small custom hooks
- Weather is fetched client-side with `fetch` against `GET /data/2.5/weather`

## Getting started

```bash
npm install

# 1. add your OpenWeatherMap API key
cp .env.example .env.local
#    then edit .env.local:  VITE_OPENWEATHER_API_KEY=<your key>

# 2. run
npm run dev
```

Open the URL Vite prints (default <http://localhost:5173>).

> A free OpenWeatherMap key works. Newly created keys can take 1–2 hours to activate;
> until then the API returns 401 and the app shows a "missing, invalid, or not yet
> active" message.

## Scripts

| Command             | Purpose                                    |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Start the dev server                       |
| `npm run build`     | Type-check (`tsc -b`) then production build |
| `npm run preview`   | Serve the production build locally         |
| `npm run lint`      | ESLint over the project                    |
| `npm run typecheck` | Type-check only (`tsc -b`)                  |
| `npm run test`      | Run the Vitest suite once                  |
| `npm run test:watch`| Run Vitest in watch mode                   |

All four checks — `lint`, `typecheck`, `build`, `test` — pass with no warnings.

## Project layout

```
src/
  api/weatherClient.ts     # fetchCurrentWeather() -> normalized WeatherResult
  lib/
    WeatherApiError.ts      # single typed error for every failure mode
    errorMessage.ts         # error code -> user-facing copy (one mapping point)
    format.ts               # temperature / time / location formatters + input parsing
  hooks/
    useLocalStorage.ts      # generic storage-backed state
    useTheme.ts             # light | dark, toggles <html class="dark">
    useSearchHistory.ts     # add (dedupe + cap) / remove entries
    useWeather.ts           # idle | loading | success | error state machine
  components/                # presentational, one responsibility each
  App.tsx                    # composition + wiring only
```

Tests sit next to the code they cover (`*.test.ts[x]`).

## Behaviour assumptions

The task PDF ships two mockups. The **layout and visual language follow the Figma design**
(PDF pages 3–4): a search bar above two frosted cards, a large rounded temperature, the
glass cloud overlapping the weather card, and search-history rows as pills with circular
action buttons. Both themes are provided with a switcher (optional requirement #6). All
functional requirements from the wireframe (pages 1–2) are kept.

### Search

- One **"City, Country"** field (matching the Figma's single input) plus a square search
  button. The value is split on the first comma: `Johor, MY` → city `Johor`, country `MY`;
  a bare `Johor` searches with no country. Both parts are trimmed.
- **City is required; Country is optional.** An empty city shows an inline validation
  message and makes **no** network request.
- **Country expects an ISO-3166 code** (`MY`, `JP`). It is passed straight to OpenWeather
  as `q={city},{country}`; the API decides validity.
- Requests use `units=metric`. The big number is the rounded current temperature; `H:` /
  `L:` are the rounded `temp_max` / `temp_min`.
- **Observation time** is the searched location's local wall-clock, derived from the API's
  `dt` + `timezone` offset. Format `DD-MM-YYYY hh:mm{am,pm}` (e.g. `01-09-2022 09:41am`),
  matching the Figma.
- The text description (`scattered clouds`) is **not** shown — the Figma card displays the
  condition word only (`Clouds`).
- There is **no Clear button** (the Figma has none). A new search replaces any previous
  result or error.

### Search history

- An entry is added **only after a successful fetch**. A failed search adds nothing.
- The stored label is the **API-resolved** `City, CC` (typing `johor` / `my` yields
  `Johor, MY`).
- **De-duplication:** searching a place already in history moves that entry to the top
  with a fresh timestamp instead of creating a duplicate.
- History is capped at **10** entries, newest first.
- The **re-search** (magnifier) button refills the search box, re-calls the API, and moves
  the entry to the top with an updated time. The **delete** (trash) button removes it.
- While a search is in flight the history buttons are disabled.
- Empty history shows a centered **"No Record"**.
- History and the selected theme persist in `localStorage` (`weather.searchHistory`,
  `weather.theme`). If storage is unavailable the app still works for the session,
  in memory.

### Weather card states

- **Idle** (no search yet): the card shows "Search for a city above…".
- **Loading:** a skeleton in place of the details.
- **Error:** a red banner appears above the card and the card returns to the idle prompt;
  distinct copy for not found (404), invalid/missing key (401), rate limited (429),
  network failure, and anything else.

### Assets / theme

- Backgrounds and weather art are the image assets in `public/`: `bg-light.png` /
  `bg-dark.png` (sky backdrop, swapped by theme via a CSS variable) and `sun.png` /
  `cloud.png` (weather art). `WeatherArt` shows `sun.png` for `Clear` and `Clouds`, and
  `cloud.png` for every other condition (rain, snow, thunderstorm, mist…).
- First paint reads the stored/system theme via a tiny inline script in `index.html` to
  avoid a flash of the wrong theme.

### API key exposure (known limitation)

Because the app calls OpenWeather directly from the browser, the `VITE_OPENWEATHER_API_KEY`
is bundled into the client and visible in network requests. This is acceptable here — the
free-tier key is low-privilege and rate-limited — and `.env.local` is git-ignored so it is
never committed. A production build would proxy the request through a small backend so the
key stays server-side.

### Responsiveness

- Single centered column (`max-w-lg`) on desktop; full-width with padding on mobile.
- The search field flexes and the icon button stays fixed-width. No horizontal scroll down
  to 320 px.
