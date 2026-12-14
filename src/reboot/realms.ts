export type RealmId = 'astral-chart' | 'ember-reach' | 'aethel-veil' | 'void-lighthouse';

export type AtmosphereId = 'twilight' | 'parchment' | 'aurora';

export interface ConstellationStar {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly noteName: string;
  readonly frequency: number;
  readonly lore: string;
  readonly magnitude: 'beacon' | 'bright' | 'whisper';
}

export interface RealmStampMeta {
  readonly code: string;
  readonly motto: string;
  readonly sealTitle: string;
  readonly emblem: 'compass' | 'lantern' | 'harp' | 'lighthouse';
  readonly foilColor: string;
  readonly inkColor: string;
}

export interface StorybookRealm {
  readonly id: RealmId;
  readonly chapter: string;
  readonly name: string;
  readonly subtitle: string;
  readonly coordinates: string;
  readonly imageUrl: string;
  readonly travelogue: string;
  readonly constellationName: string;
  readonly accent: string;
  readonly accentSecondary: string;
  readonly accentGlow: string;
  readonly stamp: RealmStampMeta;
  readonly stars: readonly [
    ConstellationStar,
    ConstellationStar,
    ConstellationStar,
    ConstellationStar,
    ConstellationStar,
  ];
}

export const ATMOSPHERES: readonly {
  readonly id: AtmosphereId;
  readonly label: string;
  readonly shortLabel: string;
}[] = [
  { id: 'twilight', label: 'Storybook Twilight', shortLabel: 'Twilight' },
  { id: 'parchment', label: 'Parchment Observatory', shortLabel: 'Parchment' },
  { id: 'aurora', label: 'Aurora Prism', shortLabel: 'Aurora' },
];

