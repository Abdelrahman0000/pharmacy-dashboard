import {useState} from 'react'
import {useQueries,useQuery} from '@tanstack/react-query'
import {useSearchParams} from 'react-router-dom'
import {apiMessage} from '../../app/api'
import {useBranch} from '../../app/branch-context'
import {useAuth} from '../auth/useAuth'
import {Button} from '../../ui/Button/Button'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import {StatusPill} from '../../ui/StatusPill/StatusPill'
import {getOrder,getOrders} from '../orders/orders.api'
import type {OrderDetail,OrderListItem} from '../orders/orders.schema'
import {formatDate} from '../orders/order-format'
import styles from './ReturnsPage.module.css'
type ReturnRow=OrderListItem&{detail?:OrderDetail;detailError:boolean}
const failureLabels:Record<string,string>={CUSTOMER_ABSENT:'العميل غير موجود',CUSTOMER_REFUSED:'العميل رفض الاستلام',ADDRESS_UNREACHABLE:'العنوان غير قابل للوصول',CONTACT_FAILED:'تعذر التواصل مع العميل',OTHER:'سبب آخر'}
function statusCode(error:unknown){return error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status:undefined}
export function ReturnsPage(){
 const [params,setParams]=useSearchParams()
 const {branchId}=useBranch()
 const {session}=useAuth()
 const [selectedId,setSelectedId]=useState<number|null>(null)
 const rawPage=Number(params.get('page')||1)
 const page=Number.isInteger(rawPage)&&rawPage>0?rawPage:1
 const list=useQuery({queryKey:['returns',{page,branchId}],queryFn:()=>getOrders({page,limit:20,status:'RETURNING',branchId}),retry:false})
 const detailQueries=useQueries({queries:(list.data?.data??[]).map(order=>({queryKey:['orders','detail',order.id],queryFn:()=>getOrder(order.id),staleTime:30000,retry:false}))})
 const rows:ReturnRow[]=(list.data?.data??[]).map((order,index)=>({ ...order,detail:detailQueries[index]?.data,detailError:detailQueries[index]?.isError??false }))
 const selected=rows.find(row=>row.id===selectedId)??null
 const canProcess=session?.permissions.includes('PROCESS_DELIVERY_RETURNS')??false
 const columns:Column<ReturnRow>[]=[
  {key:'order',header:'رقم الطلب',render:row=><button type="button" className={styles.selectOrder} aria-pressed={selectedId===row.id} onClick={()=>setSelectedId(row.id)}>{row.orderNumber}</button>},
  {key:'branch',header:'الفرع',render:row=>row.branch.name},
  {key:'reason',header:'سبب الفشل',render:row=>row.detail?failureLabels[row.detail.delivery?.failureReason??'']??row.detail.delivery?.failureReason??'غير مسجل':row.detailError?'تعذر التحميل':'جارٍ التحميل'},
  {key:'driver',header:'مندوب التوصيل',render:row=>row.detail?.delivery?.trip?.driver.name??(row.detailError?'تعذر التحميل':'جارٍ التحميل')},
  {key:'failedAt',header:'وقت الفشل',render:row=>row.detail?.delivery?.failedAt?formatDate(row.detail.delivery.failedAt):row.detailError?'تعذر التحميل':'جارٍ التحميل'},
  {key:'status',header:'الحالة',render:row=><StatusPill status={row.status}/>}
 ]
 const changePage=(next:number)=>{const nextParams=new URLSearchParams(params);if(next>1)nextParams.set('page',String(next));else nextParams.delete('page');setParams(nextParams);setSelectedId(null)}
 return <>
  <PageHeader title="المرتجعات" description="متابعة الطلبات التي تعذر تسليمها وعادت إلى الفرع." actions={<Button variant="secondary" onClick={()=>void list.refetch()}>تحديث</Button>}/>
  {list.isError?<ErrorState title={statusCode(list.error)===401?'انتهت صلاحية الجلسة':statusCode(list.error)===403?'ليس لديك صلاحية عرض المرتجعات':'تعذر تحميل المرتجعات'} description={apiMessage(list.error,'تعذر الاتصال بالخادم أو أن استجابة المرتجعات لا تطابق العقد المتوقع.')} onRetry={()=>void list.refetch()}/>:<>
   <div className={styles.summary}><span>{list.isPending?'جارٍ تحميل المرتجعات…':'عدد الطلبات: '+(list.data?.meta.total??0)}</span><span>يتم عرض الطلبات بحالة «مرتجع في الطريق».</span></div>
   <DataTable columns={columns} rows={rows} rowKey={row=>String(row.id)} loading={list.isPending} empty={<EmptyState title="لا توجد مرتجعات" description="لا توجد طلبات مرتجعة في الفرع المحدد حاليًا."/>}/>
   {list.data&&list.data.meta.totalPages>1?<div className={styles.pagination}><Pagination page={list.data.meta.page} totalPages={list.data.meta.totalPages} onChange={changePage}/></div>:null}
   {selected?<section className={styles.panel} aria-labelledby="return-detail-title">
    <div className={styles.heading}><h2 id="return-detail-title">تفاصيل المرتجع · {selected.orderNumber}</h2><StatusPill status={selected.status}/></div>
    {selected.detailError?<ErrorState title="تعذر تحميل تفاصيل المرتجع" description="لم تصل استجابة تفاصيل الطلب بالشكل المتوقع." onRetry={()=>void detailQueries[rows.findIndex(row=>row.id===selected.id)]?.refetch()}/>:selected.detail?<>
     <div className={styles.grid}>
      <div className={styles.item}><span>سبب فشل التسليم</span><strong>{failureLabels[selected.detail.delivery?.failureReason??'']??selected.detail.delivery?.failureReason??'غير مسجل'}</strong></div>
      <div className={styles.item}><span>ملاحظات المندوب</span><strong>{selected.detail.delivery?.failureNotes??'لا توجد ملاحظات'}</strong></div>
      <div className={styles.item}><span>مندوب التوصيل</span><strong>{selected.detail.delivery?.trip?.driver.name??'غير محدد'}</strong></div>
      <div className={styles.item}><span>وقت فشل التسليم</span><strong>{selected.detail.delivery?.failedAt?formatDate(selected.detail.delivery.failedAt):'غير مسجل'}</strong></div>
      <div className={styles.item}><span>حالة التوصيل</span><strong>{selected.detail.delivery?.status??'غير متاحة'}</strong></div>
      <div className={styles.item}><span>حالة الرحلة</span><strong>{selected.detail.delivery?.trip?.status??'غير متاحة'}</strong></div>
     </div>
     <h3>الأصناف والتخصيصات المخزنية</h3>
     <div className={styles.allocations}>{selected.detail.items.map(item=><div className={styles.allocation} key={item.id}><strong>{item.productNameSnapshot}</strong><span>الكمية: {item.quantity}</span>{item.allocations.map(allocation=><small key={allocation.id}>دفعة {allocation.inventory.batch.batchNumber} · كمية مخصصة {allocation.quantity} · تالف مسجل {allocation.damagedQuantity}</small>)}</div>)}</div>
     {canProcess?<div className={styles.blocked} role="status"><strong>إجراءات الاستلام والفحص متوقفة مؤقتًا</strong><p>صلاحية المالك موجودة، لكن الخادم يشترط تكليف مناوبة على الفرع حتى للمالك. يلزم اعتماد BE-4 قبل تفعيل الإجراء حتى لا يظهر زر يفشل عند التنفيذ.</p></div>:<div className={styles.readOnly} role="note">العرض للقراءة فقط. استلام المرتجع وفحصه يحتاج صلاحية المالك (PROCESS_DELIVERY_RETURNS).</div>}
    </>:<p role="status">جارٍ تحميل تفاصيل المرتجع…</p>}
   </section>:null}
  </>}
 </>
}
