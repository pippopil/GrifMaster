import type { AmpTone, PlayableNote } from '../utils/audioEngine';

export interface FretDot {
  stringNumber: 6 | 5 | 4 | 3 | 2 | 1;
  fret: number;
  finger?: '1' | '2' | '3' | '4' | 'O' | 'X';
  label?: string;
  accent?: boolean;
}

export interface TabColumn {
  beatIndex: number;
  notes: PlayableNote[];
  stroke?: '↓' | '↑';
  palmMute?: boolean;
}

export interface StepQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type StepVisualType =
  | 'photo'
  | 'anatomy-diagram'
  | 'pick-angle-diagram'
  | 'headstock-diagram'
  | 'spider-diagram'
  | 'power-chord-diagram'
  | 'strumming-diagram';

export interface StepAudioExample {
  src: string;
  title: string;
  description: string;
  toneLabel: 'Clean' | 'Overdrive';
  bpm?: number;
}

export interface LessonStep {
  id: string;
  title: string;
  durationMinutes: number;
  summary: string;
  instructions: string[];
  tip: string;
  visualType: StepVisualType;
  imageSrc?: string;
  imageAlt: string;
  imageCaption: string;
  audioExample?: StepAudioExample;
  fretboardTitle?: string;
  fretboardDots?: FretDot[];
  fretRange?: [number, number];
  defaultTone?: AmpTone;
  recommendedBpm?: number;
  tabSequence?: TabColumn[];
  openTunerShortcut?: boolean;
  checklist: { id: string; text: string }[];
  quiz?: StepQuiz;
}

export interface Lesson {
  id: string;
  number: string;
  level: 1 | 2 | 3;
  levelName: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  coverType: 'photo' | 'spider-diagram' | 'power-chord-diagram';
  coverImage?: string;
  coverAlt: string;
  skills: string[];
  steps: LessonStep[];
}

export const LESSON_IMAGES = {
  posture: '/src/assets/images/guitar_anatomy_posture_1796562685434.jpg',
  pickHands: '/src/assets/images/guitar_pick_hands_1796562689842.jpg',
  headstock: '/src/assets/images/guitar_headstock_tuner_1796562690603.jpg',
  openChords: '/src/assets/images/guitar_open_chords_1796562689459.jpg',
} as const;

export const LESSON_AUDIO = {
  l1OpenStrings: '/src/assets/audio/l1-open-strings.wav',
  l2Downstrokes: '/src/assets/audio/l2-downstrokes.wav',
  l2FirstNotes: '/src/assets/audio/l2-first-notes.wav',
  l3TuningReference: '/src/assets/audio/l3-tuning-reference.wav',
  l3FirstRiff: '/src/assets/audio/l3-first-riff.wav',
  l4SpiderUp: '/src/assets/audio/l4-spider-up.wav',
  l4AlternatePicking: '/src/assets/audio/l4-alternate-picking.wav',
  l4SpiderDown: '/src/assets/audio/l4-spider-down.wav',
  l5PowerChords: '/src/assets/audio/l5-power-chords.wav',
  l5PalmMuting: '/src/assets/audio/l5-palm-muting.wav',
  l5RockRiff: '/src/assets/audio/l5-rock-riff.wav',
  l6EmAmChords: '/src/assets/audio/l6-em-am-chords.wav',
  l6CDChords: '/src/assets/audio/l6-c-d-chords.wav',
  l6FinalProgression: '/src/assets/audio/l6-final-progression.wav',
} as const;

