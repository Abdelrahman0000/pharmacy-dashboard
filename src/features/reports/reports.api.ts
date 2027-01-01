import {api} from '../../app/api'
import {dashboardSummarySchema,reportsSummarySchema} from './reports.schema'

export async function getReportsSummary(filters:{from?:string;to?:string;branchId?:number}){
 const response=await api.get('/reports/summary',{params:{...(filters.from?{from:filters.from}:{}),...(filters.to?{to:filters.to}:{}),...(filters.branchId?{branchId:filters.branchId}:{})}})
 return reportsSummarySchema.parse(response.data)
}

export async function getDashboardSummary(filters:{from?:string;to?:string;branchId?:number}){
 const response=await api.get('/reports/dashboard',{params:{...(filters.from?{from:filters.from}:{}),...(filters.to?{to:filters.to}:{}),...(filters.branchId?{branchId:filters.branchId}:{})}})
 return dashboardSummarySchema.parse(response.data)
}
