export type Language = "japanese" | "english";
export type Lesson = {
  id: string;
  title: string;
  kind: string;
  level: string;
  reading: string;
  meaning: string;
  notes: string;
  examples: string[];
  source?: string;
  target?: string;
};

function example(title: string, kind: string, level: string, reading: string, meaning: string,
  notes: string, sentence: string, translation: string): Lesson {
  return { id: title, title, kind, level, reading, meaning, notes, examples: [sentence, translation] };
}

export const lessons = {
  japanese: [
    example("見直す", "單字", "N3", "みなおす", "重新檢視", "他動詞・五段。也可表示重新評價。", "出発前に予定を見直した。", "出發前我重新檢視了行程。"),
    example("〜ようになる", "文法", "N4", "ようになる", "變得能夠、逐漸開始", "動詞辭書形或ない形 ＋ ようになる。描述能力或習慣的變化。", "漢字が読めるようになった。", "現在能看懂漢字了。"),
    example("続ける", "單字", "N4", "つづける", "繼續、持續", "他動詞・一段。動詞ます形去ます後加続ける，表示持續做某事。", "毎朝、日記を書き続けている。", "我每天早上都持續寫日記。"),
    example("〜ことにする", "文法", "N4", "ことにする", "自行決定做某事", "動詞辭書形或ない形 ＋ ことにする。和表示外在決定的ことになる作比較。", "今日は歩いて帰ることにした。", "我決定今天走路回家。"),
    example("景色", "單字", "N4", "けしき", "風景、景色", "名詞。常用搭配是景色を楽しむ。", "窓から山の景色が見える。", "從窗戶可以看見山景。"),
    example("〜たびに", "文法", "N3", "たびに", "每當……就……", "動詞辭書形或名詞＋の，再接たびに。", "この曲を聞くたびに、春を思い出す。", "每次聽到這首曲子，我就想起春天。"),
    example("確かめる", "單字", "N3", "たしかめる", "確認、查明", "他動詞・一段。對未確定的事情加以確認。", "出発の時間を確かめた。", "我確認了出發時間。"),
    example("〜にもかかわらず", "文法", "N2", "にもかかわらず", "儘管……仍然……", "普通形或名詞 ＋ にもかかわらず。名詞可直接接續，常見於書面語。", "雨にもかかわらず、大勢の人が集まった。", "儘管下雨，仍有很多人聚集。"),
  ],
  english: [
    example("review", "單字", "B1", "/rɪˈvjuː/", "審閱、複習", "動詞。review a draft 表示審閱草稿。", "Please review the notes before class.", "請在上課前複習筆記。"),
    example("follow up", "片語", "B2", "/ˈfɑːloʊ ʌp/", "追蹤後續", "follow up on a request，接人時可用 with。", "I'll follow up on this tomorrow.", "我明天會追蹤這件事。"),
    example("evidence", "單字", "B2", "/ˈevɪdəns/", "證據、依據", "通常是不可數名詞。可用 a piece of evidence。", "We need more evidence.", "我們需要更多證據。"),
    example("used to", "文法", "B1", "/ˈjuːstə/", "過去常常", "used to + 原形動詞，描述過去的習慣或狀態。", "I used to cycle to school.", "我以前常騎車上學。"),
    example("reliable", "單字", "B1", "/rɪˈlaɪəbəl/", "可靠的", "形容詞。常見搭配是 reliable data。", "Is this source reliable?", "這個來源可靠嗎？"),
    example("look up", "片語", "A2", "/lʊk ʌp/", "查閱、查找", "代名詞放中間，例如 look it up。", "Look up the word in a dictionary.", "用字典查這個字。"),
    example("unless", "文法", "B1", "/ənˈles/", "除非", "引導條件子句，相當於 if ... not。", "We will walk unless it rains.", "除非下雨，否則我們會走路。"),
    example("estimate", "單字", "B2", "/ˈestɪmeɪt/", "估算、估計", "動詞。名詞的結尾讀作 /mət/。", "Can you estimate the cost?", "你能估算費用嗎？"),
  ],
};

const definitions = [
  ["verb", "To examine something again to check it or to learn from it.", "reviewed · reviewing"],
  ["phrasal verb", "To take further action after an earlier event.", "followed up · following up"],
  ["noun", "Information that helps show whether a claim is true.", "uncountable"],
  ["construction", "Describes a former habit or situation.", "used to + verb"],
  ["adjective", "Consistently good enough to be trusted.", "reliably · reliability"],
  ["phrasal verb", "To search for information in a reference work.", "looked up · looking up"],
  ["conjunction", "Introduces an exception to a condition.", "unless + clause"],
  ["verb", "To give an approximate amount or value.", "estimated · estimating"],
];

export const catalog = lessons.english.map((item, index): Lesson => {
  const [kind, meaning, notes] = definitions[index];
  return { ...item, kind, meaning, notes, source: "LULULAB 原創示例 · 參考級別", id: "ref-" + item.title };
});
