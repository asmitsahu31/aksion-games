// The collectible database. Families are defined as data (bases x series); every entry becomes one item
// with its own id, name, art recipe, rarity, description, values and sources.
import { seeded, tint, pick } from '../core/draw.js';
import { S, stat, touch, emit, luck, event, EVENTS } from '../core/state.js';

export const RAR = ['Common', 'Uncommon', 'Rare', 'Ultra Rare', 'Epic', 'Legendary', 'Masterpiece', 'Mythical', 'Divine', 'Secret'];
export const RCOL = ['#a9b0bd', '#4fbf6b', '#3a9be8', '#17b8b0', '#a45bf0', '#ff9a1f', '#ff5a4d', '#ff4fa8', '#ffd84a', '#1d1333'];
export const RVAL = [10, 25, 60, 140, 320, 750, 1600, 3500, 8000, 20000];
export const RWT = [430, 260, 150, 80, 42, 21, 9.5, 4.8, 1.9, .8];       // base odds per 1000
const SHARE = [.25, .19, .155, .115, .096, .067, .048, .038, .02, .021];

export const VARS = [
  { k: 'n', n: 'Normal', w: 1000, m: 1 }, { k: 's', n: 'Shiny', w: 60, m: 2 }, { k: 'g', n: 'Golden', w: 26, m: 3 }, { k: 'd', n: 'Diamond', w: 12, m: 5 },
  { k: 'r', n: 'Rainbow', w: 10, m: 5 }, { k: 'h', n: 'Holographic', w: 14, m: 4 }, { k: 'x', n: 'Shadow', w: 8, m: 6 }, { k: 'c', n: 'Crystal', w: 5, m: 8 }
];
export const VAR = Object.fromEntries(VARS.map(v => [v.k, v]));

