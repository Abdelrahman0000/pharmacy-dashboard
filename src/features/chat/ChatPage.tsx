import {useEffect,useMemo,useState,type ChangeEvent,type FormEvent} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {useAuth} from '../auth/useAuth'
import {useBranch} from '../../app/branch-context'
import {getEmployees} from '../staff/staff.api'
import {Button} from '../../ui/Button/Button'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Field} from '../../ui/Field/Field'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Select} from '../../ui/Select/Select'
import {claimConversation,closeConversation,downloadStaffAttachment,getStaffConversation,getStaffConversations,getStaffMessages,markStaffRead,reopenConversation,sendStaffMessage,assignConversation,unassignConversation,uploadStaffAttachment} from './chat.api'
import type {ChatConversation,ChatMessage} from './chat.schema'
import styles from './ChatPage.module.css'

const date=(value:string|null)=>value?new Intl.DateTimeFormat('ar-EG',{dateStyle:'short',timeStyle:'short'}).format(new Date(value)):'—'
const statusLabel=(value:string)=>value==='OPEN'?'مفتوحة':'مغلقة'
function initials(value:string){return value.trim().split(/\s+/).slice(0,2).map(part=>part[0]??'').join('')}

export function ChatPage(){
 const {session}=useAuth()
 const {branchId}=useBranch()
 const client=useQueryClient()
 const [selectedId,setSelectedId]=useState<number|undefined>()
 const [assignedFilter,setAssignedFilter]=useState<'any'|'me'|'unassigned'>('any')
 const [statusFilter,setStatusFilter]=useState('OPEN')
 const [unreadOnly,setUnreadOnly]=useState(false)
 const [body,setBody]=useState('')
 const [file,setFile]=useState<File|null>(null)
 const [employeeId,setEmployeeId]=useState('')
 const [fileError,setFileError]=useState('')
 const canManage=session?.permissions.includes('MANAGE_CHATS')??false
 const isEmployee=session?.role.name==='EMPLOYEE'
 const conversations=useQuery({queryKey:['staff-chat-conversations',{assignedFilter,statusFilter,unreadOnly,branchId}],queryFn:()=>getStaffConversations({page:1,limit:50,status:statusFilter||undefined,assigned:assignedFilter,branchId:session?.branchScope==='ALL'?undefined:branchId,unreadOnly}),enabled:Boolean(session?.permissions.includes('VIEW_CHATS')),refetchInterval:10000,retry:false})
 useEffect(()=>{if(!selectedId&&conversations.data?.data[0])setSelectedId(conversations.data.data[0].id)},[selectedId,conversations.data])
 const conversation=useQuery({queryKey:['staff-chat-conversation',selectedId],queryFn:()=>getStaffConversation(selectedId!),enabled:Boolean(selectedId),retry:false})
 const messages=useQuery({queryKey:['staff-chat-messages',selectedId],queryFn:()=>getStaffMessages(selectedId!),enabled:Boolean(selectedId),refetchInterval:4000,retry:false})
 const employees=useQuery({queryKey:['chat-assignable-employees',conversation.data?.branch.id],queryFn:()=>getEmployees({branchId:conversation.data!.branch.id}),enabled:Boolean(canManage&&conversation.data?.branch.id),retry:false})
 const refresh=async()=>{await Promise.all([client.invalidateQueries({queryKey:['staff-chat-conversations']}),client.invalidateQueries({queryKey:['staff-chat-conversation',selectedId]}),client.invalidateQueries({queryKey:['staff-chat-messages',selectedId]})])}
 const actionMutation=useMutation({mutationFn:async(action:'claim'|'unassign'|'close'|'reopen')=>{if(!selectedId)throw new Error('اختر محادثة');if(action==='claim')return claimConversation(selectedId);if(action==='unassign')return unassignConversation(selectedId);if(action==='close')return closeConversation(selectedId);return reopenConversation(selectedId)},onSuccess:refresh})
 const assignMutation=useMutation({mutationFn:()=>{if(!selectedId||!employeeId)throw new Error('اختر الموظف');return assignConversation(selectedId,Number(employeeId))},onSuccess:async()=>{setEmployeeId('');await refresh()}})
 const sendMutation=useMutation({mutationFn:async()=>{
  if(!selectedId)throw new Error('اختر محادثة')
  if(!body.trim()&&!file)throw new Error('اكتب رسالة أو أرفق ملفًا')
  let attachmentIds:number[]=[]
  if(file){const uploaded=await uploadStaffAttachment(selectedId,file);attachmentIds=[uploaded.id]}
  return sendStaffMessage(selectedId,{body:body.trim()||undefined,clientMessageId:crypto.randomUUID(),...(attachmentIds.length?{attachmentIds}:{})})
 },onSuccess:async()=>{setBody('');setFile(null);setFileError('');await refresh()}})
 useEffect(()=>{const latest=messages.data?.messages.at(-1);if(selectedId&&latest)void markStaffRead(selectedId,latest.seq).then(()=>client.invalidateQueries({queryKey:['staff-chat-conversations']})).catch(()=>undefined)},[selectedId,messages.data?.messages])
 const list=conversations.data?.data??[]
 const selected=list.find(item=>item.id===selectedId)
 const current=conversation.data
 const messageRows=messages.data?.messages??[]
 const assignedToMe=current?.assignedEmployee?.id===session?.user.id
 const canReply=!isEmployee||assignedToMe
 const canClaim=isEmployee&&current?.status==='OPEN'&&!current.assignedEmployee
 const employeeOptions=(employees.data??[]).filter(employee=>employee.isActive&&employee.role.name==='EMPLOYEE').map(employee=>({value:String(employee.id),label:employee.name}))
 async function downloadAttachment(id:number,name:string){try{const blob=await downloadStaffAttachment(id);const url=URL.createObjectURL(blob);const anchor=document.createElement('a');anchor.href=url;anchor.download=name;document.body.appendChild(anchor);anchor.click();anchor.remove();URL.revokeObjectURL(url)}catch(error){setFileError(apiMessage(error,'تعذر تنزيل المرفق.'))}}
 function handleFile(event:ChangeEvent<HTMLInputElement>){const next=event.target.files?.[0]??null;if(next&&next.size>5*1024*1024){setFileError('الحد الأقصى لحجم الملف 5 ميجابايت.');setFile(null)}else{setFileError('');setFile(next)}event.target.value=''}
 function submitMessage(event:FormEvent<HTMLFormElement>){event.preventDefault();sendMutation.mutate()}
 const selectedBranchName=current?.branch.name??selected?.branch.name
 return <div className={styles.page}>
  <PageHeader title="محادثات العملاء" description="متابعة محادثات الطلبات والرد على العملاء وإدارة إسناد المحادثات حسب صلاحيات الفرع."/>
  <div className={styles.toolbar}>
   <Select label="الإسناد" value={assignedFilter} onChange={value=>setAssignedFilter(value as 'any'|'me'|'unassigned')} options={[{value:'any',label:'كل المحادثات'},{value:'me',label:'المسندة إليّ'},{value:'unassigned',label:'غير مسندة'}]}/>
   <Select label="الحالة" value={statusFilter} onChange={setStatusFilter} options={[{value:'OPEN',label:'مفتوحة'},{value:'CLOSED',label:'مغلقة'}]}/>
   <label className={styles.check}><input type="checkbox" checked={unreadOnly} onChange={event=>setUnreadOnly(event.target.checked)}/> غير المقروءة فقط</label>
   <Button variant="secondary" onClick={()=>void conversations.refetch()}>تحديث</Button>
  </div>
  {conversations.isError?<ErrorState title="تعذر تحميل المحادثات" description={apiMessage(conversations.error)} onRetry={()=>void conversations.refetch()}/>:<div className={styles.workspace}>
   <aside className={styles.inbox}>
    <div className={styles.inboxHeader}><strong>صندوق المحادثات</strong><span>{conversations.data?.meta.total??0}</span></div>
    <div className={styles.conversationList}>
     {conversations.isPending?<p className={styles.loading}>جارٍ تحميل المحادثات…</p>:list.length===0?<EmptyState title="لا توجد محادثات" description="لا توجد محادثات تطابق الفلاتر الحالية."/>:list.map(item=><button type="button" key={item.id} className={selectedId===item.id?styles.selectedConversation:styles.conversation} onClick={()=>setSelectedId(item.id)}>
      <span className={styles.avatar}>{initials(item.customer.name)}</span><span className={styles.conversationText}><strong>{item.customer.name}</strong><small>{item.branch.name} · الطلب #{item.orderId??'—'}</small><small>{item.latestMessage?.body??(item.latestMessage?.type==='SYSTEM'?'تحديث نظام':'لا توجد رسائل')}</small></span><span className={styles.conversationMeta}><small>{date(item.lastMessageAt)}</small>{item.unreadCount>0?<b>{item.unreadCount}</b>:null}</span>
     </button>)}
    </div>
   </aside>
   <section className={styles.chat}>
    {!selectedId?<EmptyState title="اختر محادثة" description="حدد محادثة من القائمة لعرض الرسائل."/>:conversation.isError?<ErrorState title="تعذر تحميل المحادثة" description={apiMessage(conversation.error)} onRetry={()=>void conversation.refetch()}/>:current?<>
     <header className={styles.chatHeader}>
      <div><strong>{current.customer.name}</strong><small>{selectedBranchName} · الطلب {current.order?.orderNumber??'#'+current.orderId} · {statusLabel(current.status)}</small></div>
      <div className={styles.headerActions}>
       {canClaim?<Button onClick={()=>actionMutation.mutate('claim')} loading={actionMutation.isPending}>استلام المحادثة</Button>:null}
       {canManage&&current.status==='OPEN'?<><Select label="إسناد لموظف" value={employeeId} onChange={setEmployeeId} options={employeeOptions} placeholder="اختر الموظف"/><Button variant="secondary" onClick={()=>assignMutation.mutate()} disabled={!employeeId||assignMutation.isPending} loading={assignMutation.isPending}>إسناد</Button><Button variant="secondary" onClick={()=>actionMutation.mutate('unassign')} loading={actionMutation.isPending}>إلغاء الإسناد</Button><Button variant="danger" onClick={()=>actionMutation.mutate('close')} loading={actionMutation.isPending}>إغلاق</Button></>:null}
       {canManage&&current.status==='CLOSED'?<Button onClick={()=>actionMutation.mutate('reopen')} loading={actionMutation.isPending}>إعادة فتح</Button>:null}
      </div>
     </header>
     <div className={styles.messages} aria-live="polite">
      {messages.isError?<ErrorState title="تعذر تحميل الرسائل" description={apiMessage(messages.error)} onRetry={()=>void messages.refetch()}/>:messages.isPending?<p className={styles.loading}>جارٍ تحميل الرسائل…</p>:messageRows.map(message=><article key={message.id} className={message.type==='SYSTEM'?styles.systemMessage:message.senderId===session?.user.id?styles.ownMessage:styles.otherMessage}>
       {message.type==='USER'?<strong>{message.sender?.name??'مستخدم'}</strong>:null}
       {message.body?<p>{message.body}</p>:null}
       {message.attachments?.map(attachment=><button type="button" className={styles.attachment} key={attachment.id} onClick={()=>void downloadAttachment(attachment.id,attachment.originalName)}>{attachment.mimeType.startsWith('image/')?'صورة':'ملف'} · {attachment.originalName} · تنزيل</button>)}
       <time>{date(message.createdAt)}</time>
      </article>)}
     </div>
     {current.status==='OPEN'&&canReply?<form className={styles.composer} onSubmit={submitMessage}>
      <Field as="textarea" id="chat-message" label="رسالتك" value={body} onChange={(event:ChangeEvent<HTMLTextAreaElement>)=>setBody(event.target.value)} placeholder="اكتب ردك للعميل…" rows={3}/>
      <div className={styles.composerFooter}><label className={styles.filePicker}>إرفاق PDF أو صورة<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={handleFile}/></label>{file?<span>{file.name}<button type="button" onClick={()=>setFile(null)}>×</button></span>:null}<Button type="submit" loading={sendMutation.isPending} disabled={sendMutation.isPending||(!body.trim()&&!file)}>إرسال الرسالة</Button></div>
      {fileError?<p className={styles.error}>{fileError}</p>:null}{sendMutation.isError?<p className={styles.error} role="alert">{apiMessage(sendMutation.error)}</p>:null}{actionMutation.isError?<p className={styles.error}>{apiMessage(actionMutation.error)}</p>:null}{assignMutation.isError?<p className={styles.error}>{apiMessage(assignMutation.error)}</p>:null}
     </form>:<p className={styles.closedNotice}>{current.status==='CLOSED'?'هذه المحادثة مغلقة.':'يجب استلام المحادثة أو إسنادها إليك قبل الرد.'}</p>}
    </>:<p className={styles.loading}>جارٍ تحميل المحادثة…</p>}
   </section>
  </div>}
 </div>
}
