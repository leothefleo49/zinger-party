import { definePack } from './packHelper';

export const worldPacks = [
  definePack({
    id: 'travel',
    name: 'World Tour',
    emoji: '🌍',
    description: 'Landmarks, dream destinations, and things you’d post.',
    tone: 'sky',
    raw: `
Eiffel Tower|1
Statue of Liberty|1
Great Wall of China|1
Pyramids of Giza|1
Big Ben|1
Taj Mahal|1
Colosseum|1
Mount Rushmore|1
Golden Gate Bridge|1
Niagara Falls|1
Disneyland|1
Beach|1
Airport|1
Hotel|1
Passport|1
Suitcase|1
Postcard|1
Souvenir|1
Road trip|1
Camping|1
Machu Picchu|2
Christ the Redeemer|2
Sydney Opera House|2
Leaning Tower of Pisa|2
Stonehenge|2
Petra|2
Angkor Wat|2
Chichen Itza|2
Mount Fuji|2
Santorini|2
Venice|2
Paris|2
Tokyo|2
New York City|2
London|2
Rome|2
Barcelona|2
Iceland|2
Amsterdam|2
Yellowstone|2
Grand Canyon|2
Serengeti|2
Sahara Desert|2
Amazon Rainforest|2
Great Barrier Reef|2
Northern Lights|2
Buckingham Palace|2
Times Square|2
Hollywood Sign|2
Las Vegas|2
Route 66|2
Hagia Sophia|3
Alhambra|3
Neuschwanstein Castle|3
Matterhorn|3
Lake Bled|3
Plitvice Lakes|3
Cappadocia|3
Wadi Rum|3
Easter Island|3
Galapagos Islands|3
Victoria Falls|3
Table Mountain|3
Uluru|3
Milford Sound|3
Bora Bora|3
Maldives|3
Marrakech|3
Dubrovnik|3
Reykjavik|3
Antarctica|3
Trans-Siberian Railway|3
Panama Canal|3
Mount Everest|3
Dead Sea|3
Salar de Uyuni|3
Ha Long Bay|3
Bagan|3
`,
  }),
  definePack({
    id: 'nature',
    name: 'Wild Nature',
    emoji: '🌿',
    description: 'Weather, landscapes, and the science of planet Earth.',
    tone: 'mint',
    raw: `
Rainbow|1
Thunderstorm|1
Snowflake|1
Sunflower|1
Oak tree|1
River|1
Mountain|1
Ocean|1
Volcano|1
Waterfall|1
Desert|1
Forest|1
Beach|1
Cloud|1
Moon|1
Stars|1
Tornado|1
Lightning|1
Aurora borealis|2
Coral reef|2
Mangrove|2
Glacier|2
Geyser|2
Canyon|2
Sand dune|2
Tundra|2
Swamp|2
Rainforest|2
Monsoon|2
Hailstorm|2
Drought|2
Wildfire|2
Earthquake|2
Tsunami|2
Quicksand|2
Oasis|2
Wetlands|2
Fjord|2
Meadow|2
Prairie|2
Savanna|2
Permafrost|3
Watershed|3
Biodiversity|3
Photosynthesis|3
Carbon footprint|3
El Nino|3
La Nina|3
Indian summer|3
Heat island|3
Crepuscular rays|3
Bioluminescence|3
Symbiosis|3
Camouflage|3
Hibernation|3
Migration|3
Pollination|3
Deforestation|3
Desertification|3
Acid rain|3
Ozone layer|3
Greenhouse effect|3
Continental drift|3
Tectonic plates|3
Coral bleaching|3
`,
  }),
  definePack({
    id: 'space',
    name: 'Space & Sci-Fi',
    emoji: '🚀',
    description: 'Blast off into planets, physics, and far-fetched futures.',
    tone: 'violet',
    raw: `
Rocket|1
Astronaut|1
Moon|1
Planet|1
Star|1
Alien|1
UFO|1
Spaceship|1
Telescope|1
Comet|1
Meteor|1
Galaxy|1
Space station|1
Satellite|1
Solar system|1
Mars|1
Saturn|1
Sun|1
Milky Way|2
Black hole|2
Supernova|2
Nebula|2
Asteroid belt|2
Gravity|2
Orbit|2
Spacesuit|2
Mission control|2
Launchpad|2
Countdown|2
Spacewalk|2
Rover|2
Light-year|2
Big Bang|2
Solar eclipse|2
Lunar eclipse|2
International Space Station|2
Hubble Telescope|2
James Webb Telescope|2
Wormhole|2
Warp speed|2
Zero gravity|2
Crater|2
Event horizon|3
Dark matter|3
Dark energy|3
Red giant|3
White dwarf|3
Neutron star|3
Pulsar|3
Quasar|3
Exoplanet|3
Kuiper Belt|3
Oort Cloud|3
Asteroid mining|3
Space junk|3
Gravitational waves|3
Multiverse|3
String theory|3
Fermi paradox|3
Goldilocks zone|3
Terraforming|3
Light pollution|3
Spaghettification|3
Time travel|2
Teleportation|2
Hologram|2
Cyborg|2
`,
  }),
  definePack({
    id: 'myth',
    name: 'Myths & Legends',
    emoji: '⚡',
    description: 'Gods, monsters, and legends from around the world.',
    tone: 'yellow',
    raw: `
Dragon|1
Unicorn|1
Mermaid|1
Wizard|1
Witch|1
Giant|1
Fairy|1
Genie|1
Ghost|1
Vampire|1
Werewolf|1
Zombie|1
Elf|1
Troll|1
Ogre|1
Goblin|1
Phoenix|1
Griffin|1
Zeus|2
Hades|2
Poseidon|2
Athena|2
Hercules|2
Medusa|2
Minotaur|2
Cyclops|2
Pegasus|2
Achilles|2
Thor|2
Loki|2
Odin|2
Freya|2
Anubis|2
Ra|2
Horus|2
Osiris|2
Cupid|2
Aphrodite|2
Apollo|2
Artemis|2
Hermes|2
Icarus|2
King Midas|2
Pandora's box|2
Cerberus|3
Hydra|3
Sphinx|3
Chimera|3
Centaur|3
Satyr|3
Nymph|3
Titan|3
Prometheus|3
Persephone|3
Hera|3
Ares|3
Hephaestus|3
Demeter|3
Dionysus|3
Hela|3
Fenrir|3
Jormungandr|3
Yggdrasil|3
Valhalla|3
Ragnarok|3
Mjolnir|3
Excalibur|3
Merlin|3
Lady of the Lake|3
Loch Ness Monster|3
Bigfoot|3
Yeti|3
Chupacabra|3
Kraken|3
Baba Yaga|3
Anansi|3
Quetzalcoatl|3
Sun Wukong|3
`,
  }),
  definePack({
    id: 'holidays',
    name: 'Holidays & Parties',
    emoji: '🎉',
    description: 'Gatherings, gifts, and traditions worth celebrating.',
    tone: 'pink',
    raw: `
Birthday party|1
Balloon|1
Confetti|1
Pinata|1
Gift|1
Cake|1
Candles|1
Party hat|1
Fireworks|1
Parade|1
Costume|1
Invitation|1
Greeting card|1
New Year's Eve|1
Valentine's Day|1
Easter egg|1
Thanksgiving|1
Mother's Day|1
Father's Day|1
Graduation|1
Baby shower|2
Bachelorette party|2
Bridal shower|2
Housewarming|2
Potluck|2
Secret Santa|2
White Elephant|2
Gift exchange|2
Pin the tail on the donkey|2
Musical chairs|2
Treasure hunt|2
Scavenger hunt|2
Costume contest|2
Karaoke night|2
Game night|2
BBQ|2
Picnic|2
Block party|2
Parade float|2
Firework show|2
Balloon animal|2
Sparkler|2
Bonfire|2
Sleepover|2
Reunion|2
Retirement party|2
Gender reveal|2
Anniversary|2
First dance|2
Toast|3
Speech|3
Roast|3
Icebreaker|3
Party foul|3
Plus-one|3
RSVP|3
Dress code|3
Black tie|3
Open bar|3
Party crasher|3
Afterparty|3
Photo booth|3
Party favor|3
Thank-you notes|3
Maid of honor|3
Best man|3
Bouquet toss|3
Garter toss|3
Conga line|3
Electric slide|3
Macarena|3
Chicken dance|3
Cupid shuffle|3
Limbo|3
`,
  }),
  definePack({
    id: 'christmas',
    name: 'Tinsel Town',
    emoji: '🎄',
    description: 'Santa, snow days, and songs you’ll hum all December.',
    tone: 'lime',
    raw: `
Santa Claus|1
Christmas tree|1
Reindeer|1
Snowman|1
Stocking|1
Candy cane|1
Gingerbread man|1
Jingle bells|1
Sleigh|1
Presents|1
Elf|1
Mrs. Claus|1
Nativity scene|1
Star|1
Holly|1
Mistletoe|1
Christmas lights|1
Christmas carols|1
Eggnog|1
Sugar cookies|1
Rudolph|2
Frosty the Snowman|2
Grinch|2
Scrooge|2
Tiny Tim|2
Nutcracker|2
Sugarplum fairy|2
Yule log|2
Advent calendar|2
Wreath|2
Tinsel|2
Ornament|2
Snow globe|2
Christmas sweater|2
White Christmas|2
Silent Night|2
Deck the Halls|2
The Night Before Christmas|2
Gingerbread house|2
Mulled cider|2
Christmas Eve|2
Boxing Day|2
Krampus|2
Three Wise Men|2
Ugly sweater party|2
Snow day|2
Sledding|2
Ice skating|2
Figgy pudding|3
Chestnuts roasting|3
Fruitcake|3
Mince pie|3
Wassailing|3
St. Nick|3
La Befana|3
Las Posadas|3
Nochebuena|3
Sinterklaas|3
Nutcracker suite|3
Hark! The Herald Angels Sing|3
O Holy Night|3
Little Drummer Boy|3
Silver Bells|3
Winter Wonderland|3
Let It Snow|3
Sleigh Ride|3
`,
  }),
  definePack({
    id: 'halloween',
    name: 'Spooky Season',
    emoji: '🎃',
    description: 'Pumpkins, potions, and things that go bump in the night.',
    tone: 'coral',
    raw: `
Pumpkin|1
Ghost|1
Witch|1
Vampire|1
Zombie|1
Skeleton|1
Spiderweb|1
Bat|1
Cauldron|1
Jack-o'-lantern|1
Costume|1
Trick or treat|1
Candy corn|1
Haunted house|1
Mummy|1
Werewolf|1
Black cat|1
Full moon|1
Scarecrow|1
Graveyard|1
Frankenstein's monster|2
Dracula|2
Witch's broom|2
Pointy hat|2
Cobweb|2
Tombstone|2
Coffin|2
Potion|2
Spell book|2
Crystal ball|2
Haunted castle|2
Fog machine|2
Candy bucket|2
Pumpkin patch|2
Corn maze|2
Hayride|2
Apple bobbing|2
Spooky soundtrack|2
Murder mystery|2
Monster mash|2
Thriller dance|2
Ghost story|2
Ouija board|2
Vampire fangs|2
Fake blood|2
Glow stick|2
Costume party|2
Mask|2
Witching hour|3
Blood moon|3
Poltergeist|3
Doppelganger|3
Banshee|3
Grim reaper|3
Headless horseman|3
Sleepy Hollow|3
Edgar Allan Poe|3
The Raven|3
Addams Family|3
Hocus Pocus|3
Rocky Horror Picture Show|3
Slasher movie|3
Jump scare|3
Final girl|3
Voodoo doll|3
Seance|3
All Hallows' Eve|3
`,
  }),
  definePack({
    id: 'summer',
    name: 'Summer Vibes',
    emoji: '🌊',
    description: 'Sunshine, saltwater, and the sweet smell of sunscreen.',
    tone: 'sky',
    raw: `
Beach ball|1
Sunscreen|1
Flip-flops|1
Ice cream truck|1
Sandcastle|1
Surfboard|1
Pool float|1
Sunglasses|1
Snow cone|1
Lemonade stand|1
Picnic|1
Camping|1
Hiking|1
Fishing|1
Road trip|1
Fireworks|1
BBQ|1
Swimming|1
Snorkeling|2
Scuba diving|2
Wakeboarding|2
Jet skiing|2
Paddleboarding|2
Kayaking|2
Parasailing|2
Island hopping|2
Tropical vacation|2
Pool party|2
Water park|2
Slip and slide|2
Sprinkler|2
Lawn chair|2
Hammock|2
Tiki torches|2
Luau|2
Beach umbrella|2
Tide pools|2
Boardwalk|2
Bonfire|2
Heat wave|2
Summer camp|2
Campfire song|2
Rope swing|2
Diving board|2
Indian summer|3
Dog days of summer|3
Cicada|3
Firefly|3
Lightning bug|3
Cabana|3
Beach read|3
Catch of the day|3
Low tide|3
High tide|3
Sea breeze|3
Saltwater hair|3
Sandy car|3
Melting popsicle|3
Sun-kissed|3
Golden hour|3
Summer Friday|3
Summer fling|3
Road trip playlist|3
Backyard movie night|3
Night swim|3
Sunrise swim|3
Beach bonfire|3
Sand in your sandwich|3
`,
  }),
  definePack({
    id: 'kids',
    name: "Kids' Corner",
    emoji: '🧒',
    description: 'Bright, simple, and perfect for younger clue-givers.',
    tone: 'lime',
    raw: `
Dog|1
Cat|1
Ball|1
Balloon|1
Apple|1
Banana|1
Car|1
Bus|1
Train|1
Plane|1
Boat|1
Cow|1
Pig|1
Duck|1
Frog|1
Fish|1
Bird|1
Bee|1
Sun|1
Moon|1
Star|1
Tree|1
Flower|1
House|1
Bed|1
Chair|1
Spoon|1
Cup|1
Hat|1
Shoe|1
Book|1
Teddy bear|1
Ice cream|1
Cake|1
Cookie|1
Bubbles|1
Slide|1
Swing|1
Kite|1
Drum|1
Guitar|1
Robot|1
Rocket|1
Crown|1
Rainbow|1
Snowman|1
Birthday|1
Monkey bars|2
Sandbox|2
Seesaw|2
Hopscotch|2
Coloring book|2
Crayon|2
Sticker|2
Backpack|2
Wagon|2
Tricycle|2
Scooter|2
Jump rope|2
Duck duck goose|2
Tag|2
Hide and seek|2
Simon says|2
Ring around the rosie|2
Pat-a-cake|2
Peekaboo|2
Tooth fairy|2
Piggy bank|2
Puppet show|2
Magic trick|2
Treasure chest|2
Double Dutch|3
Red light green light|3
Capture the flag|3
Kickball|3
Four square|3
Tetherball|3
Wallball|3
Kick the can|3
Sardines|3
Telephone|3
Twenty questions|3
I spy|3
Rock paper scissors|3
Musical chairs|3
Limbo|3
Pinata|3
Scavenger hunt|3
Lemonade stand|3
`,
  }),
  definePack({
    id: 'idioms',
    name: 'Say What?',
    emoji: '💬',
    description: 'Idioms and expressions that make no literal sense.',
    tone: 'mint',
    raw: `
Piece of cake|1
Break a leg|1
Couch potato|1
Raining cats and dogs|1
Once in a blue moon|1
Hit the books|1
Cold feet|1
Butterflies in your stomach|1
Hold your horses|1
Cost an arm and a leg|1
Spill the beans|1
Let the cat out of the bag|1
Under the weather|1
Break the ice|1
On cloud nine|1
See eye to eye|1
Two peas in a pod|1
When pigs fly|1
Hot potato|1
Speak of the devil|1
Bite the bullet|2
Barking up the wrong tree|2
Beat around the bush|2
Burn the midnight oil|2
Cry over spilled milk|2
Cut corners|2
Every cloud has a silver lining|2
Give someone the cold shoulder|2
Go the extra mile|2
Hit the nail on the head|2
Jump on the bandwagon|2
Kill two birds with one stone|2
Let sleeping dogs lie|2
Miss the boat|2
On the fence|2
Play devil's advocate|2
Pull someone's leg|2
Steal someone's thunder|2
Take it with a grain of salt|2
The ball is in your court|2
Throw in the towel|2
Turn a blind eye|2
Weather the storm|2
Wrap your head around|2
Bite off more than you can chew|3
Burn bridges|3
By the skin of your teeth|3
Can of worms|3
Curiosity killed the cat|3
Elephant in the room|3
Fortune favors the bold|3
Get a taste of your own medicine|3
Hedge your bets|3
In the heat of the moment|3
It takes two to tango|3
Jump the gun|3
Keep your eyes peeled|3
Leave no stone unturned|3
Make a long story short|3
Once bitten, twice shy|3
Out of the frying pan into the fire|3
Play it by ear|3
Read between the lines|3
Take a rain check|3
Through thick and thin|3
Turn over a new leaf|3
Up in arms|3
You can't judge a book by its cover|3
A blessing in disguise|3
Actions speak louder than words|3
All ears|3
Bend over backwards|3
Bite your tongue|3
Break the mold|3
Call it a day|3
Cut to the chase|3
Don't count your chickens before they hatch|3
Fit as a fiddle|3
Get out of hand|3
Give the benefit of the doubt|3
Hang in there|3
Hit the sack|3
Keep it under wraps|3
Long shot|3
Make ends meet|3
On thin ice|3
Pull yourself together|3
Rule of thumb|3
Skeletons in the closet|3
Step up to the plate|3
The last straw|3
`,
  }),
  definePack({
    id: 'party',
    name: 'Night Out',
    emoji: '🪩',
    description: 'Dance floors, late-night food, and questionable decisions.',
    tone: 'violet',
    raw: `
Dance floor|1
DJ|1
Karaoke|1
Selfie|1
Photo booth|1
Birthday toast|1
Sparkler|1
Party bus|1
VIP|1
Bouncer|1
Cover charge|1
Coat check|1
Taxi|1
Late-night pizza|1
Neon sign|1
Glow sticks|1
Disco ball|1
Confetti|1
Club|1
Bar|1
Concert|1
Festival|1
Tailgate|1
House party|1
Game night|1
Movie night|1
Trivia night|1
Open mic|1
Rooftop bar|1
Food truck|1
Last call|2
Designated driver|2
Dance battle|2
Conga line|2
Limbo|2
Truth or dare|2
Never have I ever|2
Slow dance|2
Mosh pit|2
Crowd surf|2
Sing-along|2
Encore|2
Opening act|2
Meet-cute|2
Wingman|2
Girls' night|2
Guys' night|2
Plus-one|2
Afterparty|2
Nightcap|2
Brunch|2
Recovery day|2
YOLO|3
Main character|3
IYKYK|3
Bartender's special|3
Mystery drink|3
Lost jacket|3
Missing earring|3
3 a.m. diner|3
Cab queue|3
Group photo|3
Playlist takeover|3
Same song twice|3
Dance circle|3
Elevator pitch|3
Networking|3
Name recall fail|3
Birthday shot|3
Sparkler send-off|3
After-hours playlist|3
`,
  }),
  definePack({
    id: 'afterdark',
    name: 'After Hours',
    emoji: '🔞',
    description: 'Flirty, cheeky, and a little bit messy. Adults only.',
    tone: 'coral',
    adult: true,
    raw: `
Blind date|1
Crush|1
First kiss|1
Slow dance|1
Love letter|1
Candlelit dinner|1
Holding hands|1
Butterflies|1
Wingman|1
Pickup line|1
Dating app|1
Swipe right|1
Romantic comedy|1
Bubble bath|1
Massage|1
Champagne|1
Meet-cute|2
Friends with benefits|2
Rebound|2
Situationship|2
Third wheel|2
Seen at 2 a.m.|2
Booty call|2
Walk of shame|2
Netflix and chill|2
Body shot|2
Truth or dare|2
Strip poker|2
Skinny dip|2
Hot tub|2
Making out|2
Hickey|2
Lingerie|2
Pole dancing|2
Striptease|2
Roleplay|2
Cuffing season|3
Thirst trap|3
Sliding into DMs|3
Morning after|3
Breakup text|3
Read at 2:14 a.m.|3
U up?|3
Hookup culture|3
Consent|3
Afterglow|3
Pillow talk|3
Bedroom eyes|3
Seven minutes in heaven|3
Spin the bottle|3
Kiss cam|3
Mile high club|3
Friends with exes|3
The ick|3
Love bombing|3
Sneaky link|3
Body count|3
Romantic getaway|3
Meeting the parents|3
`,
  }),
];
