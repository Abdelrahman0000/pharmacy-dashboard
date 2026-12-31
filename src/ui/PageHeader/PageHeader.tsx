import type { ReactNode } from 'react'
import styles from './PageHeader.module.css'
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <header className={styles.header}><div><h1>{title}</h1>{description ? <p>{description}</p> : null}</div>{actions ? <div>{actions}</div> : null}</header>
}