import type { Metadata } from "next";
import Link from "next/link";
import { getMembership, type Membership } from "@/lib/membership";
import { startCheckout } from "@/app/pricing/actions";
import styles from "@/app/pricing/page.module.css";

export const metadata: Metadata = {
    title: "料金プラン",
};

export default async function PricingPage() {
    const membership = await getMembership();

    return (
        <main className="page">
            <div className="container">
                <h1 className={`page-title ${styles.title}`}>料金プラン</h1>
                <section className={styles.plan}>
                    <h2 className={styles.planName}>レシピ会員</h2>
                    <p className={styles.price}>
                        月額 <span className={styles.priceNumber}>980</span>円
                    </p>
                    <ul className={styles.planList}>
                        <li>会員限定のレシピがすべて読めます</li>
                        <li>いつでも解約できます</li>
                    </ul>
                    <PlanAction membership={membership} />
                </section>
                <div className={styles.testNote}>
                    <p>※ ポートフォリオ用の架空のサービスです。テスト用の決済なので、実際には請求されません。</p>
                    <p>
                        お試し用のカード番号：
                        <span className={styles.nowrap}>4242 4242 4242 4242</span>
                        （有効期限は未来の日付、セキュリティコードは好きな3桁）
                    </p>
                </div>
            </div>
        </main>
    );
}

// 見る人によって、申し込みボタンか案内かを出し分ける
function PlanAction({ membership }: { membership: Membership }) {
    if (membership === "member") {
        return (
            <>
                <p className={styles.actionText}>すでに会員です。</p>
                <Link href="/articles" className="btn">
                    レシピ一覧へ
                </Link>
            </>
        );
    }

    if (membership === "guest") {
        return (
            <>
                <p className={styles.actionText}>お申し込みには会員登録が必要です。</p>
                <div className={styles.actions}>
                    <Link href="/signup" className="btn">
                        会員登録
                    </Link>
                    <Link href="/login" className="btn btn-sub">
                        ログイン
                    </Link>
                </div>
            </>
        );
    }

    return (
        <form action={startCheckout}>
            <button type="submit" className="btn">
                申し込む
            </button>
        </form>
    );
}