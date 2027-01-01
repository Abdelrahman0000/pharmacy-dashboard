import {useParams,Link} from 'react-router-dom'
import {useQuery} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {compactReference} from '../../app/reference-format'
import {formatPhone} from '../../app/phone-format'
import {formatPhone} from '../../app/phone-format'
import {getDeliveryTrip} from './trips.api'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import styles from './DispatchPage.module.css'
const labels:Record<string,string>={PLANNED:'مخططة',IN_PROGRESS:'جارية',RETURNING:'عودة للفرع',COMPLETED:'مكتملة',CANCELLED:'ملغاة'}
export function DeliveryTripDetailPage(){
 const {id}=useParams()
 const tripId=Number(id)
 const valid=Number.isInteger(tripId)&&tripId>0
 const trip=useQuery({queryKey:['delivery','trip',tripId],queryFn:()=>getDeliveryTrip(tripId),enabled:valid,retry:false})
 if(!valid)return <ErrorState title="رقم رحلة غير صالح" description="تحقق من رابط الرحلة."/>
 if(trip.isError)return <ErrorState title="تعذر تحميل تفاصيل الرحلة" description={apiMessage(trip.error)} onRetry={()=>void trip.refetch()}/>
 if(trip.isPending)return <p role="status">جارٍ تحميل تفاصيل الرحلة…</p>
 if(!trip.data)return <EmptyState title="الرحلة غير موجودة" description="تعذر العثور على الرحلة المطلوبة."/>
 const item=trip.data
 return <>
  <PageHeader title={'تفاصيل الرحلة #'+item.id} description={item.branch.name+' · '+labels[item.status]} actions={<Link to="/delivery/trips">العودة لسجل الرحلات</Link>}/>
  <section className={styles.panel}><div className={styles.sectionHeading}><div><h2>بيانات الرحلة</h2><p>المندوب: {item.driver.name} · {item.driver.phone?<bdi dir="ltr">{formatPhone(item.driver.phone)}</bdi>:'لا يوجد هاتف'}</p></div><span>{item.deliveries.length} طلب</span></div><p>الحالة: {labels[item.status]??item.status}</p><p>تاريخ الإنشاء: {new Date(item.createdAt).toLocaleString('ar-EG')}</p>{item.startedAt?<p>بدأت: {new Date(item.startedAt).toLocaleString('ar-EG')}</p>:null}{item.completedAt?<p>انتهت: {new Date(item.completedAt).toLocaleString('ar-EG')}</p>:null}</section>
  <section className={styles.panel}><div className={styles.sectionHeading}><div><h2>محطات الرحلة</h2><p>ترتيب الطلبات كما تم إسنادها للمندوب.</p></div></div>{item.deliveries.length?<div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>المحطة</th><th>الطلب</th><th>العميل</th><th>الهاتف</th><th>حالة التوصيل</th><th>حالة الطلب</th><th>التفاصيل</th></tr></thead><tbody>{item.deliveries.map(stop=><tr key={stop.id}><td data-label="المحطة">{stop.stopOrder??'—'}</td><td data-label="الطلب"><bdi dir="ltr" title={stop.order.orderNumber}>{compactReference(stop.order.orderNumber)}</bdi></td><td data-label="العميل">{stop.order.recipientName}</td><td data-label="الهاتف"><bdi dir="ltr">{formatPhone(stop.order.recipientPhone)}</bdi></td><td data-label="حالة التوصيل">{stop.status}</td><td data-label="حالة الطلب">{stop.order.status}</td><td data-label="التفاصيل"><Link to={'/orders/'+stop.order.id}>فتح الطلب</Link></td></tr>)}</tbody></table></div>:<EmptyState title="لا توجد محطات" description="لا تحتوي الرحلة على طلبات."/>}</section>
 </>
}
