export const KIND_BADGE = {
  premiere: "新歌",
  "satoshi-solo": "自彈自唱",
  request: "點歌",
};

export const KIND_TAB = {
  premiere: "NEW SONG",
  "satoshi-solo": "SATOSHI SOLO",
  request: "REQUEST",
  unreleased: "UNRELEASED",
};
export const KIND_ORDER = ["premiere", "unreleased", "satoshi-solo", "request"];

export const TOUCH_STAMP = "touch-stamp cursor-pointer";

export const queryTabClass = (isOn) =>
  `appearance-none w-full py-2.5 px-3 text-[14px] sm:text-[15px] font-bold cursor-pointer select-none transition-colors motion-reduce:transition-none flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-tape focus-visible:outline-offset-[-2px] touch-stamp ${
    isOn
      ? "bg-ink text-white font-extrabold"
      : "bg-card text-ink hover:bg-band/10"
  }`;

export const filterPillClass = (isActive) =>
  `appearance-none rounded border-[1.5px] px-[14px] py-[6px] text-[13px] font-semibold cursor-pointer whitespace-nowrap transition-colors motion-reduce:transition-none focus-visible:outline-[3px] focus-visible:outline-pool focus-visible:outline-offset-2 touch-stamp ${
    isActive
      ? "bg-band text-band-ink border-band shadow-[2px_2px_0_var(--color-band)] font-bold"
      : "border-line bg-paper text-ink hover:bg-pool-wash hover:border-pool hover:text-pool"
  }`;

export const unitPillClass = (isOn, isEmpty = false) =>
  `appearance-none rounded-full border px-3 py-1 text-[12px] font-semibold cursor-pointer transition-colors motion-reduce:transition-none focus-visible:outline-[3px] focus-visible:outline-pool focus-visible:outline-offset-2 touch-stamp ${
    isOn
      ? "bg-tape text-band-ink border-ink font-bold shadow-[1px_1px_0_var(--color-ink)]"
      : isEmpty
      ? "border-[1.5px] border-dashed border-muted/80 bg-line-soft/80 text-muted hover:border-ink hover:text-ink hover:bg-pool-wash"
      : "border-line bg-card text-ink hover:border-ink hover:bg-pool-wash"
  }`;

export const SETLIST_ITEM =
  "flex items-baseline gap-2.5 border-b border-line-soft px-1 py-1.5 last:border-b-0";
export const CUE_NO =
  "min-w-[38px] text-right font-mono text-[11px] sm:text-[12px] font-semibold text-muted tabular-nums";
export const CUE_COLOR = {
  premiere: "text-premiere",
  unreleased: "text-unreleased",
  "satoshi-solo": "text-solo",
  request: "text-request",
};
export const TRACK_NOTE = "text-[12px] text-muted";
export const SETLIST_SONG =
  "border-b border-transparent text-[14px] sm:text-[15px] font-medium text-ink no-underline transition-colors hover:border-pool hover:text-pool focus-visible:outline-[3px] focus-visible:outline-pool focus-visible:outline-offset-2 motion-reduce:transition-none touch-stamp rounded-sm px-1 -mx-1 py-0.5 inline-block";
export const SLIP_ARTICLE =
  "relative rounded-[3px] border-[1.5px] border-ink bg-card px-[26px] pb-6 pt-[46px] shadow-[5px_5px_0_rgba(0,0,0,0.14)] max-sm:px-4 max-sm:pb-[18px] max-sm:pt-[42px]";
export const LEDGER_ARTICLE =
  "relative rounded-[3px] border-[1.5px] border-ink bg-card px-6 pb-6 pt-6 shadow-[5px_5px_0_rgba(0,0,0,0.14)] max-sm:px-4 max-sm:pb-[18px] max-sm:pt-5";
export const SLIP_TAPE =
  "pointer-events-none absolute left-1/2 top-[-14px] z-20 h-[28px] w-[142px] -translate-x-1/2 rotate-[1.5deg] washi-tape select-none";
