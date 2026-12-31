import styles from './Timeline.module.css'
export type TimelineEvent = { id: string; title: string; actor: string; at: string; detail?: string }
export function Timeline({ events }: { events: TimelineEvent[] }) {
  if (!events.length) return <p className={styles.empty}>لا توجد أحداث مسجلة لهذا العنصر.</p>
  return <ol className={styles.timeline}>{events.map(event => <li key={event.id}><strong>{event.title}</strong><span>{event.actor} · {event.at}</span>{event.detail ? <p>{event.detail}</p> : null}</li>)}</ol>
}