# Pahaadi FM music guide

## For your own listening

Open the game and press **J**. Choose **My Cassette** and select your folder or use **Add files**. A folder replaces the current tape. Individual files append to it. You can do this offline. Your music stays on your device and is cleared on reload.

## For a shared game

Place the audio files beside the game in the folders below. Use lowercase names and two digits for each song. The game can use a partial station, so you can start with a single track.

| Source | Path relative to index.html |
| --- | --- |
| Quiet home theme | `music/home/theme.mp3` |
| 91.2 FM · Pahaadi Beats | `music/pahaadi/01.mp3` through `07.mp3` |
| 94.3 FM · Musafir | `music/musafir/01.mp3` through `07.mp3` |
| 98.6 FM · Purani Yaadein | `music/yaadein/01.mp3` through `07.mp3` |

Use MP3 recordings you have permission to distribute. Set the **Title** and **Artist** tags before renaming a song to its number. The current station song is fetched on demand and its tags appear in the tuner. Unvisited numbered slots initially display a track number. Missing slots are skipped. Empty stations switch to **Roadways Originals**. Without a home file, the game plays **Sutlej Afterglow**.

The hosted folders work on GitHub Pages or with the included local HTTP preview. To hear your own tracks in a standalone HTML copy, use My Cassette. The radio downloads only the selected station track at a time. The 21 optional station songs stay outside the HTML.

## Voice and effects

Place your [hourly recordings](rj/README.md) in `rj/hindi/` and `rj/english/` for Meera’s afternoon show or `rj/return/hindi/` and `rj/return/english/` for Tara’s morning show. They load on demand, with no rebuild. The tuning sound in `effects/tune.mp3` is embedded at build time. The ads folder is reserved for later.
