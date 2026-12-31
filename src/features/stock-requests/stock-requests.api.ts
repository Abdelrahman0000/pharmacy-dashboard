import {api} from '../../app/api'
import {batchesSchema,productsSchema,stockRequestsPageSchema} from './stock-requests.schema'
export async function getStockRequests(filters:{page:number;limit:number;branchId?:number;status?:string;type?:string}){const response=await api.get('/inventory/requests',{params:filters});return stockRequestsPageSchema.parse(response.data)}
export async function getStockProducts(){const response=await api.get('/products/all');return productsSchema.parse(response.data)}
export async function getStockBatches(){const response=await api.get('/batches');return batchesSchema.parse(response.data)}
export async function createStockInRequest(payload:{branchId:number;quantity:number;batchId?:number;productId?:number;batchNumber?:string;expiryDate?:string}){const response=await api.post('/inventory/stock-in',payload);return response.data}
export async function createStockOutRequest(payload:{branchId:number;batchId:number;quantity:number}){const response=await api.post('/inventory/stock-out',payload);return response.data}
export async function approveStockRequest(id:number){const response=await api.post('/inventory/requests/'+id+'/approve');return response.data}
export async function rejectStockRequest(id:number,reason:string){const response=await api.post('/inventory/requests/'+id+'/reject',{reason});return response.data}
