import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'
import styles from './Button.module.css'
type Props = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; loading?: boolean }>
export function Button({ children, variant = 'primary', loading = false, disabled, ...props }: Props) {
  return <button className={`${styles.button} ${styles[variant]}`} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>{loading ? 'جارٍ التنفيذ…' : children}</button>
}
