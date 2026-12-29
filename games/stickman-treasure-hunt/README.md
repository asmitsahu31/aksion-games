# Stickman Treasure Hunt: The Ultimate Adventure

A funny treasure hunting game in one browser page, with a mission game in 2D and a semi open world in 3D. No install and no build step.

- **Two versions to pick from at the start:** Version 1 is the first 2D game, with its 12 jungle maps just as they were. Version 2 is the big one with new tools, voices and regions. Each keeps its own progress
- **2D adventure:** 89 maps so far, all of the Jungle, the Desert, Snow and Ice, the Forest, the City, the Ocean, the Mountains and the Special Adventures, with side quests, choice scenes, puzzles and bosses
- **3D adventure:** six islands to walk, climb, swim, glide and ride across. The Jungle has 12 missions and 12 side quests. The Desert has 11 missions, 11 side quests, 3 bosses and a camel called Humphrey. Snow and Ice has 11 missions, 11 side quests, 3 bosses and a dog sled. The Forest has 11 missions, 11 side quests, 3 bosses and a deer called Douglas. The City has 11 missions, 11 side quests, 3 bosses and a rickshaw to drive. The Ocean has 11 missions, 11 side quests, 3 bosses, a whole sea to dive in and a turtle called Tilda to ride
- Aman as the hero, and his friends Ishu, Kukku and Guguli. Play as any of them from the start, and swap to a rested friend in the middle of a 2D mission when Aman is tired
- Rope, pickaxe, sword, bow and more, each found on a different map
- Spoken lines for everybody, with an off switch in Settings
- Landscape or portrait, picked at the start and changed any time in Settings
- Endless run, boss rush, puzzle, treasure and time trial modes, a museum, a shop and achievements
- Touch, keyboard and mouse. The game saves by itself in the browser

The world map shows 108 places in 9 regions. The ones that are not built yet are marked as coming soon.

## Run it

Serve the folder with any static web server and open `index.html`, for example `python3 -m http.server` and then `http://localhost:8000`. Opening the file directly does not work, because browsers block modules from `file://`.

## Controls

| | Touch | Keyboard and mouse |
|---|---|---|
| Move | left thumb | WASD or arrow keys |
| Look, in 3D | right thumb | mouse |
| Jump | green arrow | Space |
| Attack | red button | J or left click |
| Bow or slingshot | blue button | K or right click |
| Swap bow and slingshot | swap button | N |
| Talk, open, use | button that appears | E |
| Dig | dig button | F |
| Map | map button | M |
| Swap to a friend, in 2D | face button, top left | T |
| Bag | bag button | I or Tab |
| Pause | top right | Esc |

## Folders

- `js/core/` drawing, sound, voices, saves and characters, `js/data/` people, maps, items and quests
- `v1/` the first version of the 2D game, `js/switch.js` changes between the two
- `js/two/` the 2D game, `js/three/` the 3D game, `js/ui/` the opening and the menus
- `assets/` characters, voices and fonts, `lib/` three.js

See `CREDITS.md` for who made what.