const F = (id, n, short, src, bases, themes, top) => ({ id, n, short, src, bases: bases.split('|').map(s => s.split(':')), themes, top: top.split('|') });
// series: [adjective, main, second, accent, pattern, accessory, description ending]
export const FAMS = [
  F('PLU', 'Plush animals', 'Plush', ['claw', 'prize'],
    'Otter:floats on its back even on a shelf|Bunny:has one ear that never stays up|Bear:gives a hug that lasts exactly nine seconds|Cat:pretends it was not waiting for you|Frog:stares politely at everyone|Penguin:waddles off any flat surface|Fox:keeps a secret pocket under the tail|Elephant:remembers every arcade score|Octopus:holds eight tickets at once|Axolotl:smiles through everything|Owl:stays up for the late show|Sheep:is stuffed with extra cloud|Turtle:arrives last and wins anyway',
    [['Pocket', '#f2a65a', '#fff0d9', '#ff6b6b', 'none', '', 'the first friend most players win'], ['Bakery', '#e9b872', '#fff6e0', '#c4562f', 'dots', 'chef', 'smells faintly of warm bread'], ['Rainy Day', '#5aa9d6', '#e6f6ff', '#ffd23f', 'stripes', 'hood', 'comes with its own tiny raincoat'], ['Picnic', '#ff7f86', '#fff', '#5ac46a', 'checks', 'flower', 'made for grass and long afternoons'], ['Sailor', '#3f6fb5', '#fff', '#ff4d5e', 'bands', 'cap', 'has seen every pond in the park'], ['Moonlit', '#6a5fb0', '#d9d4ff', '#ffe08a', 'stars', 'moon', 'glows for an hour after lights-out'], ['Royal', '#b03a63', '#ffe6b0', '#ffc933', 'hearts', 'crown', 'expects to be carried'], ['Galaxy', '#33276b', '#9fe8ff', '#ff8fd0', 'galaxy', 'antenna', 'was stitched from a scrap of night sky']],
    'Aurora, First Otter of Dawn|Whispertail the Quiet Fox|The Bear Who Won Himself|Night Shift Owl No. 0'),
  F('FPL', 'Fantasy plushies', 'Fantasy', ['claw', 'capsule'],
    'Dragonling:hiccups glitter|Unicorn:refuses to be called a horse|Cloud Whale:sleeps slightly above the shelf|Mushroom Sprite:only talks to people who sit still|Jelly Slime:returns to shape after any hug|Moth Fairy:collects lost light bulbs|Gryphon Chick:is braver than its size|Yeti Pup:sheds snow, not fur|Sun Cat:naps wherever it is warm|Cactus Imp:is soft despite appearances|Sea Serpent:is mostly scarf|Star Bat:hangs upside down from price tags|Pumpkin Gnome:guards the bottom shelf',
    [['Sleepy', '#9fd3a8', '#f4ffe9', '#ff8fa3', 'none', '', 'falls over at bedtime'], ['Candy', '#ff9ecb', '#fff', '#5cd0e0', 'stripes', 'bow', 'is not actually edible'], ['Meadow', '#7cc46b', '#fbffd6', '#ffb02e', 'dots', 'flower', 'rustles like tall grass'], ['Frostbit', '#8fd0f2', '#fff', '#5a7bd6', 'zig', 'beanie', 'stays cool in July'], ['Ember', '#f06a3a', '#ffe0a3', '#7a1f3d', 'flame', 'horns', 'is warm to the touch'], ['Twilight', '#7b62c9', '#e8dcff', '#ffcf5a', 'stars', 'moon', 'changes colour at sunset'], ['Enchanted', '#1fa89b', '#d8fff4', '#ff6fb5', 'hearts', 'crown', 'grants very small wishes'], ['Starborn', '#40308f', '#ffd6f5', '#7ff0ff', 'galaxy', 'halo', 'fell into a claw machine from above']],
    'Mothlight, Keeper of Neon|The Cloud Whale That Swallowed Noon|Gnome of the Thirteenth Shelf|Unnamed Thing Under The Claw'),
  F('ACT', 'Action figures', 'Action', ['prize', 'box'],
    'Deep Diver:checks the pressure twice|Star Pilot:never lands on time|Stunt Rider:has a replacement for every bone|Fire Captain:runs toward the smoke|Jungle Ranger:talks to beetles|Street Boxer:trains on the ticket stairs|Master Chef:fights hunger, literally|Ice Climber:hates lifts|Storm Chaser:drives into the weather|Drum Major:sets the marching pace|Night Detective:solves missing-prize cases|Canyon Archer:splits tickets at fifty paces|Rail Engineer:keeps the tiny trains running',
    [['Rookie', '#4a90d9', '#ffe3c2', '#ffc933', 'none', '', 'is on the very first day of the job'], ['Field', '#6b8f4e', '#f0d9a8', '#d9552f', 'checks', 'cap', 'comes with one scuffed boot'], ['Rescue', '#e2493b', '#fff', '#2f3a6b', 'bands', 'visor', 'has a working flip-up visor'], ['Arctic', '#a9d9ee', '#fff', '#ff7a3d', 'zig', 'beanie', 'is dressed for forty below'], ['Desert', '#e0a94c', '#fff1cf', '#2a8f8a', 'dots', 'scarf', 'left footprints in the box'], ['Night Ops', '#2c3358', '#8fa0d8', '#3df0b0', 'circuit', 'visor', 'is hard to find on a dark shelf'], ['Champion', '#c9283e', '#ffd98a', '#ffc933', 'stripes', 'crown', 'has a medal under the jacket'], ['Prototype', '#23262f', '#f5f7ff', '#ff3d7f', 'circuit', 'antenna', 'was never meant to leave the lab']],
    'Captain Ember, Last One Out|The Pilot Who Landed Upside Down|Figure Zero|Unboxed, 1 of 1'),
  F('HER', 'Superhero figures', 'Hero', ['box', 'claw'],
    'Thunder Volt:charges phones by shaking hands|Tidal Queen:keeps the fountains in line|Captain Kite:only flies when it is windy|Ms Magnet:is banned from the coin room|The Gale:arrives before the door opens|Iron Monsoon:rusts a little, heroically|Lady Lantern:never lost a game of hide and seek|Quakestep:is asked to please walk softly|Mirror Mask:has never seen their own face|Solar Sen:is off duty at night|Doctor Pixel:lives in 64 colours|Granite Gran:lifts buses, bakes bread|Echo Kid:always gets the last word',
    [['Origin', '#ff5a4d', '#ffd23f', '#2f5fd0', 'none', 'cape', 'is wearing the home-made first costume'], ['City Patrol', '#2f6fd0', '#e6f0ff', '#ffc933', 'bands', 'cape', 'protects one block very well'], ['Emerald', '#1fa565', '#d9ffe6', '#ffd23f', 'zig', 'cape', 'is powered by houseplants'], ['Tempest', '#4b5fc4', '#cfe4ff', '#7ff0ff', 'stripes', 'visor', 'crackles when you pick it up'], ['Crimson', '#b5203a', '#ffd9d0', '#26262e', 'flame', 'cape', 'gets three chapters of brooding'], ['Eclipse', '#26224d', '#ffcf5a', '#ff7a3d', 'stars', 'visor', 'shows up when the sun does not'], ['Titan', '#c48a1e', '#fff3c4', '#8a1f3a', 'scales', 'crown', 'is scaled up by popular demand'], ['Infinity', '#5b2bb8', '#c9fff7', '#ff5fb8', 'galaxy', 'halo', 'exists in every timeline at once']],
    'Solar Sen, The Long Noon|Granite Gran, Mother of Mountains|The Hero Nobody Remembers|Echo Kid, Final Word'),
  F('CRD', 'Trading cards', 'Card', ['pack', 'prize'], '', [], 'Oriel, Hand of the First Deck|The Card That Shuffles Itself|Blank Card|Boss Zero, Keeper of the Table'),
  F('CAR', 'Miniature cars', 'Car', ['race', 'capsule'],
    'City Hatch:parks anywhere|Camper Van:has curtains with tiny cacti|Pickup:hauls exactly one marble|Coupe:is mostly bonnet|Double-Decker:rings at every corner|Dune Buggy:has never seen a dune|Auto Rickshaw:knows a shortcut|Farm Tractor:wins every tug of war|Ice Cream Truck:plays half a song|Limousine:needs a longer shelf|Hot Rod:runs on noise|Trail Jeep:arrives muddy|Track Racer:does not have a reverse gear',
    [['Showroom', '#ff5a4d', '#dff4ff', '#fff', 'none', '', 'still has the new-toy shine'], ['Taxi', '#ffc933', '#dff4ff', '#26262e', 'checks', '', 'takes the scenic route'], ['Rally', '#2f7fd6', '#eaf6ff', '#ff4d5e', 'stripes', '', 'has gravel in the wheel arches'], ['Garden', '#5ac46a', '#f3ffe0', '#ff8fc0', 'dots', '', 'was painted by hand with a small brush'], ['Police', '#26315f', '#eaf6ff', '#ff4d5e', 'bands', 'siren', 'chases only parking spaces'], ['Midnight', '#1f1b3a', '#8fe3ff', '#ff4fa8', 'zig', 'glow', 'is best seen under neon'], ['Gold Leaf', '#d99a1c', '#fff6d6', '#7a1f3d', 'hearts', 'glow', 'was finished with real patience'], ['Hyper', '#5a2bd0', '#aefcff', '#3df0b0', 'galaxy', 'glow', 'has already left']],
    'Sunwing, The Undriven|Comet Coupe No. 7|The Car With No Key|Ghost of Lap One'),
  F('VEH', 'Motorcycles and vehicles', 'Vehicle', ['race', 'box'],
    'Street Scooter:hums in B flat|Cruiser:takes corners like a sofa|Dirt Bike:leaves the box already airborne|Sidecar:seats one brave friend|Hoverboard:needs a flat day|Steam Train:runs on kettle water|Tugboat:is stronger than it looks|Biplane:loops the ceiling fan|Hot Air Balloon:goes where it likes|Submarine:has one round window and one round fish|Moon Rover:is still under warranty|Cable Tram:climbs any hill for a ticket|Rocket Sled:has no brakes by design',
    [['Classic', '#d9483b', '#fff', '#2f3a6b', 'none', '', 'is built the way they used to be'], ['Courier', '#f2a01f', '#fff3d6', '#3a5fb5', 'bands', '', 'delivers the tiniest post'], ['Coastal', '#2fb5c4', '#fff', '#ff7f86', 'zig', '', 'has sand in every seam'], ['Forest', '#3f8f55', '#f0ffd9', '#d98a2b', 'dots', '', 'carries a thermos'], ['Parade', '#e8589a', '#fff', '#ffc933', 'stars', 'glow', 'drops confetti on corners'], ['Storm', '#475a8a', '#d6e6ff', '#ffe04a', 'stripes', 'glow', 'only starts when it thunders'], ['Imperial', '#8a1f45', '#ffe2a6', '#ffc933', 'scales', 'glow', 'expects a salute'], ['Quantum', '#2b2468', '#7ff0ff', '#ff5fb8', 'circuit', 'glow', 'is in two garages at once']],
    'Dawnrunner, First Train to the Sun|The Balloon That Never Came Down|Submarine 000|Midnight Scooter, Rider Unknown'),
  F('ROB', 'Robots and mechanical figures', 'Robot', ['capsule', 'claw'],
    'Tin Butler:folds napkins at speed|Boxbot:is entirely corners|Rolly:falls over upward|Coil:is taller on Fridays|Scrapper:is made of better robots|Orbit:never touches the floor|Stomper:apologises after each step|Beacon:shows the way to the snack bar|Clank:is the loudest whisperer|Mothership Mini:has a crew of six dots|Gearhead:thinks in circles|Vendo:dispenses compliments|Arachno-Bot:tidies high corners',
    [['Tin', '#a8b4c2', '#e8eef5', '#ff5a4d', 'none', '', 'winds up with a brass key'], ['Kitchen', '#ff8a5c', '#fff4e6', '#3a9be8', 'dots', 'chef', 'was a toaster once'], ['Garden', '#69b85a', '#efffd9', '#ffc933', 'checks', 'flower', 'waters plastic plants'], ['Harbour', '#2f86b5', '#dff4ff', '#ff7a3d', 'bands', 'antenna', 'is waterproof up to the knees'], ['Neon', '#2a2357', '#3df0e0', '#ff4fa8', 'circuit', 'antenna', 'dances to any bass line'], ['Copper', '#c46a35', '#ffd9b0', '#2a8f8a', 'scales', 'horns', 'is slowly turning green'], ['Golden', '#e0a21c', '#fff6cf', '#c9283e', 'circuit', 'crown', 'was built to be looked at'], ['Sentient', '#e9ecff', '#7b5cff', '#ff3d7f', 'galaxy', 'halo', 'has asked for a day off']],
    'Unit Dawn, Who Chose to Stay|Gearhead Prime|Robot That Dreams Of Claws|ERROR 404, Friend Found'),
  F('CRE', 'Fantasy creatures', 'Creature', ['capsule', 'box'],
    'Marsh Wyrm:is shy about its length|Horned Hopper:jumps before it thinks|Stone Pup:has been sitting for centuries|Feather Drake:molts poetry|Coral Crab:decorates itself daily|Thornback:only looks angry|Lantern Newt:lights its own path|Tusk Hog:finds truffles and trouble|Sky Ray:swims through fog|Puffling:inflates at compliments|Cave Lynx:sees in every dark|Three-Eyed Toad:has seen your next move|Root Stag:grows a new branch each spring',
    [['Wild', '#8fae4a', '#f4f2c9', '#d9552f', 'none', '', 'was first sketched in a park notebook'], ['River', '#3f9fc4', '#dff8ff', '#ffb02e', 'scales', '', 'is always slightly damp'], ['Ashen', '#7d7689', '#ece6f2', '#ff7a3d', 'patch', 'horns', 'leaves tidy little smudges'], ['Blossom', '#f08fb5', '#fff2f7', '#5ac46a', 'dots', 'flower', 'appears with the first warm day'], ['Storm', '#4d5aa8', '#dbe6ff', '#ffe04a', 'zig', 'horns', 'makes your hair stand up'], ['Obsidian', '#2a2238', '#b59cff', '#ff4d5e', 'scales', 'horns', 'is carved from one quiet volcano'], ['Ancient', '#b0893b', '#fff0c4', '#1f8f7f', 'stripes', 'crown', 'is older than the city'], ['Celestial', '#3a5fd0', '#fff', '#ffd84a', 'galaxy', 'halo', 'was a constellation until recently']],
    'Vael, Drake of the First Morning|Root Stag of the Hollow World|It Sees You Too|The Puffling That Ate A Star'),
  F('SPO', 'Sports memorabilia', 'Sports', ['prize', 'tournament'],
    'Football:still has grass on one panel|Cricket Bat:has a sweet spot marked in pen|Basketball:bounced in at the buzzer|Boxing Glove:is the left one|Running Shoe:has done one very long lap|Team Jersey:is number seven, naturally|Tennis Racket:has one re-strung string|Shuttlecock:landed on the line|Ice Skate:left a perfect figure eight|Bowling Pin:was the last one standing|Racing Helmet:has a bug on the visor|Referee Whistle:stopped a famous argument|Skateboard:is worn on one side',
    [['Schoolyard', '#f2efe6', '#ff5a4d', '#2f3a6b', 'none', '', 'was used in a game nobody recorded'], ['Local Cup', '#4fa3e0', '#fff', '#ffc933', 'stripes', '', 'has a faded name inside'], ['Summer League', '#ffb02e', '#fff', '#19a59b', 'bands', '', 'smells of sun cream'], ['Derby Day', '#d9384a', '#fff', '#26262e', 'checks', '', 'divided a whole street'], ['Signed', '#fff6df', '#2f5fd0', '#d9384a', 'stars', 'sign', 'has a signature you can almost read'], ['Finals', '#2c3a78', '#ffd98a', '#ff4d5e', 'zig', 'sign', 'was there for the last second'], ['Golden Season', '#e0a21c', '#fff6cf', '#8a1f3a', 'hearts', 'glow', 'belongs to an unbeaten year'], ['Hall of Fame', '#5a2d82', '#ffe08a', '#3df0e0', 'galaxy', 'glow', 'was behind glass until now']],
    'Football From The Endless Match|The Bat That Never Missed|Jersey With No Number|Whistle Nobody Heard'),
  F('ARC', 'Mini arcade machines', 'Arcade', ['prize', 'box'],
    'Blaster Cab:has a sticky fire button|Racer Cab:has a wheel the size of a coin|Puzzle Cab:is stuck on level nine|Tiny Claw:contains an even tinier claw|Mini Pinball:tilts if you breathe|Dance Pad:plays one song forever|Hoops Cab:has a ball like a peppercorn|Hammer Tower:rings a pin-sized bell|Photo Booth:takes flattering pictures|Jukebox:knows all the B-sides|Ticket Kiosk:dispenses confetti|Capsule Tower:holds twelve specks|Fortune Teller:is right about lunch',
    [['Starter', '#ff5a4d', '#ffe9b8', '#2f5fd0', 'none', '', 'plugs into nothing and still lights up'], ['Diner', '#2fb5a8', '#fff', '#ff5a78', 'checks', '', 'stood next to the milkshakes'], ['Boardwalk', '#3a8fd6', '#fff3c9', '#ff9a1f', 'stripes', '', 'has salt air in the coin slot'], ['After Dark', '#2a2357', '#ff4fa8', '#3df0e0', 'zig', 'glow', 'is only on after ten'], ['Prize Night', '#c9283e', '#ffd98a', '#ffc933', 'stars', 'glow', 'pays out in good luck'], ['Retro', '#c98a4a', '#fff0cf', '#5a2d1f', 'bands', '', 'has real wood panels'], ['Deluxe', '#1f1f2b', '#ffc933', '#ff4d5e', 'hearts', 'glow', 'came with a velvet rope'], ['Impossible', '#4a2bd0', '#a8fff0', '#ff5fb8', 'galaxy', 'glow', 'has a game inside nobody has finished']],
    'The First Cabinet|Jukebox Of Unwritten Songs|Cabinet 256|Claw Inside A Claw Inside A Claw'),
  F('WPN', 'Toy gear and accessories', 'Gear', ['claw', 'capsule'],
    'Foam Sword:bends when it matters|Bubble Blaster:is fully loaded with soap|Wooden Shield:stops all peas|Rubber Hammer:squeaks on impact|Wizard Wand:works on alternate Tuesdays|Sucker-Dart Bow:sticks to windows|Pirate Hook:is good for coats|Hero Gauntlet:has a click for every finger|Cardboard Crown:rules this chair|Spy Goggles:see through clean glass|Jet Backpack:makes the noise, not the lift|Star Staff:is taller than its owner|Water Balloon Launcher:has perfect aim and no mercy',
    [['Playroom', '#ff7a5c', '#ffe9b8', '#3a9be8', 'none', '', 'survived a whole birthday party'], ['Camp', '#7a9a4a', '#f7e8c0', '#d9552f', 'checks', '', 'has a name tag sewn on'], ['Splash', '#2fb0e0', '#fff', '#ffd23f', 'dots', '', 'is for outdoor use only'], ['Bandit', '#5b3a29', '#f0c27a', '#d9384a', 'stripes', '', 'was won in a fair duel'], ['Laser', '#26224d', '#3df0b0', '#ff4fa8', 'circuit', 'glow', 'hums at a heroic pitch'], ['Dragon', '#a8242f', '#ffd98a', '#2f7f4f', 'scales', '', 'is warm at the handle'], ['Royal Guard', '#26409a', '#ffe2a6', '#ffc933', 'bands', 'glow', 'was polished every morning'], ['Mythic', '#6a2bd0', '#d9fff5', '#ffd84a', 'galaxy', 'glow', 'chose its owner']],
    'Daybreak, Sword of Soft Foam|The Crown That Fits Everyone|Wand Without A Wizard|Left Gauntlet Of The Unknown'),
  F('TRE', 'Mystery treasures', 'Treasure', ['box', 'secret'],
    'Music Box:plays the tune you were humming|Pocket Compass:points at snacks|Tiny Chest:is locked from the inside|Hourglass:runs a little slow on Sundays|Brass Key:opens something, somewhere|Genie Lamp:is currently unoccupied|Carved Mask:winks when you look away|Old Coin:always lands on its edge|Sealed Potion:tastes of blue, reportedly|Signet Ring:fits only one finger|Treasure Map:leads back here|Crystal Orb:shows yesterday clearly|Sun Idol:warms cold hands',
    [['Dusty', '#b59a6a', '#f2e6c8', '#6a4a2a', 'none', '', 'was behind the counter all along'], ['Copper', '#c4703a', '#ffe0c0', '#2a8f8a', 'dots', '', 'has gone green at the edges'], ['Jade', '#2f9f78', '#dbffe9', '#ffc933', 'scales', '', 'is cool even in the sun'], ['Coral', '#ff6f6a', '#fff0ea', '#2f86b5', 'zig', '', 'was found in a fountain'], ['Silver', '#b9c6d6', '#fff', '#4a5a9a', 'stripes', 'glow', 'shows your face a second late'], ['Ruby', '#b01f45', '#ffd6dc', '#ffc933', 'hearts', 'glow', 'beats very faintly'], ['Sunken', '#1f6f8f', '#c9fff5', '#ffd23f', 'galaxy', 'glow', 'still holds a little sea'], ['Forbidden', '#241a3d', '#c08fff', '#3df0b0', 'circuit', 'glow', 'has a note that says do not']],
    'Lamp Of The Kind Genie|Hourglass Of Spare Time|The Key To Room Twenty-Six|Map Of Where You Are Now'),
  F('TRO', 'Collectible trophies', 'Trophy', ['tournament', 'prize'],
    'Loving Cup:has two handles for sharing|Star Medal:is heavier than it looks|Winged Statue:is mid-landing|Claw Award:grips its own base|Laurel Plate:is for display, not for dinner|Bell Tower:rings once a year|Rocket Cup:was awarded for effort|Crystal Spire:splits light nine ways|Champion Belt:fits nobody|Golden Glove:is waiting for a match|Ticket Tower:is made of 1,000 brass tickets|Globe Cup:spins if you tap Asia|Torch Statue:has never gone out',
    [['Bronze', '#c47a3f', '#ffd9b0', '#6a3a1f', 'none', '', 'marks a good try'], ['Pewter', '#8f98a6', '#e6ebf2', '#4a5a7a', 'bands', '', 'is quietly proud'], ['Silver', '#c3cfdd', '#fff', '#3a7fd0', 'stripes', '', 'came one point short'], ['Gold', '#f0b429', '#fff4c9', '#c9283e', 'none', 'glow', 'is exactly what you hoped'], ['Emerald', '#1fa06a', '#d6ffe6', '#ffc933', 'scales', 'glow', 'goes to the calmest hand'], ['Sapphire', '#2a56c4', '#d6e6ff', '#ffd84a', 'zig', 'glow', 'is given at midnight'], ['Platinum', '#dfe6f5', '#fff', '#a45bf0', 'hearts', 'glow', 'needed a vote'], ['Eternal', '#3a1f6a', '#ffe08a', '#ff5fb8', 'galaxy', 'glow', 'already has your name on it']],
    'Cup Of The First Champion|Torch That Lit The City|Trophy For Second Last Place|Award For Finding This Award'),
  F('EVT', 'Limited event items', 'Event', ['event', 'secret'], 'Ornament:hangs from anything|Snow Globe:shakes itself when bored|Paper Lantern:never burns down|Enamel Pin:has a very sharp opinion|Souvenir Mug:keeps drinks festive|Foil Balloon:is still floating|Party Mask:hides nothing|Street Drum:keeps the parade in step|Festival Kite:pulls toward the plaza|Tiny Cake:is far too pretty to eat|Golden Ticket:lets one person skip one queue', [], 'The Lantern That Started It|Ticket Number One|Balloon From Tomorrow|Cake Slice, Untouched')
];
const EVP = { winter: ['#7cc4ea', '#fff', '#e2493b', 'zig', 'beanie'], spooky: ['#ff8a1f', '#2d1b45', '#8fe04a', 'zig', 'horns'], summer: ['#ffcf3f', '#fff', '#19b5c0', 'stripes', 'flower'], anniv: ['#ff4d5e', '#fff3d6', '#ffc933', 'dots', 'party'], golden: ['#e8ac1e', '#fff6cf', '#c9283e', 'stars', 'crown'], mystery: ['#6a4fd0', '#d9fff8', '#ff5fb8', 'galaxy', 'moon'], legend: ['#d9552f', '#ffe08a', '#2f3a6b', 'scales', 'crown'], robot: ['#8fa6bd', '#e8f6ff', '#ff3d5e', 'circuit', 'antenna'], toyexpo: ['#ff8fc0', '#fff', '#5ac46a', 'hearts', 'bow'], grand: ['#2f4bb0', '#fff', '#e23b4e', 'checks', 'cap'] };

