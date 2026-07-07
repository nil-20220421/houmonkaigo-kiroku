// ============================================================
// 書類・議事録 10種類の定義(単一の設定ファイル)
// 元のアーティファクト(care-records-app-v14.jsx)の RECORD_TYPES 定数と対応しています。
// 新しい書類を追加したいときは、この配列に1件足すだけで
// /dashboard/records/[type] の一覧・作成・詳細が自動的に使えるようになります。
//
// field.type の種類:
//   "text"      … 1行テキスト
//   "textarea"  … 複数行テキスト
//   "date"      … 日付
//   "select"    … プルダウン(options必須)
//   "client"    … 利用者名簿からの選択(roster_items kind='client')
//   "sekinin"   … サ責名簿からの選択(roster_items kind='sekinin')
//   "person"    … スタッフ名簿+登録アカウントからの選択
// ============================================================

export const RECORD_TYPES = [
  {
    id: "meeting",
    label: "担当者会議録",
    primaryField: "date",
    titleFn: (d) => `${d.clientName || "利用者未設定"}様 担当者会議録`,
    fields: [
      { key: "date", label: "開催日", type: "date", required: true },
      { key: "place", label: "開催場所", type: "text" },
      { key: "clientName", label: "利用者名", type: "client", required: true },
      { key: "sekinin", label: "サービス提供責任者", type: "sekinin", required: true },
      { key: "attendees", label: "参加者(氏名・所属)", type: "textarea" },
      { key: "agenda", label: "議題・検討事項", type: "textarea" },
    ],
  },
  {
    id: "monitoring",
    label: "モニタリング記録",
    primaryField: "date",
    titleFn: (d) => `${d.clientName || "利用者未設定"}様 モニタリング記録`,
    fields: [
      { key: "date", label: "実施日", type: "date", required: true },
      { key: "clientName", label: "利用者名", type: "client", required: true },
      { key: "recorder", label: "記録者", type: "person", required: true },
      { key: "status", label: "心身の状況", type: "textarea" },
      { key: "serviceStatus", label: "サービス提供状況", type: "textarea" },
      { key: "issues", label: "課題・今後の方針", type: "textarea" },
    ],
  },
  {
    id: "internal",
    label: "社内会議録",
    primaryField: "date",
    titleFn: (d) => `社内会議録(${d.date || ""})`,
    fields: [
      { key: "date", label: "開催日", type: "date", required: true },
      { key: "place", label: "開催場所", type: "text" },
      { key: "attendees", label: "出席者", type: "textarea" },
      { key: "agenda", label: "議題", type: "textarea" },
    ],
  },
  {
    id: "accompany",
    label: "同行記録",
    primaryField: "date",
    titleFn: (d) => `${d.staffName || "スタッフ未設定"} 同行記録`,
    fields: [
      { key: "date", label: "実施日", type: "date", required: true },
      { key: "staffName", label: "対象スタッフ", type: "person", required: true },
      { key: "supervisor", label: "同行者", type: "person" },
      { key: "clientName", label: "利用者名", type: "client" },
      { key: "evaluation", label: "総合評価", type: "textarea" },
    ],
  },
  {
    id: "hiyari",
    label: "ヒヤリハット報告",
    primaryField: "date",
    titleFn: (d) => `ヒヤリハット報告(${d.date || ""})`,
    fields: [
      { key: "date", label: "発生日", type: "date", required: true },
      { key: "clientName", label: "利用者名", type: "client" },
      { key: "reporter", label: "報告者", type: "person", required: true },
      { key: "situation", label: "発生状況", type: "textarea", required: true },
      { key: "cause", label: "原因", type: "textarea" },
      { key: "prevention", label: "再発防止策", type: "textarea" },
    ],
  },
  {
    id: "accident",
    label: "事故報告",
    primaryField: "date",
    titleFn: (d) => `事故報告(${d.date || ""})`,
    fields: [
      { key: "date", label: "発生日", type: "date", required: true },
      { key: "clientName", label: "利用者名", type: "client" },
      { key: "reporter", label: "報告者", type: "person", required: true },
      { key: "situation", label: "事故の状況", type: "textarea", required: true },
      { key: "response", label: "対応内容", type: "textarea" },
      { key: "prevention", label: "再発防止策", type: "textarea" },
    ],
  },
  {
    id: "disaster",
    label: "自然災害対策記録",
    primaryField: "date",
    titleFn: (d) => `自然災害対策記録(${d.date || ""})`,
    fields: [
      { key: "date", label: "実施日", type: "date", required: true },
      { key: "content", label: "訓練・対応内容", type: "textarea", required: true },
      { key: "participants", label: "参加者", type: "textarea" },
    ],
  },
  {
    id: "bcp",
    label: "BCP見直し会議録",
    primaryField: "date",
    titleFn: (d) => `BCP見直し会議録(${d.date || ""})`,
    fields: [
      { key: "date", label: "開催日", type: "date", required: true },
      { key: "place", label: "開催場所", type: "text" },
      { key: "attendees", label: "出席者", type: "textarea" },
      { key: "reviewContent", label: "見直し内容", type: "textarea", required: true },
    ],
  },
  {
    id: "abuse",
    label: "虐待防止委員会議事録",
    primaryField: "date",
    titleFn: (d) => `虐待防止委員会議事録(${d.date || ""})`,
    fields: [
      { key: "date", label: "開催日", type: "date", required: true },
      { key: "place", label: "開催場所", type: "text" },
      { key: "attendees", label: "出席者", type: "textarea" },
      { key: "caseReport", label: "報告事項(気になる事例・相談等)", type: "textarea" },
    ],
  },
  {
    id: "infection",
    label: "感染対策委員会議事録",
    primaryField: "date",
    titleFn: (d) => `感染対策委員会議事録(${d.date || ""})`,
    fields: [
      { key: "date", label: "開催日", type: "date", required: true },
      { key: "place", label: "開催場所", type: "text" },
      { key: "attendees", label: "出席者", type: "textarea" },
      { key: "content", label: "検討・報告内容", type: "textarea" },
    ],
  },
];

export function getRecordType(id) {
  return RECORD_TYPES.find((t) => t.id === id);
}
