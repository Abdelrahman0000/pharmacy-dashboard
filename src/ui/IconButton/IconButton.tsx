import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'
import styles from './IconButton.module.css'
type Props = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement> & { label: string }>
export function IconButton({ children, label, ...props }: Props) {
  return <button type="button" aria-label={label} title={label} className={styles.button} {...props}>{children}</button>
}
