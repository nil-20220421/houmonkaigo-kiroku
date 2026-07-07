// ============================================================
// 社内研修: 36テーマ・3年周期の月次割当ロジック
// ============================================================
// 元のアーティファクト(trainings_new.jsx)には、感染対策・虐待防止・接遇・
// 緊急時対応など36回分のテーマが実施月ごとに定義されています。
// 分量が大きいため、ここには構造とサンプル数件のみを用意しています。
// 元ファイルの TRAININGS 配列(36件)をコピーしてこの配列を置き換えれば、
// 完全に同じ内容で動きます。

export const CYCLE_START = { year: 2026, month: 4 }; // 第1回の実施年月

export const TRAININGS = [
  { id: "k01", no: 1, cat: "第1年度", title: "接遇・マナーの基本", body: "利用者様・ご家族への接遇の基本、言葉遣い、身だしなみについて学びます。" },
  { id: "k02", no: 2, cat: "第1年度", title: "介護記録の書き方", body: "客観的事実の記載方法、5W1H、個人情報の取り扱いについて学びます。" },
  { id: "k03", no: 3, cat: "第1年度", title: "感染対策の基本", body: "標準予防策、手指衛生、感染経路別対策について学びます。" },
  // ... 元ファイルの残り33件をここに追加してください(k04〜k36)
];

// 第i+1回(0始まりのi)が実施される月(1〜12)を返す
export function topicMonthNo(i) {
  return ((i + CYCLE_START.month - 1) % 12) + 1;
}

// 現在の年月から、今月実施すべきテーマ(何巡目かは問わず)を返す
export function currentTopic(now = new Date()) {
  const monthsSinceStart =
    (now.getFullYear() - CYCLE_START.year) * 12 + (now.getMonth() + 1 - CYCLE_START.month);
  const idx = ((monthsSinceStart % TRAININGS.length) + TRAININGS.length) % TRAININGS.length;
  return TRAININGS[idx];
}
