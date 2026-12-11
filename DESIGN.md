# DESIGN.md — Danger Zone BD (বিপদ সংকেত)

> **System Identity:** *Dhaka Transit Radar + Warm Stone Sanctuary* (Hybrid, Unified Daylight System)  
> **Synthesized From:** [PRODUCT.md](PRODUCT.md), Anthropic `frontend-design`, and Impeccable spatial clarity principles (grounded in [uber.DESIGN.md](.design-refs/uber.DESIGN.md), [threads.DESIGN.md](.design-refs/threads.DESIGN.md), [airbnb.DESIGN.md](.design-refs/airbnb.DESIGN.md), and [oura.DESIGN.md](.design-refs/oura.DESIGN.md)).  
> **Baseline Stack (Locked):** Next.js `14.2.3` (App Router) · React `18` · Tailwind CSS `3.4.1` · `shadcn@2.4.0` (`apps/web/components/shadcn/`) · Leaflet `1.9.4` · Ant Design `6.7.2` (being progressively replaced route by route).

---

## 1. Visual Theme & Spatial Philosophy

Danger Zone BD (`বিপদ সংকেত`) is a real-time civic safety radar, safe-shelter directory, and hazard-avoiding route planner for Bangladesh. Its visual system enforces **map-first clarity**, **zero nested card boxes**, and **instant readability under outdoor glare or nighttime stress** from `360px` phones to `1440px+` desktop displays.

### Core Principles
1. **Edge-to-Edge Live Map (`/`):** On the home route, Leaflet fills `100dvh` edge-to-edge. Navigation, location search, utility filters, telemetry, and the threat feed float *over* the map as translucent white pills and borderless `rounded-2xl` sheets—never boxed inside fixed top bars or rigid sidebars.
2. **Warm Stone Calm on Non-Map Routes:** Utility and operations routes (`/feed`, `/safe-zones`, `/routes`, `/alerts`, `/report`, `/reports/[id]`, `/profile`, `/admin`, `/dev-test`, `/health`) sit on a warm-stone paper ground (`#F7F5F0`) paired with `#FFFFFF` elevated sheets, `#EFECE6` recessed input wells, and `1px` `#E4DFD5` hairlines.
3. **Anti-Boxy Layout Mandate (Strict):**
   - **Zero nested boxes:** Never place bordered cards inside bordered cards or wrap every stat, filter, or list row in a separate rectangle.
   - **Typographic KPI strips, never boxed KPI cards:** Multi-metric headers render as single horizontal rows separated by vertical `1px` hairlines (`divide-x divide-[var(--hairline)]`), never 4 separate bordered stat boxes.
   - **Borderless hairline rows:** Incident feeds, safe shelters, route alternatives, context updates, and `/admin` triage queues use open rows divided solely by `1px` hairlines (`border-b border-[var(--hairline)]`).
4. **Safety Color & Primary CTA Discipline:**
   - Neutral ink and stone chrome carry navigation, layout, and chrome.
   - **One Primary CTA Per View:** Use at most one solid `#09090B` primary neutral pill CTA per view (or solid `#C81E1E` strictly for emergency `999` / hazard broadcast submission). Secondary actions (such as the `Admin` pill in `Navbar.tsx`) use subtle neutral/outlined pills (`bg-zinc-100 ring-1 ring-black/[0.08] text-zinc-800`) so the primary action stands out unambiguously.
   - Saturated crimson, orange, amber, emerald, and blue are reserved strictly for hazard severity, verified safe havens, hardware GPS / press verification, active safe-route corridors, and `999` SOS actions.

---

## 2. Unified Daylight Color Palette & Semantic Tokens

All foreground/background pairings target **WCAG 2.2 AA+** (`>= 4.5:1` normal text, `>= 3:1` UI graphics and large headings). **Daylight Mode** is the primary, unified visual system across every route. *(Latent `.dark` CSS variables exist in `apps/web/app/globals.css`, while map and non-map routes run consistently in Daylight mode for outdoor legibility and crisp Google/OSM basemap contrast.)*

### A. Surface, Hairline & Neutral Ink Tokens

| Token (`globals.css`) | Hex / Value | Role |
|---|---|---|
| `--bg-map-canvas` | `#F1F3F5` | Neutral backing canvas beneath Leaflet tiles during load |
| `--bg-page-stone` | `#F7F5F0` | Warm-stone page ground on all non-map routes |
| `--surface-elevated` | `#FFFFFF` | Floating desktop threat drawer, mobile bottom sheets, open directory sheets, modals |
| `--surface-floating-glass` | `rgba(255, 255, 255, 0.94)` (`bg-white/95`) | Floating pill `Navbar`, `LocationSearchBar`, utility bar, telemetry HUD (`backdrop-blur-md`) |
| `--surface-recessed` | `#EFECE6` | Recessed input wells, tag trays, segmented control tracks, table column headers on warm stone |
| `--surface-hover` | `#F4F4F5` (sheet) / `#ECE8DF` (stone) | Subtle hover background on borderless list rows |
| `--hairline` | `#E4DFD5` | Warm hairline divider on non-map routes and KPI strips |
| `--hairline-map` | `#E4E4E7` | Crisp neutral hairline divider inside `/` map drawers & mobile sheets |
| `--ring-floating` | `rgba(9, 9, 11, 0.06)` (`ring-1 ring-black/[0.06]`) | Ultra-subtle floating rim on map pills & elevated sheets without heavy borders |
| `--ink-primary` | `#09090B` | Headings, active labels, high-glare outdoor text (`>19:1` on white) |
| `--ink-secondary` | `#52525B` | Body descriptions, secondary labels, coordinates context (`7.4:1` on white) |
| `--ink-muted` | `#71717A` | Placeholders, timestamps, micro metadata (`4.8:1` on white; use `#52525B` inside `#EFECE6` recessed wells) |
| `--action-neutral` | `#09090B` | Single primary dark pill CTA fill (`#FFFFFF` label) |
| `--action-neutral-hover` | `#27272A` | Primary dark CTA hover |

### B. Semantic Safety Tokens

| Semantic Role | Solid Pin / Accent | Soft Tint Surface | Tinted Text (AA+) | Ring / Hairline |
|---|---|---|---|---|
| **Critical / High Threat / SOS 999** (`--safety-critical`) | `#C81E1E` | `#FEF2F2` | `#991B1B` (`7.2:1`) | `#FECACA` |
| **Caution / Medium Threat** (`--safety-caution`) | `#C2410C` | `#FFF7ED` | `#9A3412` (`7.1:1`) | `#FED7AA` |
| **Low Advisory / Night Watch** (`--safety-advisory`) | `#B45309` | `#FFFBEB` | `#92400E` (`7.0:1`) | `#FDE68A` |
| **Safe Haven / Verified Shelter** (`--safety-safe`) | `#047857` | `#ECFDF5` | `#065F46` (`7.5:1`) | `#A7F3D0` |
| **Verified GPS / Press / Safe Route** (`--safety-verified`) | `#1D4ED8` | `#EFF6FF` | `#1E40AF` (`8.1:1`) | `#BFDBFE` |

