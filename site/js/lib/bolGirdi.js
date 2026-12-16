// Bol okuma ve dinleme: 12 aylık programlarda her haftanın 4 oturumu (2 okuma, 2 dinleme).
// Her oturumun kaynağı bellidir; öğrenci "ne okusam, ne dinlesem" diye aramaz. Seçim deterministiktir:
// aynı seviyedeki haftalar kaynak listesini sırayla kullanır. Dış kaynaklar ücretsizdir ve yalnız
// bağlantı verilir; siteye kopyalanmaz (ADR-0003, ADR-0017).

import { haftaSeviyesi } from './phrasalHafta.js';

/** Sitedeki uzun okuma metinleri (okuma.json içinde uzun:true). [id, başlık] */
export const UZUN_METINLER = {
  A1: [
    ['a1-uzun-blue-door', 'The Blue Door'],
    ['a1-uzun-lost-phone', 'The Phone on the Bus'],
    ['a1-uzun-market-day', 'Soup for Six'],
    ['a1-uzun-island-week', 'One Week on a Small Island'],
  ],
  A2: [
    ['a2-uzun-night-train', 'The Wrong Night Train'],
    ['a2-uzun-garden-roof', 'The Garden on the Roof'],
    ['a2-uzun-first-marathon', 'The Last Runner'],
    ['a2-uzun-letter-bottle', 'A Message from Far Away'],
    ['a2-uzun-cooking-class', 'Tuesday Cooking Class'],
    ['a2-uzun-bee-hotel', 'How to Build a Hotel for Bees'],
  ],
  B1: [
    ['b1-uzun-night-shift', 'Night Shift at the Lost Property Office'],
    ['b1-uzun-coffee-sleep', 'What Caffeine Really Does to Your Day'],
    ['b1-uzun-bookshop-robot', 'The Machine That Recommended Books'],
    ['b1-uzun-tea-war', 'How a Cup of Tea Travelled the World'],
    ['b1-uzun-neighbour-violin', 'The Violin Next Door'],
    ['b1-uzun-forgetting-names', 'Why Studying Harder Is Not Always Studying Better'],
    ['b1-uzun-desert-library', 'The Baker Who Couldn’t Taste'],
    ['b1-uzun-slow-mail', 'A Month Without a Map'],
  ],
  B2: [
    ['b2-uzun-lighthouse-keeper', 'The Keeper Who Wrote Everything Down'],
    ['b2-uzun-shipping-container', 'The Box That Shrank the World'],
    ['b2-uzun-interpreter', 'The Pause Before the Sentence'],
    ['b2-uzun-night-sky', 'Why We Need to Feel Small'],
    ['b2-uzun-restaurant-critic', 'Four and a Half Stars'],
    ['b2-uzun-river-person', 'Giving a River Its Curves Back'],
    ['b2-uzun-chess-machine', 'The Turk, the Machine and the Man Inside'],
    ['b2-uzun-second-language-father', 'My Father’s Other Voice'],
    ['b2-uzun-empty-seats', 'The Holes in the Aeroplanes'],
  ],
  C1: [
    ['c1-uzun-maintenance', 'In Defence of the People Who Keep Things Working'],
    ['c1-uzun-apology-village', 'The Cartographer’s Mistake'],
    ['c1-uzun-statistics-risk', 'How Not to Be Frightened by a Percentage'],
    ['c1-uzun-silence-john', 'Four Minutes and Thirty-Three Seconds'],
    ['c1-uzun-potato-history', 'The Vegetable That Nobody Wanted'],
    ['c1-uzun-remote-village-doctor', 'The Checklist and the Surgeon’s Pride'],
    ['c1-uzun-second-hand-words', 'The Afterlife of Mistakes'],
    ['c1-uzun-museum-guard', 'Room Nineteen'],
    ['c1-uzun-tragedy-commons', 'What the Fishermen Knew'],
  ],
};

const VOA = 'https://learningenglish.voanews.com';
const BBC = 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english/ep-';
const TED = 'https://www.ted.com/talks/';

