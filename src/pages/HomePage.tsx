import {useQuery} from '@tanstack/react-query'
import {Link} from 'react-router-dom'
import {useBranch} from '../app/branch-context'
import {apiMessage} from '../app/api'
import {useAuth} from '../features/auth/useAuth'
import {getOrders} from '../features/orders/orders.api'
import {getStockRequests} from '../features/stock-requests/stock-requests.api'
import {getUnreadNotificationCount} from '../features/notifications/notifications.api'
import {PageHeader} from '../ui/PageHeader/PageHeader'
import styles from './HomePage.module.css'

type QueueProps={title:string;description:string;count:number|undefined;to:string;loading:boolean;error:unknown;retry:()=>void}
function QueueRow({title,description,count,to,loading,error,retry}:QueueProps){return <div className={styles.queueRow}><div className={styles.queueCopy}><strong>{title}</strong><span>{description}</span></div><div className={styles.queueAction}>{error?<button type="button" onClick={retry}>إعادة المحاولة</button>:<><strong>{loading?'—':(count??0).toLocaleString('ar-EG')}</strong><Link to={to}>فتح القائمة</Link></>}</div></div>}
export function HomePage(){
 const {session}=useAuth()
 const {branchId}=useBranch()
 const canOrders=session?.permissions.includes('VIEW_ORDERS')??false
 const canStock=session?.permissions.includes('VIEW_STOCK_REQUESTS')??false
 const canNotifications=session?.permissions.includes('VIEW_NOTIFICATIONS')??false
 const canSales=session?.permissions.includes('VIEW_SALES')??false
 const pending=useQuery({queryKey:['home','orders','PENDING',branchId],queryFn:()=>getOrders({page:1,limit:1,status:'PENDING',branchId}),enabled:canOrders&&branchId!==undefined,refetchInterval:30000,retry:false})
 const preparing=useQuery({queryKey:['home','orders','PREPARING',branchId],queryFn:()=>getOrders({page:1,limit:1,status:'PREPARING',branchId}),enabled:canOrders&&branchId!==undefined,refetchInterval:30000,retry:false})
 const ready=useQuery({queryKey:['home','orders','READY_FOR_DELIVERY',branchId],queryFn:()=>getOrders({page:1,limit:1,status:'READY_FOR_DELIVERY',branchId}),enabled:canOrders&&branchId!==undefined,refetchInterval:30000,retry:false})
 const returning=useQuery({queryKey:['home','orders','RETURNING',branchId],queryFn:()=>getOrders({page:1,limit:1,status:'RETURNING',branchId}),enabled:canOrders&&branchId!==undefined,refetchInterval:30000,retry:false})
 const stock=useQuery({queryKey:['home','stock-requests',branchId],queryFn:()=>getStockRequests({page:1,limit:1,branchId,status:'PENDING'}),enabled:canStock&&branchId!==undefined,refetchInterval:30000,retry:false})
 const notifications=useQuery({queryKey:['home','notifications','unread-count'],queryFn:getUnreadNotificationCount,enabled:canNotifications,refetchInterval:30000,retry:false})
 const queueError=(query:{isError:boolean;error:unknown})=>query.isError?apiMessage(query.error,'تعذر تحميل هذا العدد من الخادم.'):undefined
 return <><PageHeader title="الرئيسية" description={`أهلًا، ${session?.user.name??''}. دي قائمة الشغل الحالية حسب صلاحياتك والفرع المختار.`}/><section className={styles.section} aria-labelledby="work-queues-title"><div className={styles.sectionHeader}><h2 id="work-queues-title">يحتاج إلى إجراء</h2><span>تتحدث الأعداد تلقائيًا كل 30 ثانية</span></div><div className={styles.queueList}>
 {canOrders?<><QueueRow title="طلبات جديدة" description="طلبات تنتظر بدء التجهيز." count={pending.data?.meta.total} to="/orders?status=PENDING" loading={pending.isPending} error={queueError(pending)} retry={()=>void pending.refetch()}/><QueueRow title="قيد التجهيز" description="طلبات بدأ الموظفون تجهيزها." count={preparing.data?.meta.total} to="/orders?status=PREPARING" loading={preparing.isPending} error={queueError(preparing)} retry={()=>void preparing.refetch()}/><QueueRow title="جاهز للتوصيل" description="طلبات تنتظر إسنادها إلى مندوب." count={ready.data?.meta.total} to="/orders?status=READY_FOR_DELIVERY" loading={ready.isPending} error={queueError(ready)} retry={()=>void ready.refetch()}/><QueueRow title="مرتجعات في الطريق" description="مرتجعات تحتاج الاستلام والفحص." count={returning.data?.meta.total} to="/returns" loading={returning.isPending} error={queueError(returning)} retry={()=>void returning.refetch()}/></>:null}
 {canStock?<QueueRow title="طلبات مخزون معلقة" description="طلبات إدخال أو إخراج تنتظر الاعتماد أو الرفض." count={stock.data?.pagination.total} to="/stock-requests?status=PENDING" loading={stock.isPending} error={queueError(stock)} retry={()=>void stock.refetch()}/>:null}
 {canNotifications?<QueueRow title="إشعارات غير مقروءة" description="تنبيهات تحتاج مراجعتك." count={notifications.data?.count} to="/notifications" loading={notifications.isPending} error={queueError(notifications)} retry={()=>void notifications.refetch()}/>:null}
 {!canOrders&&!canStock&&!canNotifications?<p className={styles.noQueues}>لا توجد قوائم عمل متاحة للصلاحيات الحالية.</p>:null}
 </div></section>{canSales?<section className={styles.section} aria-labelledby="reports-title"><div className={styles.sectionHeader}><h2 id="reports-title">التقارير</h2></div><div className={styles.unavailable}><strong>تقارير المبيعات</strong><p>ملخص المبيعات والمرتجعات وصافي الإيرادات اعتمادًا على البيانات المسجلة فعليًا.</p><Link to="/reports">فتح التقارير</Link></div></section>:null}</>
}
