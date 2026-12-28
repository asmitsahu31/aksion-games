// The whole world: nine regions and every map in it. `built` says which modes can really be played today.
export const REGIONS = [
  { id: 'jungle', n: 1, name: 'Jungle Adventures', short: 'Jungle', from: 1, to: 12, col: '#3f9b46', dark: '#1d5a2c', light: '#a8dc7a', at: [470, 560], boss: 'Jadefang, the serpent of the Sanctuary', relic: 'Emerald Heart', line: 'Green, loud and full of things that bite.' },
  { id: 'desert', n: 2, name: 'Desert Adventures', short: 'Desert', from: 13, to: 23, col: '#e0a93f', dark: '#8c5a1a', light: '#ffe09a', at: [820, 760], boss: 'Pharaoh Snoozankhamun', relic: 'Sun Disc', line: 'Sand in your boots, mummies in your way.' },
  { id: 'snow', n: 3, name: 'Snow and Ice', short: 'Snow', from: 24, to: 34, col: '#7cc3e8', dark: '#2d6a96', light: '#eaf8ff', at: [760, 250], boss: 'The Abominable Snow Mum', relic: 'Frozen Star', line: 'Bring gloves. Bring spare gloves.' },
  { id: 'forest', n: 4, name: 'Forest Adventures', short: 'Forest', from: 35, to: 45, col: '#2f7d5a', dark: '#14422f', light: '#9fd6a4', at: [1130, 430], boss: 'Old Mossbeard', relic: 'Emerald Acorn', line: 'The trees are listening. Mostly gossip.' },
  { id: 'city', n: 5, name: 'City and Society', short: 'City', from: 46, to: 56, col: '#8a8fa8', dark: '#3b4060', light: '#d5daf0', at: [1330, 760], boss: 'The Vault Keeper', relic: 'Golden Ticket', line: 'Treasure hides under the car park.' },
  { id: 'ocean', n: 6, name: 'Ocean and Islands', short: 'Ocean', from: 57, to: 67, col: '#2ea6b8', dark: '#0f5a73', light: '#a4ecec', at: [1700, 900], boss: 'Admiral Squidbeard', relic: 'Pearl of Tides', line: 'Mostly water. Partly pirates.' },
  { id: 'mountain', n: 7, name: 'Mountains and Caves', short: 'Mountains', from: 68, to: 77, col: '#a06a4a', dark: '#4c2c20', light: '#e2b48c', at: [1660, 330], boss: 'Ledgerwing, the accountant dragon', relic: 'Dragon Coin', line: 'Up is hard. Down is fast.' },
  { id: 'special', n: 8, name: 'Special Adventures', short: 'Special', from: 78, to: 89, col: '#c25aa8', dark: '#5c2356', light: '#ffc0ec', at: [2080, 560], boss: 'The Clockwork Queen', relic: 'Toy Crown', line: 'Ghosts, candy, robots. Not in that order.' },
  { id: 'mystery', n: 9, name: 'Mystery and Secret World', short: 'Mystery', from: 90, to: 108, col: '#6a55c8', dark: '#271c5c', light: '#c8bcff', at: [2060, 180], boss: 'The Shadow King', relic: 'The Ultimate Treasure', line: 'Nobody has mapped it. You are nobody. Go!' },
];
const M = `Greenleaf Jungle|Grandpa Ben lost his map. The jungle found it.
Forgotten Jungle Temple|It was forgotten for a reason. The reason has darts.
Crocodile River|The stepping stones have eyebrows.
Ancient Tree Village|Everyone lives upstairs. There are no stairs.
Hidden Waterfall|Something shiny is behind all that water.
Poisonous Swamp|Do not breathe the green bit.
Lost Explorer Camp|Tents up, fire warm, nobody home.
Monkey Kingdom|They took your bananas. You had no bananas.
Underground Jungle Ruins|Dark, deep, and there is a railway.
Giant Tree Caverns|The inside of a tree is bigger than the outside.
Ancient Snake Temple|It is all stairs and hissing.
Jungle Treasure Sanctuary|The Emerald Heart, and the one who guards it.
Golden Sand Desert|A buried city sticks out one finger.
Ancient Pyramid|Four sides, nine hundred traps.
Buried Pharaoh City|The rush hour stopped 3,000 years ago.
Desert Oasis|The water is real. The ice cream van is not.
Scorpion Valley|Check your boots. Check them again.
Sandstorm Canyon|You can lean on the wind.
Abandoned Mining Town|The last train is still running.
Underground Sand Tunnels|Something large is making them.
Lost Desert Palace|A thousand doors, one of them polite.
Ancient Mummy Tomb|They are wrapped up in their work.
Golden Pharaoh's Treasure Chamber|Please do not wake the owner.
Snowflake Village|No two houses are alike.
Frozen Mountain|The view is worth the frostbite.
Ice Cave|Sing softly in here.
Penguin Island|They have a parliament.
Frozen Lake|Thin ice, fast skates.
Snowy Forest|Every tree is wearing a hat.
Abandoned Research Station|The coffee is still warm.
Ice Castle|Slippery when royal.
Blizzard Valley|You cannot see it from here. Or from there.
Frozen Underground Temple|The torches are frozen too.
Crystal Ice Kingdom|Where the cold comes from.
Whispering Forest|It knows your browser history.
Giant Mushroom Forest|Bouncy.
Hidden Fairy Village|Watch your step. Please.
Dark Woods|Eyes. So many eyes.
Ancient Oak Temple|The acorns are armed.
Forest River|Beavers run the ferry.
Bear Mountain|They are having a picnic.
Abandoned Forest Cabin|The rocking chair will not stop.
Underground Root Caves|Every tree holds hands down here.
Magical Forest|Up is a suggestion.
Emerald Treasure Garden|The gardener is 40 feet tall.
Stickman City|Eight million stories, all two-dimensional.
Downtown Streets|The sewer has better treasure.
Residential Society|The committee has rules about shovels.
Shopping Mall|After closing time, the mannequins shop.
Abandoned Factory|The machines did not get the memo.
City Park|There is a door under the duck pond.
Underground Metro|Mind the gap. It minds you.
City Museum|One exhibit is a fake. One is alive.
Rooftop Adventure|Laundry lines are just zip lines.
Secret Underground Laboratory|Dr Volt says he can explain.
Hidden City Treasure Vault|The code is not 1234. Any more.
Tropical Island|Coconuts at six o'clock.
Pirate Beach|Sun, sand and cannon fire.
Coral Reef|The fish are very judgemental.
Underwater Kingdom|Bring a gift. They have enough water.
Sunken Ship|It is not empty.
Shark Lagoon|They only want to chat. With teeth.
Deep Ocean Cave|The light down there has a fish attached.
Pirate Fortress|Goldtooth owes you money.
Volcanic Island|Warm floors throughout.
Lost Atlantis|Not lost. Hiding.
Ocean Treasure Palace|The door is a whale.
Rocky Mountains|Rocky says: up.
Eagle Peak|The nest has your wallet.
Crystal Cave|Every step plays a note.
Underground Railway|All tickets are one-way.
Lava Cavern|The floor is exactly what you think.
Ancient Mountain Temple|10,000 steps and a gift shop.
Hidden Mine|Duke swears he left it here.
Giant Fossil Cave|Some of them are only sleeping.
Volcano Interior|Great acoustics.
Dragon's Treasure Mountain|He counts it every night.
Haunted Mansion|Seven bedrooms, nine residents, zero pulse.
Ghost Village|Everyone waves. Nobody has hands.
Abandoned Amusement Park|The carousel is winning.
Dinosaur Island|Not extinct. Just private.
Prehistoric Jungle|Mind the flowers. They mind you.
Robot City|Please rate your visit. Please. PLEASE.
Alien Planet|Take us to your leader. He owes us rent.
Space Station|No gravity, some gravy.
Candy Kingdom|The guards are only biscuits.
Toy World|Someone very big is about to tidy up.
Ancient Clockwork City|It stops at midnight. So do you.
Magical Floating Islands|Held up by belief. Keep believing.
Forgotten Kingdom|What was it called again?
The Underground World|There is a sun down here. Who lit it?
Shadow Forest|Your shadow took a different path.
Secret Military Island|You did not read this.
The Lost Civilization|They left the lights on.
Hidden Temple Network|Every door opens in another temple.
Ancient Library|Overdue since year 12.
The Golden Labyrinth|Turn left. No. Other left.
Time Travel World|You have already finished it. Well done.
The Final Treasure Island|Everyone you met is racing you there.
The Ultimate Treasure Dimension|Every shadow has a treasure.
Upside-Down Jungle|Map 1, but gravity is having a day off.
The Lost Sock Dimension|They all came here.
Cloud Harbour|Ships sail in from the weather.
Museum After Midnight|Your own museum. Your own problem.
The Dream of Grandpa Ben|He tells it better.
Rex's Secret Hideout|There is a shrine to Rex.
The Map Room|Where unfinished places wait.
The Edge of the Page|Careful. It is only paper from here.`.split('\n');
export const MAPS = M.map((l, i) => { const [name, line] = l.split('|'), id = i + 1, r = REGIONS.find(r => id >= r.from && id <= r.to); return { id, name, line, region: r.id }; });
export const mapOf = id => MAPS[id - 1]; export const regionOf = id => REGIONS.find(r => r.id === (typeof id === 'number' ? MAPS[id - 1].region : id));
/** Filled by the level and world modules when they register, so the menus never promise a map that does not exist. */
export const BUILT = { two: {}, three: {} };
