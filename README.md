# GHAT III • Hill Express

Drive a bus on a fictional 16.8 km version of the road from Shimla to Kalpa. Grades, distances, businesses and hazards are designed for gameplay. This is a desktop-first WebGL 2 game with touch controls.

## Start here

Extract the entire ZIP. Open `index.html` in a modern browser. Keep the folders beside the HTML file. YouTube needs an internet connection and an HTTP or HTTPS web address.

For a local web test on a Mac, open Terminal in the extracted folder and run `python3 -m http.server 8000 --bind 127.0.0.1`. Open [localhost](http://127.0.0.1:8000/) in a browser. Press Control+C in Terminal to stop the server.

## Publish on GitHub Pages

1. In a dedicated game repository, upload the **contents** of the extracted folder. Keep `index.html` at the root next to `audio`, `css`, `fonts`, `images` and `js`. Commit the changes. If updating an existing version, replace its game files together.
2. Under **Settings → Pages**, choose **Deploy from a branch**, select the branch containing the files and **/(root)**, then save. Skip this step if the repository already publishes from that folder.
3. Use GitHub’s **Visit site** link to test the game. Reload with Command+Shift+R after an update if the browser still shows an older build.

No bundler, service key or custom domain is required. Treat a standard public Pages deployment as public. Keep private music files and personal playlists out of the repository.

## Drive

| Control | Action |
| --- | --- |
| Left or right on the menu | Choose where to start |
| T on the menu | Switch between Express and Free drive |
| Enter, then ↑ | Start, then accelerate |
| Arrows or WASD | Steer, accelerate, brake and hold down to reverse |
| Space | Handbrake |
| H | Honk to ask traffic within 78 m to give way |
| E | Pull in at a marked dhaba at 15 km/h or slower on the left |
| Enter at the dhaba | End the chai break. Accelerate and merge right when clear |
| F at a damaged checkpoint | Restore full health for 10 seconds |
| Enter at a damaged checkpoint | Continue with current health |
| C / hold B | Cycle cameras / look behind |
| O / M / V | Open stereo / next local track or off / mute game sounds |
| P / Esc | Pause or resume / return to menu from pause |
| K / R | Retry this leg / restart from the selected departure |

The first dhaba is about 370 metres from Shimla. Look for the yellow parking lines on the left. The clock stops during a chai break or a repair decision. A chai break leaves bus health unchanged.

Express runs start with 148 seconds. Each intermediate checkpoint adds up to 116 seconds, capped at three minutes. Clean passes earn time. A vehicle collision takes 20 health points and a hard barrier strike takes 10. Each costs three seconds in Express. Light scrapes slow the bus. At zero health the bus breaks down. Open edges can end the run even at full health.

Each of the six intermediate checkpoints offers repairs when the bus is damaged. A repair takes 10 seconds off the Express clock and adds 10 seconds to your recorded trip time in both modes. A retry restores the saved checkpoint. If you previously skipped repairs you can reconsider on retry. Free drive has no countdown.

## Choose the sound

- On the home screen open **Horn**. Select a sound to preview it, or choose an audio clip up to 12 seconds and 8 MB. The horn stays fixed until you return to the menu. Built-in choices are remembered on this browser if storage is available.
- The radio starts off. Open **My music** or press **O**. Click a track or select songs or a folder from your computer. Personal files stay in the current browser session. The horn temporarily lowers the music.
- On a desktop web page paste a public, embeddable YouTube playlist link containing `list=`. Click **Load**, press Play in the visible player, then **Return to game** to restore keyboard focus. YouTube starts at low volume when its player API is available. Use the player's controls to adjust its sound. The game mute control is separate. Click ✕ to disconnect.
- The side player needs a window at least 935 × 475 CSS pixels. On smaller screens or when opened directly from disk, use **Open on YouTube**. Private playlists, disabled embedding, content restrictions and network filtering can prevent playback. The playlist is only connected after you choose Load. YouTube handles playback under its own [terms](https://www.youtube.com/t/terms) and [privacy policy](https://policies.google.com/privacy).

## Edit the game

- `audio/music/` contains the MP3s and an editable `playlist.js`. Add files and update the list with exact filenames. Keep at least one track. Only publish music you have permission to share.
- `audio/horns/` holds four horn clips. Replace an MP3 under its current name to change a hosted horn. Use a short clip. The menu labels live in `js/audio.js` and `js/main.js`.
- `audio/effects/` contains the engine and passing-bus tracks. The direct-from-disk version uses a packaged copy of the original horns and effects in `audio/offline.js` because browsers restrict local file access. Test replacements through localhost or GitHub Pages.
- `js/drive.js` controls the grades, stops, damage and traffic. The roadside geometry is in `js/world.js`. Vehicle and cabin geometry, audio, YouTube integration and menu logic are separate files. The 3D engine is bundled in `js/three.js`.
- `images/textures.js` contains the compressed scenery textures for offline use. Fonts and styles are local. Keep `CREDITS.txt` and `LICENSES.txt` when sharing.
