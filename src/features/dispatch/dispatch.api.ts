import {api} from '../../app/api'
import {createTripResponseSchema,eligibleDriversSchema,type CreateTripInput} from './dispatch.schema'
export async function getEligibleDrivers(branchId:number){const response=await api.get('/delivery/drivers/eligible',{params:{branchId}});return eligibleDriversSchema.parse(response.data)}
export async function createDeliveryTrip(input:CreateTripInput){const response=await api.post('/delivery/trips',input);return createTripResponseSchema.parse(response.data)}
