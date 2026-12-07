# Database setup and maintenance

The live app stores its data in [Supabase](https://supabase.com) (PostgreSQL with Auth). Everything in this folder's SQL files runs in the Supabase SQL editor.

## New project

1. Create a Supabase project.
2. Run `supabase/schema.sql` once in the SQL editor. It creates every table, view, function and row level security rule, plus sample stops, routes and buses.
3. Copy `.env.example` to `.env` and add the project URL and anon key from **Project Settings > API**.
4. Create administrator and driver logins under **Authentication** (enable **Auto Confirm User**).

`schema.sql` is for empty databases only. Do not rerun it against a database that already has data.

## Updating an existing database

Each update script is safe to run more than once. Run the ones your database is missing:

| Script | Adds |
| --- | --- |
| `update-route-numbers.sql` | Route numbers (22, 21A, 900...) and fleet numbers for buses |
| `update-bus-simulation.sql` | Automatic fleet simulation, and starts the current fleet |
| `update-stop-management.sql` | Safe stop editing that parks buses on affected routes |
| `update-driver-privacy.sql` | Name-or-email driver assignment with private contact details |
| `update-admin-access.sql` | Restricts data changes to administrators (for databases from an older schema) |
| `add-driver-tracking.sql` | Route-based live location sharing and the `add_driver` helper |

## Assign a driver to a route

After creating the driver's login, run:

```sql
select add_driver('driver@example.com', 'Half-Way Tree to Papine');
```

Run it again with a different route to reassign the driver. The helper is available to database operators only, not to browser clients. Individual fleet buses can also be assigned from the admin page using the driver's name or email.

## Security model

**Who can change data.** Supabase row level security rules mean anyone can read stops, routes, alerts and bus locations, but only administrator accounts in `user_roles` or the compatible `admins` table can change management data. Fleet drivers can operate only their assigned buses. Drivers listed in `drivers` can share a location for their own route only. The rules are enforced by the database, so they can't be bypassed from the browser. Route changes are saved by a single database function (`jutc_save_route`), so a route is either fully saved or left unchanged.

**Driver assignments.** Administrators enter an existing driver's email or name (from the account's `full_name`, `name` or `display_name` profile field). Names must match exactly, ignoring capitalization and surrounding spaces; use email when names are duplicated. The database resolves the account internally and returns only the bus ID, driver name and email to management. Contact details are administrator-only, and accounts can read only their own raw role/assignment records. Existing databases need `supabase/update-driver-privacy.sql`; fresh installations already include it.

## Behaviour details

**Live buses.** While a driver is sharing, their page sends the bus's position and direction to the database every 5 seconds through `share_bus_location()`. The function works out the driver's route and stamps the time itself, so a driver can only move their own bus. The planner reads `live_bus_locations`, which only returns positions from the last minute, so a bus whose driver stopped or lost signal goes back to the simulation on its own. A shared position is matched to the nearest point on the route line to work out the next stop and the arrival estimate.

**Simulated buses.** Each running fleet bus moves from its first stop to its last and back at an average speed of 30 km/h. Its position comes from its saved engine start time and progress, so it keeps moving without a driver page publishing updates. Driver Stop/Start commands save the shared state for everyone. Stopped buses remain parked and have no arrival estimate. Phone GPS feeds remain separate and expire after a minute without updates.

**Road lines.** When the map opens, it asks the OSRM routing service for the roads between each pair of stops and redraws each route along them. The answer is saved in the browser, so each route is only fetched once. Simulated buses, including a driver's Simulate a drive, move along those roads. The bus's timing still comes from the straight-line distance between stops, so on a winding stretch it moves a little faster than 30 km/h. If OSRM can't be reached, routes are drawn as straight lines between stops.

**Notify me.** Every 5 seconds, with the arrival estimates, the page checks how far the watched bus is from the chosen stop. At 1 km or less, or when the bus or route is delayed, it shows the alert and sends one browser notification. Changing the route or stop, or the bus leaving the route, stops the watch.
