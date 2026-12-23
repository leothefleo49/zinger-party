import { definePack } from './packHelper';

export const corePacks = [
  definePack({
    id: 'everyday',
    name: 'Everyday Objects',
    emoji: '🪑',
    description: 'The stuff within arm’s reach that you never think about.',
    tone: 'lime',
    raw: `
Toothbrush|1
Pillow|1
Umbrella|1
Mirror|1
Candle|1
Key|1
Wallet|1
Scissors|1
Alarm clock|1
Backpack|1
Water bottle|1
Sticky note|1
Paper clip|1
Remote control|1
Headphones|1
Charger|1
Flashlight|1
Trash can|1
Doormat|1
Hanger|1
Shoelace|1
Bandage|1
Stapler|1
Zipper|1
Rubber duck|1
Piggy bank|1
Bubble wrap|2
Swiss Army knife|2
Fire extinguisher|2
Extension cord|2
Duct tape|2
Lint roller|2
Cork|2
Frisbee|2
Swing set|2
Ladder|2
Wheelbarrow|2
Fishing rod|2
Bird feeder|2
Wind chime|2
Lawn mower|2
Garden hose|2
Measuring tape|2
Plunger|2
Ice cube tray|2
Shoe horn|3
Bookend|3
Whisk|3
Colander|3
Doorstop|3
Weather vane|3
Cuckoo clock|3
Music box|3
Snow globe|3
Paperweight|3
Knitting needle|3
Corkscrew|3
Letter opener|3
Coat rack|3
Humidifier|3
`,
  }),
  definePack({
    id: 'food',
    name: 'Food & Drink',
    emoji: '🍕',
    description: 'From midnight snacks to fancy plates with French names.',
    tone: 'coral',
    raw: `
Pizza|1
Hamburger|1
Spaghetti|1
Tacos|1
Pancakes|1
Popcorn|1
Ice cream|1
Apple|1
Banana|1
Watermelon|1
Cheese|1
Eggs|1
Chicken nuggets|1
French fries|1
Hot dog|1
Salad|1
Soup|1
Rice|1
Peanut butter|1
Coffee|1
Sushi|2
Ramen|2
Burrito|2
Quesadilla|2
Lasagna|2
Caesar salad|2
Clam chowder|2
Fish and chips|2
Chicken curry|2
Fried rice|2
Grilled cheese|2
Avocado toast|2
Smoothie|2
Milkshake|2
Lemonade|2
Hot chocolate|2
Garlic bread|2
Onion rings|2
Mozzarella sticks|2
Meatballs|2
Dumplings|2
Pad Thai|2
Cheesesteak|2
Pulled pork|2
Mac and cheese|2
Coleslaw|2
Guacamole|2
Hummus|2
Pickle|2
Oatmeal|2
Croissant|3
Sourdough starter|3
Charcuterie board|3
Beef Wellington|3
Eggs Benedict|3
Tiramisu|3
Creme brulee|3
Paella|3
Pho|3
Bibimbap|3
Goulash|3
Ratatouille|3
Quiche|3
Risotto|3
Gnocchi|3
Ceviche|3
Kimchi|3
Miso soup|3
Poutine|3
Yorkshire pudding|3
Baked Alaska|3
Souffle|3
`,
  }),
  definePack({
    id: 'snacks',
    name: 'Snacks & Sweets',
    emoji: '🍩',
    description: 'Desserts, candy aisle classics, and 3 p.m. cravings.',
    tone: 'pink',
    raw: `
Chocolate bar|1
Cookie|1
Donut|1
Cupcake|1
Lollipop|1
Gummy bears|1
Potato chips|1
Pretzel|1
Marshmallow|1
Cotton candy|1
Popsicle|1
Brownie|1
Birthday cake|1
Bubble gum|1
Jelly beans|1
Fruit snacks|1
Crackers|1
Trail mix|1
Candy cane|1
S'more|2
Churro|2
Macaron|2
Eclair|2
Fudge|2
Caramel apple|2
Rice Krispies treat|2
Ice cream sandwich|2
Banana split|2
Sundae|2
Cheesecake|2
Apple pie|2
Pumpkin pie|2
Cinnamon roll|2
Waffle cone|2
Chocolate-covered strawberries|2
Peanut brittle|2
Toffee|2
Nougat|2
Baklava|2
Mochi|2
Key lime pie|2
Mille-feuille|3
Pavlova|3
Panettone|3
Sticky toffee pudding|3
Bananas Foster|3
Cherries Jubilee|3
Profiteroles|3
Cannoli|3
Zeppole|3
Alfajor|3
Brigadeiro|3
Turkish delight|3
Halva|3
`,
  }),
  definePack({
    id: 'animals',
    name: 'Animal Kingdom',
    emoji: '🦁',
    description: 'Creatures great, small, and deeply weird.',
    tone: 'yellow',
    raw: `
Elephant|1
Giraffe|1
Penguin|1
Dolphin|1
Lion|1
Tiger|1
Monkey|1
Kangaroo|1
Panda|1
Owl|1
Frog|1
Duck|1
Cow|1
Pig|1
Horse|1
Sheep|1
Cat|1
Dog|1
Rabbit|1
Bee|1
Butterfly|1
Snake|1
Shark|1
Whale|1
Octopus|1
Crab|1
Platypus|2
Sloth|2
Armadillo|2
Meerkat|2
Chameleon|2
Flamingo|2
Peacock|2
Hedgehog|2
Raccoon|2
Koala|2
Hippopotamus|2
Rhinoceros|2
Cheetah|2
Gorilla|2
Sea turtle|2
Jellyfish|2
Starfish|2
Seahorse|2
Pelican|2
Toucan|2
Pufferfish|2
Electric eel|2
Red panda|2
Snow leopard|2
Narwhal|2
Wombat|2
Capybara|2
Axolotl|2
Pangolin|3
Aye-aye|3
Okapi|3
Quokka|3
Tapir|3
Manatee|3
Mantis shrimp|3
Glass frog|3
Dumbo octopus|3
Tardigrade|3
Vampire squid|3
Kakapo|3
Sun bear|3
Komodo dragon|3
Goblin shark|3
Frilled lizard|3
Shoebill stork|3
Naked mole rat|3
Blobfish|3
Yeti crab|3
`,
  }),
  definePack({
    id: 'actions',
    name: 'Action Words',
    emoji: '🏃',
    description: 'Verbs, habits, and feelings that are very fun to act out.',
    tone: 'sky',
    raw: `
Running|1
Jumping|1
Swimming|1
Sneezing|1
Yawning|1
Laughing|1
Crying|1
Sleeping|1
Eating|1
Drinking|1
Dancing|1
Singing|1
Clapping|1
Whistling|1
Snoring|1
Hiccuping|1
Waving|1
Stretching|1
Kicking|1
Throwing|1
Catching|1
Climbing|1
Crawling|1
Skipping|1
Spinning|1
Tiptoeing|2
Juggling|2
Knitting|2
Skydiving|2
Surfing|2
Snowboarding|2
Bungee jumping|2
Tightrope walking|2
Parallel parking|2
Doing a cartwheel|2
Building a snowman|2
Blowing out candles|2
Opening a stubborn jar|2
Folding a fitted sheet|2
Untangling earphones|2
Giving a piggyback ride|2
Arm wrestling|2
Staring contest|2
Hide and seek|2
Rock paper scissors|2
Telling a secret|2
Reading a map|2
Taking a selfie|2
Brushing your teeth|2
Procrastinating|3
Overthinking|3
Deja vu|3
Writer's block|3
Awkward silence|3
Small talk|3
Brain freeze|3
Second thoughts|3
Muscle memory|3
FOMO|3
Stage fright|3
Making a decision|3
Losing your train of thought|3
Forgetting a name|3
Pretending to be busy|3
Multitasking|3
Manifesting|3
Hangry|3
Sunday scaries|3
Mental math|3
Reading the room|3
`,
  }),
  definePack({
    id: 'jobs',
    name: 'Odd Jobs',
    emoji: '💼',
    description: 'Careers from the everyday to the “wait, that’s a job?”',
    tone: 'violet',
    raw: `
Doctor|1
Teacher|1
Firefighter|1
Police officer|1
Chef|1
Farmer|1
Pilot|1
Dentist|1
Singer|1
Actor|1
Artist|1
Barber|1
Mail carrier|1
Plumber|1
Lifeguard|1
Librarian|1
Cashier|1
Bus driver|1
Astronaut|1
Athlete|1
Architect|2
Electrician|2
Carpenter|2
Veterinarian|2
Journalist|2
Photographer|2
Mechanic|2
Tailor|2
Magician|2
Comedian|2
Tour guide|2
Flight attendant|2
Construction worker|2
Real estate agent|2
Social media manager|2
Personal trainer|2
Taxi driver|2
Truck driver|2
Scientist|2
Judge|2
Translator|2
Coach|2
Park ranger|2
Bartender|2
Sommelier|3
Actuary|3
Stenographer|3
Blacksmith|3
Locksmith|3
Upholsterer|3
Auctioneer|3
Choreographer|3
Meteorologist|3
Archaeologist|3
Paleontologist|3
Marine biologist|3
Sound engineer|3
Stunt double|3
Storm chaser|3
Museum curator|3
Air traffic controller|3
Wedding planner|3
Fact checker|3
Food critic|3
`,
  }),
  definePack({
    id: 'home',
    name: 'Around the House',
    emoji: '🧹',
    description: 'Rooms, appliances, and the junk drawer we all have.',
    tone: 'mint',
    raw: `
Couch|1
Bed|1
Kitchen sink|1
Refrigerator|1
Bathtub|1
Toilet|1
Broom|1
Vacuum cleaner|1
Laundry basket|1
Dishwasher|1
Oven|1
Microwave|1
Bookshelf|1
Wardrobe|1
Curtains|1
Bedroom|1
Bathroom|1
Kitchen|1
Living room|1
Garage|1
Attic|1
Basement|1
Mop|2
Dustpan|2
Ironing board|2
Clothesline|2
Pantry|2
Cupboard|2
Blender|2
Toaster|2
Kettle|2
Coffee maker|2
Food processor|2
Washing machine|2
Dryer|2
Furnace|2
Thermostat|2
Radiator|2
Ceiling fan|2
Chandelier|2
Mantelpiece|2
Linen closet|2
Junk drawer|2
Spice rack|2
Coat closet|2
Wainscoting|3
Crown molding|3
Baseboard|3
Banister|3
Skylight|3
Bay window|3
Walk-in closet|3
Kitchen island|3
Breakfast nook|3
Mudroom|3
Laundry chute|3
Sump pump|3
Water heater|3
Fuse box|3
Hardwood floor|3
Wall-to-wall carpet|3
Squeaky floorboard|3
Popcorn ceiling|3
`,
  }),
  definePack({
    id: 'clothes',
    name: 'Fit Check',
    emoji: '👕',
    description: 'Wardrobe staples, statement pieces, and fashion crimes.',
    tone: 'coral',
    raw: `
T-shirt|1
Jeans|1
Sneakers|1
Hat|1
Socks|1
Gloves|1
Scarf|1
Dress|1
Skirt|1
Shorts|1
Jacket|1
Pajamas|1
Sunglasses|1
Belt|1
Tie|1
Boots|1
Sandals|1
Swimsuit|1
Hoodie|2
Overalls|2
Trench coat|2
Tuxedo|2
Wedding dress|2
High heels|2
Flip-flops|2
Raincoat|2
Sweater vest|2
Cardigan|2
Jumpsuit|2
Romper|2
Leggings|2
Cargo pants|2
Denim jacket|2
Bomber jacket|2
Beret|2
Beanie|2
Fedora|2
Cowboy boots|2
Bow tie|2
Suspenders|2
Kimono|2
Sari|2
Kilt|2
Onesie|2
Bathrobe|2
Windbreaker|2
Polo shirt|2
Crop top|2
Puffer jacket|3
Corset|3
Cummerbund|3
Ascot|3
Bloomers|3
Petticoat|3
Bell-bottoms|3
Cape|3
Toga|3
Lederhosen|3
Platform shoes|3
Double-breasted blazer|3
`,
  }),
  definePack({
    id: 'body',
    name: 'Body & Health',
    emoji: '🩺',
    description: 'From your funny bone to your fight-or-flight response.',
    tone: 'pink',
    raw: `
Heart|1
Brain|1
Nose|1
Elbow|1
Knees|1
Toes|1
Teeth|1
Tongue|1
Ears|1
Eyes|1
Hair|1
Fingernails|1
Skeleton|1
Muscles|1
Blood|1
Lungs|1
Funny bone|2
Adam's apple|2
Eardrum|2
Taste buds|2
Wisdom teeth|2
Appendix|2
Achilles tendon|2
Kneecap|2
Collarbone|2
Tailbone|2
Pinky toe|2
Goosebumps|2
Growth spurt|2
Pins and needles|2
Charley horse|2
Sunburn|2
Chickenpox|2
Allergy|2
X-ray|2
Stethoscope|2
Crutches|2
Wheelchair|2
Thermometer|2
Vitamin|2
Pulse|2
Placebo|3
Adrenaline|3
Metabolism|3
Circadian rhythm|3
Muscle cramp|3
Fever dream|3
Growing pains|3
Runner's high|3
Second wind|3
Fight-or-flight|3
Mindfulness|3
Sleep paralysis|3
Phantom limb|3
Immunity|3
Hydration|3
`,
  }),
  definePack({
    id: 'transport',
    name: 'On the Move',
    emoji: '🚗',
    description: 'Vehicles with wheels, wings, sails, and questionable speed.',
    tone: 'sky',
    raw: `
Car|1
Bus|1
Train|1
Airplane|1
Bicycle|1
Boat|1
Motorcycle|1
Taxi|1
Truck|1
Helicopter|1
Submarine|1
Rocket|1
Scooter|1
Skateboard|1
Hot air balloon|1
Ambulance|1
Fire truck|1
Tram|2
Ferry|2
Cruise ship|2
Sailboat|2
Canoe|2
Kayak|2
Rickshaw|2
Cable car|2
Monorail|2
Subway|2
Bulldozer|2
Excavator|2
Dump truck|2
Garbage truck|2
Ice cream truck|2
Tow truck|2
Race car|2
Go-kart|2
Segway|2
Hovercraft|2
Seaplane|2
Gondola|2
Dog sled|2
Snowmobile|2
Zamboni|2
Bumper car|3
Double-decker bus|3
Forklift|3
Cement mixer|3
Street sweeper|3
Cherry picker|3
Container ship|3
Oil tanker|3
Tugboat|3
Blimp|3
Glider|3
Ultralight|3
Space shuttle|3
Bullet train|3
Funicular|3
Pedicab|3
Tuk-tuk|3
Propeller plane|3
Hoverboard|3
Self-driving car|3
`,
  }),
  definePack({
    id: 'school',
    name: 'School Days',
    emoji: '🎒',
    description: 'Classrooms, cliques, and the smell of a fresh pencil case.',
    tone: 'yellow',
    raw: `
Pencil|1
Pen|1
Eraser|1
Notebook|1
Backpack|1
Ruler|1
Calculator|1
Chalkboard|1
Whiteboard|1
Lunchbox|1
Crayons|1
Glue stick|1
Scissors|1
Library|1
Playground|1
Recess|1
Homework|1
Pop quiz|1
Protractor|2
Compass|2
Three-ring binder|2
Spiral notebook|2
Report card|2
Field trip|2
Science fair|2
Spelling bee|2
Show and tell|2
Detention|2
Hall pass|2
Substitute teacher|2
Principal|2
Cafeteria|2
Locker|2
Homeroom|2
Valedictorian|2
Yearbook|2
Group project|2
Book report|2
Multiplication table|2
Permit slip|2
Senioritis|3
All-nighter|3
Plagiarism|3
Footnotes|3
Bibliography|3
Thesis statement|3
Standardized test|3
Ivy League|3
Gap year|3
Dean's list|3
Extra credit|3
Mnemonic device|3
Study group|3
`,
  }),
];
