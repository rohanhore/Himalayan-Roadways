# Himalayan Roadways · V4

Drive the Shimla–Kalpa bus through seven stretches of mountain road. This 16.8 km course compresses the journey for a game. The bends, distances, businesses and hazards are fictional.

Try **Free drive** from Shimla first. Press **Enter**, then hold **↑**. Look for Pahadi Dhaba on the left at 366 m. Beyond the first open edge, the climb winds through two switchbacks with views of the valley and river. The light changes as you approach Kalpa.

## Run the full game

Extract the full ZIP and open `index.html` in a desktop browser with WebGL 2. Keep `audio`, `css`, `fonts`, `images` and `js` beside it. You can play offline. The smaller V3-to-V4 ZIP requires the V3 assets.

On a web server the browser prepares new road sections in a background worker. When opened directly from disk the game uses the same terrain generator on the main thread. To test the hosted behavior locally, run `python3 -m http.server 8000 --bind 127.0.0.1` in the game folder and visit [localhost](http://127.0.0.1:8000/). Press Control+C to stop the server. No build step or API key is required.

## Update an existing V3 site with GitHub Desktop

1. Select the existing game repository. Save any local work, fetch the latest changes and pull if needed. Choose **Repository → Show in Finder** on macOS or **Show in Explorer** on Windows.
2. Extract the update ZIP outside the repository. Copy its five top-level items into the existing folder containing `index.html`. They are `index.html`, `README.md`, `CREDITS.txt`, `css` and `js`. Replace the matching V3 items together. Merge any custom code first. The update leaves your music, horn recordings, images, fonts and repository history alone.
3. Open the updated `index.html` and look for **Himalayan Roadways**. In GitHub Desktop, check that you changed the root files and added the new scripts in `js`. Avoid adding an enclosing folder or ZIP.
4. Choose **Commit to main**, then **Push origin**. Keep the existing repository name and Pages settings. Once deployment finishes, reopen the usual link. If you see an old title, reload with Command+Shift+R or Ctrl+Shift+R.

For a fresh install, copy the full archive contents into the publishing folder instead. Keep `index.html` directly in that folder. If setting up Pages for the first time, select that branch and folder in **Settings → Pages**. Only publish audio you have permission to share.

## Drive

| Key | Action |
| --- | --- |
| ← → on the menu | Pick a departure |
| T on the menu | Switch between Express and Free drive |
| Enter, then ↑ | Start, then accelerate |
| Arrows or WASD | Steer, accelerate and brake |
| ↓ or S | Tap to trim speed. Hold to brake harder. Continue holding after a stop to reverse |
| Space | Handbrake |
| H | Ask nearby traffic within 78 m to give way |
| E | Pull in on the left at a marked dhaba at 15 km/h or slower |
| Enter at a dhaba | End the chai break, accelerate and merge right when clear |
| F or Enter at a damaged checkpoint | Repair or keep going |
| C | Cycle between Scenic chase, Driver’s seat, Roof camera and Close chase |
| Hold B | Look behind |
| O, M, V | Open My music, advance the radio or switch it off, mute game audio |
| Esc | Open Settings on the menu, pause and adjust settings during a run, or return |
| P | Pause or resume |
| K, R | Retry the current leg or restart from the selected departure |

Express starts with 148 seconds. Each intermediate checkpoint adds 116 seconds up to a three-minute cap. Clean passes earn time. A vehicle collision costs **10 HP** and a hard guardrail hit costs **5 HP**. Either costs three seconds in Express. Light scrapes slow the bus. At zero HP the bus breaks down. Going over the edge ends the run.

At any of the six intermediate checkpoints a damaged bus can return to full health. Repairs take 10 seconds off the Express clock and add 10 seconds to trip time in both modes. A retry restores checkpoint progress. The clock pauses during a repair decision and at a dhaba. Chai leaves health unchanged.

## Sound and picture

- Choose **Settings** on the menu or press **Esc**. Adjust music, horn and engine independently. Try **Test horn**. The browser remembers volume, graphics, camera and built-in horn choices when storage is available.
- Choose **Horn** before departure to select a recording or load your own clip up to 12 seconds and 8 MB. The horn stays fixed for the trip.
- The radio starts off. Open **My music** with **O** and play a bundled track, select your own files or choose a folder. Files chosen here stay on your device for the session. The game briefly lowers local music when you honk.
- A playlist link containing `list=` opens on YouTube in another tab. Press Play there and switch back to the game. Control that tab’s volume separately. No YouTube video loads inside the game.
- **Automatic** adjusts rendering resolution. Use **High** for sharp scenery or **Low** if motion stutters.

## Customize

- Put songs in `audio/music/` and update `playlist.js` in that folder. Use exact filenames and keep at least one entry.
- Replace hosted horn MP3s in `audio/horns/` under their existing names. Edit horn labels in `js/audio.js` and `js/main.js`. The engine and passing buses use `audio/effects/`. Direct disk playback uses packaged horn and effect copies in `audio/offline.js`. Test replacements through localhost or Pages.
- Edit grades, stops, traffic, braking and damage in `js/drive.js`. Road and cliff geometry live in `js/sections.js`. The valley is in `js/valley.js` and terrain loading and lighting are in `js/world.js`. The background worker uses `js/terrain-worker.js`.
- The Three.js engine, compressed scenery and fonts are bundled locally. Keep `CREDITS.txt` and `LICENSES.txt` with the game.