export const CURRICULUM_LESSONS: Lesson[] = [
  {
    id: 'lesson-1-anatomy',
    number: '01',
    level: 1,
    levelName: 'Уровень 1 · С нуля',
    title: 'Устройство электрогитары и правильная посадка',
    subtitle: 'Разберём главные элементы инструмента, положение корпуса и настройку чистого звука.',
    durationLabel: '10 мин',
    coverType: 'photo',
    coverImage: LESSON_IMAGES.posture,
    coverAlt: 'Правильная посадка с электрогитарой на правом бедре в светлой студии',
    skills: ['Строение гитары', 'Посадка', 'Звукосниматели'],
    steps: [
      {
        id: 'l1-s1',
        title: 'Основные части электрогитары',
        durationMinutes: 3,
        summary: 'Прежде чем брать первые ноты, важно понимать, где находятся ключевые узлы инструмента.',
        instructions: [
          'Гриф и лады: металлические порожки делят гриф на полутоны. Прижимать струну нужно прямо рядом с порожком, а не по центру лада.',
          'Голова грифа и колки: 6 колков регулируют натяжение каждой струны при настройке.',
          'Звукосниматели и ручки: переключатель меняет тембр (ближе к грифу звук теплее, ближе к бриджу — ярче и резче). Ручка Volume отвечает за громкость, Tone — за яркость.',
        ],
        tip: 'Для первых занятий переведите переключатель звукоснимателей в среднее положение или ближе к грифу — так звук будет мягким и разборчивым.',
        visualType: 'anatomy-diagram',
        imageAlt: 'Интерактивная схема устройства электрогитары',
        imageCaption: 'Нажмите на любой узел на схеме, чтобы увидеть его назначение.',
        checklist: [
          { id: 'l1-s1-c1', text: 'Нашли на своей гитаре колки, нулевой порожек, звукосниматели и бридж' },
          { id: 'l1-s1-c2', text: 'Проверили работу ручки громкости (Volume) и переключателя звукоснимателей' },
        ],
      },
      {
        id: 'l1-s2',
        title: 'Правильная посадка и положение корпуса',
        durationMinutes: 4,
        summary: 'Удобная посадка снимает зажим в плечах и помогает левой руке свободно двигаться по грифу.',
        instructions: [
          'Сядьте на стул без подлокотников с прямой спиной. Нижний вырез корпуса электрогитары положите на правое бедро (для правшей).',
          'Прижмите корпус к груди правым предплечьем, слегка наклонив гриф вверх под углом около 15–20°.',
          'Следите, чтобы гриф не перевешивал вниз — левая рука должна только зажимать струны, а не удерживать вес гитары.',
        ],
        tip: 'Даже при игре сидя можно надеть гитарный ремень: он надёжно зафиксирует корпус на нужной высоте.',
        visualType: 'photo',
        imageSrc: LESSON_IMAGES.posture,
        imageAlt: 'Гитарист сидит с ровной спиной, электрогитара опирается на правое бедро',
        imageCaption: 'Обратите внимание на прямой корпус, расслабленные плечи и лёгкий наклон грифа вверх.',
        checklist: [
          { id: 'l1-s2-c1', text: 'Разместили электрогитару на бедре, не сутулясь над грифом' },
          { id: 'l1-s2-c2', text: 'Проверили, что левая рука может убрать опору от грифа, а гитара не падает' },
        ],
      },
      {
        id: 'l1-s3',
        title: 'Первый чистый звук и проверка струн',
        durationMinutes: 3,
        summary: 'Услышим все 6 открытых струн от самой толстой (6-й) к самой тонкой (1-й).',
        instructions: [
          'Подключите кабель в выходной разъём гитары и установите на комбике чистый канал (Clean) на комфортную громкость.',
          'Нажмите на струны на интерактивном грифе ниже, чтобы услышать эталонное звучание открытых струн E-A-D-G-B-E.',
          'Поочерёдно дёрните каждую открытую струну на своей гитаре сверху вниз (от 6-й к 1-й).',
        ],
        tip: 'Счёт струн всегда идёт снизу вверх: самая тонкая нижняя — 1-я, самая толстая верхняя — 6-я.',
        visualType: 'photo',
        imageSrc: LESSON_IMAGES.openChords,
        imageAlt: 'Электрогитара подключена к компактному учебному комбоусилителю',
        imageCaption: 'Чистый звук (Clean) позволяет сразу услышать любые неточности звукоизвлечения.',
        audioExample: {
          src: LESSON_AUDIO.l1OpenStrings,
          title: 'Открытые струны E–A–D–G–B–E сверху вниз',
          description: 'Эталонный перебор всех 6 открытых струн на чистом канале — сравните тембр и строй своей гитары.',
          toneLabel: 'Clean',
          bpm: 70,
        },
        fretboardTitle: 'Открытые струны электрогитары (нажмите для прослушивания)',
        fretRange: [0, 5],
        defaultTone: 'clean',
        recommendedBpm: 70,
        fretboardDots: [
          { stringNumber: 6, fret: 0, finger: 'O', label: 'E2' },
          { stringNumber: 5, fret: 0, finger: 'O', label: 'A2' },
          { stringNumber: 4, fret: 0, finger: 'O', label: 'D3' },
          { stringNumber: 3, fret: 0, finger: 'O', label: 'G3' },
          { stringNumber: 2, fret: 0, finger: 'O', label: 'B3' },
          { stringNumber: 1, fret: 0, finger: 'O', label: 'E4' },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 6, fret: 0 }], stroke: '↓' },
          { beatIndex: 1, notes: [{ stringNumber: 5, fret: 0 }], stroke: '↓' },
          { beatIndex: 2, notes: [{ stringNumber: 4, fret: 0 }], stroke: '↓' },
          { beatIndex: 3, notes: [{ stringNumber: 3, fret: 0 }], stroke: '↓' },
          { beatIndex: 4, notes: [{ stringNumber: 2, fret: 0 }], stroke: '↓' },
          { beatIndex: 5, notes: [{ stringNumber: 1, fret: 0 }], stroke: '↓' },
        ],
        checklist: [
          { id: 'l1-s3-c1', text: 'Сыграли по очереди все 6 открытых струн от 6-й до 1-й' },
        ],
        quiz: {
          question: 'Какая струна на электрогитаре считается 6-й?',
          options: [
            'Самая тонкая нижняя струна',
            'Самая толстая верхняя струна (Ми / E2)',
            'Средняя струна (Соль / G3)',
          ],
          correctIndex: 1,
          explanation: 'Верно! Нумерация струн идёт от самой тонкой (1-я) к самой толстой басовой (6-я).',
        },
      },
    ],
  },
  {
    id: 'lesson-2-hands-pick',
    number: '02',
    level: 1,
    levelName: 'Уровень 1 · С нуля',
    title: 'Хват медиатора и постановка рук',
    subtitle: 'Научимся уверенно держать медиатор, извлекать ровный удар и чисто зажимать ноты.',
    durationLabel: '12 мин',
    coverType: 'photo',
    coverImage: LESSON_IMAGES.pickHands,
    coverAlt: 'Крупный план постановки правой руки с медиатором и левой руки на грифе',
    skills: ['Хват медиатора', 'Удары вниз', 'Прижатие у порожка'],
    steps: [
      {
        id: 'l2-s1',
        title: 'Правильный хват медиатора',
        durationMinutes: 4,
        summary: 'От хвата медиатора зависит точность ритма и чистота звука на электрогитаре.',
        instructions: [
          'Согните указательный палец правой руки в полукольцо и положите медиатор на его боковую сторону.',
          'Прижмите медиатор сверху подушечкой большого пальца так, чтобы наружу выглядывал острый кончик длиной 3–5 мм.',
          'Не сжимайте медиатор изо всех сил: хват должен быть упругим, но расслабленным, чтобы медиатор не цеплялся за струны.',
        ],
        tip: 'Для новичка оптимальна толщина медиатора 0.73–0.88 мм: он не слишком мягкий и даёт чёткий контроль атаки.',
        visualType: 'photo',
        imageSrc: LESSON_IMAGES.pickHands,
        imageAlt: 'Крупный план: медиатор зажат между большим и согнутым указательным пальцем',
        imageCaption: 'Медиатор держится под небольшим углом к струне, а кисть расслабленно лежит у струн.',
        checklist: [
          { id: 'l2-s1-c1', text: 'Зажали медиатор между большим пальцем и боковой частью указательного' },
          { id: 'l2-s1-c2', text: 'Оставили свободный кончик медиатора около 4 мм' },
        ],
      },
      {
        id: 'l2-s2',
        title: 'Угол атаки и удар медиатором вниз',
        durationMinutes: 4,
        summary: 'Разверните медиатор слегка под углом, чтобы он мягко соскальзывал со струны.',
        instructions: [
          'Наклоните ребро медиатора на 15–25° относительно струны, а не держите его абсолютно параллельно.',
          'Движение идёт от кисти, а не от локтя — короткий, контролируемый удар сверху вниз.',
          'Сыграйте по 4 ровных удара вниз по 6-й и 5-й открытым струнам под встроенный метроном (70 уд/мин).',
        ],
        tip: 'После удара по 6-й струне медиатор может мягко опереться на соседнюю 5-ю — это приём Rest Stroke для плотного звука.',
        visualType: 'pick-angle-diagram',
        imageAlt: 'Схема угла атаки медиатора 15–25 градусов относительно струны',
        imageCaption: 'Небольшой наклон ребра медиатора убирает резкий щелчок и делает удар плавным.',
        audioExample: {
          src: LESSON_AUDIO.l2Downstrokes,
          title: 'Ровные удары вниз по 6-й и 5-й струнам',
          description: 'Послушайте одинаковую атаку и громкость каждого удара вниз в спокойном темпе.',
          toneLabel: 'Clean',
          bpm: 70,
        },
        fretboardTitle: 'Упражнение: ровные удары вниз по 6-й и 5-й струнам',
        fretRange: [0, 5],
        defaultTone: 'clean',
        recommendedBpm: 70,
        fretboardDots: [
          { stringNumber: 6, fret: 0, finger: 'O', label: '6-я', accent: true },
          { stringNumber: 5, fret: 0, finger: 'O', label: '5-я' },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 6, fret: 0 }], stroke: '↓' },
          { beatIndex: 1, notes: [{ stringNumber: 6, fret: 0 }], stroke: '↓' },
          { beatIndex: 2, notes: [{ stringNumber: 6, fret: 0 }], stroke: '↓' },
          { beatIndex: 3, notes: [{ stringNumber: 6, fret: 0 }], stroke: '↓' },
          { beatIndex: 4, notes: [{ stringNumber: 5, fret: 0 }], stroke: '↓' },
          { beatIndex: 5, notes: [{ stringNumber: 5, fret: 0 }], stroke: '↓' },
          { beatIndex: 6, notes: [{ stringNumber: 5, fret: 0 }], stroke: '↓' },
          { beatIndex: 7, notes: [{ stringNumber: 5, fret: 0 }], stroke: '↓' },
        ],
        checklist: [
          { id: 'l2-s2-c1', text: 'Сыграли 4 ровных удара по 6-й струне и 4 удара по 5-й струне под метроном' },
          { id: 'l2-s2-c2', text: 'Убедились, что звук одинаковой громкости на каждом ударе' },
        ],
      },
      {
        id: 'l2-s3',
        title: 'Постановка левой руки и первая зажатая нота',
        durationMinutes: 4,
        summary: 'Зажмём первые ноты на 6-й струне без дребезга и глушения.',
        instructions: [
          'Поставьте большой палец левой руки на центр задней стороны грифа (примерно напротив среднего пальца).',
          'Округлите указательный палец (палец 1) и прижмите 6-ю струну на 3-м ладу самым кончиком подушечки, вплотную к правому металлическому порожку.',
          'Извлеките звук медиатором: нота Соль (G) должна звучать чисто, без звона о лад. Затем повторите на 5-м ладу (Ля / A).',
        ],
        tip: 'Если струна дребезжит — подвиньте палец ближе к правому металлическому порожку лада. Усилие сразу снизится вдвое.',
        visualType: 'photo',
        imageSrc: LESSON_IMAGES.pickHands,
        imageAlt: 'Округлённые пальцы левой руки зажимают струны возле порожков',
        imageCaption: 'Ладонь не касается нижней кромки грифа — между ней и грифом остаётся небольшой просвет.',
        audioExample: {
          src: LESSON_AUDIO.l2FirstNotes,
          title: 'Первые зажатые ноты: 0 — 3 — 5 — 3 — 0',
          description: 'Чистое звучание зажатых нот без дребезга на 6-й струне (Ми — Соль — Ля).',
          toneLabel: 'Clean',
          bpm: 75,
        },
        fretboardTitle: 'Первые зажатые ноты на 6-й струне: 0 — 3 — 5 лады',
        fretRange: [0, 7],
        defaultTone: 'clean',
        recommendedBpm: 75,
        fretboardDots: [
          { stringNumber: 6, fret: 0, finger: 'O', label: 'E' },
          { stringNumber: 6, fret: 3, finger: '1', label: 'G', accent: true },
          { stringNumber: 6, fret: 5, finger: '3', label: 'A', accent: true },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 6, fret: 0 }], stroke: '↓' },
          { beatIndex: 1, notes: [{ stringNumber: 6, fret: 3 }], stroke: '↓' },
          { beatIndex: 2, notes: [{ stringNumber: 6, fret: 5 }], stroke: '↓' },
          { beatIndex: 3, notes: [{ stringNumber: 6, fret: 3 }], stroke: '↓' },
          { beatIndex: 4, notes: [{ stringNumber: 6, fret: 0 }], stroke: '↓' },
        ],
        checklist: [
          { id: 'l2-s3-c1', text: 'Зажали 3-й и 5-й лады на 6-й струне вплотную к порожку без дребезга' },
          { id: 'l2-s3-c2', text: 'Сыграли последовательность 0 — 3 — 5 — 3 — 0 в ровном темпе' },
        ],
      },
    ],
  },
  {
    id: 'lesson-3-tuning-tabs',
    number: '03',
    level: 1,
    levelName: 'Уровень 1 · С нуля',
    title: 'Настройка струн и чтение табулатур',
    subtitle: 'Научимся настраивать электрогитару через тюнер и читать гитарные табулатуры.',
    durationLabel: '10 мин',
    coverType: 'photo',
    coverImage: LESSON_IMAGES.headstock,
    coverAlt: 'Крупный план головы грифа электрогитары и руки на колке настройки',
    skills: ['Настройка струн', 'Строй E-A-D-G-B-E', 'Чтение табов'],
    steps: [
      {
        id: 'l3-s1',
        title: 'Как безопасно настраивать электрогитару',
        durationMinutes: 4,
        summary: 'Настраивайте гитару перед каждым занятием: это развивает слух и делает любую фразу музыкальной.',
        instructions: [
          'Проследите глазами от нужной струны к её колку на голове грифа, чтобы не крутить соседнюю струну по ошибке.',
          'Извлекайте звук плавным ударом по одной открытой струне и следите за стрелкой тюнера.',
          'Всегда подводите струну к нужной ноте снизу вверх (натягивая колок). Если перетянули — ослабьте чуть ниже цели и снова аккуратно подтяните.',
        ],
        tip: 'Во время настройки включите нековый (ближний к грифу) звукосниматель и слегка приберите ручку Tone — тюнер будет определять высоту ещё стабильнее.',
        visualType: 'photo',
        imageSrc: LESSON_IMAGES.headstock,
        imageAlt: 'Пальцы аккуратно поворачивают хромированный колок электрогитары',
        imageCaption: 'Поворачивайте колок небольшими шагами, постоянно слушая изменение высоты тона.',
        audioExample: {
          src: LESSON_AUDIO.l3TuningReference,
          title: 'Эталонный строй Standard E (E2–A2–D3–G3–B3–E4)',
          description: 'Прослушайте правильную высоту каждой открытой струны перед настройкой по тюнеру.',
          toneLabel: 'Clean',
        },
        openTunerShortcut: true,
        checklist: [
          { id: 'l3-s1-c1', text: 'Открыли встроенный тюнер и проверили настройку 6-й струны (E2 · 82.4 Гц)' },
          { id: 'l3-s1-c2', text: 'Настроили все 6 струн в стандартный строй E-A-D-G-B-E' },
        ],
      },
      {
        id: 'l3-s2',
        title: 'Как читать гитарные табулатуры (TAB)',
        durationMinutes: 3,
        summary: 'Табулатура — это простая графическая схема из 6 линий, понятная без знания нот.',
        instructions: [
          '6 горизонтальных линий — это 6 струн. Важно запомнить: верхняя линия в табулатуре — это 1-я (самая тонкая) струна, а нижняя — 6-я (самая толстая).',
          'Цифра на линии показывает номер лада, который нужно зажать. Цифра «0» означает открытую струну.',
          'Читаем слева направо: если цифры стоят друг над другом — струны звучат одновременно (аккорд).',
        ],
        tip: 'Чтобы не путать верхнюю и нижнюю линии табулатуры, представьте, что вы смотрите на свой гриф сверху вниз, положив гитару на колени.',
        visualType: 'headstock-diagram',
        imageAlt: 'Схема соответствия 6 струн и колков электрогитары',
        imageCaption: 'Каждой струне соответствует свой колок и своя строчка в табулатуре.',
        checklist: [
          { id: 'l3-s2-c1', text: 'Разобрались, где на схеме табулатуры 1-я, а где 6-я струна' },
        ],
        quiz: {
          question: 'Что означает цифра «3» на самой нижней линии табулатуры?',
          options: [
            'Зажать 3-й лад на 1-й (самой тонкой) струне',
            'Зажать 3-й лад на 6-й (самой толстой) струне',
            'Сыграть 3-ю струну открытой',
          ],
          correctIndex: 1,
          explanation: 'Точно! Нижняя линия табулатуры всегда соответствует 6-й (самой толстой) струне.',
        },
      },
      {
        id: 'l3-s3',
        title: 'Практика: первая мелодия по табулатуре',
        durationMinutes: 3,
        summary: 'Сыграем простую узнаваемую басовую линию на одной струне по табулатуре.',
        instructions: [
          'Нажмите «Прослушать фразу», чтобы запомнить ритм и звучание.',
          'Сыграйте ноты по 6-й струне: 0 — 3 — 5 — 0 — 3 — 6 — 5.',
          'Используйте указательный палец для 3-го лада и безымянный для 5-го лада.',
        ],
        tip: 'Попробуйте переключить звук с Clean на Overdrive — сразу услышите настоящий рок-характер электрогитары!',
        visualType: 'photo',
        imageSrc: LESSON_IMAGES.headstock,
        imageAlt: 'Настроенные струны электрогитары готовы к игре первой мелодии',
        imageCaption: 'Первая полноценная риффовая фраза на 6-й струне.',
        audioExample: {
          src: LESSON_AUDIO.l3FirstRiff,
          title: 'Первая рок-фраза по табулатуре: 0–3–5 / 0–3–6–5',
          description: 'Пример правильного ритма, паузы в середине фразы и перегруженного звучания.',
          toneLabel: 'Overdrive',
          bpm: 84,
        },
        fretboardTitle: 'Рифф на 6-й струне: 0 — 3 — 5 — 6',
        fretRange: [0, 7],
        defaultTone: 'overdrive',
        recommendedBpm: 84,
        fretboardDots: [
          { stringNumber: 6, fret: 0, finger: 'O', label: '0' },
          { stringNumber: 6, fret: 3, finger: '1', label: '3', accent: true },
          { stringNumber: 6, fret: 5, finger: '3', label: '5', accent: true },
          { stringNumber: 6, fret: 6, finger: '4', label: '6' },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 6, fret: 0 }], stroke: '↓' },
          { beatIndex: 1, notes: [{ stringNumber: 6, fret: 3 }], stroke: '↓' },
          { beatIndex: 2, notes: [{ stringNumber: 6, fret: 5 }], stroke: '↓' },
          { beatIndex: 4, notes: [{ stringNumber: 6, fret: 0 }], stroke: '↓' },
          { beatIndex: 5, notes: [{ stringNumber: 6, fret: 3 }], stroke: '↓' },
          { beatIndex: 6, notes: [{ stringNumber: 6, fret: 6 }], stroke: '↓' },
          { beatIndex: 7, notes: [{ stringNumber: 6, fret: 5 }], stroke: '↓' },
        ],
        checklist: [
          { id: 'l3-s3-c1', text: 'Прослушали фразу и сыграли её по табулатуре без остановок' },
        ],
      },
    ],
  },
  {
    id: 'lesson-4-spider',
    number: '04',
    level: 2,
    levelName: 'Уровень 2 · Основы техники',
    title: 'Хроматическая разминка «Паук» и переменный штрих',
    subtitle: 'Развиваем беглость всех четырёх пальцев левой руки и синхронизацию с медиатором.',
    durationLabel: '12 мин',
    coverType: 'spider-diagram',
    coverAlt: 'Схема расстановки пальцев 1-2-3-4 по ладам грифа электрогитары',
    skills: ['Упражнение 1-2-3-4', 'Переменный штрих', 'Координация'],
    steps: [
      {
        id: 'l4-s1',
        title: 'Правило «один палец — один лад»',
        durationMinutes: 4,
        summary: 'Закрепляем за каждым из четырёх пальцев левой руки свой соседний лад.',
        instructions: [
          'Начнём с 5-го лада — там расстояния между порожками уже и удобнее для растяжки новичка.',
          'Указательный палец (1) ставится на 5-й лад, средний (2) — на 6-й, безымянный (3) — на 7-й, мизинец (4) — на 8-й.',
          'Не отрывайте предыдущие пальцы при движении вверх: оставляйте их прижатыми на струне для устойчивости.',
        ],
        tip: 'Если мизинец с трудом дотягивается до 8-го лада, слегка выведите локоть левой руки вперёд и опустите большой палец на центр тыльной стороны грифа.',
        visualType: 'spider-diagram',
        imageAlt: 'Схема упражнения «Паук» 1-2-3-4 по ладам 5-8',
        imageCaption: 'Каждый палец отвечает за свой лад и ставится близко к правому металлическому порожку.',
        audioExample: {
          src: LESSON_AUDIO.l4SpiderUp,
          title: 'Хроматический ход «Паук» 1–2–3–4 (лады 5–8)',
          description: 'Обратите внимание на ровные паузы между нотами и плавный переход с 6-й на 5-ю струну.',
          toneLabel: 'Clean',
          bpm: 72,
        },
        fretboardTitle: 'Упражнение 1-2-3-4 на 6-й струне (лады 5–8)',
        fretRange: [4, 9],
        defaultTone: 'clean',
        recommendedBpm: 72,
        fretboardDots: [
          { stringNumber: 6, fret: 5, finger: '1', label: '1', accent: true },
          { stringNumber: 6, fret: 6, finger: '2', label: '2' },
          { stringNumber: 6, fret: 7, finger: '3', label: '3' },
          { stringNumber: 6, fret: 8, finger: '4', label: '4', accent: true },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 6, fret: 5 }], stroke: '↓' },
          { beatIndex: 1, notes: [{ stringNumber: 6, fret: 6 }], stroke: '↑' },
          { beatIndex: 2, notes: [{ stringNumber: 6, fret: 7 }], stroke: '↓' },
          { beatIndex: 3, notes: [{ stringNumber: 6, fret: 8 }], stroke: '↑' },
          { beatIndex: 4, notes: [{ stringNumber: 5, fret: 5 }], stroke: '↓' },
          { beatIndex: 5, notes: [{ stringNumber: 5, fret: 6 }], stroke: '↑' },
          { beatIndex: 6, notes: [{ stringNumber: 5, fret: 7 }], stroke: '↓' },
          { beatIndex: 7, notes: [{ stringNumber: 5, fret: 8 }], stroke: '↑' },
        ],
        checklist: [
          { id: 'l4-s1-c1', text: 'Прошли пальцами 1–2–3–4 по 6-й и 5-й струнам без дребезга' },
          { id: 'l4-s1-c2', text: 'Проследили, чтобы пальцы оставались близко к струнам, не «улетая» вверх' },
        ],
      },
      {
        id: 'l4-s2',
        title: 'Переменный штрих (вниз — вверх)',
        durationMinutes: 4,
        summary: 'Чередование ударов медиатором вниз (↓) и вверх (↑) открывает путь к быстрым риффам и соло.',
        instructions: [
          'На каждый счёт метронома чередуйте направление: 1-й палец — удар вниз (↓), 2-й — вверх (↑), 3-й — вниз (↓), 4-й — вверх (↑).',
          'Старайтесь, чтобы удар вверх звучал так же уверенно и громко, как удар вниз.',
          'Держите темп медленным (68–76 уд/мин): главное — идеальная синхронизация левой и правой руки.',
        ],
        tip: 'Не спешите увеличивать темп, пока звук каждой из четырёх нот не станет идеально ровным и чистым.',
        visualType: 'pick-angle-diagram',
        imageAlt: 'Схема переменного штриха медиатором вниз и вверх',
        imageCaption: 'Короткое симметричное движение кисти вверх и вниз по дуге вокруг струны.',
        audioExample: {
          src: LESSON_AUDIO.l4AlternatePicking,
          title: 'Переменный штрих (↓ ↑ ↓ ↑) по 4-й и 3-й струнам',
          description: 'Слушайте одинаковую динамику ударов вниз и вверх — для практики можно замедлить до 0.75×.',
          toneLabel: 'Clean',
          bpm: 76,
        },
        fretboardTitle: 'Переменный штрих по 4-й и 3-й струнам',
        fretRange: [4, 9],
        defaultTone: 'clean',
        recommendedBpm: 76,
        fretboardDots: [
          { stringNumber: 4, fret: 5, finger: '1', label: '↓' },
          { stringNumber: 4, fret: 6, finger: '2', label: '↑' },
          { stringNumber: 4, fret: 7, finger: '3', label: '↓' },
          { stringNumber: 4, fret: 8, finger: '4', label: '↑' },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 4, fret: 5 }], stroke: '↓' },
          { beatIndex: 1, notes: [{ stringNumber: 4, fret: 6 }], stroke: '↑' },
          { beatIndex: 2, notes: [{ stringNumber: 4, fret: 7 }], stroke: '↓' },
          { beatIndex: 3, notes: [{ stringNumber: 4, fret: 8 }], stroke: '↑' },
          { beatIndex: 4, notes: [{ stringNumber: 3, fret: 5 }], stroke: '↓' },
          { beatIndex: 5, notes: [{ stringNumber: 3, fret: 6 }], stroke: '↑' },
          { beatIndex: 6, notes: [{ stringNumber: 3, fret: 7 }], stroke: '↓' },
          { beatIndex: 7, notes: [{ stringNumber: 3, fret: 8 }], stroke: '↑' },
        ],
        checklist: [
          { id: 'l4-s2-c1', text: 'Сыграли переменным штрихом (↓ ↑ ↓ ↑) с 6-й струны до 1-й под метроном' },
        ],
      },
      {
        id: 'l4-s3',
        title: 'Обратный ход 4–3–2–1',
        durationMinutes: 4,
        summary: 'Движение от мизинца к указательному пальцу учит контролировать снятие пальцев.',
        instructions: [
          'Поставьте сразу все четыре пальца на 1-ю струну (лады 5, 6, 7, 8).',
          'Играйте последовательность 8 — 7 — 6 — 5, поднимая пальцы строго по одному перед следующей нотой.',
          'Поднимитесь таким образом с 1-й струны обратно к 6-й.',
        ],
        tip: 'Делайте разминку «Паук» 3 минуты в начале каждой тренировки — уже через неделю пальцы станут значительно свободнее.',
        visualType: 'spider-diagram',
        imageAlt: 'Схема обратного хода упражнения «Паук» от мизинца к указательному пальцу',
        imageCaption: 'При обратном ходе мизинец открывает фразу, а остальные пальцы уже ждут на своих ладах.',
        audioExample: {
          src: LESSON_AUDIO.l4SpiderDown,
          title: 'Обратный хроматический ход 4–3–2–1 (лады 8–5)',
          description: 'Чёткое снятие пальцев по одному на 1-й и 2-й струнах без лишних призвуков.',
          toneLabel: 'Clean',
          bpm: 74,
        },
        fretboardTitle: 'Обратный ход 4-3-2-1 на 1-й и 2-й струнах',
        fretRange: [4, 9],
        defaultTone: 'clean',
        recommendedBpm: 74,
        fretboardDots: [
          { stringNumber: 1, fret: 8, finger: '4', label: '4', accent: true },
          { stringNumber: 1, fret: 7, finger: '3', label: '3' },
          { stringNumber: 1, fret: 6, finger: '2', label: '2' },
          { stringNumber: 1, fret: 5, finger: '1', label: '1', accent: true },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 1, fret: 8 }], stroke: '↓' },
          { beatIndex: 1, notes: [{ stringNumber: 1, fret: 7 }], stroke: '↑' },
          { beatIndex: 2, notes: [{ stringNumber: 1, fret: 6 }], stroke: '↓' },
          { beatIndex: 3, notes: [{ stringNumber: 1, fret: 5 }], stroke: '↑' },
          { beatIndex: 4, notes: [{ stringNumber: 2, fret: 8 }], stroke: '↓' },
          { beatIndex: 5, notes: [{ stringNumber: 2, fret: 7 }], stroke: '↑' },
          { beatIndex: 6, notes: [{ stringNumber: 2, fret: 6 }], stroke: '↓' },
          { beatIndex: 7, notes: [{ stringNumber: 2, fret: 5 }], stroke: '↑' },
        ],
        checklist: [
          { id: 'l4-s3-c1', text: 'Прошли обратный ход 8–7–6–5 на 1-й и 2-й струнах без потери ритма' },
        ],
      },
    ],
  },
  {
    id: 'lesson-5-power-chords',
    number: '05',
    level: 2,
    levelName: 'Уровень 2 · Рок-основа',
    title: 'Пауэр-аккорды (Power Chords) и Palm Muting',
    subtitle: 'Освоим квинтаккорды с перегрузом и главный рок-приём глушения струн ладонью.',
    durationLabel: '14 мин',
    coverType: 'power-chord-diagram',
    coverAlt: 'Схема постановки пауэр-аккорда и зоны глушения Palm Muting у бриджа',
    skills: ['E5 / G5 / A5', 'Palm Muting', 'Перегруз Overdrive'],
    steps: [
      {
        id: 'l5-s1',
        title: 'Форма пауэр-аккорда (квинтаккорда)',
        durationMinutes: 5,
        summary: 'Пауэр-аккорд состоит всего из двух-трёх нот, но на электрогитаре с перегрузом звучит максимально мощно.',
        instructions: [
          'Для аккорда G5 поставьте указательный палец (1) на 6-ю струну, 3-й лад.',
          'Безымянный палец (3) поставьте на 5-ю струну, 5-й лад (через один лад и на струну ниже).',
          'Слегка положите нижнюю часть указательного пальца на 4-ю, 3-ю, 2-ю и 1-ю струны — так они будут заглушены и не создадут лишнего шума.',
        ],
        tip: 'Форма пауэр-аккорда одинакова на всём грифе! Передвиньте ту же самую аппликатуру на 5-й лад — и получите аккорд A5.',
        visualType: 'power-chord-diagram',
        imageAlt: 'Схема аппликатуры пауэр-аккорда G5 и правильного глушения лишних струн',
        imageCaption: 'Указательный палец зажимает басовую ноту и одновременно мягко глушит тонкие струны.',
        audioExample: {
          src: LESSON_AUDIO.l5PowerChords,
          title: 'Звучание пауэр-аккордов G5 → A5 → E5',
          description: 'Плотный квинтаккорд с перегрузом: звучат только басовые струны, тонкие надёжно заглушены.',
          toneLabel: 'Overdrive',
          bpm: 92,
        },
        fretboardTitle: 'Пауэр-аккорд G5 (6-я: 3 лад, 5-я: 5 лад, 4-я: 5 лад)',
        fretRange: [1, 8],
        defaultTone: 'overdrive',
        recommendedBpm: 92,
        fretboardDots: [
          { stringNumber: 6, fret: 3, finger: '1', label: 'G', accent: true },
          { stringNumber: 5, fret: 5, finger: '3', label: 'D', accent: true },
          { stringNumber: 4, fret: 5, finger: '4', label: 'G' },
          { stringNumber: 3, fret: 0, finger: 'X' },
          { stringNumber: 2, fret: 0, finger: 'X' },
          { stringNumber: 1, fret: 0, finger: 'X' },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 6, fret: 3 }, { stringNumber: 5, fret: 5 }], stroke: '↓' },
          { beatIndex: 2, notes: [{ stringNumber: 6, fret: 5 }, { stringNumber: 5, fret: 7 }], stroke: '↓' },
          { beatIndex: 4, notes: [{ stringNumber: 6, fret: 0 }, { stringNumber: 5, fret: 2 }], stroke: '↓' },
        ],
        checklist: [
          { id: 'l5-s1-c1', text: 'Собрали чистый аккорд G5 (3–5) без звучания тонких струн' },
          { id: 'l5-s1-c2', text: 'Плавно передвинули форму в A5 (5–7) и обратно в E5 (0–2)' },
        ],
      },
      {
        id: 'l5-s2',
        title: 'Приём Palm Muting (глушение у бриджа)',
        durationMinutes: 4,
        summary: 'Palm Muting даёт плотный, собранный «качающий» звук в рок-риффах.',
        instructions: [
          'Опустите ребро правой ладони точно на металлические сёдла бриджа, где струны начинаются.',
          'Сыграйте удары вниз по аккорду E5 (6-я открытая + 5-я на 2-м ладу): звук должен стать коротким, глухим и упругим, но нота всё ещё читается.',
          'Если нота полностью пропала — сдвиньте ладонь на 3–5 мм правее, ближе к самому краю бриджа.',
        ],
        tip: 'Чередование глушёных (PM) и открытых акцентированных ударов — секрет динамичного рок-грува.',
        visualType: 'power-chord-diagram',
        imageAlt: 'Схема положения ребра правой ладони в зоне бриджа для Palm Muting',
        imageCaption: 'Оптимальная точка глушения — точно на стыке сёдел бриджа и струн.',
        audioExample: {
          src: LESSON_AUDIO.l5PalmMuting,
          title: 'Контраст Palm Muting и открытых акцентов (E5 / G5)',
          description: 'Услышьте разницу между короткими глушёными ударами (PM) и ярким открытым акцентом.',
          toneLabel: 'Overdrive',
          bpm: 96,
        },
        fretboardTitle: 'Аккорд E5 с глушением Palm Muting (PM)',
        fretRange: [0, 5],
        defaultTone: 'overdrive',
        recommendedBpm: 96,
        fretboardDots: [
          { stringNumber: 6, fret: 0, finger: 'O', label: 'E', accent: true },
          { stringNumber: 5, fret: 2, finger: '1', label: 'B', accent: true },
          { stringNumber: 4, fret: 0, finger: 'X' },
          { stringNumber: 3, fret: 0, finger: 'X' },
          { stringNumber: 2, fret: 0, finger: 'X' },
          { stringNumber: 1, fret: 0, finger: 'X' },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 6, fret: 0 }, { stringNumber: 5, fret: 2 }], stroke: '↓', palmMute: true },
          { beatIndex: 1, notes: [{ stringNumber: 6, fret: 0 }, { stringNumber: 5, fret: 2 }], stroke: '↓', palmMute: true },
          { beatIndex: 2, notes: [{ stringNumber: 6, fret: 0 }, { stringNumber: 5, fret: 2 }], stroke: '↓' },
          { beatIndex: 4, notes: [{ stringNumber: 6, fret: 0 }, { stringNumber: 5, fret: 2 }], stroke: '↓', palmMute: true },
          { beatIndex: 5, notes: [{ stringNumber: 6, fret: 0 }, { stringNumber: 5, fret: 2 }], stroke: '↓', palmMute: true },
          { beatIndex: 6, notes: [{ stringNumber: 6, fret: 3 }, { stringNumber: 5, fret: 5 }], stroke: '↓' },
        ],
        checklist: [
          { id: 'l5-s2-c1', text: 'Нашли точку у бриджа, где слышна плотная нота с мягким глушением' },
          { id: 'l5-s2-c2', text: 'Сыграли рисунок: два глушёных удара + один открытый акцент' },
        ],
      },
      {
        id: 'l5-s3',
        title: 'Практическое задание: первый рок-рифф (E5 — G5 — A5)',
        durationMinutes: 5,
        summary: 'Соединяем три пауэр-аккорда в полноценную рок-последовательность с перегрузом.',
        instructions: [
          'Прослушайте рифф в плеере ниже на темпе 96 уд/мин (режим Overdrive).',
          'Сыграйте связку: E5 (дважды) → G5 (дважды) → A5 (дважды) → G5 → E5.',
          'Старайтесь двигать всю кисть целиком при переходе с 3-го лада на 5-й, сохраняя расстояние между пальцами.',
        ],
        tip: 'Смотрите взглядом на нужный лад заранее — за долю секунды до того, как сдвинуть туда руку.',
        visualType: 'power-chord-diagram',
        imageAlt: 'Схема переходов рок-риффа по пауэр-аккордам E5, G5 и A5',
        imageCaption: 'Перенос одной и той же формы квинтаккорда вдоль 6-й и 5-й струн.',
        audioExample: {
          src: LESSON_AUDIO.l5RockRiff,
          title: 'Полный рок-рифф E5 → G5 → A5 → G5 → E5',
          description: 'Два слитных круга упражнения с перегрузом — включите «Повтор», чтобы играть поверх примера.',
          toneLabel: 'Overdrive',
          bpm: 96,
        },
        fretboardTitle: 'Рок-рифф: E5 → G5 → A5 → G5',
        fretRange: [0, 8],
        defaultTone: 'overdrive',
        recommendedBpm: 96,
        fretboardDots: [
          { stringNumber: 6, fret: 0, finger: 'O', label: 'E5' },
          { stringNumber: 5, fret: 2, finger: '1', label: '2' },
          { stringNumber: 6, fret: 3, finger: '1', label: 'G5', accent: true },
          { stringNumber: 5, fret: 5, finger: '3', label: '5', accent: true },
          { stringNumber: 6, fret: 5, finger: '1', label: 'A5' },
          { stringNumber: 5, fret: 7, finger: '3', label: '7' },
        ],
        tabSequence: [
          { beatIndex: 0, notes: [{ stringNumber: 6, fret: 0 }, { stringNumber: 5, fret: 2 }], stroke: '↓', palmMute: true },
          { beatIndex: 1, notes: [{ stringNumber: 6, fret: 0 }, { stringNumber: 5, fret: 2 }], stroke: '↓' },
          { beatIndex: 2, notes: [{ stringNumber: 6, fret: 3 }, { stringNumber: 5, fret: 5 }], stroke: '↓' },
          { beatIndex: 3, notes: [{ stringNumber: 6, fret: 3 }, { stringNumber: 5, fret: 5 }], stroke: '↓' },
          { beatIndex: 4, notes: [{ stringNumber: 6, fret: 5 }, { stringNumber: 5, fret: 7 }], stroke: '↓' },
          { beatIndex: 5, notes: [{ stringNumber: 6, fret: 5 }, { stringNumber: 5, fret: 7 }], stroke: '↓' },
          { beatIndex: 6, notes: [{ stringNumber: 6, fret: 3 }, { stringNumber: 5, fret: 5 }], stroke: '↓' },
          { beatIndex: 7, notes: [{ stringNumber: 6, fret: 0 }, { stringNumber: 5, fret: 2 }], stroke: '↓' },
        ],
        checklist: [
          { id: 'l5-s3-c1', text: 'Сыграли весь круг риффа E5 — G5 — A5 — G5 — E5 два раза подряд' },
        ],
        quiz: {
          question: 'Куда нужно положить ребро правой ладони для приёма Palm Muting?',
          options: [
            'Прямо над 12-м ладом грифа',
            'На сёдла бриджа в месте опоры струн',
            'На ручки громкости корпуса',
          ],
          correctIndex: 1,
          explanation: 'Правильно! Лёгкое касание струн у самых сёдел бриджа даёт плотный и контролируемый звук.',
        },
      },
    ],
  },
  {
    id: 'lesson-6-open-chords',
    number: '06',
    level: 3,
    levelName: 'Уровень 3 · Ритм и аккорды',
    title: 'Открытые аккорды (Em, Am, C, D) и базовый бой',
    subtitle: 'Выучим главную четвёрку аккордов для аккомпанемента и сыграем первый ровный бой.',
    durationLabel: '15 мин',
    coverType: 'photo',
    coverImage: LESSON_IMAGES.openChords,
    coverAlt: 'Гитарист играет открытый аккорд на электрогитаре в светлой комнате с усилителем',
    skills: ['Аккорды Em / Am / C / D', 'Смена аккордов', 'Бой и ритм'],
    steps: [
      {
        id: 'l6-s1',
        title: 'Самые простые аккорды — Ми минор (Em) и Ля минор (Am)',
        durationMinutes: 5,
        summary: 'Начнём с двух выразительных минорных аккордов, которые звучат богато на чистом канале.',
        instructions: [
          'Аккорд Em: средний палец (2) на 5-ю струну 2-го лада, безымянный (3) на 4-ю струну 2-го лада. Звучат все 6 струн.',
          'Аккорд Am: перенесите эту пару пальцев на одну струну вниз (4-я и 3-я струны, 2-й лад) и добавьте указательный (1) на 2-ю струну 1-го лада. Играйте с 5-й струны.',
          'Проверьте каждую струну по очереди (арпеджио): все открытые струны должны звенеть чисто.',
        ],
        tip: 'Держите пальцы левой руки «домиком» — строго вертикально к накладке, чтобы не задевать соседние открытые струны.',
        visualType: 'photo',
        imageSrc: LESSON_IMAGES.openChords,
        imageAlt: 'Открытый аккорд на чистом звуке электрогитары',
        imageCaption: 'На электрогитаре мягкое касание медиатором раскрывает прозрачное звучание аккордов.',
        audioExample: {
          src: LESSON_AUDIO.l6EmAmChords,
          title: 'Открытые минорные аккорды Em и Am',
          description: 'Прослушайте прозрачное звучание всех струн в аккордах Em и Am и плавную смену между ними.',
          toneLabel: 'Clean',
          bpm: 76,
        },
        fretboardTitle: 'Аппликатура аккорда Am (Ля минор)',
        fretRange: [0, 5],
        defaultTone: 'clean',
        recommendedBpm: 76,
        fretboardDots: [
          { stringNumber: 6, fret: 0, finger: 'X' },
          { stringNumber: 5, fret: 0, finger: 'O', label: 'A' },
          { stringNumber: 4, fret: 2, finger: '2', label: 'E', accent: true },
          { stringNumber: 3, fret: 2, finger: '3', label: 'A', accent: true },
          { stringNumber: 2, fret: 1, finger: '1', label: 'C', accent: true },
          { stringNumber: 1, fret: 0, finger: 'O', label: 'E' },
        ],
        tabSequence: [
          {
            beatIndex: 0,
            notes: [
              { stringNumber: 6, fret: 0 },
              { stringNumber: 5, fret: 2 },
              { stringNumber: 4, fret: 2 },
              { stringNumber: 3, fret: 0 },
              { stringNumber: 2, fret: 0 },
              { stringNumber: 1, fret: 0 },
            ],
            stroke: '↓',
          },
          {
            beatIndex: 4,
            notes: [
              { stringNumber: 5, fret: 0 },
              { stringNumber: 4, fret: 2 },
              { stringNumber: 3, fret: 2 },
              { stringNumber: 2, fret: 1 },
              { stringNumber: 1, fret: 0 },
            ],
            stroke: '↓',
          },
        ],
        checklist: [
          { id: 'l6-s1-c1', text: 'Проверили чистоту каждой струны в аккордах Em и Am' },
          { id: 'l6-s1-c2', text: 'Сделали 10 плавных переходов Em ↔ Am без остановки' },
        ],
      },
      {
        id: 'l6-s2',
        title: 'Мажорные аккорды C и D с опорой на общий палец',
        durationMinutes: 5,
        summary: 'Переход из Am в C требует переместить всего один палец — идеальный приём для быстрой смены аккордов.',
        instructions: [
          'Из позиции Am просто переставьте безымянный палец (3) с 3-й струны на 5-ю струну 3-го лада — вы получили аккорд До мажор (C)!',
          'Указательный и средний пальцы при переходе Am → C вообще не отрываются от грифа.',
          'Для аккорда D (Ре мажор) зажмите 3-ю струну (2-й лад, палец 1), 1-ю струну (2-й лад, палец 2) и 2-ю струну (3-й лад, палец 3). Играйте с 4-й струны.',
        ],
        tip: 'Использование «опорных пальцев» ускоряет смену аккордов в несколько раз.',
        visualType: 'strumming-diagram',
        imageAlt: 'Схема базового ритмического боя на 4 доли',
        imageCaption: 'Правая рука постоянно двигается как маятник в ритме, даже когда не касается струн.',
        audioExample: {
          src: LESSON_AUDIO.l6CDChords,
          title: 'Открытые мажорные аккорды C и D',
          description: 'Сравните чистоту звучания аккордов До мажор (от 5-й струны) и Ре мажор (от 4-й струны).',
          toneLabel: 'Clean',
          bpm: 80,
        },
        fretboardTitle: 'Аппликатура аккорда C (До мажор)',
        fretRange: [0, 5],
        defaultTone: 'clean',
        recommendedBpm: 80,
        fretboardDots: [
          { stringNumber: 6, fret: 0, finger: 'X' },
          { stringNumber: 5, fret: 3, finger: '3', label: 'C', accent: true },
          { stringNumber: 4, fret: 2, finger: '2', label: 'E', accent: true },
          { stringNumber: 3, fret: 0, finger: 'O', label: 'G' },
          { stringNumber: 2, fret: 1, finger: '1', label: 'C', accent: true },
          { stringNumber: 1, fret: 0, finger: 'O', label: 'E' },
        ],
        tabSequence: [
          {
            beatIndex: 0,
            notes: [
              { stringNumber: 5, fret: 3 },
              { stringNumber: 4, fret: 2 },
              { stringNumber: 3, fret: 0 },
              { stringNumber: 2, fret: 1 },
              { stringNumber: 1, fret: 0 },
            ],
            stroke: '↓',
          },
          {
            beatIndex: 4,
            notes: [
              { stringNumber: 4, fret: 0 },
              { stringNumber: 3, fret: 2 },
              { stringNumber: 2, fret: 3 },
              { stringNumber: 1, fret: 2 },
            ],
            stroke: '↓',
          },
        ],
        checklist: [
          { id: 'l6-s2-c1', text: 'Отработали переход Am → C, оставляя 1-й и 2-й пальцы на месте' },
          { id: 'l6-s2-c2', text: 'Собрали чистый аккорд D, играя только по нижним четырём струнам' },
        ],
      },
      {
        id: 'l6-s3',
        title: 'Финальное задание: квадрат Em — C — Am — D боем',
        durationMinutes: 5,
        summary: 'Собираем всё изученное: ритм, ровную смену аккордов и свободное движение правой руки.',
        instructions: [
          'Включите метроном на 78 уд/мин и держите движение правой кисти вниз-вверх как ровный маятник.',
          'Сыграйте базовый бой: ↓  (пауза)  ↓ ↑  (пауза)  ↑ ↓ ↑ на каждый аккорд.',
          'Пройдите последовательность Em → C → Am → D два полных круга без остановки правой руки.',
        ],
        tip: 'Если левая рука чуть опаздывает на смену аккорда, не останавливайте правую руку — ритм важнее идеальной паузы!',
        visualType: 'strumming-diagram',
        imageAlt: 'Схема маятникового боя для финального аккордового квадрата',
        imageCaption: 'Уверенная работа правой руки — фундамент любой ритм-гитары.',
        audioExample: {
          src: LESSON_AUDIO.l6FinalProgression,
          title: 'Финальный квадрат Em → C → Am → D базовым боем',
          description: 'Эталонное исполнение ритмического рисунка ↓ — ↓↑ — ↑↓↑ на чистом канале.',
          toneLabel: 'Clean',
          bpm: 78,
        },
        fretboardTitle: 'Финальная прогрессия: Em → C → Am → D',
        fretRange: [0, 5],
        defaultTone: 'clean',
        recommendedBpm: 78,
        fretboardDots: [
          { stringNumber: 6, fret: 0, finger: 'O', label: 'Em' },
          { stringNumber: 5, fret: 2, finger: '2', label: '2', accent: true },
          { stringNumber: 4, fret: 2, finger: '3', label: '2', accent: true },
          { stringNumber: 3, fret: 0, finger: 'O', label: '0' },
          { stringNumber: 2, fret: 0, finger: 'O', label: '0' },
          { stringNumber: 1, fret: 0, finger: 'O', label: '0' },
        ],
        tabSequence: [
          {
            beatIndex: 0,
            notes: [
              { stringNumber: 6, fret: 0 },
              { stringNumber: 5, fret: 2 },
              { stringNumber: 4, fret: 2 },
              { stringNumber: 3, fret: 0 },
              { stringNumber: 2, fret: 0 },
            ],
            stroke: '↓',
          },
          {
            beatIndex: 2,
            notes: [
              { stringNumber: 5, fret: 3 },
              { stringNumber: 4, fret: 2 },
              { stringNumber: 3, fret: 0 },
              { stringNumber: 2, fret: 1 },
              { stringNumber: 1, fret: 0 },
            ],
            stroke: '↓',
          },
          {
            beatIndex: 4,
            notes: [
              { stringNumber: 5, fret: 0 },
              { stringNumber: 4, fret: 2 },
              { stringNumber: 3, fret: 2 },
              { stringNumber: 2, fret: 1 },
              { stringNumber: 1, fret: 0 },
            ],
            stroke: '↓',
          },
          {
            beatIndex: 6,
            notes: [
              { stringNumber: 4, fret: 0 },
              { stringNumber: 3, fret: 2 },
              { stringNumber: 2, fret: 3 },
              { stringNumber: 1, fret: 2 },
            ],
            stroke: '↓',
          },
        ],
        checklist: [
          { id: 'l6-s3-c1', text: 'Сыграли последовательность Em → C → Am → D два полных круга под метроном' },
        ],
      },
    ],
  },
];

