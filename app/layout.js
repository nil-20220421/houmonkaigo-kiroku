export const metadata = {
  title: "訪問介護の記録帳",
  description: "訪問介護事業所向け記録管理アプリ",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
