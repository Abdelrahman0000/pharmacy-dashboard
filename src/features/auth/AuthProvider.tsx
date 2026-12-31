import {useCallback,useEffect,useMemo,useState,type PropsWithChildren} from 'react'
import {useQuery,useQueryClient} from '@tanstack/react-query'
import {apiMessage} from '../../app/api'
import {tokenStore} from '../../app/tokenStore'
import {getSession,loginRequest} from './auth.api'
import {AuthContext,type AuthContextValue} from './auth-context'
export function AuthProvider({children}:PropsWithChildren){const client=useQueryClient();const [active,setActive]=useState(Boolean(tokenStore.get()));const query=useQuery({queryKey:['auth','session'],queryFn:getSession,enabled:active,retry:false,staleTime:60000})
useEffect(()=>{if(query.isError&&query.error&&typeof query.error==='object'&&'response' in query.error&&(query.error as {response?:{status?:number}}).response?.status===401){tokenStore.clear();setActive(false)}},[query.isError,query.error])
const signIn=useCallback(async(email:string,password:string)=>{try{const result=await loginRequest(email,password);tokenStore.set(result.accessToken);setActive(true);await client.fetchQuery({queryKey:['auth','session'],queryFn:getSession,staleTime:0})}catch(error){tokenStore.clear();setActive(false);throw new Error(error instanceof Error?error.message:apiMessage(error,'تعذر تسجيل الدخول'))}},[client])
const signOut=useCallback(()=>{tokenStore.clear();setActive(false);client.clear()},[client])
const refresh=useCallback(async()=>{await query.refetch()},[query])
const value=useMemo<AuthContextValue>(()=>({session:query.data??null,loading:active&&query.isPending,error:query.isError?apiMessage(query.error,'تعذر التحقق من الجلسة'):null,signIn,signOut,refresh}),[query.data,query.isPending,query.isError,query.error,active,signIn,signOut,refresh])
return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>}