/** VOA American Stories: sadeleştirilmiş öyküler, ses + tam metin. */
export const VOA_A2 = [
  ['american-stories-chicken-little/6947104', 'Chicken Little'],
  ['american-stories-how-the-animals-lost-their-tails-by-carl-sandburg/6956466', 'How the Animals Lost Their Tails (Carl Sandburg)'],
  ['paul-bunyan-american-folk-tale/4307240', 'Paul Bunyan (halk öyküsü)'],
  ['pecos-bill-an-american-folk-tale/4773695', 'Pecos Bill (halk öyküsü)'],
  ['the-gift-of-the-magi-o-henry/4076022', 'The Gift of the Magi (O. Henry)'],
  ['two-thanksgiving-day-gentlemen-by-o-henry/4656560', 'Two Thanksgiving Day Gentlemen (O. Henry)'],
  ['the-romance-of-a-busy-broker-by-o-henry/3919548', 'The Romance of a Busy Broker (O. Henry)'],
  ['mammon-and-the-archer-by-o-henry/4480405', 'Mammon and the Archer (O. Henry)'],
  ['lady-in-black-eleanor-porter/2770828', 'The Lady in Black (Eleanor H. Porter)'],
  ['the-boy-on-graves-end-road-caty-weaver/3568894', 'The Boy on Graves-End Road (Caty Weaver)'],
  ['celebrated-jumping-frog-calaveras-county-mark-twain/3160704', 'The Celebrated Jumping Frog of Calaveras County (Mark Twain)'],
  ['californians-tale-mark-twain-american-stories/3226113', 'The Californian’s Tale (Mark Twain)'],
];
export const VOA_B1 = [
  ['the-ransom-of-red-chief-by-o-henry/4656557', 'The Ransom of Red Chief (O. Henry)'],
  ['the-count-and-the-wedding-dress-o-henry/3919545', 'The Count and the Wedding Dress (O. Henry)'],
  ['transients-in-arcadia-by-o-henry/4480427', 'Transients in Arcadia (O. Henry)'],
  ['the-caliph-cupid-and-the-clock-by-o-henry/4480407', 'The Caliph, Cupid and the Clock (O. Henry)'],
  ['ellis-parker-butler-pigs-is-pigs/4190877', 'Pigs Is Pigs (Ellis Parker Butler)'],
  ['frank-stockton-the-lady-or-the-tiger/4190859', 'The Lady, or the Tiger? (Frank Stockton)'],
  ['kate-chopin-a-pair-of-silk-stockings/4190862', 'A Pair of Silk Stockings (Kate Chopin)'],
  ['a-white-heron-by-sarah-orne-jewett/4550854', 'A White Heron (Sarah Orne Jewett)'],
  ['to-build-a-fire-by-jack-london/4773627', 'To Build a Fire (Jack London)'],
  ['ambrose-bierce-the-boarded-window/4307313', 'The Boarded Window (Ambrose Bierce)'],
  ['the-tell-tale-heat-edgar-allan-poe/3538402', 'The Tell-Tale Heart (Edgar Allan Poe)'],
  ['the-legend-of-sleepy-hollow-washington-irving/3579369', 'The Legend of Sleepy Hollow (Washington Irving)'],
  ['cask-of-amontillado-edgar-allan-poe-american-stories/3249195', 'The Cask of Amontillado (Edgar Allan Poe)'],
];