### C. Tailwind v3 Compatibility Note
`apps/web` uses **Tailwind CSS `3.4.1`**. Always use standard Tailwind v3 opacity stops (`/90`, `/95`, `/100` or arbitrary `bg-white/[0.94]`) — never unsupported steps like `/92` or `/96`.

---

## 3. Keyless Basemap Tile Strategy

All map canvases (`MapClient`, `SafeZonesMap`, `RoutePathMap`, `PolygonDrawerMap`, `ReportPinMap`, `IncidentMiniMap`) read from `MAP_LAYERS` in `apps/web/store/useMapStore.ts` using **only 3 keyless public tile layers** (CartoDB tiles are permanently removed):

1. **`google_streets` (Default — Google Streets):** `https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}` (`maxZoom: 20`, bilingual Bengali/English street & POI labels, zero API key required).
2. **`google_hybrid` (Satellite Hybrid):** `https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}` (`maxZoom: 20`, high-resolution aerial imagery + road labels).
3. **`osm` (OpenStreetMap):** `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` (`maxZoom: 19`, open-source community baseline).

- `MapLayerSwitcher.tsx` displays **only these 3 layers** inside its floating popover.
- Embedded route maps (`/safe-zones`, `/routes`, `/alerts`, `/report`, `/reports/[id]`) inherit the active `MAP_LAYERS[activeTileLayer] || MAP_LAYERS.google_streets` configuration cleanly inside `rounded-2xl` edge-to-edge containers (`ring-1 ring-black/[0.06]`, no thick card frame padding).

---

## 4. Lean Bilingual Typography & Bangla Diacritic Protection

### Font Stack (`apps/web/app/layout.tsx`)
| Role | Primary Family | Fallback | CSS Variable |
|---|---|---|---|
| **Latin Headings & UI** | `Plus Jakarta Sans` (`400, 500, 600, 700`) | `-apple-system, BlinkMacSystemFont, sans-serif` | `--font-jakarta` |
| **Bengali Headings & Body** | `Hind Siliguri` (`400, 500, 600, 700`) | `Noto Sans Bengali, sans-serif` | `--font-hind-siliguri`, `--font-noto-bengali` |
| **Telemetry & Numeric Mono** | `JetBrains Mono` (`400, 500, 600, 700`) | `ui-monospace, SFMono-Regular, monospace` | `--font-jetbrains-mono` |

> **Numeric Discipline:** Apply `font-mono tabular-nums` on every coordinate (`23.7570, 90.3905`), GPS accuracy badge (`±18m`), timestamp, TTL expiry countdown, trust score (`85 / 100`), vote counter, and route ETA/distance.

### Mandatory Bangla Diacritic & Line-Height Protection (`globals.css`)
Bangla vowel signs (*matras* such as `ি`, `ী`, `ু`, `ূ`, `ৃ`) and stacked conjuncts (*juktakkhor*) extend above and below the Latin baseline. `Navbar.tsx` synchronizes `<html lang="en|bn">` and `[data-lang="bn"]`.
1. **Never use `leading-none` or `leading-tight` on Bangla text.**
2. **Enforce `1.60`–`1.65` line-height on Bangla body/UI text and `1.38`–`1.42` on Bangla headings.**
3. **Never cap pills, chips, or buttons below `36px` (`38px+` / `py-2` preferred in `bn`) without `leading-[1.5]`.**
4. **Never combine `truncate` / `overflow-hidden` on inline Bangla spans without vertical slack (`py-0.5` or `leading-normal`).**

| Type Level | Size | Weight | Latin Line-Height | Bangla Line-Height (`:lang(bn)`) | Tracking |
|---|---|---|---|---|---|
| **Page Title (`h1`)** | `28px` desktop / `24px` mobile | `700` | `1.20` | `1.38` | `-0.02em` (Latin) / `0` (Bangla) |
| **Section Heading (`h2`)** | `20px` (`1.25rem`) | `600` | `1.25` | `1.42` | `-0.01em` / `0` |
| **Row / Item Title (`h3`)** | `15px–16px` | `600` | `1.35` | `1.55` | `0` |
| **Body Copy** | `14px–15px` | `400` | `1.50` | `1.65` | `0` |
| **Pill / Button / Filter Chip** | `12px–13px` | `600` | `1.25` (`min-h-[36px]`) | `1.50` (`min-h-[38px] py-1.5`) | `0` |
| **Metadata / Micro Label** | `11px–12px` | `500` | `1.35` | `1.55` | `0` |
| **Telemetry Mono** | `12px` | `600` | `1.25` | `1.25` | `0` (`tabular-nums`) |

---

## 5. Shape Geometry, Shared Chrome & Anti-Boxy Rules

### Deliberate Shape Scale
- **Full Pill (`rounded-full`):** Floating `Navbar` capsule, `LocationSearchBar` pill, utility bar pills, category/severity filter chips, `EN | বাংলা` switcher, `Admin` neutral pill, primary `Report` pill CTA, and `SOS 999` pills.
- **Floating Sheet / Embedded Map (`rounded-2xl`):** Desktop left threat drawer (`w-[364px] lg:w-[384px]`), embedded route/shelter/geofence Leaflet maps, open section sheets on `#F7F5F0` pages, dialogs, and popovers.
- **Mobile Snap Bottom Sheet (`rounded-t-[24px]`):** Mobile threat drawer (`h-[84dvh]`) with a centered drag handle and borderless hairline rows.
- **Open Borderless Rows (`0px` outer box):** Incident rows, safe shelter entries, route alternatives, updates, and admin moderation rows have **no outer border, no individual card radius, and zero card nesting** — separated strictly by `1px` hairlines (`border-b border-[var(--hairline)]` or `border-[var(--hairline-map)]`).

### Elevation & Subtle Ring Rules
- **Floating Map Chrome:** `bg-white/95 backdrop-blur-md shadow-floating-day ring-1 ring-black/[0.06]` (zero heavy `border-slate-200` rectangles).
- **Warm-Stone Route Sheets:** `#FFFFFF` container with subtle `ring-1 ring-black/[0.06]` (or `border border-[var(--hairline)]`) housing hairline-divided sections — never cards inside cards.

