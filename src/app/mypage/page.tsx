import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDateJst } from "@/lib/date";
import { openPortal } from "@/app/mypage/actions";
import { isDemoUser } from "@/lib/demo";
import styles from "@/app/mypage/page.module.css";

export const metadata: Metadata = {
    title: "マイページ",
};

type Subscription = {
    status: string;
    current_period_end: string | null;
    cancel_at_period_end: boolean;
};

export default async function MyPage() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims.sub;
    if (!userId) redirect("/login");

    // RLS で、自分の契約しか読めない。新しい順に並べる
    const { data: subscriptions, error } = await supabase
        .from("subscriptions")
        .select("status, current_period_end, cancel_at_period_end")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false });
    if (error) {
        console.error("mypage error:", error.message);
    }

    // 有効な契約があればそれを、なければ一番新しい契約を出す
    const list = subscriptions ?? [];
    const subscription =
        list.find((item) => item.status === "active") ?? list[0] ?? null;
    const isDemo = isDemoUser(userId, process.env.DEMO_USER_ID);
    return (
        <main className="page">
            <div className={`container ${styles.inner}`}>
                <h1 className="page-title">マイページ</h1>

                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>アカウント</h2>
                    <dl className={styles.list}>
                        <dt>メールアドレス</dt>
                        <dd>{data?.claims.email}</dd>
                    </dl>
                </section>

                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>ご契約</h2>
                    {error ? (
                        <p>契約の情報を読み込めませんでした。時間をおいて開き直してください。</p>
                    ) : (
                        <SubscriptionStatus subscription={subscription} />
                    )}
                    {subscription &&
                        (isDemo ? (
                            <p className={styles.note}>
                                デモ用アカウントのため、契約の確認・解約はできません。
                            </p>
                        ) : (
                            <form action={openPortal} className={styles.action}>
                                <button type="submit" className="btn btn-sub">
                                    契約の確認・解約
                                </button>
                            </form>
                        ))
                    }
                </section>
            </div>
        </main>
    );
}

// 契約の状態によって、案内を出し分ける
function SubscriptionStatus({
    subscription,
}: {
    subscription: Subscription | null;
}) {
    if (!subscription) {
        return (
            <p>
                まだ月額プランに申し込んでいません。
                <Link href="/pricing">料金プランを見る</Link>
            </p>
        );
    }

    if (subscription.status === "active") {
        const endDate = subscription.current_period_end
            ? formatDateJst(subscription.current_period_end)
            : "";

        if (subscription.cancel_at_period_end) {
            return (
                <p>解約の手続きが済んでいます。{endDate} まで会員限定のレシピが読めます。</p>
            );
        }
        return <p>会員です。次回の更新日は {endDate} です。</p>;
    }

    if (subscription.status === "past_due") {
        return <p>お支払いが確認できていません。カードの情報を確かめてください。</p>;
    }

    return (
        <p>
            解約済みです。<Link href="/pricing">もう一度申し込む</Link>
        </p>
    );
}