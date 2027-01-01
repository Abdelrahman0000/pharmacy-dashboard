import {useEffect,useMemo,useState,type ChangeEvent,type FormEvent} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {useAuth} from '../auth/useAuth'
import {apiMessage} from '../../app/api'
import {getJobTitles,getPermissions,getRoleHistory,getRoles,saveRolePermissions,createJobTitle,updateJobTitle} from './access-control.api'
import type {Role} from './access-control.schema'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Button} from '../../ui/Button/Button'
import {Field} from '../../ui/Field/Field'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import styles from './AccessControlPage.module.css'
type Tab='roles'|'titles'|'history'
const roleLabels:Record<string,string>={EMPLOYEE:'موظف',BRANCH_MANAGER:'مدير فرع',MULTI_BRANCH_MANAGER:'مدير عدة فروع',COMPANY_OWNER:'مالك الشركة',CUSTOMER:'عميل'}
const permissionLabels:Record<string,string>={APPROVE_PURCHASES:'اعتماد المشتريات',APPROVE_STOCK_REQUESTS:'اعتماد طلبات المخزون',CANCEL_PURCHASES:'إلغاء المشتريات',CANCEL_SALES:'إلغاء المبيعات',CREATE_PURCHASES:'إنشاء مشتريات',CREATE_SALES:'إنشاء مبيعات',CREATE_SALES_RETURNS:'إنشاء مرتجعات مبيعات',CREATE_STOCK_IN_REQUEST:'طلب إضافة مخزون',CREATE_STOCK_OUT_REQUEST:'طلب صرف مخزون',MANAGE_BATCHES:'إدارة تشغيلات المخزون',MANAGE_BRANCHES:'إدارة الفروع',MANAGE_BRANCH_MANAGERS:'إدارة مديري الفروع',MANAGE_BRANCH_PRODUCTS:'إدارة منتجات الفروع',MANAGE_DELIVERY:'إدارة التوصيل',MANAGE_EMPLOYEES:'إدارة الموظفين',MANAGE_ORDERS:'إدارة الطلبات',MANAGE_PRODUCTS:'إدارة المنتجات',MANAGE_SUPPLIERS:'إدارة الموردين',PROCESS_DELIVERY_RETURNS:'معالجة مرتجعات التوصيل',REJECT_STOCK_REQUESTS:'رفض طلبات المخزون',TRANSFER_STOCK:'نقل المخزون',UPDATE_PURCHASES:'تعديل المشتريات',VIEW_ALL_PRODUCTS:'عرض جميع المنتجات',VIEW_BATCHES:'عرض تشغيلات المخزون',VIEW_INVENTORY_MOVEMENTS:'عرض حركات المخزون',VIEW_ORDERS:'عرض الطلبات',VIEW_PURCHASES:'عرض المشتريات',VIEW_SALES:'عرض المبيعات',VIEW_SALES_RETURNS:'عرض مرتجعات المبيعات',VIEW_STOCK_REQUESTS:'عرض طلبات المخزون',VIEW_SUPPLIERS:'عرض الموردين',VIEW_USERS:'عرض المستخدمين',VIEW_USER_DETAILS:'عرض تفاصيل المستخدمين'}
export function AccessControlPage(){
 const {session}=useAuth()
 const client=useQueryClient()
 const [tab,setTab]=useState<Tab>('roles')
 const [roleId,setRoleId]=useState<number|undefined>()
 const [selected,setSelected]=useState<number[]>([])
 const [titleName,setTitleName]=useState('')
 const [titleDescription,setTitleDescription]=useState('')
 const [editingTitleId,setEditingTitleId]=useState<number|undefined>()
 const [editingTitleName,setEditingTitleName]=useState('')
 const [editingTitleDescription,setEditingTitleDescription]=useState('')
 const roles=useQuery({queryKey:['access-control','roles'],queryFn:getRoles,enabled:session?.role.name==='COMPANY_OWNER',retry:false})
 const permissions=useQuery({queryKey:['access-control','permissions'],queryFn:getPermissions,enabled:session?.role.name==='COMPANY_OWNER',retry:false})
 const titles=useQuery({queryKey:['access-control','job-titles'],queryFn:getJobTitles,enabled:session?.role.name==='COMPANY_OWNER',retry:false})
 const history=useQuery({queryKey:['access-control','role-history'],queryFn:getRoleHistory,enabled:session?.role.name==='COMPANY_OWNER'&&tab==='history',retry:false})
 const editableRoles=useMemo(()=>roles.data?.filter(role=>role.isActive&&role.name!=='COMPANY_OWNER')??[],[roles.data])
 const activeRole=useMemo(()=>editableRoles.find(role=>role.id===roleId)??editableRoles[0],[editableRoles,roleId])
 useEffect(()=>{if(activeRole)setSelected(activeRole.permissions.map(item=>item.permissionId))},[activeRole])
 const refresh=async()=>{await Promise.all([client.invalidateQueries({queryKey:['access-control','roles']}),client.invalidateQueries({queryKey:['access-control','permissions']}),client.invalidateQueries({queryKey:['access-control','job-titles']}),client.invalidateQueries({queryKey:['access-control','role-history']}),client.invalidateQueries({queryKey:['staff','available-job-titles']})])}
 const save=useMutation({mutationFn:()=>saveRolePermissions(activeRole!.id,selected),onSuccess:refresh})
 const create=useMutation({mutationFn:()=>createJobTitle({name:titleName.trim(),description:titleDescription.trim()||undefined}),onSuccess:async()=>{setTitleName('');setTitleDescription('');await refresh()}})
 const update=useMutation({mutationFn:()=>updateJobTitle(editingTitleId!,{name:editingTitleName.trim(),description:editingTitleDescription.trim()}),onSuccess:async()=>{setEditingTitleId(undefined);await refresh()}})
 const deactivate=useMutation({mutationFn:(id:number)=>updateJobTitle(id,{isActive:false}),onSuccess:refresh})
 const activate=useMutation({mutationFn:(id:number)=>updateJobTitle(id,{isActive:true}),onSuccess:refresh})
 const selectRole=(role:Role)=>{setRoleId(role.id);setSelected(role.permissions.map(item=>item.permissionId));save.reset()}
 if(session?.role.name!=='COMPANY_OWNER')return <ErrorState title="غير مصرح" description="إدارة الأدوار والصلاحيات متاحة لصاحب الشركة فقط."/>
 const loading=roles.isPending||permissions.isPending
 const error=roles.error??permissions.error??titles.error
 const isError=roles.isError||permissions.isError||titles.isError
 return <>
  <PageHeader title="الأدوار والصلاحيات" description="إدارة صلاحيات الأدوار والمسميات الوظيفية ومراجعة سجل تغييرات الأدوار." actions={<Button variant="secondary" onClick={()=>void refresh()}>تحديث البيانات</Button>}/>
  <div className={styles.tabs}><Button variant={tab==='roles'?'primary':'secondary'} onClick={()=>setTab('roles')}>صلاحيات الأدوار</Button><Button variant={tab==='titles'?'primary':'secondary'} onClick={()=>setTab('titles')}>المسميات الوظيفية</Button><Button variant={tab==='history'?'primary':'secondary'} onClick={()=>setTab('history')}>سجل تغييرات الأدوار</Button></div>
  {isError?<ErrorState title="تعذر تحميل بيانات إدارة الصلاحيات" description={apiMessage(error)} onRetry={()=>void refresh()}/>:loading?<p role="status">جارٍ تحميل بيانات الصلاحيات…</p>:null}
  {!isError&&tab==='roles'&&roles.data&&permissions.data?<section className={styles.panel}>
   <label className={styles.rolePicker}>الدور<select value={activeRole?.id??''} disabled={!editableRoles.length} onChange={event=>{const role=editableRoles.find(item=>item.id===Number(event.target.value));if(role)selectRole(role)}}>{editableRoles.length?editableRoles.map(role=><option key={role.id} value={role.id}>{roleLabels[role.name]??role.name}</option>):<option value="">لا توجد أدوار نشطة قابلة للتعديل</option>}</select></label>
   {activeRole?<><p className={styles.note}>حدد الصلاحيات المسموح بها لهذا الدور. التغيير يؤثر على جميع المستخدمين الذين يحملون الدور.</p><div className={styles.permissionGrid}>{permissions.data.filter(item=>item.isActive).map(item=><label key={item.id}><input type="checkbox" checked={selected.includes(item.id)} onChange={(event:ChangeEvent<HTMLInputElement>)=>setSelected(current=>event.target.checked?[...current,item.id]:current.filter(id=>id!==item.id))}/><span><strong>{permissionLabels[item.code]??item.name}</strong></span></label>)}</div><Button onClick={()=>save.mutate()} loading={save.isPending} disabled={save.isPending}>حفظ صلاحيات الدور</Button>{save.isError?<p className={styles.error}>{apiMessage(save.error)}</p>:null}{save.isSuccess?<p className={styles.success} role="status">تم تحديث صلاحيات الدور.</p>:null}</>:<EmptyState title="لا توجد أدوار قابلة للتعديل" description="لا توجد أدوار نشطة متاحة لهذا الحساب. تحقق من إعداد الأدوار والصلاحيات."/>}
  </section>:null}
  {!isError&&tab==='titles'?<section className={styles.panel}>
   <form className={styles.form} onSubmit={(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();create.mutate()}}><h2>إضافة مسمى وظيفي</h2><Field id="job-title-name" label="اسم المسمى الوظيفي" value={titleName} onChange={(event:ChangeEvent<HTMLInputElement>)=>setTitleName(event.target.value)} required/><Field id="job-title-description" label="الوصف" value={titleDescription} onChange={(event:ChangeEvent<HTMLInputElement>)=>setTitleDescription(event.target.value)}/><Button type="submit" loading={create.isPending} disabled={!titleName.trim()}>إضافة المسمى</Button>{create.isError?<p className={styles.error}>{apiMessage(create.error)}</p>:null}</form><div className={styles.list}>{(titles.data??[]).map(item=><div className={styles.listRow} key={item.id}><div><strong>{item.name}</strong><small>{item.description??'بدون وصف'} · {item.isActive?'نشط':'معطل'}</small>{editingTitleId===item.id?<div className={styles.editForm}><Field id={'edit-title-name-'+item.id} label="اسم المسمى" value={editingTitleName} onChange={(event:ChangeEvent<HTMLInputElement>)=>setEditingTitleName(event.target.value)} required/><Field id={'edit-title-description-'+item.id} label="الوصف" value={editingTitleDescription} onChange={(event:ChangeEvent<HTMLInputElement>)=>setEditingTitleDescription(event.target.value)}/><Button onClick={()=>update.mutate()} disabled={!editingTitleName.trim()||update.isPending} loading={update.isPending}>حفظ التعديل</Button><Button variant="secondary" onClick={()=>setEditingTitleId(undefined)}>إلغاء</Button>{update.isError?<p className={styles.error}>{apiMessage(update.error)}</p>:null}</div>:null}</div><div className={styles.rowActions}>{item.isActive?<><Button variant="secondary" onClick={()=>{setEditingTitleId(item.id);setEditingTitleName(item.name);setEditingTitleDescription(item.description??'')}}>تعديل</Button><Button variant="danger" onClick={()=>deactivate.mutate(item.id)} disabled={deactivate.isPending}>تعطيل</Button></>:<Button variant="secondary" onClick={()=>activate.mutate(item.id)} disabled={activate.isPending}>تفعيل</Button>}</div></div>)}</div>{!titles.data?.length?<EmptyState title="لا توجد مسميات وظيفية" description="أضف المسميات المستخدمة في تعيينات الموظفين."/>:null}</section>:null}
  {!isError&&tab==='history'?<section className={styles.panel}>{history.isError?<ErrorState title="تعذر تحميل سجل التغييرات" description={apiMessage(history.error)} onRetry={()=>void history.refetch()}/>:history.isPending?<p role="status">جارٍ تحميل السجل…</p>:history.data?.length?<div className={styles.tableWrap}><table><thead><tr><th>المستخدم</th><th>من دور</th><th>إلى دور</th><th>بواسطة</th><th>التاريخ</th></tr></thead><tbody>{history.data.map(item=><tr key={item.id}><td>{item.user.name}<small>{item.user.email}</small></td><td>{item.oldRole.name}</td><td>{item.newRole.name}</td><td>{item.changedBy?.name??'غير مسجل'}</td><td>{new Date(item.changedAt).toLocaleString('ar-EG')}</td></tr>)}</tbody></table></div>:<EmptyState title="لا توجد تغييرات مسجلة" description="سيظهر هنا سجل تغييرات الأدوار عند حدوثها."/>}</section>:null}
 </>
}