// Trading card universe: ten classes with thirteen characters each.
export const ELE = ['Blaze', 'Leaf', 'Tide', 'Volt', 'Shade'];
export const ELC = ['#ff6a3d', '#5ac46a', '#3a9be8', '#ffcb2e', '#8a5bd6'];
export const CARDS = [
  ['Fantasy Hero', 'ACT', 'Oriel the Lamplighter|Sir Bramble|Mira Moonblade|Tovin Quickstep|The Bellkeeper|Asha of Reeds|Garrun Oathhand|Pell the Mapmaker|Sister Thistle|Corin Farsight|Dame Harrow|Yusi Stormcaller|Old King Pebble'],
  ['Monster', 'CRE', 'Gulpmaw|Bog Baron|Tangletooth|The Hungry Door|Mudgrin|Sootling|Nine-Knuckle|Drizzlefang|Lord Crumb|Hollowhide|Skitterqueen|Bramblejaw|The Moss Below'],
  ['Robot', 'ROB', 'KX-7 Lantern|Dozer Dan|Patchwork|Miss Voltage|Sentry Nine|Hexa|The Toaster King|Rustwing|Omega Mop|Bolt Junior|Titan Crane|Glitch|Mother Board'],
  ['Sports Champion', 'SPO', 'Goal-Line Gita|Spin King Ravi|Dunk Dynasty|Lefty Marrow|Marathon Mo|Number Seven|Ace Volley|Feather Fang|Frostblade Lin|Strike Santos|Pole Sitter Pia|The Referee|Kickflip Kim'],
  ['Racing Legend', 'CAR', 'Turbo Tara|Van Vandal|Mudflap Mick|Slipstream Sol|Big Red Bertha|Dune Duchess|Rickshaw Raja|Tractor Tess|Sprinkles|The Long Goodbye|Flamin Otto|Trailblazer Bo|Apex'],
  ['Space Explorer', 'VEH', 'Commander Kepler Jo|Drift|Moonboot Mel|Twin Star Pilots|Hover Hal|The Comet Express|Captain Tug|Loop the Ace|Skyhook|Deep Dot|Rover Rosie|Line 9 to Saturn|Last Rocket Out'],
  ['Magical Creature', 'FPL', 'Emberwing|Prism Mare|Cumulus|Sporeling Sage|Wobble|Lampwing|Skybeak|Avalanche Jr|Solstice Cat|Prickle|Ribbonwyrm|Nocturne|Gourd Warden'],
  ['Arcade Champion', 'ARC', 'High Score Hari|Pole Position|Block Boss|Claw Queen|Tilt|Dancefloor Dee|Three-Point Theo|The Bellringer|Snapshot|DJ Mothball|Ticket Tycoon|Capsule Kid|Madame Maybe'],
  ['Secret Character', 'HER', 'The Attendant|Someone Behind You|Agent Intermission|The Fourth Player|Nobody Special|Mister Tuesday|The Night Cleaner|Quarter Past|A Familiar Stranger|Off Duty|Low Battery|Grandma Omega|Static'],
  ['Legendary Boss', 'PLU', 'Emperor Otterman|Hare Apparent|Ursa Maximum|Catastrophe|Toad Total|The Ice Pope|Foxglove Regent|Memory of Elephants|Octoverlord|Axolord|The Grand Hoot|Ramses the Woolly|Shellshock Prime']
];

