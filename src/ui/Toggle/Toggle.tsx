import * as Switch from '@radix-ui/react-switch'
import styles from './Toggle.module.css'
export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className={styles.label}>{label}<Switch.Root className={styles.root} checked={checked} onCheckedChange={onChange}><Switch.Thumb className={styles.thumb} /></Switch.Root></label>
}