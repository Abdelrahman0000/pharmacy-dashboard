import {api} from '../../app/api'

export type ManagedUser={id:number;name:string;email:string;phone:string|null;isActive:boolean;isPhoneVerified:boolean;branches:{branchId:number;branch:{name:string}}[]}
export type UserDetails=Pick<ManagedUser,'id'|'name'|'email'|'phone'|'isActive'|'isPhoneVerified'>
export async function getManagedUsers(){const response=await api.get('/users');return response.data as ManagedUser[]}
export async function getManagedUser(id:number){const response=await api.get('/users/'+id);return response.data as UserDetails}
