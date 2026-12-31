import {api} from '../../app/api'
import {movementListSchema} from './ledger.schema'

export type MovementFilters={page:number;limit:number;branchId?:number;batchId?:number;type?:string;startDate?:string;endDate?:string}
export async function getInventoryMovements(filters:MovementFilters){
 const response=await api.get('/inventory/movements',{params:{page:filters.page,limit:filters.limit,...(filters.branchId?{branchId:filters.branchId}:{}),...(filters.batchId?{batchId:filters.batchId}:{}),...(filters.type?{type:filters.type}:{}),...(filters.startDate?{startDate:filters.startDate}:{}),...(filters.endDate?{endDate:filters.endDate}:{})}})
 return movementListSchema.parse(response.data)
}
