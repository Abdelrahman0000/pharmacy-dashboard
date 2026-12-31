import {useCallback,useEffect,useMemo,useState,type PropsWithChildren} from 'react'
import {useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {tokenStore} from '../../app/tokenStore'
import {getSession,loginRequest} from './auth.api'
import {AuthContext,type AuthContextValue} from './auth-context'
function isUnauthorized(error:unknown){return Boolean(error&&typeof error==='object'&&'response' in error&&(error as {response?:{status?:number}}).response?.status===401)}
function getExpiryDelay(token:string){try{const payload=token.split('.')[1];if(!payload)return null;const normalized=payload.replace(/-/g,'+').replace(/_/g,'/');const data=JSON.parse(atob(normalized)) as {exp?:unknown};return typeof data.exp==='number'?Math.max(0,data.exp*1000-Date.now()-120000):null}catch{return null}}
export function AuthProvider({children}:PropsWithChildren){const client=useQueryClient();const [active,setActive]=useState(Boolean(tokenStore.get()));const [sessionExpiring,setSessionExpiring]=useState(false);const query=useQuery({queryKey:['auth','session'],queryFn:getSession,enabled:active,retry:false,staleTime:60000})
useEffect(()=>{if(query.isError&&isUnauthorized(query.error)){tokenStore.clear();setActive(false)}},[query.isError,query.error])
useEffect(()=>{if(!active)return;const token=tokenStore.get();if(!token)return;const delay=getExpiryDelay(token);if(delay===null)return;const timer=window.setTimeout(()=>setSessionExpiring(true),Math.min(delay,2147483647));return()=>window.clearTimeout(timer)},[active])
const signIn=useCallback(async(email:string,password:string)=>{try{const result=await loginRequest(email,password);tokenStore.set(result.accessToken);setSessionExpiring(false);setActive(true);await client.fetchQuery({queryKey:['auth','session'],queryFn:getSession,staleTime:0})}catch(error){tokenStore.clear();setActive(false);throw new Error(error instanceof Error?error.message:apiMessage(error,'تعذر تسجيل الدخول'))}},[client])
const signOut=useCallback(()=>{tokenStore.clear();setActive(false);setSessionExpiring(false);client.clear()},[client])
const refresh=useCallback(async()=>{await query.refetch()},[query])
const dismissExpiry=useCallback(()=>setSessionExpiring(false),[])
const value=useMemo<AuthContextValue>(()=>({session:query.data??null,loading:active&&query.isPending,error:query.isError&&!isUnauthorized(query.error)?apiMessage(query.error,'تعذر التحقق من الجلسة'):null,sessionExpiring,signIn,signOut,refresh,dismissExpiry}),[query.data,query.isPending,query.isError,query.error,active,sessionExpiring,signIn,signOut,refresh,dismissExpiry])
return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>}
