import type { Metadata } from "next";
import Link from "next/link";
import notice from "@/styles/notice.module.css";

export const metadata: Metadata = {
    title: "お申し込みありがとうございます",
};

export default function CheckoutSuccessPage() {
    return (
        <main className="page">
            <div className={`container ${notice.card}`}>
                <h1 className={notice.title}>お申し込みありがとうございます</h1>
                <p className={notice.text}>
                    お支払いの手続きが終わりました。会員限定のレシピが読めるようになるまで、少し時間がかかることがあります。
                </p>
                <div className={notice.actions}>
                    <Link href="/articles" className="btn">
                        レシピ一覧へ
                    </Link>
                </div>
            </div>
        </main>
    );
}