/** BBC 6 Minute English: [yayın kodu, başlık]. B1 haftaları baştan alır, B2 haftaları 21. bölümden sürer. */
export const BBC_6DK = [
  ['200102', 'Why does seeing someone yawn make you yawn?'],
  ['191205', 'Why take a gap year?'],
  ['191212', 'Chatting to new people'],
  ['210610', 'Food superstitions'],
  ['210107', 'Comfort food'],
  ['210805', 'The history of swimming'],
  ['201119', 'Is punctuality important?'],
  ['191010', 'Can you tell when someone is lying?'],
  ['191003', 'Are you good at complaining?'],
  ['191107', 'Why do people like sad music?'],
  ['210719', 'How colour affects us'],
  ['210121', 'What makes a good story?'],
  ['201203', 'Why do we choose to text instead of talk?'],
  ['201126', 'Loneliness'],
  ['200611', 'The food delivery revolution'],
  ['201029', 'Walkman: the music player revolution'],
  ['191219', 'The calming power of nature'],
  ['200423', 'The power of crying'],
  ['200416', 'Are bucket lists always a good thing?'],
  ['190905', 'The future of food'],
  ['191031', 'Why’s it called ’mother tongue’?'],
  ['210114', 'For the love of foreign languages'],
  ['210923', 'I love my language!'],
  ['211118', 'Why we forget the things we learn'],
  ['210218', 'Singing in tune'],
  ['210624', 'Making old things last longer'],
  ['210617', 'Building rapport with others'],
  ['200521', 'The soothing power of books'],
  ['200910', 'Is there a future without bees?'],
  ['200903', 'How to talk about conspiracy theories'],
  ['201112', 'Could you be a victim of online fraud?'],
  ['200220', 'Could you give up fast fashion?'],
  ['200618', 'Is being thrifty a virtue?'],
  ['210715', 'Flexible working'],
  ['200806', 'No more bosses'],
  ['210211', 'Working for yourself'],
  ['190912', 'Is tourism harmful?'],
  ['201217', 'Are trees intelligent?'],
  ['211230', 'Do trees have memories?'],
  ['210311', 'What’s the key to happiness?'],
  ['210823', 'The fear of numbers'],
  ['200319', 'Meditation and the brain'],
  ['200206', 'Is it good to disagree?'],
  ['200213', 'How resilient are you?'],
  ['210603', 'The Rosetta Stone'],
  ['210401', 'Is English really English?'],
  ['200109', 'The decline of the apostrophe'],
  ['191121', 'Can robots care for us?'],
  ['210819', 'A future without doctors?'],
  ['211223', 'Algorithms'],
  ['210916', 'Robot artists'],
  ['211202', 'The Human Library: Life as an open book'],
];
const BBC_B2_BAS = 20;

/** TED konuşmaları: [adres, başlık, dakika]. İlk 15'i B2, kalanı C1 haftalarına gider. */
export const TED_KONUSMALARI = [
  ['celeste_headlee_10_ways_to_have_a_better_conversation', '10 ways to have a better conversation', 11],
  ['matt_cutts_try_something_new_for_30_days', 'Try something new for 30 days', 3],
  ['angela_lee_duckworth_grit_the_power_of_passion_and_perseverance', 'Grit: the power of passion and perseverance', 6],
  ['julian_treasure_how_to_speak_so_that_people_want_to_listen', 'How to speak so that people want to listen', 10],
  ['carol_dweck_the_power_of_believing_that_you_can_improve', 'The power of believing that you can improve', 10],
  ['tim_urban_inside_the_mind_of_a_master_procrastinator', 'Inside the mind of a master procrastinator', 14],
  ['robert_waldinger_what_makes_a_good_life_lessons_from_the_longest_study_on_happiness', 'What makes a good life?', 13],
  ['shawn_achor_the_happy_secret_to_better_work', 'The happy secret to better work', 12],
  ['daniel_levitin_how_to_stay_calm_when_you_know_you_ll_be_stressed', 'How to stay calm when you know you’ll be stressed', 12],
  ['guy_winch_why_we_all_need_to_practice_emotional_first_aid', 'Why we all need to practice emotional first aid', 17],
  ['sir_ken_robinson_do_schools_kill_creativity', 'Do schools kill creativity?', 19],
  ['chimamanda_ngozi_adichie_the_danger_of_a_single_story', 'The danger of a single story', 19],
  ['susan_cain_the_power_of_introverts', 'The power of introverts', 19],
  ['simon_sinek_how_great_leaders_inspire_action', 'How great leaders inspire action', 18],
  ['suzanne_simard_how_trees_talk_to_each_other', 'How trees talk to each other', 18],
  ['adam_grant_the_surprising_habits_of_original_thinkers', 'The surprising habits of original thinkers', 15],
  ['david_epstein_why_specializing_early_doesn_t_always_mean_career_success', 'Why specializing early doesn’t always mean career success', 14],
  ['margaret_heffernan_dare_to_disagree', 'Dare to disagree', 13],
  ['lera_boroditsky_how_language_shapes_the_way_we_think', 'How language shapes the way we think', 14],
  ['john_mcwhorter_txtng_is_killing_language_jk', 'Txtng is killing language. JK!!!', 14],
  ['elizabeth_loftus_how_reliable_is_your_memory', 'How reliable is your memory?', 17],
  ['joshua_foer_feats_of_memory_anyone_can_do', 'Feats of memory anyone can do', 20],
  ['kelly_mcgonigal_how_to_make_stress_your_friend', 'How to make stress your friend', 14],
  ['matt_walker_sleep_is_your_superpower', 'Sleep is your superpower', 19],
  ['hans_rosling_the_best_stats_you_ve_ever_seen', 'The best stats you’ve ever seen', 20],
  ['bill_gates_the_next_outbreak_we_re_not_ready', 'The next outbreak? We’re not ready', 8],
  ['david_christian_the_history_of_our_world_in_18_minutes', 'The history of our world in 18 minutes', 17],
  ['kathryn_schulz_on_being_wrong', 'On being wrong', 18],
  ['barry_schwartz_the_paradox_of_choice', 'The paradox of choice', 19],
  ['dan_ariely_are_we_in_control_of_our_own_decisions', 'Are we in control of our own decisions?', 17],
  ['dan_gilbert_the_surprising_science_of_happiness', 'The surprising science of happiness', 21],
  ['johann_hari_everything_you_think_you_know_about_addiction_is_wrong', 'Everything you think you know about addiction is wrong', 15],
  ['michael_sandel_why_we_shouldn_t_trust_markets_with_our_civic_life', 'Why we shouldn’t trust markets with our civic life', 14],
  ['sherry_turkle_connected_but_alone', 'Connected, but alone?', 20],
  ['elif_shafak_the_politics_of_fiction', 'The politics of fiction', 19],
  ['amy_cuddy_your_body_language_may_shape_who_you_are', 'Your body language may shape who you are', 21],
];
const TED_B2_OTURUM = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13], [14]];
const TED_C1_BAS = 15;

