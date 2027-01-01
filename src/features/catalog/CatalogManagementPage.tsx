import {useMemo,useState,type ChangeEvent,type FormEvent} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {useAuth} from '../auth/useAuth'
import {Button} from '../../ui/Button/Button'
import {DataTable,type Column} from '../../ui/DataTable/DataTable'
import {Dialog} from '../../ui/Dialog/Dialog'
import {EmptyState} from '../../ui/EmptyState/EmptyState'
import {ErrorState} from '../../ui/ErrorState/ErrorState'
import {Field} from '../../ui/Field/Field'
import {PageHeader} from '../../ui/PageHeader/PageHeader'
import {Pagination} from '../../ui/Pagination/Pagination'
import type {CatalogBranch,CatalogCategory,CatalogProduct} from './catalog.schema'
import {createCatalogBranch,createCatalogCategory,createCatalogProduct,getCatalogBranches,getCatalogCategories,getCatalogProducts,setBranchActive,setCategoryActive,setProductActive,updateCatalogBranch,updateCatalogCategory,updateCatalogProduct,type BranchPayload,type CategoryPayload,type ProductPayload} from './catalog.api'
import styles from './CatalogManagementPage.module.css'

type Tab='products'|'categories'|'branches'
const emptyProduct=():ProductPayload=>({name:'',barcode:'',activeIngredient:'',strength:'',dosageForm:'',manufacturer:'',imageUrl:'',categoryIds:[]})
const emptyCategory=():CategoryPayload=>({key:'',nameAr:'',nameEn:'',description:'',imageUrl:'',sortOrder:0})
const emptyBranch=():BranchPayload=>({name:'',address:'',deliveryEnabled:false})
function Active({value}:{value:boolean}){return <span className={value?styles.active:styles.inactive}>{value?'نشط':'متوقف'}</span>}

