import {api} from '../../app/api'
import {deliveryRateListSchema,deliveryZoneListSchema} from './delivery.schema'

export type ZonePayload={governorate:string;city:string;name:string}
export type RatePayload={branchId:number;zoneId:number;service:'STANDARD'|'EXPRESS';fee:number;minMinutes?:number;maxMinutes?:number}
export async function getDeliveryZones(isActive?:boolean){const response=await api.get('/delivery/zones',{params:isActive===undefined?{}:{isActive:String(isActive)}});return deliveryZoneListSchema.parse(response.data)}
export async function createDeliveryZone(payload:ZonePayload){const response=await api.post('/delivery/zones',payload);return response.data}
export async function updateDeliveryZone(id:number,payload:Partial<ZonePayload>){const response=await api.patch('/delivery/zones/'+id,payload);return response.data}
export async function setDeliveryZoneActive(id:number,active:boolean){const response=await api.patch('/delivery/zones/'+id+'/'+(active?'activate':'deactivate'));return response.data}
export async function getDeliveryRates(){const response=await api.get('/delivery/branch-zone-rates');return deliveryRateListSchema.parse(response.data)}
export async function createDeliveryRate(payload:RatePayload){const response=await api.post('/delivery/branch-zone-rates',payload);return response.data}
export async function updateDeliveryRate(id:number,payload:Partial<Pick<RatePayload,'fee'|'minMinutes'|'maxMinutes'>>&{isActive?:boolean}){const response=await api.patch('/delivery/branch-zone-rates/'+id,payload);return response.data}
