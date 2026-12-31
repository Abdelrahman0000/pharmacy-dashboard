import styles from './StageRail.module.css'
const stages = [{ key: 'PENDING', label: 'جديد' }, { key: 'PREPARING', label: 'قيد التجهيز' }, { key: 'READY_FOR_DELIVERY', label: 'جاهز للتوصيل' }, { key: 'OUT_FOR_DELIVERY', label: 'خرج للتوصيل' }, { key: 'DELIVERED', label: 'تم التسليم' }]
export function StageRail({ status }: { status: string }) {
  const current = stages.findIndex(stage => stage.key === status)
  return <ol className={styles.rail} aria-label="مراحل الطلب">{stages.map((stage, index) => <li key={stage.key} aria-current={stage.key === status ? 'step' : undefined} className={index <= current ? styles.done : ''}><span>{index + 1}</span><small>{stage.label}</small></li>)}</ol>
}