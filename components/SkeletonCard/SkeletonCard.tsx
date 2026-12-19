import styles from "./SkeletonCard.module.css"

export default function SkeletonCard() {
  return (
    <div className={styles.card} role="status" aria-label="Loading">
      <div className={styles.header}>
        <div className={styles.avatar} />
        <div className={styles.headerLines}>
          <div className={styles.lineWide} />
          <div className={styles.lineMedium} />
        </div>
      </div>
      <div className={styles.body}>
        <div className={styles.lineFull} />
        <div className={styles.lineFull} />
        <div className={styles.lineShort} />
      </div>
    </div>
  )
}