### Route-Aware Shared Chrome Rules
1. **`Navbar.tsx` Floating vs. Sticky Capsule:**
   - **On `/` (`isMapHome`):** `fixed top-3 inset-x-3 md:inset-x-auto md:top-3.5 md:left-4 z-[1100]`, max-width constrained to `md:max-w-[calc(100vw-25rem)] xl:max-w-[calc(100vw-27.5rem)] 2xl:max-w-[calc(100vw-30rem)]` so it leaves a clean `>= 16px` gutter before the top-right `Search + Utility` stack (`md:w-[372px] xl:w-[408px] 2xl:w-[448px]`) at `1280px` and `1440px` in both English and Bangla.
   - **On all non-map routes (`/feed`, `/safe-zones`, `/routes`, `/alerts`, `/report`, `/reports/[id]`, `/profile`, `/admin`, `/dev-test`):** `sticky top-0 z-30 bg-[var(--bg-page-stone)]/90 backdrop-blur-md pt-3 pb-2 px-3 sm:px-5`, centered `max-w-[1480px]` capsule so it never overlaps page headers or filters.
   - **`Admin` vs. `Report` Hierarchy:** When authenticated as `ADMIN`, `Admin` renders as a neutral pill (`bg-zinc-100 hover:bg-zinc-200/80 text-zinc-800 ring-1 ring-black/[0.08]`), keeping **Report** (`bg-[#09090B] text-white`) as the single primary dark CTA.
   - **Mobile Navigation (`< md`):** Collapses route links into a left/right `shadcn Sheet` (`min-h-[44px]` links + current `Citizen Trust` / `Admin` access + `Dev Test` in non-production).
2. **Single Mobile `SOS 999` Trigger Rule:**
   - `EmergencySosPill.tsx` renders its floating bottom-right trigger (`min-h-[44px]`, crisp `#C81E1E` indicator dot, neutral `#09090B` pill) **only on desktop `/` (`hidden md:inline-flex`)**.
   - On `< md` mobile `/`, `MobileActionDock`'s solid `#C81E1E` `SOS 999` pill opens the exact same `shadcn Dialog` (`useMapStore.openSosModal`), guaranteeing zero duplicate SOS buttons. Non-map emergency routes (`/report`) keep a compact top inline `tel:999` advisory bar.

---

## 6. Complete Route-by-Route Architecture Blueprints

Every blueprint below preserves **100% feature parity** with the audited `apps/web/app/**/page.tsx` and child components while eliminating all nested card clutter and Ant Design boilerplate.

---

### Route 1: Live Threat Map (`/`) — **IMPLEMENTED**
- **Source:** `apps/web/app/page.tsx`, `MapClient.tsx`, `Navbar.tsx`, `IncidentFeed.tsx`, `IncidentFeedItem.tsx`, `MapTelemetryHud.tsx`, `MapLayerSwitcher.tsx`, `LocationSearchBar.tsx`, `MobileActionDock.tsx`, `EmergencySosPill.tsx`, `HazardProximityBanner.tsx`, `LocationAccuracyBanner.tsx`, `LocationCalibrationModal.tsx`, `ReportIncidentModal.tsx`.
- **Layout & Surface Hierarchy:** `100dvh` full-bleed Leaflet canvas (`Google Streets` default). Floating `bg-white/95` pills (`ring-1 ring-black/[0.06]`, `shadow-floating-day`) + collapsible `rounded-2xl` left threat drawer (`w-[364px] lg:w-[384px]`) with `border-b border-[var(--hairline-map)]` incident rows and live Socket.IO footer bar.
- **Feature Parity Placement:**
  - *Top-left:* Floating `Navbar` pill (brand, active hazard counter, 6 route links, `EN | বাংলা` toggle, subtle neutral `Admin` or `Citizen Trust` link, `#09090B` `Report` trigger).
  - *Top-right shared container (`md:w-[372px] xl:w-[408px] 2xl:w-[448px]`):* Full-width `LocationSearchBar` pill (Photon + Nominatim BD + `Set as My Spot`) directly above the flush-aligned utility bar (`MapLayerSwitcher` for 3 layers, `CategoryFilterPopover`, severity dot button, Night Filter toggle, Safe Havens layer toggle, Heatmap toggle).
  - *Top-center:* `MapTelemetryHud` (`Critical | Active | Havens` pill + collapsed drawer restore pill) with `LocationAccuracyBanner` positioned cleanly below (`top-[168px] md:top-[122px]`) and `HazardProximityBanner` when triggered.
  - *Bottom-right:* Zoom `+/-`, `Locate Me` hardware GPS recenter pill, and restrained `SOS 999` pill (`desktop` only; `EmergencySosPill` `shadcn Dialog` with `tel:999`, GPS copy, WhatsApp/SMS share).
- **Responsive (`1280px` / `1440px` / `360px`):** `Navbar` never collides with top-right search (`33px+` gutter at `1280px`, `193px+` at `1440px`). On `360px` mobile, left drawer hides and `MobileActionDock` (`"71 Active | Feed"` + `Report` + `SOS 999`, all `>= 44px`) opens a `rounded-t-[24px]` Vaul `Drawer` (`hideTitle` on `IncidentFeed` to prevent duplicate heading).
- **AntD Status:** Migrated to `@/components/shadcn` (`sheet`, `drawer`, `dialog`, `popover`, `button`).

---

### Route 2: Full Threat Feed (`/feed`)
- **Source:** `apps/web/app/feed/page.tsx`, `FeedHeader.tsx`, `FeedFilters.tsx`, `IncidentCard.tsx`, `IncidentComments.tsx`, `FeedStates.tsx`, `feedTheme.ts`.
- **Layout & Surface Hierarchy:**
  - `#F7F5F0` warm-stone ground (`max-w-[1120px]`), sticky `Navbar` pill at top.
  - **Header & Telemetry Strip:** Open page title + subtitle + 3 right-aligned action pills (`Refresh`, `View map` outlined pill, `#09090B` `Report hazard` primary CTA). Directly below, a single `bg-white rounded-2xl ring-1 ring-black/[0.06]` strip divided by `1px` `#E4DFD5` hairlines showing 4 typographic metrics (`Active hazards`, `Critical zones`, `Night reports`, `Confirmations`).
  - **Command & Filter Well:** Single white rounded-2xl filter bar using `#EFECE6` recessed input well for keyword search, inline `Sort` selector (`Newest`, `Most upvoted`, `Highest severity`), and collapsible `Filters` pill button (`Filters (N)` count badge). Active filters render as removable `rounded-full` chips + `Clear all` link. Expanding `Filters` reveals an `#EFECE6`/hairline-separated drawer section—not nested boxes—for `Reporter source` (`All`, `Citizen`, `Press`, `Verified responders`, `My reports`), `Incident category`, `Severity`, `Time Window` presets (`All day 24h`, `Night`, `Day`, `Evening`, `Late night`, `Custom` with `start/end` time inputs + `Include 24/7 continuous hazards` checkbox), and `matching count` + `Done`.
  - **Borderless Feed Stream:** Single `bg-white rounded-2xl ring-1 ring-black/[0.06] overflow-hidden` sheet containing `divide-y divide-[var(--hairline)]` incident rows (instead of detached bordered cards). High-severity items show a crisp left accent bar (`3px` `#C81E1E`) and semantic severity pill.
