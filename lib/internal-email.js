// Supabase Authはメールアドレス方式のログインが基本のため、
// 「事業所ID + ユーザーID」から内部専用のダミーメールアドレスを組み立てて
// Supabase Auth に渡します。このメールは画面上には一切表示されず、
// アプリの利用者は「事業所ID・ユーザーID・パスワード」だけを意識すればよい設計です。
//
// 例: orgId="222206", userId="kaigo-taro"
//   → "kaigo-taro@222206.carerecords.internal"
//
// 事業所IDをドメイン側に含めることで、異なる事業所の同名ユーザーID
// (例: 複数事業所に "taro" さんがいる)が衝突しない設計になっています。
export function toInternalEmail(orgId, userId) {
  return `${userId.trim().toLowerCase()}@${orgId}.carerecords.internal`;
}
