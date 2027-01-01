import type { ReactNode } from 'react'
import {X} from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import styles from './Dialog.module.css'
export function Dialog({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode }) {
  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}><DialogPrimitive.Portal><DialogPrimitive.Overlay className={styles.overlay} /><DialogPrimitive.Content className={styles.content}><div className={styles.heading}><DialogPrimitive.Title className={styles.title}>{title}</DialogPrimitive.Title><DialogPrimitive.Close className={styles.iconClose} aria-label="إغلاق"><X size={19}/></DialogPrimitive.Close></div>{children}</DialogPrimitive.Content></DialogPrimitive.Portal></DialogPrimitive.Root>
}