import {useMemo,useState,type ChangeEvent} from 'react'
import {useMutation,useQueryClient} from '@tanstack/react-query'
import {useQuery} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {useBranch} from '../../app/branch-context'
import {getBranches} from '../auth/branches.api'
import {useAuth} from '../auth/useAuth'
import {getStockLevels,updateBatch} from './inventory.api'
import type {StockLevel} from './inventory.schema'
import {Button} from '../../ui/Button/Button'
import {Dialog} from '../../ui/Dialog/Dialog'
import {Field} from '../../ui/Field/Field'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import styles from './StockLevelsPage.module.css'

const expiryLabels:Record<string,string>={EXPIRED:'منتهي الصلاحية',EXPIRING:'قارب على الانتهاء',VALID:'ساري'}
function formatDate(value:string){return new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium'}).format(new Date(value))}
function dateInput(value:string){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(value));const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));return values.year+'-'+values.month+'-'+values.day}
function Status({row}:{row:StockLevel}){return <span className={styles.status+' '+styles[row.expiryStatus.toLowerCase()]}>{row.lowStock?'مخزون منخفض · ':''}{expiryLabels[row.expiryStatus]}</span>}

export function StockLevelsPage(){
 const {session}=useAuth()
 const client=useQueryClient()
 const [editingBatch,setEditingBatch]=useState<StockLevel|null>(null)
 const [batchNumber,setBatchNumber]=useState('')
 const [expiryDate,setExpiryDate]=useState('')
 const {branchId:activeBranchId}=useBranch()
 const [branchFilter,setBranchFilter]=useState('active')
 const [page,setPage]=useState(1)
 const [lowStockOnly,setLowStockOnly]=useState(false)
 const [expiryWithinDays,setExpiryWithinDays]=useState('')
 const branchesQuery=useQuery({queryKey:['branches','all'],queryFn:getBranches,enabled:session?.branchScope==='ALL',retry:false})
 const branches=useMemo(()=>session?.branchScope==='ALL'?branchesQuery.data??[]:session?.branches??[],[session?.branchScope,session?.branches,branchesQuery.data])
 const selectedBranch=branchFilter==='active'?activeBranchId:branchFilter==='all'?undefined:Number(branchFilter)
 const levels=useQuery({
  queryKey:['inventory','stock-levels',{branchId:selectedBranch,lowStockOnly,expiryWithinDays,page}],
  queryFn:()=>getStockLevels({page,limit:20,branchId:selectedBranch,lowStockOnly,lowStockThreshold:5,expiryWithinDays:expiryWithinDays?Number(expiryWithinDays):undefined}),
  enabled:Boolean(session?.permissions.includes('VIEW_BATCHES'))&&(branchFilter!=='active'||activeBranchId!==undefined),
  retry:false
 })
 const canManageBatches=session?.permissions.includes('MANAGE_BATCHES')??false
 const batchMutation=useMutation({mutationFn:()=>editingBatch?updateBatch(editingBatch.batchId,{batchNumber:batchNumber.trim(),expiryDate}):Promise.reject(new Error('اختر التشغيلة')),onSuccess:async()=>{setEditingBatch(null);await Promise.all([client.invalidateQueries({queryKey:['inventory','stock-levels']}),client.invalidateQueries({queryKey:['stock-request-batches']})])}})
 const columns:Column<StockLevel>[]=[
  {key:'product',header:'المنتج',render:row=>row.productName},
  {key:'batch',header:'رقم التشغيلة',render:row=>row.batchNumber},
  {key:'branch',header:'الفرع',render:row=>row.branchName},
  {key:'quantity',header:'الرصيد الفعلي',render:row=>row.quantity.toLocaleString('ar-EG')},
  {key:'reserved',header:'محجوز',render:row=>row.reservedQuantity.toLocaleString('ar-EG')},
  {key:'available',header:'المتاح',render:row=><strong>{row.availableQuantity.toLocaleString('ar-EG')}</strong>},
  {key:'expiry',header:'الصلاحية',render:row=><div className={styles.expiry}><span>{formatDate(row.expiryDate)}</span><small>{row.daysToExpiry<0?'منتهي منذ '+Math.abs(row.daysToExpiry).toLocaleString('ar-EG')+' يوم': 'متبقي '+row.daysToExpiry.toLocaleString('ar-EG')+' يوم'}</small></div>},
  {key:'status',header:'الحالة',render:row=><Status row={row}/>},
  ...(canManageBatches?[{key:'actions',header:'الإجراءات',render:(row:StockLevel)=><Button variant="secondary" onClick={()=>{setEditingBatch(row);setBatchNumber(row.batchNumber);setExpiryDate(dateInput(row.expiryDate));batchMutation.reset()}}>تعديل التشغيلة</Button>}]:[])
 ]
 const total=levels.data?.pagination.total??0
 return <>
  <PageHeader title="أرصدة المخزون" description="متابعة الرصيد الفعلي والمحجوز والمتاح، والتنبيه على النواقص والتشغيلات القريبة من انتهاء الصلاحية." actions={<Button variant="secondary" onClick={()=>void levels.refetch()}>تحديث البيانات</Button>}/>
  <section className={styles.filters} aria-label="فلاتر المخزون">
   <label className={styles.filterField}><span>الفرع</span><select value={branchFilter} onChange={event=>{setBranchFilter(event.target.value);setPage(1)}}><option value="active">الفرع الحالي</option>{session?.branchScope==='ALL'?<option value="all">كل الفروع</option>:null}{branches.map(branch=><option key={branch.id} value={String(branch.id)}>{branch.name}</option>)}</select></label>
   <label className={styles.filterField}><span>الصلاحية</span><select value={expiryWithinDays} onChange={event=>{setExpiryWithinDays(event.target.value);setPage(1)}}><option value="">كل التشغيلات</option><option value="30">خلال 30 يومًا</option><option value="60">خلال 60 يومًا</option><option value="90">خلال 90 يومًا</option></select></label>
   <label className={styles.checkField}><input type="checkbox" checked={lowStockOnly} onChange={event=>{setLowStockOnly(event.target.checked);setPage(1)}}/><span>المخزون المنخفض فقط (المتاح 5 أو أقل)</span></label>
  </section>
  {levels.isError?<ErrorState title="تعذر تحميل أرصدة المخزون" description={apiMessage(levels.error,'تعذر الاتصال بالخادم أو أن استجابة أرصدة المخزون لا تطابق العقد المتوقع.')} onRetry={()=>void levels.refetch()}/>:<>
   <p className={styles.summary}>{levels.isPending?'جارٍ تحميل الأرصدة…':'عدد سجلات المخزون: '+total.toLocaleString('ar-EG')}</p>
   <DataTable columns={columns} rows={levels.data?.data??[]} rowKey={row=>String(row.id)} loading={levels.isPending} empty={<EmptyState title="لا توجد أرصدة مطابقة" description="لا توجد تشغيلات ضمن الفلاتر الحالية أو لم يتم تسجيل مخزون لهذا الفرع بعد."/>}/>
   {levels.data&&levels.data.pagination.totalPages>1?<div className={styles.pagination}><Pagination page={levels.data.pagination.page} totalPages={levels.data.pagination.totalPages} onChange={setPage}/></div>:null}
  </>}
  <Dialog open={Boolean(editingBatch)} onOpenChange={open=>{if(!open){setEditingBatch(null);batchMutation.reset()}}} title="تعديل بيانات التشغيلة">
   <form className={styles.form} onSubmit={event=>{event.preventDefault();batchMutation.mutate()}}>
    <Field id="batch-number" label="رقم التشغيلة" value={batchNumber} onChange={(event:ChangeEvent<HTMLInputElement>)=>setBatchNumber(event.target.value)} required/>
    <Field id="batch-expiry-date" label="تاريخ الصلاحية" type="date" value={expiryDate} onChange={(event:ChangeEvent<HTMLInputElement>)=>setExpiryDate(event.target.value)} required/>
    {batchMutation.isError?<p className={styles.error} role="alert">{apiMessage(batchMutation.error,'تعذر تعديل بيانات التشغيلة.')}</p>:null}
    <Button type="submit" loading={batchMutation.isPending} disabled={batchMutation.isPending||!batchNumber.trim()||!expiryDate}>حفظ التعديلات</Button>
   </form>
  </Dialog>
 </>
}
