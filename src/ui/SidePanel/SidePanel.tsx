import type { ReactNode } from 'react'
import styles from './SidePanel.module.css'
export function SidePanel({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <aside className={styles.panel} aria-label={title}><header><h2>{title}</h2><button type="button" onClick={onClose}>إغلاق</button></header>{children}</aside>
}