const SHERLOCK = [
  'A Scandal in Bohemia', 'The Red-Headed League', 'A Case of Identity', 'The Boscombe Valley Mystery',
  'The Five Orange Pips', 'The Man with the Twisted Lip', 'The Adventure of the Blue Carbuncle',
  'The Adventure of the Speckled Band', 'The Adventure of the Engineer’s Thumb',
  'The Adventure of the Noble Bachelor', 'The Adventure of the Beryl Coronet', 'The Adventure of the Copper Beeches',
];

const mod = (liste, i) => liste[((i % liste.length) + liste.length) % liste.length];

/** n haftaya m uzun metin eşit aralıkla dağıtılır; bu haftaya düşen metnin sırası ya da -1. */
export function uzunSirasi(i, n, m) {
  if (!n || !m) return -1;
  const once = Math.floor((i * m) / n);
  return Math.floor(((i + 1) * m) / n) > once ? once : -1;
}

const uzunOge = (seviye, k) => {
  const [id, ad] = UZUN_METINLER[seviye][k];
  return { ad: `Uzun metin: ${ad}`, url: `#okuma/${id}`, dis: false, not: 'Bir kez dur durak vermeden oku, sonra soruları çöz. Kalan sürede metni sesli dinleyerek ikinci kez oku.' };
};
const parcaOge = (seviye) => ({
  ad: `${seviye} listesinden okumadığın 3 parça`,
  url: `#okuma/${seviye}`,
  dis: false,
  not: 'Listede işaretsiz (okumadığın) ilk üç parçayı seç; arka arkaya, sözlüğe bakmadan oku.',
});
const voaOge = ([yol, ad], not) => ({ ad: `VOA öyküsü: ${ad}`, url: `${VOA}/a/${yol}.html`, dis: true, not });
const bbcOge = (i) => {
  const a = mod(BBC_6DK, i);
  const b = mod(BBC_6DK, i + 1);
  return {
    ad: `6 Minute English: ${a[1]}`,
    url: `${BBC}${a[0]}`,
    dis: true,
    ek: { ad: `6 Minute English: ${b[1]}`, url: `${BBC}${b[0]}` },
    not: 'İki bölüm. Her birini önce metne bakmadan dinle, sonra sayfadaki metinle (Transcript) bir kez daha dinle.',
  };
};
const tedOge = (siralar) => {
  const [a, b] = siralar.map((i) => mod(TED_KONUSMALARI, i));
  return {
    ad: `TED: ${a[1]} (${a[2]} dk)`,
    url: `${TED}${a[0]}`,
    dis: true,
    ...(b ? { ek: { ad: `TED: ${b[1]} (${b[2]} dk)`, url: `${TED}${b[0]}` } } : {}),
    not: 'Önce altyazısız izle. Sonra anlamadığın bölümleri İngilizce altyazıyla yeniden izle.',
  };
};

