import {useQuery} from '@tanstack/react-query'
import {Link} from 'react-router-dom'
import {useBranch} from '../app/branch-context'
import {useAuth} from '../features/auth/useAuth'
import {getOrders} from '../features/orders/orders.api'
import {getStockRequests} from '../features/stock-requests/stock-requests.api'
import {getUnreadNotificationCount} from '../features/notifications/notifications.api'
import {PageHeader} from '../ui/PageHeader/PageHeader'
import {ErrorState} from '../ui/ErrorState/ErrorState'
import styles from './HomePage.module.css'

const orderQueues=[{status:'PENDING',title:'طلبات جديدة',description:'طلبات وصلت وتحتاج مراجعة',path:'/orders?status=PENDING'},{status:'PREPARING',title:'قيد التجهيز',description:'طلبات يعمل الفريق على تجهيزها',path:'/orders?status=PREPARING'},{status:'READY_FOR_DELIVERY',title:'جاهز للتوصيل',description:'طلبات تنتظر إسناد رحلة توصيل',path:'/orders?status=READY_FOR_DELIVERY'},{status:'RETURNING',title:'مرتجعات في الطريق',description:'طلبات عائدة إلى الفرع للفحص',path:'/orders?status=RETURNING'}] as const
function formatDate(value:string){return new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value))}
function statusMessage(error:unknown){return error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status===403?'ليس لديك صلاحية عرض هذه القائمة.':'تعذر تحميل البيانات من الخادم.':'تعذر تحميل البيانات.'}

export function HomePage(){
 const {session}=useAuth()
 const {branchId}=useBranch()
 const canViewOrders=Boolean(session?.permissions.includes('VIEW_ORDERS'))
 const canViewStock=Boolean(session?.permissions.includes('VIEW_STOCK_REQUESTS'))
 const orders=useQuery({queryKey:['home','orders',branchId],queryFn:()=>Promise.all(orderQueues.map(queue=>getOrders({page:1,limit:5,status:queue.status,branchId}))),enabled:canViewOrders&&Boolean(branchId),refetchInterval:30000,retry:false})
 const stock=useQuery({queryKey:['home','stock-requests',branchId],queryFn:()=>getStockRequests({page:1,limit:5,branchId,status:'PENDING'}),enabled:canViewStock&&Boolean(branchId),refetchInterval:30000,retry:false})
 const notifications=useQuery({queryKey:['notifications','unread-count'],queryFn:getUnreadNotificationCount,refetchInterval:30000,retry:false})
 return <>
  <PageHeader title="الرئيسية" description="قوائم العمل التي تحتاج إلى متابعة داخل الفرع."/>
  <section className={styles.greeting}>
   <div><h2>أهلًا، {session?.user.name}</h2><p>{session?.role.name} · {session?.jobTitle?.name||'بدون مسمى وظيفي'}</p></div>
   <div className={styles.unread}><span>إشعارات غير مقروءة</span><strong>{notifications.isError?'—':(notifications.data?.count??0).toLocaleString('ar-EG')}</strong></div>
  </section>
  {canViewOrders?<section className={styles.section}>
   <div className={styles.sectionHeading}><h2>الطلبات</h2><Link to="/orders">عرض كل الطلبات</Link></div>
   {orders.isError?<ErrorState title="تعذر تحميل طوابير الطلبات" description={statusMessage(orders.error)} onRetry={()=>void orders.refetch()}/>:<div className={styles.queueGrid}>
    {orderQueues.map((queue,index)=>{const result=orders.data?.[index];return <Link className={styles.queue} key={queue.status} to={queue.path}>
     <div className={styles.queueTop}><h3>{queue.title}</h3><strong>{orders.isPending?'…':(result?.meta.total??0).toLocaleString('ar-EG')}</strong></div>
     <p>{queue.description}</p>
     <ul>{(result?.data??[]).slice(0,4).map(order=><li key={order.id}><span>{order.orderNumber} · {order.user.name}</span><time>{formatDate(order.placedAt)}</time></li>)}</ul>
     {!orders.isPending&&result?.data.length===0?<span className={styles.empty}>لا توجد طلبات في هذه القائمة.</span>:null}
     <span className={styles.open}>فتح القائمة المفلترة ←</span>
    </Link>})}
   </div>}
  </section>:<section className={styles.unavailable}><h2>الطلبات</h2><p>غير متاح لحسابك لعدم توفر صلاحية عرض الطلبات.</p></section>}
  {canViewStock?<section className={styles.section}>
   <div className={styles.sectionHeading}><h2>طلبات المخزون المعلقة</h2><Link to="/stock-requests?status=PENDING">عرض كل الطلبات</Link></div>
   {stock.isError?<ErrorState title="تعذر تحميل طلبات المخزون" description={statusMessage(stock.error)} onRetry={()=>void stock.refetch()}/>:<div className={styles.stockQueue}>
    <div className={styles.stockSummary}><strong>{stock.isPending?'…':(stock.data?.pagination.total??0).toLocaleString('ar-EG')}</strong><span>طلبًا ينتظر الاعتماد أو الرفض</span></div>
    {stock.data?.data.map(request=><Link key={request.id} to="/stock-requests?status=PENDING" className={styles.stockRow}><span>#{request.id} · {request.type==='STOCK_IN'?'إدخال مخزون':'إخراج مخزون'}</span><strong>{request.batch?.product.name??request.product?.name??'منتج غير محدد'}</strong><span>{request.quantity.toLocaleString('ar-EG')} وحدة</span><small>{request.branch.name}</small></Link>)}
    {!stock.isPending&&stock.data?.data.length===0?<p className={styles.empty}>لا توجد طلبات مخزون معلقة.</p>:null}
   </div>}
  </section>:<section className={styles.unavailable}><h2>طلبات المخزون</h2><p>غير متاح لحسابك لعدم توفر صلاحية عرض طلبات المخزون.</p></section>}
  <section className={styles.section}>
   <div className={styles.sectionHeading}><h2>غير متاح بعد</h2></div>
   <div className={styles.unavailableGrid}>
    <div><strong>مستويات المخزون والنواقص</strong><span>يتطلب إصدار إدارة المخزون.</span></div>
    <div><strong>تنبيهات قرب انتهاء الصلاحية</strong><span>يتطلب بيانات وتقارير صلاحية المخزون.</span></div>
    <div><strong>المشتريات والموردون</strong><span>يتطلب إصدار المخزون والمال.</span></div>
    <div><strong>التقارير المالية والتشغيلية</strong><span>لا توجد واجهة تقارير معتمدة في الإصدار الحالي.</span></div>
   </div>
  </section>
 </>
}
