import styles from './StatusPill.module.css'
const labels:Record<string,string>={PENDING:'جديد',PREPARING:'قيد التجهيز',READY_FOR_DELIVERY:'جاهز للتوصيل',OUT_FOR_DELIVERY:'خرج للتوصيل',CANCELLATION_REQUESTED:'طلب إلغاء',RETURNING:'مرتجع في الطريق',DELIVERED:'تم التسليم',CANCELLED:'ملغي',FAILED:'فشل'}
const states:Record<string,string>={PENDING:'pending',PREPARING:'preparing',READY_FOR_DELIVERY:'ready',OUT_FOR_DELIVERY:'out',DELIVERED:'delivered',RETURNING:'returning',CANCELLED:'cancelled',FAILED:'cancelled'}
export function StatusPill({status}:{status:string}){return <span className={styles.pill+' '+styles[states[status]??'neutral']}>{labels[status]??status}</span>}
