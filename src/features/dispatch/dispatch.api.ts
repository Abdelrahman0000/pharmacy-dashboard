import {api} from '../../app/api'
import {tripSchema} from './dispatch.schema'
export async function createDeliveryTrip(input:{branchId:number;driverId:number;orderIds:number[]}){const response=await api.post('/delivery/trips',input);return tripSchema.parse(response.data)}
