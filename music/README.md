# Pahaadi FM music guide

## Pahaadi FM

The game includes eight instrumentals. Select a song in the scrolling track list or leave the station playing. The first song changes with the direction of travel.

| Track | Featured sound |
| --- | --- |
| Dhoop Ke Sikke | Santoor · afternoon opener |
| Kufri Ki Chaal | Returning instrumental |
| Chitthi Pahaadon Se | Sarod |
| Ek Chai Aur | Tabla |
| Bhor Ki Seeti | Bansuri · morning opener |
| Teen Mod Baaki | Sitar |
| Sutlej Ke Us Paar | Returning instrumental · default home theme |
| Ghar Ki Aakhri Batti | Sarangi |

Hourly announcements work with Pahaadi FM and local tracks. Music continues at normal speed and fades down to 12% of its selected level when the recording starts. The engine also quiets down. Set the RJ selector to **Off** to skip both the announcement and its volume change. This keeps your music playing. Missing recordings are skipped.

## For your own listening

Open the game and press **J**. Choose **My Music** and select your folder or use **Add files**. A folder replaces the current queue. Individual files append to it. You can do this offline. Your music stays on your device and is cleared on reload.

Files are sorted by folder and filename. The player reads title and artist tags and uses the filename if they are missing. An untagged file named `Singer - Song.mp3` shows both names. If your browser cannot select a folder, choose **Add files** and select multiple tracks.

## For a shared game

The three optional stations are under **More stations**. Place the audio files beside the game in the folders below. Use lowercase names and two digits for each song. The game can use a partial station, so you can start with a single track.

| Source | Path relative to index.html |
| --- | --- |
| Quiet home theme | `music/home/theme.mp3` |
| 91.2 FM · Pahaadi Beats | `music/pahaadi/01.mp3` through `07.mp3` |
| 94.3 FM · Musafir | `music/musafir/01.mp3` through `07.mp3` |
| 98.6 FM · Purani Yaadein | `music/yaadein/01.mp3` through `07.mp3` |

Use MP3 recordings you have permission to distribute. Set the **Title** and **Artist** tags before renaming a song to its number. The current station song is fetched on demand and its tags appear in the tuner. Unvisited numbered slots initially display a track number. Missing slots are skipped. Empty stations switch to **Pahaadi FM**. Without a home file, the game plays **Sutlej Ke Us Paar**.

The hosted folders work on GitHub Pages or with the included local HTTP preview. To hear your own tracks in a standalone HTML copy, use My Music. The radio downloads only the selected station track at a time. The 21 optional station songs stay outside the HTML.

## Voice and effects

Place your [hourly recordings](rj/README.md) in `rj/hindi/` and `rj/english/` for Meera’s afternoon show or `rj/return/hindi/` and `rj/return/english/` for Tara’s morning show. They load on demand, with no rebuild. The tuning sound in `effects/tune.mp3` is embedded at build time. The ads folder is reserved for later.
