import {useMemo} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {useQuery} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {useBranch} from '../../app/branch-context'
import {Button} from '../../ui/Button/Button'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {FilterBar} from '../../ui/FilterBar/FilterBar'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import {StatusPill} from '../../ui/StatusPill/StatusPill'
import {getOrders} from './orders.api'
import {orderStatuses,type OrderListItem} from './orders.schema'
import {formatDate,formatMoney,serviceLabel} from './order-format'
import styles from './OrdersPage.module.css'
const statuses=[['','كل الحالات'],['PENDING','جديد'],['PREPARING','قيد التجهيز'],['READY_FOR_DELIVERY','جاهز للتوصيل'],['OUT_FOR_DELIVERY','خرج للتوصيل'],['CANCELLATION_REQUESTED','طلب إلغاء'],['RETURNING','مرتجع في الطريق'],['DELIVERED','تم التسليم'],['CANCELLED','ملغي']]
export function OrdersPage(){const [params,setParams]=useSearchParams();const {branchId}=useBranch();const requestedPage=Number(params.get('page')||1);const page=Number.isInteger(requestedPage)&&requestedPage>0?requestedPage:1;const requestedStatus=params.get('status')||'';const status=orderStatuses.includes(requestedStatus as typeof orderStatuses[number])?requestedStatus:'';const query=useQuery({queryKey:['orders',{page,status,branchId}],queryFn:()=>getOrders({page,limit:20,status:status||undefined,branchId}),refetchInterval:20000,retry:false});const columns=useMemo<Column<OrderListItem>[]>(()=>[{key:'order',header:'رقم الطلب',render:row=><Link className={styles.orderLink} to={'/orders/'+row.id}>{row.orderNumber}</Link>},{key:'customer',header:'العميل',render:row=><span>{row.user.name}<small> · {row.recipientPhone}</small></span>},{key:'branch',header:'الفرع',render:row=>row.branch.name},{key:'status',header:'الحالة',render:row=><StatusPill status={row.status}/>},{key:'service',header:'الخدمة',render:row=>serviceLabel(row.service)},{key:'items',header:'الأصناف',render:row=>row._count.items},{key:'total',header:'الإجمالي',render:row=><span className={styles.amount}>{formatMoney(row.totalAmount)}</span>},{key:'placed',header:'تاريخ الطلب',render:row=>formatDate(row.placedAt)}],[])
const change=(key:'page'|'status',value:string)=>{const next=new URLSearchParams(params);if(value)next.set(key,value);else next.delete(key);if(key==='status')next.delete('page');setParams(next)}
const errorStatus=query.error&&typeof query.error==='object'&&'response' in query.error?(query.error as {response?:{status?:number}}).response?.status:undefined
return <><PageHeader title="الطلبات" description="متابعة طلبات العملاء وتجهيزها داخل الفروع." actions={<Button variant="secondary" onClick={()=>void query.refetch()}>تحديث</Button>}/><FilterBar><label className={styles.field}>حالة الطلب<select value={status} onChange={event=>change('status',event.target.value)}>{statuses.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label></FilterBar>{query.isError?<ErrorState title={errorStatus===401?'انتهت صلاحية الجلسة':errorStatus===403?'ليس لديك صلاحية عرض الطلبات':'تعذر تحميل الطلبات'} description={apiMessage(query.error,'تعذر الاتصال بالخادم أو أن استجابة الطلبات لا تطابق العقد المتوقع.')} onRetry={()=>void query.refetch()}/>:<><div className={styles.summary}><span>{query.isPending?'جارٍ تحميل الطلبات…':'إجمالي النتائج: '+(query.data?.meta.total??0)}</span><span>يتم التحديث تلقائيًا كل 20 ثانية</span></div><DataTable columns={columns} rows={query.data?.data??[]} rowKey={row=>String(row.id)} loading={query.isPending} empty={<EmptyState title="لا توجد طلبات" description="لا توجد طلبات تطابق عوامل التصفية الحالية."/>}/>{query.data&&query.data.meta.totalPages>1?<div className={styles.pagination}><Pagination page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={value=>change('page',String(value))}/></div>:null}</>}</>}
