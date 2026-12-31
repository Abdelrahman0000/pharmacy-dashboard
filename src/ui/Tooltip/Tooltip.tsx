import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import styles from './Tooltip.module.css'
export const TooltipProvider = TooltipPrimitive.Provider
export function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return <TooltipPrimitive.Root><TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger><TooltipPrimitive.Portal><TooltipPrimitive.Content className={styles.content} side="top" dir="rtl">{label}<TooltipPrimitive.Arrow className={styles.arrow} /></TooltipPrimitive.Content></TooltipPrimitive.Portal></TooltipPrimitive.Root>
}