import Link from "next/link";
import type { ArticleSummary } from "@/lib/wp";
import { formatDate } from "@/lib/date";
import styles from "@/components/ArticleCard.module.css";
import { ArticleBadge } from "@/components/ArticleBadge";

type Props = {
    article: ArticleSummary;
    // 置く場所によって、見出しの段を変える（一覧ページは h2、トップは h3）
    headingAs?: "h2" | "h3";
};

export function ArticleCard({ article, headingAs = "h2" }: Props) {
    const Heading = headingAs;
    const isMembersOnly = article.status === "private";

    return (
        <Link href={`articles/${article.slug}`} className={styles.card}>
            <ArticleBadge isMembersOnly={isMembersOnly} />
            <Heading
                className={styles.title}
                dangerouslySetInnerHTML={{ __html: article.title.rendered }}
            />
            <div
                className={styles.excerpt}
                dangerouslySetInnerHTML={{ __html: article.excerpt.rendered }}
            />
            <time className={styles.date} dateTime={article.date}>
                {formatDate(article.date)}
            </time>
        </Link>
    );
}