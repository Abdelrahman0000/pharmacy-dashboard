import {api} from '../../app/api'
import {eligibleDriversSchema,tripSchema} from './dispatch.schema'
export async function getEligibleDrivers(branchId:number){const response=await api.get('/delivery/drivers/eligible',{params:{branchId}});return eligibleDriversSchema.parse(response.data)}
export async function createDeliveryTrip(input:{branchId:number;driverId:number;orderIds:number[]}){const response=await api.post('/delivery/trips',input);return tripSchema.parse(response.data)}
