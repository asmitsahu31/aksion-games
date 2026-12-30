// The city: 26 connected locations. Each has its own size, floor, walls, light, furniture and machines.
import { CLAWS, CAPS, WHEELS, BOXES } from '../data/machines.js';

const row = (kind, ids, x0, y, dx) => ids.split(' ').map((id, i) => [kind, id, x0 + i * dx, y]);
const R = (id, n, mx, my, w, h, o) => ({ id, n, map: [mx, my], w, h, lvl: 1, wall: 150, mus: 'zone', m: [], p: [], staff: [], ...o });
// p = props [type, x, y, ...options];  m = machines [kind, id, x, y]
export const ROOMS = [
  R('entrance', 'Grand Arcade Entrance', 3, 6, 1700, 1050, { out: 1, floor: ['cobble', '#6f6a8c', '#5f5a7c'], wallS: ['facade', '#c9283e', '#ffc933'], light: '#26224d', mus: 'menu', d: 'The street outside. Your house and your own arcade are here.',
    p: [['fountain', 850, 640], ['lamp', 300, 460], ['lamp', 1400, 460], ['lamp', 300, 900], ['lamp', 1400, 900], ['tree', 140, 620], ['tree', 1580, 640], ['tree', 120, 940], ['tree', 1590, 960], ['bench', 540, 820], ['bench', 1160, 820], ['cart', 520, 470, 'Snacks'], ['statue', 1190, 480]] }),
  R('reception', 'Main Reception', 3, 5, 1500, 1000, { floor: ['checks', '#ffe3b0', '#f7c987'], wallS: ['panel', '#a8324a', '#ffc933'], d: 'Rewards, ticket exchange, leaderboards and the front desk.',
    m: [['desk', 'host', 750, 400], ['kiosk', 'missions', 420, 330], ['kiosk', 'ranks', 1080, 330], ['kiosk', 'events', 230, 330], ['wheel', 'daily', 1270, 380], ['booth', 'scratch', 250, 610]], p: [['rug', 750, 680, '#c9283e', 340, 170], ['plant', 90, 300], ['plant', 1410, 300], ['sofa', 320, 800, '#19a59b'], ['sofa', 1180, 800, '#19a59b'], ['statue', 750, 700], ['plant', 90, 900], ['plant', 1410, 900], ['bunting', 0, 0]] }),
  R('claw', 'Claw Machine Paradise', 2, 5, 1900, 1250, { floor: ['confetti', '#8a2f6b', '#ffc933'], wallS: ['stripe', '#ff8fc0', '#ffd6e8'], d: 'Seventeen claw machines, from first timers to turntables.',
    m: [...row('claw', 'begin std mini plush capsule ufo double', 300, 380, 218), ...row('claw', 'robot move vehicle card rotate bounce', 400, 700, 220), ...row('claw', 'mystery belt versus limited', 620, 1010, 220)], p: [['plant', 80, 330], ['plant', 1820, 330], ['giantclaw', 0, 0], ['plushpile', 180, 1130], ['plushpile', 1730, 1130], ['bench', 300, 1000]] }),
  R('premium', 'Premium Claw Hall', 2, 4, 1600, 950, { lvl: 6, floor: ['marble', '#f4e9d8', '#d9c4a0'], wallS: ['velvet', '#6a1f45', '#e0a21c'], mus: 'vip', d: 'Better prizes, weaker grips.',
    m: [...row('claw', 'pro figure cube rainbow golden', 300, 390, 250), ...row('claw', 'double2 triple skill heavy', 420, 730, 250)], p: [['rope', 800, 540], ['chandelier', 800, 0], ['pillar', 90, 420], ['pillar', 1510, 420], ['plant', 100, 840], ['plant', 1500, 840]] }),
  R('classic', 'Classic Arcade Hall', 4, 5, 1800, 1150, { floor: ['neoncarpet', '#262058', '#19c7c0'], wallS: ['neon', '#1f1a4a', '#3df0e0'], light: '#1a1540', mus: 'action', d: 'Thirteen cabinets, one very sticky carpet.',
    m: [...row('cab', 'shooter brick maze invaders fight platform', 330, 400, 220), ...row('cab', 'pinball hoops football tennis match3 pairs', 330, 770, 220), ['cab', 'bubbles', 1650, 770]], p: [['jukebox', 90, 420], ['stool', 500, 980], ['stool', 720, 980], ['snack', 1690, 1060], ['stool', 1400, 980]] }),
  R('retro', 'Retro Gaming Room', 4, 4, 1300, 900, { floor: ['wood', '#a8683a', '#94592f'], wallS: ['wallpaper', '#d98a3a', '#7a4a1f'], light: '#5a2d1f', d: 'Wood panels, eight old machines and one loose board.',
    m: [...row('cab', 'moto dungeon zombie tower rhythm', 260, 390, 195)], p: [['couch', 420, 690, '#8a5a2a'], ['tv', 420, 540], ['shelf', 1010, 680], ['lamp2', 120, 640], ['rug', 420, 640, '#c96a2a', 200, 110], ['crate', 1190, 800], ['posters', 0, 0]] }),
  R('carnival', 'Ticket Carnival', 5, 5, 2000, 1250, { floor: ['sawdust', '#e8c27a', '#dab066'], wallS: ['tent', '#e23b4e', '#fff3d6'], mus: 'carnival', d: 'Sixteen booths under one big striped tent.',
    m: [...row('booth', 'ring balloon bottles darts water milk duck', 280, 400, 240), ...row('booth', 'pusher target beanbag spinbottle colour quickpad fishing', 280, 780, 240), ['booth', 'archery', 660, 1140], ['booth', 'cannon', 1340, 1140]], staff: [['barker', 1000, 1010]], p: [['balloons', 110, 500], ['balloons', 1890, 500], ['popcorn', 350, 1080], ['popcorn', 1650, 1080], ['barrel', 90, 1100], ['bunting', 0, 0]] }),
  R('capsule', 'Luck Ball Capsule Centre', 3, 4, 1500, 950, { floor: ['bubbles', '#bfeee6', '#8fdcd0'], wallS: ['pipes', '#19a59b', '#ff5a78'], d: 'Turn the crank and see what rolls out.',
    m: [...row('capsule', 'std gold rain myst', 330, 400, 280), ...row('capsule', 'lucky dia legend fest', 330, 740, 280)], p: [['capsulepile', 120, 520], ['capsulepile', 1380, 520], ['bench', 750, 860], ['plant', 80, 860]] }),
  R('spin', 'Spin and Win Arena', 3, 3, 1500, 1000, { lvl: 2, floor: ['sunburst', '#ffb84a', '#ff9a2e'], wallS: ['bulbs', '#7a1f3a', '#ffe26a'], mus: 'carnival', d: 'Nine wheels. Each wedge is as wide as its real chance.',
    m: [...row('wheel', 'small golden rainbow mystery', 330, 420, 280), ...row('wheel', 'jackpot double tour legend', 330, 790, 280)], p: [['stage', 750, 600], ['plant', 80, 900], ['plant', 1420, 900]] }),
  R('skill', 'Skill Challenge Centre', 5, 4, 1900, 1150, { lvl: 2, floor: ['court', '#3a7fd0', '#fff'], wallS: ['score', '#26315f', '#ffc933'], mus: 'action', d: 'Medals for steady hands and quick feet.',
    m: [...row('lane', 'skee bowl hockey', 330, 420, 230), ...row('cab', 'mole reaction hammer', 1020, 420, 230), ...row('cab', 'reflex precision tiles stroop obstacle hoopmove', 370, 820, 230)], p: [['bleacher', 1720, 560], ['podium', 950, 1030], ['plant', 80, 1050]] }),
  R('cards', 'Trading Card Stadium', 5, 3, 1500, 950, { lvl: 3, floor: ['hex', '#2f8f6b', '#26795a'], wallS: ['banner', '#1f5a48', '#ffc933'], d: 'Packs, decks and duels.',
    m: [['table', 'battle', 480, 520], ['table', 'battle2', 1020, 520], ['shop', 'packs', 750, 380], ['kiosk', 'deck', 240, 330], ['kiosk', 'series', 1260, 330]], staff: [['card', 900, 380]], p: [['stand', 160, 800], ['stand', 1340, 800], ['rug', 750, 760, '#ffc933', 200, 90]] }),
  R('box', 'Mystery Box Factory', 2, 3, 1700, 1000, { lvl: 3, floor: ['metal', '#7a8496', '#6b7588'], wallS: ['factory', '#4a5570', '#ffb02e'], d: 'Conveyors, steam and ten kinds of locked box.',
    m: [...row('box', 'wood toy silver robot gold', 330, 410, 260), ...row('box', 'rain dia legend fest', 460, 760, 260), ['kiosk', 'keys', 130, 420]], p: [['beltline', 850, 560], ['crate', 1580, 880], ['crate', 120, 880], ['gears', 0, 0], ['barrel', 1600, 560]] }),
  R('race', 'Racing Championship Arena', 6, 5, 1700, 950, { lvl: 4, floor: ['asphalt', '#4a4658', '#fff'], wallS: ['checker', '#26262e', '#fff'], mus: 'action', d: 'Races, time trials, knockouts and the garage.',
    m: [...row('rig', 'quick trial champ knock', 330, 420, 250), ['kiosk', 'garage', 1360, 340]], staff: [['race', 1250, 640]], p: [['trackloop', 760, 690], ['cones', 200, 860], ['tyres', 1560, 860], ['tyres', 100, 560]] }),
  R('prize', 'Grand Prize Store', 4, 3.6, 1500, 950, { floor: ['tiles', '#ffd9e4', '#fff3f6'], wallS: ['shelves', '#5a2d82', '#ffc933'], d: 'Swap tickets for toys.',
    m: [['shop', 'prizes', 750, 430], ['shelfm', 'small', 260, 420], ['shelfm', 'medium', 480, 420], ['shelfm', 'premium', 1020, 420], ['shelfm', 'rare', 1240, 420], ['shelfm', 'legendary', 420, 760], ['shelfm', 'event', 1080, 760]], staff: [['prize', 750, 340]], p: [['rug', 750, 640, '#5a2d82', 240, 110], ['plant', 80, 860], ['plant', 1420, 860]] }),
  R('vip', 'VIP Arcade Lounge', 5, 2, 1300, 850, { lvl: 12, floor: ['velvetf', '#3a1f4d', '#e0a21c'], wallS: ['velvet', '#1d1333', '#e0a21c'], light: '#1d1030', mus: 'vip', d: 'Low lights, short queues.',
    m: [['claw', 'legend', 360, 390], ['claw', 'jackpot', 620, 390], ['claw', 'hidden', 880, 390], ['wheel', 'legend', 1110, 400]], staff: [['vip', 160, 420]], p: [['sofa', 420, 680, '#c9283e'], ['sofa', 880, 680, '#c9283e'], ['chandelier', 650, 0], ['bar', 650, 740]] }),
  R('museum', 'Collector Museum', 4, 2, 1700, 950, { floor: ['marble', '#e6ebf2', '#c3cfdd'], wallS: ['gallery', '#3a5f7a', '#e0c27a'], mus: 'vip', d: 'Your discoveries, one hall per family.',
    m: [['kiosk', 'book', 850, 380], ...Array.from({ length: 8 }, (_, i) => ['exhibit', String(i), 170 + i * 195 + (i > 3 ? 0 : 0), 520]), ...Array.from({ length: 7 }, (_, i) => ['exhibit', String(i + 8), 265 + i * 195, 800])], p: [['pillar', 60, 420], ['pillar', 1640, 420]] }),
  R('workshop', 'Machine Workshop', 1, 5, 1200, 850, { floor: ['concrete', '#8f8a86', '#7f7a76'], wallS: ['pegboard', '#c49a5a', '#5b3a29'], d: 'Upgrades, claw skins and attachments.',
    m: [['bench', 'upgrades', 420, 420], ['bench', 'skins', 760, 420], ['claw', 'std', 1010, 440]], staff: [['smith', 590, 420]], p: [['crate', 120, 720], ['gears', 0, 0], ['barrel', 1100, 740], ['toolbox', 300, 660]] }),
  R('expo', 'Toy Exhibition Hall', 5, 3.6, 1500, 900, { lvl: 3, floor: ['planks', '#ffe08a', '#ffd25e'], wallS: ['blocks', '#5ac46a', '#ff5a78'], d: 'A new themed display every day. Spot the odd one out for a prize.',
    m: [['kiosk', 'expo', 750, 360], ...Array.from({ length: 6 }, (_, i) => ['expo', String(i), 230 + i * 208, 600])], p: [['plushpile', 120, 800], ['balloons', 1400, 480], ['bunting', 0, 0]] }),
  R('market', 'Trading Marketplace', 6, 4, 1700, 1000, { floor: ['brickf', '#c98a5a', '#b87a4c'], wallS: ['awning', '#2f8f8a', '#fff3d6'], d: 'Trade with regulars or put something under the hammer.',
    m: [['stall', 'trade', 430, 420], ['stall', 'dupes', 750, 420], ['stall', 'auction', 1070, 420], ['stall', 'sell', 1390, 420]], staff: [['auction', 1170, 500]], p: [['crate', 100, 860], ['barrel', 1600, 860], ['rug', 850, 740, '#2f8f8a', 280, 120], ['lanterns', 0, 0], ['cart', 1350, 800, 'Tea']] }),
  R('grounds', 'Outdoor Carnival Grounds', 7, 6, 1900, 1150, { out: 1, floor: ['grass', '#5aa65f', '#4f9955'], wallS: ['hills', '#26315f', '#ffb02e'], light: '#2a2a5a', mus: 'carnival', d: 'Fresh air, a ferris wheel and four outdoor stalls.',
    m: [['booth', 'freethrow', 420, 560], ['booth', 'duckpin', 760, 560], ['booth', 'hammer', 1160, 560], ['booth', 'skee', 1500, 560]], p: [['ferris', 960, 330], ['tree', 110, 520], ['tree', 1790, 520], ['tree', 150, 1040], ['tree', 1760, 1040], ['carousel', 960, 900], ['lamp', 420, 920], ['lamp', 1480, 920], ['bench', 520, 1040]] }),
  R('plaza', 'Festival Plaza', 5, 6, 1700, 1050, { out: 1, floor: ['cobble', '#a8788a', '#98687a'], wallS: ['skyline', '#26224d', '#ffc933'], light: '#33265a', mus: 'carnival', d: 'The heart of every festival.',
    m: [['capsule', 'fest', 330, 480], ['claw', 'limited', 1330, 480], ['kiosk', 'events', 560, 420], ['kiosk', 'tours', 1130, 420]], p: [['festtree', 850, 700], ['lamp', 200, 700], ['lamp', 1500, 700], ['bench', 500, 860], ['bench', 1200, 860], ['bunting', 0, 0], ['cart', 200, 940, 'Cocoa']] }),
  R('under', 'Secret Underground Arcade', 3.4, 2, 1300, 850, { secret: 1, floor: ['cave', '#2a2145', '#3a2f5a'], wallS: ['cavewall', '#1a1430', '#8f6bff'], light: '#0d0a1f', dark: .42, mus: 'vip', d: 'Not on the map until you find it.',
    m: [['claw', 'under', 330, 410], ['capsule', 'secret', 600, 410], ['wheel', 'secret', 870, 420], ['box', 'secret', 1100, 410], ['rig', 'secret', 650, 700]], p: [['candles', 160, 560], ['candles', 1150, 620], ['crystals', 90, 430], ['crystals', 1220, 760], ['candles', 420, 760]] }),
  R('club', 'Legendary Collectors Club', 6, 2, 1200, 800, { lvl: 25, floor: ['velvetf', '#5a1f2d', '#ffe08a'], wallS: ['gallery', '#26262e', '#ffc933'], light: '#2a1010', mus: 'vip', d: 'Members compare collections and pretend not to be impressed.',
    m: [['kiosk', 'ranks', 260, 330], ['wheel', 'legend', 600, 390], ['claw', 'legend', 900, 390], ['stall', 'trade', 420, 620]], p: [['couch', 800, 640, '#26409a'], ['fire', 1080, 360], ['statue', 130, 660]] }),
  R('home', 'Your House', 2, 6, 1400, 900, { home: 1, floor: ['wood', '#d9a066', '#c98f56'], wallS: ['homew', '#8fc4b5', '#fff3d6'], mus: 'menu', d: 'Bedroom, trophy cabinet, toy shelves and wardrobe.',
    m: [['homeobj', 'wardrobe', 190, 380], ['homeobj', 'bed', 420, 420], ['homeobj', 'trophies', 680, 370], ['homeobj', 'shelves', 960, 370], ['homeobj', 'desk', 1250, 400], ['homeobj', 'decor', 160, 720]], p: [] }),
  R('den', 'Private Arcade Room', 1, 6, 1200, 850, { den: 1, floor: ['neoncarpet', '#5a1f4a', '#ffc933'], wallS: ['neon', '#2a1540', '#ff5fb8'], light: '#1f1030', d: 'Your own machines. No coins needed, practice only.', m: [['kiosk', 'den', 1080, 330]], p: [['sofa', 180, 740, '#8f6bff']] }),
  R('mine', 'Your Arcade', 4, 6, 1700, 1100, { mine: 1, floor: ['checks', '#cfe8ff', '#a9d0f2'], wallS: ['panel', '#26409a', '#ff9a1f'], d: 'Your own business. Buy machines, hire staff, keep customers happy.', m: [['kiosk', 'biz', 850, 350]], p: [['plant', 80, 320], ['plant', 1620, 320]] })
];
export const ROOM = Object.fromEntries(ROOMS.map(r => [r.id, r]));
ROOM.reception.staff.push(['host', 750, 330]);
// two-way doors: [room, side, position 0..1, room, side, position]
export const DOORS = [
  ['entrance', 'n', .5, 'reception', 's', .5], ['entrance', 'n', .14, 'home', 's', .5], ['entrance', 'n', .86, 'mine', 's', .5], ['entrance', 'e', .66, 'plaza', 'w', .66],
  ['reception', 'w', .55, 'claw', 'e', .5], ['reception', 'e', .55, 'classic', 'w', .5], ['reception', 'n', .4, 'capsule', 's', .4], ['reception', 'n', .62, 'prize', 's', .5],
  ['claw', 'n', .78, 'premium', 's', .5], ['claw', 'w', .5, 'workshop', 'e', .65], ['classic', 'n', .9, 'retro', 's', .5], ['classic', 'e', .85, 'skill', 'w', .5], ['retro', 'n', .93, 'under', 's', .5, 'secret'],
  ['capsule', 'w', .62, 'box', 'e', .62], ['capsule', 'n', .93, 'spin', 's', .5], ['prize', 'e', .62, 'expo', 'w', .55], ['prize', 'n', .67, 'museum', 's', .5], ['skill', 'n', .93, 'cards', 's', .5],
  ['plaza', 'n', .5, 'carnival', 's', .5], ['plaza', 'e', .66, 'grounds', 'w', .66], ['carnival', 'e', .6, 'race', 'w', .72], ['race', 'n', .92, 'market', 's', .75], ['market', 'w', .6, 'cards', 'e', .7],
  ['museum', 'e', .66, 'vip', 'w', .72], ['vip', 'e', .72, 'club', 'w', .7], ['home', 'n', .37, 'den', 's', .5], ['mine', 'e', .6, 'mine', 'e', .6, 'none']
].filter(d => d[6] !== 'none');
export const doorsOf = id => { const o = []; for (const d of DOORS) { if (d[0] === id) o.push(place(id, d[1], d[2], d[3], d[4], d[5], d[6])); if (d[3] === id) o.push(place(id, d[4], d[5], d[0], d[1], d[2], d[6])); } return o; };
function place(id, side, q, to, ts, tq, secret) {
  const r = ROOM[id], p = (R0, s, t) => s === 'n' ? [R0.w * t, R0.wall + 22] : s === 's' ? [R0.w * t, R0.h - 26] : s === 'w' ? [26, R0.wall + (R0.h - R0.wall) * t] : [R0.w - 26, R0.wall + (R0.h - R0.wall) * t];
  const [x, y] = p(r, side, q), [tx, ty] = p(ROOM[to], ts, tq); return { side, x, y, to, secret, tx: tx + (ts === 'w' ? 60 : ts === 'e' ? -60 : 0), ty: ty + (ts === 'n' ? 66 : ts === 's' ? -40 : 0) };
}
// shortest route between rooms, for the CPU characters and the map
const adj = {}; ROOMS.forEach(r => adj[r.id] = doorsOf(r.id).map(d => d.to));
export function route(a, b) { const q = [[a]], seen = { [a]: 1 }; while (q.length) { const p = q.shift(), l = p[p.length - 1]; if (l === b) return p; for (const n of adj[l]) if (!seen[n]) { seen[n] = 1; q.push([...p, n]); } } return [a]; }
