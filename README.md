# Himalayan Roadways V6.8

Open `index.html` in a desktop browser with WebGL 2. Choose a mode to read its story, objective, driving guide and rules. Each direction covers 21 km in seven legs. The two roads are artistic interpretations of the same mountain corridor.

## A night on the road to Shimla

Choose **Scenic Drive → Kalpa → Shimla**. Leave **Depart from** set to **Kalpa** for the full run. For a shorter drive, start at **Karcham bridge** for the lights, **Night market** for the apple stalls or **Dawn lookout** for the change from blue mist to sunlight. The bus starts in Scenic Chase. Press **C** once for the driver’s seat or twice for Valley View.

The overnight road has its own bends, gradients and river course. Expect lighter traffic in the small hours and more movement near town in the morning. Watch for the automatic headlights, ropeway cabins, late chai stalls and blossom-covered approach to Shimla. There is no countdown. The local clock advances with distance, so you can take your time.

| Checkpoint | In-game time |
| --- | --- |
| Kalpa | 11:40 PM |
| Reckong Peo | 12:25 AM |
| Karcham | 1:20 AM |
| Jeori | 2:15 AM |
| Rampur | 3:15 AM |
| Narkanda | 4:35 AM |
| Kufri | 5:25 AM |
| Shimla | 6:15 AM |

Press **Esc** and choose **Drive from here** to jump to another point in the same direction. **R** retries your current leg. For Beat the Clock, Sawaari Wars and Watch the Drive the destination stays Kalpa on the full route.

Both terrain sets travel in the HTML file. The overnight scene is prepared the first time you choose it. If you are updating an existing site, replace `index.html` and keep your own `music/` folder, including any Meera recordings.

## Pahaadi FM

Press **J** or use the radio icon. **My Cassette → Choose folder** loads a local collection, including subfolders. **Add files** appends individual tracks. The files stay on the device. Choose them again after a reload. The radio remembers the volume, shuffle, RJ setting and last public station when browser storage is available.

The player reads the title and artist tags embedded in each track. The artist may be a band, composer or performer, depending on how the file was tagged. For untagged songs, use `Artist - Title.mp3` or `01 Artist - Title.mp3`. A plain filename supplies just the title. MP3 is the simplest option. Other audio formats depend on the browser.

The radio starts after the first click or keypress. The home page plays at a lower volume. Choose Hindi, English or Off for RJ Meera. Add the optional voice files to the folders below to hear hourly broadcasts on the journey. While Meera speaks, the music plays at half the selected volume. The horn lowers the music briefly. Retrying a leg lets its broadcasts play again when you reach their cues. The overnight trip plays your music without the afternoon or Kalpa arrival clips. Tunnels briefly weaken reception. Set **RJ Meera** to Off to hear just the music. **Radio off** silences both. **M** mutes all game audio.

The two built-in instrumentals work offline. For a quick sound check, open **J → Check announcements**, select a time and choose **Listen**. You can also use **Load MP3s** to audition one language’s files from your device for this session. See [the music guide](music/README.md) for the three seven-song station folders and the optional home theme. No outside music service or account is required.

### Add your recordings

Copy each set into its matching folder beside `index.html`. Keep the filenames lowercase and exact. No rebuild is required.

| Folder | Files |
| --- | --- |
| `music/rj/hindi/` | `1500.mp3`, `1600.mp3`, `1700.mp3`, `1800.mp3`, `1900.mp3`, `2000.mp3`, `arrival.mp3` |
| `music/rj/english/` | Same seven names |

[The radio schedule](music/rj/README.md) explains short routes, stops and retries. The game skips missing announcements. This package leaves both sets of recordings for you to supply.

## Sawaari Wars

For three generations, your family has run this service. The new Sultaj Star Express has local mafia backing and most of your old regulars. Win them back. Press **V** on the home page, choose a route and select **Start race**.

