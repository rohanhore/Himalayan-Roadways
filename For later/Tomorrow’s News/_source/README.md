# Himalayan Roadways V8.4 source

The playable game is in the repository root. `about.mjs` builds the story list from the route buttons and opens the same briefing pages. Disabled entries have no story or launch action. Edit the files in this directory to change the game.

## Rebuild locally

Use Node.js 24 and run these commands inside this directory.

```sh
npm ci
npm run build
npm test
```

The first command downloads the build dependencies. Run `python3 verify.py` to validate the release assets. The build writes `../index.html`. This file contains all scripts, fonts, scenery, sound effects and the home theme. Keep `../music/tracks/` and `../places/` alongside the page for on-demand media. Use `npm run offline` followed by `python3 verify.py --offline` for a single-file edition with all 14 built-in tracks and the photo gallery embedded. Open it locally in a recent browser with WebGL 2 and gzip decompression support. Hourly voice recordings are optional and load separately. My Music also works offline. Run `python3 preview.py` here to test the release via localhost.

## Tomorrow’s News

For a quick look at the opening alone, run `node pack-prologue.mjs` in this directory. It writes `../Tomorrows-News-Prologue.html` and does not use the saved investigation.

Every morning uses `prologue.mjs` for pacing, controls and sound, `kalpa-scene.mjs` for camera and movement, `kalpa-stand.mjs` and `kalpa-cast.mjs` for models, and `kalpa-print.mjs` for the two ink states. Both builds embed the PA and station sounds. The WebGL renderer is shared. The prologue does not update the road simulation or advance the saved morning. Run `node pack.mjs --qa` for a private preview with a film clock in `window.filmQA`. The release omits preview controls.

The homeward mystery uses the existing scenery from Kalpa to Karcham. `news-case.mjs` owns the facts, questions, timeline, actions and endings. `news.mjs` controls the desk, choices and drive prompts. `news-world.mjs` positions the people, vehicles, fruit, barriers and lamps. `passage.mjs` renders the timed road and its moving doors. `monday.mjs` generates the prompts and intervention conditions. `dispatch.mjs` animates the register on every Monday and on Tuesday after a rescue. The slip opens between reading and boarding. The next scene resumes at the same bench.

Use `node test-news.mjs` after building to check the question sequence, answer sets, signal replies, rescue and escape endings, real braking distances and all six gate layouts. Game progress is stored separately under `hr.tomorrow.edition.3`.

## A glimpse of Himachal

`places.json` pairs each photograph with a view rendered from the road at the indicated distance. `about.mjs` assigns thumbnail sources on the first About visit and opens a comparison on tap. The source and licence links are also in [places/CREDITS.txt](../places/CREDITS.txt). Keep the metadata with the JPEGs. The WebP files are in-game images.

## Morning Errands and Pahaadi FM

- `errands.mjs` defines jobs, budgets, condition loss, stars, the two bonus offers and speed breaker locations. Deadlines use elapsed driving and service seconds. Ratings combine condition and punctuality. The punctuality component decays linearly from full credit at the deadline to zero after an additional 38% of the original time allowance.
- `errand-world.mjs` adds speed breakers and four rows of stalls only during Morning Errands. `errand-ui.mjs` draws the live load, checkpoint feedback and final review. `drive.mjs` saves a copy of each checkpoint before any optional service.
- `node test-errands.mjs` checks damage, grading, retry, service charges and both a smooth and a fast simulated drive. These are reproducible runs on one traffic seed.
- `songs.json` groups fourteen instrumentals by shift and gives the lead instrument and raga for each piece. `pack.mjs` writes a path or embeds each recording based on the build, and `stereo.mjs` sets the order, route openers and track labels. Local files use temporary browser URLs and stay on the player’s device.

- `cautions.mjs` reads the same surface and speed breaker limits used by the damage model. It only provides speed coaching in Morning Errands. Landslide warnings take priority and include lane guidance.
- `boards.mjs` refreshes bilingual roadside signs and stands in place. `stereo.mjs` saves the language and RJ preferences independently. Changing the language keeps the current journey’s playlist.

## Return drive and loading scene

