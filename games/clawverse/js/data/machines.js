// Every machine in the city as configuration. Engines in /games read these; the world reads names, levels and costs.
const C = (id, n, lvl, c, col, o) => ({ id, n, lvl, cost: { c }, col, kind: 'claw', grip: 1, claws: 1, drops: 3, time: 25, r: [34, 44], shape: 'mix', floor: 'static', fams: ['PLU', 'FPL', 'ROB', 'HER', 'WPN'], w: null, n0: 16, d: '', ...o });
// w = odds per rarity tier (Common to Secret). They are shown on the machine's info card.
const W1 = [560, 280, 110, 35, 12, 3, 0, 0, 0, 0], W2 = [400, 290, 170, 85, 38, 13, 3, 1, 0, 0], W3 = [180, 260, 250, 160, 90, 42, 13, 4, 1, 0], W4 = [0, 120, 260, 260, 190, 110, 42, 14, 3, 1], W5 = [0, 0, 120, 240, 270, 210, 100, 45, 12, 3];
export const CLAWS = [
  C('begin', 'First Grab', 1, 10, '#5ac46a', { grip: 1.5, drops: 4, fams: ['PLU'], w: W1, shape: 'round', d: 'Strong grip, soft toys, plenty of time. Learn here.' }),
  C('std', 'Classic Claw', 1, 15, '#ff4d5e', { grip: 1.15, w: W1, d: 'The one everybody pictures. Fair grip, mixed toys.' }),
  C('pro', 'Pro Grip', 8, 30, '#2f3a6b', { grip: .82, w: W3, drops: 3, time: 16, d: 'Weak grip and a short clock. Centre it or lose it.' }),
  C('plush', 'Giant Plush', 3, 35, '#ff8fc0', { r: [62, 74], n0: 6, grip: 1.6, big: 1.5, fams: ['PLU', 'FPL'], w: W2, shape: 'round', d: 'Huge toys, huge claw. Weight is the enemy.' }),
  C('mini', 'Mini Toys', 2, 12, '#ffc933', { r: [22, 27], n0: 34, big: .72, w: W1, grip: 1.1, drops: 4, d: 'Tiny claw, tiny prizes. You can catch two at once.' }),
  C('double', 'Double Claw', 5, 28, '#19c7c0', { claws: 2, drops: 2, w: W2, d: 'Two claws on one rail. Line up both.' }),
  C('triple', 'Triple Claw', 10, 45, '#8f6bff', { claws: 3, drops: 2, grip: 1.35, w: W2, big: .8, r: [28, 34], n0: 22, d: 'Three claws, one button.' }),
  C('ufo', 'UFO Catcher', 4, 25, '#7fd6e8', { claw: 'ufo', grip: 1.45, wide: 1.35, w: W2, shape: 'box', d: 'Wide flat arms that nudge boxes toward the edge. Push, do not pinch.' }),
  C('move', 'Moving Claw', 6, 24, '#ff9a1f', { auto: 1, w: W2, d: 'The claw slides by itself. All you have is the button.' }),
  C('rotate', 'Turntable', 7, 26, '#a45bf0', { floor: 'rotate', w: W2, d: 'The prizes swing round on a turntable. Lead your target.' }),
  C('cube', 'Glass Cube', 9, 32, '#bfeaff', { narrow: 170, w: W3, n0: 7, grip: .95, d: 'A slim glass cube. The walls push back.' }),
  C('capsule', 'Capsule Claw', 4, 20, '#ff5fb8', { shape: 'cap', w: W2, r: [30, 32], n0: 22, fams: ['ROB', 'CRE', 'WPN', 'CAR'], hide: 'cap', d: 'Slippery round capsules. You find out later what is inside.' }),
  C('card', 'Card Catcher', 6, 22, '#3a9be8', { shape: 'card', fams: ['CRD'], w: W2, r: [24, 26], n0: 16, grip: 1.1, d: 'Card packs standing on edge. Grab them by the sides.' }),
  C('mystery', 'Mystery Claw', 7, 30, '#4a3a6b', { hide: 'box', w: W3, shape: 'box', fams: null, d: 'Wrapped prizes from every family. Weight is your only clue.' }),
  C('golden', 'Golden Claw', 12, 60, '#e0a21c', { claw: 'gold', w: W4, grip: .95, d: 'A gold-plated claw over a better class of prize.' }),
  C('rainbow', 'Rainbow Claw', 11, 50, '#ff7a5c', { claw: 'rain', w: W3, vm: 6, grip: 1, d: 'Six times the chance of a special variant.' }),
  C('figure', 'Figure Vault', 8, 40, '#c9283e', { shape: 'box', fams: ['ACT', 'HER'], w: W3, r: [28, 32], n0: 12, grip: 1, d: 'Boxed figures. They tip, they lean, they fall.' }),
  C('robot', 'Robot Claw', 5, 24, '#8fa6bd', { fams: ['ROB'], w: W2, weight: 1.2, claw: 'mech', grip: 1.25, d: 'A steel claw for heavy tin prizes.' }),
  C('vehicle', 'Vehicle Claw', 6, 24, '#26409a', { fams: ['CAR', 'VEH'], shape: 'long', w: W2, r: [24, 27], n0: 14, d: 'Long low toys that like to roll away.' }),
  C('legend', 'Legendary Claw', 20, 120, '#ff7a3d', { w: W5, grip: .78, n0: 8, drops: 3, fams: null, claw: 'gold', d: 'Eight prizes. None of them ordinary.' }),
  C('double2', 'Double Decker', 9, 34, '#69b85a', { floor: 'shelf', w: W3, d: 'A shelf of better prizes sits above the pit.' }),
  C('belt', 'Conveyor', 8, 28, '#5b6b8c', { floor: 'belt', w: W2, d: 'The floor never stops moving.' }),
  C('bounce', 'Bouncy Castle', 7, 26, '#ff5a78', { floor: 'bounce', w: W2, shape: 'round', d: 'A springy floor kicks the toys into the air.' }),
  C('heavy', 'Heavyweight', 10, 38, '#5b3a29', { weight: 1.7, grip: 1.75, w: W3, fams: ['TRO', 'TRE', 'SPO'], r: [36, 42], n0: 10, d: 'Trophies and treasure that weigh what they look like.' }),
  C('limited', 'Limited Edition', 5, 40, '#e8589a', { fams: ['EVT'], w: W3, d: 'Only this festival\'s collectibles.' }),
  C('jackpot', 'Jackpot Ball', 14, 80, '#ffc933', { jackpot: 1, w: W4, n0: 11, grip: .95, d: 'One giant golden ball among the toys. Land it for a jackpot.' }),
  C('hidden', 'Trapdoor', 13, 48, '#7a4a2a', { hidden: 1, w: W3, fams: ['TRE', 'TRO', 'WPN', 'CRE'], d: 'Grab the red lever and a second compartment opens.' }),
  C('skill', 'Precision Claw', 11, 36, '#1fa89b', { big: .7, grip: 1.7, w: W3, r: [30, 36], noswing: 1, target: 1, d: 'Iron grip, but it only closes on a bullseye.' }),
  C('versus', 'Versus Claw', 9, 40, '#d9384a', { rival: 1, w: W3, n0: 14, drops: 4, d: 'A CPU rival works the same pit. Most toys wins a bonus.' }),
  C('under', 'The Whisper Claw', 1, 66, '#241a3d', { w: W5, fams: ['TRE', 'CRE', 'WPN', 'TRO'], src: 'secret', grip: .85, n0: 9, dark: 1, drops: 3, d: 'Lit by one candle. Nobody remembers installing it.' })
];
const K = (id, n, lvl, cost, col, w, o = {}) => ({ id, n, lvl, cost, col, w, kind: 'capsule', ...o });
export const CAPS = [
  K('std', 'Standard Capsules', 1, { c: 12 }, '#ff4d5e', [520, 270, 130, 50, 20, 7, 2, 1, 0, 0]),
  K('gold', 'Golden Capsules', 4, { c: 45 }, '#e0a21c', [120, 280, 280, 170, 90, 40, 14, 5, 1, 0]),
  K('rain', 'Rainbow Capsules', 6, { t: 160 }, '#ff7a5c', [250, 280, 220, 130, 70, 32, 12, 5, 1, 0], { vm: 5, d: 'Five times the chance of a variant.' }),
  K('dia', 'Diamond Capsules', 10, { g: 6 }, '#6fd8f2', [0, 0, 260, 310, 230, 130, 45, 19, 5, 1]),
  K('myst', 'Mystery Capsules', 5, { c: 30 }, '#6a4fd0', [380, 240, 160, 100, 60, 34, 15, 8, 2, 1], { d: 'Any family, wide odds.' }),
  K('lucky', 'Super Lucky', 8, { c: 70 }, '#5ac46a', [0, 330, 310, 180, 105, 50, 17, 6, 2, 0], { d: 'Never Common.' }),
  K('legend', 'Legendary Capsules', 18, { g: 18 }, '#ff7a3d', [0, 0, 0, 250, 330, 250, 105, 48, 14, 3]),
  K('secret', 'Secret Capsules', 1, { t: 900 }, '#241a3d', [0, 0, 180, 250, 240, 170, 85, 45, 20, 10], { src: 'secret', d: 'Found underground. Everything it holds is hard to find elsewhere.' }),
  K('fest', 'Festival Capsules', 2, { c: 35 }, '#e8589a', [0, 340, 280, 170, 110, 60, 25, 10, 4, 1], { fams: ['EVT'], d: 'Limited: only this festival\'s collectibles.' })
];
// wheels: segments [label, reward, weight]. Segment size on the wheel equals its true chance.
const seg = (...a) => a.map(([l, r, w, c]) => ({ l, r, w, c }));
export const WHEELS = [
  { id: 'daily', n: 'Daily Lucky Wheel', lvl: 1, cost: {}, daily: 1, col: '#ff4d5e', s: seg(['60 coins', { c: 60 }, 5], ['40 tickets', { t: 40 }, 5], ['2 gems', { g: 2 }, 3], ['120 coins', { c: 120 }, 3], ['Toy', { item: 1 }, 4], ['100 tickets', { t: 100 }, 2], ['6 gems', { g: 6 }, 1], ['Silver key', { key: 'silver' }, 2]) },
  { id: 'small', n: 'Small Prize Wheel', lvl: 1, cost: { c: 15 }, col: '#5ac46a', s: seg(['10 coins', { c: 10 }, 6], ['15 tickets', { t: 15 }, 6], ['30 coins', { c: 30 }, 4], ['Toy', { item: 0 }, 4], ['Nothing', {}, 3], ['40 tickets', { t: 40 }, 3], ['80 coins', { c: 80 }, 1]) },
  { id: 'golden', n: 'Golden Wheel', lvl: 5, cost: { c: 60 }, col: '#e0a21c', s: seg(['40 coins', { c: 40 }, 6], ['60 tickets', { t: 60 }, 5], ['Rare toy', { item: 2 }, 4], ['120 coins', { c: 120 }, 3], ['2 gems', { g: 2 }, 3], ['Gold key', { key: 'gold' }, 1], ['300 coins', { c: 300 }, 1]) },
  { id: 'rainbow', n: 'Rainbow Wheel', lvl: 7, cost: { t: 120 }, col: '#ff7a5c', s: seg(['Variant toy', { item: 1, vm: 40 }, 3], ['100 tickets', { t: 100 }, 5], ['60 coins', { c: 60 }, 5], ['Rare toy', { item: 2 }, 4], ['3 gems', { g: 3 }, 2], ['250 tickets', { t: 250 }, 2], ['Nothing', {}, 2]) },
  { id: 'mystery', n: 'Mystery Wheel', lvl: 6, cost: { c: 45 }, col: '#6a4fd0', hide: 1, s: seg(['A', { c: 20 }, 4], ['B', { item: 2 }, 3], ['C', { t: 90 }, 4], ['D', { c: 150 }, 2], ['E', { key: 'silver' }, 2], ['F', { g: 3 }, 2], ['G', { item: 4 }, 1], ['H', {}, 2]) },
  { id: 'jackpot', n: 'Jackpot Wheel', lvl: 9, cost: { c: 100 }, col: '#c9283e', jack: 1, s: seg(['50 coins', { c: 50 }, 7], ['100 tickets', { t: 100 }, 6], ['Nothing', {}, 5], ['150 coins', { c: 150 }, 4], ['Epic toy', { item: 4 }, 2], ['JACKPOT', { c: 1500, t: 500, g: 10, jackpot: 1 }, 1]) },
  { id: 'tour', n: 'Tournament Wheel', lvl: 4, cost: { medal: 1 }, col: '#26409a', d: 'Costs one win token. You earn a token for every tournament you win.', s: seg(['Trophy', { item: 3, fams: ['TRO'] }, 4], ['300 coins', { c: 300 }, 4], ['8 gems', { g: 8 }, 3], ['400 tickets', { t: 400 }, 3], ['Epic trophy', { item: 4, fams: ['TRO'] }, 2]) },
  { id: 'legend', n: 'Legendary Wheel', lvl: 20, cost: { g: 12 }, col: '#ff7a3d', s: seg(['Epic toy', { item: 4 }, 5], ['400 coins', { c: 400 }, 4], ['Legendary toy', { item: 5 }, 3], ['600 tickets', { t: 600 }, 3], ['Diamond key', { key: 'diamond' }, 2], ['Mythical toy', { item: 7 }, .5]) },
  { id: 'double', n: 'Double Reward Wheel', lvl: 8, cost: { c: 50 }, col: '#19c7c0', dbl: 1, d: 'Bank your prize, or spin again: half the wheel doubles it, half loses it.', s: seg(['x2', { x: 2 }, 5], ['Lose', { x: 0 }, 5]) },
  { id: 'secret', n: 'Secret Wheel', lvl: 1, cost: { t: 666 }, col: '#241a3d', s: seg(['Shadow toy', { item: 3, v: 'x' }, 4], ['13 gems', { g: 13 }, 3], ['Secret key', { key: 'secret' }, 3], ['Nothing', {}, 3], ['Mythical toy', { item: 7 }, 1]) }
];
export const BOXES = [
  { id: 'wood', n: 'Wooden Box', key: 'wood', lvl: 1, col: '#b5763a', n0: 1, w: [450, 300, 150, 65, 24, 8, 2, 1, 0, 0] },
  { id: 'toy', n: 'Toy Box', key: 'wood', lvl: 2, col: '#ff7a5c', n0: 1, fams: ['ACT', 'HER', 'PLU', 'VEH'], w: [400, 310, 170, 80, 28, 9, 2, 1, 0, 0] },
  { id: 'silver', n: 'Silver Box', key: 'silver', lvl: 3, col: '#b9c6d6', n0: 2, w: [150, 300, 280, 160, 70, 28, 9, 3, 0, 0] },
  { id: 'robot', n: 'Robot Box', key: 'silver', lvl: 4, col: '#6fb0c8', n0: 2, fams: ['ROB', 'ARC'], w: [150, 290, 280, 165, 72, 30, 9, 3, 1, 0] },
  { id: 'gold', n: 'Golden Box', key: 'gold', lvl: 6, col: '#e0a21c', n0: 2, w: [0, 160, 320, 260, 150, 75, 25, 8, 2, 0] },
  { id: 'rain', n: 'Rainbow Box', key: 'gold', lvl: 8, col: '#ff5fb8', n0: 2, vm: 8, w: [0, 220, 320, 240, 130, 60, 21, 7, 2, 0] },
  { id: 'dia', n: 'Diamond Box', key: 'diamond', lvl: 12, col: '#6fd8f2', n0: 3, w: [0, 0, 200, 320, 250, 145, 58, 21, 5, 1] },
  { id: 'legend', n: 'Legendary Box', key: 'diamond', lvl: 18, col: '#ff7a3d', n0: 2, w: [0, 0, 0, 210, 340, 280, 112, 45, 11, 2] },
  { id: 'secret', n: 'Secret Box', key: 'secret', lvl: 1, col: '#241a3d', n0: 2, src: 'secret', w: [0, 0, 100, 220, 260, 220, 110, 60, 22, 8] },
  { id: 'fest', n: 'Festival Box', key: 'silver', lvl: 2, col: '#e8589a', n0: 2, fams: ['EVT'], w: [0, 330, 280, 180, 115, 60, 22, 9, 3, 1] }
];
export const KEYS = { wood: ['Wooden key', '#b5763a', { c: 25 }], silver: ['Silver key', '#b9c6d6', { c: 90 }], gold: ['Gold key', '#e0a21c', { c: 260 }], diamond: ['Diamond key', '#6fd8f2', { g: 14 }], secret: ['Secret key', '#8f6bff', null] };
export const PACKS = [
  { id: 'std', n: 'City Pack', cost: { c: 40 }, n0: 4, col: '#3a9be8', w: [430, 290, 150, 75, 35, 14, 4, 2, 0, 0] },
  { id: 'foil', n: 'Foil Pack', cost: { c: 110 }, n0: 4, col: '#c0c8d6', vm: 9, w: [250, 300, 220, 125, 65, 27, 9, 3, 1, 0], lvl: 5, d: 'Foil and holo cards turn up far more often.' },
  { id: 'champ', n: 'Champion Pack', cost: { g: 8 }, n0: 5, col: '#e0a21c', w: [0, 180, 310, 250, 150, 75, 25, 8, 2, 0], lvl: 9 }
];

