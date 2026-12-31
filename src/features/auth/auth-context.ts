import {createContext} from 'react'
import type {Session} from './session.schema'
export type AuthContextValue={session:Session|null;loading:boolean;error:string|null;sessionExpiring:boolean;reauthError:string|null;signIn:(email:string,password:string)=>Promise<void>;reauthenticate:(password:string)=>Promise<void>;signOut:()=>void;refresh:()=>Promise<void>}
export const AuthContext=createContext<AuthContextValue|null>(null)
