import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import styles from './Checkbox.module.css'
export function Checkbox({ label, checked, onChange, id }: { label: string; checked: boolean; onChange: (checked: boolean) => void; id: string }) {
  return <label className={styles.label} htmlFor={id}><CheckboxPrimitive.Root id={id} className={styles.root} checked={checked} onCheckedChange={value => onChange(value === true)}><CheckboxPrimitive.Indicator>✓</CheckboxPrimitive.Indicator></CheckboxPrimitive.Root>{label}</label>
}