// Mini-games: m = medal scores [bronze, silver, gold, diamond], tk = tickets at gold.
const G = (id, eng, n, col, cost, m, tk, how, o = {}) => ({ id, eng, n, col, cost: { c: cost }, m, tk, how, kind: 'game', lvl: 1, ...o });
export const GAMES = [
  G('shooter', 'shooter', 'Nova Patrol', '#26315f', 8, [800, 2000, 4500, 9000], 55, 'Slide your finger, or use the arrows, to fly. Your ship fires by itself. BOMB clears the screen. Every wave drops a power-up, and every fifth wave is a boss.'),
  G('brick', 'brick', 'Brick Jam', '#ff7a3d', 8, [600, 1500, 3500, 7000], 50, 'Slide the paddle to keep the ball up. Catch the falling power-ups and clear the wall.'),
  G('maze', 'maze', 'Midnight Mopper', '#2f3a6b', 8, [700, 1600, 3500, 7000], 50, 'Collect every token before the night-shift robots catch you. A bell freezes them for a few seconds.'),
  G('platform', 'platform', 'Rooftop Courier', '#19a59b', 8, [500, 1200, 2600, 5000], 55, 'Run, jump, and jump again in mid-air. Grab coins and reach the flag before the clock runs out.', { lvl: 2 }),
  G('fight', 'fight', 'Knockout Alley', '#c9283e', 12, [400, 1000, 2000, 3500], 60, 'Stick to move and jump. Punch is fast, kick is strong, hold back to block. A full meter gives you a special.', { lvl: 2, vs: 1 }),
  G('pinball', 'pinball', 'Comet Pinball', '#5a2bd0', 10, [8000, 30000, 80000, 200000], 60, 'Tap to launch. Tap the left or right side to flip. Light all three stars for a multiplier.'),
  G('hoops', 'hoops', 'Buzzer Beater', '#ff9a1f', 8, [30, 70, 130, 220], 50, 'Swipe up toward the hoop to shoot. Streaks score more. The last ten seconds count double.'),
  G('football', 'football', 'Penalty Night', '#3f8f55', 8, [300, 700, 1300, 2200], 50, 'Swipe to shoot. Swipe direction aims, curve bends it. The keeper learns your habits.', { lvl: 2 }),
  G('tennis', 'tennis', 'Paddle Club', '#2f7fd6', 10, [300, 700, 1300, 2200], 55, 'Move your paddle to meet the ball. Move it as you hit to add spin. First to seven.', { lvl: 2, vs: 1 }),
  G('hockey', 'hockey', 'Glow Hockey', '#19c7c0', 10, [300, 700, 1300, 2200], 55, 'Drag your mallet. First to seven goals wins.', { vs: 1, p2: 1 }),
  G('bowl', 'bowl', 'Midtown Lanes', '#8a1f3a', 10, [50, 85, 115, 140], 60, 'Set your spot, then swipe up the lane. Curve the swipe to hook the ball.', {}),
  G('moto', 'race', 'Moto Mirage', '#e2493b', 12, [1500, 3000, 5000, 8000], 60, 'Steer through traffic. The throttle is automatic; use nitro on straights.', { lvl: 3, race: { mode: 'survive', veh: 'moto', track: 1 } }),
  G('dungeon', 'dungeon', 'Pixel Depths', '#4a3a2f', 12, [400, 1000, 2200, 4500], 60, 'Move through each room, swing to attack, find the stairs. Potions heal. Deeper floors pay more.', { lvl: 3 }),
  G('zombie', 'zombie', 'Mall After Dark', '#5a7a3a', 12, [500, 1300, 3000, 6000], 60, 'Move with the stick; you throw at the nearest shuffler automatically. Dash to escape. Survive the waves.', { lvl: 3 }),
  G('invaders', 'invaders', 'Saucer Siege', '#2a2357', 8, [600, 1500, 3500, 7000], 50, 'Slide left and right to line up your shots. The rows speed up as they thin out. Hit the red saucer for a double shot.'),
  G('tower', 'tower', 'Snack Bar Defence', '#8fae4a', 12, [500, 1200, 2500, 4500], 60, 'Tap a tile to build. Tap a tower to upgrade. Stop the ants before they reach the cake.', { lvl: 4 }),
  G('match3', 'match3', 'Sugar Swap', '#ff5fb8', 8, [1200, 2800, 5500, 9000], 50, 'Slide a sweet to line up three or more. Four in a row makes a blaster, five makes a star. Chains add time.'),
  G('pairs', 'pairs', 'Double Take', '#8f6bff', 6, [400, 900, 1600, 2600], 45, 'Flip two cards at a time and find the pairs before time runs out. Boards get bigger.'),
  G('rhythm', 'rhythm', 'Beat Street', '#e8589a', 10, [3000, 7000, 12000, 18000], 60, 'Every note you hit plays part of the song. Tap its lane as it crosses the line and keep the combo alive.', { lvl: 2 }),
  G('reaction', 'reaction', 'Quick Light', '#ffb02e', 6, [600, 1200, 2000, 3000], 40, 'Press the pad the moment it lights. Red pads cost you.'),
  G('ring', 'ring', 'Ring Toss', '#d9384a', 6, [60, 130, 220, 340], 45, 'Flick a ring onto the bottles. The gold bottle in the middle is worth the most.'),
  G('balloon', 'balloon', 'Balloon Pop', '#ff8fc0', 6, [250, 550, 950, 1500], 45, 'Tap balloons to throw darts. Matching colours in a row builds a multiplier. Leave the black ones.'),
  G('bottles', 'bottles', 'Slingshot Shelf', '#3f8f55', 6, [200, 450, 800, 1200], 45, 'Pull back and let go. Bottles slide along the shelves. Knock down as many as you can.'),
  G('darts', 'darts', 'Bullseye Booth', '#26409a', 6, [100, 160, 220, 300], 45, 'Your aim drifts. Tap once to hold it steady, again to throw. Nine darts.'),
  G('freethrow', 'hoops', 'Carnival Hoops', '#ff7a3d', 6, [25, 60, 110, 190], 45, 'The rim is a little small and the ball is a little bouncy. It is a carnival.', { small: 1 }),
  G('water', 'water', 'Water Gun Derby', '#2fb0e0', 8, [250, 500, 800, 1100], 50, 'Hold the stream on the moving target to raise your racer. First to the top wins.', { vs: 1 }),
  G('milk', 'milk', 'Milk Bottle Pyramid', '#cfe4ff', 6, [120, 260, 420, 650], 45, 'Three balls. Real weight. Hit low and hit hard to clear the table.'),
  G('duck', 'duck', 'Lucky Ducks', '#ffc933', 6, [150, 320, 560, 850], 45, 'Hook the ducks as they float by. The number underneath is a surprise.'),
  G('pusher', 'pusher', 'Coin Cascade', '#e0a21c', 10, [60, 140, 240, 400], 50, 'Drop coins where they will push the most over the edge. Prizes on the shelf fall too.'),
  G('skee', 'skee', 'Skee-Ball', '#b5763a', 8, [140, 230, 330, 440], 55, 'Swipe up the ramp. Speed picks the ring, angle picks the side. Nine balls.', {}),
  G('mole', 'mole', 'Whack-a-Mole', '#8a5a3a', 6, [800, 1800, 3000, 4500], 45, 'Hit the moles, not the bunnies. Helmets take two hits. They get quicker.'),
  G('hammer', 'hammer', 'Strongman Tower', '#c9283e', 6, [400, 700, 950, 1100], 40, 'Stop the needle in the gold for power, then time the swing. Three tries.'),
  G('hoopmove', 'hoops', 'Runaway Rim', '#a45bf0', 8, [20, 50, 95, 160], 50, 'The hoop does not hold still.', { move: 1, lvl: 2 }),
  G('target', 'target', 'Tin Star Gallery', '#7a4a2a', 6, [300, 700, 1200, 1900], 45, 'Tap the targets as they pop up. Small and gold score most. Six shots, then reload.'),
  G('beanbag', 'beanbag', 'Bean Bag Toss', '#69b85a', 6, [120, 220, 340, 450], 45, 'Swipe to throw. On the board is good, in the hole is better.'),
  G('duckpin', 'bowl', 'Duckpin Alley', '#ff8a5c', 6, [40, 60, 78, 95], 45, 'Small ball, small pins, three rolls a frame.', { duck: 1 }),
  G('spinbottle', 'spinbottle', 'Bottle Spin', '#5b6b8c', 6, [200, 450, 800, 1200], 40, 'Hold to charge, let go to spin. Make the bottle stop on the lit wedge.'),
  G('colour', 'colour', 'Colour Cascade', '#ff5a78', 6, [400, 900, 1700, 2800], 45, 'Match the falling ball to the wheel. Turn the wheel left and right.'),
  G('quickpad', 'reaction', 'Reaction Booth', '#19c7c0', 6, [500, 1000, 1700, 2600], 40, 'Nine pads, one light at a time, and it speeds up.', { pads: 9 }),
  G('fishing', 'fishing', 'Prize Pond', '#2f86b5', 8, [250, 550, 950, 1500], 50, 'Drop the hook, wait for a bite, then keep the marker on the fish to reel it in.'),
  G('reflex', 'reflex', 'Launch Lights', '#26262e', 6, [500, 900, 1400, 1900], 45, 'Wait for green, go, then shift inside the band. Jump the light and you lose the run.', { lvl: 2 }),
  G('precision', 'target', 'Steady Hand', '#2f4bb0', 8, [500, 1000, 1700, 2600], 50, 'Moving bullseyes. The closer to the centre, the bigger the score.', { prec: 1, lvl: 2 }),
  G('tiles', 'tiles', 'Memory Tiles', '#5ac46a', 6, [400, 900, 1600, 2600], 45, 'Watch the pattern. Repeat it. It grows.'),
  G('stroop', 'stroop', 'Say the Colour', '#a45bf0', 6, [400, 900, 1600, 2500], 45, 'Pick the colour of the ink, not the word.'),
  G('archery', 'archery', 'Royal Archery', '#5ab46a', 6, [300, 800, 1600, 3000], 55, 'Pull back like a real bow, follow the dots, and let go. Bullseyes give the arrow back. Mind the wind.'),
  G('bubbles', 'bubbles', 'Bubble Burst', '#7a3fb8', 8, [600, 1800, 4000, 8000], 55, 'Aim, bounce off the walls and match three of a colour. Cut a bunch loose to drop the lot.'),
  G('cannon', 'cannon', 'Cannon Crash', '#ff7a5c', 8, [500, 1300, 2600, 4500], 55, 'Tap where the ball should land. Knock every block off the table. TNT helps.'),
  G('obstacle', 'obstacle', 'Dash Course', '#ff9a1f', 8, [400, 1000, 2000, 3500], 50, 'Jump and slide through the course. It keeps getting faster.', { lvl: 2 }),
  // new in version 2: the Mega Game Zone
  G('cricket', 'cricket', 'Super Over', '#2466d8', 10, [100, 400, 1200, 2500], 60, 'Six balls, two wickets, one target. Swipe as the ball reaches you: your swipe picks the direction, your timing picks the power. Beat the target and a harder over begins.'),
  G('carrom', 'carrom', 'Carrom Club', '#c98a4a', 10, [60,130,230,290], 60, 'Slide the striker, pull back and let go. White is 20, black is 10, the red queen is 50. Sink one and shoot again. First to 160 wins.', { vs: 1, p2: 1 }),
  G('merge', 'merge', 'Fruit Merge', '#ff9a1f', 8, [1000, 4000, 10000, 20000], 55, 'Drop fruit into the box. Two of the same join into a bigger one. Do not let them pile over the line.'),
  G('pool', 'pool', '8-Ball Hall', '#1c9a6c', 10, [75,200,350,425], 60, 'Pull back anywhere to aim, let go to shoot. Sink all your solids or stripes, then the black 8.', { vs: 1, p2: 1 }),
  G('plinko', 'plinko', 'Plinko Drop', '#3a4fd0', 8, [500, 900, 1400, 2100], 50, 'Twelve balls. Tap where to drop. The lit slot pays triple, and it moves, so pick your moment.'),
  G('slice', 'slice', 'Fruit Slice', '#8fd03a', 8, [500, 1200, 2000, 2900], 50, 'Swipe through the fruit. Cut three or more in one swipe for a combo. Never touch a bomb.'),
  G('bumper', 'bumper', 'Bumper Cars', '#ff4d5e', 10, [1000, 2200, 3800, 5500], 55, 'Drive with the stick or your finger. Hit the others fast and square to score. Boost for a smash.'),
  G('dance', 'dance', 'Dance Floor', '#ff5aa8', 10, [3000, 8000, 14000, 20000], 60, 'Arrows rise with the music. Step on the matching pad as each one reaches the top.'),
  G('road', 'road', 'Road Hopper', '#5ac46a', 8, [80, 180, 320, 600], 50, 'Tap to hop forward, swipe to go sideways. Dodge the cars, ride the logs, grab the coins, and keep moving.'),
  G('stack', 'stack', 'Stack Tower', '#a04a9a', 6, [150, 400, 800, 1400], 50, 'Tap to drop each block. Overhangs are cut off. Five perfect drops in a row make it bigger again.'),
  G('knife', 'knife', 'Spinning Target', '#8a5630', 8, [250, 700, 1300, 2200], 50, 'Tap to throw at the spinning log. Hit the apples, miss your other knives. Every fifth stage is a boss.'),
  G('golf', 'golf', 'Pocket Golf', '#3fb562', 10, [250, 420, 560, 720], 55, 'Six holes. Pull back, aim and let go. Fewer strokes score more. Mind the windmill and the ponds.'),
  G('ludo', 'ludo', 'Ludo Night', '#3a86e8', 10, [100,220,420,560], 60, 'Roll a six or a one to bring a token out. Land on a rival to send them home. First to bring both tokens home wins.', { vs: 1, p2: 1 }),
  G('snake', 'snake', 'Garden Snake', '#4a8cf5', 6, [200, 700, 1800, 4000], 50, 'Swipe to turn. Eat fruit to grow, catch the star for a bonus, and do not bite yourself.'),
  G('blocks', 'blocks', 'Block Puzzle', '#4a9bff', 6, [150, 500, 1200, 2500], 50, 'Drag shapes onto the board. Fill a whole row or column to clear it. Clear two at once for much more.'),
  G('piano', 'piano', 'Piano Tiles', '#5a6bff', 8, [400, 1200, 2500, 4500], 50, 'Tap every dark tile, lowest first, and play the tune. It gets faster.'),
  G('punch', 'punch', 'Knockout Punch', '#c0283e', 8, [1500,2500,3400,4200], 50, 'Swipe up as fast as you can, straight at the swinging bag. Five punches, 999 is perfect.'),
  G('light', 'light', 'Jackpot Ring', '#4a2fb8', 8, [200,500,1000,1700], 50, 'Stop the running light on the gold lamp. It gets faster every time. Three misses and you are out.'),
  G('stacker', 'stacker', 'Prize Stacker', '#1f7fa8', 8, [250, 800, 1800, 3500], 50, 'Stop each row on the one below. Row 8 is a minor prize, the top is the major prize.'),
  G('clown', 'clown', 'Clown Knock-down', '#ffc933', 6, [600, 1400, 2500, 4000], 45, 'Tap the pop-up clowns to throw. Gold hats pay most. Hits in a row build a bonus.'),
  // new in version 3: Desi Mela Ground and Neon Lab
  G('kite', 'kite', 'Kite Clash', '#3a9be8', 8, [250,700,1600,3000], 50, 'Drag your kite across a rival string and pull hard. When their string glows red they are pulling harder, so get away. Catch the kites you cut.'),
  G('kabaddi', 'kabaddi', 'Kabaddi Raid', '#ff8a4a', 10, [150,350,600,850], 60, 'Run into their half, touch defenders and get home before your breath runs out. Dash breaks one tackle. Cross the yellow line for a bonus. Six raids.'),
  G('kancha', 'kancha', 'Kancha Ring', '#c98a4a', 6, [200,600,1400,2800], 50, 'Slide your marble, pull back and flick. Knock marbles out of the ring. The gold one pays most.'),
  G('gilli', 'gilli', 'Gilli Danda', '#8fcf70', 6, [900,1500,2100,2700], 50, 'Tap once to flick the gilli up. Tap again when the ring closes to hit it far. Six hits.'),
  G('lagori', 'lagori', 'Lagori Smash', '#d9a866', 10, [200,500,1000,1700], 60, 'Swipe the ball to break the pile of stones. Then carry the stones back, biggest first, while they throw at you.'),
  G('badminton', 'badminton', 'Shuttle Smash', '#22946c', 10, [150,450,850,1020], 55, 'Tap when the ring closes. Swipe up for a lob, down for a smash, left for a drop. First to seven.', { vs: 1 }),
  G('keeper', 'keeper', 'Safe Hands', '#2c4fa0', 8, [150,400,800,1400], 50, 'Move your gloves to the circle before the ball arrives. Gold balls pay most. Three goals and you are out.'),
  G('skate', 'skate', 'Skate Street', '#b06a9a', 8, [300,900,2000,4000], 50, 'Tap to jump, tap again in the air for a trick, and land it. Grind the rails. Each trick before landing pays more.'),
  G('sumo', 'sumo', 'Sumo Push', '#d9a866', 8, [100,300,450,630], 50, 'Push your rival out of the ring. Charge hits hard but takes time to come back. First to three.', { vs: 1, p2: 1 }),
  G('tank', 'tank', 'Tank Yard', '#8a6a4a', 10, [300,900,2000,3500], 55, 'Drive with the stick and fire. Shells aim at the nearest tank and bounce off steel once. Bricks break.'),
  G('duel', 'duel', 'Hoop Duel', '#7a3fd0', 10, [200,450,800,1400], 55, 'One hoop, two players, 45 seconds. Swipe up toward the hoop. Three in a row sets you on fire.', { vs: 1 }),
  G('chess', 'chess', 'Chess Corner', '#a8714a', 8, [40,120,350,450], 60, 'Full chess rules. Tap a piece, then a marked square. Easy, Normal and Hard think further ahead.', { vs: 1, p2: 1 }),
  G('snl', 'snl', 'Snakes and Ladders', '#5db96c', 6, [80,150,260,360], 40, 'Stop the die yourself and race to 100. Ladders lift you, snakes bite, and one shield saves you once.', { vs: 1, p2: 1 }),
  G('cards1', 'cards1', 'Colour Clash', '#1f7a6a', 8, [50,120,260,340], 50, 'Match the colour or the number. First to empty the hand wins. Call LAST CARD before the bar runs out.', { vs: 1 }),
  G('two', 'two', '2048 Tiles', '#e0783a', 6, [800,2500,7000,16000], 55, 'Swipe to slide every tile. Two the same join. How big can you go?'),
  G('word', 'word', 'Word Hunt', '#8a5ad0', 6, [250,600,1200,2200], 50, 'Find the hidden words and drag across them. Clear a board to earn more time.'),
  G('sky', 'sky', 'Sky Jump', '#4a8cf0', 6, [400,1000,2200,4000], 50, 'Hold and slide to steer. Springs, rockets and coins help you climb. Land on birds, do not hit them from below.'),
  G('bird', 'bird', 'Flying Bird', '#4fb8f0', 6, [100,350,900,1800], 45, 'Tap to flap through the gaps. They get tighter.'),
  G('helix', 'helix', 'Helix Drop', '#3de0d0', 8, [300,900,2000,3600], 50, 'Turn the tower so the ball falls through the gaps. Fall three floors in one go and it smashes through anything. Red burns.'),
  G('park', 'park', 'Parking Pro', '#6a6680', 8, [300,700,1200,1700], 55, 'Steer into the glowing bay and stop. Cars, cones and kerbs cost a life when you hit them hard. Six bays.'),
  G('key', 'key', 'Prize Key', '#8f3fd0', 10, [250,600,1000,1500], 50, 'Hold to slide right, let go. Hold to lift, let go. Line the key up with the hole and it pushes the prize out.'),
  G('coaster', 'coaster', 'Coaster Rush', '#ff6fae', 10, [800,1800,3000,4100], 55, 'Power up the hills, then brake before crests marked with a speed limit. Ride them just under the limit for the best score.'),
  G('laser', 'laser', 'Laser Maze', '#3a4a9a', 8, [200,500,1000,1800], 55, 'Walk between the lasers to the gem, then back to the door.')
];
export const GAME = Object.fromEntries(GAMES.map(g => [g.id, g]));
GAME.photo = G('photo', 'photo', 'Photo Booth', '#ff8fc0', 0, [1, 2, 3, 4], 0, 'Dress the scene, pick a friend and smile.', { custom: 1, free: 1 });
GAME.scratch = G('scratch', 'scratch', 'Scratch Shack', '#e0a21c', 0, [1, 2, 3, 4], 10, 'Rub the foil off cards, spend the winnings on upgrades and unlock stranger cards. Play money only.', { custom: 1 }); // a shop, not a score game, so it stays out of tournaments and medal missions
export const TRACKS = [
  { id: 'plaza', n: 'Plaza Circuit', sky: ['#ff9a6b', '#ffd98a'], road: '#5b566b', grass: ['#5ab46a', '#4fa65f'], laps: 2, seed: 3, curve: 2.4, hill: 14, scen: 'tree' },
  { id: 'coast', n: 'Coastline', sky: ['#4ab8e8', '#d6f4ff'], road: '#6b6878', grass: ['#f0d9a0', '#e6cc8c'], laps: 2, seed: 11, curve: 3.2, hill: 28, scen: 'palm', lvl: 5 },
  { id: 'neon', n: 'Neon Mile', sky: ['#1d1440', '#5a2d82'], road: '#2c2745', grass: ['#241c48', '#2c2356'], laps: 3, seed: 23, curve: 4, hill: 18, scen: 'neon', lvl: 8 },
  { id: 'canyon', n: 'Red Canyon', sky: ['#ff7a4d', '#ffe0a3'], road: '#7a5a52', grass: ['#c9653a', '#b85a33'], laps: 3, seed: 37, curve: 4.8, hill: 46, scen: 'rock', lvl: 12 },
  { id: 'snow', n: 'Snowline Pass', sky: ['#8fc4e8', '#f4fbff'], road: '#8a94a6', grass: ['#f4f9ff', '#e0ecf7'], laps: 3, seed: 53, curve: 4.4, hill: 54, scen: 'pine', lvl: 16 },
  { id: 'secret', n: 'Under-City Express', sky: ['#0d0a1f', '#241a3d'], road: '#3a2f55', grass: ['#171029', '#1d1533'], laps: 3, seed: 71, curve: 5.6, hill: 34, scen: 'candle', secret: 1 }
];
export const VEHICLES = {
  arcade: ['Arcade Car', 0, [1, 1, 1], 'All-rounder.'], kart: ['Go-Kart', 400, [.94, 1.25, .95], 'Slower on the straights, glued to the corners.'], moto: ['Motorcycle', 700, [1.06, .95, 1.05], 'Quick and nervous.'], mini: ['Mini Racer', 1100, [1.02, 1.15, 1], 'Tiny and tidy.'], future: ['Hover Racer', 2600, [1.12, 1.08, 1.2], 'Does not touch the road.']
};
