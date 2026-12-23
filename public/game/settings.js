/**
 * Central configuration for LinkedOut 3D.
 * Uses strictly relative paths so the game runs cleanly on GitHub Pages
 * and when embedded inside the LinkedOut website.
 */

export const GAME_CONFIG = {
  // Physics & movement
  walkSpeed: 7.4,
  sprintSpeed: 12.6,
  jumpVelocity: 10.6,
  gravity: 27.0,
  playerRadius: 0.72,
  grabRadius: 3.1,
  cdInspectRadius: 2.9,
  hubRadius: 4.5,
  escortFollowDist: 2.1,
  escortSpeed: 10.8,
  maxEscorts: 2,
  arenaHalfSize: 23.5,

  // Scoring
  pointsPerStem: 50,
  pointsPerStemMatch: 200,
  pointsPerPairMatch: 500,
  pointsPerGenreBonus: 250,
  pointsPerRescue: 120,
  pointsPerMismatchPenalty: -100,

  // Audio feedback defaults
  defaultVolume: 0.85,
};

/**
 * Real user-supplied artwork and voice clips in ../assets/aistudio/.
 * Relative paths work in both Vite dev/dist and standalone GitHub Pages builds.
 */
export const ASSETS = {
  luke: {
    image: '../assets/aistudio/LUKE_-_MAIN_CHARACTER_64de92fb.jpeg',
    jacketColor: 0x1f3a5c,
    accentColor: 0x38bdf8,
  },
  musicians: {
    rapper: {
      id: 'rapper',
      name: 'Kairo',
      role: 'Rapper',
      subGenre: 'Boom-Bap / Street',
      pairGroup: 'hiphop',
      partnerId: 'producer',
      image: '../assets/aistudio/RAPPER_NPC_d1c8401b.jpeg',
      audio: '../assets/aistudio/Yo_-_rapper_dd1bccf7.mp3',
      transcript: 'Yo, what\'s up, dude? Yes, I\'m a rapper, and I\'m looking for a producer. Can you help?',
      jacketColor: 0x9b2c2c,
      ringColor: 0xf87171,
      bpm: 92,
      stemRole: 'vocal',
      stemLabel: 'Rapper Vocal Stem (92 BPM)',
    },
    producer: {
      id: 'producer',
      name: 'Jules',
      role: 'Producer',
      subGenre: 'Analog 808 / Boom-Bap',
      pairGroup: 'hiphop',
      partnerId: 'rapper',
      image: '../assets/aistudio/PRODUCER_NPC_7b965cbc.jpeg',
      audio: '../assets/aistudio/producer_269ef48a.mp3',
      transcript: 'Right on time! Yes, I am a producer. How can I help?',
      jacketColor: 0xc2410c,
      ringColor: 0xfb923c,
      bpm: 92,
      stemRole: 'beat',
      stemLabel: 'Boom-Bap Beat Stem (92 BPM)',
    },
    lovebirds: {
      id: 'lovebirds',
      name: 'Lovebirds',
      role: 'Singer',
      subGenre: 'Alt-Pop / Duet',
      pairGroup: 'duet',
      partnerId: 'mate',
      image: '../assets/aistudio/LOVEBIRDS_SINGER_NPC_8271483b.jpeg',
      audio: '../assets/aistudio/lovebirds_a4fd78f0.mp3',
      transcript: 'Hi, I\'m Lovebirds, and I\'m looking for a feature on my song.',
      jacketColor: 0x7e57a8,
      ringColor: 0xd2bbff,
      bpm: 112,
      stemRole: 'vocal',
      stemLabel: 'Lovebirds Chorus Stem (112 BPM)',
    },
    mate: {
      id: 'mate',
      name: 'Alfie',
      role: 'Feature Vocalist',
      subGenre: 'UK Garage / Alt-Pop',
      pairGroup: 'duet',
      partnerId: 'lovebirds',
      image: '../assets/aistudio/npc_guy_2_09cdc4c8.jpeg',
      audio: '../assets/aistudio/npc_guy_2_257a9fe0.mp3',
      transcript: 'Oi mate! You can set me up with that bird thingy?',
      jacketColor: 0xca8a04,
      ringColor: 0xfacc15,
      bpm: 112,
      stemRole: 'beat',
      stemLabel: 'UK Garage Hook Beat (112 BPM)',
    },
  },
};

