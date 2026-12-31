import axios,{type AxiosResponse, type InternalAxiosRequestConfig} from 'axios'
import {tokenStore} from './tokenStore'
export const api=axios.create({baseURL:'/api',timeout:15000})
type RetryConfig=InternalAxiosRequestConfig&{_pharmoraRetried?:boolean}
type ReauthenticationHandler=(config:RetryConfig)=>Promise<AxiosResponse>
let reauthenticationHandler:ReauthenticationHandler|null=null
export function setReauthenticationHandler(handler:ReauthenticationHandler|null){reauthenticationHandler=handler}
api.interceptors.request.use(config=>{const token=tokenStore.get();if(token)config.headers.Authorization=`Bearer ${token}`;return config})
api.interceptors.response.use(response=>response,error=>{if(axios.isAxiosError(error)&&error.response?.status===401){const message=(error.response.data as {message?:string}|undefined)?.message;const config=error.config as RetryConfig|undefined;if(message==='Unauthorized'&&config){if(config.url?.includes('/auth/session')){tokenStore.clear();return Promise.reject(error)}if(!config._pharmoraRetried&&reauthenticationHandler){config._pharmoraRetried=true;return reauthenticationHandler(config)}tokenStore.clear()}}return Promise.reject(error)})
export function apiMessage(error:unknown,fallback='حدث خطأ غير متوقع'){if(!axios.isAxiosError(error))return error instanceof Error?error.message:fallback;const message=(error.response?.data as {message?:string|string[]}|undefined)?.message;return Array.isArray(message)?message.join('، '):message||fallback}
