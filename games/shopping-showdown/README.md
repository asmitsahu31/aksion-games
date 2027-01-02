# Shopping Showdown: The Price Master

A 3D shopping simulator and price-memory game for the browser. Walk a stocked shop, remember what things cost, then guess the prices when the tags go blank.

**Play:** https://asmitsahu31.github.io/aksion-games/games/shopping-showdown/

## Run it

No build step. The game is plain JavaScript modules.

```
# game only (solo, local multiplayer, direct online rooms)
python -m http.server 8000          # from this folder, then open http://localhost:8000

# game plus authoritative online server (Node 18 or newer)
cd server
npm install
npm start                           # http://localhost:8787, set PORT to change it

# rule and fairness tests
node --test tests/core.test.mjs
```

## What is in it

- **Shops:** supermarket, 14 themed shops, and a mall with a basement car park, three floors, working escalators and lift, food court and directories
- **Products:** 2,119 products in 29 sections, 131 modelled shapes, original printed packaging
- **People:** 22 playable characters with recolourable clothes, hair and skin, expressions and accessories. Shoppers browse, compare, chat, push trolleys, bring children and step out of your way. Cashiers, guard, help desk and manager
- **Trolleys:** 11 types and 12 extra paints, steering, collisions, rolling wheels, visible contents
- **Solo:** free shopping, memory, speed, mystery product, basket, budget, endless, 12-stage career, practice
- **Skill modes:** discount detective, fake sale detective, product authenticity, blind shopping, audio memory, shopping under pressure, checkout simulator with five billing challenges
- **Multiplayer:** 2 to 6 on one device, teams, shopping races, online rooms with codes, random matchmaking, spectators, knockout tournaments for up to 16
- **Meta:** store manager with trading days, 8 seasonal events, reward boxes with published odds, 172 cards, ranks, daily and weekly tasks, 30 achievements, statistics, replays

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Walk, run | W A S D, Shift | Left side of the screen |
| Look | Mouse | Right side of the screen |
| Interact or inspect | E or click | Red button, or tap a product |
| Take a product | F or right click | Hand button |
| Drop or put back | G | Arrow button |
| Push or park the trolley | Q | Trolley button |
| First or third person | C | Camera button |
| Full screen | V | Corner button, top right |
| Bag, pause | Tab, Esc | Top right |

Keys can be changed in Settings. Gamepads work.

## Online play

The same `Room` class (`js/core/room.js`) decides everything in both setups. Clients send guesses, never scores.

1. **Direct mode (default).** Browsers connect to the host's browser over WebRTC, introduced by the free PeerJS broker. Nothing to deploy. The host's browser is the authority, so a host who opens developer tools could look at prices. Some mobile networks block direct connections.
2. **Server mode.** Deploy this folder to any Node host and run `server/server.mjs`. Prices then stay on the server, strict networks work, and the public room list appears. Opening the game from that server uses it automatically. To point another copy at it, add `?server=wss://your-host/ws` to the address or set `window.SHOWDOWN_SERVER`.

Prices are reshuffled with a secret for every match, so neither the source code nor an earlier match gives answers away. During the memory phase players do receive the prices, because the tags have to show them.

## Folders

```
index.html, css/          page and styles
js/core/                  rules shared with the server: products, scoring, match, room, quiz
js/world/                 3D: shapes, labels, shops, mall, people, trolleys, events, renderer
js/game/                  player, shoppers, HUD, modes, checkout, input
js/ui/                    menus, question screens, creator, store editor, online lobby, settings
js/net/net.js             direct and server connections
js/save.js, js/audio.js   progress and synthesised sound
server/                   Node WebSocket server
assets/people/            converted character models and motion capture
vendor/                   Three.js and PeerJS
tests/                    rule tests
```

Add a product in `js/core/products.js`, a shape in `js/world/shapes.js`, a shop in `SHOPS` (`js/world/store.js`) or a festival in `EVENTS` (`js/world/seasons.js`).

## Known limits

- Progress and leaderboards live in one browser. A worldwide board needs a database.
- Shop interiors load when you walk through a mall door. They are not one continuous space.
- Restroom and storage doors are scenery.
- Outfit cut, face and hairstyle come with the chosen person. Colours and accessories are free to mix.
- Replays step through each question, with everyone's guesses. They do not replay movement.
- Written in plain JavaScript with Three.js instead of React and TypeScript, so it runs from any static host without a build.

## Credits

People and motion capture: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), MIT licence. Engine: Three.js, MIT. Connections: PeerJS, MIT. Typefaces: Baloo 2 and Mukta by Ek Type, OFL. All brands and products are invented.
