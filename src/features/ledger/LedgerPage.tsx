import {useMemo} from 'react'
import {useQuery} from '@tanstack/react-query'
import {useSearchParams} from 'react-router-dom'
import {apiMessage} from '../../app/api'
import {useBranch} from '../../app/branch-context'
import {getBranches} from '../auth/branches.api'
import {useAuth} from '../auth/useAuth'
import {getStockBatches} from '../stock-requests/stock-requests.api'
import type {StockBatch} from '../stock-requests/stock-requests.schema'
import {Button} from '../../ui/Button/Button'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import {Select} from '../../ui/Select/Select'
import {getInventoryMovements} from './ledger.api'
import {movementTypes,type InventoryMovement} from './ledger.schema'
import styles from './LedgerPage.module.css'

const typeLabels:Record<string,string>={STOCK_IN:'إدخال مخزون',STOCK_OUT:'إخراج مخزون',STOCK_RETURN:'مرتجع مخزون',SALE:'بيع',DAMAGED:'تالف',SALE_CANCEL:'إلغاء بيع',TRANSFER_IN:'تحويل وارد',TRANSFER_OUT:'تحويل صادر'}
function formatDate(value:string){return new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value))}
function statusCode(error:unknown){return error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status:undefined}

export function LedgerPage(){
 const [params,setParams]=useSearchParams()
 const {branchId:activeBranchId}=useBranch()
 const {session}=useAuth()
 const pageValue=Number(params.get('page')||1)
 const page=Number.isInteger(pageValue)&&pageValue>0?pageValue:1
 const branchValue=params.get('branchId')??'active'
 const branchId=branchValue==='active'?activeBranchId:branchValue==='all'?undefined:Number(branchValue)
 const batchValue=params.get('batchId')??''
 const type=params.get('type')??''
 const startDate=params.get('startDate')??''
 const endDate=params.get('endDate')??''
 const branchesQuery=useQuery({queryKey:['branches','all'],queryFn:getBranches,enabled:session?.branchScope==='ALL',retry:false})
 const branches=useMemo(()=>session?.branchScope==='ALL'?branchesQuery.data??[]:session?.branches??[],[session?.branchScope,session?.branches,branchesQuery.data])
 const batches=useQuery({queryKey:['stock-request-batches'],queryFn:getStockBatches,retry:false})
 const movements=useQuery({queryKey:['inventory-movements',{page,branchId,batchId:batchValue,type,startDate,endDate}],queryFn:()=>getInventoryMovements({page,limit:10,branchId,batchId:batchValue?Number(batchValue):undefined,type:type||undefined,startDate:startDate||undefined,endDate:endDate||undefined}),enabled:Boolean(session)&&(branchValue!=='active'||Boolean(activeBranchId)),retry:false})
 const batchOptions=((batches.data??[]) as StockBatch[]).map(batch=>({value:String(batch.id),label:batch.product.name+' · '+batch.batchNumber}))
 function updateFilter(key:string,value:string){const next=new URLSearchParams(params);if(value)next.set(key,value);else next.delete(key);next.delete('page');setParams(next)}
 function changePage(nextPage:number){const next=new URLSearchParams(params);if(nextPage>1)next.set('page',String(nextPage));else next.delete('page');setParams(next)}
 const columns:Column<InventoryMovement>[]=[
  {key:'type',header:'نوع الحركة',render:row=>typeLabels[row.type]??row.type},
  {key:'product',header:'المنتج',render:row=>row.inventory.batch.product.name},
  {key:'batch',header:'الدفعة',render:row=>row.inventory.batch.batchNumber},
  {key:'branch',header:'الفرع',render:row=>row.inventory.branch.name},
  {key:'quantity',header:'الكمية',render:row=>row.quantity.toLocaleString('ar-EG')},
  {key:'balance',header:'قبل ← بعد',render:row=><span className={styles.balance}>{row.quantityBefore.toLocaleString('ar-EG')} ← {row.quantityAfter.toLocaleString('ar-EG')}</span>},
  {key:'actor',header:'المنفّذ',render:row=>row.createdBy?.name??'غير مسجل'},
  {key:'date',header:'التاريخ والوقت',render:row=>formatDate(row.createdAt)}
 ]
 return <>
  <PageHeader title="سجل حركة المخزون" description="سجل تاريخي للقراءة فقط يوضح كل حركة وتأثيرها على رصيد الدفعة."/>
  <section className={styles.filters} aria-label="فلاتر سجل الحركة">
   <label className={styles.filterField}><span>الفرع</span><select value={branchValue} onChange={event=>updateFilter('branchId',event.target.value)}><option value="active">الفرع الحالي</option>{session?.branchScope==='ALL'?<option value="all">كل الفروع</option>:null}{branches.map(branch=><option key={branch.id} value={String(branch.id)}>{branch.name}</option>)}</select></label>
   <Select label="الدفعة" value={batchValue} onChange={value=>updateFilter('batchId',value)} placeholder="كل الدفعات" options={batchOptions}/>
   <Select label="نوع الحركة" value={type} onChange={value=>updateFilter('type',value)} placeholder="كل الأنواع" options={movementTypes.map(value=>({value,label:typeLabels[value]??value}))}/>
   <label className={styles.filterField}><span>من تاريخ</span><input aria-label="من تاريخ" type="date" value={startDate} onChange={event=>updateFilter('startDate',event.target.value)}/></label>
   <label className={styles.filterField}><span>إلى تاريخ</span><input aria-label="إلى تاريخ" type="date" value={endDate} onChange={event=>updateFilter('endDate',event.target.value)}/></label>
   <Button variant="secondary" onClick={()=>void movements.refetch()}>تحديث</Button>
  </section>
  {startDate&&endDate&&startDate>endDate?<p className={styles.validation} role="alert">تاريخ البداية يجب ألا يأتي بعد تاريخ النهاية.</p>:null}
  {movements.isError?<ErrorState title={statusCode(movements.error)===403?'ليس لديك صلاحية عرض سجل هذه الحركة':'تعذر تحميل سجل الحركة'} description={apiMessage(movements.error,'تعذر الاتصال بالخادم أو أن استجابة الحركات لا تطابق العقد المتوقع.')} onRetry={()=>void movements.refetch()}/>:<>
   <div className={styles.summary}>{movements.isPending?'جارٍ تحميل الحركات…':'إجمالي الحركات: '+(movements.data?.pagination.total??0)}</div>
   <DataTable columns={columns} rows={movements.data?.data??[]} rowKey={row=>String(row.id)} loading={movements.isPending} empty={<EmptyState title="لا توجد حركات مخزون" description="لا توجد حركات تطابق الفلاتر المحددة."/>}/>
   {movements.data&&movements.data.pagination.totalPages>1?<div className={styles.pagination}><Pagination page={movements.data.pagination.page} totalPages={movements.data.pagination.totalPages} onChange={changePage}/></div>:null}
  </>}
  {batches.isError?<p className={styles.hint}>{apiMessage(batches.error,'تعذر تحميل قائمة الدفعات.')}</p>:null}
 </>
}