- **Feature Parity Checklist:**
  - Real-time Socket.IO events (`NEW_REPORT`, `REPORT_ENRICHED`, `REPORT_VOTED`, `REPORT_RESOLVED`, `REPORT_PURGED`, `REPORT_EXPIRED`, `REPORT_VERIFIED`).
  - All 5 filter dimensions (`searchQuery`, `sortBy`, `categoryFilter`, `userTypeFilter`, `severityFilter`, `timeFilterMode` + `customStartTime`/`customEndTime` + `includeContinuous`).
  - Per-item row actions: severity/category/night pills, relative time + TTL countdown, location + `JetBrains Mono` fuzzed coords (`±150m radius`), external press verification link, optimistic `+1` / `-1` vote buttons, inline expandable `Field updates` thread (`IncidentComments` with `Refresh`, chronological updates, and new update composer), `Copy permalink`, and `War room` (`/reports/[id]`) link.
  - Loading skeleton, error retry, and empty filter-reset states.
- **Responsive (`1280px` / `1440px` / `360px`):** At `360px`, sort dropdown moves cleanly inside the expanded filter panel, time-window presets switch to a compact `Select`/dropdown so Bangla labels never clip, and row action pills wrap cleanly with `min-h-[38px]` (`>= 44px` for primary header/filter triggers).
- **AntD → `@/components/shadcn` Migration:** Replace AntD `ConfigProvider`, `Button`, `Input`, `Select`, `Segmented`, `Tag`, `Badge`, `Checkbox`, `Divider`, `Tooltip`, `Empty`, `Skeleton` (`feedTheme.ts` retired once migrated) with `@/components/shadcn` `button`, `input`, `badge`, `separator`, `tabs`, `tooltip`, plus native accessible `<select>`/popover & hairline CSS skeletons.

---

### Route 3: Verified Safe Shelters (`/safe-zones`)
- **Source:** `apps/web/app/safe-zones/page.tsx`, `SafeZonesHeader.tsx`, `SafeZonesFilters.tsx`, `SafeZoneAdminPanel.tsx`, `SafeZoneCard.tsx`, `SafeZonesMap.tsx`, `SafeZonesStates.tsx`.
- **Layout & Surface Hierarchy:**
  - `#F7F5F0` warm-stone ground (`max-w-[1240px]` desktop for generous split breathing room).
  - **Header & Unified Stat Strip:** Title, subtitle, `Find near me` GPS pill (`#1D4ED8` active tint when proximity mode on), `Split / Grid / Map` pill switcher, `Refresh` icon pill, GPS error inline alert (when denied), and 4-metric `1px` hairline-divided strip (`Verified shelters`, `Hospitals`, `Police stations`, `24/7 Pharmacies`).
  - **Open Pill Filter Bar:** Search input in `#EFECE6` recessed pill (`rounded-full`) + wrapping city preset pills (`All Bangladesh`, `Dhaka Metro`, `Chittagong`, `Khulna`, `Rajshahi`, `Sylhet`) + category filter pills (`All`, `Hospitals`, `Police`, `Pharmacies` with live counts) + conditional proximity radius selector (`3 km` – `25 km`).
  - **Split View (Default Desktop `lg+`):**
    - *Left (`7 cols`, sticky):* Borderless Leaflet `SafeZonesMap` (`rounded-2xl overflow-hidden ring-1 ring-black/[0.06]`, `Google Streets` default) with a lightweight floating top-left header pill (`Safe shelters map · N pins`). **Zero outer white frame card.**
    - *Right (`5 cols`, scrollable):* Single `bg-white rounded-2xl ring-1 ring-black/[0.06]` directory sheet with an optional top `#EFF6FF` `"Sorted by distance from location"` banner and `divide-y divide-[var(--hairline)]` shelter rows (`SafeZoneCard` refactored into an open row—no stacked bordered cards). Selected row highlights with soft tint (`bg-[#EFF6FF]/50`) and left `#1D4ED8` accent strip.
  - **Grid View:** Clean 2–3 column borderless tonal tiles (`bg-white rounded-2xl ring-1 ring-black/[0.06]`) when user explicitly switches to `Grid`. **Map View:** Full-width `rounded-2xl` map canvas.
  - **Admin Inline Bar (only `role === "ADMIN"`):** Collapsible hairline drawer row (`SafeZoneAdminPanel`) on `#FFFFFF` with `#EFECE6` inputs (`Name`, `Category`, `Latitude`, `Longitude`, `Add shelter`).
- **Feature Parity Checklist:**
  - Silent permission-check geolocation on mount + explicit `Find near me` (with high-accuracy fallback) + Haversine distance sorting + City presets + Radius filter (`3km–25km`) + Type filter + Text search + 3 view modes (`split`, `grid`, `map`) + per-shelter `Safe path` handoff to `/routes`, Google Maps directions link, `Copy coords`, and admin `Create` / `Delete` confirmation.
- **Responsive (`1280px` / `1440px` / `360px`):** On `360px`, city presets and shelter categories switch smoothly to compact select/wrapping `min-h-[38px]` pills with Bangla padding; map height stacks cleanly above the hairline shelter list (`h-[300px]`), and `Safe path` CTA meets `min-h-[44px]`.
- **AntD → `@/components/shadcn` Migration:** Replace AntD `ConfigProvider`, `Segmented`, `Select`, `Input`, `Button`, `Tag`, `Alert`, `Tooltip`, `Popconfirm`, `Empty`, `Skeleton` with `@/components/shadcn` `tabs`, `input`, `button`, `badge`, `tooltip`, `dialog` (delete confirmation), and CSS skeletons.

---

### Route 4: Safe Route Navigation (`/routes`)
- **Source:** `apps/web/app/routes/page.tsx`, `RoutesHeader.tsx`, `RoutePlannerPanel.tsx`, `RouteAlternativesList.tsx`, `RouteResultsPanel.tsx`, `RoutePathMap.tsx`.
- **Layout & Surface Hierarchy:**
  - `#F7F5F0` warm-stone ground (`max-w-[1240px]`). Open header + optional `Share route` pill (`hasResult` only).
  - **2-Column Split (`5 cols` Planner / `7 cols` Map & Results):**
    - *Left Column:* Clean `#FFFFFF` planner sheet (`rounded-2xl ring-1 ring-black/[0.06]`, hairline-separated `Travel mode` (`Driving` / `Walking` pill track on `#EFECE6`), `Origin` section (`My GPS`, `Pick on map`, `LocationSearchBar`, `Lat/Lng` mono inputs in `#EFECE6`), `Swap` hairline divider button, `Destination` section (optional `destinationLabel` removable pill, `Pick on map`, `LocationSearchBar`, `Lat/Lng` mono inputs), and `#09090B` primary `Calculate safe route` pill CTA (or `#1D4ED8` verified route fill)). Directly below on desktop, **Route Alternatives** render inside a single `#FFFFFF` sheet with `1px` `#E4DFD5` hairline dividers between options (selected option tinted `#EFF6FF/60` with `1px` `#1D4ED8` active edge, `Recommended` emerald pill, duration/distance/hazards mono line, and `safetyScore / 95` badge).
    - *Right Column:* Conditional `"Tap map to set Origin/Destination"` floating instruction pill (`clickMode !== "NONE"`), borderless `RoutePathMap` (`rounded-2xl ring-1 ring-black/[0.06]`, floating `Corridor clear / hazards` pill overlay — no outer frame box), followed by `RouteResultsPanel`: trade-off summary strip, `1px` hairline-divided 4-metric strip (`Road distance`, `Estimated time`, `Safety score`, `Corridor hazards`), and collapsible `Turn-by-turn guidance` hairline-divided step list.
