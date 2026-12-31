import axios from 'axios'
import {tokenStore} from './tokenStore'
export const api=axios.create({baseURL:'/api',timeout:15000})
api.interceptors.request.use(config=>{const token=tokenStore.get();if(token)config.headers.Authorization=`Bearer ${token}`;return config})
api.interceptors.response.use(response=>response,error=>{if(axios.isAxiosError(error)&&error.response?.status===401){const message=(error.response.data as {message?:string}|undefined)?.message;if(message==='Unauthorized')tokenStore.clear()}return Promise.reject(error)})
export function apiMessage(error:unknown,fallback='حدث خطأ غير متوقع'){if(!axios.isAxiosError(error))return error instanceof Error?error.message:fallback;const message=(error.response?.data as {message?:string|string[]}|undefined)?.message;return Array.isArray(message)?message.join('، '):message||fallback}