| Key | Express route | Distance | Star’s initial lead | Starting reputation, you / Star |
| --- | --- | --- | --- | --- |
| 1 | Kufri practice | 400 m | 20 m | 30 / 35 |
| 2 | Three-stop sprint through Kufri, Rampur and Kalpa | 1.57 km | 24 m | 30 / 45 |
| 3 | Full route from Shimla to Kalpa | 21 km | 40 m | 30 / 60 |

Practice and the sprint use rolling starts. On the full route, your bus starts from rest. Star usually cruises at 50–70 km/h. It slows at bends, in traffic and at stops. Watch its indicators and leave room to pull back in. When Star falls behind, its crew can block the left side. Check for oncoming traffic before passing the striped barrier on the right.

**Board at the stands.** Slow to 12 km/h or less in the last 42 metres of yellow left lane. A lead of more than one second improves your share. When arrivals are close, most riders choose the new coach. Until you rebuild your reputation, Star can still take the larger share when you arrive first. Arriving more than 16 or 30 seconds late reduces your share again. Miss the stand and the entire queue boards Star.

**Choose your roadside pickups.** Offers appear up to 192 m ahead. When someone waves, press **P** or tap the offer. Your bus pulls over, brakes and opens the doors. Brake manually to cancel the approach. Star can overtake while you stop. Riders with bags are usually a safer bet. A planted rider can start a disturbance before the next stand, costing 30 seconds. The game runs those seconds at 5× speed. Practice has no planted passengers.

**Protect your reputation.** More reputation wins. Cash breaks a tie. Both operators start with ₹2,000. The scoreboard credits each boarded passenger immediately. The final account includes those credits once.

| Event | Cash | Reputation | Bus condition |
| --- | --- | --- | --- |
| Stand passenger | +₹100 | +5 | Unchanged |
| Roadside passenger | +₹150 | +5 | Unchanged |
| Collision | Unchanged | −5 | −10 HP |
| Roadside scrape | Unchanged | −2 | −5 HP |
| Above 45 km/h on gravel or 35 km/h on loose rocks | Unchanged | −3 per rough patch | Rollover above 45 km/h on a landslide |
| Workshop visit | −₹300 and −₹20 per missing HP | Unchanged | Restore to 100 HP |

**Keep your lead.** Star gets its head start only once. At subsequent departures, the difference in your arrival times carries forward. Subtract the time you spend at the dhaba and add any time Star spends repairing. Arrive 12 seconds early, take a 10-second repair and you still leave 2 seconds ahead. Reading the menu is free.

## Other drives

- **Beat the Clock** opens in the driver’s seat. Deliver the crates of apples before Kalpa market closes. The clock starts with your first accelerator or brake input.
- **Scenic Drive** opens in Scenic Chase. Press **C** twice for a cinematic Valley View. Traffic, damage and repairs stay active with no deadline.
- **Watch the Drive** lets the driver handle the route. Press Enter or a driving key to take over.

The default outward departure is Shimla. Pick a later departure for a shorter game. For a quick climb to Kalpa at night, start at Reckong Peo. The small local time beside the road surface follows distance. The coral stopwatch counts down your racing time.

## Driving

Keep left. Press H to sound the horn and ask the vehicle ahead to make room, check the opposite lane and steer right to pass. A signal indicates that the driver is giving you room. Oncoming traffic still has priority. Brake early on gravel. Striped posts mark a gap in the barrier. Rusty rails can give way depending on your speed and impact angle. A fall ends the attempt.

Rockfalls vary with each new departure. In every manual mode, slow to **45 km/h or less** before hitting loose rock. Crossing faster rolls the bus onto its side and ends the attempt. At lower speeds, the front and rear axles kick separately. A major slide also blocks the left lane. Let approaching vehicles clear the road and pass on the right. If you stop against a boulder, reverse to give yourself space. A direct hit costs the same as a vehicle collision.

| Event | Beat the Clock | Bus condition |
| --- | --- | --- |
| Clean overtake | Gain 2 seconds | Unchanged |
| Vehicle collision | Lose 3 seconds | Lose 10 HP |
| Roadside contact | Lose 3 seconds | Lose 5 HP |
| Checkpoint repair | Lose 10 seconds | Restore to 100 HP |

