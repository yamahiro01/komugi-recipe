import styles from "@/components/ArticleBadge.module.css";

export function ArticleBadge({ isMembersOnly }: { isMembersOnly: boolean }) {
    return (
        <span className={`${styles.badge} ${isMembersOnly ? styles.member : styles.free}`}>
            {isMembersOnly ? "会員限定" : "無料"}
        </span>
    );
}