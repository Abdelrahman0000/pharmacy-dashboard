import {api} from '../../app/api'
import {deliveryTripListSchema,deliveryTripSchema} from './trips.schema'
export async function getDeliveryTrips(branchId?:number){
 const response=await api.get('/delivery/trips',{params:branchId===undefined?{}:{branchId}})
 return deliveryTripListSchema.parse(response.data)
}
export async function getDeliveryTrip(id:number){
 const response=await api.get('/delivery/trips/'+id)
 return deliveryTripSchema.parse(response.data)
}
