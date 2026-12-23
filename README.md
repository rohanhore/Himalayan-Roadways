# Himalayan Roadways V6.2

Drive from Shimla to Kalpa on a 21 km interpretation of the mountain road. The journey has seven legs, from afternoon through night. Open `index.html` in a desktop browser with WebGL 2. The game runs locally with the scenery, engine, horn and two instrumental tracks embedded. Streaming is optional.

## First drive with Pahadi FM

Pick **Blossom road** in the departure menu. Press **J**, choose **Roadways Originals** and click **Tune in**. Choose **Watch the drive**, then press **C** to move into the cabin. The same player moves between the dashboard and the lower right of the screen. Keyboard shortcuts work when the game has focus. Click the scenery after using controls inside a YouTube video.

- **Kufri Swing** and **Sutlej Afterglow** play offline. **My files** plays audio selected from your computer. Press the small minus on the local radio to collapse it.
- **Pahadi FM**, **Highway Classics**, **Punjab Express** and **Night Drive** offer 23 YouTube Art Tracks in total. Select a station, then a starting track. **Truck Wala Music** opens the highway playlist in the player.
- **My playlist** accepts a public or unlisted YouTube or YouTube Music playlist URL with a list ID. The game remembers the selected playlist ID and music level in this browser. Clear the playlist field to forget the link.
- Playback uses the visible YouTube player. Videos, branding, controls and ads can appear. Starting a stream loads YouTube services. Embedding can depend on the song, region, browser and network. If playback is blocked, press **K** or play in the YouTube frame. If unavailable, use **Play offline music**, switch stations or use the separate YouTube Music link. An external tab has its own playback and volume controls.
- The YouTube panel needs a desktop window of at least 820 × 540 CSS pixels, internet and an HTTP or HTTPS page. The offline radio works when opening the file directly. To test streaming before pushing, extract the ZIP and run the following in Terminal from the extracted folder with Python 3 installed.

```sh
python3 _source/preview.py
```

The helper opens the game in your browser, serves only the game page on this computer, and stops with Control+C. No build, domain or API key is needed. GitHub Pages also supplies the required web address.

The short horn briefly lowers the in-game music. The music pauses at stops, on the pause screen and when the tab is hidden. Use **J** to change stations, view the track list, turn the radio off or adjust volume. Tuning in from the paused game resumes driving and enables sound.

## Choose a drive

- **Beat the Clock** starts on your first use of the accelerator or brake. Clear each checkpoint before the countdown expires. A clean overtake earns 2 seconds. Each checkpoint replenishes the clock for the next leg and lets you carry up to 12 spare seconds into it. The actual bonus appears on arrival.
- **Scenic drive** keeps manual steering, traffic, damage and repairs with no countdown. Use the pause menu to start from another stretch.
- **Watch the drive** lets the coach follow the road. Enter or a driving key puts you in control in Scenic drive.

The default departure is Shimla. Pick a later departure for a shorter game. For a quick night run, start at Reckong Peo. The small local time beside the road surface follows distance. The gold stopwatch counts down your racing time.

## Driving

Keep left. Ask the vehicle ahead to move over with H, check the opposite lane and steer right to pass. A signal indicates that the driver is giving you room. Oncoming traffic still has priority. Brake early on gravel. Striped posts mark a gap in the barrier. Rusty rails can give way depending on your speed and impact angle. A fall ends the attempt.

Rockfalls vary with each new departure. Smaller stones shake the coach. A larger slide can block the left lane. Slow down for the warning, let approaching vehicles clear the road and pass on the right. If you stop against a boulder, reverse to give yourself space. A direct hit costs the same as a vehicle collision.

| Event | Beat the Clock | Bus condition |
| --- | --- | --- |
| Clean overtake | Gain 2 seconds | Unchanged |
| Vehicle collision | Lose 3 seconds | Lose 10 HP |
| Roadside contact | Lose 3 seconds | Lose 5 HP |
| Checkpoint repair | Lose 10 seconds | Restore to 100 HP |

One sustained impact counts once. At zero HP the bus breaks down. Each intermediate stop opens a dhaba menu. Both modes pause while you decide. The chosen stop adds to journey time and comes off the next leg’s budget in Beat the Clock. Energy falls with distance. Steering gradually becomes up to 9% slower below 25% energy.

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
| Esc / P | Pause and adjust settings |
| F | Toggle mist and sunlight effects in the forest |
| M | Toggle sound |
| J | Open Pahadi FM |
| K | Play or pause the current song |
| [ / ] | Previous or next song |
| R | Retry the current leg |

Keyboard assist helps the wheel settle after turns. Choose **Direct** under **Esc → Steering** to hold your heading when you let go.

## Trip log

Expand **Trip log** on pause, at the dhaba or at the finish after a checkpoint. Leg times include service at the preceding dhaba. The log lists impacts, clean passes and the steering setting at arrival. A retry restores the last checkpoint. When you race from Shimla, this browser keeps the first arrival at each stop across attempts. **Clear saved first arrivals** resets those entries. There is no upload of driving data.

To compare rendering speed, choose **Mist on the ridge** and drive for several seconds, press **F** and drive a little longer. Pause and check the two frame rates in **Trip log**. Forest readings last for this page session, and the graphics mode and camera affect the results. Automatic graphics lowers rendering resolution during sustained slowdowns and restores it when performance recovers. Select High detail for a fixed high resolution.

## Beat the Clock schedule

Each deadline applies to the next stop. A departure mid-leg uses a reduced starting allowance. Watch the drive continues through the stops automatically.

| Leg | Time | Dhaba on arrival |
| --- | --- | --- |
| Shimla to Kufri | 3:25 | Snowview Dhaba |
| Kufri to Narkanda | 3:40 | Apple Valley Café |
| Narkanda to Rampur | 4:35 | Satluj Bhojanalaya |
| Rampur to Jeori | 3:10 | Pahadi Dhaba |
| Jeori to Karcham | 3:45 | Sangam Dhaba |
| Karcham to Reckong Peo | 3:40 | Kinnaur Kitchen |
| Reckong Peo to Kalpa | 2:35 | Final stop |

Try Blossom road, Apple orchards, Cliff tunnel and Rock gallery in the departure selector for a short scenic preview. Choose Kufri approach to try the first dhaba after 120 metres.

## GitHub Pages

Extract the ZIP and copy its contents into the root of the existing local checkout, replacing matching files. Keep the hidden `.git` directory. Check that `index.html` sits beside `README.md` at the root. Review, commit and push in GitHub Desktop. Keep the existing Pages configuration for the same branch and folder.

The [_source](_source/README.md) directory contains the editable project, build instructions and tests. The site serves one playable file. See [credits](CREDITS.txt), [licences](LICENSES.txt) and the [backlog](TODO.md).