- **Feature Parity Checklist:**
  - Deep-link URL parameter auto-calculation (`?startLat&startLng&endLat&endLng&mode&destName`).
  - Travel mode (`driving` / `walking`) live recalculation, origin/destination geocoder (`LocationSearchBar`), `My GPS`, `Pick on map` interactive click modes, `Swap` endpoints, shareable URL copy, route alternative selection synced with map polylines, trade-off summary, and collapsible step-by-step guidance.
- **Responsive (`1280px` / `1440px` / `360px`):** On `360px`, planner stacks cleanly above the `340px` map and route alternatives; `Origin` / `Destination` coordinate inputs maintain `14px`–`16px` readable mono font size, and all action pills stay `>= 44px` tall.
- **AntD → `@/components/shadcn` Migration:** Replace AntD `ConfigProvider`, `Alert`, `Button`, `Input`, `Segmented`, `Tag`, `Divider`, `Empty`, `Skeleton` with `@/components/shadcn` `tabs`, `input`, `button`, `badge`, `separator`, and clean hairline alerts.

---

### Route 5: Alert Zones & Notifications (`/alerts`)
- **Source:** `apps/web/app/alerts/page.tsx`, `AlertsHeader.tsx`, `PushNotificationBar.tsx`, `GeofenceBuilderCard.tsx`, `SavedZonesCard.tsx`, `GeofenceIncidentsCard.tsx`, `PolygonDrawerMap.tsx`.
- **Layout & Surface Hierarchy:**
  - `#F7F5F0` warm-stone ground (`max-w-[1240px]`).
  - **Header & Unified 4-Metric Strip:** Title, subtitle, and `1px` hairline-divided strip (`Active zones X/5`, `Perimeter alerts`, `Push alerts`, `Max zone area 25 km²`).
  - **Compact Push Notification Banner:** Single open `#FFFFFF` rounded-2xl strip (`ring-1 ring-black/[0.06]`) displaying live status pill (`Active` / `Blocked` / `Inactive` / `Unsupported`), `Test sound` outline pill, and single primary action pill (`Enable push alerts` or `Turn off alerts`).
  - **2-Column Workspace (`7 cols` Builder / `5 cols` Zones & Perimeter Alerts):**
    - *Left (`GeofenceBuilderCard` refactored into an open `#FFFFFF` sheet):* Top hairline header (`Area: X km² / 25 km²` live mono pill), compact pill toolbar (`Undo`, `Close ring`, `Clear`, right-aligned `Locate me`), `#EFECE6` perimeter guidance strip (vertices placed / ready to close), borderless `rounded-2xl` `PolygonDrawerMap` (Google Streets default), validation alerts (`> 25 km²` or `>= 5 zones`), zone name `#EFECE6` input + `#09090B` `Save alert zone` pill CTA.
    - *Right (`SavedZonesCard` + `GeofenceIncidentsCard`):* Two cleanly separated `#FFFFFF` sheets using `divide-y divide-[var(--hairline)]` borderless rows—**zero nested mini-cards inside each sheet**. `SavedZonesCard` rows show name, `Selected` pill, vertex count + `~X km²` mono badge, and delete confirmation. `GeofenceIncidentsCard` shows `Sound alert` CTA and hairline-divided matching hazard rows (crimson left accent bar for `HIGH`, click to focus map, individual sound test).
- **Feature Parity Checklist:**
  - VAPID Web Push registration/unsubscription, audio chime + vibration test, real-time Socket.IO & PostGIS polygon intersection matching (`isPointInPolygon`), localStorage persistence (`dz_last_alert_center`, `dz_last_alert_zone_id`), vertex-by-vertex polygon drawing (`<= 25 km²`, max 5 zones), zone selection centering map, and delete confirmation.
- **Responsive (`1280px` / `1440px` / `360px`):** Drawing toolbar pills wrap cleanly with `min-h-[38px]` (`>= 44px` on `Save` & `Enable push`), map canvas scales `320px` on `360px` mobile without overflowing, and Bangla status strings wrap without clipping.
- **AntD → `@/components/shadcn` Migration:** Replace AntD `ConfigProvider`, `Alert`, `Badge`, `Button`, `Input`, `Tag`, `Empty`, `Skeleton`, `Popconfirm` with `@/components/shadcn` `button`, `input`, `badge`, `dialog` (delete zone confirmation), and hairline CSS states.

---

