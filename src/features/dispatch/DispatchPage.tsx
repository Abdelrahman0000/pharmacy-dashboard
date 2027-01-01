import {useEffect,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {formatPhone} from '../../app/phone-format'
import {useBranch} from '../../app/branch-context'
import {useAuth} from '../auth/useAuth'
import {getOrders} from '../orders/orders.api'
import {formatDate,formatMoney,serviceLabel} from '../orders/order-format'
import {Button} from '../../ui/Button/Button'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import {createDeliveryTrip,getEligibleDrivers} from './dispatch.api'
import styles from './DispatchPage.module.css'
function responseStatus(error:unknown){return error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status:undefined}
export function DispatchPage(){
 const {branchId}=useBranch()
 const [params,setParams]=useSearchParams()
 const requestedPage=Number(params.get('page')||1)
 const pageNumber=Number.isInteger(requestedPage)&&requestedPage>0?requestedPage:1
 const {session}=useAuth()
 const client=useQueryClient()
 const [selectedOrderIds,setSelectedOrderIds]=useState<number[]>([])
 const [driverId,setDriverId]=useState('')
 const [success,setSuccess]=useState<number|null>(null)
 useEffect(()=>{setSelectedOrderIds([]);setDriverId('');setSuccess(null)},[branchId])
 const orders=useQuery({queryKey:['dispatch','orders',{branchId,page:pageNumber}],queryFn:()=>{if(branchId===undefined)throw new Error('يجب اختيار فرع');return getOrders({page:pageNumber,limit:20,status:'READY_FOR_DELIVERY',branchId})},enabled:branchId!==undefined,refetchInterval:20000,refetchIntervalInBackground:false,retry:false})
 const drivers=useQuery({queryKey:['dispatch','drivers',branchId],queryFn:()=>{if(branchId===undefined)throw new Error('يجب اختيار فرع');return getEligibleDrivers(branchId)},enabled:branchId!==undefined,retry:false})
 const create=useMutation({mutationFn:()=>{if(branchId===undefined)throw new Error('يجب اختيار فرع');return createDeliveryTrip({branchId,driverId:Number(driverId),orderIds:selectedOrderIds})},onSuccess:async trip=>{setSuccess(trip.id);setSelectedOrderIds([]);setDriverId('');await Promise.all([client.invalidateQueries({queryKey:['orders']}),client.invalidateQueries({queryKey:['dispatch']})])},onError:async()=>{await Promise.all([client.invalidateQueries({queryKey:['dispatch','orders']}),client.invalidateQueries({queryKey:['dispatch','drivers']})])}})
 const rows=orders.data?.data??[]
 const eligibleDrivers=drivers.data??[]
 const changePage=(value:number)=>{const next=new URLSearchParams(params);if(value===1)next.delete('page');else next.set('page',String(value));setParams(next)}
 const toggleOrder=(id:number,checked:boolean)=>{setSuccess(null);setSelectedOrderIds(current=>checked?[...current,id]:current.filter(value=>value!==id))}
 const error=orders.isError?orders.error:drivers.isError?drivers.error:null
 if(branchId===undefined)return <EmptyState title="اختر فرعًا أولًا" description="حدد الفرع من الشريط العلوي لعرض الطلبات الجاهزة للتوزيع."/>
 return <>
  <PageHeader title="توزيع الطلبات" description="تجميع الطلبات الجاهزة في رحلة واحدة وتعيين مندوب مؤهل." actions={<Button variant="secondary" onClick={()=>{void orders.refetch();void drivers.refetch()}}>تحديث البيانات</Button>}/>
  {error?<ErrorState title={responseStatus(error)===401?'انتهت صلاحية الجلسة':responseStatus(error)===403?'ليس لديك صلاحية إدارة التوزيع':'تعذر تحميل بيانات التوزيع'} description={apiMessage(error,'تعذر الاتصال بالخادم أو أن الاستجابة لا تطابق العقد المتوقع.')} onRetry={()=>{void orders.refetch();void drivers.refetch()}}/>:null}
  {success!==null?<p className={styles.success} role="status">تم إنشاء الرحلة رقم {success}. افتح تفاصيل أي طلب لمتابعة حالة التوصيل.</p>:null}
  <section className={styles.panel}>
   <div className={styles.sectionHeading}><div><h2>الطلبات الجاهزة</h2><p>اختر حتى 10 طلبات من الفرع الحالي.</p></div><span>{orders.data?.meta.total??0} طلب</span></div>
   <p className={styles.notice}>قد تظل الطلبات المسندة إلى رحلة ظاهرة في هذه القائمة حتى يبدأ المندوب الرحلة. يعتمد الإسناد النهائي على حالة الطلب في الخادم.</p>
   {orders.isPending?<p role="status" aria-busy="true">جارٍ تحميل الطلبات الجاهزة…</p>:null}
   {!orders.isPending&&!orders.isError&&!rows.length?<EmptyState title="لا توجد طلبات جاهزة" description="ستظهر هنا الطلبات بعد اكتمال تجهيزها في هذا الفرع."/>:null}
   {rows.length>0?<div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>اختيار</th><th>رقم الطلب</th><th>العميل</th><th>الخدمة</th><th>الأصناف</th><th>الإجمالي</th><th>تاريخ الطلب</th></tr></thead><tbody>{rows.map(order=><tr key={order.id}><td data-label="اختيار"><input type="checkbox" aria-label={'اختيار الطلب '+order.orderNumber} checked={selectedOrderIds.includes(order.id)} disabled={!selectedOrderIds.includes(order.id)&&selectedOrderIds.length>=10} onChange={event=>toggleOrder(order.id,event.target.checked)}/></td><td data-label="رقم الطلب"><Link to={'/orders/'+order.id}>{order.orderNumber}</Link></td><td data-label="العميل">{order.user.name}<small><bdi dir="ltr">{formatPhone(order.recipientPhone)}</bdi></small></td><td data-label="الخدمة">{serviceLabel(order.service)}</td><td data-label="الأصناف">{order._count.items}</td><td data-label="الإجمالي">{formatMoney(order.totalAmount)}</td><td data-label="تاريخ الطلب">{formatDate(order.placedAt)}</td></tr>)}</tbody></table></div>:null}
   {orders.data&&orders.data.meta.totalPages>1?<div className={styles.pagination}><Pagination page={orders.data.meta.page} totalPages={orders.data.meta.totalPages} onChange={changePage}/></div>:null}
   <div className={styles.selection}><span>المحدد: {selectedOrderIds.length} / 10</span><button type="button" className={styles.textButton} onClick={()=>setSelectedOrderIds([])} disabled={!selectedOrderIds.length}>مسح التحديد</button></div>
  </section>
  <section className={styles.panel}>
   <div className={styles.sectionHeading}><div><h2>تعيين المندوب</h2><p>المندوب يجب أن يكون على رأس العمل ولا يملك رحلة نشطة.</p></div><span>{eligibleDrivers.length} متاح</span></div>
   {drivers.isPending?<p role="status" aria-busy="true">جارٍ تحميل المندوبين المؤهلين…</p>:null}
   {!drivers.isPending&&!drivers.isError&&!eligibleDrivers.length?<EmptyState title="لا يوجد مندوب مؤهل" description="تأكد من وجود موظف بعنوان DELIVERY_AGENT، وتعيينه للفرع ووضعه على رأس العمل."/>:null}
   <label className={styles.driverField}>مندوب التوصيل<select value={driverId} onChange={event=>setDriverId(event.target.value)} disabled={drivers.isPending||!eligibleDrivers.length}><option value="">اختر المندوب</option>{eligibleDrivers.map(driver=><option key={driver.id} value={driver.id}>{driver.name}{driver.phone?' · '+driver.phone:''}</option>)}</select></label>
   <div className={styles.actions}><Button onClick={()=>create.mutate()} disabled={create.isPending||selectedOrderIds.length===0||!driverId||!session?.permissions.includes('MANAGE_DELIVERY')||drivers.isError||orders.isError}>{create.isPending?'جارٍ إنشاء الرحلة…':'إنشاء الرحلة'}</Button><span>الرحلة الواحدة تقبل 10 طلبات كحد أقصى.</span></div>
   {create.isError?<p className={styles.error} role="alert">{apiMessage(create.error,'تعذر إنشاء الرحلة. حدّث البيانات وحاول مرة أخرى.')}</p>:null}
  </section>
 </>
}
