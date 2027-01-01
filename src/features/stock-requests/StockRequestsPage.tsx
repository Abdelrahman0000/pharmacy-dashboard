import {useEffect,useMemo,useState,type ChangeEvent,type FormEvent} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {useSearchParams} from 'react-router-dom'
import {apiMessage} from '../../app/api'
import {useBranch} from '../../app/branch-context'
import {getBranches} from '../auth/branches.api'
import {useAuth} from '../auth/useAuth'
import {getStockLevels} from '../inventory/inventory.api'
import {Button} from '../../ui/Button/Button'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {Dialog} from '../../ui/Dialog/Dialog'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Field} from '../../ui/Field/Field'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import {Select} from '../../ui/Select/Select'
import {createStockInRequest,createStockOutRequest,getStockBatches,getStockProducts,getStockRequests,approveStockRequest,rejectStockRequest,transferStock} from './stock-requests.api'
import type {StockBatch,StockProduct,StockRequest} from './stock-requests.schema'
import styles from './StockRequestsPage.module.css'

const statusLabels:Record<string,string>={PENDING:'قيد الانتظار',APPROVED:'تم الاعتماد',REJECTED:'مرفوض'}
const typeLabels:Record<string,string>={STOCK_IN:'إدخال مخزون',STOCK_OUT:'إخراج مخزون'}
function formatDate(value:string|null){if(!value)return '—';return new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium'}).format(new Date(value))}
function statusCode(error:unknown){return error&&typeof error==='object'&&'response' in error?(error as {response?:{status?:number}}).response?.status:undefined}
function StatusLabel({status}:{status:string}){return <span className={styles.status+' '+styles[status.toLowerCase()]}>{statusLabels[status]??status}</span>}

export function StockRequestsPage(){
 const [params,setParams]=useSearchParams()
 const {branchId:activeBranchId}=useBranch()
 const {session}=useAuth()
 const client=useQueryClient()
 const [branchFilter,setBranchFilter]=useState('active')
 const [createOpen,setCreateOpen]=useState(false)
 const [transferOpen,setTransferOpen]=useState(false)
 const [transferSourceBranchId,setTransferSourceBranchId]=useState<number|undefined>(activeBranchId)
 const [transferDestinationBranchId,setTransferDestinationBranchId]=useState<number|undefined>(undefined)
 const [transferBatchId,setTransferBatchId]=useState('')
 const [transferQuantity,setTransferQuantity]=useState('1')
 const [requestType,setRequestType]=useState<'STOCK_IN'|'STOCK_OUT'>('STOCK_IN')
 const [requestBranchId,setRequestBranchId]=useState<number|undefined>(activeBranchId)
 const [quantity,setQuantity]=useState('1')
 const [productSearch,setProductSearch]=useState('')
 const [productId,setProductId]=useState('')
 const [batchId,setBatchId]=useState('')
 const [stockInMode,setStockInMode]=useState<'new'|'existing'>('new')
 const [batchNumber,setBatchNumber]=useState('')
 const [expiryDate,setExpiryDate]=useState('')
 const [selectedRequest,setSelectedRequest]=useState<StockRequest|null>(null)
 const [approveOpen,setApproveOpen]=useState(false)
 const [rejectOpen,setRejectOpen]=useState(false)
 const [rejectReason,setRejectReason]=useState('')
 const rawPage=Number(params.get('page')||1)
 const page=Number.isInteger(rawPage)&&rawPage>0?rawPage:1
 const branchesQuery=useQuery({queryKey:['branches','all'],queryFn:getBranches,enabled:session?.branchScope==='ALL',retry:false})
 const branches=useMemo(()=>session?.branchScope==='ALL'?branchesQuery.data??[]:session?.branches??[],[session?.branchScope,session?.branches,branchesQuery.data])
 useEffect(()=>{if(activeBranchId){setRequestBranchId(activeBranchId);setBranchFilter(String(activeBranchId))}},[activeBranchId])
 useEffect(()=>{if(!requestBranchId&&branches[0])setRequestBranchId(branches[0].id)},[requestBranchId,branches])
 const selectedFilter=branchFilter==='active'?activeBranchId:branchFilter==='all'?undefined:Number(branchFilter)
 const list=useQuery({queryKey:['stock-requests',{page,branchId:selectedFilter,status:params.get('status')??'',type:params.get('type')??''}],queryFn:()=>getStockRequests({page,limit:10,branchId:selectedFilter,status:params.get('status')||undefined,type:params.get('type')||undefined}),enabled:Boolean(session)&&(branchFilter!=='active'||Boolean(activeBranchId)),retry:false})
 const products=useQuery({queryKey:['stock-request-products'],queryFn:getStockProducts,enabled:createOpen&&requestType==='STOCK_IN',retry:false})
 const batches=useQuery({queryKey:['stock-request-batches'],queryFn:getStockBatches,enabled:createOpen||transferOpen,retry:false})
 const stockLookupBranchId=transferOpen?transferSourceBranchId:requestBranchId
 const stockAvailability=useQuery({queryKey:['stock-request-available-batches',stockLookupBranchId],queryFn:async()=>{
  if(stockLookupBranchId===undefined)throw new Error('اختر الفرع أولًا')
  const first=await getStockLevels({page:1,limit:100,branchId:stockLookupBranchId})
  if(first.pagination.totalPages<=1)return first.data
  const pages=await Promise.all(Array.from({length:first.pagination.totalPages-1},(_,index)=>getStockLevels({page:index+2,limit:100,branchId:stockLookupBranchId})))
  return [...first.data,...pages.flatMap(page=>page.data)]
 },enabled:((createOpen&&requestType==='STOCK_OUT')||transferOpen)&&stockLookupBranchId!==undefined,retry:false})
 const availableBatchIds=useMemo(()=>new Set((stockAvailability.data??[]).filter(item=>item.availableQuantity>0).map(item=>item.batchId)),[stockAvailability.data])
 const productOptions=useMemo(()=>((products.data??[]) as StockProduct[]).filter(product=>product.isActive&&product.name.toLocaleLowerCase('ar').includes(productSearch.trim().toLocaleLowerCase('ar'))),[products.data,productSearch])
 const batchOptions=useMemo(()=>((batches.data??[]) as StockBatch[]).filter(batch=>requestType==='STOCK_OUT'?availableBatchIds.has(batch.id):(stockInMode==='existing'&&(!productId||batch.productId===Number(productId)))),[batches.data,requestType,stockInMode,productId,availableBatchIds])
 const transferBatchOptions=useMemo(()=>((batches.data??[]) as StockBatch[]).filter(batch=>availableBatchIds.has(batch.id)),[batches.data,availableBatchIds])
 const selectedAvailableBatch=stockAvailability.data?.find(item=>item.batchId===Number(batchId))
 const selectedTransferBatch=stockAvailability.data?.find(item=>item.batchId===Number(transferBatchId))
 const canCreateIn=session?.permissions.includes('CREATE_STOCK_IN_REQUEST')??false
 const canCreateOut=session?.permissions.includes('CREATE_STOCK_OUT_REQUEST')??false
 const canApprove=session?.permissions.includes('APPROVE_STOCK_REQUESTS')??false
 const canReject=session?.permissions.includes('REJECT_STOCK_REQUESTS')??false
 const canTransfer=session?.permissions.includes('TRANSFER_STOCK')??false
 const refresh=async()=>{await Promise.all([client.invalidateQueries({queryKey:['stock-requests']}),client.invalidateQueries({queryKey:['inventory','stock-levels']}),client.invalidateQueries({queryKey:['inventory-movements']}),client.invalidateQueries({queryKey:['stock-request-batches']})])}
 const createMutation=useMutation({mutationFn:async()=>{
  if(!requestBranchId)throw new Error('اختر الفرع أولًا')
  const amount=Number(quantity)
  if(!Number.isInteger(amount)||amount<1)throw new Error('أدخل كمية صحيحة أكبر من صفر')
  if(requestType==='STOCK_OUT'){
   if(!batchId)throw new Error('اختر الدفعة المطلوبة')
   return createStockOutRequest({branchId:requestBranchId,batchId:Number(batchId),quantity:amount})
  }
  if(stockInMode==='existing'){
   if(!batchId)throw new Error('اختر الدفعة')
   return createStockInRequest({branchId:requestBranchId,batchId:Number(batchId),quantity:amount})
  }
  if(!productId||!batchNumber.trim()||!expiryDate)throw new Error('أكمل بيانات المنتج والدفعة وتاريخ الصلاحية')
  return createStockInRequest({branchId:requestBranchId,productId:Number(productId),batchNumber:batchNumber.trim(),expiryDate,quantity:amount})
 },onSuccess:async()=>{setCreateOpen(false);resetCreate();await refresh()}})
 const approveMutation=useMutation({mutationFn:()=>selectedRequest?approveStockRequest(selectedRequest.id):Promise.reject(new Error('اختر طلبًا')),onSuccess:async()=>{setApproveOpen(false);setSelectedRequest(null);await refresh()}})
 const rejectMutation=useMutation({mutationFn:()=>selectedRequest?rejectStockRequest(selectedRequest.id,rejectReason.trim()):Promise.reject(new Error('اختر طلبًا')),onSuccess:async()=>{setRejectOpen(false);setSelectedRequest(null);setRejectReason('');await refresh()}})
 const transferMutation=useMutation({mutationFn:()=>{const amount=Number(transferQuantity);if(!transferSourceBranchId||!transferDestinationBranchId)throw new Error('اختر فرعي التحويل');if(transferSourceBranchId===transferDestinationBranchId)throw new Error('يجب اختيار فرعين مختلفين');if(!transferBatchId)throw new Error('اختر الدفعة');if(!Number.isInteger(amount)||amount<1)throw new Error('أدخل كمية صحيحة أكبر من صفر');return transferStock({sourceBranchId:transferSourceBranchId,destinationBranchId:transferDestinationBranchId,batchId:Number(transferBatchId),quantity:amount})},onSuccess:async()=>{setTransferOpen(false);setTransferBatchId('');setTransferQuantity('1');await refresh()}})
 function resetCreate(){setQuantity('1');setProductSearch('');setProductId('');setBatchId('');setStockInMode('new');setBatchNumber('');setExpiryDate('');setRequestType('STOCK_IN');createMutation.reset()}
 function submitCreate(event:FormEvent<HTMLFormElement>){event.preventDefault();createMutation.mutate()}
 function updateFilter(key:'status'|'type',value:string){const next=new URLSearchParams(params);if(value)next.set(key,value);else next.delete(key);next.delete('page');setParams(next)}
 function changePage(nextPage:number){const next=new URLSearchParams(params);if(nextPage>1)next.set('page',String(nextPage));else next.delete('page');setParams(next)}
 const columns:Column<StockRequest>[]=[
  {key:'request',header:'رقم الطلب',render:row=>'#'+row.id},
  {key:'branch',header:'الفرع',render:row=>row.branch.name},
  {key:'type',header:'النوع',render:row=>typeLabels[row.type]??row.type},
  {key:'product',header:'المنتج والدفعة',render:row=>row.batch?.product.name??row.product?.name??'—'},
  {key:'batch',header:'رقم التشغيلة',render:row=>row.batch?.batchNumber??row.batchNumber??'—'},
  {key:'quantity',header:'الكمية',render:row=>row.quantity.toLocaleString('ar-EG')},
  {key:'requester',header:'مقدم الطلب',render:row=>row.requestedBy.name},
  {key:'status',header:'الحالة',render:row=><div className={styles.statusCell}><StatusLabel status={row.status}/>{row.rejectionReason?<small>{row.rejectionReason}</small>:null}</div>},
  {key:'actions',header:'الإجراءات',render:row=>row.status==='PENDING'&&(canApprove||canReject)?<div className={styles.rowActions}>{canApprove?<Button onClick={()=>{setSelectedRequest(row);setApproveOpen(true)}}>اعتماد</Button>:null}{canReject?<Button variant="danger" onClick={()=>{setSelectedRequest(row);setRejectReason('');setRejectOpen(true)}}>رفض</Button>:null}</div>:'—'}
 ]
 return <>
  <PageHeader title="طلبات المخزون" description="إنشاء ومتابعة طلبات إدخال وإخراج المخزون واعتمادها حسب صلاحياتك." actions={<div className={styles.headerActions}>{canTransfer?<Button variant="secondary" onClick={()=>{setTransferSourceBranchId(activeBranchId??branches[0]?.id);setTransferDestinationBranchId(branches.find(branch=>branch.id!==(activeBranchId??branches[0]?.id))?.id);setTransferOpen(true)}}>تحويل مخزون بين الفروع</Button>:null}{canCreateIn?<Button onClick={()=>{setRequestType('STOCK_IN');setCreateOpen(true)}}>طلب إدخال جديد</Button>:null}{canCreateOut?<Button variant="secondary" onClick={()=>{setRequestType('STOCK_OUT');setCreateOpen(true)}}>طلب إخراج جديد</Button>:null}</div>}/>
  <section className={styles.filters} aria-label="فلاتر طلبات المخزون">
   <Select label="الحالة" value={params.get('status')??''} onChange={value=>updateFilter('status',value)} placeholder="كل الحالات" options={[{value:'PENDING',label:'قيد الانتظار'},{value:'APPROVED',label:'تم الاعتماد'},{value:'REJECTED',label:'مرفوض'}]}/>
   <Select label="النوع" value={params.get('type')??''} onChange={value=>updateFilter('type',value)} placeholder="كل الأنواع" options={[{value:'STOCK_IN',label:'إدخال مخزون'},{value:'STOCK_OUT',label:'إخراج مخزون'}]}/>
   <label className={styles.filterField}><span>الفرع</span><select value={branchFilter} onChange={event=>setBranchFilter(event.target.value)}><option value="active">الفرع الحالي</option>{session?.branchScope==='ALL'?<option value="all">كل الفروع</option>:null}{branches.map(branch=><option key={branch.id} value={String(branch.id)}>{branch.name}</option>)}</select></label>
   <Button variant="secondary" onClick={()=>void list.refetch()}>تحديث</Button>
  </section>
  {list.isError?<ErrorState title={statusCode(list.error)===403?'ليس لديك صلاحية عرض طلبات المخزون':'تعذر تحميل طلبات المخزون'} description={apiMessage(list.error,'تعذر الاتصال بالخادم أو أن استجابة الطلبات لا تطابق العقد المتوقع.')} onRetry={()=>void list.refetch()}/>:<>
   <div className={styles.summary}>{list.isPending?'جارٍ تحميل الطلبات…':'إجمالي الطلبات: '+(list.data?.pagination.total??0)}</div>
   <DataTable columns={columns} rows={list.data?.data??[]} rowKey={row=>String(row.id)} loading={list.isPending} empty={<EmptyState title="لا توجد طلبات مخزون" description="غيّر الفلاتر أو أنشئ طلب إدخال أو إخراج جديدًا إذا كانت صلاحيتك تسمح."/>}/>
   {list.data&&list.data.pagination.totalPages>1?<div className={styles.pagination}><Pagination page={list.data.pagination.page} totalPages={list.data.pagination.totalPages} onChange={changePage}/></div>:null}
  </>}
  <Dialog open={createOpen} onOpenChange={open=>{setCreateOpen(open);if(!open)resetCreate()}} title={requestType==='STOCK_IN'?'طلب إدخال مخزون جديد':'طلب إخراج مخزون جديد'}>
   <form className={styles.form} onSubmit={submitCreate}>
    <label className={styles.filterField}><span>الفرع</span><select required value={requestBranchId??''} onChange={event=>{setRequestBranchId(Number(event.target.value));setBatchId('')}}><option value="" disabled>اختر الفرع</option>{branches.map(branch=><option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
    {requestType==='STOCK_IN'?<>
     <div className={styles.modeSwitch}><label><input type="radio" checked={stockInMode==='new'} onChange={()=>{setStockInMode('new');setBatchId('')}}/> دفعة جديدة</label><label><input type="radio" checked={stockInMode==='existing'} onChange={()=>{setStockInMode('existing');setProductId('')}}/> دفعة موجودة</label></div>
     {stockInMode==='new'?<>
      <Field id="stock-product-search" label="بحث عن المنتج" value={productSearch} onChange={(event:ChangeEvent<HTMLInputElement>)=>setProductSearch(event.target.value)} placeholder="اكتب اسم المنتج"/>
      <label className={styles.filterField}><span>المنتج</span><select required value={productId} onChange={event=>setProductId(event.target.value)}><option value="">اختر المنتج</option>{productOptions.map(product=><option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
      <Field id="stock-batch-number" label="رقم التشغيلة" value={batchNumber} onChange={(event:ChangeEvent<HTMLInputElement>)=>setBatchNumber(event.target.value)} required/>
      <Field id="stock-expiry-date" label="تاريخ الصلاحية" type="date" value={expiryDate} onChange={(event:ChangeEvent<HTMLInputElement>)=>setExpiryDate(event.target.value)} required/>
     </>:<label className={styles.filterField}><span>الدفعة</span><select required value={batchId} disabled={stockAvailability.isPending||stockAvailability.isError||batchOptions.length===0} onChange={event=>setBatchId(event.target.value)}><option value="">اختر دفعة متاحة</option>{batchOptions.map(batch=><option key={batch.id} value={batch.id}>{batch.product.name} · {batch.batchNumber} · {formatDate(batch.expiryDate)} · متاح {(stockAvailability.data?.find(item=>item.batchId===batch.id)?.availableQuantity??0).toLocaleString('ar-EG')}</option>)}</select></label>}
    </>:<label className={styles.filterField}><span>الدفعة</span><select required value={batchId} onChange={event=>setBatchId(event.target.value)}><option value="">اختر الدفعة</option>{batchOptions.map(batch=><option key={batch.id} value={batch.id}>{batch.product.name} · {batch.batchNumber} · {formatDate(batch.expiryDate)} · متاح {(stockAvailability.data?.find(item=>item.batchId===batch.id)?.availableQuantity??0).toLocaleString('ar-EG')}</option>)}</select></label>}
    <Field id="stock-quantity" label="الكمية" type="number" min="1" step="1" value={quantity} onChange={(event:ChangeEvent<HTMLInputElement>)=>setQuantity(event.target.value)} required/>
    {products.isError&&requestType==='STOCK_IN'?<p className={styles.error}>{apiMessage(products.error,'تعذر تحميل المنتجات.')}</p>:null}
    {batches.isError?<p className={styles.error}>{apiMessage(batches.error,'تعذر تحميل الدفعات.')}</p>:null}
    {requestType==='STOCK_OUT'&&selectedAvailableBatch?<p className={styles.hint}>الكمية المتاحة بعد الحجوزات: {selectedAvailableBatch.availableQuantity.toLocaleString('ar-EG')}</p>:null}
    {requestType==='STOCK_OUT'&&stockAvailability.isPending?<p role="status">جارٍ تحميل التشغيلات المتاحة لهذا الفرع…</p>:null}
    {requestType==='STOCK_OUT'&&stockAvailability.isError?<p className={styles.error}>{apiMessage(stockAvailability.error,'تعذر تحميل أرصدة التشغيلات.')}</p>:null}
    {requestType==='STOCK_OUT'&&!stockAvailability.isPending&&!stockAvailability.isError&&!batchOptions.length?<p className={styles.hint}>لا توجد تشغيلات لها رصيد متاح في هذا الفرع.</p>:null}
    {createMutation.isError?<p className={styles.error} role="alert">{apiMessage(createMutation.error,'تعذر إنشاء الطلب.')}</p>:null}
    <div className={styles.formActions}><Button type="submit" disabled={createMutation.isPending||!requestBranchId||products.isLoading||batches.isLoading||(requestType==='STOCK_OUT'&&(stockAvailability.isPending||stockAvailability.isError||!selectedAvailableBatch||Number(quantity)>selectedAvailableBatch.availableQuantity))} loading={createMutation.isPending}>إرسال الطلب</Button><Button type="button" variant="secondary" onClick={()=>setCreateOpen(false)}>إلغاء</Button></div>
   </form>
  </Dialog>
  <Dialog open={approveOpen} onOpenChange={setApproveOpen} title="تأكيد اعتماد طلب المخزون">
   <div className={styles.confirm}><p>هل تريد اعتماد الطلب رقم #{selectedRequest?.id}؟ سيتم تنفيذ حركة المخزون فعليًا بعد موافقة الخادم.</p>{approveMutation.isError?<p className={styles.error} role="alert">{apiMessage(approveMutation.error,'تعذر اعتماد الطلب.')}</p>:null}<div className={styles.formActions}><Button onClick={()=>approveMutation.mutate()} loading={approveMutation.isPending}>تأكيد الاعتماد</Button><Button variant="secondary" onClick={()=>setApproveOpen(false)}>رجوع</Button></div></div>
  </Dialog>
  <Dialog open={rejectOpen} onOpenChange={setRejectOpen} title="رفض طلب المخزون">
   <div className={styles.confirm}><Field as="textarea" id="stock-reject-reason" label="سبب الرفض" value={rejectReason} onChange={(event:ChangeEvent<HTMLTextAreaElement>)=>setRejectReason(event.target.value)} required/><p className={styles.hint}>سبب الرفض مطلوب وسيظهر في سجل الطلب.</p>{rejectMutation.isError?<p className={styles.error} role="alert">{apiMessage(rejectMutation.error,'تعذر رفض الطلب.')}</p>:null}<div className={styles.formActions}><Button variant="danger" disabled={!rejectReason.trim()} onClick={()=>rejectMutation.mutate()} loading={rejectMutation.isPending}>تأكيد الرفض</Button><Button variant="secondary" onClick={()=>setRejectOpen(false)}>رجوع</Button></div></div>
  </Dialog>
  <Dialog open={transferOpen} onOpenChange={setTransferOpen} title="تحويل مخزون بين الفروع">
   <form className={styles.form} onSubmit={event=>{event.preventDefault();transferMutation.mutate()}}>
    <label className={styles.filterField}><span>من فرع</span><select required value={transferSourceBranchId??''} onChange={event=>{setTransferSourceBranchId(Number(event.target.value));setTransferBatchId('')}}><option value="">اختر الفرع المصدر</option>{branches.map(branch=><option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
    <label className={styles.filterField}><span>إلى فرع</span><select required value={transferDestinationBranchId??''} onChange={event=>setTransferDestinationBranchId(Number(event.target.value))}><option value="">اختر الفرع المستلم</option>{branches.filter(branch=>branch.id!==transferSourceBranchId).map(branch=><option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
    <label className={styles.filterField}><span>الدفعة</span><select required value={transferBatchId} disabled={stockAvailability.isPending||stockAvailability.isError||transferBatchOptions.length===0} onChange={event=>setTransferBatchId(event.target.value)}><option value="">اختر الدفعة</option>{transferBatchOptions.map(batch=><option key={batch.id} value={batch.id}>{batch.product.name} · {batch.batchNumber} · {formatDate(batch.expiryDate)}</option>)}</select></label>
    <Field id="transfer-quantity" label="الكمية" type="number" min="1" step="1" value={transferQuantity} onChange={(event:ChangeEvent<HTMLInputElement>)=>setTransferQuantity(event.target.value)} required/>
    {transferMutation.isError?<p className={styles.error} role="alert">{apiMessage(transferMutation.error,'تعذر تحويل المخزون.')}</p>:null}
    {batches.isError?<p className={styles.error}>{apiMessage(batches.error,'تعذر تحميل الدفعات.')}</p>:null}
    {selectedTransferBatch?<p className={styles.hint}>الكمية المتاحة للتحويل: {selectedTransferBatch.availableQuantity.toLocaleString('ar-EG')}</p>:null}
    {stockAvailability.isPending?<p role="status">جارٍ تحميل التشغيلات المتاحة في الفرع المصدر…</p>:null}
    {stockAvailability.isError?<p className={styles.error}>{apiMessage(stockAvailability.error,'تعذر تحميل أرصدة التشغيلات.')}</p>:null}
    {!stockAvailability.isPending&&!stockAvailability.isError&&!transferBatchOptions.length?<p className={styles.hint}>لا توجد تشغيلات متاحة للتحويل من هذا الفرع.</p>:null}
    <div className={styles.formActions}><Button type="submit" disabled={transferMutation.isPending||stockAvailability.isPending||stockAvailability.isError||!selectedTransferBatch||Number(transferQuantity)>selectedTransferBatch.availableQuantity||batches.isLoading||!transferSourceBranchId||!transferDestinationBranchId||transferSourceBranchId===transferDestinationBranchId} loading={transferMutation.isPending}>تنفيذ التحويل</Button><Button type="button" variant="secondary" onClick={()=>setTransferOpen(false)}>إلغاء</Button></div>
   </form>
  </Dialog>
 </>
}