One sustained impact counts once. At zero HP the bus breaks down. Each intermediate stop opens a dhaba menu. The game pauses while you decide. The chosen stop adds to journey time and comes off the next leg’s budget in Beat the Clock. Energy falls with distance. Steering gradually becomes up to 9% slower below 25% energy.

| Stop | Cost | Effect |
| --- | --- | --- |
| Enter · Continue | Free | Keep current energy and health |
| T · Chai | 5 s | Add 35 energy points |
| F · Local meal | 12 s | Restore full energy |
| E · Repair | 10 s | Restore bus health |
| B · Meal and repair | 18 s | Restore both |

R retries the leg from the previous checkpoint with the same rockfall plan. It restores the state before your service decision and lets you choose again. Reloading the page clears the run.

| Key | Action |
| --- | --- |
| ↑ / W | Accelerate |
| ↓ / S | Brake, then hold to reverse |
| ← → / A D | Steer |
| Space | Handbrake |
| H | Short horn and request to pass |
| C | Cycle four cameras |
| B | Hold to look back |
| Esc | Pause or resume. Click outside the pause panel to resume. |
| P | Board a roadside group in Sawaari Wars |
| F | Toggle mist and sunlight effects in the forest |
| M | Toggle sound |
| J | Open Pahaadi FM |
| K | Play or pause the current song |
| [ / ] | Previous or next song |
| − / + | Lower or raise the radio volume |
| R | Retry the current leg |

A light steering assist supplies 18% of the turning needed to follow the road. You control the lane, speed and the rest of the turn. Slow down before hairpins and use short steering inputs.

## Trip log

Expand **Trip log** on pause, at the dhaba or at the finish after a checkpoint. Leg times include service at the preceding dhaba. The log lists impacts, clean passes and whether the driver or the tour was in control. A retry restores the last checkpoint. When you play Beat the Clock from Shimla, this browser keeps the first arrival at each stop across attempts. **Clear saved first arrivals** resets those entries. There is no upload of driving data.

To compare rendering speed, choose **Mist on the ridge** and drive for several seconds, press **F** and drive a little longer. Pause and check the two frame rates in **Trip log**. Forest readings last for this page session, and the graphics mode and camera affect the results. Automatic graphics lowers rendering resolution during sustained slowdowns and restores it when performance recovers. Select High detail for a fixed high resolution.

## Beat the Clock schedule

The seven legs allow 21 minutes in total before bonuses and penalties. Each deadline applies to the next stop. Spare time above 10 seconds expires at the checkpoint. A departure mid-leg uses a reduced starting allowance. Watch the drive continues through the stops automatically.

| Leg | Time | Dhaba on arrival |
| --- | --- | --- |
| Shimla to Kufri | 2:50 | Snowview Dhaba |
| Kufri to Narkanda | 3:00 | Apple Valley Café |
| Narkanda to Rampur | 3:50 | Satluj Bhojanalaya |
| Rampur to Jeori | 3:00 | Pahadi Dhaba |
| Jeori to Karcham | 3:05 | Sangam Dhaba |
| Karcham to Reckong Peo | 3:00 | Kinnaur Kitchen |
| Reckong Peo to Kalpa | 2:15 | Final stop |

Try Blossom road, Apple orchards, Cliff tunnel and Rock gallery in the departure selector for a short scenic preview. Choose Kufri approach to try the first dhaba after 120 metres.

## GitHub Pages

Keep `index.html` and `music/` together at the root of the folder served by Pages. For a local preview with hosted songs, run `python3 _source/preview.py` from the extracted directory. Adding songs to the station folders requires no rebuild. The playable HTML already includes the driving scenes, effects and two original tracks.

See the [source guide](_source/README.md), [credits](CREDITS.txt), [licences](LICENSES.txt) and [backlog](TODO.md).