export const ITEMS = [], BYID = {}, BYFAM = {};
const cum = []; SHARE.reduce((a, b, i) => cum[i] = a + b, 0);
const rarAt = q => cum.findIndex(c => q < c - 1e-9);
FAMS.forEach((f, fi) => {
  const out = []; const R = seeded(fi * 977 + 31);
  if (f.id === 'CRD') {
    const order = shuffled(130, R);
    CARDS.forEach(([cls, art, names], c) => names.split('|').forEach((n, b) => {
      const i = c * 13 + b, r = Math.max(0, rarAt((order[i] + .5) / 130)), el = Math.floor(R() * 5), pw = 3 + r + Math.floor(R() * 3);
      const main = ELC[el], pal = [tint(main, -4, R() * 24 - 12), '#fff3d6', tint(ELC[(el + 2) % 5], 0)];
      out.push({ n, b, th: c, r, pal, pat: ['none', 'dots', 'stripes', 'zig', 'stars', 'scales', 'circuit', 'galaxy'][Math.min(7, Math.floor(r / 1.3))], acc: r > 5 ? 'crown' : '', art, cls, card: { el, atk: pw + Math.floor(R() * 4), def: Math.max(1, pw - 1 + Math.floor(R() * 4) - 1), spd: 1 + Math.floor(R() * 9) }, d: `${cls} card, ${ELE[el]} element.` });
    }));
  } else if (f.id === 'EVT') {
    const order = shuffled(110, R);
    EVENTS.forEach((e, t) => f.bases.forEach(([n, d], b) => { const i = t * 11 + b, P = EVP[e.id]; out.push({ n: e.n.replace(' Event', '').replace(' Arcade', '') + ' ' + n, b, th: t, r: Math.max(1, rarAt((order[i] + .5) / 110)), pal: [tint(P[0], b % 3 * 3 - 3, b * 5 - 25), P[1], P[2]], pat: P[3], acc: P[4], ev: e.id, d: `From the ${e.n}. This one ${d}.` }); }));
  } else f.themes.forEach((t, ti) => f.bases.forEach(([n, d], b) => {
    const rank = ti * 13 + (b * 5 + ti * 3) % 13;
    out.push({ n: t[0] + ' ' + n, b, th: ti, r: rarAt((rank + .5) / 104), pal: [tint(t[1], (b % 3) * 3 - 3, ((b * 27) % 44) - 22), t[2], t[3]], pat: t[4], acc: t[5], d: `This ${n.toLowerCase()} ${d}, and ${t[6]}.` });
  }));
  // Hand-written names go to the item they describe: that item swaps rarity with one already in the tier.
  const nouns = f.bases.map(([n]) => n ? n.split(/[ -]/).filter(w => w.length > 2 && w !== 'The') : []), used = new Set();
  f.top.forEach((nm, k) => { const r = k < 2 ? 8 : 9, b = f.id === 'CRD' ? -1 : nouns.findIndex(ws => ws.some(w => nm.includes(w))); let it = b >= 0 && out.filter(i => i.b === b && !used.has(i)).sort((x, y) => y.r - x.r)[0]; const tier = out.filter(i => i.r === r && !used.has(i)); if (it && it.r !== r && tier.length) { const o = tier[0]; o.r = it.r; it.r = r; } if (!it) it = tier.find(i => !f.top.slice(k + 1).some(q => nouns[i.b] && nouns[i.b].some(w => q.includes(w)))) || tier[0]; it.n = nm; used.add(it); });
  const secret = out.filter(i => i.r === 9);
  secret.forEach(i => { i.pal = [tint(i.pal[0], -16), i.pal[2], '#3df0e0']; });
  out.forEach((it, i) => {
    it.fam = fi; it.i = ITEMS.length; it.id = f.id + '-' + String(i + 1).padStart(3, '0');
    it.val = Math.round(RVAL[it.r] * (.85 + R() * .4)); it.trade = Math.round(it.val * (.9 + R() * .35));
    it.src = [...f.src]; if (it.r === 9 && !it.src.includes('secret')) it.src = [f.src[0], 'secret']; if (it.ev) it.src = ['event'];
    ITEMS.push(it); BYID[it.id] = it;
  });
  BYFAM[fi] = out;
});
function shuffled(n, R) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export const SRC = {
  claw: 'Claw machines', prize: 'Grand Prize Store', capsule: 'Capsule Centre', box: 'Mystery Box Factory', pack: 'Card booster packs',
  race: 'Racing Championship rewards, racing capsules and the vehicle claw', tournament: 'Tournament rewards', event: 'Festival prizes, boxes and capsules while the event is on', secret: 'Secret machines and secret capsules'
};

