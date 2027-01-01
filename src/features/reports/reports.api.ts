import {api} from '../../app/api'
import {salesReportSchema} from './reports.schema'
export async function getSalesReport(filters:{from:string;to:string;branchId?:number}){
 const response=await api.get('/sales/report-summary',{params:filters})
 return salesReportSchema.parse(response.data)
}
