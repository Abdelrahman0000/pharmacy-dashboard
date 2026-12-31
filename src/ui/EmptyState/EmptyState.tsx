import styles from './EmptyState.module.css'
export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <section className={styles.state}><h2>{title}</h2><p>{description}</p>{action}</section>
}