export const SLIP_CARD = {
  premiere:
    "relative rounded-[2px] border-[1.5px] border-premiere border-l-[7px] bg-premiere-bg px-[14px] py-[10px] -mx-2 my-[18px] -rotate-[0.6deg] shadow-[4px_6px_0_var(--color-premiere-wash)] max-sm:mx-[-4px] max-sm:my-3",
  unreleased:
    "relative rounded-[2px] border-[1.5px] border-unreleased border-l-[7px] bg-unreleased-bg px-[14px] py-[10px] -mx-2 my-[18px] rotate-[1.1deg] shadow-[4px_6px_0_var(--color-unreleased-wash)] max-sm:mx-[-4px] max-sm:my-3",
  "satoshi-solo":
    "relative rounded-[2px] border-[1.5px] border-solo border-l-[7px] bg-solo-bg px-[14px] py-[10px] -mx-2 my-[18px] -rotate-[0.4deg] shadow-[4px_6px_0_var(--color-solo-wash)] max-sm:mx-[-4px] max-sm:my-3",
  request:
    "relative rounded-[2px] border-[1.5px] border-request border-l-[7px] bg-card px-[14px] py-[10px] -mx-2 my-[18px] -rotate-[1.2deg] shadow-[4px_6px_0_var(--color-request-shadow)] max-sm:mx-[-4px] max-sm:my-3",
};
export const SLIP_TAB_COLOR = {
  premiere: "bg-premiere",
  unreleased: "bg-unreleased",
  "satoshi-solo": "bg-solo",
  request: "bg-request",
};

export const KIND_BADGE_CLASS = (k) =>
  k === "request"
    ? "bg-[#fbe9e6] text-request"
    : k === "satoshi-solo"
    ? "bg-[#d8efe8] text-[#0b5f50]"
    : "bg-tape text-band-ink";

export const DRAWER_LINK = (isOn) =>
  `flex w-full items-center justify-between gap-3 px-[14px] py-[10px] text-left no-underline transition-colors motion-reduce:transition-none focus-visible:outline-[3px] focus-visible:outline-pool focus-visible:outline-offset-2 ${
    isOn
      ? "bg-band text-band-ink font-bold shadow-[2px_2px_0_var(--color-band)]"
      : "text-ink hover:bg-pool-wash hover:text-pool"
  }`;

