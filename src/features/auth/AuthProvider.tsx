import {useCallback,useEffect,useMemo,useRef,useState,type PropsWithChildren} from 'react'
import {useQuery,useQueryClient} from '@tanstack/react-query'
import type {AxiosResponse,InternalAxiosRequestConfig} from 'axios'
import {api,apiMessage,setReauthenticationHandler} from '../../app/api'
import {tokenStore} from '../../app/tokenStore'
import {getSession,loginRequest} from './auth.api'
import {AuthContext,type AuthContextValue} from './auth-context'
function isUnauthorized(error:unknown){return Boolean(error&&typeof error==='object'&&'response' in error&&(error as {response?:{status?:number}}).response?.status===401)}
function getExpiryDelay(token:string){try{const payload=token.split('.')[1];if(!payload)return null;const normalized=payload.replace(/-/g,'+').replace(/_/g,'/');const data=JSON.parse(atob(normalized)) as {exp?:unknown};return typeof data.exp==='number'?Math.max(0,data.exp*1000-Date.now()-120000):null}catch{return null}}
type RetryConfig=InternalAxiosRequestConfig&{_pharmoraRetried?:boolean}
type PendingRequest={config:RetryConfig;resolve:(response:AxiosResponse)=>void;reject:(error:unknown)=>void}
export function AuthProvider({children}:PropsWithChildren){const client=useQueryClient();const [active,setActive]=useState(Boolean(tokenStore.get()));const [sessionExpiring,setSessionExpiring]=useState(false);const [reauthError,setReauthError]=useState<string|null>(null);const pending=useRef<PendingRequest[]>([]);const query=useQuery({queryKey:['auth','session'],queryFn:getSession,enabled:active,retry:false,staleTime:60000})
useEffect(()=>{if(query.isError&&isUnauthorized(query.error)){tokenStore.clear();setActive(false)}},[query.isError,query.error])
useEffect(()=>{if(!active)return;const token=tokenStore.get();if(!token)return;const delay=getExpiryDelay(token);if(delay===null)return;const timer=window.setTimeout(()=>setSessionExpiring(true),Math.min(delay,2147483647));return()=>window.clearTimeout(timer)},[active,query.data?.user.id])
useEffect(()=>{setReauthenticationHandler(config=>new Promise((resolve,reject)=>{pending.current.push({config,resolve,reject});setReauthError(null);setSessionExpiring(true)}));return()=>setReauthenticationHandler(null)},[])
const signIn=useCallback(async(email:string,password:string)=>{try{const result=await loginRequest(email,password);tokenStore.set(result.accessToken);setSessionExpiring(false);setActive(true);await client.fetchQuery({queryKey:['auth','session'],queryFn:getSession,staleTime:0})}catch(error){tokenStore.clear();setActive(false);throw new Error(error instanceof Error?error.message:apiMessage(error,'تعذر تسجيل الدخول'))}},[client])
const reauthenticate=useCallback(async(password:string)=>{const email=query.data?.user.email;if(!email){throw new Error('تعذر تحديد حساب الجلسة الحالية. سجّل الدخول من جديد.')}try{const result=await loginRequest(email,password);tokenStore.set(result.accessToken);setReauthError(null);setSessionExpiring(false);setActive(true);const requests=pending.current.splice(0);await Promise.all(requests.map(item=>api.request(item.config).then(item.resolve,item.reject)));await client.invalidateQueries()}catch(error){const message=apiMessage(error,'كلمة المرور غير صحيحة أو تعذر تجديد الجلسة');setReauthError(message);throw new Error(message)}},[query.data?.user.email,client])
const signOut=useCallback(()=>{const requests=pending.current.splice(0);requests.forEach(item=>item.reject(new Error('تم إنهاء الجلسة')));tokenStore.clear();setActive(false);setSessionExpiring(false);setReauthError(null);client.clear()},[client])
const refresh=useCallback(async()=>{await query.refetch()},[query])
const value=useMemo<AuthContextValue>(()=>({session:query.data??null,loading:active&&query.isPending,error:query.isError&&!isUnauthorized(query.error)?apiMessage(query.error,'تعذر التحقق من الجلسة'):null,sessionExpiring,reauthError,signIn,reauthenticate,signOut,refresh}),[query.data,query.isPending,query.isError,query.error,active,sessionExpiring,reauthError,signIn,reauthenticate,signOut,refresh])
return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>}
