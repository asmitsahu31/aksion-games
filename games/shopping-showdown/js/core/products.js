// Product database: every item is generated from the hand-written catalogue below,
// so the same list exists in the browser, in a host's browser and on the server.
import {hash,rng,retail,clamp} from './util.js';
export const CATS={fruits:['Fruits','#4f9a2f'],vegetables:['Vegetables','#2f8a4a'],dairy:['Dairy','#2b7fc4'],chocolates:['Chocolates','#7a3b1e'],biscuits:['Biscuits','#c9852b'],snacks:['Snacks','#e0482f'],drinks:['Cold drinks','#d11f3a'],juices:['Juices','#f08a1d'],bakery:['Bakery','#b9773a'],frozen:['Frozen food','#3aa5d6'],staples:['Rice, oil and staples','#a8802a'],cleaning:['Cleaning products','#1f8fb0'],care:['Personal care','#c0488e'],household:['Household products','#56708a'],kitchen:['Kitchen accessories','#8a5a44'],electronics:['Electronics','#2d3f8f'],toys:['Toys','#f2a516'],stationery:['Stationery','#5a51b8'],pets:['Pet products','#7c9a3a'],imported:['Imported products','#0f6e63'],premium:['Premium products','#8c6a1f'],
sports:['Sports','#1c7c54'],clothing:['Clothing','#9b3d5a'],gaming:['Gaming','#5b2bbf'],furniture:['Furniture','#7d5a3c'],books:['Books','#8b2f2f'],jewellery:['Jewellery','#b08a2e'],pharmacy:['Pharmacy','#1a9c7a'],luxury:['Luxury','#3b2a3f']};
export const MATCH_CATS=Object.keys(CATS).slice(0,21);
// brand pools: [name, price multiplier]
const B={farm:[['Hara Bagh',1],['Kisan Tokri',.88],['Pahadi Farms',1.22]],milk:[['Himdhara',1],['Doodhwala & Co',.9],['Kesar Dale',1.25]],choc:[['CocoaVeda',1.2],['Meltown',1],['Kakawadi',.85]],bis:[['Golden Ghar',1],['Chaiwala Bakes',1.12],['Kurkur Co',.86]],snk:[['Chatkara Chowk',1],['Teekha Tales',1.1],['Crunchistan',.9]],fiz:[['Bubblo',1],['Zhatka Soda',.92],['Thandak',1.1]],jui:[['Ras Tokri',1],['SunSip',1.12],['Falwala',.9]],bak:[['Tandoor & Tray',1],['Maida Mill',.9],['Butterlane',1.25]],frz:[['Barfila',1],['Frost Mahal',1.15],['Himgiri Kitchen',.92]],stp:[['Anna Bhandar',1],['Sona Khet',1.14],['Ghar Ration',.88]],cln:[['Chamak Dhamak',1],['Nirmalya',1.1],['ShineOn',.9]],car:[['Neemkaya',1],['Roopsi',1.14],['AquaLeaf',1.28]],hou:[['GharSathi',1],['Sahi Cheez',.86],['Nestora',1.2]],kit:[['Rasoi Pro',1],['Tawa Ghar',.88],['SteelMitra',1.15]],ele:[['SoundMax',1],['Voltara',1.15],['Zentek',.86]],toy:[['Khel Khazana',1],['Toybaksa',.9],['Bricko Land',1.18]],sta:[['Likhai',1],['InkMitra',.9],['PaperPankh',1.15]],pet:[['Bhau & Meow',1],['TailTale',1.18]],imp:[['Nordhavn',1.1],['Casa Verdi',1.2],['Kyoto Lane',1.25]],pre:[['Shahi Khazana',1.2],['Aurum Pantry',1.35]],spo:[['Khiladi',1],['StrikeX',1.2],['Maidan',.85]],clo:[['Dhaaga',1],['Urban Tana',1.2],['Kapda Lane',.85]],gam:[['PixelPaltan',1],['NitroNagar',1.2]],fur:[['Lakdi Lane',1],['Nook & Neem',1.25]],boo:[['Kitab Ghar',1],['Panna Press',1.1]],jew:[['Jhilmil',1],['Ratnam',1.3]],pha:[['Arogya Labs',1],['MediMitra',.9]],lux:[['Maison Virasat',1.2],['Aurelio Rossi',1.4]]};
// category|name|shape|artwork|variants name:colour[:second]|sizes label:price:scale|brand pool
const SRC=`
fruits|Apples|apple|apple|Royal Gala:c93a32,Green:8fbf3a,Kashmiri Red:a81f2a|500 g:95,1 kg:185:1.06|farm
fruits|Bananas|banana|banana|Robusta:f2cf3a,Elaichi:e8c23a|6 pcs:42,12 pcs:78:1.15|farm
fruits|Oranges|orange|orange|Nagpur:f28a1e,Kinnow:f59a2b|500 g:70,1 kg:130:1.05|farm
fruits|Grapes|grapes|grapes|Green Seedless:a9cf5a,Black:3c2347|500 g:85,1 kg:160:1.1|farm
fruits|Mangoes|mango|mango|Alphonso:f5a623,Totapuri:c9c03a,Dasheri:e9b93a|1 kg:260,1 dozen:780:1.05|farm
fruits|Pineapple|pineapple|leaf|Queen:c98a2b|1 pc:89|farm
fruits|Watermelon|melon|leaf|Kiran:2f6b33|1 pc:95|farm
fruits|Pomegranate|apple|berry|Bhagwa:b3283c|500 g:140,1 kg:270:1.05|farm
fruits|Guavas|apple|leaf|Allahabadi:b9cf6a|500 g:55|farm
fruits|Papaya|mango|leaf|Ripe:e9a03a|1 pc:65:1.5|farm
fruits|Kiwi|potato|leaf|Golden:8a6a3e|3 pcs:110|farm
vegetables|Tomatoes|tomato|tomato|Hybrid:d9382a,Desi:e0532f|500 g:28,1 kg:52:1.05|farm
vegetables|Potatoes|potato|leaf|Chipsona:c9a066,Pahadi:b98d52|1 kg:35,5 kg:165:1.15|farm
vegetables|Onions|onion|onion|Nashik Red:9c3a52,White:e9e2d0|1 kg:45,5 kg:210:1.15|farm
vegetables|Carrots|carrot|leaf|Ooty:ef7d23,Delhi Red:d8432e|500 g:38|farm
vegetables|Broccoli|broccoli|leaf|Fresh:3f8a3a|1 pc:75|farm
vegetables|Cauliflower|broccoli|leaf|Snow White:efe9d6|1 pc:48:1.15|farm
vegetables|Capsicum|pepper|leaf|Green:3a8f35,Red:cf2b2b,Yellow:f2c11f|250 g:40,500 g:78:1.05|farm
vegetables|Brinjal|brinjal|leaf|Bharta:4a2452,Long Purple:5d2c6b|500 g:34|farm
vegetables|Cucumber|cucumber|leaf|Desi:4d8a3c,English:2f6e33|500 g:30|farm
vegetables|Cabbage|cabbage|leaf|Green:9cc46a,Red:6b2d5c|1 pc:38|farm
vegetables|Lemons|orange|lemon|Juicy:f0d93a|250 g:30|farm
vegetables|Mushrooms|tray|leaf|Button:f0e8d8|200 g:60|farm
dairy|Milk|carton|cow|Full Cream:1f6fc2:fff,Toned:38a3d6:fff,Double Toned:6fbf73:fff|500 ml:34:.8,1 L:66|milk
dairy|Flavoured Milk|petbottle|cow|Kesar Badam:f0b429:7a3b1e,Rose:e66a93:fff,Chocolate:6b3a22:f5d9a8|200 ml:35:.8|milk
dairy|Curd|tub|cow|Classic:fff:1f6fc2,Low Fat:e8f4fb:38a3d6|200 g:25:.75,400 g:45,1 kg:99:1.3|milk
dairy|Butter|flatbox|cow|Salted:f6d64a:c0272d,Unsalted:fbe9a3:1f6fc2|100 g:58:.8,500 g:275:1.25|milk
dairy|Cheese Slices|flatbox|cheese|Plain:ffc93a:c0272d,Pepper:f0a52b:3b2a1a|200 g:145,400 g:279:1.15|milk
dairy|Cheese Block|flatbox|cheese|Cheddar:f2a532:fff,Mozzarella:fff3d6:2b7fc4|200 g:135:.9,400 g:255:1.1|milk
dairy|Paneer|flatbox|cow|Fresh:ffffff:2f8a4a,Malai:fdf3dc:c0272d|200 g:90:.9,500 g:215:1.1|milk
dairy|Ghee|jar|cow|Cow Ghee:f2b233:7a3b1e,Desi Ghee:e69b1f:c0272d|500 ml:320:.9,1 L:620:1.15|milk
dairy|Lassi|petbottle|cow|Sweet:fff6df:f08a1d,Mango:f9b233:c9461f|200 ml:25:.8|milk
chocolates|Chocolate Bar|bar|cocoa|Milk:5b2a86:f2d08a,Dark 70%:2a1a14:c79a3c,Hazelnut:8a5a2b:f5e3c0,Orange Zest:e0701f:2a1a14,Sea Salt:1f4e66:e9f2f5|45 g:45:.75,100 g:110,180 g:190:1.2|choc
chocolates|Wafer Crunch|bar|cocoa|Classic:d11f3a:fff,Caramel:d98b2b:5a2a12|38 g:30:.7|choc
chocolates|Truffle Box|flatbox|cocoa|Assorted:5a1f2e:e6c26a,Dark Collection:1f1a18:c79a3c|200 g:399,400 g:749:1.3|choc
chocolates|Cocoa Spread|jar|cocoa|Hazelnut:5a2f1a:fff,Dark:2f1a12:e0482f|350 g:325,750 g:640:1.25|choc
chocolates|Toffee Pouch|pouch|candy|Kacha Aam:9bbf2f:f2e24a,Coffee:5a3520:f0c27a,Mixed Fruit:e8447a:ffd23a|200 g:60:.8,500 g:140:1.1|choc
chocolates|Lollipop Jar|jar|candy|Rainbow:ef4b6c:ffd23a|50 pcs:220:1.1|choc
biscuits|Glucose Biscuits|packet|wheat|Original:f6c944:c0272d|80 g:10:.75,250 g:30,800 g:90:1.3|bis
biscuits|Cream Biscuits|packet|cookie|Orange:f08a1d:fff,Chocolate:5b2c18:f2d08a,Elaichi:7fb26a:fff6df,Strawberry:e8557f:fff|100 g:25:.85,300 g:70:1.15|bis
biscuits|Butter Cookies|tin|cookie|Danish Style:1f3f8f:f2d08a,Kaju Pista:2f8a4a:f6e3b0|200 g:140:.85,400 g:265|bis
biscuits|Digestive|packet|wheat|High Fibre:b5793a:fff3dc,Oats:d9a95a:3b6e3a|150 g:45,400 g:115:1.2|bis
biscuits|Salted Crackers|flatbox|wheat|Classic:e9c46a:b2332a,Jeera:cf9a4a:3b2a1a|200 g:40|bis
biscuits|Rusk|packet|bread|Elaichi:d08a3a:fff,Milk:f0d9a8:2b7fc4|300 g:55:1.25|bis
snacks|Potato Chips|pouch|chip|Masala Munch:2b62c4:f6c944,Classic Salted:f2c230:c0272d,Cream & Onion:3f9a52:fff,Tangy Tomato:d9322b:ffd23a,Chilli Lemon:c9d62f:c0272d|52 g:20:.85,90 g:40,150 g:65:1.2|snk
snacks|Nacho Chips|pouch|nacho|Cheese:f28a1e:3b2a1a,Peri Peri:c0272d:f6c944|70 g:50|snk
snacks|Aloo Bhujia|pouch|noodle|Bikaneri:e8b62f:9c2b1f|200 g:55:.9,400 g:105:1.1,1 kg:245:1.35|snk
snacks|Namkeen Mix|pouch|nut|Khatta Meetha:f09a2b:6b2a6b,Navratan:c9461f:ffe08a|200 g:52:.9,400 g:99:1.1|snk
snacks|Popcorn|pouch|popcorn|Butter:ffdf6b:d11f3a,Caramel:c9853a:fff3dc|60 g:40,150 g:99:1.2|snk
snacks|Instant Noodles|pouch|noodle|Masala:f6c31f:c0272d,Schezwan:c9281f:1f1f1f,Veg Atta:5a9a3a:fff3dc|70 g:14:.72,280 g:56,560 g:108:1.25|snk
snacks|Cup Noodles|tub|noodle|Manchurian:d9482b:fff,Curry:e6a52b:3b2a1a|70 g:50|snk
snacks|Roasted Peanuts|pouch|nut|Salted:d9a45a:2b4a8f,Masala:c0482b:ffe08a|150 g:45:.9|snk
snacks|Makhana|pouch|popcorn|Himalayan Salt:f3e3cf:b3486b,Peri Peri:d9432b:fff|80 g:120|snk
drinks|Cola|soda|fizz|Regular:b3151f:fff,Zero:1a1a1e:d11f3a|250 ml:20:.7,750 ml:40,2 L:95:1.3|fiz
drinks|Lemon Soda|soda|lemon|Nimbu:a8c92f:f2e24a,Masala:6f8f2b:3b2a1a|250 ml:20:.7,750 ml:40,2 L:90:1.3|fiz
drinks|Orange Soda|soda|orange|Fizzy:f2771a:fff|250 ml:20:.7,2 L:92:1.3|fiz
drinks|Cola Can|can|fizz|Regular:c01722:fff,Zero:1c1c20:e0e0e0|300 ml:40|fiz
drinks|Energy Drink|slimcan|bolt|Original:1f3f9f:f2c230,Tropical:f08a1d:d11f3a,Sugar Free:cfd6dc:1f3f9f|250 ml:115|fiz
drinks|Ginger Ale|can|fizz|Dry:2f6b45:e6c26a|300 ml:60|fiz
drinks|Iced Tea|petbottle|tea|Lemon:d9a62b:3b6e3a,Peach:f2a07a:9c2b1f|350 ml:45:.9|fiz
drinks|Mineral Water|petbottle|drop|Spring:cfe9f7:1f6fc2|500 ml:10:.85,1 L:20:1.05|fiz
drinks|Water Jar|jerry|drop|Spring:bfe0f2:1f6fc2|5 L:70|fiz
drinks|Coconut Water|carton|leaf|Tender:7fb26a:fff|200 ml:45:.65,1 L:170|jui
juices|Fruit Juice|carton|orange|Orange:f28a1e:fff,Mixed Fruit:c9281f:f6c944,Apple:b5c94a:c0272d,Guava:f08a9a:3f8a3a,Litchi:f5b7c2:b3283c,Pomegranate:9c1f3c:fff|200 ml:25:.62,1 L:125|jui
juices|Mango Drink|petbottle|mango|Ripe:f7a81b:3f8a3a|250 ml:20:.8,600 ml:45,1.2 L:80:1.25|jui
juices|Cold Pressed Juice|glassbottle|berry|Beet Carrot:a8233c:fff,Green Detox:5f9a3a:fff,Citrus:f5b52b:fff|250 ml:140|jui
juices|Squash|glassbottle|orange|Orange:f0811a:fff,Khus:2f8a3a:fff,Rose Sharbat:d11f4a:fff|700 ml:165:1.15|jui
juices|Aam Panna|petbottle|mango|Tangy:9bb52f:3b2a1a|600 ml:60|jui
bakery|Bread|loaf|bread|White:f2d9a8:c0272d,Brown:b5793a:3b2a1a,Multigrain:9c6b3a:3b6e3a|400 g:50|bak
bakery|Burger Buns|bunpack|bread|Sesame:e0a050:c0272d|4 pcs:45|bak
bakery|Croissant|croissant|bread|Butter:d98f3a,Chocolate:7a4322|1 pc:70,4 pcs:250:1.2|bak
bakery|Cupcake|cupcake|cake|Vanilla:fdf0d0:e8557f,Chocolate:5a2f1a:f2d08a,Red Velvet:b3283c:fff|1 pc:60,6 pcs:330:1.2|bak
bakery|Doughnut|donut|cake|Strawberry:ef6f97,Choco Glaze:4a2414,Sprinkle:f7b2c6|1 pc:65|bak
bakery|Cake|cake|cake|Black Forest:3a1f16:fff,Pineapple:fff3c4:f2c230,Butterscotch:e0a548:fff|500 g:450,1 kg:850:1.2|bak
bakery|Baguette|baguette|bread|French:d9a05a|1 pc:110|bak
bakery|Pizza Base|bunpack|bread|Thin Crust:ecd3a0:2f8a4a|2 pcs:40|bak
bakery|Muffins|cupcake|cake|Blueberry:d9b37a:4a4a9c,Banana Walnut:b9853a:5a3520|2 pcs:110|bak
bakery|Nankhatai|tin|cookie|Ghee:f2cf8a:9c2b1f|300 g:160|bak
frozen|Ice Cream Tub|tub|scoop|Vanilla:fff3d0:1f6fc2,Chocolate:5a2f1a:f2d08a,Mango:f9a825:c0272d,Kulfi:b9cf9a:3b6e3a,Butterscotch:e6a23c:7a3b1e|700 ml:220:1.2,1.5 L:410:1.5|frz
frozen|Ice Cream Cone|cone|scoop|Choco:5a2f1a:f2d08a,Strawberry:ef6f97:fff|110 ml:45|frz
frozen|French Fries|pouch|fries|Classic:e0322b:f6c944,Crinkle:f2a51f:c0272d|450 g:130:1.05,1 kg:260:1.3|frz
frozen|Green Peas|pouch|leaf|Sweet:3f9a3a:fff|500 g:95:1,1 kg:180:1.2|frz
frozen|Veg Momos|flatbox|dumpling|Classic:d9482b:fff,Paneer:2f8a4a:fff|10 pcs:150:1.1,20 pcs:280:1.3|frz
frozen|Aloo Tikki|flatbox|fries|Masala:e89a2b:9c2b1f|400 g:120:1.1|frz
frozen|Pizza|pizzabox|pizza|Margherita:c0272d:fff,Farmhouse:3b7a3a:ffe08a,Paneer Tikka:f0811a:3b2a1a|1 pc:249|frz
frozen|Parathas|flatbox|bread|Aloo:d99a3a:9c2b1f,Lachha:e6c27a:2b4a8f|5 pcs:125:1.15|frz
frozen|Fish Fingers|flatbox|fish|Crispy:1f6fa8:fff|300 g:280:1.1|frz
staples|Basmati Rice|sack|wheat|Classic:1f5f3a:f2d08a,Biryani Special:8c1f2e:f2d08a|1 kg:145:.72,5 kg:690:1.1|stp
staples|Atta|sack|wheat|Whole Wheat:c9862b:fff3dc,Multigrain:8a6a2f:fff|1 kg:58:.72,5 kg:265:1.05,10 kg:510:1.3|stp
staples|Toor Dal|pouch|nut|Unpolished:e8b23a:3b6e3a|500 g:92:.85,1 kg:178:1.05|stp
staples|Rajma|pouch|nut|Chitra:b56a5a:fff|500 g:98:.85,1 kg:190:1.05|stp
staples|Sugar|pouch|star|Sulphur Free:dfeaf2:1f6fc2|1 kg:50,5 kg:240:1.45|stp
staples|Salt|pouch|star|Iodised:ffffff:c0272d,Himalayan Pink:f0b6a8:7a3b3b|1 kg:28:.8|stp
staples|Sunflower Oil|oilbottle|flower|Refined:f6c21f:2f8a4a|1 L:155,5 L:760:1.5|stp
staples|Mustard Oil|oilbottle|flower|Kachi Ghani:d9a01f:c0272d|1 L:175|stp
staples|Olive Oil|glassbottle|olive|Extra Virgin:5a6b22:e6c26a|500 ml:540,1 L:990:1.2|imp
staples|Garam Masala|tallbox|chilli|Shahi:9c2b1f:f2c230|50 g:48:.6,100 g:88:.75|stp
staples|Turmeric Powder|pouch|chilli|Lakadong:f0a81f:c0272d|200 g:62:.7|stp
staples|Red Chilli Powder|pouch|chilli|Kashmiri:c0201f:f2c230|200 g:95:.7|stp
staples|Tomato Ketchup|squeeze|tomato|Classic:c8201f:fff,Chilli Garlic:9c1f1a:3b6e3a|500 g:105,1 kg:180:1.2|stp
staples|Mango Pickle|jar|mango|Achaari:c96a1f:3b6e3a|400 g:120|stp
staples|Mixed Fruit Jam|jar|berry|Classic:b3283c:fff|500 g:165|stp
staples|Honey|squeeze|bee|Pure:e69b1f:3b2a1a|250 g:125:.8,500 g:230:1|stp
staples|Corn Flakes|tallbox|wheat|Original:f2b233:c0272d,Honey Almond:c9862b:1f3f8f|250 g:105:.85,875 g:340:1.15|imp
staples|Oats|tallbox|wheat|Rolled:e9d3a8:2b5f9c,Masala:d9662b:3b6e3a|400 g:110:.85,1 kg:215:1.05|stp
staples|Muesli|tallbox|berry|Fruit & Nut:a8482b:fff3dc|500 g:320|imp
staples|Tea|tallbox|tea|Assam Strong:9c1f1f:f2c230,Darjeeling:2f6b45:f2d9a8,Masala Chai:c96a1f:3b2a1a|250 g:140:.7,500 g:270:.9|stp
staples|Instant Coffee|jar|coffee|Classic:6b3a22:d11f3a,Gold:b5862b:2a1a14|50 g:165:.75,200 g:560:1|imp
cleaning|Laundry Liquid|detergent|bubble|Front Load:1f5fb8:f2c230,Matic Top Load:2f9a5a:fff,Lavender:7a5ab8:fff|1 L:225,2 L:410:1.2|cln
cleaning|Washing Powder|sack|bubble|Ultra White:1f6fc2:f28a1e,Lemon Fresh:c9d62f:1f6fc2|1 kg:130:.72,4 kg:480:1.05|cln
cleaning|Dishwash Liquid|squeeze|lemon|Lemon:b5d12f:2f8a3a,Pudina:3fa57a:fff|500 ml:105,750 ml:155:1.12|cln
cleaning|Dishwash Bar|flatbox|lemon|Lemon:c9dc3a:2f6b2f|300 g:30:.7|cln
cleaning|Floor Cleaner|handlebottle|flower|Citrus:f28a1e:fff,Lavender:8a5ac0:fff,Pine:2f7a4a:fff|1 L:199,2 L:369:1.2|cln
cleaning|Toilet Cleaner|toiletbottle|bubble|Blue:1f4fb0:fff,Ocean:1f8fa8:fff|500 ml:95:.9,1 L:178:1.1|cln
cleaning|Glass Cleaner|spray|drop|Streak Free:3f9fd8:fff|500 ml:110|cln
cleaning|Kitchen Spray|spray|bubble|Degreaser:f0601f:fff|400 ml:165|cln
cleaning|Scrub Pads|flatbox|star|Green:3a9a4a:f2d93a|3 pcs:45:.7|cln
cleaning|Broom|broom|star|Phool Jhadu:b98d52:c0272d|1 pc:145|hou
cleaning|Mop Bucket|bucket|drop|Spin:2b8fc4:fff|1 set:1299:1.15|hou
care|Shampoo|pumpbottle|leaf|Amla:3f6b2f:fff,Onion:8a3a5a:fff,Anti-Dandruff:1f5fa8:fff|340 ml:285,650 ml:499:1.2|car
care|Conditioner|squeeze|flower|Silk:e8a0b8:fff|180 ml:210|car
care|Soap|flatbox|flower|Sandal:d9a86a:8c1f2e,Neem:5a9a4a:fff,Rose:e66a93:fff|125 g:42:.55,4 x 125 g:160:.95|car
care|Toothpaste|tubebox|tooth|Clove:c0272d:fff,Charcoal:26262b:3fd0c0,Herbal:3a8f45:fff|100 g:65:.9,200 g:115:1.1|car
care|Toothbrush|hangpack|tooth|Soft:3fa5d6:fff,Medium:e0482f:fff|1 pc:35,4 pcs:120:1.15|car
care|Hand Wash|pumpbottle|bubble|Aloe:6fbf73:fff,Lavender:a58ad6:fff|250 ml:99:.85|car
care|Face Wash|tubestand|drop|Neem:5faa5a:fff,Vitamin C:f2962b:fff|100 ml:155|car
care|Body Lotion|pumpbottle|flower|Cocoa:8a5a3a:fff,Aloe:a8d08a:3b6e3a|400 ml:340|car
care|Deodorant|aerosol|bolt|Sport:1f3f6b:3fd0c0,Musk:2a2a2e:c79a3c,Floral:e8a0c8:fff|150 ml:225|car
care|Hair Oil|glassbottle|leaf|Coconut:dff0f7:2f8a3a,Almond:d9a05a:7a3b1e|200 ml:120:.85,500 ml:265:1.1|car
care|Talcum Powder|aerosol|flower|Jasmine:fff:b3486b|300 g:185|car
care|Shaving Foam|aerosol|drop|Menthol:1f6fa8:fff|250 ml:215|car
care|Sunscreen|tubestand|sun|SPF 50:ffc23a:fff|50 g:349|car
household|Tissue Box|tissuebox|flower|Soft:cfe3f2:7a5ab8,Floral:f2c6d6:b3486b|200 pulls:85|hou
household|Toilet Rolls|rollpack|flower|2 Ply:d6e9f7:1f6fc2,3 Ply:f2e6f7:7a5ab8|4 rolls:130:.85,10 rolls:310:1.2|hou
household|Kitchen Towel|rollpack|drop|Absorb:f7efd0:f28a1e|2 rolls:140:.8|hou
household|Garbage Bags|tubebox|leaf|Medium:2f6b45:fff,Large:26262b:f2c230|30 pcs:99|hou
household|Aluminium Foil|tubebox|star|Strong:b8c2cc:c0272d|9 m:85,25 m:210:1.15|hou
household|Mosquito Liquid|hangpack|bolt|Night:c0272d:f2c230|45 ml:79|hou
household|Agarbatti|tubebox|flower|Sandal:9c5a2f:f2d08a,Mogra:e9f2e0:3b6e3a|100 sticks:60:.8|hou
household|Matchbox Pack|flatbox|bolt|10 in 1:c9281f:f2c230|10 boxes:20:.6|hou
household|LED Bulb|bulbbox|sun|9 W:f2f5f7:f28a1e,12 W:fff3d0:1f6fc2|1 pc:99,4 pcs:360:1.15|ele
household|Storage Basket|basket|star|Blue:3f8fc4,Peach:f2a07a|1 pc:199|hou
household|Umbrella|umbrella|drop|Black:26262b,Maroon:7a1f2e|1 pc:449|hou
kitchen|Steel Bottle|flask|drop|Silver:c9ced4,Midnight:1f2a44,Coral:e8705a|750 ml:549,1 L:699:1.1|kit
kitchen|Lunch Box|lunchbox|star|3 Tier:c9ced4:e8705a|1 pc:599|kit
kitchen|Food Container|container|leaf|Airtight:bfe0f2:2b8fc4,Green:cfe9c0:3f8a3a|500 ml:120:.8,Set of 3:330:1.15|kit
kitchen|Non-stick Pan|pan|star|Onyx:26262b,Terracotta:b5533a|24 cm:799,28 cm:1099:1.12|kit
kitchen|Pressure Cooker|cooker|star|Classic:c9ced4|3 L:1349,5 L:1899:1.15|kit
kitchen|Coffee Mug|mug|coffee|Indigo:2f3f8f,Mustard:e0a51f,White:f5f2ec|1 pc:199,Set of 4:699:1.1|kit
kitchen|Dinner Plates|plates|flower|Blue Pottery:3f7fb8,Ivory:f5efe0|Set of 6:999|kit
kitchen|Chopping Board|board|leaf|Bamboo:d9b06a|1 pc:349|kit
kitchen|Kitchen Scale|scale|star|Digital:e9edf0|1 pc:749|ele
kitchen|Tea Kettle|kettle|tea|Steel:c9ced4,Red:b3283c|1.5 L:1199|ele
kitchen|Mixer Grinder|mixer|bolt|750 W:b3283c,White:f0f0f0|3 jars:3499|ele
electronics|Wireless Headphones|headphones|note|Matte Black:232327,Ivory:efe9dd,Navy:22335f|1 pc:2499|ele
electronics|Earbuds|earbuds|note|Black:232327,White:f4f4f4|1 pair:1499|ele
electronics|Keyboard|keyboard|bolt|Office:2a2a2e,White:eef0f2|1 pc:899|ele
electronics|Gaming Mouse|mouse|bolt|RGB Black:1e1e24,White:eef0f2|1 pc:1299|ele
electronics|Smartphone|phone|star|Ocean Blue:2f6fb8,Graphite:2a2a2e,Mint:a8dcc0|128 GB:15999,256 GB:21999|ele
electronics|Bluetooth Speaker|speaker|note|Black:232327,Teal:1f8f8a,Red:b3283c|10 W:1799,30 W:4299:1.3|ele
electronics|Smartwatch|watch|heart|Black:232327,Rose:e0a8a0|1 pc:2999|ele
electronics|Power Bank|powerbank|bolt|Black:232327,White:f0f0f0|10000 mAh:999,20000 mAh:1699:1.15|ele
electronics|Laptop|laptop|star|Silver:c9ced4,Graphite:3a3a40|14 inch:42999,15.6 inch:54999:1.1|ele
electronics|Tablet|phone|star|Grey:5a5f66|10 inch:17999:1.5|ele
electronics|Smart TV|tv|sun|Black:1e1e22|32 inch:13999,43 inch:24999:1.25|ele
electronics|Table Lamp|lamp|sun|White:f2f2f2,Black:26262b|1 pc:799|ele
electronics|Hair Dryer|dryer|bolt|Pink:e88aa8,Black:26262b|1200 W:1099|ele
electronics|USB Cable|hangpack|bolt|Type C:3a3a40:3fd0c0|1 m:249|ele
electronics|Webcam|webcam|star|1080p:232327|1 pc:1899|ele
toys|Teddy Bear|teddy|heart|Honey:c98a4a,Cream:efe0c4,Pink:f0a8b8|30 cm:499,60 cm:1099:1.5|toy
toys|Doll|doll|heart|Princess:e8557f,Explorer:3fa57a|1 pc:649|toy
toys|Toy Car|toycar|bolt|Racer Red:d11f2a,Blue Flash:1f5fd0,Yellow Taxi:f2c11f|1 pc:299|toy
toys|Building Blocks|blocksbox|star|City:f2c11f:d11f2a,Space:1f3f9f:fff|100 pcs:599,500 pcs:1799:1.3|toy
toys|Action Figure|figure|bolt|Captain Bijli:1f5fd0:f2c11f,Shadow Ninja:2a2a2e:d11f2a|1 pc:799|toy
toys|Robot|robot|bolt|Gearu:b8c2cc:f08a1d|1 pc:1299|toy
toys|Magic Cube|cube|star|3x3:26262b|1 pc:249|toy
toys|Board Game|gamebox|star|Ludo Mahal:e0482f:f2c11f,Snakes & Seedhi:3f8a3a:fff,Vyapar Nagar:1f3f8f:f2d08a|1 pc:399|toy
toys|Soft Ball|ball|star|Rainbow:e8447a|1 pc:149:.8|toy
toys|Train Set|blocksbox|star|Express:2f6b45:f2c11f|1 set:1499:1.3|toy
stationery|Notebook|notebook|pencil|Ruled:2b62c4:fff,Plain:e0482f:fff,Spiral:2a2a2e:f2c11f|200 pages:75,300 pages:120:1.1|sta
stationery|Gel Pens|hangpack|pencil|Blue:1f4fb0:fff,Black:26262b:fff,Neon:ef3f97:f2e24a|5 pcs:60,10 pcs:110:1.15|sta
stationery|Pencil Box|pencilbox|pencil|Space:2b3a8f:f2c11f,Unicorn:e8a0d0:fff|1 pc:199|sta
stationery|Colour Pencils|flatbox|pencil|Rainbow:f2c11f:d11f2a|12 pcs:90:.9,24 pcs:175:1.1|sta
stationery|Glue Stick|tubestand|star|Clear:f2c11f:1f4fb0|15 g:40:.7|sta
stationery|Calculator|calculator|star|Scientific:2a2f3a,Basic:e9edf0|1 pc:695|sta
stationery|Sticky Notes|flatbox|pencil|Neon:f2e24a:ef3f97|4 pads:99:.6|sta
stationery|Geometry Box|flatbox|star|Exam:1f6fa8:f2c230|1 pc:150:.9|sta
stationery|School Bag|backpack|star|Navy:22335f,Red:b3283c,Teal:1f8f8a|1 pc:999|clo
pets|Dog Food|sack|paw|Chicken:c0272d:f2d08a,Veg:3f8a3a:fff|1.2 kg:390:.75,3 kg:899:1.05|pet
pets|Cat Food|pouch|paw|Ocean Fish:1f6fa8:fff|480 g:230|pet
pets|Dog Biscuits|tallbox|paw|Milk:f2c98a:1f6fc2|500 g:180:.85|pet
pets|Pet Bowl|bowl|paw|Steel:c9ced4,Blue:3f8fc4|1 pc:249|pet
pets|Chew Bone|bone|paw|Rubber:e0705a|1 pc:199|pet
pets|Cat Litter|sack|paw|Lavender:a58ad6:fff|5 kg:449:1.05|pet
pets|Pet Shampoo|pumpbottle|paw|Gentle:7ac0d6:fff|200 ml:275:.9|pet
imported|Pasta|packet|wheat|Penne:1f6f4a:fff,Fusilli:b3283c:fff,Spaghetti:1f3f8f:f2c230|500 g:215:1.1|imp
imported|Pasta Sauce|jar|tomato|Arrabbiata:b3201a:f2c230,Basil:9c2b1f:3b8a3a|350 g:285|imp
imported|Olives|jar|olive|Black:3a3038:e6c26a,Green:7a8a3a:fff|450 g:310|imp
imported|Matcha Tea|tin|tea|Ceremonial:5f8a3a:fff3dc|50 g:890:.7|imp
imported|Swiss Chocolate|bar|cocoa|Alpine Milk:b3283c:fff,Extra Dark:26201c:c79a3c|100 g:345|imp
imported|Peanut Butter|jar|nut|Crunchy:c98a3a:b3283c,Smooth:e0a95a:1f3f8f|340 g:295:.95,1 kg:620:1.25|imp
imported|Maple Syrup|glassbottle|leaf|Grade A:9c5a1f:c0272d|250 ml:780|imp
imported|Soy Sauce|glassbottle|fish|Dark:2a1a14:c0272d|200 ml:180:.85|imp
imported|Sparkling Water|glassbottle|drop|Natural:2f8a5a:fff|750 ml:210:1.1|imp
premium|Saffron|tin|flower|Kashmiri Mongra:8c1f2e:e6c26a|2 g:850:.5|pre
premium|Almonds|jar|nut|Mamra:9c6b3a:e6c26a|500 g:1450|pre
premium|Dry Fruit Box|flatbox|nut|Royal:4a1f3a:e6c26a,Festive:8c1f2e:e6c26a|500 g:1199:1.3,1 kg:2299:1.5|pre
premium|Artisan Coffee|pouch|coffee|Coorg Estate:3a241a:e6c26a,Araku:2f4a3a:e6c26a|250 g:695|pre
premium|Manuka Style Honey|jar|bee|Wild Forest:b5701f:26201c|500 g:1890|pre
premium|Silver Leaf Tea|tin|tea|First Flush:2f3f3a:e6c26a|100 g:1250:.85|pre
premium|Gourmet Hamper|basket|heart|Celebration:c9a066|1 pc:3499:1.35|pre
sports|Cricket Bat|bat|star|English Willow:e6cfa0:c0272d,Kashmir Willow:d9b87a:1f3f8f|Full size:2499|spo
sports|Football|ball|star|Match:f5f5f5,Street:f2c11f|Size 5:799:1.15|spo
sports|Cricket Ball|ball|star|Leather Red:a81f24|1 pc:349:.42|spo
sports|Tennis Racket|racket|bolt|Carbon:1f3f8f,Aero:d9e22f|1 pc:1899|spo
sports|Dumbbell|dumbbell|bolt|Hex:2a2a2e|2.5 kg:499:.85,5 kg:899,10 kg:1699:1.25|spo
sports|Running Shoes|shoe|bolt|Coral:e8604a,Navy:22335f,Volt:c9e22f|1 pair:2799|spo
sports|Yoga Mat|mat|flower|Purple:7a5ab8,Teal:1f8f8a|6 mm:699|spo
sports|Skipping Rope|hangpack|bolt|Speed:26262b:c9e22f|1 pc:249|spo
sports|Badminton Shuttles|aerosol|star|Feather:f5f5f5:2f8a4a|Tube of 10:549:1.1|spo
sports|Basketball|ball|star|Indoor:d9692b|Size 7:999:1.25|spo
sports|Helmet|helmet|star|Batting Blue:1f3f9f,White:f0f0f0|1 pc:1599|spo
clothing|T-Shirt|tshirt|star|White:f5f5f5,Black:26262b,Rust:b5533a,Olive:6b7a3a|M:499,L:549:1.05|clo
clothing|Denim Jeans|folded|star|Indigo:2f4a7a,Black:2a2a2e|32:1499,34:1599:1.03|clo
clothing|Kurta|tshirt|flower|Mustard:dfa52b,Ivory:f2ead8,Maroon:7a1f2e|M:1199,L:1249:1.05|clo
clothing|Hoodie|tshirt|bolt|Grey:8a8f96,Forest:2f5a3f|L:1399:1.08|clo
clothing|Cap|cap|star|Navy:22335f,Red:b3283c|Free size:349|clo
clothing|Sneakers|shoe|star|White:f5f5f5,Tan:b98d5a|1 pair:2199|clo
clothing|Saree|folded|flower|Banarasi:8c1f3a,Cotton Blue:2f6f9c|5.5 m:3499|clo
clothing|Handbag|handbag|heart|Tan:a8683a,Plum:5a2a4a|1 pc:1799|clo
clothing|Backpack|backpack|bolt|Charcoal:3a3a40,Mustard:dfa52b|25 L:1499|clo
clothing|Socks|hangpack|star|Ankle:e9edf0:e0482f|3 pairs:249|clo
gaming|Game Controller|controller|gamepad|Carbon:232327,Arctic:f0f2f4,Crimson:b3202f|1 pc:3999|gam
gaming|Game Console|console|gamepad|Void Black:1c1c22,Pearl:eef0f2|1 TB:44999|gam
gaming|Game Disc|gamecase|gamepad|Turbo Gully:d9322b:f2c11f,Lost Haveli:2a3a5a:8fd0e0,Cosmo Raja:4a1f8f:f27ad0,Kabaddi Kings:1f7a4a:fff|1 pc:2999|gam
gaming|Gaming Headset|headphones|gamepad|RGB Green:1e2a22,RGB Pink:3a1f30|1 pc:3499|gam
gaming|Mechanical Keyboard|keyboard|gamepad|Neon:1e1e26|1 pc:4499|gam
gaming|Gift Card|hangpack|gamepad|1000 Coins:4a1f8f:f2c11f|1 pc:1000|gam
gaming|VR Headset|vr|gamepad|White:f0f2f4|1 pc:29999|gam
furniture|Armchair|chair|heart|Teal:2f7a7a,Mustard:dfa52b,Blush:d99a9a|1 pc:8999|fur
furniture|Sofa|sofa|heart|Grey:7a7f86,Navy:2f3f5f|3 seater:24999|fur
furniture|Coffee Table|table|leaf|Oak:b98d5a,Walnut:5f4230|1 pc:5499|fur
furniture|Bookshelf|shelfunit|leaf|Oak:b98d5a,White:eeeae2|5 tier:6999|fur
furniture|Stool|stool|leaf|Oak:b98d5a|1 pc:1499|fur
furniture|Cushion|cushion|flower|Rust:b5533a,Indigo:2f3f8f,Ivory:efe6d2|16 inch:399|fur
furniture|Table Lamp|lamp|sun|Brass:c9a04a|1 pc:2499:1.2|fur
furniture|Wall Clock|clock|star|Classic:26262b,Oak:b98d5a|12 inch:899|fur
furniture|Plant Pot|plantpot|leaf|Terracotta:b5623a,White:f0ece4|1 pc:599|fur
books|Novel|book|star|The Monsoon Ledger:2f4a7a:f2d08a,Chai at Platform 9:b5623a:fff3dc,The Last Lamplighter:1f2a2f:e6b84a,Mango Season:e0a01f:7a1f2e|Paperback:399|boo
books|Cookbook|book|chilli|Rasoi Rules:c0371f:fff3dc,Ten Minute Tiffin:2f8a5a:fff|Hardcover:799:1.15|boo
books|Children's Book|book|heart|Gajju Goes to Market:3fa5d6:f2c11f,Moon in a Matka:3a2a6b:f5e3a0|Board book:299|boo
books|Comic|book|bolt|Captain Bijli 1:f2c11f:d11f2a,Auto Rani:1f9a8a:f5e3a0|Issue:199:.95|boo
books|Exam Guide|book|pencil|Aptitude Made Easy:1f3f8f:f2c230,Coding Interview Drills:26262b:3fd0c0|Paperback:549:1.15|boo
books|Atlas|book|star|World of Maps:1f6fa8:fff|Hardcover:1299:1.3|boo
books|Dictionary|book|pencil|English to Hindi:8c1f2e:fff|Hardcover:649:1.1|boo
jewellery|Gold Ring|ring|heart|Solitaire:e0b23a,Rose Gold:e0a080|18 K:18999|jew
jewellery|Necklace|necklace|heart|Kundan:e0b23a,Pearl:f0e8dc|1 pc:34999|jew
jewellery|Earrings|earring|heart|Jhumka:e0b23a,Silver:d0d5da|1 pair:4999|jew
jewellery|Bangles|bangle|heart|Lac Red:b3283c,Gold:e0b23a|Set of 4:2499|jew
jewellery|Silver Anklet|bangle|heart|Payal:d0d5da|1 pair:1899|jew
jewellery|Dress Watch|watch|star|Gold:c9a04a,Steel:c9ced4|1 pc:7999|jew
pharmacy|Pain Relief Gel|tubebox|heart|Fast:d9322b:fff|50 g:145:.8|pha
pharmacy|Vitamin C|pillbottle|orange|Chewable:f28a1e:fff|60 tabs:280|pha
pharmacy|Multivitamin|pillbottle|heart|Daily:2b8fc4:fff,Women:b3486b:fff|60 tabs:450|pha
pharmacy|Bandages|flatbox|heart|Flexi:e9c0a0:c0272d|100 pcs:120:.7|pha
pharmacy|Antiseptic Liquid|glassbottle|heart|Classic:b5701f:2f8a4a|250 ml:130:.9|pha
pharmacy|Hand Sanitiser|pumpbottle|drop|70%:bfe0f2:1f6fc2|500 ml:250|pha
pharmacy|First Aid Kit|firstaid|heart|Home:d9322b:fff|1 kit:699|pha
pharmacy|Thermometer|hangpack|heart|Digital:f0f5f7:1a9c7a|1 pc:199|pha
pharmacy|Protein Powder|jar|bolt|Chocolate:3a241a:f2c11f,Vanilla:efe0c0:1f3f8f|1 kg:2299:1.6|pha
pharmacy|Face Masks|tissuebox|heart|3 Ply:bfe3ef:1f8fa8|50 pcs:199:.9|pha
luxury|Perfume|perfume|flower|Oud Nawab:6b3a1f,Gulab Noir:b3486b,Azure:3f7fb8|100 ml:6499|lux
luxury|Leather Handbag|handbag|star|Cognac:9c5a2f,Noir:1e1a1c,Emerald:1f5a45|1 pc:24999|lux
luxury|Silk Scarf|folded|flower|Paisley:b3283c,Peacock:1f6f7a|1 pc:5999:.8|lux
luxury|Sunglasses|glasses|sun|Tortoise:6b4022,Noir:1e1e22|1 pc:8999|lux
luxury|Fountain Pen|hangpack|pencil|Heritage:1f2a44:e6c26a|1 pc:7499:.9|lux
luxury|Chronograph Watch|watch|star|Rose Gold:d9a080,Steel Blue:5a7a9a|1 pc:64999|lux
luxury|Scented Candle|candle|flower|Mogra:efe6d2,Sandalwood:c99a6a|300 g:2999|lux
luxury|Leather Belt|hangpack|star|Classic:5a3520:e6c26a|1 pc:3999|lux`;
const DESC={apple:'crisp and juicy',cow:'chilled fresh from the dairy',cocoa:'rich cocoa for a sweet break',chip:'thin, crunchy and loud',fizz:'cold bubbles in every sip',bubble:'cuts through stains and grease',note:'plays music without getting in the way',bolt:'built for speed and power',heart:'a favourite gift',paw:'made for four-legged family members',pencil:'handy for school or office',gamepad:'made for long gaming nights',sun:'brightens up the day',tea:'best with hot water and a break',coffee:'wakes you up in the morning',wheat:'made from grain',drop:'clear and clean',flower:'with a soft floral scent',leaf:'straight from nature',star:'an everyday essential',bread:'baked golden brown',cake:'sweet and soft',scoop:'keep it frozen until you eat it',tooth:'for a brighter smile',chilli:'adds heat and colour to a dish',nut:'small, crunchy and filling',bee:'golden and slow to pour',fish:'from the sea',noodle:'ready in minutes',candy:'colourful and sugary'};
const SHAPE_WORD={carton:'carton',petbottle:'plastic bottle',soda:'plastic bottle',glassbottle:'glass bottle',can:'metal can',slimcan:'slim can',pouch:'pouch',sack:'bag',packet:'long packet',bar:'flat bar',jar:'jar',tub:'tub',tin:'round tin',flatbox:'flat box',tallbox:'tall box',tubebox:'long box',pumpbottle:'pump bottle',spray:'trigger spray',aerosol:'spray can',squeeze:'squeeze bottle',hangpack:'hanging pack',detergent:'bottle with a handle',sofa:'large piece'};
function grams(s){const m=/([\d.]+)\s*(kg|g|ml|L)\b/.exec(s);return m?(m[2]==='kg'||m[2]==='L'?+m[1]*1000:+m[1]):0}
function build(){const out=[];let n=0;const seen=new Set();
  for(const line of SRC.trim().split('\n')){const [cat,name,arch,art,vs,ss,bp]=line.split('|');
    const V=vs.split(',').map(v=>{const [a,c,d]=v.split(':');return{a,c:'#'+(c.length===3?c.replace(/./g,'$&$&'):c),d:d?'#'+(d.length===3?d.replace(/./g,'$&$&'):d):null}});
    const S=ss.split(',').map(s=>{const[l,p,k]=s.split(':');return{l,p:+p,k:+(k||1)}});const brands=B[bp];
    V.forEach((v,vi)=>S.forEach((s,si)=>brands.forEach((b,bi)=>{
      const key=cat+name+v.a+s.l+b[0];if(seen.has(key))return;seen.add(key);const h=hash(key),r=rng(h);
      const title=(/^(Regular|Original|Classic|Plain|1 pc)$/.test(v.a)&&V.length===1?'':v.a+' ')+name;
      const price=retail(s.p*b[1]*r.range(.94,1.07));const g=grams(s.l);
      const roll=r();const lux=Math.log10(price)/5;const q=roll+lux*.25;
      const rarity=q>1.17?6:q>1.1?5:q>1.02?4:q>.92?3:q>.75?2:q>.5?1:0;
      out.push({id:n++,key,name:title,base:name,variant:v.a,brand:b[0],cat,arch,art,size:s.l,grams:g,scale:s.k,price,c1:v.c,c2:v.d||'#ffffff',seed:h,style:bi*3+(h%3),rarity,
        desc:`A ${SHAPE_WORD[arch]||'product'} from the ${CATS[cat][0].toLowerCase()} section, ${DESC[art]||'an everyday essential'}. Comes as ${s.l}.`})})))}
  return out}