// ---- inventory: key is the item id, plus ":variant" when it is not a normal copy ----
export const parse = k => { const [id, v] = k.split(':'); return { it: BYID[id], v: v || 'n' }; };
export const keyOf = (it, v) => it.id + (v && v !== 'n' ? ':' + v : '');
export const nameOf = k => { const { it, v } = parse(k); return (v === 'n' ? '' : VAR[v].n + ' ') + it.n; };
export const valOf = k => { const { it, v } = parse(k); return Math.round(it.val * VAR[v].m); };
export const tradeOf = k => { const { it, v } = parse(k); return Math.round(it.trade * VAR[v].m); };
export const count = k => S.inv[k] || 0;
export const owned = it => VARS.reduce((a, v) => a + count(keyOf(it, v.k)), 0);
export const spare = k => Math.max(0, count(k) - 1);
export const totalItems = () => Object.values(S.inv).reduce((a, b) => a + b, 0);
export function addItem(k, why = '') {
  const { it, v } = parse(k); const isNew = !S.seen[it.id]; S.inv[k] = (S.inv[k] || 0) + 1;
  if (isNew) { S.seen[it.id] = 1; S.fresh[it.id] = 1; stat('found'); stat('fam:' + FAMS[it.fam].id); stat('rar:' + it.r); }
  if (v !== 'n') { stat('variant'); S.vseen[it.id + v] = 1; }
  stat('items'); stat('got:' + FAMS[it.fam].id); if (it.r >= 2) stat('rare+'); for (let r = 0; r <= it.r; r++) stat('getr:' + r); if (it.ev) stat('evitem');
  touch(); emit('item', { k, it, v, isNew, why }); return isNew;
}
export function takeItem(k, n = 1) { if ((S.inv[k] || 0) < n) return false; S.inv[k] -= n; if (!S.inv[k]) delete S.inv[k]; touch(); return true; }