- `touch.mjs` tracks independent pointers for steering and pedals. `brief.mjs` and `app.mjs` share the direction and starting point with Watch the Drive. Calling `Run.take()` keeps the current trip.
- `hill-gardens.mjs` locates flower clusters and tea rows on the triangulated surface. `terrace.py` carves the channels under both small crossings. `tributary.mjs` adds the decks, rails, rocks, stream and foam. If the alignment changes, update the spatial bins for planting and regenerate the affected terrain.
- `journey.mjs` defines both itineraries, stop order, morning clock and departure options. Distance always grows from the selected starting terminus. Use `run.u` for terrain samples and `run.s` for trip distance. For the return leg, `run.u` is 21000 minus `run.s`.
- `world.mjs` prepares the second terrain on the first homeward departure and switches the active scene. `return-life.mjs` animates the ropeway and roadside activity. `atmosphere.mjs` controls the light from before dawn through noon.
- `morning-road.mjs` reads the new return terrain profile. `morning-places.mjs` builds the Luhri bridge, farms, mill, nursery and camp. The `night` flag and `overnight/` directory select this terrain for compatibility. `returnTime()` controls the light and radio independently of the terrain name.
- `riverside.mjs` builds the crop beds, market and Twin Falls. `morning-life.mjs` animates kayaks, cyclists and market deliveries. The `deliveries` list in `morning-road.mjs` sets the four market locations. Rendering, traffic and collision checks share those locations. `tunnels.mjs` closes each mountain portal against the surrounding ground.
- `stations.mjs` schedules hourly broadcasts on both drives. `stereo.mjs` requests `1200.mp3` at 20,220 m on the final approach to Shimla and looks in `music/rj/return/<language>/`. If cue names change, update `preview.py` as well.
- `loading.mjs` embeds two rendered 3D game views at build time. Its animation and reduced-motion rules are in `style.css`.
- `node test-return.mjs` checks all 40 return starts and retries, verifies the market blockage and drives all seven legs using simulated controls. `node geometry.mjs --overnight` checks road coverage and tyre contact. `node test-tours.mjs` checks all 77 departure options, takeover, analog steering, market clearances and landslide placement. All run as part of `npm test`.

## Check race balance

Run `node test-wars.mjs --balance` for 18 scripted races covering three formats, three pickup strategies and two route seeds. The test reports reputation, passengers collected on the road, disruption counts, traffic overlaps and the percentage of moving distance above 50 km/h. Human win rates will differ.

## Driving effects and road incidents

- `speed.mjs` sets the field of view and wind level. `app.mjs` controls camera position and saves the Speed effect setting. `driving.css` handles the moving compass strip. `drive.mjs` applies speed-dependent resistance and tracks repeated horn calls in an eight-second window.
- `mud.mjs` defines the route intervals, resistance and target speeds. `wash.mjs` shades the road surface and emits spray from the rear tyres. Travel distances always increase from the starting town. The return terrain mesh uses the opposite coordinate direction.
- `drive.mjs` selects five fixed groups and up to two extras per full challenge. `test-driving.mjs` checks every surveyed site, both routes, retries, approach speeds, mud and clearance from other hazards.
- `driving.mjs` holds the shared speeds for ride comfort, the oncoming horn response, the braking calculation for an approaching coach and the pace over rubble. `drive.mjs` handles lane priority and the player’s warning. `contest.mjs` scores Star’s own actions.
- `cuts.mjs` records cross sections at the selected sites in metres along the two journeys. The side is relative to the terrain. `rockslide.mjs` interpolates elevations during descent, then applies bounce and lateral runout. `slides.mjs` retains the separate Karcham sequence, equipment and roadblocks.
- `node test-driving.mjs` checks matched passes with and without the horn, late requests, repeated taps, both routes, approaching vehicles, queue release, 500 seeded departures, the warning sequence and scoring for both buses.

## Edit the drive