### Route 6: Hazard Report Submission (`/report`)
- **Source:** `apps/web/app/report/page.tsx`, `ReportPinMap.tsx`, `LocationSearchBar.tsx`.
- **Layout & Surface Hierarchy:**
  - `#F7F5F0` warm-stone ground (`max-w-5xl` centered). **Eliminate all heavy `slate-*` boxed cards and replace the `bg-gradient-to-r from-red-600 via-rose-600` submit button with solid `#C81E1E` (`hover:#991B1B`).**
  - **Top Emergency Bar:** Recessed `#EFECE6` subtle strip with `tel:999` quick-dial link (`min-h-[36px]`).
  - **Open Page Header:** Title, subtitle, and telemetry pills (`150m Privacy Fuzzed`, `Hardware GPS Verified` / `Manual Pin`).
  - **2-Column Open Form Sheet (`7 cols` Narrative & Evidence / `5 cols` Map & Schedule):**
    - Instead of 6 separate floating cards, structure Steps 1–4 in a single clean `#FFFFFF` rounded-2xl sheet divided by `1px` `#E4DFD5` hairlines:
      1. *Step 1 — Category Tags:* 9 interactive `rounded-full` pill chips (`SNATCHING`, `ARMED_ASSAULT`, `THEFT`, `ROBBERY`, `YOUTH_GANG_ACTIVITY`, `EXTORTION`, `DRUG_RELATED_CRIME`, `ROAD_ACCIDENT`, `UNLIT_ROAD`) inside a `#EFECE6` recessed tag tray (smart auto-combine). Selected chips switch cleanly to solid `#09090B` with `#FFFFFF` ink (no `scale-[1.02]`).
      2. *Step 2 — Severity Level:* 3-column open segmented selector (`Low Advisory`, `Medium Caution`, `Critical Threat`) + dynamic expiry hint (`tabular-nums`).
      3. *Step 3 — Incident Details:* `#EFECE6` recessed textarea (`maxLength={500}` + mono char count) + wrapping `rounded-full` quick contextual prompt chips.
      4. *Step 4 — Photo Evidence (Optional):* Recessed `#EFECE6` dashed dropzone (`JPEG/PNG/WebP max 5MB`) noting automated face & plate blurring, or inline preview row with `Change` / `Remove`.
    - *Right Column (`5 cols`):* Single `#FFFFFF` sheet separated by a `1px` hairline into:
      - *Step 5 — Location & GPS:* `LocationSearchBar` pill, borderless `rounded-2xl` `ReportPinMap` (`Snap to Device GPS`, `Locate Me`, `200m` hardware verification circle), verification status pill, optional `locationNotice` dismissal banner, and 2-col `#EFECE6` numeric `Latitude` / `Longitude` inputs (`JetBrains Mono`).
      - *Schedule & Active Hours:* Segmented pill track (`All Day 24h` vs `Specific Time Window`), Start/End `HH:MM` numeric inputs + `AM/PM` pill toggles, and real-time active/inactive BST preview pill.
    - *Privacy Footer & Primary CTA:* Subtle `#EFECE6` anonymity notice + full-width solid `#C81E1E` (`min-h-[48px] rounded-full`) **Publish Incident to Safety Network** CTA (sticky bottom bar on `< md` mobile for one-thumb submission).
  - **Success Confirmation State:** Single clean `#FFFFFF` sheet (`ring-1 ring-[#A7F3D0]`) with 4-metric `1px` hairline-divided summary (`Category`, `Severity`, `Coordinates`, `Expiry`), photo blur status / `Retry Photo Upload` (if media failed), primary `#09090B` link to `/reports/[id]`, `Share Alert` copy pill, and `Report Another Hazard` reset pill.
- **Feature Parity Checklist:** Every tag, severity option, prompt chip, drag/drop photo pipeline + partial-upload retry, `LocationSearchBar`, `ReportPinMap`, manual lat/lng inputs, custom `AM/PM` BST window scheduler, `150m` privacy badge, and validation error banner preserved 100%.
- **Responsive (`1280px` / `1440px` / `360px`):** Single column on `360px` (`ReportPinMap` height `260px–300px`), sticky bottom submit bar `>= 48px`, `py-2` pill chips so Bangla category labels never clip.
- **AntD Status:** Route already uses zero AntD imports; refactor legacy `slate-*` boxed cards and gradient submit button to `#F7F5F0` / `#FFFFFF` / `#EFECE6` / solid `#C81E1E`.

---

### Route 7: Incident War Room Dossier (`/reports/[id]`)
- **Source:** `apps/web/app/reports/[id]/page.tsx`, `DynamicIncidentMiniMap.tsx`, `IncidentMiniMap.tsx`.
- **Layout & Surface Hierarchy:**
  - `#F7F5F0` warm-stone ground (`max-w-[1280px]`). **Remove all rainbow/multi-stop gradient top strips, remove `animate-ping` on static severity dots, replace `slate-*` stacked rounded-3xl boxes, and standardize modals on `shadcn Dialog`.**
  - **Breadcrumb Bar:** Clean hairline bottom border with `Back to Threat Feed` outlined pill, mono `REP-XXXXXXXX` code, and `Share` copy pill.
  - **Command Header Strip:** Single `#FFFFFF` rounded-2xl band with a crisp flat semantic top accent (`3px` `#C81E1E` / `#C2410C` / `#1D4ED8`), category icon badge, `Severity` pill, `Status` (`ACTIVE` / `RESOLVED`) pill, `Night Hazard` pill, `h1` category title, and right-aligned moderation CTAs (`Mark as Resolved` `#047857` pill when eligible, `Admin Purge` `#C81E1E` outlined pill for admins).
  - **2-Column War Room Grid (`7 cols` Dossier / `5 cols` Geo-Radar & Havens):**
    - *Left (`#FFFFFF` open dossier sheet with `1px` `#E4DFD5` hairline sections):*
      1. *Situational Narrative:* Clean timestamp + narrative prose + conditional `#EFF6FF` flat press cross-verification strip (`Read Press Story` link — no gradient).
      2. *Proof & Anti-Spoofing Row:* 2-column `#EFECE6` tonal strip (`Citizen Contributor / Verified Citizen` + `Hardware GPS Verified / Manual Pin`).
      3. *Community Trust Consensus:* `X% Reliable` mono pill, crisp dual-tone ratio bar (`#047857` / `#C81E1E`), `Valid Incident (N)` & `False / Spam (N)` voting pills (`>= 40px`), auto-purge rule caption.
      4. *Photographic Evidence:* Open 2-column thumbnail grid (`rounded-2xl`) with privacy-blur badge opening a `shadcn Dialog` lightbox.
      5. *Live Situational Updates:* Header + `Refresh` + 4 quick-tag pills (`Police at scene`, `Road clear`, `Avoid area`, `Ambulance`) + `#EFECE6` update composer (`maxLength={500}`) + `#09090B` `Broadcast Update` pill + `divide-y divide-[var(--hairline)]` chronological update rows (role pill + mono time + narrative; no nested boxes per comment).
    - *Right Column (`5 cols`):*
      1. *Tactical Geo-Radar:* Borderless `DynamicIncidentMiniMap` (`rounded-2xl`, `Google Streets` default, `150m` privacy perimeter circle) + mono coordinates header + privacy caption.
      2. *Nearby Verified Safe Havens:* Single `#FFFFFF` hairline-divided list (`View All` -> `/safe-zones`) showing shelter icon, bilingual name, distance (`JetBrains Mono`), and `Route` pill (`/routes?endLat=...`).
      3. *Incident Metadata Ledger:* Hairline-divided key/value ledger (`Report UUID` copyable, `Timestamp`, `Auto-Expiry Window`, `Coordinate Protection: 150m`, `GPS Verification`).
- **Feature Parity Checklist:** Live Socket.IO updates/votes/resolve/purge sync, lightbox modal, `Mark as Resolved` confirmation dialog, `Admin Purge` reason dialog, optimistic voting, quick situational tags, press link, nearby shelters, and copyable UUID all preserved.
- **Responsive (`1280px` / `1440px` / `360px`):** Stacks cleanly at `360px`, lightbox/dialogs fit `w-[calc(100%-1.5rem)]`, vote & tag pills have generous vertical slack for Bangla text.
- **AntD → `@/components/shadcn` Migration:** Zero AntD currently; convert raw `fixed inset-0` modals and toast to `@/components/shadcn/dialog` and global `useToastStore`.