// ---- random prizes. Odds tables are the same numbers the odds screens print. ----
export function odds(w, lk = 1) { const a = RWT.map((x, r) => (w ? w[r] : x) * (r < 2 ? 1 : 1 + (lk - 1) * (.6 + r * .12))); const t = a.reduce((x, y) => x + y, 0); return a.map(x => x / t); }
export function rollR(o) { let q = Math.random(); for (let r = 0; r < 10; r++) { q -= o[r]; if (q < 0) return r; } return 0; }
export function rollVar(m = 1) { let q = Math.random() * (1000 + 135 * m); for (const v of VARS) { q -= v.k === 'n' ? v.w : v.w * m; if (q < 0) return v.k; } return 'n'; }
export function roll({ src, fams, w, lk = 1, min = 0, max = 9, vm = 1 } = {}) {
  const ev = event().id; let r = Math.max(min, Math.min(max, rollR(odds(w, lk))));
  const okd = i => (!fams || fams.includes(FAMS[i.fam].id)) && (i.ev ? (src === 'event' || (fams && fams.includes('EVT'))) && i.ev === ev : !src || i.src.includes(src) || (src === 'secret'));
  for (let d = 0; d < 10; d++) for (const q of d ? [r - d, r + d] : [r]) { if (q < min || q > max) continue; const p = ITEMS.filter(i => i.r === q && okd(i)); if (p.length) return keyOf(pick(p), rollVar(vm)); }
  return keyOf(pick(ITEMS.filter(i => i.r === 0)), 'n');
}
export const isNewItem = k => !S.seen[parse(k).it.id];
export const famDone = fi => BYFAM[fi].filter(i => S.seen[i.id]).length;
export const totalSeen = () => Object.keys(S.seen).length;
export const collValue = () => Object.entries(S.inv).reduce((a, [k, n]) => a + valOf(k) * n, 0);
