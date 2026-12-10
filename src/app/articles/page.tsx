import type { Metadata } from "next";
import { getArticles } from "@/lib/wp";
import { ArticleCard } from "@/components/ArticleCard";
import styles from "@/app/articles/page.module.css";

export const metadata: Metadata = {
    title: "レシピ一覧",
};

export default async function ArticlesPage() {
    const articles = await getArticles();

    return (
        <main className="page">
            <div className="container">
                <h1 className="page-title">レシピ一覧</h1>
                <ul className={styles.list}>
                    {articles.map((article) => (
                        <li key={article.id}>
                            <ArticleCard article={article} />
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}