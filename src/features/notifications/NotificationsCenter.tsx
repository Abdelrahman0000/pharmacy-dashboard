import {useState} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {Link} from 'react-router-dom'
import {Bell,CheckCheck,ChevronLeft} from 'lucide-react'
import {apiMessage} from '../../app/api'
import {Button} from '../../ui/Button/Button'
import {Dialog} from '../../ui/Dialog/Dialog'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Pagination} from '../../ui/Pagination/Pagination'
import {getNotifications,getUnreadNotificationCount,markAllNotificationsRead,markNotificationRead} from './notifications.api'
import type {AppNotification} from './notifications.schema'
import styles from './NotificationsCenter.module.css'

const typeMessages:Record<string,{title:string;body:string}>={
 ORDER_CREATED:{title:'طلب جديد',body:'تم استلام الطلب وهو في انتظار التجهيز.'},
 ORDER_PREPARING:{title:'بدأ تجهيز الطلب',body:'بدأ فريق الفرع تجهيز الطلب.'},
 ORDER_READY:{title:'الطلب جاهز',body:'أصبح الطلب جاهزًا وينتظر استلام مندوب التوصيل.'},
 DRIVER_ASSIGNED:{title:'تم إسناد مندوب',body:'تم إسناد الطلب إلى مندوب توصيل.'},
 ORDER_OUT_FOR_DELIVERY:{title:'الطلب خرج للتوصيل',body:'الطلب في طريقه إلى العميل.'},
 ORDER_DELIVERED:{title:'تم تسليم الطلب',body:'تم تسليم الطلب بنجاح.'},
 DELIVERY_FAILED:{title:'تعذر تسليم الطلب',body:'تعذر إتمام التوصيل والطلب في طريق العودة للفرع.'},
 RETURN_RECEIVED:{title:'استلام مرتجع',body:'عاد الطلب إلى الفرع وينتظر الفحص.'},
 ORDER_CANCELLED:{title:'تم إلغاء الطلب',body:'تم إلغاء الطلب بعد فحص المرتجع.'},
 PAYMENT_COLLECTED:{title:'تحصيل دفعة',body:'تم تحصيل المبلغ المستحق للطلب.'},
 BRANCH_MANAGER_APPOINTED:{title:'تعيين مدير فرع',body:'تم تعيينك أو تعيين موظف كمدير للفرع.'},
 BRANCH_MANAGER_DEACTIVATED:{title:'إنهاء تكليف مدير فرع',body:'تم إنهاء تكليف مدير الفرع.'},
 BRANCH_MANAGER_TRANSFERRED:{title:'نقل مدير فرع',body:'تم نقل مدير الفرع إلى فرع آخر.'},
 EMPLOYEE_APPOINTED:{title:'تعيين موظف',body:'تم تعيين موظف جديد.'},
 EMPLOYEE_DEACTIVATED:{title:'إنهاء تكليف موظف',body:'تم إنهاء تكليف الموظف.'},
 EMPLOYEE_JOB_TITLE_CHANGED:{title:'تغيير المسمى الوظيفي',body:'تم تحديث المسمى الوظيفي للموظف.'},
 EMPLOYEE_BRANCH_CHANGED:{title:'تغيير فرع الموظف',body:'تم تحديث الفرع المرتبط بالموظف.'}
}
function formatDate(value:string){return new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value))}
export function NotificationsCenter(){
 const [open,setOpen]=useState(false)
 const [page,setPage]=useState(1)
 const client=useQueryClient()
 const count=useQuery({queryKey:['notifications','unread-count'],queryFn:getUnreadNotificationCount,refetchInterval:30000,retry:false})
 const list=useQuery({queryKey:['notifications',{page}],queryFn:()=>getNotifications(page),enabled:open,retry:false})
 const markOne=useMutation({mutationFn:markNotificationRead,onSuccess:async()=>{await Promise.all([client.invalidateQueries({queryKey:['notifications']}),client.invalidateQueries({queryKey:['notifications','unread-count']})])}})
 const markAll=useMutation({mutationFn:markAllNotificationsRead,onSuccess:async()=>{await Promise.all([client.invalidateQueries({queryKey:['notifications']}),client.invalidateQueries({queryKey:['notifications','unread-count']})])}})
 const unread=count.data?.count??0
 function messageFor(item:AppNotification){return typeMessages[item.type]??{title:item.title,body:item.body}}
 function canOpenOrder(item:AppNotification){return Boolean(item.orderId&&typeMessages[item.type])}
 return <>
  <button type="button" className={styles.bell} aria-label={unread?'الإشعارات، '+unread+' غير مقروء':'الإشعارات'} aria-haspopup="dialog" aria-expanded={open} onClick={()=>{setOpen(true);setPage(1)}}><Bell size={18}/>{unread>0?<span className={styles.count}>{unread>99?'99+':unread}</span>:null}</button>
  <Dialog open={open} onOpenChange={setOpen} title="الإشعارات">
   <section className={styles.panel}>
    <div className={styles.panelHeader}><span>{unread.toLocaleString('ar-EG')} غير مقروء</span><Button variant="secondary" size="sm" disabled={!unread||markAll.isPending} loading={markAll.isPending} onClick={()=>markAll.mutate()}> <CheckCheck size={15}/> تعليم الكل كمقروء</Button></div>
    {markAll.isError?<p className={styles.error} role="alert">{apiMessage(markAll.error,'تعذر تعليم الإشعارات كمقروءة.')}</p>:null}
    {list.isError?<ErrorState title="تعذر تحميل الإشعارات" description={apiMessage(list.error,'تعذر الاتصال بالخادم.')} onRetry={()=>void list.refetch()}/>:<>
     <div className={styles.items}>
      {(list.data?.data??[]).map(item=>{const message=messageFor(item);return <article key={item.id} className={item.isRead?styles.read:styles.unread}>
       <div className={styles.itemTop}><strong>{message.title}</strong><time>{formatDate(item.createdAt)}</time></div>
       <p>{message.body}</p>
       {canOpenOrder(item)?<div className={styles.itemActions}><Link to={'/orders/'+item.orderId} onClick={()=>{if(!item.isRead)markOne.mutate(item.id);setOpen(false)}}>فتح الطلب <ChevronLeft size={14}/></Link>{!item.isRead?<Button variant="ghost" size="sm" disabled={markOne.isPending} onClick={()=>markOne.mutate(item.id)}>تعليم كمقروء</Button>:null}</div>:!item.isRead?<div className={styles.itemActions}><Button variant="ghost" size="sm" disabled={markOne.isPending} onClick={()=>markOne.mutate(item.id)}>تعليم كمقروء</Button></div>:null}
      </article>})}
      {!list.isPending&&list.data?.data.length===0?<p className={styles.empty}>لا توجد إشعارات حتى الآن.</p>:null}
      {list.isPending?<p className={styles.empty}>جارٍ تحميل الإشعارات…</p>:null}
     </div>
     {list.data&&list.data.meta.totalPages>1?<div className={styles.pagination}><Pagination page={list.data.meta.page} totalPages={list.data.meta.totalPages} onChange={setPage}/></div>:null}
    </>}
    {markOne.isError?<p className={styles.error} role="alert">{apiMessage(markOne.error,'تعذر تحديث الإشعار.')}</p>:null}
   </section>
  </Dialog>
 </>
}