export function CatalogManagementPage(){
 const {session}=useAuth()
 const client=useQueryClient()
 const [tab,setTab]=useState<Tab>('products')
 const [productOpen,setProductOpen]=useState(false)
 const [categoryOpen,setCategoryOpen]=useState(false)
 const [branchOpen,setBranchOpen]=useState(false)
 const [editingProduct,setEditingProduct]=useState<CatalogProduct|null>(null)
 const [editingCategory,setEditingCategory]=useState<CatalogCategory|null>(null)
 const [editingBranch,setEditingBranch]=useState<CatalogBranch|null>(null)
 const [productDraft,setProductDraft]=useState<ProductPayload>(emptyProduct())
 const [categoryDraft,setCategoryDraft]=useState<CategoryPayload>(emptyCategory())
 const [branchDraft,setBranchDraft]=useState<BranchPayload>(emptyBranch())
 const [search,setSearch]=useState('')
 const [page,setPage]=useState(1)
 const products=useQuery({queryKey:['catalog-products'],queryFn:getCatalogProducts,enabled:Boolean(session?.permissions.includes('MANAGE_PRODUCTS')),retry:false})
 const categories=useQuery({queryKey:['catalog-categories'],queryFn:getCatalogCategories,enabled:Boolean(session?.permissions.includes('MANAGE_PRODUCTS')),retry:false})
 const branches=useQuery({queryKey:['catalog-branches'],queryFn:getCatalogBranches,enabled:Boolean(session?.permissions.includes('MANAGE_BRANCHES')),retry:false})
 const refresh=async()=>{await Promise.all([client.invalidateQueries({queryKey:['catalog-products']}),client.invalidateQueries({queryKey:['catalog-categories']}),client.invalidateQueries({queryKey:['catalog-branches']}),client.invalidateQueries({queryKey:['branches']})])}
 const productMutation=useMutation({mutationFn:()=>editingProduct?updateCatalogProduct(editingProduct.id,productDraft):createCatalogProduct(productDraft),onSuccess:async()=>{setProductOpen(false);setEditingProduct(null);setProductDraft(emptyProduct());await refresh()}})
 const categoryMutation=useMutation({mutationFn:()=>editingCategory?updateCatalogCategory(editingCategory.id,{nameAr:categoryDraft.nameAr,nameEn:categoryDraft.nameEn,description:categoryDraft.description,imageUrl:categoryDraft.imageUrl,sortOrder:categoryDraft.sortOrder}):createCatalogCategory(categoryDraft),onSuccess:async()=>{setCategoryOpen(false);setEditingCategory(null);setCategoryDraft(emptyCategory());await refresh()}})
 const branchMutation=useMutation({mutationFn:()=>editingBranch?updateCatalogBranch(editingBranch.id,branchDraft):createCatalogBranch(branchDraft),onSuccess:async()=>{setBranchOpen(false);setEditingBranch(null);setBranchDraft(emptyBranch());await refresh()}})
 const productStatus=useMutation({mutationFn:({id,active}:{id:number;active:boolean})=>setProductActive(id,active),onSuccess:refresh})
 const categoryStatus=useMutation({mutationFn:({id,active}:{id:number;active:boolean})=>setCategoryActive(id,active),onSuccess:refresh})
 const branchStatus=useMutation({mutationFn:({id,active}:{id:number;active:boolean})=>setBranchActive(id,active),onSuccess:refresh})
 const categoryOptions=useMemo(()=>categories.data??[],[categories.data])
 const productColumns:Column<CatalogProduct>[]=[
  {key:'name',header:'المنتج',render:row=><div className={styles.primaryCell}><strong>{row.name}</strong><small>{row.activeIngredient} · {row.strength} · {row.dosageForm}</small></div>},
  {key:'manufacturer',header:'الشركة',render:row=>row.manufacturer},
  {key:'barcode',header:'الباركود',render:row=>row.barcode??'غير مسجل'},
  {key:'categories',header:'التصنيفات',render:row=>row.categories.map(category=>category.nameAr).join('، ')||'—'},
  {key:'status',header:'الحالة',render:row=><Active value={row.isActive}/>},
  {key:'actions',header:'الإجراءات',render:row=><div className={styles.actions}><Button variant="secondary" onClick={()=>{setEditingProduct(row);setProductDraft({name:row.name,barcode:row.barcode??'',activeIngredient:row.activeIngredient,strength:row.strength,dosageForm:row.dosageForm,manufacturer:row.manufacturer,imageUrl:row.imageUrl??'',categoryIds:row.categories.map(category=>category.id)});setProductOpen(true)}}>تعديل</Button><Button variant={row.isActive?'danger':'secondary'} onClick={()=>productStatus.mutate({id:row.id,active:!row.isActive})} disabled={productStatus.isPending}>{row.isActive?'تعطيل':'تفعيل'}</Button></div>}
 ]
 const categoryColumns:Column<CatalogCategory>[]=[
  {key:'name',header:'التصنيف',render:row=><div className={styles.primaryCell}><strong>{row.nameAr}</strong><small>{row.nameEn} · {row.key}</small></div>},
  {key:'count',header:'عدد المنتجات',render:row=>row.productCount.toLocaleString('ar-EG')},
  {key:'order',header:'الترتيب',render:row=>row.sortOrder.toLocaleString('ar-EG')},
  {key:'status',header:'الحالة',render:row=><Active value={row.isActive}/>},
  {key:'actions',header:'الإجراءات',render:row=><div className={styles.actions}><Button variant="secondary" onClick={()=>{setEditingCategory(row);setCategoryDraft({key:row.key,nameAr:row.nameAr,nameEn:row.nameEn,description:row.description??'',imageUrl:row.imageUrl??'',sortOrder:row.sortOrder});setCategoryOpen(true)}}>تعديل</Button><Button variant={row.isActive?'danger':'secondary'} onClick={()=>categoryStatus.mutate({id:row.id,active:!row.isActive})} disabled={categoryStatus.isPending}>{row.isActive?'تعطيل':'تفعيل'}</Button></div>}
 ]
 const branchColumns:Column<CatalogBranch>[]=[
  {key:'name',header:'الفرع',render:row=><div className={styles.primaryCell}><strong>{row.name}</strong><small>{row.address}</small></div>},
  {key:'delivery',header:'التوصيل',render:row=>row.deliveryEnabled?'مفعل':'غير مفعل'},
  {key:'status',header:'الحالة',render:row=><Active value={row.isActive}/>},
  {key:'actions',header:'الإجراءات',render:row=><div className={styles.actions}><Button variant="secondary" onClick={()=>{setEditingBranch(row);setBranchDraft({name:row.name,address:row.address,deliveryEnabled:row.deliveryEnabled});setBranchOpen(true)}}>تعديل</Button><Button variant={row.isActive?'danger':'secondary'} onClick={()=>branchStatus.mutate({id:row.id,active:!row.isActive})} disabled={branchStatus.isPending}>{row.isActive?'تعطيل':'تفعيل'}</Button></div>}
 ]
 const error=products.isError?products.error:categories.isError?categories.error:branches.isError?branches.error:undefined
 const activeRows=tab==='products'?products.data??[]:tab==='categories'?categories.data??[]:branches.data??[]
 const filteredRows=useMemo(()=>{const term=search.trim().toLocaleLowerCase();if(!term)return activeRows;return activeRows.filter(row=>{const value=tab==='products'?`${(row as CatalogProduct).name} ${(row as CatalogProduct).activeIngredient} ${(row as CatalogProduct).manufacturer} ${(row as CatalogProduct).barcode??''}`:tab==='categories'?`${(row as CatalogCategory).nameAr} ${(row as CatalogCategory).nameEn} ${(row as CatalogCategory).key}`:`${(row as CatalogBranch).name} ${(row as CatalogBranch).address}`;return value.toLocaleLowerCase().includes(term)})},[activeRows,search,tab])
 const pageSize=15
 const totalPages=Math.max(1,Math.ceil(filteredRows.length/pageSize))
 const visibleRows=filteredRows.slice((page-1)*pageSize,page*pageSize)
 const loading=tab==='products'?products.isPending:tab==='categories'?categories.isPending:branches.isPending
 const columns=tab==='products'?productColumns:tab==='categories'?categoryColumns:branchColumns
 const canManageBranches=session?.permissions.includes('MANAGE_BRANCHES')??false
 const showCreate=tab==='products'||tab==='categories'||canManageBranches
 function submitProduct(event:FormEvent<HTMLFormElement>){event.preventDefault();productMutation.mutate()}
 function submitCategory(event:FormEvent<HTMLFormElement>){event.preventDefault();categoryMutation.mutate()}
 function submitBranch(event:FormEvent<HTMLFormElement>){event.preventDefault();branchMutation.mutate()}
 return <>
  <PageHeader title="إدارة الكتالوج والفروع" description="إدارة المنتجات والتصنيفات والفروع الرئيسية، مع تفعيل وتعطيل السجلات." actions={showCreate?<Button onClick={()=>{if(tab==='products'){setEditingProduct(null);setProductDraft(emptyProduct());setProductOpen(true)}else if(tab==='categories'){setEditingCategory(null);setCategoryDraft(emptyCategory());setCategoryOpen(true)}else{setEditingBranch(null);setBranchDraft(emptyBranch());setBranchOpen(true)}}}>إضافة جديد</Button>:null}/>
  <div className={styles.tabs}><Button variant={tab==='products'?'primary':'secondary'} onClick={()=>{setTab('products');setSearch('');setPage(1)}}>المنتجات</Button><Button variant={tab==='categories'?'primary':'secondary'} onClick={()=>{setTab('categories');setSearch('');setPage(1)}}>التصنيفات</Button>{canManageBranches?<Button variant={tab==='branches'?'primary':'secondary'} onClick={()=>{setTab('branches');setSearch('');setPage(1)}}>الفروع</Button>:null}</div>
  {error?<ErrorState title="تعذر تحميل بيانات الإدارة" description={apiMessage(error)} onRetry={()=>void refresh()}/>:<><Field id="catalog-search" label={tab==='products'?'بحث باسم المنتج أو المادة الفعالة أو الباركود':tab==='categories'?'بحث باسم التصنيف':'بحث باسم الفرع أو العنوان'} value={search} onChange={(event:ChangeEvent<HTMLInputElement>)=>{setSearch(event.target.value);setPage(1)}}/><DataTable columns={columns as Column<typeof activeRows[number]>[]} rows={visibleRows} rowKey={row=>String(row.id)} loading={loading} empty={<EmptyState title="لا توجد بيانات مطابقة" description="غيّر عبارة البحث أو أزلها لعرض جميع العناصر."/>}/>{totalPages>1?<Pagination page={page} totalPages={totalPages} onChange={setPage}/>:null}</>}
  <Dialog open={productOpen} onOpenChange={setProductOpen} title={editingProduct?'تعديل منتج':'إضافة منتج'}>
   <form className={styles.form} onSubmit={submitProduct}>
    <Field id="catalog-product-name" label="اسم المنتج" value={productDraft.name} onChange={(event:ChangeEvent<HTMLInputElement>)=>setProductDraft(value=>({...value,name:event.target.value}))} required/>
    <div className={styles.formGrid}><Field id="catalog-product-barcode" label="الباركود" value={productDraft.barcode??''} onChange={(event:ChangeEvent<HTMLInputElement>)=>setProductDraft(value=>({...value,barcode:event.target.value}))}/><Field id="catalog-product-manufacturer" label="الشركة المصنعة" value={productDraft.manufacturer} onChange={(event:ChangeEvent<HTMLInputElement>)=>setProductDraft(value=>({...value,manufacturer:event.target.value}))} required/><Field id="catalog-product-ingredient" label="المادة الفعالة" value={productDraft.activeIngredient} onChange={(event:ChangeEvent<HTMLInputElement>)=>setProductDraft(value=>({...value,activeIngredient:event.target.value}))} required/><Field id="catalog-product-strength" label="التركيز" value={productDraft.strength} onChange={(event:ChangeEvent<HTMLInputElement>)=>setProductDraft(value=>({...value,strength:event.target.value}))} required/><Field id="catalog-product-form" label="الشكل الدوائي" value={productDraft.dosageForm} onChange={(event:ChangeEvent<HTMLInputElement>)=>setProductDraft(value=>({...value,dosageForm:event.target.value}))} required/><Field id="catalog-product-image" label="رابط الصورة" value={productDraft.imageUrl??''} onChange={(event:ChangeEvent<HTMLInputElement>)=>setProductDraft(value=>({...value,imageUrl:event.target.value}))}/></div>
    <fieldset className={styles.categoryChoices}><legend>التصنيفات</legend>{categoryOptions.map(category=><label key={category.id}><input type="checkbox" checked={productDraft.categoryIds.includes(category.id)} onChange={(event:ChangeEvent<HTMLInputElement>)=>setProductDraft(value=>({...value,categoryIds:event.target.checked?[...value.categoryIds,category.id]:value.categoryIds.filter(id=>id!==category.id)}))}/>{category.nameAr}</label>)}</fieldset>
    {productMutation.isError?<p className={styles.error}>{apiMessage(productMutation.error)}</p>:null}
    <Button type="submit" loading={productMutation.isPending}>حفظ المنتج</Button>
   </form>
  </Dialog>
  <Dialog open={categoryOpen} onOpenChange={setCategoryOpen} title={editingCategory?'تعديل تصنيف':'إضافة تصنيف'}>
   <form className={styles.form} onSubmit={submitCategory}>
    <Field id="catalog-category-key" label="المفتاح (Slug)" value={categoryDraft.key} onChange={(event:ChangeEvent<HTMLInputElement>)=>setCategoryDraft(value=>({...value,key:event.target.value}))} required disabled={Boolean(editingCategory)}/>
    <Field id="catalog-category-ar" label="الاسم بالعربية" value={categoryDraft.nameAr} onChange={(event:ChangeEvent<HTMLInputElement>)=>setCategoryDraft(value=>({...value,nameAr:event.target.value}))} required/>
    <Field id="catalog-category-en" label="الاسم بالإنجليزية" value={categoryDraft.nameEn} onChange={(event:ChangeEvent<HTMLInputElement>)=>setCategoryDraft(value=>({...value,nameEn:event.target.value}))} required/>
    <Field id="catalog-category-description" label="الوصف" value={categoryDraft.description??''} onChange={(event:ChangeEvent<HTMLInputElement>)=>setCategoryDraft(value=>({...value,description:event.target.value}))}/>
    <Field id="catalog-category-image" label="رابط الصورة" value={categoryDraft.imageUrl??''} onChange={(event:ChangeEvent<HTMLInputElement>)=>setCategoryDraft(value=>({...value,imageUrl:event.target.value}))}/>
    <Field id="catalog-category-order" label="ترتيب العرض" type="number" min="0" value={String(categoryDraft.sortOrder)} onChange={(event:ChangeEvent<HTMLInputElement>)=>setCategoryDraft(value=>({...value,sortOrder:Number(event.target.value)}))}/>
    {categoryMutation.isError?<p className={styles.error}>{apiMessage(categoryMutation.error)}</p>:null}
    <Button type="submit" loading={categoryMutation.isPending}>حفظ التصنيف</Button>
   </form>
  </Dialog>
  <Dialog open={branchOpen} onOpenChange={setBranchOpen} title={editingBranch?'تعديل فرع':'إضافة فرع'}>
   <form className={styles.form} onSubmit={submitBranch}>
    <Field id="catalog-branch-name" label="اسم الفرع" value={branchDraft.name} onChange={(event:ChangeEvent<HTMLInputElement>)=>setBranchDraft(value=>({...value,name:event.target.value}))} required/>
    <Field id="catalog-branch-address" label="العنوان" value={branchDraft.address} onChange={(event:ChangeEvent<HTMLInputElement>)=>setBranchDraft(value=>({...value,address:event.target.value}))} required/>
    <label className={styles.checkField}><input type="checkbox" checked={branchDraft.deliveryEnabled} onChange={(event:ChangeEvent<HTMLInputElement>)=>setBranchDraft(value=>({...value,deliveryEnabled:event.target.checked}))}/> تفعيل التوصيل للفرع</label>
    {branchMutation.isError?<p className={styles.error}>{apiMessage(branchMutation.error)}</p>:null}
    <Button type="submit" loading={branchMutation.isPending}>حفظ الفرع</Button>
   </form>
  </Dialog>
 </>
}
