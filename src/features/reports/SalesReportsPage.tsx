import {useState} from 'react'
import {useQuery} from '@tanstack/react-query'
import {useBranch} from '../../app/branch-context'
import {useAuth} from '../auth/useAuth'
import {apiMessage} from '../../app/api'
import {getSalesReport} from './reports.api'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Button} from '../../ui/Button/Button'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import styles from './SalesReportsPage.module.css'
function localDate(date:Date){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')}
function money(value:number){return new Intl.NumberFormat('ar-EG',{style:'currency',currency:'EGP',maximumFractionDigits:2}).format(value)}
export function SalesReportsPage(){
 const {branchId}=useBranch()
 const {session}=useAuth()
 const owner=session?.role.name==='COMPANY_OWNER'
 const [allBranches,setAllBranches]=useState(false)
 const today=new Date()
 const [from,setFrom]=useState(localDate(new Date(today.getFullYear(),today.getMonth(),1)))
 const [to,setTo]=useState(localDate(today))
 const [applied,setApplied]=useState({from:localDate(new Date(today.getFullYear(),today.getMonth(),1)),to:localDate(today)})
 const valid=applied.from<=applied.to
 const report=useQuery({queryKey:['reports','sales',applied,allBranches?undefined:branchId],queryFn:()=>getSalesReport({...applied,...(allBranches?{}:{branchId})}),enabled:valid&&(allBranches&&owner||branchId!==undefined),retry:false})
 if(!session?.permissions.includes('VIEW_SALES'))return <EmptyState title="لا توجد صلاحية" description="عرض تقارير المبيعات يتطلب صلاحية عرض المبيعات."/>
 return <>
  <PageHeader title="تقارير المبيعات" description="ملخص فعلي للمبيعات والمرتجعات خلال الفترة المحددة."/>
  <section className={styles.filters} aria-label="فلاتر التقرير">
   <label>من تاريخ<input type="date" value={from} max={to} onChange={event=>setFrom(event.target.value)}/></label>
   <label>إلى تاريخ<input type="date" value={to} min={from} onChange={event=>setTo(event.target.value)}/></label>
   {owner?<label className={styles.allBranches}><input type="checkbox" checked={allBranches} onChange={event=>setAllBranches(event.target.checked)}/> كل الفروع</label>:null}
   <Button onClick={()=>setApplied({from,to})} disabled={!from||!to||from>to}>عرض التقرير</Button>
  </section>
  {!valid?<p className={styles.error} role="alert">تاريخ البداية يجب أن يسبق تاريخ النهاية أو يساويه.</p>:null}
  {report.isError?<ErrorState title="تعذر تحميل التقرير" description={apiMessage(report.error)} onRetry={()=>void report.refetch()}/>:report.isPending?<p role="status">جارٍ تحميل التقرير…</p>:report.data?<section className={styles.grid} aria-live="polite">
   <article className={styles.metric}><span>صافي المبيعات</span><strong>{money(report.data.netSales)}</strong><small>بعد خصم المرتجعات</small></article>
   <article className={styles.metric}><span>إجمالي المبيعات</span><strong>{money(report.data.grossSales)}</strong><small>{report.data.completedSalesCount.toLocaleString('ar-EG')} فاتورة مكتملة</small></article>
   <article className={styles.metric}><span>قيمة المرتجعات</span><strong>{money(report.data.returnsAmount)}</strong><small>{report.data.returnsCount.toLocaleString('ar-EG')} عملية إرجاع</small></article>
   <article className={styles.metric}><span>متوسط الفاتورة</span><strong>{money(report.data.averageSale)}</strong><small>للفواتير المكتملة</small></article>
   <article className={styles.metric}><span>فواتير ملغاة</span><strong>{report.data.cancelledSalesCount.toLocaleString('ar-EG')}</strong><small>لا تدخل ضمن إجمالي المبيعات</small></article>
  </section>:<EmptyState title="لا توجد بيانات للفترة" description="لم تُسجل مبيعات أو مرتجعات ضمن الفترة المحددة."/>}
  <p className={styles.disclaimer}>الأرقام مستخرجة من سجلات المبيعات والمرتجعات في الخادم، وليست توقعات أو بيانات تجريبية.</p>
 </>
}
