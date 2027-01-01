import {useState,type ChangeEvent,type FormEvent} from 'react'
import {useNavigate,useParams} from 'react-router-dom'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {formatPhone} from '../../app/phone-format'
import {compactReference} from '../../app/reference-format'
import {useAuth} from '../auth/useAuth'
import {Button} from '../../ui/Button/Button'
import {ConfirmDialog} from '../../ui/ConfirmDialog/ConfirmDialog'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Field} from '../../ui/Field/Field'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {StageRail} from '../../ui/StageRail/StageRail'
import {StatusPill} from '../../ui/StatusPill/StatusPill'
import {completeTrip,collectDeliveryCash,confirmDelivery,failDelivery,resendDeliveryOtp,returnTrip,startTrip} from '../dispatch/delivery.api'
import {deliveryFailureReasons,type DeliveryFailureReason} from '../dispatch/delivery.schema'
import {cancelOrder,getOrder,markOrderReady,startPreparation} from './orders.api'
import {formatDate,formatMoney,serviceLabel} from './order-format'
import {deliveryStatusLabel,tripStatusLabel} from '../dispatch/delivery-format'
import styles from './OrderDetailPage.module.css'
type DriverAction='start'|'return'|'complete'|'collect'|'confirm'|'fail'|'resend'
const failureLabels:Record<DeliveryFailureReason,string>={CUSTOMER_ABSENT:'العميل غير موجود',CUSTOMER_REFUSED:'العميل رفض الاستلام',ADDRESS_UNREACHABLE:'العنوان غير قابل للوصول',CONTACT_FAILED:'تعذر التواصل مع العميل',OTHER:'سبب آخر'}
const eventReasonLabels:Record<string,string>={'Order created successfully':'تم إنشاء الطلب بنجاح','Order preparation started':'بدأ تجهيز الطلب','Order preparation completed':'اكتمل تجهيز الطلب','Driver assigned to delivery trip':'تم تعيين مندوب التوصيل','Delivery confirmed successfully using OTP':'تم تأكيد التسليم باستخدام رمز التحقق','Maximum OTP attempts exceeded':'تم تجاوز الحد الأقصى لمحاولات رمز التحقق','Returned products received at branch':'تم استلام المنتجات المرتجعة في الفرع','Returned products inspected and order cancelled':'تم فحص المرتجعات وإلغاء الطلب'}
function eventReasonLabel(value:string){if(value.startsWith('Cash collected:'))return 'تم تحصيل مبلغ الدفع عند الاستلام';if(value.startsWith('OTP re-sent by the driver'))return 'أعاد المندوب إرسال رمز التأكيد';if(value.startsWith('Order picked up in trip'))return 'استلم المندوب الطلب ضمن الرحلة';if(value.startsWith('Good:'))return 'تم تسجيل نتيجة فحص المرتجع';return eventReasonLabels[value]??value}
function responseStatus(error:unknown){return error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status:undefined}
export function OrderDetailPage({orderIdOverride,embedded=false}:{orderIdOverride?:number;embedded?:boolean}){
 const {id}=useParams()
 const orderId=orderIdOverride??Number(id)
 const navigate=useNavigate()
 const client=useQueryClient()
 const {session}=useAuth()
 const [confirm,setConfirm]=useState<'prepare'|'ready'|null>(null)
 const [driverAction,setDriverAction]=useState<DriverAction|null>(null)
 const [otp,setOtp]=useState('')
 const [failureReason,setFailureReason]=useState<DeliveryFailureReason>('CUSTOMER_ABSENT')
 const [failureNotes,setFailureNotes]=useState('')
 const [cancelReason,setCancelReason]=useState('')
 const query=useQuery({queryKey:['orders','detail',orderId],queryFn:()=>getOrder(orderId),enabled:Number.isInteger(orderId)&&orderId>0,retry:false})
 const mutation=useMutation({
  mutationFn:()=>confirm==='prepare'?startPreparation(orderId):confirm==='ready'?markOrderReady(orderId):Promise.reject(new Error('No order action selected')),
  onSuccess:async()=>{setConfirm(null);await Promise.all([client.invalidateQueries({queryKey:['orders']}),client.invalidateQueries({queryKey:['orders','detail',orderId]})])},
  onError:()=>setConfirm(null)
 })
 const cancelMutation=useMutation({
  mutationFn:()=>cancelOrder(orderId,cancelReason.trim()),
  onSuccess:async()=>{setCancelReason('');await Promise.all([client.invalidateQueries({queryKey:['orders']}),client.invalidateQueries({queryKey:['orders','detail',orderId]})])}
 })
 const driverMutation=useMutation<unknown,Error,DriverAction>({
  mutationFn:(action:DriverAction)=>{
   const tripId=query.data?.delivery?.trip?.id
   if(!query.data?.delivery?.trip||!tripId)throw new Error('لا توجد رحلة مرتبطة بهذا الطلب')
   if(action==='start')return startTrip(tripId)
   if(action==='return')return returnTrip(tripId)
   if(action==='complete')return completeTrip(tripId)
   if(action==='collect')return collectDeliveryCash(orderId)
   if(action==='confirm')return confirmDelivery(orderId,otp)
   if(action==='fail')return failDelivery(orderId,failureReason,failureNotes.trim()||undefined)
   return resendDeliveryOtp(orderId)
  },
  onSuccess:async()=>{setDriverAction(null);setOtp('');setFailureNotes('');await Promise.all([client.invalidateQueries({queryKey:['orders']}),client.invalidateQueries({queryKey:['orders','detail',orderId]})])}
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
 const canCancel=canManage&&(order?.status==='PENDING'||order?.status==='PREPARING'||(order?.status==='READY_FOR_DELIVERY'&&order.delivery?.status==='WAITING_DRIVER'&&order.delivery.trip===null))
 const trip=order?.delivery?.trip
 const delivery=order?.delivery
 const isAssignedDriver=Boolean(session&&session.jobTitle?.name==='DELIVERY_AGENT'&&trip&&trip.driver.id===session.user.id&&session.branches.some(branch=>branch.id===order?.branch.id&&branch.isOnDuty))
 const showDriverConfirm=driverAction==='start'||driverAction==='return'||driverAction==='complete'||driverAction==='collect'
 const driverConfirmCopy:Record<'start'|'return'|'complete'|'collect',{title:string;description:string;label:string}>={start:{title:'بدء الرحلة؟',description:'سيتم بدء الرحلة ونقل طلباتها إلى خارج للتوصيل، وإرسال رموز التأكيد للعملاء عبر البريد الإلكتروني.',label:'بدء الرحلة'},return:{title:'العودة إلى الفرع؟',description:'تأكد من إنهاء كل الطلبات وتحصيل النقد من جميع الطلبات المدفوعة عند الاستلام. بعد بدء العودة لن يمكن تسجيل التحصيل من هذه الرحلة.',label:'تأكيد العودة'},complete:{title:'إنهاء الرحلة؟',description:'سيتم إغلاق الرحلة بعد استيفاء متطلبات إنهائها.',label:'إنهاء الرحلة'},collect:{title:'تأكيد تحصيل النقد؟',description:'سيتم تسجيل مبلغ الطلب كمحصّل. تأكد من استلام المبلغ من العميل.',label:'تأكيد التحصيل'}}
 return <>
  {!embedded?<PageHeader title={order?'الطلب '+compactReference(order.orderNumber):'تفاصيل الطلب'} description="بيانات الطلب والعميل ومراحل التجهيز." actions={<Button variant="secondary" onClick={()=>navigate('/orders')}>العودة للطلبات</Button>}/>:null}
  {query.isPending?<div role="status" aria-busy="true">جارٍ تحميل تفاصيل الطلب…</div>:null}
  {order?<>
   <section className={styles.panel}>
    <div className={styles.heading}><h2>ملخص الطلب</h2><StatusPill status={order.status}/></div>
    <StageRail status={order.status}/>
    <div className={styles.grid}>
     <div className={styles.item}><span>الفرع</span><strong>{order.branch.name}</strong></div>
     <div className={styles.item}><span>العميل</span><strong>{order.user.name}</strong></div>
     <div className={styles.item}><span>هاتف الاستلام</span><strong><bdi dir="ltr">{formatPhone(order.recipientPhone)}</bdi></strong></div>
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
    {canCancel?<div className={styles.cancelForm}>
     <Field as="textarea" id="order-cancellation-reason" label="سبب إلغاء الطلب" value={cancelReason} onChange={(event:ChangeEvent<HTMLTextAreaElement>)=>setCancelReason(event.target.value)} maxLength={500} rows={3} required help="اكتب سببًا واضحًا يظهر في سجل الطلب."/>
     <Button variant="secondary" disabled={cancelMutation.isPending||cancelReason.trim().length<3} onClick={()=>{if(window.confirm('هل تريد إلغاء الطلب وفك حجز المخزون؟'))cancelMutation.mutate()}}>{cancelMutation.isPending?'جارٍ إلغاء الطلب…':'إلغاء الطلب'}</Button>
     {cancelMutation.isError?<p className={styles.error} role="alert">{apiMessage(cancelMutation.error,'تعذر إلغاء الطلب.')}</p>:null}
    </div>:null}

   </section>
   <section className={styles.panel}>
    <h2>بيانات الاستلام</h2>
    <div className={styles.grid}>
     <div className={styles.item}><span>اسم المستلم</span><strong>{order.recipientName}</strong></div>
     <div className={styles.item}><span>رقم الهاتف</span><strong><bdi dir="ltr">{formatPhone(order.recipientPhone)}</bdi></strong></div>
     <div className={styles.item}><span>ملاحظات العميل</span><strong className={styles.notes}>{order.customerNotes||'لا توجد ملاحظات'}</strong></div>
    </div>
    <div className={styles.address}><strong>العنوان المسجل للطلب</strong><p>{[order.addressSnapshot.label,order.addressSnapshot.street,order.addressSnapshot.buildingNumber?'مبنى '+order.addressSnapshot.buildingNumber:null,order.addressSnapshot.floor?'الدور '+order.addressSnapshot.floor:null,order.addressSnapshot.apartment?'شقة '+order.addressSnapshot.apartment:null,order.addressSnapshot.landmark?'علامة مميزة: '+order.addressSnapshot.landmark:null,order.addressSnapshot.zone.name,order.addressSnapshot.zone.city,order.addressSnapshot.zone.governorate].filter(Boolean).join('، ')}</p></div>
   </section>
   <section className={styles.panel}>
    <h2>أصناف الطلب</h2>
    <div className={styles.tableWrap}>
     <table className={styles.table}><thead><tr><th>الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>
      {order.items.map(item=><tr key={item.id}><td data-label="الصنف">{item.productNameSnapshot}{item.allocations.length?<div className={styles.allocations}>{item.allocations.map(allocation=><small key={allocation.id}>دفعة {allocation.inventory.batch.batchNumber} · الكمية {allocation.quantity} · الصلاحية {formatDate(allocation.inventory.batch.expiryDate)}</small>)}</div>:<small className={styles.allocationPending}>لم تُخصص دفعات لهذا الصنف بعد.</small>}</td><td data-label="الكمية">{item.quantity}</td><td data-label="سعر الوحدة">{formatMoney(item.unitPrice)}</td><td data-label="الإجمالي">{formatMoney(item.totalPrice)}</td></tr>)}
     </tbody></table>
    </div>
    <div className={styles.total}><span>الإجمالي الفرعي: {formatMoney(order.subtotal)}</span><span>رسوم التوصيل: {formatMoney(order.deliveryFee)}</span><span>الإجمالي: {formatMoney(order.totalAmount)}</span></div>
   </section>
   <section className={styles.panel}>
    <h2>التوصيل</h2>
    {delivery?<div className={styles.grid}>
     <div className={styles.item}><span>حالة التوصيل</span><strong>{deliveryStatusLabel(delivery.status)}</strong></div>
     <div className={styles.item}><span>مندوب التوصيل</span><strong>{trip?.driver.name??'لم يتم تعيين مندوب'}</strong></div>
     <div className={styles.item}><span>حالة الرحلة</span><strong>{trip?tripStatusLabel(trip.status):'لم تبدأ'}</strong></div>
     {delivery.cashCollectedAmount!==null?<div className={styles.item}><span>المبلغ المحصّل</span><strong>{formatMoney(delivery.cashCollectedAmount)}</strong></div>:null}
     {delivery.cashCollectedAt?<div className={styles.item}><span>وقت التحصيل</span><strong>{formatDate(delivery.cashCollectedAt)}</strong></div>:null}
    </div>:<p>لم يتم إنشاء سجل توصيل لهذا الطلب بعد.</p>}
    {isAssignedDriver&&delivery&&trip?<div className={styles.driverPanel}>
     <h3>إجراءات مندوب التوصيل</h3>
     {trip.status==='PLANNED'?<Button onClick={()=>setDriverAction('start')}>بدء الرحلة</Button>:null}
     {trip.status==='IN_PROGRESS'&&delivery.status==='PICKED_UP'?<div className={styles.driverForms}>
      <form onSubmit={(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();driverMutation.mutate('confirm')}}><Field id="delivery-otp" label="رمز تأكيد التسليم" value={otp} onChange={(event:ChangeEvent<HTMLInputElement>)=>setOtp(event.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} required help="أدخل الرمز الذي وصل إلى العميل عبر البريد الإلكتروني."/><Button disabled={driverMutation.isPending||otp.length!==6}>تأكيد التسليم</Button></form>
      <form onSubmit={(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();driverMutation.mutate('fail')}}><label className={styles.formLabel} htmlFor="delivery-failure-reason">سبب تعذر التسليم</label><select id="delivery-failure-reason" value={failureReason} onChange={(event:ChangeEvent<HTMLSelectElement>)=>setFailureReason(event.target.value as DeliveryFailureReason)}>{deliveryFailureReasons.map(reason=><option key={reason} value={reason}>{failureLabels[reason]}</option>)}</select><Field as="textarea" id="delivery-failure-notes" label="ملاحظات إضافية" value={failureNotes} onChange={(event:ChangeEvent<HTMLTextAreaElement>)=>setFailureNotes(event.target.value)} maxLength={500}/><Button variant="danger" disabled={driverMutation.isPending}>تسجيل فشل التسليم</Button></form>
      <Button variant="secondary" onClick={()=>driverMutation.mutate('resend')} disabled={driverMutation.isPending}>إعادة إرسال رمز التأكيد</Button>
     </div>:null}
     {trip.status==='IN_PROGRESS'&&(delivery.status==='FAILED'||delivery.status==='DELIVERED'&&(order.paymentMethod!=='CASH_ON_DELIVERY'||order.paymentStatus==='COLLECTED'))?<div className={styles.actions}><Button variant="secondary" onClick={()=>setDriverAction('return')}>العودة إلى الفرع</Button><small>تأكد من إنهاء جميع الطلبات وتحصيل مبالغ الدفع عند الاستلام قبل العودة.</small></div>:null}
     {trip.status==='RETURNING'?<Button onClick={()=>setDriverAction('complete')}>إنهاء الرحلة</Button>:null}
     {trip.status==='IN_PROGRESS'&&delivery.status==='DELIVERED'&&order.paymentStatus==='PENDING'?<Button onClick={()=>setDriverAction('collect')}>تسجيل تحصيل النقد</Button>:null}
     {trip.status==='RETURNING'&&delivery.status==='DELIVERED'&&order.paymentStatus==='PENDING'?<p className={styles.error}>لم يتم تسجيل تحصيل النقد قبل عودة الرحلة. يلزم إجراء تسوية من الفرع.</p>:null}
     {driverMutation.isError?<p className={styles.error} role="alert">{apiMessage(driverMutation.error,'تعذر تنفيذ إجراء التوصيل. حدّث الطلب وتحقق من حالته.')}</p>:null}
     {driverMutation.isSuccess?<p className={styles.driverSuccess} role="status">تم تنفيذ الإجراء بنجاح وتحديث بيانات الطلب.</p>:null}
    </div>:delivery&&trip?<div className={styles.readOnly} role="note">حالة الرحلة معروضة للمتابعة فقط. إجراءات بدء الرحلة والتسليم والعودة متاحة للمندوب المسند إلى الرحلة فقط.</div>:null}
    {delivery?.failureReason?<p className={styles.error}>سبب فشل التوصيل: {failureLabels[delivery.failureReason as DeliveryFailureReason]??delivery.failureReason}{delivery.failureNotes?' · '+delivery.failureNotes:''}</p>:null}
   </section>
   <section className={styles.panel}>
    <h2>سجل الأحداث</h2>
    {order.events.length?<ol className={styles.eventList}>{order.events.map(event=><li className={styles.event} key={event.id}><strong>{eventReasonLabel(event.reason||event.toValue||event.type)}</strong><small>{event.actor?.name??'النظام'} · {formatDate(event.createdAt)}</small></li>)}</ol>:<p>لا توجد أحداث مسجلة.</p>}
   </section>
  </>:null}
  <ConfirmDialog open={confirm!==null} onOpenChange={open=>{if(!open)setConfirm(null)}} title={confirm==='prepare'?'بدء تجهيز الطلب؟':'تأكيد جاهزية الطلب؟'} description={confirm==='prepare'?'سيتم نقل الطلب من جديد إلى قيد التجهيز.':'سيتم نقل الطلب إلى جاهز للتوصيل وإنشاء سجل توصيل.'} confirmLabel={confirm==='prepare'?'بدء التجهيز':'تأكيد الجاهزية'} onConfirm={()=>mutation.mutate()}/>
  <ConfirmDialog open={showDriverConfirm} onOpenChange={open=>{if(!open)setDriverAction(null)}} title={driverAction&&driverAction in driverConfirmCopy?driverConfirmCopy[driverAction as keyof typeof driverConfirmCopy].title:''} description={driverAction&&driverAction in driverConfirmCopy?driverConfirmCopy[driverAction as keyof typeof driverConfirmCopy].description:''} confirmLabel={driverAction&&driverAction in driverConfirmCopy?driverConfirmCopy[driverAction as keyof typeof driverConfirmCopy].label:'تأكيد'} onConfirm={()=>{if(driverAction)driverMutation.mutate(driverAction)}}/>
 </>
}