---

### Route 8: Citizen Identity & Trust (`/profile`)
- **Source:** `apps/web/app/profile/page.tsx`, `ProfileHeader.tsx`, `CitizenIdentityCard.tsx`, `SafetyConsentsCard.tsx`, `DevPersonaCard.tsx`.
- **Layout & Surface Hierarchy:**
  - `#F7F5F0` warm-stone ground (`max-w-[1120px]`).
  - **Header & Unified 4-Metric Strip:** Open title + subtitle + `Refresh profile` pill, plus `1px` hairline-divided strip (`Trust score X / 100`, `Reports filed`, `Votes cast`, `Alert zones`).
  - **2-Column Layout (`7 cols` Identity / `5 cols` Consents & QA):**
    - *Left (`CitizenIdentityCard` on `#FFFFFF` rounded-2xl sheet):* Conditional `Account restricted` crimson banner (`isBanned`), Citizen tier avatar + role pill (`Anonymous Citizen` / `Verified Responder` / `Admin`), hairline-separated `Community trust score` progress bar (`#047857` / `#1D4ED8` / `#B45309`) + scoring rules text, hairline-separated `#EFECE6` mono wells for `User UUID` & `Device ID` (with `Copy` pills) + registration date, and bottom `Reset to new anonymous ID` destructive outlined pill (`shadcn Dialog` confirmation).
    - *Right (`SafetyConsentsCard` + dev-only `DevPersonaCard`):* `#FFFFFF` sheets with `Active` emerald pill and primary `#09090B` `Review or change terms` trigger (dispatches `open-safety-terms-modal` for `SafetyTutorialModal`), plus collapsible QA persona switcher (`NODE_ENV === "development"`).
- **Feature Parity Checklist:** `initAuth`, `refreshProfile`, trust score formula explanation, UUID/device ID copy, `resetAnonymousIdentity` confirmation, `open-safety-terms-modal` event, and dev persona switch (`citizen-tester-02-uuid`).
- **Responsive (`1280px` / `1440px` / `360px`):** `User UUID` and `Device ID` wrap safely (`break-all select-all`), stat strip shifts cleanly to `2x2` hairline grid on `360px`, buttons `>= 40px–44px`.
- **AntD → `@/components/shadcn` Migration:** Replace AntD `ConfigProvider`, `Alert`, `Avatar`, `Button`, `Divider`, `Popconfirm`, `Progress`, `Skeleton`, `Tag` with `@/components/shadcn` `button`, `badge`, `separator`, `dialog` (reset confirmation), custom CSS progress bar, and skeleton utilities.

---

### Route 9: Admin Triage & Operations (`/admin`)
- **Source:** `apps/web/app/admin/page.tsx`, `AdminLoginGateway.tsx`, `AdminLoadingScreen.tsx`, `AdminHeader.tsx`, `AdminTabsNav.tsx`, `AdminAnalyticsSection.tsx`, `AdminReportsSection.tsx`, `AdminUsersSection.tsx`, `AdminLogsSection.tsx`, `AdminPurgeModal.tsx`, `AdminBanModal.tsx`, `AdminShortcutsModal.tsx`.
- **Layout & Surface Hierarchy:**
  - `#F7F5F0` warm-stone ground (`max-w-[1120px]`).
  - **Auth States:** Loading session screen (`AdminLoadingScreen`) & Unauthenticated Login Gateway (`AdminLoginGateway` centered `#FFFFFF` rounded-2xl sheet with `#EFECE6` email/password wells, password reveal toggle, error alert, and `#09090B` Sign In pill).
  - **Operations Header & Typographic Telemetry Strip:** Open header (`Admin Console / email`, title, subtitle, and pill actions: `#09090B` `News Crawler` primary action + `Shortcuts (?)`, `Refresh`, `Live Map`, and outlined `Sign out` pills), dismissible crawl status/data error alerts, and a **single borderless 4-metric strip** (`Active Queue`, `High Severity`, `Audit Logs`, `30-Day Volume`) divided solely by `1px` `#E4DFD5` vertical hairlines (**zero boxed KPI cards**).
  - **Open Pill Tab Track (`AdminTabsNav`):** Warm-recessed `#EFECE6` pill rail on `md+` (`Overview & Trends`, `Reports (N)`, `Citizens & Bans`, `Audit Logs (N)`) and accessible select trigger on `< md`.
  - **Tab Workspaces (`#FFFFFF` open sheets with `1px` hairline-divided rows):**
    - *Overview & Trends (`AdminAnalyticsSection`):* Replace the 4 separate KPI cards inside `AdminAnalyticsSection` with a single `1px` hairline-divided summary row (`Total Reports`, `Nighttime Ratio`, `High Severity`, `Resolved`), paired with open 2-column breakdowns (`Hazard Category Breakdown` hairline bars + `Severity & Status Breakdown`) and hairline-divided `Daily Incident Timeline` table.
    - *Reports (`AdminReportsSection`):* Inline `#EFECE6` search pill + severity segmented filter + borderless hairline table on `md+` (`[P] TOP` badge on first row, Category, Severity pill, Description, Reporter, Votes, Time, `Purge` / `Ban` row actions) and hairline-divided stacked list rows on `< md` mobile (**no nested cards**).
    - *Citizens & Bans (`AdminUsersSection`):* Citizen directory search (email/phone/device/UUID) + status/role filters + hairline-divided table/list (`Trust` bar, `reports/votes`, `SUSPENDED/VERIFIED` pill, `Ban/Unban` + UUID copy + pagination) + clean manual identifier Ban/Unban section separated by a `1px` hairline.
    - *Audit Logs (`AdminLogsSection`):* Action filter (`All`, `Purge`, `Ban`, `Unban`) + search pill + hairline-divided chronological ledger.
  - **Keyboard Shortcuts & Modals:** Preserve global hotkeys (`P` purge top report, `B` users tab, `?`/`K` shortcuts modal, `Esc` close modals) and migrate `AdminPurgeModal`, `AdminBanModal`, and `AdminShortcutsModal` to `@/components/shadcn/dialog` (retiring unused `AdminVerificationsSection.tsx` / `AdminRejectModal.tsx` or flagging cleanup during implementation).
- **AntD → `@/components/shadcn` Migration:** Replace AntD `ConfigProvider`, `Alert`, `Button`, `Input`, `Modal`, `Progress`, `Segmented`, `Select`, `Spin`, `Tag`, `Empty` across all 11 `/admin` files with `@/components/shadcn` `tabs`, `dialog`, `input`, `button`, `badge`, `separator` + native progress bars & hairline tables.

---

