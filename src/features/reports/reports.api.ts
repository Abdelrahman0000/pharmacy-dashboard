import {api} from '../../app/api'
import {reportsSummarySchema} from './reports.schema'
export async function getReportsSummary(filters:{from?:string;to?:string;branchId?:number}){
 const response=await api.get('/reports/summary',{params:{...(filters.from?{from:filters.from}:{}),...(filters.to?{to:filters.to}:{}),...(filters.branchId?{branchId:filters.branchId}:{})}})
 return reportsSummarySchema.parse(response.data)
}