/**
 * Exact Seed Round Budget Breakdown showcased in the Investor Pitch Meeting Room.
 */
export const BUDGET_ASK = {
  total: 25000,
  items: [
    { label: 'Platform development', amount: 10000, pct: 40 },
    { label: 'Marketing & user acquisition', amount: 6000, pct: 24 },
    { label: 'Design & branding', amount: 3000, pct: 12 },
    { label: 'Legal & administration', amount: 2000, pct: 8 },
    { label: 'Infrastructure & contingency', amount: 4000, pct: 16 },
  ],
};

/**
 * Multi-stage Investor Pitch sequence between Tbilisi and global cities.
 */
export const INVESTOR_PITCH_STEPS = [
  {
    id: 'problem',
    title: '01. Opening Hook',
    investorLine: '"Independent music networks already exist. Why do artists need LinkedOut?"',
    options: [
      {
        label: 'Genre & sub-genre sonic matching',
        detail: 'Rivals match broadly. We pair artists by exact sub-genre, BPM, and isolated audio stems.',
        impact: 30,
        reaction: 'good',
        reply: '"Sharp wedge. Audio-stem compatibility solves real studio friction."',
      },
      {
        label: 'Just another social feed with likes',
        detail: 'We want musicians to scroll endless posts and comment on profiles.',
        impact: -15,
        reaction: 'bad',
        reply: '"The market is already flooded with generic feeds. Give us your real edge."',
      },
      {
        label: 'We only list venues in Tbilisi',
        detail: 'A static directory of phone numbers with no collaboration tools.',
        impact: -5,
        reaction: 'neutral',
        reply: '"Useful locally, but hard to scale globally without matching workflows."',
      },
    ],
  },
  {
    id: 'budget',
    title: '02. Use of Funds ($25,000)',
    investorLine: '"Walk us through how you will allocate the $25,000 seed check."',
    showBudget: true,
    options: [
      {
        label: 'Product-first lean allocation',
        detail: '$10k dev · $6k marketing · $3k branding · $2k legal · $4k infra & contingency.',
        impact: 35,
        reaction: 'good',
        reply: '"Disciplined split. 40% into platform build and a healthy $4k contingency buffer."',
      },
      {
        label: 'Spend all $25,000 on ads on day one',
        detail: 'Run billboards before the matching engine and legal setup are complete.',
        impact: -20,
        reaction: 'bad',
        reply: '"Burning 100% on acquisition before product & infra creates massive churn."',
      },
      {
        label: 'Keep it flexible without line items',
        detail: 'We will figure out the breakdown after the wire lands.',
        impact: -10,
        reaction: 'neutral',
        reply: '"We need clear capital discipline to approve this round."',
      },
    ],
  },
  {
    id: 'moat',
    title: '03. Beating Rival Startups',
    investorLine: '"Well-funded rivals are grabbing artists fast. How do you win London & Atlanta?"',
    options: [
      {
        label: 'Stem-first matching & local hubs',
        detail: 'Start with 100 power users per city, use isolated stem checks, and build density.',
        impact: 30,
        reaction: 'good',
        reply: '"City-by-city liquidity plus verified stem matches builds a real moat."',
      },
      {
        label: 'Underprice to zero and hope',
        detail: 'Offer free unlimited storage with no differentiation or pairing quality.',
        impact: -10,
        reaction: 'neutral',
        reply: '"Price alone rarely protects a marketplace long-term."',
      },
      {
        label: 'Ignore competitors completely',
        detail: 'If we avoid watching rivals, musicians will magically find us.',
        impact: -15,
        reaction: 'bad',
        reply: '"That sounds risky—rivals already target the same creators."',
      },
    ],
  },
];

export const INVESTOR_PASS_THRESHOLD = 70;
