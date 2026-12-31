import {api} from '../../app/api'
import {stockLevelListSchema} from './inventory.schema'

export type StockLevelFilters={
 page:number
 limit:number
 branchId?:number
 lowStockOnly?:boolean
 lowStockThreshold?:number
 expiryWithinDays?:number
}

export async function getStockLevels(filters:StockLevelFilters){
 const response=await api.get('/inventory/stock-levels',{params:{
  page:filters.page,
  limit:filters.limit,
  ...(filters.branchId?{branchId:filters.branchId}:{}),
  ...(filters.lowStockOnly?{lowStockOnly:'true'}:{}),
  ...(filters.lowStockThreshold!==undefined?{lowStockThreshold:filters.lowStockThreshold}:{}),
  ...(filters.expiryWithinDays?{expiryWithinDays:filters.expiryWithinDays}:{})
 }})
 return stockLevelListSchema.parse(response.data)
}

export async function updateBatch(id:number,payload:{batchNumber:string;expiryDate:string}){
 const response=await api.put('/batches/'+id,payload)
 return response.data
}