/** C1 kitap sırası: The Time Machine (8 oturum) → Dorian Gray (20) → Sherlock Holmes, son 5 öykü (5). */
function c1Kitap(sira) {
  const s = sira % 33;
  if (s < 8) {
    return {
      ad: `The Time Machine (H. G. Wells): ${s * 2 + 1}. ve ${s * 2 + 2}. bölüm${s === 7 ? ' + Epilogue' : ''}`,
      url: 'https://www.gutenberg.org/ebooks/35',
      dis: true,
      not: 'Sayfada “Read online” seçeneğini aç, bölüm başlığına git.',
    };
  }
  if (s < 28) {
    return {
      ad: `The Picture of Dorian Gray (Oscar Wilde): ${s - 7}. bölüm`,
      url: 'https://www.gutenberg.org/ebooks/174',
      dis: true,
      not: 'Sayfada “Read online” seçeneğini aç, bölüm başlığına git. 30 dakikada bitmezse kalanını atla; bir sonraki oturum sıradaki bölümden sürer.',
    };
  }
  return {
    ad: `Sherlock Holmes: ${SHERLOCK[s - 21]}`,
    url: 'https://www.gutenberg.org/ebooks/1661',
    dis: true,
    not: 'Sayfada “Read online” seçeneğini aç, öykünün adına git. 30 dakika oku.',
  };
}

/** C1 sesli kitap sırası: The Time Machine (13 oturum, 5. bölüm ikiye bölünür) → Dorian Gray. */
function c1SesliKitap(i) {
  if (i < 13) {
    const bolum = i < 4 ? `${i + 1}. bölüm` : i === 4 ? '5. bölümün ilk yarısı' : i === 5 ? '5. bölümün ikinci yarısı' : `${i}. bölüm`;
    return {
      ad: `Sesli kitap: The Time Machine, ${bolum}`,
      url: 'https://librivox.org/the-time-machine-version-2-by-h-g-wells/',
      dis: true,
      not: 'Bölüm kısaysa aynı bölümü ikinci kez, bu kez not alarak dinle.',
    };
  }
  return {
    ad: `Sesli kitap: The Picture of Dorian Gray, ${((i - 13) % 20) + 1}. bölüm`,
    url: 'https://librivox.org/the-picture-of-dorian-gray-1891-version-by-oscar-wilde/',
    dis: true,
    not: 'En çok 30 dakika dinle. Bölüm uzunsa kalanını bırak; okuma oturumlarında aynı kitabı okuyorsun.',
  };
}

/**
 * Haftanın bol okuma ve dinleme planı:
 * { seviye, okuma1, okuma2, dinleme1, dinleme2 } — her biri { ad, url, dis, not, ek? }.
 */