- `contest.mjs` defines the Sawaari Wars dispatches, braking zone, queues, fare income, service bills, rival driver, roadblock decisions and bus contacts. The constants `fare`, `partCost`, `visitFee` and `preference` control pricing and close arrivals. The format sets the rolling start and the route. All formats use the same Express driving logic. The sixth argument of `Run` takes the result of `entry(format)`.
- `stands.mjs` draws the yellow lane, stop signs, passengers and the rival marker. `wars-ui.mjs` manages route selection, the scoreboard and the ticket summary.
- `test-wars.mjs` covers signals, blocks, counter-passes, oncoming traffic, missed pickups, winning and losing splits, collision damage, service costs and retries. Its driving tests only send steering, throttle, horn, braking and stop decisions.

- `page.html.in`, `brief.mjs`, `style.css` and `app.mjs` contain the menus, input, cameras, sound and jump points.
- `road.mjs` and `drive.mjs` contain the route clock, checkpoints, bidirectional traffic simulation, collisions, 18% curve assistance and tour speed profile. In `drive.mjs`, `slideLimit` controls rollover speed and `slideContact` applies a separate jolt to each axle.
- `express.mjs` builds the rival’s panoramic windows, bodywork, roof fans, route displays and lights.
- `vehicle.mjs`, `traffic.mjs` and `cabin.mjs` define the vehicles, oncoming traffic, dashboard and tyre contact.
- `stereo.mjs` controls Pahaadi FM, volume, announcements and local playback. `stations.mjs` reads tags, interprets filenames and locates route cues. See [the music guide](../music/README.md). Hourly RJ clips load from the selected language directory as needed. Rebuild only when changing source code or embedded assets such as the tuning sound.
- `log.mjs` builds per-leg summaries and the in-browser first arrival record. `adaptive.mjs` adjusts automatic resolution.
- `test-stereo.mjs` checks ID3 parsing, Unicode, local folder loading, audio controls, RJ cues and missing tracks with a simulated media player. `test-hills.mjs` checks tree placement, checkpoint timing, steering and resolution controls. Live playback and GPU testing remain separate checks.
- `tunnels.mjs` builds the curved tunnel lining, the exterior rock cut and the open gallery. `season.mjs` draws blossoms, moving petals and orchard fruit.
- `slides.mjs` renders loose shale, rocks, dust, the work site and the striped roadblock. The event plan and impact rules live in `drive.mjs`. The optional fifth argument to the Run constructor fixes a seed for tests.
- `cascade.mjs` builds the waterfall, spray and wet ledges.
- `forest.mjs`, `world.mjs` and `atmosphere.mjs` draw the valley, water, trees, sky, shadows and lighting.
- `roadside.mjs`, `places.mjs` and `mesh.mjs` construct the road, signs, settlements and landmarks.
- `assets/` contains the texture, font and sound files, along with licences. The bus uses one recorded horn.
- `geometry.mjs` checks road coverage, contact geometry and visibility of roadside pickups. `test.mjs` checks route completion and controls. Run `node pack.mjs --qa` for a local preview with gameplay test buttons in `qa-preview.html`. This leaves the release file untouched.

## Optional terrain regeneration

The packed data is included, so changing the appearance, controls or menus does not require Python. To change the actual curves or terrain, use a separate copy of this source directory and Python with NumPy and SciPy installed. Run the following commands in order.

```sh
python route.py
python landscape.py
python soften.py
python terrace.py
python compact.py
python alternate.py
npm run build
npm test
python verify.py
```

The optional `alternate.py` step regenerates only the return terrain in `overnight/` using the morning profile of `route.py`. It can also run independently. Distances are horizontal road metres. The terrain is triangulated with tighter sampling at the road and river. The smoothing pass preserves the road shelf. Run it once per terrain build. The terrace pass flattens the cricket ground and clears the waterfall channel. The generated geometry can vary slightly between scientific library versions. If you move a bridge, tunnel, temple or hairpin, check the matching scenery and camera logic in the JavaScript files.

The in-drive player uses player.css and stereo.mjs. The ten-band display reads the current position in each FM recording. The cached levels in meters.json ship with the source. If the recordings change, refresh the cache with `python3 meters.py` (FFmpeg and NumPy), then build normally. Local tracks and RJ clips use a playback indicator. No audio processing runs in the driving loop.