export const PRODUCTS=build();
export const RARITY=['Common','Uncommon','Rare','Epic','Legendary','Mythic','Ultimate'];
export const RARITY_COL=['#7d8790','#3f9a52','#2f78d0','#8a45c9','#e08a12','#d8304f','#12b5b0'];
export const byId=id=>PRODUCTS[id];
// Difficulty decides how unusual and expensive the pool is.
const DIFF={easy:p=>p.price<=600,medium:p=>p.price<=2500,hard:p=>p.price>=80,extreme:p=>p.price>=250,mixed:()=>true};
export function pickPool({cats=MATCH_CATS,count=50,min=0,max=1e9,difficulty='mixed',seed=1}){
  const r=rng(hash('pool'+seed));let all=PRODUCTS.filter(p=>cats.includes(p.cat)&&p.price>=min&&p.price<=max);const d=all.filter(DIFF[difficulty]||DIFF.mixed);if(d.length>=Math.min(count,all.length))all=d;
  // Round-robin over categories, and prefer products that look different from each other.
  const by={};r.shuffle(all).forEach(p=>(by[p.cat]??=[]).push(p));const used=new Map();for(const c in by)by[c].sort((a,b)=>0);
  const out=[];const L=r.shuffle(Object.keys(by));let guard=0;
  while(out.length<count&&guard++<5000){let added=false;for(const c of L){if(out.length>=count)break;const l=by[c];if(!l.length)continue;let bi=0,bs=1e9;for(let i=0;i<Math.min(l.length,40);i++){const s=(used.get(l[i].base)||0)*10+(used.get(l[i].base+l[i].variant)||0)*4+i*.01;if(s<bs){bs=s;bi=i}}const p=l.splice(bi,1)[0];used.set(p.base,(used.get(p.base)||0)+1);used.set(p.base+p.variant,(used.get(p.base+p.variant)||0)+1);out.push(p);added=true}if(!added)break}
  return out.map(p=>p.id)}
// Match prices differ from the catalogue so nobody can learn the answers from the code or an earlier match.
export function matchPrices(ids,seed,spread=.3,min=0,max=1e9){const r=rng(hash('price'+seed));const m={};for(const id of ids){const p=PRODUCTS[id];m[id]=spread?clamp(retail(p.price*r.range(1-spread,1+spread)),Math.max(5,min),max):p.price}return m}
