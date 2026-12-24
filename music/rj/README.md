# Pahaadi FM • Hourly broadcasts

Put the Hindi and English recordings in the matching folders here. The game plays the selected language only. No rebuild or song list is needed. Keep `music` beside the game HTML when copying it elsewhere.

## Shimla to Kalpa • RJ Meera

Use `music/rj/hindi/` and `music/rj/english/`.

| Filename in each folder | Cue on a full journey |
| --- | --- |
| `1500.mp3` | First movement out of Shimla at 3 PM |
| `1600.mp3` | 4 PM in the forest between Kufri and Narkanda |
| `1700.mp3` | 5 PM on the descent to Rampur |
| `1800.mp3` | 6 PM at Jeori. In manual modes it waits for departure after the stop. |
| `1900.mp3` | 7 PM beyond Karcham |
| `2000.mp3` | 8 PM on the Kalpa climb |

The small local clock follows distance. The timed delivery countdown is independent. In Watch the Drive the bus travels through Jeori without stopping. Later starts and short races skip the hours the player never drives through. Retrying a leg replays each cue when you reach it again. Earlier hours stay behind you. Music plays at half volume under the voice, with additional brief changes for the horn and tunnels. A fresh game starts a fresh schedule. The 8 PM hour is the final broadcast. Arriving in Kalpa at 8:15 PM adds no extra clip.

## Kalpa to Shimla • RJ Tara

Use `music/rj/return/hindi/` and `music/rj/return/english/`. Keep the leading zeroes. The game chooses the direction automatically. See the [script prompt and scene notes](Pahaadi-FM-Itineraries.txt).

| Filename | Game time | Cue |
| --- | --- | --- |
| `0500.mp3` | 5 AM | Descending towards Reckong Peo |
| `0600.mp3` | 6 AM | Sunrise on the Karcham approach |
| `0700.mp3` | 7 AM | Taranda gorge towards Jeori |
| `0800.mp3` | 8 AM | River mill ahead, before Rampur |
| `0900.mp3` | 9 AM | Orchards towards Luhri |
| `1000.mp3` | 10 AM | Farms and broad water towards Sunni |
| `1100.mp3` | 11 AM | Forest climb above Sunni |
| `1200.mp3` | Noon | Successful arrival in Shimla and sign-off |

The first half hour is quiet. The noon broadcast is the only arrival clip. Skipped sections stay silent. Starting exactly on a scheduled time plays that link when the bus moves. Retrying a leg enables its links again. The preview selector only changes which file you hear in the tuner.

## Check a recording

1. Open the game and press **J**. Choose Hindi or English beside the host’s name.
2. Open **Check announcements**, select the route and time, and click **Listen**. Confirm that the language and time match.
3. To try recordings before copying them into the game folder, choose **Load MP3s** and select one or more files for that language. They stay local and override matching clips until you reload. Switch language to load the other set.

If your browser restricts local file access, use the file picker or run `python3 _source/preview.py` from the game folder. For GitHub Pages, upload both language folders with their exact case and names.

Leave the music out of the voice recordings. The tuner lowers the music while either host speaks. An empty or unreadable slot is skipped. There is no fallback to the former checkpoint commentary.
