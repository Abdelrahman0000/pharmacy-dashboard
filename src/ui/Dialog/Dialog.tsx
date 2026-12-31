import type { ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import styles from './Dialog.module.css'
export function Dialog({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode }) {
  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}><DialogPrimitive.Portal><DialogPrimitive.Overlay className={styles.overlay} /><DialogPrimitive.Content className={styles.content}><DialogPrimitive.Title className={styles.title}>{title}</DialogPrimitive.Title>{children}<DialogPrimitive.Close className={styles.close} aria-label="إغلاق">إغلاق</DialogPrimitive.Close></DialogPrimitive.Content></DialogPrimitive.Portal></DialogPrimitive.Root>
}