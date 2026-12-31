import styles from './Unavailable.module.css'
export function Unavailable({ title, reason }: { title: string; reason: string }) {
  return <section className={styles.state}><h2>{title}</h2><p>{reason}</p><span>غير متاح حاليًا</span></section>
}
