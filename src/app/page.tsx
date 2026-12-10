import Link from "next/link";
import { getArticles } from "@/lib/wp";
import { ArticleCard } from "@/components/ArticleCard";
import styles from "@/app/page.module.css";

export default async function Home() {
  const latestArticles = await getArticles(3);

  return (
    <main>
      <section className={styles.hero}>
        <div className="container">
          <p className={styles.heroLead}>おうちのごはんを、もっとおいしく。</p>
          <h1 className={styles.heroTitle}>料理教室こむぎ</h1>
          <p className={styles.heroText}>
              教室で人気のレシピを、おうちでも。
              <br />
              <span className={styles.phrase}>会員になると、</span>
              <span className={styles.phrase}>教室で教えているレシピが</span>
              <span className={styles.phrase}>すべて読めます。</span>
          </p>
          <Link href="/articles" className="btn">
            レシピを見る
          </Link>
        </div>
      </section>

      <section className={styles.section}>
        <div className={`container ${styles.about}`}>
          <div>
            <h2 className={styles.sectionTitle}>このサイトについて</h2>
            <p>
              料理教室こむぎは、ポートフォリオ用に作った架空の料理教室です。Next.js・Supabase・Stripe・WordPress を組み合わせた会員制サイトとして、実際に動いています。
            </p>
            <p>決済はテスト用なので、お金はかかりません。</p>
          </div>

          <div className={styles.demo}>
            <h3 className={styles.demoTitle}>デモ用アカウント</h3>
            <p>会員になった状態を、すぐに試せます。</p>
            <dl className={styles.demoList}>
              <dt>メールアドレス</dt>
              <dd>demo@mtfieldworks.com</dd>
              <dt>パスワード</dt>
              <dd>Komugi-Demo-2026</dd>
            </dl>
            <p className={styles.note}>※ パスワードの変更と解約はできません。</p>
            <Link href="/login" className="btn">
              ログインして試す
            </Link>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className="container">
          <h2 className={`${styles.sectionTitle} ${styles.center}`}>新着レシピ</h2>
          <ul className={styles.articleList}>
            {latestArticles.map((article) => (
              <li key={article.id}>
                <ArticleCard article={article} headingAs="h3" />
              </li>
            ))}
          </ul>
          <p className={styles.more}>
            <Link href="/articles">レシピ一覧へ →</Link>
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <div className="container">
          <h2 className={`${styles.sectionTitle} ${styles.center}`}>料金プラン</h2>
          <div className={styles.plan}>
            <h3 className={styles.planName}>レシピ会員</h3>
            <p className={styles.price}>
              月額 <span className={styles.priceNumber}>980</span>円
            </p>
            <ul className={styles.planList}>
              <li>会員限定のレシピがすべて読めます</li>
              <li>いつでも解約できます</li>
            </ul>
            <Link href="/pricing" className="btn">
              料金プランを見る
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}