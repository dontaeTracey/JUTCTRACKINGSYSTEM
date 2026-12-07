# JUTC Bus Tracker

A real-time bus tracking and journey planning web app for the Kingston Metropolitan Area, built as a group project for Software Implementation (CIT4001) at the University of Technology, Jamaica.

Riders plan a trip between two stops, watch buses move along the actual roads, see arrival estimates and get notified when their bus is close. Drivers share their bus's GPS position from a phone. Administrators manage stops, routes, buses and service alerts.

**[Live app](https://jutc.vercel.app)** · **[Always-on demo (no login needed)](https://dontaetracey.github.io/JUTCTRACKINGSYSTEM/)** · [User manual (PDF)](manuals/JUTC%20User%20Manual.pdf)

![Journey planner](docs/screenshots/journey-planner.png)

| Live bus map | On a phone |
| --- | --- |
| ![Bus map with a route drawn along the roads](docs/screenshots/bus-map.png) | ![Mobile map view with bottom tab bar](docs/screenshots/mobile-map.png) |

> Academic project, not affiliated with the Jamaica Urban Transit Company. Route and fleet numbers are modelled on real JUTC corridors but are illustrative, not official service information.

## Features

**Riders**
- Journey planner: pick two stops and see every direct route between them, in either direction
- Map of Kingston with each route drawn along the real road network and every bus's position
- Arrivals board with per-stop estimates that refresh every 5 seconds and include delays from service alerts
- "Notify me" alerts when a chosen bus is within 1 km of your stop or running late
- Service alerts for delays, route changes and disruptions

**Drivers**
- Share live GPS position from a phone every 5 seconds
- Simulate a drive along the route for demonstrations away from a bus
- Start, stop and flag delays for assigned buses

**Administrators**
- Create, edit and delete stops, numbered routes (22, 21A, 900...) and buses
- Assign buses to drivers by name or email
- Publish and remove service alerts for one route or the whole network

## Tech stack

| Area | Tools |
| --- | --- |
| Front end | HTML, CSS, vanilla JavaScript (ES modules), [Vite](https://vite.dev) |
| Maps | [Leaflet](https://leafletjs.com), [OpenStreetMap](https://www.openstreetmap.org) tiles, [OSRM](https://project-osrm.org) road routing |
| Back end | [Supabase](https://supabase.com): PostgreSQL, Auth, row level security, SQL functions |
| Testing | Node's built-in test runner with jsdom (75 tests) |
| Hosting | Vercel (live app), GitHub Pages (demo), GitHub Actions (CI) |

## How it works

```mermaid
flowchart LR
    Driver["Driver page<br/>(phone GPS)"] -- "share_bus_location()" --> DB[("Supabase<br/>PostgreSQL + Auth")]
    Admin["Admin page"] -- "stops, routes, alerts" --> DB
    DB -- "routes, buses,<br/>live positions" --> Rider["Rider page"]
    OSRM["OSRM router"] -- "road geometry" --> Rider
    Rider --> Map["Leaflet map,<br/>arrivals, alerts"]
```

- **Live positions.** A driver's phone sends its position every 5 seconds through a database function that looks up the driver's route and stamps the time on the server, so drivers can only move their own bus. Riders read a view that only returns positions from the last minute, so a bus whose driver loses signal falls back to its simulated position automatically.
- **Simulated fleet.** Buses without a live driver move along their route at an average of 30 km/h. Each bus's position is calculated from its saved start time, so every rider sees the same bus in the same place without anyone publishing updates.
- **Arrival estimates.** Distance to the stop (haversine formula along the route) divided by average speed, plus any delay from active service alerts.
- **Roads, not straight lines.** On first load the map asks OSRM for the road path between each pair of stops and caches it in the browser. If OSRM is unreachable, routes fall back to straight lines.
- **Security.** Row level security means anyone can read stops, routes and alerts, but only administrators can change them and drivers can only operate their assigned buses. Route edits run in a single database transaction, so a route is either fully saved or unchanged.

Database setup and migration notes are in [docs/database.md](docs/database.md).

## Run it locally

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
git clone https://github.com/dontaeTracey/JUTCTRACKINGSYSTEM.git
cd JUTCTRACKINGSYSTEM
npm install
```

**Demo mode (no database needed).** Everything runs in your browser with sample data, and the driver and admin pages have one-click demo logins:

```bash
npm run dev:demo
```

**Full mode with Supabase.** Create a Supabase project, run `supabase/schema.sql` in its SQL editor, then copy `.env.example` to `.env` and fill in your project URL and anon key:

```bash
npm run dev
```

**Tests and build**

```bash
npm test             # 75 unit and UI tests
npm run build        # production build into dist/
npm run build:demo   # browser-only demo build
```

## Project structure

```
├── index.html, driver.html, admin.html   Rider, driver and admin pages
├── JS/
│   ├── home.js, planner.js, arrivals.js  Journey planner, route search, arrivals board
│   ├── map.js, roads.js                  Leaflet map and OSRM road geometry
│   ├── simulation.js, fleet.js           Simulated buses and fleet state
│   ├── route-sharing.js, driver.js       Live GPS sharing and driver console
│   ├── admin.js, management.js           Admin tools
│   ├── data.js, supabase.js              Data layer (Supabase or local demo store)
│   └── demo-store.js, sample-data.js     Browser-only demo backend
├── STYLES/style.css                      Mobile-first styles
├── supabase/                             Schema, migrations and security rules
├── tests/                                Node test runner suites
└── manuals/                              User manual
```

## Team

Group 4, Software Implementation (CIT4001), University of Technology, Jamaica, 2026:
Tia Dinald, Dontae Tracey, Cavaun Ketto, Joshua Wint, Keno Coke and Danielle-Amanda Hibbert.

The team wrote the requirements, system design and user manual and ran the user testing together. Code contributions from the commit history:

- **Dontae Tracey**: moved the app onto Supabase and wrote the database schema, row level security rules and migrations; built the journey planner, Leaflet map with road-following routes (OSRM), arrivals board and arrival estimates, Notify me alerts, live driver location sharing and the admin tools, with tests for each
- **MooCalf**: simulated bus fleet and per-bus driver controls, the browser-only demo mode, the Vite build setup, driver privacy rules and much of the UI test suite
- **Tia Dinald**: initial page structure and home page design

## Testing

- **75 automated tests** (Node's test runner with jsdom) cover the journey planner, arrival estimates, bus movement, notifications, access rules and full passenger, driver and admin workflows. They run on every push through GitHub Actions.
- **Manual tests** confirmed that a real phone's GPS moves the bus on the rider's map, and that anonymous users are refused when they try to change data in the live database.
- **User testing:** five people tried the app and rated ease of use 4.6 out of 5. All five found the bus tracking very easy to understand.

## What I'd add next

- Arrival estimates based on road distance and historical speeds instead of straight-line distance
- Push notifications that work when the page is closed (service worker)
- Trip planning with transfers between routes
