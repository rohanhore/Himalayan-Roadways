# Pahaadi FM • Hourly broadcasts

Put the Hindi and English recordings in the matching folders here. The game plays the selected language only. No rebuild or song list is needed. Keep `music` beside the game HTML when copying it elsewhere.

## Shimla to Kalpa • RJ Mira

Use `music/rj/mira/hindi/` and `music/rj/mira/english/`.

| Filename in each folder | Cue on a full journey |
| --- | --- |
| `1500.mp3` | First movement out of Shimla at 3 PM |
| `1600.mp3` | 4 PM in the forest between Kufri and Narkanda |
| `1700.mp3` | 5 PM on the descent to Rampur |
| `1800.mp3` | 6 PM at Jeori. In manual modes it waits for departure after the stop. |
| `1900.mp3` | 7 PM beyond Karcham |
| `2000.mp3` | 8 PM on the Kalpa climb |

The small local clock follows distance. The timed delivery countdown is independent. In Watch the Drive the bus travels through Jeori without stopping. Later starts and short races skip the hours the player never drives through. Retrying a leg replays each cue when you reach it again. Earlier hours stay behind you. Music plays at 12% of the selected volume under the voice, with additional brief changes for the horn and tunnels. A fresh game starts a fresh schedule. The 8 PM hour is the final broadcast. Arriving in Kalpa at 8:15 PM adds no extra clip.

## Kalpa to Shimla • RJ Tara

Use `music/rj/tara/hindi/` and `music/rj/tara/english/`. Keep the leading zeroes. The game chooses the direction automatically. See the [script prompt and scene notes](Pahaadi-FM-Itineraries.txt).

| Filename | Game time | Cue |
| --- | --- | --- |
| `0500.mp3` | 5 AM | Leaving Kalpa’s moonlit shops |
| `0600.mp3` | 6 AM | Chai stop above the river, after the ropeway |
| `0700.mp3` | 7 AM | Valley of flowers before Taranda |
| `0800.mp3` | 8 AM | Fruit exchange ahead, before the river mill |
| `0900.mp3` | 9 AM | Apple market beyond Rampur |
| `1000.mp3` | 10 AM | Luhri crossing towards the flower stalls |
| `1100.mp3` | 11 AM | Sunni. In manual modes the cue waits for departure. |
| `1200.mp3` | Noon | Blossom lane, 780 m before Shimla |

The bus leaves Kalpa at 4:45 AM. The first 15 game minutes have no announcement. Tara signs off while the bus is still on the road. The 12:15 PM arrival adds no extra announcement. Skipped sections stay silent. Starting exactly on a scheduled time plays that link when the bus moves. Retrying a leg enables its links again. The preview selector only changes which file you hear in the tuner.

## Check a recording

1. Open the game and press **J**. Choose Hindi or English under **Radio & road signs** and enable **RJ announcements**.
2. Open **Check announcements**, select the route and time, and click **Listen**. Confirm that the language and time match.
3. To try recordings before copying them into the game folder, choose **Load MP3s** and select one or more files for that language. They stay local and override matching clips until you reload. Switch language to load the other set.

If your browser restricts local file access, use the file picker or run `python3 _source/preview.py` from the game folder. For GitHub Pages, upload both language folders with their exact case and names.

Leave the music out of the voice recordings. The tuner lowers the music while either host speaks. Switch off **RJ announcements** to keep music playing at its normal level. An empty or unreadable slot is skipped. There is no fallback to the former checkpoint commentary.
