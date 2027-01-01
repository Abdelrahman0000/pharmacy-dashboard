import {api} from '../../app/api'
import {stockBatchesSchema,stockProductsSchema,stockRequestListSchema,stockLevelListSchema} from './stock-requests.schema'

export type StockRequestFilters={page:number;limit:number;branchId?:number;status?:string;type?:string}
export type StockInPayload={branchId:number;quantity:number;batchId?:number;productId?:number;batchNumber?:string;expiryDate?:string}
export type StockOutPayload={branchId:number;batchId:number;quantity:number}

export async function getStockRequests(filters:StockRequestFilters){
 const response=await api.get('/inventory/requests',{params:{page:filters.page,limit:filters.limit,...(filters.branchId?{branchId:filters.branchId}:{}),...(filters.status?{status:filters.status}:{}),...(filters.type?{type:filters.type}:{})}})
 return stockRequestListSchema.parse(response.data)
}
export async function getStockProducts(){
 const response=await api.get('/products/all')
 return stockProductsSchema.parse(response.data)
}
export async function getStockBatches(){
 const response=await api.get('/batches')
 return stockBatchesSchema.parse(response.data)
}
export async function createStockInRequest(payload:StockInPayload){
 const response=await api.post('/inventory/stock-in',payload)
 return response.data
}
export async function createStockOutRequest(payload:StockOutPayload){
 const response=await api.post('/inventory/stock-out',payload)
 return response.data
}
export async function approveStockRequest(id:number){
 const response=await api.post('/inventory/requests/'+id+'/approve')
 return response.data
}
export async function rejectStockRequest(id:number,reason:string){
 const response=await api.post('/inventory/requests/'+id+'/reject',{reason})
 return response.data
}

export type StockTransferPayload={sourceBranchId:number;destinationBranchId:number;batchId:number;quantity:number}
export async function transferStock(payload:StockTransferPayload){
 const response=await api.post('/inventory/transfer',payload)
 return response.data
}

export async function getBranchStockLevels(branchId:number){
 const first=await api.get('/inventory/stock-levels',{params:{branchId,page:1,limit:100}})
 const parsed=stockLevelListSchema.parse(first.data)
 if(parsed.pagination.totalPages<=1)return parsed.data
 const rest=await Promise.all(Array.from({length:parsed.pagination.totalPages-1},(_,index)=>api.get('/inventory/stock-levels',{params:{branchId,page:index+2,limit:100}})))
 return [...parsed.data,...rest.flatMap(response=>stockLevelListSchema.parse(response.data).data)]
}
