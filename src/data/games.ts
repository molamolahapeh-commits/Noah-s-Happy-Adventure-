import type { Choice, GameLocation, LocalizedText } from '../types';

const text = (bm: string, en: string): LocalizedText => ({ bm, en });
const choice = (id: string, icon: string, bm: string, en: string): Choice => ({
  id,
  icon,
  label: text(bm, en),
});

export const animalChoices: Choice[] = [
  choice('cat', '🐱', 'Kucing', 'Cat'),
  choice('dog', '🐶', 'Anjing', 'Dog'),
  choice('cow', '🐮', 'Lembu', 'Cow'),
  choice('chicken', '🐔', 'Ayam', 'Chicken'),
  choice('duck', '🦆', 'Itik', 'Duck'),
  choice('horse', '🐴', 'Kuda', 'Horse'),
  choice('lion', '🦁', 'Singa', 'Lion'),
  choice('elephant', '🐘', 'Gajah', 'Elephant'),
  choice('monkey', '🐵', 'Monyet', 'Monkey'),
  choice('giraffe', '🦒', 'Zirafah', 'Giraffe'),
  choice('zebra', '🦓', 'Zebra', 'Zebra'),
  choice('rabbit', '🐰', 'Arnab', 'Rabbit'),
  choice('fish', '🐠', 'Ikan', 'Fish'),
  choice('turtle', '🐢', 'Kura-kura', 'Turtle'),
  choice('dolphin', '🐬', 'Ikan lumba-lumba', 'Dolphin'),
  choice('whale', '🐳', 'Paus', 'Whale'),
  choice('sheep', '🐑', 'Biri-biri', 'Sheep'),
  choice('pig', '🐷', 'Babi', 'Pig'),
  choice('parrot', '🦜', 'Burung kakak tua', 'Parrot'),
  choice('butterfly', '🦋', 'Rama-rama', 'Butterfly'),
];

const fruits = [
  choice('apple', '🍎', 'Epal', 'Apple'),
  choice('banana', '🍌', 'Pisang', 'Banana'),
  choice('carrot', '🥕', 'Lobak merah', 'Carrot'),
  choice('orange', '🍊', 'Oren', 'Orange'),
  choice('broccoli', '🥦', 'Brokoli', 'Broccoli'),
  choice('strawberry', '🍓', 'Strawberi', 'Strawberry'),
];
const knownAnimals = ['cat', 'cow', 'lion', 'turtle', 'dolphin'];
const additionalAnimalMissions = animalChoices
  .filter((animal) => !knownAnimals.includes(animal.id))
  .map((animal) => {
    const index = animalChoices.findIndex((item) => item.id === animal.id);
    const options = [
      animal,
      animalChoices[(index + 1) % animalChoices.length],
      animalChoices[(index + 2) % animalChoices.length],
    ];
    return mission(
      animal.id,
      `Noah, jom cari ${animal.label.bm.toLowerCase()}!`,
      `Noah, let’s find the ${animal.label.en.toLowerCase()}!`,
      animal.id,
      options,
      `Ini ${animal.label.bm.toLowerCase()}!`,
      `This is a ${animal.label.en.toLowerCase()}!`,
    );
  });

const cars = [
  choice('car', '🚗', 'Kereta', 'Car'),
  choice('motorcycle', '🏍️', 'Motosikal', 'Motorcycle'),
  choice('bus', '🚌', 'Bas', 'Bus'),
  choice('truck', '🚚', 'Lori', 'Truck'),
  choice('police', '🚓', 'Kereta polis', 'Police car'),
  choice('ambulance', '🚑', 'Ambulans', 'Ambulance'),
  choice('firetruck', '🚒', 'Kereta bomba', 'Fire truck'),
  choice('train', '🚂', 'Kereta api', 'Train'),
  choice('airplane', '✈️', 'Kapal terbang', 'Airplane'),
];

