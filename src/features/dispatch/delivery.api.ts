import {api} from '../../app/api'
import {collectCashResponseSchema,completeTripResponseSchema,confirmDeliveryResponseSchema,driverMessageSchema,failDeliveryResponseSchema,resendOtpResponseSchema,returnTripResponseSchema,startTripResponseSchema,type DeliveryFailureReason} from './delivery.schema'
export async function startTrip(tripId:number){const response=await api.patch('/delivery/trips/'+tripId+'/start');return startTripResponseSchema.parse(response.data)}
export async function returnTrip(tripId:number){const response=await api.patch('/delivery/trips/'+tripId+'/return');return returnTripResponseSchema.parse(response.data)}
export async function completeTrip(tripId:number){const response=await api.patch('/delivery/trips/'+tripId+'/complete');return completeTripResponseSchema.parse(response.data)}
export async function confirmDelivery(orderId:number,otp:string){const response=await api.patch('/delivery/orders/'+orderId+'/confirm',{otp});return confirmDeliveryResponseSchema.parse(response.data)}
export async function failDelivery(orderId:number,reason:DeliveryFailureReason,notes?:string){const response=await api.patch('/delivery/orders/'+orderId+'/fail',{reason,...(notes?{notes}:{})});return failDeliveryResponseSchema.parse(response.data)}
export async function resendDeliveryOtp(orderId:number){const response=await api.patch('/delivery/orders/'+orderId+'/resend-otp');return resendOtpResponseSchema.parse(response.data)}
export async function collectDeliveryCash(orderId:number){const response=await api.patch('/delivery/orders/'+orderId+'/collect-cash');return collectCashResponseSchema.parse(response.data)}
