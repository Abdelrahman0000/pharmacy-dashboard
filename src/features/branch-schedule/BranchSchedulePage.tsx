import {useEffect,useMemo,useState} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {useBranch} from '../../app/branch-context'
import {apiMessage} from '../../app/api'
import {getBranchSchedule,saveBranchSchedule} from './branch-schedule.api'
import type {BranchSchedule} from './branch-schedule.schema'
import {Button} from '../../ui/Button/Button'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import styles from './BranchSchedulePage.module.css'
const days=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']
type Draft={isClosed:boolean;opensAt:string;closesAt:string}
type ScheduleEntry=Omit<BranchSchedule,'id'|'branchId'|'createdAt'|'updatedAt'>
function toTime(minutes:number|null){if(minutes===null)return '09:00';return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')}
function toMinutes(value:string){const [hours=0,minutes=0]=value.split(':').map(Number);return hours*60+minutes}
export function BranchSchedulePage(){
 const {branchId}=useBranch()
 const client=useQueryClient()
 const [draft,setDraft]=useState<Draft[]>(days.map(()=>({isClosed:false,opensAt:'09:00',closesAt:'23:00'})))
 const [exceptionDate,setExceptionDate]=useState('')
 const [exceptionClosed,setExceptionClosed]=useState(true)
 const [exceptionOpen,setExceptionOpen]=useState('09:00')
 const [exceptionClose,setExceptionClose]=useState('23:00')
 const schedule=useQuery({queryKey:['branch-schedule',branchId],queryFn:()=>getBranchSchedule(branchId!),enabled:branchId!==undefined,retry:false})
 useEffect(()=>{if(schedule.data){setDraft(days.map((_,index)=>{const item=schedule.data.find(entry=>entry.dayOfWeek===index);return item?{isClosed:item.isClosed,opensAt:toTime(item.opensAtMinutes),closesAt:toTime(item.closesAtMinutes)}:{isClosed:false,opensAt:'09:00',closesAt:'23:00'}}))}},[schedule.data])
 const save=useMutation({mutationFn:()=>saveBranchSchedule(branchId!,[...draft.map((item,dayOfWeek)=>({dayOfWeek,date:null,isClosed:item.isClosed,opensAtMinutes:item.isClosed?null:toMinutes(item.opensAt),closesAtMinutes:item.isClosed?null:toMinutes(item.closesAt),note:null})),...(schedule.data??[]).filter(item=>item.date!==null).map(item=>({dayOfWeek:null,date:item.date!.slice(0,10),isClosed:item.isClosed,opensAtMinutes:item.opensAtMinutes,closesAtMinutes:item.closesAtMinutes,note:item.note}))]),onSuccess:async()=>{await client.invalidateQueries({queryKey:['branch-schedule',branchId]})}})
 const exceptions=useMemo(()=>schedule.data?.filter(item=>item.date!==null)??[],[schedule.data])
 const weeklyEntries=()=>draft.map((item,dayOfWeek)=>({dayOfWeek,date:null,isClosed:item.isClosed,opensAtMinutes:item.isClosed?null:toMinutes(item.opensAt),closesAtMinutes:item.isClosed?null:toMinutes(item.closesAt),note:null}))
 const currentExceptionEntries=()=>exceptions.map(item=>({dayOfWeek:null,date:item.date!.slice(0,10),isClosed:item.isClosed,opensAtMinutes:item.opensAtMinutes,closesAtMinutes:item.closesAtMinutes,note:item.note}))
 const exceptionMutation=useMutation({mutationFn:(entries:ScheduleEntry[])=>saveBranchSchedule(branchId!,[...weeklyEntries(),...entries]),onSuccess:async()=>{setExceptionDate('');await client.invalidateQueries({queryKey:['branch-schedule',branchId]})}})
 if(branchId===undefined)return <EmptyState title="اختر فرعًا أولًا" description="حدد الفرع من الشريط العلوي لإدارة ساعات عمله."/>
 return <>
  <PageHeader title="ساعات عمل الفرع" description="حدد مواعيد العمل الأسبوعية للفرع الحالي. يمكن إضافة الإغلاقات والاستثناءات بتاريخ محدد من إعدادات الفروع." actions={<Button onClick={()=>save.mutate()} loading={save.isPending} disabled={schedule.isPending||schedule.isError}>حفظ المواعيد</Button>}/>
  {schedule.isError?<ErrorState title="تعذر تحميل ساعات العمل" description={apiMessage(schedule.error)} onRetry={()=>void schedule.refetch()}/>:null}
  {schedule.isPending?<p role="status">جارٍ تحميل المواعيد…</p>:<section className={styles.panel}>
   <div className={styles.heading}><strong>المواعيد الأسبوعية</strong><span>التوقيت المحلي للفرع</span></div>
   {draft.map((item,index)=><div className={styles.day} key={days[index]}>
    <strong>{days[index]}</strong>
    <label className={styles.closed}><input type="checkbox" checked={item.isClosed} onChange={event=>setDraft(current=>current.map((value,i)=>i===index?{...value,isClosed:event.target.checked}:value))}/> مغلق</label>
    {!item.isClosed?<><label>من<input type="time" value={item.opensAt} onChange={event=>setDraft(current=>current.map((value,i)=>i===index?{...value,opensAt:event.target.value}:value))}/></label>
    <label>إلى<input type="time" value={item.closesAt} onChange={event=>setDraft(current=>current.map((value,i)=>i===index?{...value,closesAt:event.target.value}:value))}/></label></>:<span className={styles.closedNotice}>الفرع مغلق طوال اليوم</span>}
   </div>)}
   {save.isError?<p className={styles.error} role="alert">{apiMessage(save.error)}</p>:null}
   {save.isSuccess?<p className={styles.success} role="status">تم حفظ مواعيد الفرع.</p>:null}
  </section>}
  <section className={styles.panel}>
   <div className={styles.heading}><strong>استثناءات التواريخ</strong><span>{exceptions.length} استثناء مسجل</span></div>
   <p className={styles.note}>يمكن تسجيل إغلاق استثنائي ليوم محدد دون تغيير المواعيد الأسبوعية.</p>
   <div className={styles.exceptionForm}><label>التاريخ<input type="date" value={exceptionDate} onChange={event=>setExceptionDate(event.target.value)}/></label><label>نوع الاستثناء<select value={exceptionClosed?'closed':'hours'} onChange={event=>setExceptionClosed(event.target.value==='closed')}><option value="closed">مغلق طوال اليوم</option><option value="hours">ساعات عمل خاصة</option></select></label>{!exceptionClosed?<><label>يفتح<input type="time" value={exceptionOpen} onChange={event=>setExceptionOpen(event.target.value)}/></label><label>يغلق<input type="time" value={exceptionClose} onChange={event=>setExceptionClose(event.target.value)}/></label></>:null}<Button onClick={()=>{if(!exceptionDate||exceptions.some(item=>item.date?.slice(0,10)===exceptionDate))return;exceptionMutation.mutate([...currentExceptionEntries(),{dayOfWeek:null,date:exceptionDate,isClosed:exceptionClosed,opensAtMinutes:exceptionClosed?null:toMinutes(exceptionOpen),closesAtMinutes:exceptionClosed?null:toMinutes(exceptionClose),note:exceptionClosed?'إغلاق استثنائي':'ساعات عمل خاصة'}])}} disabled={!exceptionDate||exceptions.some(item=>item.date?.slice(0,10)===exceptionDate)||exceptionMutation.isPending||(!exceptionClosed&&toMinutes(exceptionClose)<=toMinutes(exceptionOpen))} loading={exceptionMutation.isPending}>إضافة استثناء</Button></div>
   {exceptions.length?exceptions.map(item=><div className={styles.exceptionRow} key={item.id}><span>{new Date(item.date!).toLocaleDateString('ar-EG')} · {item.isClosed?'مغلق':toTime(item.opensAtMinutes)+' – '+toTime(item.closesAtMinutes)}</span><Button variant="danger" onClick={()=>exceptionMutation.mutate(currentExceptionEntries().filter(entry=>entry.date!==item.date!.slice(0,10)))} disabled={exceptionMutation.isPending}>إزالة</Button></div>):<p>لا توجد استثناءات مسجلة.</p>}
   {exceptionMutation.isError?<p className={styles.error} role="alert">{apiMessage(exceptionMutation.error)}</p>:null}
  </section>
 </>
}
