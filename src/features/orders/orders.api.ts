import {api} from '../../app/api'
import {orderDetailSchema,orderListSchema,orderMutationSchema} from './orders.schema'
export type OrderFilters={page:number;limit:number;status?:string;branchId?:number}
export async function getOrders(filters:OrderFilters){const response=await api.get('/orders',{params:{page:filters.page,limit:filters.limit,...(filters.status?{status:filters.status}:{}),...(filters.branchId?{branchId:filters.branchId}:{})}});return orderListSchema.parse(response.data)}
export async function getOrder(id:number){const response=await api.get('/orders/'+id);return orderDetailSchema.parse(response.data)}
export async function startPreparation(id:number){const response=await api.patch('/orders/'+id+'/prepare');return orderMutationSchema.parse(response.data)}
export async function markOrderReady(id:number){const response=await api.patch('/orders/'+id+'/ready');return orderMutationSchema.parse(response.data)}