const doctorChoices = [
  choice('thermometer', '🌡️', 'Termometer', 'Thermometer'),
  choice('stethoscope', '🩺', 'Stetoskop', 'Stethoscope'),
  choice('hands', '🫧', 'Basuh tangan', 'Wash hands'),
  choice('toothbrush', '🪥', 'Berus gigi', 'Toothbrush'),
];

const oceanChoices = [
  choice('fish', '🐠', 'Ikan', 'Fish'),
  choice('shark', '🦈', 'Jerung', 'Shark'),
  choice('dolphin', '🐬', 'Ikan lumba-lumba', 'Dolphin'),
  choice('turtle', '🐢', 'Kura-kura', 'Turtle'),
  choice('octopus', '🐙', 'Sotong kurita', 'Octopus'),
  choice('crab', '🦀', 'Ketam', 'Crab'),
  choice('seahorse', '🦄', 'Kuda laut', 'Seahorse'),
  choice('starfish', '⭐', 'Tapak sulaiman', 'Starfish'),
  choice('whale', '🐳', 'Paus', 'Whale'),
  choice('jellyfish', '🪼', 'Obor-obor', 'Jellyfish'),
];

function mission(
  id: string,
  promptBm: string,
  promptEn: string,
  target: string,
  choices: Choice[],
  explainBm: string,
  explainEn: string,
) {
  return {
    id,
    prompt: text(promptBm, promptEn),
    target,
    choices,
    explanation: text(explainBm, explainEn),
  };
}

