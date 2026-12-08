import type { Metadata } from "next";
import Link from "next/link";
import { getMembership, type Membership } from "@/lib/membership";
import { startCheckout } from "@/app/pricing/actions";

export const metadata: Metadata = {
    title: "料金プラン",
};

export default async function PricingPage() {
    const membership = await getMembership();

    return (
        <main>
            <h1>料金プラン</h1>
            <section>
                <h2>レシピ会員</h2>
                <p>月額 980円</p>
                <ul>
                    <li>会員限定のレシピがすべて読めます</li>
                    <li>いつでも解約できます</li>
                </ul>
                <PlanAction membership={membership} />
            </section>
            <p>※ ポートフォリオ用の架空のサービスです。テスト用の決済なので、実際には請求されません。</p>
            <p>お試し用のカード番号：4242 4242 4242 4242（有効期限は未来の日付、セキュリティコードは好きな3桁）</p>
        </main>
    );
}

// 見る人によって、申し込みボタンか案内かを出し分ける
function PlanAction({ membership }: { membership: Membership }) {
    if (membership === "member") {
        return (
            <p>
                すでに会員です。<Link href="/articles">レシピ一覧へ</Link>
            </p>
        );
    }

    if (membership === "guest") {
        return (
            <p>
                お申し込みには会員登録が必要です。
                <Link href="/signup">会員登録</Link>
                <Link href="/login">ログイン</Link>
            </p>
        );
    }

    return (
        <form action={startCheckout}>
            <button type="submit">申し込む</button>
        </form>
    );
}