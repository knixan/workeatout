// Övningslistan (#73): förslagen i namnfältet när man lägger till ett moment.
// Gemensamt innehåll i koden, som bara utvecklare ändrar.
//
// - `id` byts aldrig: sparade moment pekar på det (TrainingPlanExercise.exerciseId).
//   Byt gärna namn, men lägg det gamla namnet i `keywords`.
// - `kind` är typen som förväljs när man väljer övningen.
// - `met` finns bara för motion, sport och kondition (tid/sträcka), och bara när
//   aktiviteten finns i 2024 Adult Compendium of Physical Activities
//   (https://pacompendium.com/adult-compendium/, Herrmann m.fl. 2024, Journal of
//   Sport and Health Science 13(1):6–12). `code` är Compendiums aktivitetskod.
//   Compendiums villkor: ändra inte värdena och slå inte ihop aktiviteter med
//   olika MET. Saknas en exakt motsvarighet är `met` utelämnat. Används till
//   en ungefärlig kcal-förbrukning senare (källhänvisning i appen då).

import type { TrainingExerciseKind } from "@/generated/prisma/enums";

export type ExerciseCategory = "gym" | "hemma" | "motion" | "sport";

export const EXERCISE_CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  gym: "Gym",
  hemma: "Hemmaträning",
  motion: "Motion och kondition",
  sport: "Sport",
};

export type Exercise = {
  id: string;
  name: string;
  category: ExerciseCategory;
  /** Avsnittet i listan, t.ex. "Ben och rumpa". */
  group: string;
  kind: TrainingExerciseKind;
  /** Andra namn att söka på, med små bokstäver. */
  keywords: readonly string[];
  met?: { value: number; code: string };
};

type ExerciseOptions = {
  keywords?: string[];
  /** Annan typ än avsnittets, t.ex. plankan (tid) bland övningar med reps. */
  kind?: TrainingExerciseKind;
  /** [MET, Compendiums kod] */
  met?: [number, string];
};

type ExerciseRow = [id: string, name: string, options?: ExerciseOptions];

type ExerciseGroup = {
  category: ExerciseCategory;
  group: string;
  kind: TrainingExerciseKind;
  exercises: ExerciseRow[];
};

