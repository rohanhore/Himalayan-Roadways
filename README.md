# Himalayan Roadways

Drive from Shimla to Kalpa on a 21 km interpretation of the mountain road. The journey has seven legs, from afternoon through night. Open `index.html` in a desktop browser with WebGL 2. The game runs locally with the scenery, engine and horn embedded.

## Choose a drive

- **Beat the time** starts on your first use of the accelerator or brake. Clear each checkpoint before the countdown expires. A clean overtake earns 2 seconds. Each checkpoint replenishes the clock for the next leg and lets you carry roughly 45 spare seconds into it. The actual bonus appears on arrival.
- **Scenic drive** keeps manual steering, traffic, damage and repairs with no countdown. Use the pause menu to start from another stretch.
- **Watch the drive** lets the coach follow the road. Enter or a driving key puts you in control in Scenic drive.

The default departure is Shimla. Pick a later departure for a shorter game. For a quick night run, start at Reckong Peo. The small local time beside the road surface follows distance. The gold stopwatch counts down your racing time.

## Driving

Keep left. Ask the vehicle ahead to move over with H, check the opposite lane and steer right to pass. A signal indicates that the driver is giving you room. Oncoming traffic still has priority. Cue the brakes early on gravel and look for striped posts marking gaps in the barrier. A fall ends the attempt.

| Event | Beat the time | Bus condition |
| --- | --- | --- |
| Clean overtake | Gain 2 seconds | Unchanged |
| Vehicle collision | Lose 3 seconds | Lose 10 HP |
| Roadside contact | Lose 3 seconds | Lose 5 HP |
| Checkpoint repair | Lose 10 seconds | Restore to 100 HP |

One sustained impact counts once. At zero HP the bus breaks down. When you reach a checkpoint with damage, press E for repairs or Enter to keep going. The clock waits while you decide. A repair also adds 10 seconds to journey time. R restarts the current leg from the last checkpoint in this session. Reloading the page clears the run.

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
| T | Pull in once at Jeori dhaba, in the left lane below 15 km/h |
| E / Enter | Repair or continue at a checkpoint |
| R | Retry the current leg |

Keyboard assist helps the wheel settle after turns. Choose **Direct** under **Esc → Steering** to hold your heading when you let go. The existing music controls still accept local files or open a playlist in a separate tab.

## GitHub Pages

Extract the ZIP and copy its contents into the root of the existing local checkout, replacing matching files. Keep the hidden `.git` directory. Check that `index.html` sits beside `README.md` at the root. Review, commit and push in GitHub Desktop. Keep the existing Pages configuration for the same branch and folder.

The [_source](_source/README.md) directory contains the editable project, build instructions and tests. The site serves one playable file. See [credits](CREDITS.txt), [licences](LICENSES.txt) and the [backlog](TODO.md).
