import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "お申し込みありがとうございます",
};

export default function CheckoutSuccessPage() {
    return (
        <main>
            <h1>お申し込みありがとうございます</h1>
            <p>
                お支払いの手続きが終わりました。会員限定のレシピが読めるようになるまで、少し時間がかかることがあります。
            </p>
            <Link href="/articles">レシピ一覧へ</Link>
        </main>
    );
}