export interface TrainerPreset {
  id: string;
  category: 'open' | 'power' | 'scale';
  name: string;
  subtitle: string;
  description: string;
  defaultTone: AmpTone;
  fretRange: [number, number];
  dots: FretDot[];
}

export const TRAINER_PRESETS: TrainerPreset[] = [
  {
    id: 'em',
    category: 'open',
    name: 'Em (Ми минор)',
    subtitle: 'Открытый аккорд · 6 струн',
    description: 'Самый доступный минорный аккорд для новичков. Зажимаются только 5-я и 4-я струны на 2-м ладу.',
    defaultTone: 'clean',
    fretRange: [0, 5],
    dots: [
      { stringNumber: 6, fret: 0, finger: 'O', label: 'E' },
      { stringNumber: 5, fret: 2, finger: '2', label: 'B', accent: true },
      { stringNumber: 4, fret: 2, finger: '3', label: 'E', accent: true },
      { stringNumber: 3, fret: 0, finger: 'O', label: 'G' },
      { stringNumber: 2, fret: 0, finger: 'O', label: 'B' },
      { stringNumber: 1, fret: 0, finger: 'O', label: 'E' },
    ],
  },
  {
    id: 'am',
    category: 'open',
    name: 'Am (Ля минор)',
    subtitle: 'Открытый аккорд · с 5-й струны',
    description: 'Базовый минорный аккорд для большинства песен. Шестая струна глушится (X).',
    defaultTone: 'clean',
    fretRange: [0, 5],
    dots: [
      { stringNumber: 6, fret: 0, finger: 'X' },
      { stringNumber: 5, fret: 0, finger: 'O', label: 'A' },
      { stringNumber: 4, fret: 2, finger: '2', label: 'E', accent: true },
      { stringNumber: 3, fret: 2, finger: '3', label: 'A', accent: true },
      { stringNumber: 2, fret: 1, finger: '1', label: 'C', accent: true },
      { stringNumber: 1, fret: 0, finger: 'O', label: 'E' },
    ],
  },
  {
    id: 'c',
    category: 'open',
    name: 'C (До мажор)',
    subtitle: 'Открытый аккорд · с 5-й струны',
    description: 'Яркий открытый мажорный аккорд. Ставьте пальцы дугой, чтобы 1-я и 3-я струны звучали свободно.',
    defaultTone: 'clean',
    fretRange: [0, 5],
    dots: [
      { stringNumber: 6, fret: 0, finger: 'X' },
      { stringNumber: 5, fret: 3, finger: '3', label: 'C', accent: true },
      { stringNumber: 4, fret: 2, finger: '2', label: 'E', accent: true },
      { stringNumber: 3, fret: 0, finger: 'O', label: 'G' },
      { stringNumber: 2, fret: 1, finger: '1', label: 'C', accent: true },
      { stringNumber: 1, fret: 0, finger: 'O', label: 'E' },
    ],
  },
  {
    id: 'd',
    category: 'open',
    name: 'D (Ре мажор)',
    subtitle: 'Открытый аккорд · с 4-й струны',
    description: 'Звонкий мажорный аккорд на верхних четырёх струнах. 6-я и 5-я струны не играются.',
    defaultTone: 'clean',
    fretRange: [0, 5],
    dots: [
      { stringNumber: 6, fret: 0, finger: 'X' },
      { stringNumber: 5, fret: 0, finger: 'X' },
      { stringNumber: 4, fret: 0, finger: 'O', label: 'D' },
      { stringNumber: 3, fret: 2, finger: '1', label: 'A', accent: true },
      { stringNumber: 2, fret: 3, finger: '3', label: 'D', accent: true },
      { stringNumber: 1, fret: 2, finger: '2', label: 'F#', accent: true },
    ],
  },
  {
    id: 'e5',
    category: 'power',
    name: 'E5 (Пауэр-аккорд)',
    subtitle: 'Квинтаккорд · Overdrive',
    description: 'Классический рок-аккорд на открытой 6-й струне. Идеален для отработки Palm Muting.',
    defaultTone: 'overdrive',
    fretRange: [0, 6],
    dots: [
      { stringNumber: 6, fret: 0, finger: 'O', label: 'E', accent: true },
      { stringNumber: 5, fret: 2, finger: '1', label: 'B', accent: true },
      { stringNumber: 4, fret: 2, finger: '3', label: 'E' },
      { stringNumber: 3, fret: 0, finger: 'X' },
      { stringNumber: 2, fret: 0, finger: 'X' },
      { stringNumber: 1, fret: 0, finger: 'X' },
    ],
  },
  {
    id: 'g5',
    category: 'power',
    name: 'G5 (Пауэр-аккорд)',
    subtitle: 'Квинтаккорд · 3-й лад',
    description: 'Подвижная форма квинтаккорда от 6-й струны. Указательный палец глушит тонкие струны.',
    defaultTone: 'overdrive',
    fretRange: [1, 7],
    dots: [
      { stringNumber: 6, fret: 3, finger: '1', label: 'G', accent: true },
      { stringNumber: 5, fret: 5, finger: '3', label: 'D', accent: true },
      { stringNumber: 4, fret: 5, finger: '4', label: 'G' },
      { stringNumber: 3, fret: 0, finger: 'X' },
      { stringNumber: 2, fret: 0, finger: 'X' },
      { stringNumber: 1, fret: 0, finger: 'X' },
    ],
  },
  {
    id: 'a5',
    category: 'power',
    name: 'A5 (Пауэр-аккорд)',
    subtitle: 'Квинтаккорд · 5-й лад',
    description: 'Та же форма пауэр-аккорда на 5-м ладу. Основа сотен гитарных риффов.',
    defaultTone: 'overdrive',
    fretRange: [3, 9],
    dots: [
      { stringNumber: 6, fret: 5, finger: '1', label: 'A', accent: true },
      { stringNumber: 5, fret: 7, finger: '3', label: 'E', accent: true },
      { stringNumber: 4, fret: 7, finger: '4', label: 'A' },
      { stringNumber: 3, fret: 0, finger: 'X' },
      { stringNumber: 2, fret: 0, finger: 'X' },
      { stringNumber: 1, fret: 0, finger: 'X' },
    ],
  },
  {
    id: 'am-pentatonic',
    category: 'scale',
    name: 'Пентатоника Ля минор (Бокс 1)',
    subtitle: 'Гамма для первых соло · лады 5–8',
    description: 'Самая популярная гитарная гамма для рока и блюза. Нажимайте на точки, чтобы послушать звучание нот.',
    defaultTone: 'overdrive',
    fretRange: [4, 9],
    dots: [
      { stringNumber: 6, fret: 5, finger: '1', label: 'A', accent: true },
      { stringNumber: 6, fret: 8, finger: '4', label: 'C' },
      { stringNumber: 5, fret: 5, finger: '1', label: 'D' },
      { stringNumber: 5, fret: 7, finger: '3', label: 'E' },
      { stringNumber: 4, fret: 5, finger: '1', label: 'G' },
      { stringNumber: 4, fret: 7, finger: '3', label: 'A', accent: true },
      { stringNumber: 3, fret: 5, finger: '1', label: 'C' },
      { stringNumber: 3, fret: 7, finger: '3', label: 'D' },
      { stringNumber: 2, fret: 5, finger: '1', label: 'E' },
      { stringNumber: 2, fret: 8, finger: '4', label: 'G' },
      { stringNumber: 1, fret: 5, finger: '1', label: 'A', accent: true },
      { stringNumber: 1, fret: 8, finger: '4', label: 'C' },
    ],
  },
];
