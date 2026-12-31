import {useState} from 'react'
import {useNavigate,useParams} from 'react-router-dom'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {useAuth} from '../auth/useAuth'
import {Button} from '../../ui/Button/Button'
import {ConfirmDialog} from '../../ui/ConfirmDialog/ConfirmDialog'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {StageRail} from '../../ui/StageRail/StageRail'
import {StatusPill} from '../../ui/StatusPill/StatusPill'
import {getOrder,markOrderReady,startPreparation} from './orders.api'
import {formatDate,formatMoney,serviceLabel} from './order-format'
import styles from './OrderDetailPage.module.css'
function responseStatus(error:unknown){return error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status:undefined}
export function OrderDetailPage(){
 const {id}=useParams()
 const orderId=Number(id)
 const navigate=useNavigate()
 const client=useQueryClient()
 const {session}=useAuth()
 const [confirm,setConfirm]=useState<'prepare'|'ready'|null>(null)
 const query=useQuery({queryKey:['orders','detail',orderId],queryFn:()=>getOrder(orderId),enabled:Number.isInteger(orderId)&&orderId>0,retry:false})
 const mutation=useMutation({
  mutationFn:()=>confirm==='prepare'?startPreparation(orderId):confirm==='ready'?markOrderReady(orderId):Promise.reject(new Error('No order action selected')),
  onSuccess:async()=>{setConfirm(null);await Promise.all([client.invalidateQueries({queryKey:['orders']}),client.invalidateQueries({queryKey:['orders','detail',orderId]})])},
  onError:()=>setConfirm(null)
 })
 if(!Number.isInteger(orderId)||orderId<1)return <ErrorState title="رقم طلب غير صالح" description="رابط الطلب لا يحتوي على رقم صحيح." onRetry={()=>navigate('/orders')}/>
 if(query.isError){
  const status=responseStatus(query.error)
  return <ErrorState title={status===401?'انتهت صلاحية الجلسة':status===403?'ليس لديك صلاحية عرض هذا الطلب':status===404?'الطلب غير موجود':'تعذر تحميل تفاصيل الطلب'} description={apiMessage(query.error,'تعذر الاتصال بالخادم أو أن استجابة الطلب لا تطابق العقد المتوقع.')} onRetry={()=>void query.refetch()}/>
 }
 const order=query.data
 const canManage=session?.permissions.includes('MANAGE_ORDERS')??false
 const canPrepare=canManage&&order?.status==='PENDING'
 const canReady=canManage&&order?.status==='PREPARING'
 return <>
  <PageHeader title={order?'الطلب '+order.orderNumber:'تفاصيل الطلب'} description="بيانات الطلب والعميل ومراحل التجهيز." actions={<Button variant="secondary" onClick={()=>navigate('/orders')}>العودة للطلبات</Button>}/>
  {query.isPending?<div role="status" aria-busy="true">جارٍ تحميل تفاصيل الطلب…</div>:null}
  {order?<>
   <section className={styles.panel}>
    <div className={styles.heading}><h2>ملخص الطلب</h2><StatusPill status={order.status}/></div>
    <StageRail status={order.status}/>
    <div className={styles.grid}>
     <div className={styles.item}><span>الفرع</span><strong>{order.branch.name}</strong></div>
     <div className={styles.item}><span>العميل</span><strong>{order.user.name}</strong></div>
     <div className={styles.item}><span>هاتف الاستلام</span><strong>{order.recipientPhone}</strong></div>
     <div className={styles.item}><span>نوع الخدمة</span><strong>{serviceLabel(order.service)}</strong></div>
     <div className={styles.item}><span>تاريخ الطلب</span><strong>{formatDate(order.placedAt)}</strong></div>
     <div className={styles.item}><span>موعد التجهيز النهائي</span><strong>{formatDate(order.prepareByAt)}</strong></div>
     <div className={styles.item}><span>طريقة الدفع</span><strong>{order.paymentMethod==='CASH_ON_DELIVERY'?'الدفع عند الاستلام':order.paymentMethod}</strong></div>
     <div className={styles.item}><span>حالة الدفع</span><strong>{order.paymentStatus==='PENDING'?'معلق':order.paymentStatus==='COLLECTED'?'تم التحصيل':order.paymentStatus}</strong></div>
     <div className={styles.item}><span>جهّز الطلب</span><strong>{order.preparedBy?.name??'لم يبدأ التجهيز'}</strong></div>
    </div>
    <div className={styles.actions}>
     {canPrepare?<Button onClick={()=>setConfirm('prepare')}>بدء التجهيز</Button>:null}
     {canReady?<Button onClick={()=>setConfirm('ready')}>تحديد كجاهز للتوصيل</Button>:null}
    </div>
    {mutation.isError?<p className={styles.error} role="alert">{apiMessage(mutation.error,'تعذر تحديث حالة الطلب.')}</p>:null}
   </section>
   <section className={styles.panel}>
    <h2>بيانات الاستلام</h2>
    <div className={styles.grid}>
     <div className={styles.item}><span>اسم المستلم</span><strong>{order.recipientName}</strong></div>
     <div className={styles.item}><span>رقم الهاتف</span><strong>{order.recipientPhone}</strong></div>
     <div className={styles.item}><span>ملاحظات العميل</span><strong className={styles.notes}>{order.customerNotes||'لا توجد ملاحظات'}</strong></div>
    </div>
   </section>
   <section className={styles.panel}>
    <h2>أصناف الطلب</h2>
    <div className={styles.tableWrap}>
     <table className={styles.table}><thead><tr><th>الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>
      {order.items.map(item=><tr key={item.id}><td data-label="الصنف">{item.productNameSnapshot}</td><td data-label="الكمية">{item.quantity}</td><td data-label="سعر الوحدة">{formatMoney(item.unitPrice)}</td><td data-label="الإجمالي">{formatMoney(item.totalPrice)}</td></tr>)}
     </tbody></table>
    </div>
    <div className={styles.total}><span>الإجمالي الفرعي: {formatMoney(order.subtotal)}</span><span>رسوم التوصيل: {formatMoney(order.deliveryFee)}</span><span>الإجمالي: {formatMoney(order.totalAmount)}</span></div>
   </section>
   <section className={styles.panel}>
    <h2>التوصيل</h2>
    {order.delivery?<div className={styles.grid}>
     <div className={styles.item}><span>حالة التوصيل</span><strong>{order.delivery.status}</strong></div>
     <div className={styles.item}><span>مندوب التوصيل</span><strong>{order.delivery.trip?.driver.name??'لم يتم تعيين مندوب'}</strong></div>
     <div className={styles.item}><span>حالة الرحلة</span><strong>{order.delivery.trip?.status??'لم تبدأ'}</strong></div>
    </div>:<p>لم يتم إنشاء سجل توصيل لهذا الطلب بعد.</p>}
   </section>
   <section className={styles.panel}>
    <h2>سجل الأحداث</h2>
    {order.events.length?<ol className={styles.eventList}>{order.events.map(event=><li className={styles.event} key={event.id}><strong>{event.reason||event.toValue||event.type}</strong><small>{event.actor?.name??'النظام'} · {formatDate(event.createdAt)}</small></li>)}</ol>:<p>لا توجد أحداث مسجلة.</p>}
   </section>
  </>:null}
  <ConfirmDialog open={confirm!==null} onOpenChange={open=>{if(!open)setConfirm(null)}} title={confirm==='prepare'?'بدء تجهيز الطلب؟':'تأكيد جاهزية الطلب؟'} description={confirm==='prepare'?'سيتم نقل الطلب من جديد إلى قيد التجهيز.':'سيتم نقل الطلب إلى جاهز للتوصيل وإنشاء سجل توصيل.'} confirmLabel={confirm==='prepare'?'بدء التجهيز':'تأكيد الجاهزية'} onConfirm={()=>mutation.mutate()}/>
 </>
}
