import {useState} from 'react'
import {useQuery} from '@tanstack/react-query'
import {Link} from 'react-router-dom'
import {useBranch} from '../app/branch-context'
import {apiMessage} from '../app/api'
import {useAuth} from '../features/auth/useAuth'
import {getOrders} from '../features/orders/orders.api'
import {getStockRequests} from '../features/stock-requests/stock-requests.api'
import {getUnreadNotificationCount} from '../features/notifications/notifications.api'
import {getDashboardSummary} from '../features/reports/reports.api'
import type {DashboardSummary} from '../features/reports/reports.schema'
import {PageHeader} from '../ui/PageHeader/PageHeader'
import {Button} from '../ui/Button/Button'
import {ErrorState} from '../ui/ErrorState/ErrorState'
import styles from './HomePage.module.css'

type QueueProps={title:string;description:string;count:number|undefined;to:string;loading:boolean;error:unknown;retry:()=>void}
function QueueRow({title,description,count,to,loading,error,retry}:QueueProps){return <div className={styles.queueRow}><div className={styles.queueCopy}><strong>{title}</strong><span>{description}</span></div><div className={styles.queueAction}>{error?<button type="button" onClick={retry}>إعادة المحاولة</button>:<><strong>{loading?'—':(count??0).toLocaleString('ar-EG')}</strong><Link to={to}>فتح القائمة</Link></>}</div></div>}
function money(value:string|number){return Number(value).toLocaleString('ar-EG',{style:'currency',currency:'EGP',maximumFractionDigits:0})}
function dateValue(date:Date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
const orderLabels:Record<string,string>={PENDING:'جديد',PREPARING:'قيد التجهيز',READY_FOR_DELIVERY:'جاهز للتوصيل',OUT_FOR_DELIVERY:'خرج للتوصيل',CANCELLATION_REQUESTED:'طلب إلغاء',RETURNING:'مرتجع',DELIVERED:'تم التسليم',CANCELLED:'ملغي'}
const roleLabels:Record<string,string>={EMPLOYEE:'موظفون',BRANCH_MANAGER:'مديرو فروع',MULTI_BRANCH_MANAGER:'مديرو عدة فروع'}
const tripLabels:Record<string,string>={PLANNED:'مخططة',IN_PROGRESS:'جارية',RETURNING:'عائدة',COMPLETED:'مكتملة',CANCELLED:'ملغاة'}

function TrendChart({data,kind}:{data:DashboardSummary['charts']['salesTrend'];kind:'sales'|'orders'|'units'}){
 const values=data.map(point=>kind==='sales'?point.sales:kind==='orders'?point.orders:point.units)
 const max=Math.max(...values,1)
 const points=values.map((value,index)=>`${data.length<=1?300:24+index*(552/(data.length-1))},${148-(value/max)*126}`).join(' ')
 return data.length?<div className={styles.trendChart}><svg viewBox="0 0 600 170" role="img" aria-label={kind==='sales'?'اتجاه المبيعات اليومي':kind==='orders'?'عدد الطلبات اليومي':'عدد الوحدات المباعة يوميًا'} preserveAspectRatio="none"><line x1="20" y1="150" x2="580" y2="150" className={styles.chartAxis}/><polyline points={points} className={kind==='sales'?styles.salesLine:styles.ordersLine}/>{values.map((value,index)=><circle key={data[index]?.date??index} cx={data.length<=1?300:24+index*(552/(data.length-1))} cy={148-(value/max)*126} r="3.5" className={kind==='sales'?styles.salesPoint:styles.ordersPoint}/>)}</svg><div className={styles.chartLabels}><span>{data[0]?.date??''}</span><span>{data[data.length-1]?.date??''}</span></div></div>:<p className={styles.chartEmpty}>لا توجد بيانات خلال الفترة المحددة.</p>
}
function BarList({items,label}:{items:{label:string;value:number;display?:string}[];label:string}){
 const max=Math.max(...items.map(item=>item.value),1)
 return items.length?<div className={styles.barList} aria-label={label}>{items.map(item=><div className={styles.barRow} key={item.label}><div className={styles.barMeta}><span>{item.label}</span><strong>{item.display??item.value.toLocaleString('ar-EG')}</strong></div><div className={styles.barTrack}><span style={{width:`${Math.max(item.value===0?0:3,(item.value/max)*100)}%`}}/></div></div>)}</div>:<p className={styles.chartEmpty}>لا توجد بيانات خلال الفترة المحددة.</p>
}

export function HomePage(){
 const {session}=useAuth()
 const {branchId}=useBranch()
 const [periodDays,setPeriodDays]=useState(30)
 const canOrders=session?.permissions.includes('VIEW_ORDERS')??false
 const canStock=session?.permissions.includes('VIEW_STOCK_REQUESTS')??false
 const canNotifications=session?.permissions.includes('VIEW_NOTIFICATIONS')??false
 const canSales=session?.permissions.includes('VIEW_SALES')??false
 const reportBranchId=session?.role.name==='COMPANY_OWNER'?undefined:branchId
 const to=dateValue(new Date())
 const fromDate=new Date()
 fromDate.setDate(fromDate.getDate()-(periodDays-1))
 const from=dateValue(fromDate)
 const dashboard=useQuery({queryKey:['home','dashboard',from,to,reportBranchId],queryFn:()=>getDashboardSummary({from,to,branchId:reportBranchId}),enabled:canSales&&(session?.role.name==='COMPANY_OWNER'||branchId!==undefined),refetchInterval:300000,retry:false})
 const pending=useQuery({queryKey:['home','orders','PENDING',branchId],queryFn:()=>getOrders({page:1,limit:1,status:'PENDING',branchId}),enabled:canOrders&&branchId!==undefined,refetchInterval:30000,retry:false})
 const preparing=useQuery({queryKey:['home','orders','PREPARING',branchId],queryFn:()=>getOrders({page:1,limit:1,status:'PREPARING',branchId}),enabled:canOrders&&branchId!==undefined,refetchInterval:30000,retry:false})
 const ready=useQuery({queryKey:['home','orders','READY_FOR_DELIVERY',branchId],queryFn:()=>getOrders({page:1,limit:1,status:'READY_FOR_DELIVERY',branchId}),enabled:canOrders&&branchId!==undefined,refetchInterval:30000,retry:false})
 const returning=useQuery({queryKey:['home','orders','RETURNING',branchId],queryFn:()=>getOrders({page:1,limit:1,status:'RETURNING',branchId}),enabled:canOrders&&branchId!==undefined,refetchInterval:30000,retry:false})
 const stock=useQuery({queryKey:['home','stock-requests',branchId],queryFn:()=>getStockRequests({page:1,limit:1,branchId,status:'PENDING'}),enabled:canStock&&branchId!==undefined,refetchInterval:30000,retry:false})
 const notifications=useQuery({queryKey:['home','notifications','unread-count'],queryFn:getUnreadNotificationCount,enabled:canNotifications,refetchInterval:30000,retry:false})
 const queueError=(query:{isError:boolean;error:unknown})=>query.isError?apiMessage(query.error,'تعذر تحميل هذا العدد من الخادم.'):undefined
 const metrics=dashboard.data?.metrics
 const metricCards=metrics?[
  {label:'إجمالي المبيعات',value:money(metrics.salesTotal),hint:'قبل خصم المرتجعات'},
  {label:'صافي المبيعات',value:money(metrics.netSales),hint:'بعد خصم المرتجعات'},
  {label:'مجمل الربح بعد المرتجعات',value:metrics.grossProfitAfterReturns===null?'غير متاح':money(metrics.grossProfitAfterReturns),hint:metrics.grossProfitAfterReturns===null?'تكلفة شراء بعض الأصناف غير مسجلة':'بعد خصم تكلفة البضاعة المرتجعة'},
  {label:'عدد الوحدات المباعة',value:metrics.soldUnits.toLocaleString('ar-EG'),hint:`صافي الوحدات بعد المرتجعات: ${metrics.netUnits.toLocaleString('ar-EG')}`},
  {label:'عمليات البيع',value:metrics.salesCount.toLocaleString('ar-EG'),hint:`متوسط البيع ${money(metrics.averageSale)}`},
  {label:'الطلبات',value:metrics.orderCount.toLocaleString('ar-EG'),hint:'إجمالي الطلبات خلال الفترة'},
  ...(metrics.activeStaff===null?[]:[{label:'الموظفون النشطون',value:metrics.activeStaff.toLocaleString('ar-EG'),hint:'ضمن نطاق الفروع المسموح'}]),
  ...(metrics.activeBranches===null?[]:[{label:'الفروع النشطة',value:metrics.activeBranches.toLocaleString('ar-EG'),hint:'ضمن نطاق صلاحياتك'}]),
  ...(metrics.availableStockUnits===null?[]:[{label:'الوحدات المتاحة بالمخزون',value:metrics.availableStockUnits.toLocaleString('ar-EG'),hint:`محجوز: ${metrics.reservedStockUnits?.toLocaleString('ar-EG')??'—'}` }]),
  ...(metrics.outOfStockProducts===null?[]:[{label:'أصناف بلا مخزون',value:metrics.outOfStockProducts.toLocaleString('ar-EG'),hint:'حسب توافر كل فرع'}]),
  ...(metrics.expiredBatches===null?[]:[{label:'دفعات منتهية',value:metrics.expiredBatches.toLocaleString('ar-EG'),hint:`قربت تنتهي: ${metrics.expiringBatches??0}` }]),
  ...(metrics.purchaseTotal===null?[]:[{label:'قيمة المشتريات المعتمدة',value:money(metrics.purchaseTotal),hint:`عدد الفواتير: ${metrics.purchaseCount??0}` }]),
  ...(metrics.activeSuppliers===null?[]:[{label:'الموردون النشطون',value:metrics.activeSuppliers.toLocaleString('ar-EG'),hint:'الموردون المتاحون'}]),
  ...(metrics.newCustomers===null?[]:[{label:'عملاء جدد',value:metrics.newCustomers.toLocaleString('ar-EG'),hint:'حسابات جديدة لديها عملية بيع خلال الفترة'}]),
  ...(metrics.uniqueCustomers===null?[]:[{label:'عملاء اشتروا',value:metrics.uniqueCustomers.toLocaleString('ar-EG'),hint:'عملاء فريدون خلال الفترة'}]),
  ...(metrics.repeatCustomerRate===null?[]:[{label:'معدل تكرار الشراء',value:`${metrics.repeatCustomerRate.toLocaleString('ar-EG')}%`,hint:`عملاء متكررون: ${metrics.repeatCustomers??0}`}])
 ]:[]
 const charts=dashboard.data?.charts
 return <><PageHeader title="الرئيسية" description={`أهلًا، ${session?.user.name??''}. دي نظرة شاملة على أداء الصيدلية والمهام الحالية.`} actions={canSales?<div className={styles.periodPicker}><label htmlFor="dashboard-period">الفترة</label><select id="dashboard-period" value={periodDays} onChange={event=>setPeriodDays(Number(event.target.value))}><option value={7}>آخر 7 أيام</option><option value={30}>آخر 30 يومًا</option><option value={90}>آخر 90 يومًا</option></select></div>:undefined}/>
 {canSales?<section className={styles.analytics} aria-labelledby="analytics-title"><div className={styles.analyticsHeader}><div><h2 id="analytics-title">مؤشرات الأداء</h2><span>تتحدث البيانات كل 5 دقائق · {dashboard.data? `${dashboard.data.from} إلى ${dashboard.data.to}` : `آخر ${periodDays} يومًا`}</span></div><Button variant="secondary" onClick={()=>void dashboard.refetch()} disabled={dashboard.isFetching}>تحديث</Button></div>{dashboard.isError?<ErrorState title="تعذر تحميل مؤشرات الأداء" description={apiMessage(dashboard.error)} onRetry={()=>void dashboard.refetch()}/>:dashboard.isPending?<p role="status">جارٍ تحميل مؤشرات الأداء…</p>:metrics?<><div className={styles.metricGrid}>{metricCards.map(card=><article className={styles.metricCard} key={card.label}><span>{card.label}</span><strong>{card.value}</strong><small>{card.hint}</small></article>)}</div><div className={styles.chartGrid}><article className={styles.chartPanel}><h3>قيمة المبيعات اليومية</h3><TrendChart data={charts?.salesTrend??[]} kind="sales"/></article><article className={styles.chartPanel}><h3>عدد الطلبات يوميًا</h3><TrendChart data={charts?.salesTrend??[]} kind="orders"/></article><article className={styles.chartPanel}><h3>الوحدات المباعة يوميًا</h3><TrendChart data={charts?.salesTrend??[]} kind="units"/></article><article className={styles.chartPanel}><h3>الطلبات حسب الحالة</h3><BarList label="الطلبات حسب الحالة" items={(charts?.ordersByStatus??[]).map(item=>({label:orderLabels[item.status]??item.status,value:item.count}))}/></article><article className={styles.chartPanel}><h3>المبيعات حسب الفرع</h3><BarList label="المبيعات حسب الفرع" items={(charts?.salesByBranch??[]).map(item=>({label:item.branchName,value:item.salesTotal,display:money(item.salesTotal)}))}/></article><article className={styles.chartPanel}><h3>المرتجعات اليومية</h3><BarList label="المرتجعات اليومية" items={(charts?.salesTrend??[]).filter(item=>item.returns>0).map(item=>({label:item.date,value:item.returns,display:money(item.returns)}))}/></article><article className={styles.chartPanel}><h3>مجمل الربح اليومي بعد المرتجعات</h3><BarList label="مجمل الربح اليومي" items={(charts?.profitTrend??[]).filter(item=>item.grossProfitAfterReturns!==null).map(item=>({label:item.date,value:item.grossProfitAfterReturns??0,display:money(item.grossProfitAfterReturns??0)}))}/></article><article className={styles.chartPanel}><h3>المشتريات المعتمدة يوميًا</h3><BarList label="المشتريات اليومية" items={(charts?.purchasesTrend??[]).map(item=>({label:item.date,value:item.amount,display:money(item.amount)}))}/></article><article className={styles.chartPanel}><h3>أعلى الموردين قيمةً للمشتريات</h3><BarList label="أعلى الموردين" items={(charts?.topSuppliers??[]).map(item=>({label:item.supplierName,value:item.amount,display:money(item.amount)}))}/></article><article className={styles.chartPanel}><h3>الأصناف الأكثر مبيعًا</h3><BarList label="الأصناف الأكثر مبيعًا" items={(charts?.topProducts??[]).map(item=>({label:item.productName,value:item.units,display:item.units.toLocaleString('ar-EG')}))}/></article><article className={styles.chartPanel}><h3>مجمل الربح قبل المرتجعات حسب الفرع</h3><BarList label="مجمل الربح حسب الفرع" items={(charts?.branchProfit??[]).filter(item=>item.grossProfit!==null).map(item=>({label:item.branchName,value:item.grossProfit??0,display:money(item.grossProfit??0)}))}/></article><article className={styles.chartPanel}><h3>الطلبات حسب خدمة التوصيل</h3><BarList label="الطلبات حسب خدمة التوصيل" items={(charts?.ordersByService??[]).map(item=>({label:({STANDARD:'عادي',EXPRESS:'سريع',SUPER_EXPRESS:'فائق السرعة',SCHEDULED:'مجدول'} as Record<string,string>)[item.service]??item.service,value:item.count}))}/></article>{charts?.stockMovementsByType.length?<article className={styles.chartPanel}><h3>حركة المخزون حسب النوع</h3><BarList label="حركة المخزون" items={charts.stockMovementsByType.map(item=>({label:({STOCK_IN:'إضافة مخزون',STOCK_OUT:'صرف مخزون',STOCK_RETURN:'مرتجع مخزون',SALE:'بيع',DAMAGED:'تالف',SALE_CANCEL:'إلغاء بيع',TRANSFER_IN:'تحويل وارد',TRANSFER_OUT:'تحويل صادر'} as Record<string,string>)[item.type]??item.type,value:item.quantity}))}/></article>:null}{charts?.staffByRole.length?<article className={styles.chartPanel}><h3>توزيع الموظفين حسب الوظيفة</h3><BarList label="توزيع الموظفين" items={charts.staffByRole.map(item=>({label:roleLabels[item.role]??item.role,value:item.count}))}/></article>:null}{charts?.tripsByStatus.length?<article className={styles.chartPanel}><h3>رحلات التوصيل حسب الحالة</h3><BarList label="رحلات التوصيل" items={charts.tripsByStatus.map(item=>({label:tripLabels[item.status]??item.status,value:item.count}))}/></article>:null}</div>{metrics.grossProfitAfterReturns===null?<p className={styles.dataNote}>الربح غير معروض كقيمة نهائية لأن تكلفة شراء بعض الوحدات المباعة غير متاحة. تغطية التكلفة المسجلة حاليًا: {metrics.costCoveragePercent.toLocaleString('ar-EG')}%.</p>:null}</>:null}</section>:null}
 <section className={styles.section} aria-labelledby="work-queues-title"><div className={styles.sectionHeader}><h2 id="work-queues-title">يحتاج إلى إجراء</h2><span>تتحدث الأعداد تلقائيًا كل 30 ثانية</span></div><div className={styles.queueList}>
 {canOrders?<><QueueRow title="طلبات جديدة" description="طلبات تنتظر بدء التجهيز." count={pending.data?.meta.total} to="/orders?status=PENDING" loading={pending.isPending} error={queueError(pending)} retry={()=>void pending.refetch()}/><QueueRow title="قيد التجهيز" description="طلبات بدأ الموظفون تجهيزها." count={preparing.data?.meta.total} to="/orders?status=PREPARING" loading={preparing.isPending} error={queueError(preparing)} retry={()=>void preparing.refetch()}/><QueueRow title="جاهز للتوصيل" description="طلبات تنتظر إسنادها إلى مندوب." count={ready.data?.meta.total} to="/orders?status=READY_FOR_DELIVERY" loading={ready.isPending} error={queueError(ready)} retry={()=>void ready.refetch()}/><QueueRow title="مرتجعات في الطريق" description="مرتجعات تحتاج الاستلام والفحص." count={returning.data?.meta.total} to="/returns" loading={returning.isPending} error={queueError(returning)} retry={()=>void returning.refetch()}/></>:null}
 {canStock?<QueueRow title="طلبات مخزون معلقة" description="طلبات إدخال أو إخراج تنتظر الاعتماد أو الرفض." count={stock.data?.pagination.total} to="/stock-requests?status=PENDING" loading={stock.isPending} error={queueError(stock)} retry={()=>void stock.refetch()}/>:null}
 {canNotifications?<QueueRow title="إشعارات غير مقروءة" description="تنبيهات تحتاج مراجعتك." count={notifications.data?.count} to="/notifications" loading={notifications.isPending} error={queueError(notifications)} retry={()=>void notifications.refetch()}/>:null}
 {!canOrders&&!canStock&&!canNotifications?<p className={styles.noQueues}>لا توجد قوائم عمل متاحة للصلاحيات الحالية.</p>:null}
 </div></section>{canSales?<section className={styles.section}><div className={styles.sectionHeader}><h2>التقارير التفصيلية</h2><Link to="/reports">فتح التقارير</Link></div><div className={styles.unavailable}><strong>تقارير المبيعات والمرتجعات</strong><p>افتح التقرير التفصيلي لاستعراض النتائج وتصفية الفترة.</p><Link to="/reports">فتح التقارير</Link></div></section>:null}</>
}
