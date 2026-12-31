import * as ToastPrimitive from '@radix-ui/react-toast'
import styles from './Toast.module.css'
export const ToastProvider = ToastPrimitive.Provider
export const ToastViewport = () => <ToastPrimitive.Viewport className={styles.viewport} />
export function Toast({ title, description }: { title: string; description?: string }) {
  return <ToastPrimitive.Root className={styles.toast}><ToastPrimitive.Title>{title}</ToastPrimitive.Title>{description ? <ToastPrimitive.Description>{description}</ToastPrimitive.Description> : null}<ToastPrimitive.Close aria-label="إغلاق">×</ToastPrimitive.Close></ToastPrimitive.Root>
}