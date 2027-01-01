import {api} from '../../app/api'
import {deliveryTripListSchema} from './trips.schema'
export async function getDeliveryTrips(branchId?:number){
 const response=await api.get('/delivery/trips',{params:branchId===undefined?{}:{branchId}})
 return deliveryTripListSchema.parse(response.data)
}
