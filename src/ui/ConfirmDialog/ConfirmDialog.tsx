import { Button } from '../Button/Button'
import { Dialog } from '../Dialog/Dialog'
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel, onConfirm, danger = false }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description: string; confirmLabel: string; onConfirm: () => void; danger?: boolean }) {
  return <Dialog open={open} onOpenChange={onOpenChange} title={title}><p>{description}</p><div><Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button><Button variant="secondary" onClick={() => onOpenChange(false)}>إلغاء</Button></div></Dialog>
}