const { initializeApp, cert } = require('firebase-admin/app');
const { getDatabase } = require('firebase-admin/database');
const fs = require('fs');
const path = require('path');

const serviceAccountPath = path.join(__dirname, 'service-account.json');
const options = {
  projectId: 'm1crossfit-5b2b9',
  databaseURL: 'https://m1crossfit-5b2b9.firebaseio.com',
};

if (fs.existsSync(serviceAccountPath)) {
  console.log('Loading local service-account.json...');
  options.credential = cert(require(serviceAccountPath));
} else {
  console.log('Using Application Default Credentials...');
}

initializeApp(options);

const CANONICAL_WODS = [
  // GIRLS
  {
    key: 'girl-fran',
    title: 'Fran',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['21-15-9 For Time:', 'Thrusters (43/29 kg)', 'Pull-ups'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-grace',
    title: 'Grace',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time:', '30 Clean & Jerks (61/43 kg)'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-isabel',
    title: 'Isabel',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time:', '30 Snatches (61/43 kg)'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-cindy',
    title: 'Cindy',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'free',
    wod: ['AMRAP 20 min:', '5 Pull-ups', '10 Push-ups', '15 Air Squats'],
    note: 'Registra round + ripetizioni',
  },
  {
    key: 'girl-helen',
    title: 'Helen',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['3 Rounds For Time:', '400m Run', '21 Kettlebell Swings (24/16 kg)', '12 Pull-ups'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-diane',
    title: 'Diane',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['21-15-9 For Time:', 'Deadlifts (102/70 kg)', 'Handstand Push-ups'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-elizabeth',
    title: 'Elizabeth',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['21-15-9 For Time:', 'Cleans (61/43 kg)', 'Ring Dips'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-annie',
    title: 'Annie',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['50-40-30-20-10 For Time:', 'Double-Unders', 'Sit-ups'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-karen',
    title: 'Karen',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time:', '150 Wall Ball Shots (9/6 kg)'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-nancy',
    title: 'Nancy',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['5 Rounds For Time:', '400m Run', '15 Overhead Squats (43/29 kg)'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-angie',
    title: 'Angie',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time (in ordine):', '100 Pull-ups', '100 Push-ups', '100 Sit-ups', '100 Air Squats'],
    note: 'Completa tutti gli esercizi in sequenza',
  },
  {
    key: 'girl-barbara',
    title: 'Barbara',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['5 Rounds For Time (3 min rest tra i round):', '20 Pull-ups', '30 Push-ups', '40 Sit-ups', '50 Air Squats'],
    note: 'Tempo totale di lavoro',
  },
  {
    key: 'girl-kelly',
    title: 'Kelly',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['5 Rounds For Time:', '400m Run', '30 Box Jumps (60/50 cm)', '30 Wall Ball Shots (9/6 kg)'],
    note: 'Classic CrossFit Girl benchmark',
  },
  {
    key: 'girl-mary',
    title: 'Mary',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'free',
    wod: ['AMRAP 20 min:', '5 Handstand Push-ups', '10 Alternating Pistols', '15 Pull-ups'],
    note: 'Registra round + ripetizioni',
  },
  {
    key: 'girl-amanda',
    title: 'Amanda',
    girl: true,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['9-7-5 For Time:', 'Ring Muscle-ups', 'Squat Snatches (61/43 kg)'],
    note: 'Classic CrossFit Girl benchmark',
  },

  // HERO WODS
  {
    key: 'hero-murph',
    title: 'Murph',
    girl: false,
    hero: true,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time (con giubbotto 9/6 kg):', '1 Mile Run (1600m)', '100 Pull-ups', '200 Push-ups', '300 Air Squats', '1 Mile Run (1600m)'],
    note: 'Partizionabile a piacere tra le due corse',
  },
  {
    key: 'hero-dt',
    title: 'DT',
    girl: false,
    hero: true,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['5 Rounds For Time (70/47 kg):', '12 Deadlifts', '9 Hang Power Cleans', '6 Push Jerks'],
    note: 'Hero WOD',
  },
  {
    key: 'hero-jt',
    title: 'JT',
    girl: false,
    hero: true,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['21-15-9 For Time:', 'Handstand Push-ups', 'Ring Dips', 'Push-ups'],
    note: 'Hero WOD',
  },
  {
    key: 'hero-michael',
    title: 'Michael',
    girl: false,
    hero: true,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['3 Rounds For Time:', '800m Run', '50 Back Extensions', '50 Sit-ups'],
    note: 'Hero WOD',
  },
  {
    key: 'hero-nate',
    title: 'Nate',
    girl: false,
    hero: true,
    benchmark: true,
    scoreType: 'free',
    wod: ['AMRAP 20 min:', '2 Ring Muscle-ups', '4 Handstand Push-ups', '8 Kettlebell Swings (32/24 kg)'],
    note: 'Hero WOD — registra round + reps',
  },
  {
    key: 'hero-randy',
    title: 'Randy',
    girl: false,
    hero: true,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time:', '75 Power Snatches (34/25 kg)'],
    note: 'Hero WOD',
  },
  {
    key: 'hero-badger',
    title: 'Badger',
    girl: false,
    hero: true,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['3 Rounds For Time:', '30 Squat Cleans (43/29 kg)', '30 Pull-ups', '800m Run'],
    note: 'Hero WOD',
  },
  {
    key: 'hero-chad',
    title: 'Chad 1000x',
    girl: false,
    hero: true,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time:', '1000 Box Step-ups (50 cm, zaino 20/15 kg RX)'],
    note: 'Hero WOD',
  },
  {
    key: 'hero-kalsu',
    title: 'Kalsu',
    girl: false,
    hero: true,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time:', '100 Thrusters (61/43 kg)', 'All\'inizio di ogni minuto: 5 Burpees'],
    note: 'Hero WOD',
  },

  // BENCHMARKS
  {
    key: 'bench-filthy-fifty',
    title: 'Filthy Fifty',
    girl: false,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: [
      'For Time:',
      '50 Box Jumps (60/50 cm)',
      '50 Jumping Pull-ups',
      '50 Kettlebell Swings (16/12 kg)',
      '50 Walking Lunges',
      '50 Knees-to-Elbows',
      '50 Push Press (20/15 kg)',
      '50 Back Extensions',
      '50 Wall Ball Shots (9/6 kg)',
      '50 Burpees',
      '50 Double-Unders',
    ],
    note: 'CrossFit Benchmark',
  },
  {
    key: 'bench-fight-gone-bad',
    title: 'Fight Gone Bad',
    girl: false,
    hero: false,
    benchmark: true,
    scoreType: 'free',
    wod: [
      '3 Rounds (1 min per stazione, 1 min rest tra i round):',
      'Wall Ball Shots (9/6 kg)',
      'Sumo Deadlift High-Pull (34/25 kg)',
      'Box Jumps (50 cm)',
      'Push Press (34/25 kg)',
      'Row (Calorie)',
    ],
    note: 'Registra ripetizioni/calorie totali',
  },
  {
    key: 'bench-jackie',
    title: 'Jackie',
    girl: false,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time:', '1000m Row', '50 Thrusters (20/15 kg)', '30 Pull-ups'],
    note: 'CrossFit Benchmark',
  },
  {
    key: 'bench-baseline',
    title: 'CrossFit Baseline',
    girl: false,
    hero: false,
    benchmark: true,
    scoreType: 'forTime',
    wod: ['For Time:', '500m Row', '40 Air Squats', '30 Sit-ups', '20 Push-ups', '10 Pull-ups'],
    note: 'Test di riferimento base',
  },
  {
    key: 'bench-crossfit-total',
    title: 'CrossFit Total',
    girl: false,
    hero: false,
    benchmark: true,
    scoreType: 'weight',
    force: ['Back Squat 1RM', 'Shoulder Press 1RM', 'Deadlift 1RM'],
    wod: ['Somma dei 3 massimali (Kg)'],
    note: 'Inserisci il totale in Kg',
  },
  {
    key: 'bench-open-14-1',
    title: 'Open 14.1 / 11.1',
    girl: false,
    hero: false,
    benchmark: true,
    scoreType: 'free',
    wod: ['AMRAP 10 min:', '30 Double-Unders', '15 Power Snatches (34/25 kg)'],
    note: 'Registra round + ripetizioni',
  },
];

async function seedCanonicalWods() {
  const db = getDatabase();
  const now = Date.now();
  const updates = {};

  for (const item of CANONICAL_WODS) {
    const payload = {
      key: item.key,
      title: item.title,
      note: item.note || '',
      hero: Boolean(item.hero),
      girl: Boolean(item.girl),
      benchmark: Boolean(item.benchmark),
      scoreType: item.scoreType || 'free',
      isCanonical: true,
      createdAt: now,
      updatedAt: now,
    };
    if (item.force && item.force.length > 0) {
      payload.force = Object.assign({}, item.force);
    }
    if (item.wod && item.wod.length > 0) {
      payload.wod = Object.assign({}, item.wod);
    }
    updates[`canonicalWods/${item.key}`] = payload;
  }

  await db.ref().update(updates);
  console.log(`Seed completato: inseriti/aggiornati ${CANONICAL_WODS.length} WOD canonici in /canonicalWods.`);
  process.exit(0);
}

seedCanonicalWods().catch((err) => {
  console.error('Errore durante il seed dei WOD canonici:', err);
  process.exit(1);
});
