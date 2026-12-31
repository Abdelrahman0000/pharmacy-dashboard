import {api} from '../../app/api'
import {loginSchema,sessionSchema} from './session.schema'
export async function loginRequest(email:string,password:string){const response=await api.post('/auth/login',{email,password});return loginSchema.parse(response.data)}
export async function getSession(){const response=await api.get('/auth/session');return sessionSchema.parse(response.data)}
