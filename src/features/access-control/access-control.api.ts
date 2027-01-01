import {api} from '../../app/api'
import {jobTitleListSchema,permissionListSchema,roleHistoryListSchema,roleListSchema} from './access-control.schema'
export async function getRoles(){const response=await api.get('/access-control/roles');return roleListSchema.parse(response.data)}
export async function getPermissions(){const response=await api.get('/access-control/permissions');return permissionListSchema.parse(response.data)}
export async function saveRolePermissions(id:number,permissionIds:number[]){const response=await api.put('/access-control/roles/'+id+'/permissions',{permissionIds});return response.data}
export async function getJobTitles(){const response=await api.get('/access-control/job-titles');return jobTitleListSchema.parse(response.data)}
export async function createJobTitle(payload:{name:string;description?:string}){const response=await api.post('/access-control/job-titles',payload);return response.data}
export async function updateJobTitle(id:number,payload:{name?:string;description?:string;isActive?:boolean}){const response=await api.patch('/access-control/job-titles/'+id,payload);return response.data}
export async function deactivateJobTitle(id:number){const response=await api.delete('/access-control/job-titles/'+id);return response.data}
export async function getRoleHistory(){const response=await api.get('/access-control/role-history');return roleHistoryListSchema.parse(response.data)}