export const ALBUM_MAP = {
  finder: "Rejoice (2024)",
  "get-back-to-jinsei": "Rejoice (2024)",
  "mixed-nuts": "Rejoice (2024)",
  soulsoup: "Rejoice (2024)",
  catchball: "Rejoice (2024)",
  nichijo: "Rejoice (2024)",
  sharon: "Rejoice (2024)",
  dakuten: "Rejoice (2024)",
  subtitle: "Rejoice (2024)",
  "anarchy-rejoice-ver": "Rejoice (2024)",
  "white-noise": "Rejoice (2024)",
  uramitsuramikiwami: "Rejoice (2024)",
  chessboard: "Rejoice (2024)",
  tattoo: "Rejoice (2024)",
  "b-side-blues": "Rejoice (2024)",

  editorial: "Editorial (2021)",
  apoptosis: "Editorial (2021)",
  "i-love": "Editorial (2021)",
  filament: "Editorial (2021)",
  hello: "Editorial (2021)",
  "cry-baby": "Editorial (2021)",
  shower: "Editorial (2021)",
  "midori-no-amayoke": "Editorial (2021)",
  parabola: "Editorial (2021)",
  "pending-machine": "Editorial (2021)",
  "bedroom-talk": "Editorial (2021)",
  laughter: "Editorial (2021)",
  universe: "Editorial (2021)",
  "lost-in-my-room": "Editorial (2021)",

  yesterday: "Traveler (2019)",
  shukumei: "Traveler (2019)",
  amazing: "Traveler (2019)",
  rowan: "Traveler (2019)",
  "bad-for-me": "Traveler (2019)",
  "saigo-no-koi-wazurai": "Traveler (2019)",
  vintage: "Traveler (2019)",
  "stand-by-you": "Traveler (2019)",
  "fire-ground": "Traveler (2019)",
  "tabi-wa-michizure": "Traveler (2019)",
  pretender: "Traveler (2019)",
  "last-song": "Traveler (2019)",
  travelers: "Traveler (2019)",

  "115man-kiro-no-film": "エスカパレード (2018)",
  "no-doubt": "エスカパレード (2018)",
  escapade: "エスカパレード (2018)",
  lady: "エスカパレード (2018)",
  "takaga-i-love-you": "エスカパレード (2018)",
  "saredo-hibi-wa": "エスカパレード (2018)",
  kanousei: "エスカパレード (2018)",
  "tell-me-baby": "エスカパレード (2018)",
  "second-line": "エスカパレード (2018)",
  driver: "エスカパレード (2018)",
  sousisouai: "エスカパレード (2018)",
  brothers: "エスカパレード (2018)",
  hatsumeika: "エスカパレード (2018)",

  "itan-na-star": "Report (2017)",
  rolling: "Report (2017)",
  trailer: "Report (2017)",
  "55": "Report (2017)",
  "inu-ka-cat-ka-de-shinumade-kenka-shiyou": "Report (2017)",
  "hajimari-no-asa": "Report (2017)",
  equal: "Report (2017)",

  "whats-going-on": "What's Going On? (2016)",
  mikanseinamamade: "What's Going On? (2016)",
  "knit-no-boushi": "What's Going On? (2016)",
  "kiiroi-kuruma": "What's Going On? (2016)",

  "sweet-tweet": "ラブとピースは君の中 (2015)",
  "koi-no-maenarae": "ラブとピースは君の中 (2015)",
  "yugure-zoi": "ラブとピースは君の中 (2015)",
  "yuki-seku-asa-ga-kuru": "ラブとピースは君の中 (2015)",
  "shihatsu-ga-michibiku-kouhukuron": "ラブとピースは君の中 (2015)",
  "ai-nandaga": "ラブとピースは君の中 (2015)",
  parade: "ラブとピースは君の中 (2015)",
  darin: "ラブとピースは君の中 (2015)",

  "clap-clap": "MAN IN THE MIRROR (2016)",
  "coffee-to-syrup": "MAN IN THE MIRROR (2016)",
  "happy-birthday-to-you": "MAN IN THE MIRROR (2016)",
  "koi-no-sarigiwa": "MAN IN THE MIRROR (2016)",
  "zero-no-mama-de-iraterara": "MAN IN THE MIRROR (2016)",
  "nichiyoubi-no-love-letter": "MAN IN THE MIRROR (2016)",

  "koi-no-saichu": "合作單曲",
  "bukiyou-na-futari-de": "合作單曲",
};

export const ALBUM_ORDER = [
  "EP / 單曲",
  "Rejoice (2024)",
  "Editorial (2021)",
  "Traveler (2019)",
  "エスカパレード (2018)",
  "Report (2017)",
  "What's Going On? (2016)",
  "MAN IN THE MIRROR (2016)",
  "ラブとピースは君の中 (2015)",
  "合作單曲",
  "未發行曲目",
];

export const REGION_ORDER = [
  "海外（台灣 / 韓國 / 東南亞）",
  "日本 - 關東",
  "日本 - 關西",
  "日本 - 東北 / 北海道",
  "日本 - 中部 / 九州 / 其他",
];

export const PERFORMANCE_CATEGORIES = [
  "巡演專場",
  "特別專場",
  "聯合專場",
  "店家活動",
  "音樂祭",
  "學園祭",
  "電視演出",
  "線上直播",
];

export const CATEGORY_ORDER = PERFORMANCE_CATEGORIES;

