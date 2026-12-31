import {api} from '../../app/api'
import {purchaseListSchema,supplierListSchema} from './procurement.schema'

export type SupplierPayload={name:string;phone:string;email?:string;address?:string}
export type PurchaseItemPayload={productId:number;quantity:number;unitCost:number;batchNumber:string;expiryDate:string}
export type PurchasePayload={supplierId:number;branchId:number;invoiceNumber:string;items:PurchaseItemPayload[]}
export type PurchaseFilters={page:number;limit:number;branchId?:number;status?:string}

export async function getSuppliers(){
 const response=await api.get('/suppliers')
 return supplierListSchema.parse(response.data)
}
export async function createSupplier(payload:SupplierPayload){
 const response=await api.post('/suppliers',payload)
 return response.data
}
export async function updateSupplier(id:number,payload:Partial<SupplierPayload>){
 const response=await api.patch('/suppliers/'+id,payload)
 return response.data
}
export async function deactivateSupplier(id:number){
 const response=await api.delete('/suppliers/'+id)
 return response.data
}
export async function getPurchases(filters:PurchaseFilters){
 const response=await api.get('/purchases',{params:{page:filters.page,limit:filters.limit,...(filters.branchId?{branchId:filters.branchId}:{}),...(filters.status?{status:filters.status}:{})}})
 return purchaseListSchema.parse(response.data)
}
export async function createPurchase(payload:PurchasePayload){
 const response=await api.post('/purchases',payload)
 return response.data
}
export async function updatePurchase(id:number,payload:PurchasePayload){
 const response=await api.put('/purchases/'+id,payload)
 return response.data
}
export async function approvePurchase(id:number){
 const response=await api.post('/purchases/'+id+'/approve')
 return response.data
}
export async function cancelPurchase(id:number){
 const response=await api.delete('/purchases/'+id)
 return response.data
}
