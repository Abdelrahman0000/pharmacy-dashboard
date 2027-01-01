import {api} from '../../app/api'
import {branchScheduleSchema,type BranchSchedule} from './branch-schedule.schema'
export async function getBranchSchedule(branchId:number){
 const response=await api.get('/branches/'+branchId+'/schedule')
 return branchScheduleSchema.parse(response.data)
}
export async function saveBranchSchedule(branchId:number,entries:Array<Omit<BranchSchedule,'id'|'branchId'|'createdAt'|'updatedAt'>>){
 const response=await api.put('/branches/'+branchId+'/schedule',entries)
 return branchScheduleSchema.parse(response.data)
}
