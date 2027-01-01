import {jobTitleListSchema} from '../access-control/access-control.schema'
import {api} from '../../app/api'

export type StaffRecord={id:number;name:string;email:string;phone:string|null;isActive:boolean;isEmailVerified:boolean;role:string;branch:{id:number;name:string;isActive:boolean;isOnDuty:boolean;startedAt:string}|null;jobTitle:{id:number;name:string;isPrimary:boolean;startedAt:string}|null}
export async function getAvailableJobTitles(){const response=await api.get('/access-control/job-titles/active');return jobTitleListSchema.parse(response.data)}
export type StaffFilters={branchId?:number;includeInactive?:boolean}
export async function getEmployees(filters:StaffFilters){const response=await api.get('/employees',{params:filters});return response.data as StaffRecord[]}
export async function getBranchManagers(filters:StaffFilters){const response=await api.get('/branch-managers',{params:filters});return response.data as StaffRecord[]}
export async function createEmployee(payload:{email:string;branchId:number;jobTitleId:number;isOnDuty?:boolean}){const response=await api.post('/employees',payload);return response.data as StaffRecord}
export async function createBranchManager(payload:{email:string;branchId:number;jobTitleId?:number}){const response=await api.post('/branch-managers',payload);return response.data as StaffRecord}
export async function updateEmployee(id:number,payload:{name?:string;phone?:string;jobTitleId?:number;branchId?:number;isOnDuty?:boolean}){const response=await api.patch('/employees/'+id,payload);return response.data as StaffRecord}
export async function updateBranchManager(id:number,payload:{name?:string;phone?:string;jobTitleId?:number;branchId?:number}){const response=await api.patch('/branch-managers/'+id,payload);return response.data as StaffRecord}
export async function deactivateEmployee(id:number){const response=await api.delete('/employees/'+id);return response.data}
export async function deactivateBranchManager(id:number){const response=await api.delete('/branch-managers/'+id);return response.data}
