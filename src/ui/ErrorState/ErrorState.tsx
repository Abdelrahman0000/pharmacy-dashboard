import { Button } from '../Button/Button'
import styles from './ErrorState.module.css'
export function ErrorState({ title = 'تعذر تحميل البيانات', description, onRetry }: { title?: string; description: string; onRetry?: () => void }) {
  return <section className={styles.state} role="alert"><h2>{title}</h2><p>{description}</p>{onRetry ? <Button variant="secondary" onClick={onRetry}>إعادة المحاولة</Button> : null}</section>
}
