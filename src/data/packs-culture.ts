import { definePack } from './packHelper';

export const culturePacks = [
  definePack({
    id: 'movies',
    name: 'Movie Night',
    emoji: '🎬',
    description: 'Blockbusters, comfort classics, and Oscar bait.',
    tone: 'violet',
    raw: `
Titanic|1
Frozen|1
The Lion King|1
Toy Story|1
Finding Nemo|1
Harry Potter|1
Star Wars|1
Jurassic Park|1
Spider-Man|1
Batman|1
Shrek|1
Cinderella|1
Pirates of the Caribbean|1
The Wizard of Oz|1
Home Alone|1
E.T.|1
The Matrix|2
Inception|2
Mean Girls|2
The Devil Wears Prada|2
Legally Blonde|2
Back to the Future|2
Ghostbusters|2
Jaws|2
Rocky|2
Grease|2
The Breakfast Club|2
Groundhog Day|2
Forrest Gump|2
The Truman Show|2
Die Hard|2
Indiana Jones|2
The Hunger Games|2
Twilight|2
La La Land|2
Knives Out|2
Everything Everywhere All at Once|2
The Grand Budapest Hotel|2
Dune|2
Barbie|2
Oppenheimer|2
Top Gun: Maverick|2
Parasite|3
Spirited Away|3
Pulp Fiction|3
The Godfather|3
Citizen Kane|3
Casablanca|3
Gone with the Wind|3
2001: A Space Odyssey|3
Rear Window|3
Vertigo|3
The Silence of the Lambs|3
Schindler's List|3
The Shawshank Redemption|3
One Flew Over the Cuckoo's Nest|3
Eternal Sunshine of the Spotless Mind|3
Amelie|3
Pan's Labyrinth|3
City of God|3
The Seventh Seal|3
Rashomon|3
Whiplash|3
Moonlight|3
`,
  }),
  definePack({
    id: 'tv',
    name: 'Must-See TV',
    emoji: '📺',
    description: 'Sitcoms, sagas, reality TV, and comfort rewatches.',
    tone: 'coral',
    raw: `
Friends|1
The Simpsons|1
SpongeBob SquarePants|1
Sesame Street|1
Scooby-Doo|1
Tom and Jerry|1
The Office|1
Stranger Things|1
Game of Thrones|1
Breaking Bad|1
The Big Bang Theory|1
Grey's Anatomy|1
The Bachelor|1
Jeopardy!|1
Wheel of Fortune|1
Bluey|1
Seinfeld|2
Parks and Recreation|2
Brooklyn Nine-Nine|2
How I Met Your Mother|2
Modern Family|2
The Crown|2
The Mandalorian|2
Ted Lasso|2
Succession|2
Better Call Saul|2
Black Mirror|2
Sherlock|2
Doctor Who|2
Downton Abbey|2
The Great British Bake Off|2
Survivor|2
The Amazing Race|2
American Idol|2
Saturday Night Live|2
Shark Tank|2
Law & Order|2
Gilmore Girls|2
Gossip Girl|2
The Walking Dead|2
Twin Peaks|3
The Sopranos|3
Mad Men|3
The Wire|3
Lost|3
The X-Files|3
Fringe|3
Westworld|3
Severance|3
The Bear|3
Fleabag|3
Peaky Blinders|3
Schitt's Creek|3
Arrested Development|3
Curb Your Enthusiasm|3
The Twilight Zone|3
M*A*S*H|3
Cheers|3
Frasier|3
I Love Lucy|3
The Golden Girls|3
Full House|3
Saved by the Bell|3
The Fresh Prince of Bel-Air|3
`,
  }),
  definePack({
    id: 'music',
    name: 'Music & Anthems',
    emoji: '🎵',
    description: 'Pop icons, karaoke heroes, and classical heavyweights.',
    tone: 'pink',
    raw: `
Taylor Swift|1
The Beatles|1
Michael Jackson|1
Elvis Presley|1
Beyonce|1
Queen|1
ABBA|1
Bob Marley|1
Ed Sheeran|1
Adele|1
Billie Eilish|1
Bruno Mars|1
Lady Gaga|1
Elton John|1
Madonna|1
Drake|1
Rihanna|1
Kanye West|1
Bohemian Rhapsody|2
Hey Jude|2
Billie Jean|2
Dancing Queen|2
Rolling in the Deep|2
Shake It Off|2
Uptown Funk|2
Shape of You|2
Bad Guy|2
Hips Don't Lie|2
Sweet Caroline|2
Wonderwall|2
Smells Like Teen Spirit|2
Sweet Child o' Mine|2
Livin' on a Prayer|2
Don't Stop Believin'|2
I Will Always Love You|2
Wannabe|2
Since U Been Gone|2
Call Me Maybe|2
Old Town Road|2
Espresso|2
Flowers|2
Anti-Hero|2
Beethoven's Fifth|3
Moonlight Sonata|3
Rhapsody in Blue|3
The Four Seasons|3
Bolero|3
Clair de Lune|3
Swan Lake|3
The Nutcracker|3
Carmen|3
La Traviata|3
Ave Maria|3
Amazing Grace|3
Stairway to Heaven|3
Hotel California|3
Purple Haze|3
Superstition|3
What's Going On|3
A Change Is Gonna Come|3
God Only Knows|3
Good Vibrations|3
Heroes|3
Like a Rolling Stone|3
Respect|3
Jolene|3
Fast Car|3
`,
  }),
  definePack({
    id: 'games',
    name: 'Video Games',
    emoji: '🎮',
    description: 'Console classics, indie darlings, and one more turn.',
    tone: 'sky',
    raw: `
Minecraft|1
Mario Kart|1
Super Mario Bros.|1
Pac-Man|1
Tetris|1
Sonic the Hedgehog|1
Among Us|1
Roblox|1
Fortnite|1
Pokemon|1
The Legend of Zelda|1
Angry Birds|1
Candy Crush|1
Just Dance|1
Guitar Hero|1
Wii Sports|1
Donkey Kong|1
Animal Crossing|2
Stardew Valley|2
The Sims|2
Call of Duty|2
Halo|2
Overwatch|2
Rocket League|2
League of Legends|2
Valorant|2
Apex Legends|2
Grand Theft Auto|2
Red Dead Redemption|2
The Last of Us|2
God of War|2
Elden Ring|2
Dark Souls|2
Skyrim|2
Fallout|2
Portal|2
Half-Life|2
Counter-Strike|2
Dota 2|2
Street Fighter|2
Mortal Kombat|2
Tekken|2
Super Smash Bros.|2
Splatoon|2
Kirby|2
Crash Bandicoot|2
Spyro the Dragon|2
Hollow Knight|3
Hades|3
Celeste|3
Undertale|3
Cuphead|3
Ori and the Blind Forest|3
Outer Wilds|3
Disco Elysium|3
Baldur's Gate 3|3
Cyberpunk 2077|3
Death Stranding|3
BioShock|3
Mass Effect|3
The Witcher 3|3
Persona 5|3
Final Fantasy VII|3
Chrono Trigger|3
Metroid Prime|3
Castlevania|3
Resident Evil|3
Silent Hill|3
Metal Gear Solid|3
Shadow of the Colossus|3
Journey|3
Firewatch|3
Return of the Obra Dinn|3
Slay the Spire|3
Vampire Survivors|3
Balatro|3
`,
  }),
  definePack({
    id: 'sports',
    name: 'Game Day',
    emoji: '🏆',
    description: 'Big leagues, Olympic events, and gloriously silly competitions.',
    tone: 'lime',
    raw: `
Soccer|1
Basketball|1
Baseball|1
Tennis|1
Golf|1
Swimming|1
Running|1
Boxing|1
Bowling|1
Ice hockey|1
American football|1
Volleyball|1
Skateboarding|1
Skiing|1
Surfing|1
Cycling|1
Gymnastics|1
Karate|1
Badminton|2
Table tennis|2
Lacrosse|2
Field hockey|2
Rugby|2
Cricket|2
Curling|2
Fencing|2
Archery|2
Rowing|2
Sailing|2
Rock climbing|2
Snowboarding|2
Figure skating|2
Speed skating|2
Water polo|2
Diving|2
Weightlifting|2
Wrestling|2
Taekwondo|2
Judo|2
Sumo wrestling|2
Horse racing|2
Motocross|2
Formula 1|2
Nascar|2
Marathon|2
Triathlon|2
Decathlon|2
Pole vault|2
High jump|2
Long jump|2
Javelin|2
Discus|2
Hammer throw|2
Hurdles|2
Relay race|2
Penalty shootout|2
Free throw|2
Slam dunk|2
Home run|2
Hat trick|2
Hole in one|2
Hail Mary|2
Buzzer beater|2
Bobsled|3
Luge|3
Skeleton|3
Biathlon|3
Steeplechase|3
Cross-country skiing|3
Synchronized swimming|3
Artistic gymnastics|3
Rhythmic gymnastics|3
Sport climbing|3
BMX racing|3
Mountain biking|3
Trail running|3
Orienteering|3
Ultimate frisbee|3
Pickleball|3
Padel|3
Sepak takraw|3
Kabaddi|3
Hurling|3
Wingsuit flying|3
Free solo climbing|3
Cheese rolling|3
Toe wrestling|3
Extreme ironing|3
`,
  }),
  definePack({
    id: 'books',
    name: 'Book Club',
    emoji: '📚',
    description: 'Bedtime favorites, required reading, and doorstop classics.',
    tone: 'yellow',
    raw: `
Harry Potter|1
The Hobbit|1
Charlotte's Web|1
The Very Hungry Caterpillar|1
Green Eggs and Ham|1
Alice in Wonderland|1
Peter Pan|1
The Wizard of Oz|1
Matilda|1
Charlie and the Chocolate Factory|1
Diary of a Wimpy Kid|1
Captain Underpants|1
The Cat in the Hat|1
Where the Wild Things Are|1
Goodnight Moon|1
The Gruffalo|1
Pride and Prejudice|2
Jane Eyre|2
Wuthering Heights|2
Great Expectations|2
A Tale of Two Cities|2
The Great Gatsby|2
To Kill a Mockingbird|2
Of Mice and Men|2
The Catcher in the Rye|2
Lord of the Flies|2
1984|2
Animal Farm|2
Fahrenheit 451|2
Brave New World|2
The Handmaid's Tale|2
The Hunger Games|2
The Chronicles of Narnia|2
The Lord of the Rings|2
Dune|2
Frankenstein|2
Dracula|2
Moby-Dick|2
The Odyssey|2
Little Women|2
Anne of Green Gables|2
The Secret Garden|2
Crime and Punishment|3
War and Peace|3
Anna Karenina|3
Les Miserables|3
Don Quixote|3
One Hundred Years of Solitude|3
Love in the Time of Cholera|3
Invisible Man|3
Beloved|3
The Bell Jar|3
Slaughterhouse-Five|3
Catch-22|3
The Grapes of Wrath|3
East of Eden|3
Blood Meridian|3
Ulysses|3
Mrs Dalloway|3
A Room of One's Own|3
Middlemarch|3
Tess of the d'Urbervilles|3
The Picture of Dorian Gray|3
The Count of Monte Cristo|3
The Three Musketeers|3
The Idiot|3
The Brothers Karamazov|3
The Trial|3
The Metamorphosis|3
The Stranger|3
The Plague|3
Siddhartha|3
`,
  }),
  definePack({
    id: 'cartoons',
    name: 'Cartoon Club',
    emoji: '🐭',
    description: 'Saturday mornings, after-school blocks, and cartoon chaos.',
    tone: 'coral',
    raw: `
Mickey Mouse|1
Peppa Pig|1
Paw Patrol|1
Dora the Explorer|1
Elmo|1
Bugs Bunny|1
Pikachu|1
Minions|1
Buzz Lightyear|1
Elsa|1
Moana|1
Simba|1
Winnie the Pooh|1
The Powerpuff Girls|1
Dexter's Laboratory|1
Rugrats|1
Hey Arnold!|1
Arthur|1
Caillou|1
Teletubbies|1
Barney|1
Bob the Builder|1
Thomas the Tank Engine|1
Avatar: The Last Airbender|2
Adventure Time|2
Gravity Falls|2
Steven Universe|2
Phineas and Ferb|2
Kim Possible|2
Recess|2
The Fairly OddParents|2
Danny Phantom|2
Ben 10|2
Teen Titans|2
Looney Tunes|2
Animaniacs|2
Pinky and the Brain|2
The Flintstones|2
The Jetsons|2
The Smurfs|2
Alvin and the Chipmunks|2
Garfield|2
Snoopy|2
Charlie Brown|2
The Muppets|2
Fraggle Rock|2
The Magic School Bus|2
Reading Rainbow|2
Sailor Moon|3
Dragon Ball Z|3
One Piece|3
Naruto|3
Daria|3
Ren & Stimpy|3
Rocko's Modern Life|3
Courage the Cowardly Dog|3
Ed, Edd n Eddy|3
Samurai Jack|3
Codename: Kids Next Door|3
Invader Zim|3
`,
  }),
  definePack({
    id: 'heroes',
    name: 'Heroes & Villains',
    emoji: '🦸',
    description: 'Capes, cowls, cosmic powers, and unforgettable archenemies.',
    tone: 'violet',
    raw: `
Superman|1
Batman|1
Wonder Woman|1
Spider-Man|1
Iron Man|1
Captain America|1
Hulk|1
Thor|1
Black Panther|1
The Flash|1
Aquaman|1
Green Lantern|1
Captain Marvel|1
Black Widow|1
Doctor Strange|1
Ant-Man|1
Wolverine|1
Deadpool|1
Star-Lord|2
Groot|2
Rocket Raccoon|2
Gamora|2
Thanos|2
Loki|2
Ultron|2
Venom|2
Green Goblin|2
Doctor Octopus|2
Magneto|2
Mystique|2
Professor X|2
Storm|2
Cyclops|2
Jean Grey|2
Nightcrawler|2
Rogue|2
Gambit|2
Shazam|2
Supergirl|2
Batgirl|2
Robin|2
Harley Quinn|2
The Joker|2
Catwoman|2
The Riddler|2
The Penguin|2
Bane|2
Poison Ivy|2
Mr. Freeze|2
Scarlet Witch|3
Vision|3
Hawkeye|3
Falcon|3
Winter Soldier|3
War Machine|3
Nebula|3
Mantis|3
Drax|3
Shuri|3
Okoye|3
Killmonger|3
Hela|3
Ozymandias|3
Dr. Manhattan|3
Rorschach|3
Homelander|3
Billy Butcher|3
Invincible|3
Omni-Man|3
Saitama|3
Goku|3
Vegeta|3
Naruto Uzumaki|3
Monkey D. Luffy|3
`,
  }),
  definePack({
    id: 'internet',
    name: 'Internet Brain',
    emoji: '🧠',
    description: 'Memes, apps, slang, and the 3 a.m. scroll.',
    tone: 'lime',
    raw: `
Selfie|1
Emoji|1
Hashtag|1
Wi-Fi|1
Password|1
Viral video|1
Cat video|1
Unboxing|1
TikTok|1
Instagram|1
YouTube|1
Snapchat|1
WhatsApp|1
Netflix|1
Google|1
Wikipedia|1
Email|1
Spam|1
Meme|1
GIF|1
Influencer|2
ASMR|2
Doomscrolling|2
Rickroll|2
Ghosting|2
Catfishing|2
Photobomb|2
Clickbait|2
Throwback Thursday|2
Mannequin challenge|2
Ice bucket challenge|2
ChatGPT|2
Face filter|2
Group chat|2
Read receipt|2
Airplane mode|2
Low battery|2
Captcha|2
Terms and conditions|2
Reply all|2
Out of office|2
Humblebrag|2
Digital detox|3
Infinite scroll|3
Algorithm|3
Cloud storage|3
Two-factor authentication|3
Deepfake|3
Cancel culture|3
Main character energy|3
Delulu|3
Rizz|3
Mid|3
Sus|3
No cap|3
Touch grass|3
Bedrotting|3
Digital footprint|3
Echo chamber|3
Side quest|3
Roman Empire|3
Girl dinner|3
`,
  }),
  definePack({
    id: 'brands',
    name: 'Brands We Know',
    emoji: '🏷️',
    description: 'Logos, jingles, and shopping bag status symbols.',
    tone: 'sky',
    raw: `
McDonald's|1
Coca-Cola|1
Nike|1
Apple|1
Amazon|1
Disney|1
LEGO|1
Starbucks|1
Adidas|1
Pepsi|1
KFC|1
Burger King|1
Toyota|1
Honda|1
Ford|1
Nintendo|1
PlayStation|1
Xbox|1
Samsung|1
Sony|1
Airbnb|2
Uber|2
Spotify|2
Red Bull|2
Doritos|2
Oreo|2
Nutella|2
Chipotle|2
Domino's|2
Subway|2
Dunkin'|2
Pringles|2
Skittles|2
M&M's|2
Reese's|2
KitKat|2
Haribo|2
IKEA|2
Target|2
Walmart|2
Costco|2
Home Depot|2
Sephora|2
Zara|2
H&M|2
Gucci|2
Louis Vuitton|2
Rolex|2
Tesla|2
A24|3
Patagonia|3
Lululemon|3
Peloton|3
Duolingo|3
Notion|3
Figma|3
Slack|3
Zoom|3
Shopify|3
Nvidia|3
Berkshire Hathaway|3
BlackRock|3
Michelin|3
Yelp|3
Tripadvisor|3
Kayak|3
Zillow|3
Venmo|3
PayPal|3
Klarna|3
Afterpay|3
Cash App|3
`,
  }),
  definePack({
    id: 'toys',
    name: 'Toy Box',
    emoji: '🧸',
    description: 'Board games, fidgets, and toys that haunted every parent.',
    tone: 'pink',
    raw: `
Barbie|1
Hot Wheels|1
Mr. Potato Head|1
Rubik's Cube|1
Play-Doh|1
Slinky|1
Yo-yo|1
Teddy bear|1
Dollhouse|1
Rocking horse|1
Jack-in-the-box|1
Stuffed animal|1
Building blocks|1
Kite|1
Hula hoop|1
Jump rope|1
Bubbles|1
Marbles|1
Monopoly|2
Scrabble|2
Clue|2
Sorry!|2
Trouble|2
Connect Four|2
Jenga|2
Operation|2
Twister|2
Candy Land|2
Chutes and Ladders|2
Guess Who?|2
Battleship|2
Yahtzee|2
Boggle|2
Pictionary|2
Charades|2
Simon Says|2
Barrel of Monkeys|2
Lincoln Logs|2
Tinkertoys|2
Easy-Bake Oven|2
Spirograph|2
Etch A Sketch|2
Lite-Brite|2
Nerf blaster|2
Super Soaker|2
Polly Pocket|2
Beanie Babies|2
Tamagotchi|2
Furby|2
Care Bears|2
My Little Pony|2
Transformers|2
G.I. Joe|2
Teenage Mutant Ninja Turtles|2
Power Rangers|2
Bop It|3
Floam|3
Silly Putty|3
Moon shoes|3
Skip-It|3
Pogo stick|3
Stomp rocket|3
Snap bracelet|3
Shrinky Dinks|3
Fingerboard|3
Kendama|3
Fidget spinner|3
Squishmallows|3
Pop It|3
Loom bands|3
Beyblade|3
Bakugan|3
Yu-Gi-Oh! cards|3
Magic 8 Ball|3
Sea-Monkeys|3
`,
  }),
];
