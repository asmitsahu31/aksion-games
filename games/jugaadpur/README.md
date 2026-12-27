# Jugaadpur

*Sheher apna, rule bhi apna.* A 3D open world crime comedy set in a made-up Indian city. It runs in the browser, with no install and no build step.

- 14 story missions with two endings, 15 side missions, 4 jobs you can repeat
- Aman Rathod as the hero and 60 named people, each modelled from the creator's own character sheets, who all stand somewhere in the city and talk
- Hand-to-hand fights with punches, slaps, kicks, grabs, throws, blocks and dodges, 14 named combos and a move list in the pause menu
- Spoken lines for all 61 named people, plus street and fight shouts, each with its own voice
- Landscape or portrait, picked at the first start and changed any time on the main menu or in Settings
- 18 vehicles, traffic, police with five beacons, day and night, rain, cows, a train, boats, shops, radio, golden chappals and stunt jumps
- Touch, keyboard and mouse. The game saves by itself in the browser

## Run it

Serve the folder with any static web server and open `index.html`, for example `python3 -m http.server` and then `http://localhost:8000`. Opening the file directly does not work, because browsers block modules and models from `file://`.

## Controls

| | Touch | Keyboard and mouse |
|---|---|---|
| Move or steer | left thumb | WASD |
| Look | right thumb | mouse |
| Hit or shoot | pink button | left click |
| Aim, or block in a fight | shield button | right click |
| Slap, in a fight | Thappad button | Q, or hold left click |
| Kick, in a fight | Laat button | R |
| Grab, then hit or throw | Pakad button | E |
| Dodge, in a fight | block and move | Space |
| Run, or nitro in a vehicle | run button | Shift |
| Jump, or handbrake | jump button | Space |
| Get in or out | vehicle button | F |
| Talk, shop, start a mission | gold button | E |
| Map | tap the small map | M |
| Pause | top right | Esc |

## Folders

- `js/` game code: `main` starts it, `story`, `story2` and `sides` hold the missions, `residents` holds the people in the street, `mini` holds the mini games, `moves` and `fight` the combat, `voice` and `barks` the speech
- `assets/` models and textures, `fonts/`, `lib/` three.js

Everybody and everything in Jugaadpur is made up. See `CREDITS.md`.