export const games: GameLocation[] = [
  {
    id: 'animals',
    icon: '🦁',
    color: 'coral',
    scene: 'farm',
    name: text('Penyelamat Haiwan', 'Animal Rescue'),
    description: text('Bantu kawan haiwan!', 'Help your animal friends!'),
    missions: [
      mission('cat', 'Noah, jom cari kucing!', 'Noah, let’s find the cat!', 'cat', animalChoices.slice(0, 3), 'Ini kucing. Cat!', 'This is a cat. Meow!'),
      mission('cow', 'Mana satu lembu?', 'Which one is the cow?', 'cow', [animalChoices[2], animalChoices[4], animalChoices[5]], 'Lembu kata moo!', 'The cow says moo!'),
      mission('lion', 'Cari singa yang hebat!', 'Find the lovely lion!', 'lion', [animalChoices[6], animalChoices[7], animalChoices[8]], 'Ini singa, raja rimba!', 'This is a lion, king of the jungle!'),
      mission('turtle', 'Siapa bawa rumah di belakang?', 'Who carries a home on their back?', 'turtle', [animalChoices[12], animalChoices[13], animalChoices[14]], 'Kura-kura bergerak perlahan.', 'A turtle moves nice and slowly.'),
      mission('dolphin', 'Cari kawan yang suka berenang!', 'Find the friend who loves to swim!', 'dolphin', [animalChoices[13], animalChoices[14], animalChoices[15]], 'Ikan lumba-lumba suka bermain di laut.', 'Dolphins love to play in the sea.'),
      ...additionalAnimalMissions,
    ],
  },
  {
    id: 'market',
    icon: '🛒',
    color: 'mint',
    scene: 'market',
    name: text('Pasar Raya Noah', 'Noah’s Supermarket'),
    description: text('Mari isi bakul!', 'Let’s fill the basket!'),
    missions: [
      mission('apple', 'Jom cari epal merah!', 'Let’s find a red apple!', 'apple', [fruits[0], fruits[1], fruits[2]], 'Epal ini rangup dan merah!', 'This apple is crisp and red!'),
      mission('banana', 'Mana pisang kuning?', 'Where is the yellow banana?', 'banana', [fruits[1], fruits[3], fruits[5]], 'Pisang sedap dimakan!', 'Bananas are yummy to eat!'),
      mission('carrot', 'Cari lobak untuk arnab!', 'Find a carrot for the bunny!', 'carrot', [fruits[2], fruits[4], fruits[5]], 'Lobak merah rangup!', 'Carrots are crunchy!'),
      mission('orange', 'Mari letak oren dalam troli!', 'Let’s put an orange in the trolley!', 'orange', [fruits[3], fruits[0], fruits[4]], 'Oren berwarna jingga!', 'Oranges are orange!'),
      mission('broccoli', 'Cari sayur kecil macam pokok!', 'Find the little tree-shaped veggie!', 'broccoli', [fruits[4], fruits[2], fruits[1]], 'Brokoli baik untuk badan!', 'Broccoli is good for you!'),
      mission('strawberry', 'Cari strawberi merah!', 'Find a red strawberry!', 'strawberry', [fruits[5], fruits[0], fruits[3]], 'Strawberi manis dan berwarna merah.', 'Strawberries are sweet and red.'),
    ],
  },
  {
    id: 'carwash',
    icon: '🚗',
    color: 'sky',
    scene: 'town',
    name: text('Pengembaraan Cuci Kereta', 'Car Wash Adventure'),
    description: text('Basuh kenderaan comel!', 'Wash the friendly vehicles!'),
    missions: [
      mission('car', 'Noah, jom basuh kereta!', 'Noah, let’s wash the car!', 'car', [cars[0], cars[1], cars[2]], 'Kereta dah bersih berkilat!', 'The car is clean and shiny!'),
      mission('bus', 'Bas mana yang bawa kawan?', 'Which bus carries your friends?', 'bus', [cars[2], cars[3], cars[4]], 'Bas boleh bawa ramai kawan!', 'A bus can carry lots of friends!'),
      mission('ambulance', 'Cari kenderaan doktor!', 'Find the doctor’s vehicle!', 'ambulance', [cars[4], cars[5], cars[6]], 'Ambulans membantu orang sakit.', 'An ambulance helps people who feel unwell.'),
      mission('firetruck', 'Kenderaan mana bantu bomba?', 'Which vehicle helps firefighters?', 'firetruck', [cars[5], cars[6], cars[7]], 'Kereta bomba merah membantu memadam api.', 'A red fire truck helps put out fires.'),
      mission('motorcycle', 'Kenderaan mana ada dua roda?', 'Which vehicle has two wheels?', 'motorcycle', [cars[1], cars[0], cars[3]], 'Motosikal ada dua roda.', 'A motorcycle has two wheels.'),
      mission('truck', 'Kenderaan mana boleh angkut barang?', 'Which vehicle can carry lots of things?', 'truck', [cars[3], cars[2], cars[8]], 'Lori membantu mengangkut barang.', 'A truck can carry lots of things.'),
      mission('police', 'Cari kereta polis!', 'Find the police car!', 'police', [cars[4], cars[5], cars[6]], 'Kereta polis membantu menjaga keselamatan.', 'A police car helps keep people safe.'),
      mission('train', 'Kereta api bergerak di mana?', 'What travels along the tracks?', 'train', [cars[7], cars[8], cars[1]], 'Kereta api bergerak di atas landasan.', 'A train travels along tracks.'),
      mission('airplane', 'Apa yang terbang tinggi di langit?', 'What flies high up in the sky?', 'airplane', [cars[8], cars[7], cars[3]], 'Kapal terbang membawa penumpang di langit.', 'An airplane carries people through the sky.'),
    ],
  },
  {
    id: 'doctor',
    icon: '🩺',
    color: 'lavender',
    scene: 'clinic',
    name: text('Doktor Kecil Noah', 'Little Doctor Noah'),
    description: text('Bantu teddy rasa sihat!', 'Help teddy feel better!'),
    missions: [
      mission('thermometer', 'Jom periksa suhu teddy bear!', 'Let’s check teddy’s temperature!', 'thermometer', [doctorChoices[0], doctorChoices[1], doctorChoices[2]], 'Teddy rasa sihat dan selesa!', 'Teddy feels happy and well!'),
      mission('stethoscope', 'Apa yang doktor guna untuk dengar?', 'What does a doctor use to listen?', 'stethoscope', [doctorChoices[1], doctorChoices[0], doctorChoices[3]], 'Stetoskop membantu doktor mendengar.', 'A stethoscope helps a doctor listen.'),
      mission('hands', 'Apa kita buat sebelum makan?', 'What do we do before we eat?', 'hands', [doctorChoices[2], doctorChoices[3], doctorChoices[0]], 'Tangan bersih, badan gembira!', 'Clean hands help keep us well!'),
      mission('toothbrush', 'Jom gosok gigi teddy!', 'Let’s brush teddy’s teeth!', 'toothbrush', [doctorChoices[3], doctorChoices[1], doctorChoices[2]], 'Gigi bersih, senyuman ceria!', 'Clean teeth make a happy smile!'),
    ],
  },
  {
    id: 'ocean',
    icon: '🐠',
    color: 'ocean',
    scene: 'underwater',
    name: text('Misi Harta Karun Laut', 'Ocean Treasure Hunt'),
    description: text('Cari kawan dalam laut!', 'Find friends under the sea!'),
    missions: [
      mission('fish', 'Cari ikan warna-warni!', 'Find the colorful fish!', 'fish', oceanChoices.slice(0, 3), 'Ikan berenang di dalam air.', 'Fish swim through the water.'),
      mission('octopus', 'Siapa ada lapan lengan?', 'Who has eight wiggly arms?', 'octopus', [oceanChoices[4], oceanChoices[5], oceanChoices[6]], 'Sotong kurita ada lapan lengan!', 'An octopus has eight arms!'),
      mission('turtle', 'Cari kawan bercengkerang!', 'Find the friend with a shell!', 'turtle', [oceanChoices[2], oceanChoices[3], oceanChoices[8]], 'Kura-kura ada cengkerang.', 'A turtle has a shell.'),
      mission('starfish', 'Siapa tinggal di dasar laut?', 'Who lives on the ocean floor?', 'starfish', [oceanChoices[6], oceanChoices[7], oceanChoices[9]], 'Tapak sulaiman bentuknya macam bintang.', 'A starfish is shaped like a star.'),
      mission('whale', 'Cari kawan laut yang sangat besar!', 'Find the very big sea friend!', 'whale', [oceanChoices[0], oceanChoices[8], oceanChoices[9]], 'Paus ialah haiwan laut yang besar.', 'A whale is a very big sea animal.'),
      mission('shark', 'Cari ikan besar yang berenang di laut!', 'Find the big fish that swims in the sea!', 'shark', [oceanChoices[1], oceanChoices[0], oceanChoices[5]], 'Jerung hidup di laut.', 'Sharks live in the sea.'),
      mission('dolphin', 'Cari kawan laut yang melompat!', 'Find the sea friend who can leap!', 'dolphin', [oceanChoices[2], oceanChoices[3], oceanChoices[4]], 'Ikan lumba-lumba suka melompat.', 'Dolphins love to leap.'),
      mission('crab', 'Cari kawan yang berjalan ke tepi!', 'Find the friend who scuttles sideways!', 'crab', [oceanChoices[5], oceanChoices[6], oceanChoices[7]], 'Ketam berjalan ke tepi.', 'Crabs can walk sideways.'),
      mission('seahorse', 'Cari kuda kecil di dalam laut!', 'Find the little horse in the sea!', 'seahorse', [oceanChoices[6], oceanChoices[8], oceanChoices[9]], 'Kuda laut berenang tegak.', 'Seahorses swim upright.'),
      mission('jellyfish', 'Cari kawan laut yang lembut!', 'Find the gentle friend with floaty arms!', 'jellyfish', [oceanChoices[9], oceanChoices[3], oceanChoices[5]], 'Obor-obor terapung di dalam air.', 'Jellyfish float in the water.'),
    ],
  },
];

export const getGame = (id: string) => games.find((game) => game.id === id);
