import {api} from '../../app/api'
import {branchListSchema,categoryListSchema,productListSchema} from './catalog.schema'

export type BranchPayload={name:string;address:string;deliveryEnabled:boolean}
export type CategoryPayload={key:string;nameAr:string;nameEn:string;description?:string;imageUrl?:string;sortOrder:number}
export type ProductPayload={name:string;barcode?:string;activeIngredient:string;strength:string;dosageForm:string;manufacturer:string;imageUrl?:string;categoryIds:number[]}

export async function getCatalogProducts(){const response=await api.get('/products/all');return productListSchema.parse(response.data)}
export async function getCatalogCategories(){const response=await api.get('/categories/manage');return categoryListSchema.parse(response.data)}
export async function getCatalogBranches(){const [active,inactive]=await Promise.all([api.get('/branches'),api.get('/branches/inactive')]);return branchListSchema.parse([...active.data,...inactive.data])}
export async function createCatalogProduct(payload:ProductPayload){const response=await api.post('/products',payload);return response.data}
export async function updateCatalogProduct(id:number,payload:ProductPayload){const response=await api.put('/products/'+id,payload);return response.data}
export async function setProductActive(id:number,active:boolean){const response=active?await api.patch('/products/'+id+'/activate'):await api.delete('/products/'+id);return response.data}
export async function createCatalogCategory(payload:CategoryPayload){const response=await api.post('/categories',payload);return response.data}
export async function updateCatalogCategory(id:number,payload:Partial<Omit<CategoryPayload,'key'>>){const response=await api.put('/categories/'+id,payload);return response.data}
export async function setCategoryActive(id:number,active:boolean){const response=active?await api.patch('/categories/'+id+'/activate'):await api.delete('/categories/'+id);return response.data}
export async function createCatalogBranch(payload:BranchPayload){const response=await api.post('/branches',payload);return response.data}
export async function updateCatalogBranch(id:number,payload:Partial<BranchPayload>){const response=await api.put('/branches/'+id,payload);return response.data}
export async function setBranchActive(id:number,active:boolean){const response=active?await api.patch('/branches/'+id+'/activate'):await api.delete('/branches/'+id);return response.data}