### Route 10: Sign In Redirect (`/login`)
- **Source:** `apps/web/app/login/page.tsx`.
- **Behavior & Design:** Server-side `redirect("/admin")` directly to `/admin`'s `AdminLoginGateway`. No separate UI screen needed; `AdminLoginGateway` on `/admin` carries the warm-stone `#F7F5F0` / `#FFFFFF` / `#EFECE6` login specification above.

---

### Route 11: API Test Suite & Route Hub (`/dev-test`) *(Dev/QA Only)*
- **Source:** `apps/web/app/dev-test/page.tsx` (also surfaced in `Navbar` mobile drawer when `NODE_ENV !== "production"`).
- **Layout & Surface Hierarchy:** `#F7F5F0` warm-stone ground (`max-w-6xl`), sticky `Navbar` pill, open header with mono `Passed | Failed` hairline pill + `#09090B` `Run All API Tests` pill, Render cold-start notice, and a single `#FFFFFF` `rounded-2xl` sheet (`divide-y divide-[var(--hairline)]`) grouping API test rows cleanly without nested cards—preserving HTTP method pill, `Run` button, route link (`frontendRoute`), expandable dark JSON payload drawer, and `prefers-reduced-motion` safety (remove `animate-pulse` on static banners).

---

### Route 12: Live Cloud Status (`/health`) *(Ops Diagnostics)*
- **Source:** `apps/web/app/health/page.tsx`.
- **Layout & Surface Hierarchy:** `#F7F5F0` warm-stone ground (`max-w-6xl`), clean top pill/header (`Return to Map`, `Run Diagnostic` `#09090B` pill, `Safety Map` outlined pill), Render cold-start progress strip (`Elapsed: Xs` mono counter, no `animate-bounce` on `<Zap />` and no `animate-pulse` on static badges), overall operational banner, `1px` hairline-divided 3-tier status strip (`Tier 1: Vercel Frontend`, `Tier 2: Render Express`, `Tier 3: Supabase PostGIS`) inside a single `#FFFFFF` sheet, latency readouts, and collapsible raw JSON payload drawer.

---

## 7. Motion & Interaction Discipline (Anti-Slop Rules)

- **Banned Forever:**
  - `animate-bounce` on buttons or icons (including `EmergencySosPill` CTAs and `/health` icons).
  - `animate-pulse` or `animate-ping` on static icons, status badges, or banners (`EmergencySosPill`, `/reports/[id]` severity dot, `/dev-test`, `/health`). Reserve spin strictly for active loading spinners (`Loader2` / `RefreshCw`) and ping strictly for real-time map radar halos.
  - Multi-stop `bg-gradient-to-r` gradients (remove from `EmergencySosPill.tsx`, `/report` submit CTA, and `/reports/[id]` top banner). Use flat solid `#C81E1E` (`hover:#991B1B`), `#09090B`, `#047857`, or `#1D4ED8`.
  - Decorative purple/cyan glows, fake counters, or `scale-[1.02]` lift animations on list rows.
- **Permitted Purposeful Motion:**
  - Drawer/sheet slide & fade (`180ms–220ms cubic-bezier(0.16, 1, 0.3, 1)`).
  - Tactical map radar halo on **active critical threats** and **hardware GPS lock** only.
  - `prefers-reduced-motion: reduce` disables all non-essential transitions and halos (`globals.css`).
- **Mobile Touch Floor:** All primary interactive controls on `< md` viewports maintain `>= 44×44px` hit targets with `>= 8px` spacing.

---

## 8. Ant Design to `shadcn/ui` Migration & Implementation Roadmap

### Actual Installed Baseline
- **Framework:** Next.js `14.2.3`, React `18`, Tailwind CSS `3.4.1`, `lucide-react`, `vaul`, `@radix-ui/*`.
- **`shadcn/ui` Location:** `apps/web/components.json` (`shadcn@2.4.0`) installs primitives into **`apps/web/components/shadcn/`** (kept distinct from legacy `apps/web/components/ui/` to avoid Windows NTFS case-sensitivity conflicts with `Button.tsx` and `Badge.tsx`). Installed primitives: `badge`, `button`, `dialog`, `drawer`, `input`, `popover`, `scroll-area`, `separator`, `sheet`, `tabs`, `tooltip`.
- **Interim `antdTheme.ts` Rule:** Until all Ant Design routes are migrated, keep `apps/web/lib/antdTheme.ts` synced to `#F7F5F0`, `#FFFFFF`, `#EFECE6`, `#E4DFD5`, `#09090B`, `#C81E1E`, and `Plus Jakarta Sans` + `Hind Siliguri` + `Noto Sans Bengali`. Never nest AntD `Card` boxes inside `shadcn` wrappers.

### Phased Rollout Order
| Phase | Scope | Key Goals | Status |
|---|---|---|---|
| **Phase 0–1** | Foundation (`globals.css`, `tailwind.config.ts`, `layout.tsx`, `shadcn/`, `antdTheme.ts`) + **Live Threat Map (`/`)** | Full-bleed `Google Streets` map, floating `Navbar`, top-right Search + Utility alignment, collapsible hairline feed, bottom-right GPS + restrained `SOS 999`, `360px` Vaul bottom sheet + single SOS dock trigger | **Implemented** |
| **Phase 2** | **Incident Discovery (`/feed` & `/reports/[id]`)** | Warm-stone `#F7F5F0` surfaces, hairline telemetry strip, open `#EFECE6` filter tray, borderless hairline feed stream & war room dossier; remove gradients/`animate-ping`; retire `feedTheme.ts` & AntD on `/feed` | **Next** |
| **Phase 3** | **Hazard Filing (`/report`)** | Consolidate 6 boxed `slate-*` cards into 2 clean `#FFFFFF` sheets on `#F7F5F0` with hairline step dividers, pill category tray, sticky mobile submit CTA (`#C81E1E` solid), and zero gradients | Planned |
| **Phase 4** | **Safe Shelters & Routing (`/safe-zones` & `/routes`)** | Borderless sticky `rounded-2xl` maps (no outer frame box), hairline-divided shelter directory & route alternatives, `@/components/shadcn` tabs/inputs/dialogs replacing AntD | Planned |
| **Phase 5** | **Geofence Alerts & Citizen Identity (`/alerts` & `/profile`)** | Open builder sheet + hairline zone/incident lists, AntD `Popconfirm`/`Progress`/`Segmented`/`Alert` replaced with `@/components/shadcn` & Tailwind | Planned |
| **Phase 6** | **Admin Moderation & Ops (`/admin`, `/login`, `/dev-test`, `/health`)** | Typographic `1px` hairline telemetry strips (zero KPI boxes), open hairline triage/user/audit tables, `@/components/shadcn/dialog` modals, clean up AntD `ConfigProvider` & `AntdRegistry` once 0 AntD imports remain | Planned |
