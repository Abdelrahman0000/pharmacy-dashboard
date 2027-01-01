import {useState} from 'react'
import {useQuery} from '@tanstack/react-query'
import {useBranch} from '../../app/branch-context'
import {useAuth} from '../auth/useAuth'
import {apiMessage} from '../../app/api'
import {getReportsSummary} from './reports.api'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Button} from '../../ui/Button/Button'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import styles from './ReportsPage.module.css'
function displayPeriodDate(value:string){const date=new Date(value+'T00:00:00.000Z');return Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeZone:'UTC'}).format(date)}
const orderLabels:Record<string,string>={PENDING:'جديد',PREPARING:'قيد التجهيز',READY_FOR_DELIVERY:'جاهز للتوصيل',OUT_FOR_DELIVERY:'خرج للتوصيل',CANCELLATION_REQUESTED:'طلب إلغاء',RETURNING:'مرتجع',DELIVERED:'تم التسليم',CANCELLED:'ملغي'}
function money(value:string|number){return Number(value).toLocaleString('ar-EG',{style:'currency',currency:'EGP',maximumFractionDigits:2})}
function StatusChart({items}:{items:{status:string;count:number}[]}){const max=Math.max(...items.map(item=>item.count),1);return items.length?<div className={styles.statusChart} role="img" aria-label="الطلبات حسب الحالة">{items.map((item,index)=><div className={styles.statusBar} key={item.status}><strong>{item.count.toLocaleString('ar-EG')}</strong><div><span style={{height:`${Math.max(item.count===0?0:(item.count/max)*100,3)}%`}}/></div><small>{orderLabels[item.status]??item.status}</small></div>)}</div>:<p>لا توجد طلبات في الفترة المحددة.</p>}
export function ReportsPage(){
 const {branchId}=useBranch()
 const {session}=useAuth()
 const reportBranchId=session?.role.name==='COMPANY_OWNER'?undefined:branchId
 const [from,setFrom]=useState('')
 const [to,setTo]=useState('')
 const report=useQuery({queryKey:['reports','summary',from,to,reportBranchId],queryFn:()=>getReportsSummary({from:from||undefined,to:to||undefined,branchId:reportBranchId}),enabled:session?.role.name==='COMPANY_OWNER'||branchId!==undefined,retry:false})
 const refresh=()=>void report.refetch()
 return <>
  <PageHeader title="التقارير" description="ملخص المبيعات والمرتجعات والطلبات خلال الفترة المحددة." actions={<Button variant="secondary" onClick={refresh}>تحديث التقرير</Button>}/>
  <section className={styles.filters}><label>من تاريخ<input type="date" lang="ar-EG" dir="ltr" value={from} max={to||undefined} onChange={event=>setFrom(event.target.value)}/></label><label>إلى تاريخ<input type="date" lang="ar-EG" dir="ltr" value={to} min={from||undefined} onChange={event=>setTo(event.target.value)}/></label><Button variant="secondary" onClick={()=>{setFrom('');setTo('')}}>آخر 30 يومًا</Button></section>
  {session?.role.name!=='COMPANY_OWNER'&&branchId===undefined?<EmptyState title="اختر فرعًا أولًا" description="حدد الفرع من الشريط العلوي لعرض تقاريره."/>:report.isError?<ErrorState title="تعذر تحميل التقارير" description={apiMessage(report.error)} onRetry={refresh}/>:report.isPending?<p role="status">جارٍ تجهيز التقرير…</p>:report.data?<><section className={styles.metrics}><article><span>إجمالي المبيعات</span><strong>{money(report.data.salesTotal)}</strong></article><article><span>صافي المبيعات</span><strong>{money(Number(report.data.salesTotal)-Number(report.data.returnsTotal))}</strong></article><article><span>عدد عمليات البيع</span><strong>{report.data.salesCount.toLocaleString('ar-EG')}</strong></article><article><span>متوسط قيمة البيع</span><strong>{money(report.data.averageSale)}</strong></article><article><span>قيمة المرتجعات</span><strong>{money(report.data.returnsTotal)}</strong><small>{report.data.returnsCount.toLocaleString('ar-EG')} عملية مرتجع</small></article></section><section className={styles.panel}><h2>الطلبات حسب الحالة</h2><StatusChart items={report.data.ordersByStatus}/></section><section className={styles.panel}><h2>المبيعات حسب الفرع</h2>{report.data.salesByBranch.length?<div className={styles.tableWrap}><table><thead><tr><th>الفرع</th><th>عدد المبيعات</th><th>الإجمالي</th></tr></thead><tbody>{report.data.salesByBranch.map(item=><tr key={item.branchId}><td data-label="الفرع">{item.branchName}</td><td data-label="عدد المبيعات">{item.salesCount.toLocaleString('ar-EG')}</td><td data-label="الإجمالي">{money(item.salesTotal)}</td></tr>)}</tbody></table></div>:<p>لا توجد مبيعات في الفترة المحددة.</p>}</section><p className={styles.period}>الفترة: <bdi dir="ltr">{displayPeriodDate(report.data.from)}</bdi> إلى <bdi dir="ltr">{displayPeriodDate(report.data.to)}</bdi></p></>:null}
 </>
}
