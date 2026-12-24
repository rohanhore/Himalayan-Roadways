# Pahaadi FM • RJ Meera

Put the Hindi and English recordings in the matching folders here. The game plays the selected language only. No rebuild or song list is needed. Keep `music` beside the game HTML when copying it elsewhere.

| Filename in each folder | Cue on a full journey |
| --- | --- |
| `1500.mp3` | First movement out of Shimla at 3 PM |
| `1600.mp3` | 4 PM in the forest between Kufri and Narkanda |
| `1700.mp3` | 5 PM on the descent to Rampur |
| `1800.mp3` | 6 PM at Jeori. In manual modes it waits for departure after the stop. |
| `1900.mp3` | 7 PM beyond Karcham |
| `2000.mp3` | 8 PM on the Kalpa climb |
| `arrival.mp3` | On reaching Kalpa at 8:15 PM. An 8 PM clip still playing will finish first. |

The small local clock follows distance. The timed delivery countdown is independent. In Watch the Drive the bus travels through Jeori without stopping. Later starts and short races skip the hours the player never drives through. Retrying a leg replays each cue when you reach it again. Earlier hours stay behind you. Music plays at half volume under the voice, with additional brief changes for the horn and tunnels. A fresh game starts a fresh schedule. Kufri practice and failed drives have no Kalpa farewell.

On the overnight Scenic Drive from Kalpa to Shimla, the radio plays music and skips all seven afternoon and arrival cues.

## Check a recording

1. Open the game and press **J**. Choose Hindi or English under **RJ Meera**.
2. Open **Check announcements**, select the hour or Arrival, and click **Listen**. Confirm that the language and time match.
3. To try recordings before copying them into the game folder, choose **Load MP3s** and select one or more files for that language. They stay local and override matching clips until you reload. Switch language to load the other set.

If your browser restricts local file access, use the file picker or run `python3 _source/preview.py` from the game folder. For GitHub Pages, upload both language folders with their exact case and names.

Leave the music out of the voice recordings. The tuner lowers the music while Meera speaks. An empty or unreadable slot is skipped. There is no fallback to the former checkpoint commentary.