export function haftaBolGirdi({ harita, haftalarVeri, rehber, no }) {
  const haftalar = haftalarVeri?.haftalar || [];
  let seviye = haftaSeviyesi(harita, haftalar, rehber, no);
  if (!UZUN_METINLER[seviye]) seviye = seviye === 'C2' ? 'C1' : 'B1';
  const ayni = haftalar
    .map((h) => h.no)
    .sort((a, b) => a - b)
    .filter((x) => haftaSeviyesi(harita, haftalar, rehber, x) === seviye);
  const i = Math.max(0, ayni.indexOf(no));
  const n = Math.max(1, ayni.length);
  const m = Math.min(n, UZUN_METINLER[seviye].length);
  const k = uzunSirasi(i, n, m);
  const okuma1 = k >= 0 ? uzunOge(seviye, k) : parcaOge(seviye);

  if (seviye === 'A1') {
    const ders = (a) => `${((a - 1) % 52) + 1}. ve ${(a % 52) + 1}. ders`;
    const url = `${VOA}/p/5644.html`;
    const not = 'Listeden ders numarasını aç. Videoyu bir kez izle, sonra konuşmaları duraklatıp yüksek sesle tekrar et.';
    return {
      seviye,
      okuma1,
      okuma2: {
        ad: `Let’s Learn English 1: ${4 * i + 1}–${4 * i + 4}. derslerin konuşma metinleri`,
        url,
        dis: true,
        not: 'Bu hafta izlediğin dört dersi aç; sayfadaki konuşma metnini (Conversation) videoyu açmadan oku. Anlamadığın yeri videodan kontrol et.',
      },
      dinleme1: { ad: `Let’s Learn English 1: ${ders(4 * i + 1)}`, url, dis: true, not },
      dinleme2: { ad: `Let’s Learn English 1: ${ders(4 * i + 3)}`, url, dis: true, not },
    };
  }
  if (seviye === 'A2') {
    const oyku = mod(VOA_A2, i);
    return {
      seviye,
      okuma1,
      okuma2: voaOge(oyku, 'Öykünün metnini baştan sona oku (sesi açma). Cumartesi dinlemesinde aynı öyküyü duyacaksın.'),
      dinleme1: {
        ad: `Let’s Learn English 2: ${((2 * i) % 30) + 1}. ve ${((2 * i + 1) % 30) + 1}. ders`,
        url: `${VOA}/p/6765.html`,
        dis: true,
        not: 'Listeden ders numarasını aç. Videoyu bir kez izle, sonra konuşmaları duraklatıp yüksek sesle tekrar et.',
      },
      dinleme2: voaOge(oyku, 'Aynı öyküyü bu kez yalnız dinle; metne ancak sonunda bak.'),
    };
  }
  if (seviye === 'B1') {
    const b = (2 * i) % 24;
    return {
      seviye,
      okuma1,
      okuma2: {
        ad: `The Wonderful Wizard of Oz: ${b + 1}. ve ${b + 2}. bölüm`,
        url: 'https://www.gutenberg.org/ebooks/55',
        dis: true,
        not: 'Sayfada “Read online” seçeneğini aç, bölüm başlığına git. Bilmediğin kelimeyi geç, öyküyü takip et.',
      },
      dinleme1: voaOge(mod(VOA_B1, i), 'Önce yalnız dinle. Sonra sayfadaki metinle birlikte, anlamadığın yerleri yeniden dinle.'),
      dinleme2: bbcOge(2 * i),
    };
  }
  if (seviye === 'B2') {
    const yarim = i % 2 === 0 ? 'ilk yarısı' : 'ikinci yarısı';
    return {
      seviye,
      okuma1,
      okuma2: {
        ad: `Sherlock Holmes: ${mod(SHERLOCK, Math.floor(i / 2))} (${yarim})`,
        url: 'https://www.gutenberg.org/ebooks/1661',
        dis: true,
        not: 'Sayfada “Read online” seçeneğini aç, öykünün adına git. Her öykü iki haftaya bölünür.',
      },
      dinleme1: tedOge(mod(TED_B2_OTURUM, i)),
      dinleme2: bbcOge(BBC_B2_BAS + 2 * i),
    };
  }
  // C1: uzun metin düşmeyen haftalarda iki okuma oturumu da kitaptan gider.
  let kitapSira = 0;
  for (let j = 0; j < i; j++) kitapSira += uzunSirasi(j, n, m) >= 0 ? 1 : 2;
  return {
    seviye,
    okuma1: k >= 0 ? okuma1 : c1Kitap(kitapSira),
    okuma2: c1Kitap(kitapSira + (k >= 0 ? 0 : 1)),
    dinleme1: tedOge([TED_C1_BAS + (i % (TED_KONUSMALARI.length - TED_C1_BAS))]),
    dinleme2: c1SesliKitap(i),
  };
}
