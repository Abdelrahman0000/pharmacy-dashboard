import {useMemo,useState,type ChangeEvent} from 'react'
import {useQuery} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {formatPhone,isValidEgyptianPhone} from '../../app/phone-format'
import {useAuth} from '../auth/useAuth'
import {Button} from '../../ui/Button/Button'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {Dialog} from '../../ui/Dialog/Dialog'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Field} from '../../ui/Field/Field'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {getManagedUser,getManagedUsers,type ManagedUser} from './users.api'
import styles from './UsersPage.module.css'

function Status({active}:{active:boolean}){return <span className={active?styles.active:styles.inactive}>{active?'نشط':'متوقف'}</span>}
export function UsersPage(){
 const {session}=useAuth()
 const [search,setSearch]=useState('')
 const [selectedId,setSelectedId]=useState<number>()
 const users=useQuery({queryKey:['managed-users'],queryFn:getManagedUsers,retry:false})
 const details=useQuery({queryKey:['managed-user',selectedId],queryFn:()=>getManagedUser(selectedId!),enabled:Boolean(selectedId)&&Boolean(session?.permissions.includes('VIEW_USER_DETAILS')),retry:false})
 const canViewDetails=session?.permissions.includes('VIEW_USER_DETAILS')??false
 const rows=useMemo(()=>{const q=search.trim().toLocaleLowerCase();return (users.data??[]).filter(user=>!q||[user.name,user.email,user.phone??'',String(user.id)].some(value=>value.toLocaleLowerCase().includes(q)))},[users.data,search])
 const columns:Column<ManagedUser>[]=[
  {key:'name',header:'الاسم',render:row=>row.name},
  {key:'email',header:'البريد الإلكتروني',render:row=>row.email},
  {key:'phone',header:'الهاتف',render:row=>row.phone?<span className={!isValidEgyptianPhone(row.phone)?styles.invalidPhone:undefined}><bdi dir="ltr">{formatPhone(row.phone)}</bdi>{!isValidEgyptianPhone(row.phone)?<small> · رقم يحتاج مراجعة</small>:null}</span>:'—'},
  {key:'branches',header:'الفروع',render:row=>row.branches.map(branch=>branch.branch.name).join('، ')||'—'},
  {key:'phoneVerified',header:'تأكيد الهاتف',render:row=><span className={row.isPhoneVerified?styles.verified:styles.unverified}>{row.isPhoneVerified?'مؤكد':'غير مؤكد'}</span>},
  {key:'status',header:'الحالة',render:row=><Status active={row.isActive}/>},
  ...(canViewDetails?[{key:'details',header:'التفاصيل',render:(row:ManagedUser)=><Button variant="secondary" onClick={()=>setSelectedId(row.id)}>عرض التفاصيل</Button>}]:[])
 ]
 return <>
  <PageHeader title="المستخدمون" description="عرض حسابات المستخدمين ضمن نطاق الفروع المسموح به حسب صلاحيات الحساب."/>
  <div className={styles.toolbar}><Field id="users-search" label="بحث بالاسم أو البريد أو الهاتف أو رقم الحساب" value={search} onChange={(event:ChangeEvent<HTMLInputElement>)=>setSearch(event.target.value)}/><span>{rows.length.toLocaleString('ar-EG')} مستخدم</span></div>
  {users.isError?<ErrorState title="تعذر تحميل المستخدمين" description={apiMessage(users.error)} onRetry={()=>void users.refetch()}/>:<DataTable columns={columns} rows={rows} rowKey={row=>String(row.id)} loading={users.isPending} empty={<EmptyState title="لا يوجد مستخدمون" description="لا توجد حسابات ضمن نطاق الفروع المسموح به."/>}/>}
  <Dialog open={Boolean(selectedId)} onOpenChange={open=>{if(!open)setSelectedId(undefined)}} title="تفاصيل المستخدم">
   {details.isError?<ErrorState title="تعذر تحميل التفاصيل" description={apiMessage(details.error)} onRetry={()=>void details.refetch()}/>:details.isPending?<p>جارٍ تحميل التفاصيل…</p>:details.data?<dl className={styles.details}><div><dt>رقم الحساب</dt><dd>{details.data.id}</dd></div><div><dt>الاسم</dt><dd>{details.data.name}</dd></div><div><dt>البريد الإلكتروني</dt><dd>{details.data.email}</dd></div><div><dt>الهاتف</dt><dd>{details.data.phone?<span className={!isValidEgyptianPhone(details.data.phone)?styles.invalidPhone:undefined}><bdi dir="ltr">{formatPhone(details.data.phone)}</bdi>{!isValidEgyptianPhone(details.data.phone)?' · رقم يحتاج مراجعة':''}</span>:'—'}</dd></div><div><dt>الحالة</dt><dd>{details.data.isActive?'نشط':'متوقف'}</dd></div><div><dt>تأكيد الهاتف</dt><dd>{details.data.isPhoneVerified?'مؤكد':'غير مؤكد'}</dd></div></dl>:null}
  </Dialog>
 </>
}
