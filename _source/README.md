# Himalayan Roadways V6.5 source

The playable game is in the repository root. Edit the files in this directory to change the game.

## Rebuild locally

Use Node.js 24 and run these commands inside this directory.

```sh
npm ci
npm run build
npm test
```

The first command downloads the build dependencies. The build writes `../index.html`. This file contains all scripts, fonts, scenery and recordings. Open it locally in a recent browser with WebGL 2 and gzip decompression support. The optional YouTube player needs a web origin. Run `python3 preview.py` here to test the release via localhost.

## Check race balance

Run `node test-wars.mjs --balance` inside this directory for a longer sweep of 48 full-route races. The inputs vary the top speed, the gap before a pass and the rockfall plan. The test reports net earnings, defensive moves, lead changes, barricades and the share of distance Star spent at 75 km/h or more. It also checks the rival against nearby traffic for overlaps. This is a reproducible driving test. Human win rates will differ.

## Edit the drive

- `contest.mjs` defines the Sawaari Wars dispatches, braking zone, queues, fare income, service bills, rival driver, roadblock decisions and bus contacts. The constants `fare`, `partCost`, `visitFee` and `preference` control pricing and close arrivals. The format sets the rolling start and the route. All formats use the same Express driving logic. The sixth argument of `Run` takes the result of `entry(format)`.
- `stands.mjs` draws the yellow lane, stop signs, passengers and the rival marker. `wars-ui.mjs` manages route selection, the scoreboard and the ticket summary.
- `test-wars.mjs` covers signals, blocks, counter-passes, oncoming traffic, missed pickups, winning and losing splits, collision damage, service costs and retries. Its driving tests only send steering, throttle, horn, braking and stop decisions.

- `page.html.in`, `style.css` and `app.mjs` contain the menus, input, cameras, sound and jump points.
- `road.mjs` and `drive.mjs` contain the route clock, checkpoints, bidirectional traffic simulation, collisions, direct steering and tour speed profile. In `drive.mjs`, `slideLimit` controls rollover speed and `slideContact` applies a separate jolt to each axle.
- `express.mjs` builds the rival’s panoramic windows, bodywork, roof fans, route displays and lights.
- `vehicle.mjs`, `traffic.mjs` and `cabin.mjs` define the vehicles, oncoming traffic, dashboard and tyre contact.
- `stereo.mjs` manages Pahadi FM. Edit the station names, track IDs and credits in `stations.mjs`. Local files are never uploaded. The only built-in recordings are the two instrumentals and bus effects. YouTube loads only after a song or playlist is chosen for streaming. Separate links can also open YouTube Music.
- `log.mjs` builds per-leg summaries and the in-browser first arrival record. `adaptive.mjs` adjusts automatic resolution.
- `test-stereo.mjs` tests local playback and YouTube events with simulated media players. `test-hills.mjs` checks tree placement, checkpoint timing, steering and resolution controls. Live playback and GPU testing remain separate checks.
- `tunnels.mjs` builds the curved tunnel lining, the exterior rock cut and the open gallery. `season.mjs` draws blossoms, moving petals and orchard fruit.
- `slides.mjs` renders loose shale, rocks, dust, the work site and the striped roadblock. The event plan and impact rules live in `drive.mjs`. The optional fifth argument to the Run constructor fixes a seed for tests.
- `cascade.mjs` builds the waterfall, spray and wet ledges.
- `forest.mjs`, `world.mjs` and `atmosphere.mjs` draw the valley, water, trees, sky, shadows and lighting.
- `roadside.mjs`, `places.mjs` and `mesh.mjs` construct the road, signs, settlements and landmarks.
- `assets/` contains the texture, font and sound files, along with licences. The bus uses one recorded horn.
- `geometry.mjs` checks road coverage and contact geometry. `test.mjs` checks route completion and controls. Run `node pack.mjs --qa` for a local preview with gameplay test buttons in `qa-preview.html`. This leaves the release file untouched.

## Optional terrain regeneration

The packed data is included, so changing the appearance, controls or menus does not require Python. To change the actual curves or terrain, use a separate copy of this source directory and Python with NumPy and SciPy installed. Run the following commands in order.

```sh
python route.py
python landscape.py
python soften.py
python terrace.py
python compact.py
npm run build
npm test
python verify.py
```

Distances are horizontal road metres. The terrain is triangulated with tighter sampling at the road and river. The smoothing pass preserves the road shelf. Run it once per terrain build. The terrace pass flattens the cricket ground and clears the waterfall channel. The generated geometry can vary slightly between scientific library versions. If you move a bridge, tunnel, temple or hairpin, check the matching scenery and camera logic in the JavaScript files.
