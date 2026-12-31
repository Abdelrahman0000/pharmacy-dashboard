import styles from './Skeleton.module.css'
export function Skeleton({ rows = 3 }: { rows?: number }) {
  return <div className={styles.stack} aria-label="جارٍ تحميل البيانات" aria-busy="true">{Array.from({ length: rows }, (_, index) => <span className={styles.row} key={index} />)}</div>
}
