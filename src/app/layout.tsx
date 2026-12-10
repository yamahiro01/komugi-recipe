import type { Metadata } from "next";
import { Noto_Sans_JP, Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";

// 本文用。太さを自由に変えられるフォントなので、weight は書かなくていい
const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  preload: false,
});

// 見出し用。太さが決まっているフォントなので、使う太さを書く
const zenMaruGothic = Zen_Maru_Gothic({
  weight: ["500", "700"],
  variable: "--font-zen-maru-gothic",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "料理教室こむぎ",
    template: "%s | 料理教室こむぎ",
  },
  description: "料理教室「こむぎ」のレシピ会員サイト（ポートフォリオ用の架空のサイトです）",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${notoSansJp.variable} ${zenMaruGothic.variable}`}>
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
