import axios,{type AxiosResponse, type InternalAxiosRequestConfig} from 'axios'
import {tokenStore} from './tokenStore'
export const api=axios.create({baseURL:'/api',timeout:15000})
type RetryConfig=InternalAxiosRequestConfig&{_pharmoraRetried?:boolean}
type ReauthenticationHandler=(config:RetryConfig)=>Promise<AxiosResponse>
let reauthenticationHandler:ReauthenticationHandler|null=null
export function setReauthenticationHandler(handler:ReauthenticationHandler|null){reauthenticationHandler=handler}
api.interceptors.request.use(config=>{const token=tokenStore.get();if(token)config.headers.Authorization=`Bearer ${token}`;return config})
api.interceptors.response.use(response=>response,error=>{if(axios.isAxiosError(error)&&error.response?.status===401){const message=(error.response.data as {message?:string}|undefined)?.message;const config=error.config as RetryConfig|undefined;if(message==='Unauthorized'&&config){if(config.url?.includes('/auth/')){tokenStore.clear();return Promise.reject(error)}if(!config._pharmoraRetried&&reauthenticationHandler){config._pharmoraRetried=true;return reauthenticationHandler(config)}tokenStore.clear()}}return Promise.reject(error)})
function isSafeMessage(message:string){const value=message.trim();return value.length>0&&value.length<=200&&!/(?:Cannot\\s+(?:GET|POST|PUT|PATCH|DELETE|OPTIONS)|Internal Server Error|\\b(?:Prisma|SQLSTATE|Sequelize|TypeError|ReferenceError|SyntaxError|Exception)\\b|\\bat\\s+\\w+\\s*\\(|<\\/?(?:html|!doctype)|stack trace)/i.test(value)}
export function apiMessage(error:unknown,fallback='حدث خطأ غير متوقع'){
 if(!axios.isAxiosError(error))return error instanceof Error&&isSafeMessage(error.message)?error.message:fallback
 const raw=(error.response?.data as {message?:string|string[]}|undefined)?.message
 const message=Array.isArray(raw)?raw.join('، '):raw
 if(typeof message==='string'&&isSafeMessage(message))return message
 const status=error.response?.status
 if(status===404)return 'الخدمة المطلوبة غير متاحة حاليًا. حدّث الصفحة أو تواصل مع مسؤول النظام.'
 if(status!==undefined&&status>=500)return 'حدث خطأ في الخادم. حاول مرة أخرى بعد قليل.'
 if(!error.response)return 'تعذر الاتصال بالخادم. تحقق من الاتصال وحاول مرة أخرى.'
 return fallback
}