const GROUPS: ExerciseGroup[] = [
  // ─── Gym ─────────────────────────────────────────────────────────────────
  {
    category: "gym",
    group: "Ben och rumpa",
    kind: "reps",
    exercises: [
      ["knaboj-skivstang", "Knäböj med skivstång", { keywords: ["squat"] }],
      ["benpress", "Benpress", { keywords: ["leg press"] }],
      [
        "utfall-vikter",
        "Utfall med hantlar eller skivstång",
        { keywords: ["lunges", "gående utfall"] },
      ],
      [
        "bulgarian-split-squat",
        "Bulgarian split squat",
        { keywords: ["bulgarisk utfallsböj"] },
      ],
      ["marklyft", "Marklyft", { keywords: ["deadlift"] }],
      [
        "rumanska-marklyft",
        "Rumänska marklyft",
        { keywords: ["raka marklyft", "rdl"] },
      ],
      ["hip-thrust", "Höftlyft med skivstång", { keywords: ["hip thrust"] }],
      [
        "benstrack-maskin",
        "Bensträck i maskin",
        { keywords: ["benspark", "leg extension"] },
      ],
      [
        "larcurl-maskin",
        "Lårcurl i maskin",
        { keywords: ["bencurl", "leg curl"] },
      ],
      [
        "adduktormaskin",
        "Adduktormaskin",
        { keywords: ["insida lår", "adduktion"] },
      ],
      [
        "abduktormaskin",
        "Abduktormaskin",
        { keywords: ["utsida lår", "höftabduktion"] },
      ],
      ["vadpress", "Vadpress", { keywords: ["vader", "calf raise"] }],
      [
        "kabelkickback",
        "Kabelkickback",
        { keywords: ["rumpa", "glute kickback"] },
      ],
      [
        "goblet-squat",
        "Goblet squat",
        { keywords: ["knäböj med hantel", "kettlebell"] },
      ],
    ],
  },
  {
    category: "gym",
    group: "Bröst",
    kind: "reps",
    exercises: [
      ["bankpress", "Bänkpress med skivstång", { keywords: ["bench press"] }],
      ["hantelpress", "Hantelpress", { keywords: ["dumbbell press"] }],
      ["lutande-bankpress", "Lutande bänkpress", { keywords: ["incline"] }],
      [
        "brostpress-maskin",
        "Bröstpress i maskin",
        { keywords: ["bröstpress", "chest press"] },
      ],
      ["flyes-hantlar", "Flyes med hantlar", { keywords: ["bröstflyes"] }],
      ["cable-crossover", "Cable crossover", { keywords: ["kabelflyes"] }],
      ["dips", "Dips"],
    ],
  },
  {
    category: "gym",
    group: "Rygg",
    kind: "reps",
    exercises: [
      ["latsdrag", "Latsdrag", { keywords: ["lat pulldown"] }],
      [
        "sittande-rodd-kabel",
        "Sittande rodd i kabel",
        { keywords: ["sittande rodd", "cable row"] },
      ],
      ["skivstangsrodd", "Skivstångsrodd", { keywords: ["barbell row"] }],
      ["hantelrodd", "Hantelrodd med en arm", { keywords: ["hantelrodd"] }],
      ["chins", "Chins", { keywords: ["pull-ups", "dörrstång"] }],
      ["t-bar-rodd", "T-bar-rodd"],
      ["ryggresningar", "Ryggresningar", { keywords: ["back extension"] }],
      ["pullover", "Pullover"],
    ],
  },
  {
    category: "gym",
    group: "Axlar",
    kind: "reps",
    exercises: [
      [
        "militarpress",
        "Militärpress med skivstång",
        { keywords: ["overhead press"] },
      ],
      [
        "axelpress-hantlar",
        "Axelpress med hantlar",
        { keywords: ["axelpress"] },
      ],
      ["axelpress-maskin", "Axelpress i maskin"],
      [
        "sidolyft-hantlar",
        "Sidolyft med hantlar",
        { keywords: ["lateral raise"] },
      ],
      ["framlyft", "Framlyft", { keywords: ["front raise"] }],
      ["omvanda-flyes", "Omvända flyes", { keywords: ["reverse fly"] }],
      ["face-pulls", "Face pulls", { keywords: ["gummiband"] }],
      ["upright-row", "Upright row"],
    ],
  },
  {
    category: "gym",
    group: "Armar",
    kind: "reps",
    exercises: [
      ["bicepscurl", "Bicepscurl", { keywords: ["hantelcurl", "curl"] }],
      ["hammercurl", "Hammercurl"],
      ["bicepscurl-kabel", "Bicepscurl i kabel"],
      [
        "triceps-pushdown",
        "Triceps pushdown i kabel",
        { keywords: ["tricepspress"] },
      ],
      ["fransk-press", "Fransk press", { keywords: ["skull crusher"] }],
      ["tricepspress-over-huvudet", "Tricepspress över huvudet"],
      ["smal-bankpress", "Smal bänkpress", { keywords: ["close grip"] }],
    ],
  },
  {
    category: "gym",
    group: "Mage och bål",
    kind: "reps",
    exercises: [
      ["crunches-kabel", "Crunches i kabel"],
      [
        "hangande-benlyft",
        "Hängande benlyft",
        { keywords: ["hängande knälyft", "dörrstång"] },
      ],
      ["rygg-och-magmaskin", "Rygg- och magmaskin"],
      ["pallof-press", "Pallof press"],
      ["vedhuggaren", "Vedhuggaren i kabel", { keywords: ["woodchop"] }],
    ],
  },
  {
    category: "gym",
    group: "Kondition i gymmet",
    kind: "time",
    exercises: [
      ["gaband", "Gåband", { keywords: ["löpband", "promenad"] }],
      ["lopband", "Löpband", { keywords: ["treadmill"] }],
      [
        "crosstrainer",
        "Crosstrainer",
        { keywords: ["elliptical"], met: [5.0, "02048"] },
      ],
      [
        "roddmaskin",
        "Roddmaskin",
        { keywords: ["rodd", "concept2"], met: [5.0, "02071"] },
      ],
      [
        "motionscykel",
        "Motionscykel",
        { keywords: ["cykel"], met: [6.8, "01200"] },
      ],
      [
        "trappmaskin",
        "Trappmaskin",
        { keywords: ["stairmaster"], met: [9.3, "02065"] },
      ],
      ["airbike", "Airbike", { keywords: ["assault bike"] }],
    ],
  },

  // ─── Hemmaträning ────────────────────────────────────────────────────────
  {
    category: "hemma",
    group: "Med kroppsvikten",
    kind: "reps",
    exercises: [
      ["knaboj", "Knäböj", { keywords: ["squat"] }],
      ["hoppknaboj", "Hoppknäböj", { keywords: ["jump squat"] }],
      [
        "utfall",
        "Utfall",
        { keywords: ["lunges", "framåt", "bakåt", "sidled"] },
      ],
      ["bulgarian-split-squat-stol", "Bulgarian split squat på stol"],
      [
        "hoftlyft",
        "Höftlyft",
        { keywords: ["glute bridge", "höftlyft på ett ben"] },
      ],
      ["vadpress-trappsteg", "Vadpress på trappsteg"],
      ["step-up", "Step-up", { keywords: ["uppkliv", "bänk"] }],
      [
        "wall-sit",
        "Wall sit",
        { kind: "time", keywords: ["sitta mot väggen", "väggsittning"] },
      ],
      ["armhavningar", "Armhävningar", { keywords: ["push-ups", "på knä"] }],
      ["dips-stol", "Dips på stol"],
      ["plankan", "Plankan", { kind: "time", keywords: ["planka", "plank"] }],
      [
        "sidoplankan",
        "Sidoplankan",
        { kind: "time", keywords: ["sidoplanka", "side plank"] },
      ],
      ["crunches", "Crunches", { keywords: ["situps", "sit-ups"] }],
      ["cykelcrunches", "Cykelcrunches", { keywords: ["bicycle crunch"] }],
      ["benlyft-liggande", "Benlyft liggande"],
      ["rysk-twist", "Rysk twist", { keywords: ["russian twist"] }],
      ["superman", "Superman", { keywords: ["rygglyft"] }],
      ["bird-dog", "Bird dog"],
      ["dead-bug", "Dead bug"],
      [
        "mountain-climbers",
        "Mountain climbers",
        { keywords: ["bergsklättraren"] },
      ],
      ["burpees", "Burpees"],
      [
        "jumping-jacks",
        "Jumping jacks",
        { keywords: ["hampelmann", "stjärnhopp"] },
      ],
      ["hoga-knan", "Höga knän"],
      [
        "glute-kickbacks",
        "Glute kickbacks på alla fyra",
        { keywords: ["rumpa"] },
      ],
      ["sidolyft-ben", "Sidolyft med benet liggande"],
    ],
  },
  {
    category: "hemma",
    group: "Med enkel utrustning",
    kind: "reps",
    exercises: [
      ["kettlebell-swing", "Kettlebell swing", { keywords: ["kettlebell"] }],
      ["turkish-get-up", "Turkish get-up", { keywords: ["kettlebell"] }],
      ["rodd-gummiband", "Rodd med gummiband", { keywords: ["gummiband"] }],
      [
        "sidolyft-gummiband",
        "Sidolyft med gummiband",
        { keywords: ["gummiband"] },
      ],
      ["monster-walk", "Monster walk", { keywords: ["gummiband"] }],
      [
        "hopprep",
        "Hopprep",
        { kind: "time", keywords: ["hoppa rep"], met: [11.0, "02068"] },
      ],
      [
        "stretching",
        "Stretching",
        { kind: "time", keywords: ["stretch", "töjning"], met: [2.3, "02101"] },
      ],
      [
        "rorlighet",
        "Rörlighet",
        { kind: "time", keywords: ["lätt rörlighet", "mobility"] },
      ],
    ],
  },

  // ─── Motion och kondition ────────────────────────────────────────────────
  {
    category: "motion",
    group: "Till fots",
    kind: "time",
    exercises: [
      ["promenad", "Promenad", { keywords: ["gå"], met: [3.5, "17160"] }],
      [
        "rask-promenad",
        "Rask promenad",
        { keywords: ["powerwalk"], met: [4.8, "17200"] },
      ],
      ["stavgang", "Stavgång", { keywords: ["nordic walking"] }],
      [
        "vandring",
        "Vandring",
        { keywords: ["hiking", "fjällvandring"], met: [6.0, "17080"] },
      ],
      [
        "lopning",
        "Löpning",
        {
          kind: "distance",
          keywords: ["jogging", "springa"],
          met: [7.5, "12020"],
        },
      ],
      ["intervallopning", "Intervallöpning", { keywords: ["intervaller"] }],
      ["backlopning", "Backlöpning", { keywords: ["backintervaller"] }],
      [
        "terranglopning",
        "Terränglöpning",
        { kind: "distance", keywords: ["trail"], met: [9.3, "12140"] },
      ],
      ["orientering", "Orientering", { met: [9.0, "15480"] }],
      [
        "trappgang",
        "Trappgång",
        { keywords: ["trappor"], met: [6.8, "17131"] },
      ],
    ],
  },
  {
    category: "motion",
    group: "På hjul",
    kind: "time",
    exercises: [
      [
        "cykling",
        "Cykling",
        {
          kind: "distance",
          keywords: ["landsväg", "cykla"],
          met: [7.0, "01014"],
        },
      ],
      [
        "mountainbike",
        "Mountainbike",
        { keywords: ["mtb"], met: [8.5, "01009"] },
      ],
      [
        "inlines",
        "Inlines",
        { keywords: ["rullskridskor"], met: [7.0, "15590"] },
      ],
      ["rullskidor", "Rullskidor"],
      ["skateboard", "Skateboard", { met: [5.0, "15580"] }],
      ["sparkcykel", "Sparkcykel"],
    ],
  },
  {
    category: "motion",
    group: "På snö och is",
    kind: "time",
    exercises: [
      [
        "langdskidor",
        "Längdskidor",
        { keywords: ["skidor", "klassiskt", "skate"], met: [8.5, "19090"] },
      ],
      [
        "utforsakning",
        "Utförsåkning",
        { keywords: ["slalom", "snowboard"], met: [6.3, "19160"] },
      ],
      [
        "skridskor",
        "Skridskor",
        { keywords: ["långfärdsskridskor"], met: [7.0, "19030"] },
      ],
      [
        "snoskovandring",
        "Snöskovandring",
        { keywords: ["snöskor"], met: [5.3, "19190"] },
      ],
    ],
  },
  {
    category: "motion",
    group: "I vatten",
    kind: "time",
    exercises: [
      [
        "simning",
        "Simning",
        { keywords: ["simma", "crawl", "bröstsim"], met: [6.0, "18310"] },
      ],
      [
        "vattengympa",
        "Vattengympa",
        { keywords: ["vattenaerobics"], met: [5.5, "18355"] },
      ],
      ["kajak", "Kajak", { keywords: ["paddla"], met: [5.0, "18100"] }],
      ["kanot", "Kanot", { keywords: ["paddla"], met: [3.5, "18070"] }],
      [
        "sup",
        "SUP",
        { keywords: ["paddelbräda", "stand up paddle"], met: [6.5, "18224"] },
      ],
      ["rodd-bat", "Rodd", { keywords: ["roddbåt"], met: [3.5, "18070"] }],
    ],
  },
  {
    category: "motion",
    group: "Pass och grupp",
    kind: "time",
    exercises: [
      [
        "spinning",
        "Spinning",
        { keywords: ["indoor cycling"], met: [9.0, "01270"] },
      ],
      ["aerobics", "Aerobics", { met: [7.3, "02000"] }],
      ["zumba", "Zumba", { met: [6.5, "02310"] }],
      [
        "cirkeltraning",
        "Cirkelträning",
        { keywords: ["circuit"], met: [5.0, "02035"] },
      ],
      ["crossfit", "Crossfit"],
      ["yoga", "Yoga", { met: [2.3, "02175"] }],
      ["pilates", "Pilates", { met: [2.8, "02105"] }],
      ["body-pump", "Body pump", { keywords: ["skivstångspass"] }],
      [
        "hiit",
        "HIIT-pass",
        { keywords: ["intervallträning", "tabata"], met: [7.0, "02210"] },
      ],
    ],
  },

  // ─── Sport ───────────────────────────────────────────────────────────────
  {
    category: "sport",
    group: "Racketsport",
    kind: "time",
    exercises: [
      ["padel", "Padel"],
      ["tennis", "Tennis", { met: [6.8, "15675"] }],
      ["badminton", "Badminton", { met: [5.5, "15030"] }],
      ["squash", "Squash", { met: [7.3, "15652"] }],
      [
        "bordtennis",
        "Bordtennis",
        { keywords: ["pingis"], met: [4.0, "15660"] },
      ],
      ["pickleball", "Pickleball"],
    ],
  },
  {
    category: "sport",
    group: "Lagsport",
    kind: "time",
    exercises: [
      ["fotboll", "Fotboll", { met: [7.0, "15610"] }],
      [
        "innebandy",
        "Innebandy",
        { keywords: ["floorball"], met: [10.5, "15205"] },
      ],
      ["ishockey", "Ishockey", { keywords: ["hockey"], met: [8.0, "15360"] }],
      ["handboll", "Handboll", { met: [8.0, "15330"] }],
      ["basket", "Basket", { met: [7.5, "15055"] }],
      ["volleyboll", "Volleyboll", { met: [4.0, "15710"] }],
      ["beachvolley", "Beachvolley", { met: [8.0, "15725"] }],
      ["bandy", "Bandy"],
      ["rugby", "Rugby"],
      ["brannboll", "Brännboll"],
      ["kubb", "Kubb"],
    ],
  },
  {
    category: "sport",
    group: "Kampsport",
    kind: "time",
    exercises: [
      ["boxning", "Boxning"],
      ["kickboxning", "Kickboxning", { met: [7.3, "15457"] }],
      ["brottning", "Brottning", { met: [6.0, "15730"] }],
      ["judo", "Judo", { met: [11.3, "15433"] }],
      ["karate", "Karate", { met: [10.3, "15430"] }],
      ["taekwondo", "Taekwondo", { met: [10.3, "15430"] }],
      [
        "bjj",
        "Brasiliansk jiu-jitsu",
        { keywords: ["bjj"], met: [10.3, "15430"] },
      ],
      ["mma", "MMA"],
    ],
  },
  {
    category: "sport",
    group: "Övrigt",
    kind: "time",
    exercises: [
      ["klattring", "Klättring", { met: [8.0, "15533"] }],
      ["bouldering", "Bouldering", { met: [8.8, "15534"] }],
      ["golf", "Golf", { met: [4.5, "15255"] }],
      ["ridning", "Ridning", { met: [5.5, "15370"] }],
      ["friidrott", "Friidrott"],
      ["gymnastik", "Gymnastik", { met: [3.8, "15300"] }],
      ["dans", "Dans"],
      ["simhopp", "Simhopp", { met: [3.0, "18090"] }],
      ["surfing", "Surfing", { met: [3.0, "18220"] }],
      ["vindsurfing", "Vindsurfing", { met: [5.0, "18380"] }],
      ["segling", "Segling", { met: [3.0, "18120"] }],
      [
        "frisbeegolf",
        "Frisbeegolf",
        { keywords: ["discgolf"], met: [3.8, "15252"] },
      ],
    ],
  },
];

/** Alla övningar i listans ordning. */
export const EXERCISES: readonly Exercise[] = GROUPS.flatMap(
  ({ category, group, kind, exercises }) =>
    exercises.map(([id, name, options = {}]) => ({
      id,
      name,
      category,
      group,
      kind: options.kind ?? kind,
      keywords: options.keywords ?? [],
      ...(options.met && {
        met: { value: options.met[0], code: options.met[1] },
      }),
    })),
);

const BY_ID = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]));

/** Övningen med id:t, eller undefined. */
export function findExercise(id: string): Exercise | undefined {
  return BY_ID.get(id);
}
