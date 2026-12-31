import {api} from '../../app/api'
import {productListSchema,saleListSchema,salesReturnListSchema} from './sales.schema'

export type SalesFilters={page:number;limit:number;branchId?:number;status?:string;invoiceNumber?:string}
export type SalePayload={branchId:number;invoiceNumber:string;items:{productId:number;quantity:number}[]}
export type SalesReturnPayload={salesId:number;returnNumber:string;items:{salesItemId:number;quantity:number}[]}

export async function getProductCatalog(){const response=await api.get('/products/all');return productListSchema.parse(response.data)}
export async function getSales(filters:SalesFilters){const response=await api.get('/sales',{params:{page:filters.page,limit:filters.limit,...(filters.branchId?{branchId:filters.branchId}:{}),...(filters.status?{status:filters.status}:{}),...(filters.invoiceNumber?{invoiceNumber:filters.invoiceNumber}:{})}});return saleListSchema.parse(response.data)}
export async function getSalesReturns(filters:{page:number;limit:number;branchId?:number;salesId?:number}){const response=await api.get('/sales/returns',{params:{page:filters.page,limit:filters.limit,...(filters.branchId?{branchId:filters.branchId}:{}),...(filters.salesId?{salesId:filters.salesId}:{})}});return salesReturnListSchema.parse(response.data)}
export async function createSale(payload:SalePayload){const response=await api.post('/sales',payload);return response.data}
export async function cancelSale(id:number){const response=await api.patch('/sales/'+id+'/cancel');return response.data}
export async function createSalesReturn(payload:SalesReturnPayload){const response=await api.post('/sales/returns',payload);return response.data}