export const STORYBOOK_REALMS: readonly StorybookRealm[] = [
  {
    id: 'astral-chart',
    chapter: 'Chapter I',
    name: 'Astral Chart',
    subtitle: 'The Brass Cartographer’s Sea',
    coordinates: '14h 22m · +38° 09′',
    imageUrl: '/art/realm_astral_chart.jpg',
    travelogue:
      'Gilded meridian rings turn slowly above an ink-blue tide, where paper galleons follow trails of spilled gold leaf. Every star here rings like a tuned brass bell when touched.',
    constellationName: 'The Compass Rose',
    accent: '#ffd27d',
    accentSecondary: '#7cc6ff',
    accentGlow: 'rgba(255, 210, 125, 0.34)',
    stamp: {
      code: 'AST-01',
      motto: 'CHARTED BY STARLIGHT',
      sealTitle: 'Royal Meridian Seal',
      emblem: 'compass',
      foilColor: '#ffd27d',
      inkColor: '#25395e',
    },
    stars: [
      {
        id: 'astral-1',
        name: 'Almagest Needle',
        x: 22,
        y: 34,
        noteName: 'C5',
        frequency: 523.25,
        lore: 'The northernmost brass pivot of the sky-chart; sailors calibrate their pocket astrolabes by its steady amber pulse.',
        magnitude: 'beacon',
      },
      {
        id: 'astral-2',
        name: 'Vellum Drift',
        x: 37,
        y: 23,
        noteName: 'D5',
        frequency: 587.33,
        lore: 'A cluster of pale stars arranged like folded parchment creases, whispering old trade winds across the ecliptic.',
        magnitude: 'bright',
      },
      {
        id: 'astral-3',
        name: 'Sextant Heart',
        x: 52,
        y: 44,
        noteName: 'E5',
        frequency: 659.25,
        lore: 'Where four gilded arcs intersect, a warm twin star hums in thirds whenever a comet crosses the meridian.',
        magnitude: 'beacon',
      },
      {
        id: 'astral-4',
        name: 'Inkwell Shoal',
        x: 68,
        y: 29,
        noteName: 'G5',
        frequency: 783.99,
        lore: 'Deep sapphire dust swirls around this tiny jewel, said to be the well from which the first sky-maps were drawn.',
        magnitude: 'whisper',
      },
      {
        id: 'astral-5',
        name: 'Astrolabe Finial',
        x: 79,
        y: 55,
        noteName: 'A5',
        frequency: 880.0,
        lore: 'The crowning spire of the Compass Rose, chiming clearly at midnight to mark the turning of a new storybook page.',
        magnitude: 'bright',
      },
    ],
  },
  {
    id: 'ember-reach',
    chapter: 'Chapter II',
    name: 'Ember Reach',
    subtitle: 'The Lantern Comet Archipelago',
    coordinates: '06h 48m · -19° 44′',
    imageUrl: '/art/realm_ember_reach.jpg',
    travelogue:
      'Cinnamon clouds and copper-lit nebulae drift like paper lanterns launched at a harvest festival. Warm solar gusts carry sparks that sing in honeyed fifths.',
    constellationName: 'The Hearthfire Kite',
    accent: '#ff9666',
    accentSecondary: '#ffd166',
    accentGlow: 'rgba(255, 150, 102, 0.36)',
    stamp: {
      code: 'EMB-02',
      motto: 'WARMED BY COMET FIRE',
      sealTitle: 'Lantern Guild Wax',
      emblem: 'lantern',
      foilColor: '#ffae6b',
      inkColor: '#6b2520',
    },
    stars: [
      {
        id: 'ember-1',
        name: 'Cinder Crown',
        x: 24,
        y: 52,
        noteName: 'D5',
        frequency: 587.33,
        lore: 'A rosy ember-giant cradled in spun-copper filaments; travelers warm their tea kettles in its gentle radiance.',
        magnitude: 'beacon',
      },
      {
        id: 'ember-2',
        name: 'Saffron Tail',
        x: 39,
        y: 30,
        noteName: 'E5',
        frequency: 659.25,
        lore: 'Trailing ribbons of golden dust, this swift star sketches luminous calligraphy across the apricot nebula.',
        magnitude: 'bright',
      },
      {
        id: 'ember-3',
        name: 'Brazier Point',
        x: 54,
        y: 50,
        noteName: 'F#5',
        frequency: 739.99,
        lore: 'At the kite’s glowing heart, a chorus of micro-comets crackles softly like hearthwood on a winter night.',
        magnitude: 'beacon',
      },
      {
        id: 'ember-4',
        name: 'Apricot Glass',
        x: 69,
        y: 36,
        noteName: 'A5',
        frequency: 880.0,
        lore: 'Forged from melted starlight and rose quartz vapor, it refracts passing meteor showers into warm amber halos.',
        magnitude: 'bright',
      },
      {
        id: 'ember-5',
        name: 'Spindle Spark',
        x: 80,
        y: 24,
        noteName: 'B5',
        frequency: 987.77,
        lore: 'The trailing tassel of the Hearthfire Kite, flickering brightly whenever a traveler sends a postcard home.',
        magnitude: 'whisper',
      },
    ],
  },
  {
    id: 'aethel-veil',
    chapter: 'Chapter III',
    name: 'Aethel Veil',
    subtitle: 'The Opalescent Aurora Loom',
    coordinates: '21h 15m · +62° 51′',
    imageUrl: '/art/realm_aethel_veil.jpg',
    travelogue:
      'Curtains of sea-glass emerald and lavender mist ripple across a silent moonlit fjord of space. Touching its threads awakens harp harmonics woven into the aurora.',
    constellationName: 'The Weaver’s Harp',
    accent: '#7bf1d4',
    accentSecondary: '#c79dff',
    accentGlow: 'rgba(123, 241, 212, 0.34)',
    stamp: {
      code: 'AET-03',
      motto: 'WOVEN IN MOONGLASS',
      sealTitle: 'Aurora Loom Crest',
      emblem: 'harp',
      foilColor: '#7bf1d4',
      inkColor: '#2d225a',
    },
    stars: [
      {
        id: 'aethel-1',
        name: 'Opal Shuttle',
        x: 20,
        y: 42,
        noteName: 'E5',
        frequency: 659.25,
        lore: 'Gliding silently along the turquoise veil, this star threads iridescent mist into shimmering curtains of song.',
        magnitude: 'bright',
      },
      {
        id: 'aethel-2',
        name: 'Lyre of Mist',
        x: 35,
        y: 25,
        noteName: 'G5',
        frequency: 783.99,
        lore: 'Five silver dust-strings stretch from its halo; even the softest solar breeze sets it singing in glassy chimes.',
        magnitude: 'beacon',
      },
      {
        id: 'aethel-3',
        name: 'Iris Tide',
        x: 50,
        y: 41,
        noteName: 'A5',
        frequency: 880.0,
        lore: 'Where violet and mint auroras fold together, pearlescent rings bloom outward like ripples on a midnight pond.',
        magnitude: 'bright',
      },
      {
        id: 'aethel-4',
        name: 'Dewdrop Spindle',
        x: 65,
        y: 27,
        noteName: 'B5',
        frequency: 987.77,
        lore: 'Crystalline ice-motes orbit this pale turquoise star, catching starlight like morning dew on a spider’s loom.',
        magnitude: 'whisper',
      },
      {
        id: 'aethel-5',
        name: 'Selene Cadence',
        x: 78,
        y: 48,
        noteName: 'D6',
        frequency: 1174.66,
        lore: 'The highest chime of the Weaver’s Harp, lingering like a lullaby long after the aurora folds back into velvet.',
        magnitude: 'beacon',
      },
    ],
  },
  {
    id: 'void-lighthouse',
    chapter: 'Chapter IV',
    name: 'Void Lighthouse',
    subtitle: 'The Harbor at the Edge of Sky',
    coordinates: '00h 03m · +89° 12′',
    imageUrl: '/art/realm_void_lighthouse.jpg',
    travelogue:
      'At the quiet rim of the charted cosmos stands a silver beacon casting warm beams across indigo stillness. Lost starships gather here to trade stories and stamp their logs.',
    constellationName: 'The Keeper’s Lantern',
    accent: '#a9c7ff',
    accentSecondary: '#ffe299',
    accentGlow: 'rgba(169, 199, 255, 0.35)',
    stamp: {
      code: 'VOD-04',
      motto: 'BEACON AT SKY’S EDGE',
      sealTitle: 'Star-Harbor Stamp',
      emblem: 'lighthouse',
      foilColor: '#d4e4ff',
      inkColor: '#19224a',
    },
    stars: [
      {
        id: 'void-1',
        name: 'Harbor Bell',
        x: 23,
        y: 56,
        noteName: 'A4',
        frequency: 440.0,
        lore: 'A low, reassuring silver pulse moored outside the harbor mists, guiding weary dreamers back toward warm light.',
        magnitude: 'bright',
      },
      {
        id: 'void-2',
        name: 'Fresnel Crown',
        x: 39,
        y: 34,
        noteName: 'C5',
        frequency: 523.25,
        lore: 'Cut like a crystalline prism, its sweeping beam paints golden paths across the deepest velvet of the outer dark.',
        magnitude: 'beacon',
      },
      {
        id: 'void-3',
        name: 'Keeper’s Balcony',
        x: 55,
        y: 24,
        noteName: 'D5',
        frequency: 587.33,
        lore: 'From this quiet perch, the lighthouse keeper brews star-anise tea and logs every passing constellation by hand.',
        magnitude: 'whisper',
      },
      {
        id: 'void-4',
        name: 'Breakwater Star',
        x: 68,
        y: 47,
        noteName: 'E5',
        frequency: 659.25,
        lore: 'Standing watch where charted galaxies meet the whispering void, it flickers with steadfast pale-gold warmth.',
        magnitude: 'bright',
      },
      {
        id: 'void-5',
        name: 'Homeward Spark',
        x: 81,
        y: 35,
        noteName: 'G5',
        frequency: 783.99,
        lore: 'The final star on the rim of the storybook; whoever lights it always finds a gentle wind carrying them home.',
        magnitude: 'beacon',
      },
    ],
  },
];

export function getRealmById(id: RealmId): StorybookRealm {
  const found = STORYBOOK_REALMS.find((realm) => realm.id === id);
  return found ?? STORYBOOK_REALMS[0]!;
}
