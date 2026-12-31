import {useEffect,useMemo,useState} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {useBranch} from '../../app/branch-context'
import {Button} from '../../ui/Button/Button'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {StatusPill} from '../../ui/StatusPill/StatusPill'
import {getOrders,type OrderFilters} from '../orders/orders.api'
import type {OrderListItem} from '../orders/orders.schema'
import {formatDate,formatMoney,serviceLabel} from '../orders/order-format'
import {createDeliveryTrip,getEligibleDrivers} from './dispatch.api'
import styles from './DispatchPage.module.css'
function statusCode(error:unknown){return error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status:undefined}
export function DispatchPage(){
 const {branchId}=useBranch()
 const client=useQueryClient()
 const [selected,setSelected]=useState<number[]>([])
 const [driverId,setDriverId]=useState('')
 const [createdTrip,setCreatedTrip]=useState<number|null>(null)
 useEffect(()=>{setSelected([]);setDriverId('');setCreatedTrip(null)},[branchId])
 const filters:OrderFilters={page:1,limit:100,status:'READY_FOR_DELIVERY',branchId}
 const orders=useQuery({queryKey:['dispatch','ready',{branchId}],queryFn:()=>getOrders(filters),enabled:branchId!==undefined,refetchInterval:20000,retry:false})
 const drivers=useQuery({queryKey:['dispatch','drivers',branchId],queryFn:()=>getEligibleDrivers(branchId!),enabled:branchId!==undefined,retry:false})
 const readyOrders=useMemo(()=>orders.data?.data??[],[orders.data])
 const mutation=useMutation({mutationFn:()=>createDeliveryTrip({branchId:branchId!,driverId:Number(driverId),orderIds:selected}),onSuccess:async trip=>{setCreatedTrip(trip.id);setSelected([]);setDriverId('');await Promise.all([client.invalidateQueries({queryKey:['dispatch']}),client.invalidateQueries({queryKey:['orders']})])}})
 const toggle=(id:number,checked:boolean)=>setSelected(current=>checked?[...current,id]:current.filter(value=>value!==id))
 const selectableOrders=readyOrders.slice(0,10)
 const allSelected=selectableOrders.length>0&&selectableOrders.every(order=>selected.includes(order.id))
 const toggleAll=()=>setSelected(allSelected?[]:selectableOrders.map(order=>order.id))
 const driverError=statusCode(drivers.error)
 const orderError=statusCode(orders.error)
 return <div className={styles.page}>
  <PageHeader title="التوزيع" description="تجميع الطلبات الجاهزة وإسنادها إلى مندوب متاح في الفرع الحالي." actions={<Button variant="secondary" onClick={()=>{void orders.refetch();void drivers.refetch()}}>تحديث البيانات</Button>}/>
  {branchId===undefined?<ErrorState title="اختر الفرع أولاً" description="حدد الفرع من الشريط العلوي لعرض الطلبات والسائقين المتاحين."/>:null}
  {createdTrip!==null?<div className={styles.success} role="status">تم إنشاء رحلة رقم {createdTrip} بنجاح، وأُسندت إليها الطلبات المحددة.</div>:null}
  {orders.isError?<ErrorState title={orderError===401?'انتهت صلاحية الجلسة':orderError===403?'ليس لديك صلاحية عرض الطلبات':'تعذر تحميل الطلبات الجاهزة'} description={apiMessage(orders.error,'تعذر الاتصال بالخادم أو أن استجابة الطلبات لا تطابق العقد المتوقع.')} onRetry={()=>void orders.refetch()}/>:null}
  {drivers.isError?<ErrorState title={driverError===401?'انتهت صلاحية الجلسة':driverError===403?'ليس لديك صلاحية إدارة التوصيل':'تعذر تحميل المندوبين المتاحين'} description={apiMessage(drivers.error,'تعذر الاتصال بالخادم أو أن استجابة المندوبين لا تطابق العقد المتوقع.')} onRetry={()=>void drivers.refetch()}/>:null}
  {!orders.isError&&!drivers.isError?<>
   <section className={styles.panel}>
    <div className={styles.panelHeader}><h2>الطلبات الجاهزة للتوصيل</h2><span className={styles.count}>{orders.isPending?'جارٍ التحميل…':readyOrders.length+' طلب'}</span></div>
    {orders.isPending?<div role="status" aria-busy="true">جارٍ تحميل قائمة الطلبات…</div>:readyOrders.length===0?<EmptyState title="لا توجد طلبات جاهزة" description="ستظهر هنا الطلبات بعد اكتمال تجهيزها في شاشة الطلبات."/>:<>
     <div className={styles.toolbar}><label className={styles.selection}><input type="checkbox" checked={allSelected} onChange={toggleAll}/><span>تحديد أول 10 طلبات / إلغاء التحديد</span></label><span className={styles.count}>المحدد: {selected.length} من 10</span></div>
     <div className={styles.orderGrid}>{readyOrders.map((order:OrderListItem)=><label className={styles.orderCard} key={order.id}><input type="checkbox" checked={selected.includes(order.id)} disabled={!selected.includes(order.id)&&selected.length>=10} onChange={event=>toggle(order.id,event.target.checked)}/><span className={styles.order}><strong>{order.orderNumber}</strong><span>{order.user.name} · {order.recipientPhone}</span><span className={styles.muted}>{order.branch.name} · {serviceLabel(order.service)}</span><span className={styles.muted}>{order._count.items} أصناف · {formatMoney(order.totalAmount)} · {formatDate(order.placedAt)}</span><StatusPill status={order.status}/></span></label>)}</div>
    </>}
   </section>
   <section className={styles.panel}>
    <div className={styles.panelHeader}><h2>إسناد رحلة جديدة</h2><span className={styles.count}>حد أقصى 10 طلبات لكل رحلة</span></div>
    <div className={styles.filters}><label className={styles.field}>مندوب التوصيل<select value={driverId} onChange={event=>setDriverId(event.target.value)} disabled={drivers.isPending||!drivers.data?.length}><option value="">{drivers.isPending?'جارٍ تحميل المندوبين…':drivers.data?.length?'اختر مندوباً متاحاً':'لا يوجد مندوبون متاحون'}</option>{drivers.data?.map(driver=><option key={driver.id} value={driver.id}>{driver.name}{driver.phone?' · '+driver.phone:''}</option>)}</select></label></div>
    <div className={styles.actions}><span className={styles.notice}>سيتم إنشاء الرحلة بحالة «مخططة» ولن يبدأ المندوب رحلته تلقائياً.</span><Button disabled={!branchId||selected.length===0||selected.length>10||!driverId||mutation.isPending||!drivers.data?.some(driver=>driver.id===Number(driverId))} loading={mutation.isPending} onClick={()=>{setCreatedTrip(null);mutation.mutate()}}>إنشاء الرحلة وإسناد الطلبات</Button></div>
    {mutation.isError?<p className={styles.error} role="alert">{apiMessage(mutation.error,'تعذر إنشاء الرحلة. قد تكون الطلبات تغيرت حالتها أو لم يعد المندوب متاحاً.')}</p>:null}
   </section>
  </>:null}
 </div>
}
