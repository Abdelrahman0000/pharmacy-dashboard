import {api} from '../../app/api'
import {chatConversationListSchema,chatConversationSchema,chatMessageListSchema} from './chat.schema'

export type ChatFilters={page:number;limit:number;status?:string;assigned?:'me'|'unassigned'|'any';branchId?:number;unreadOnly?:boolean}
export type ChatMessagePayload={body?:string;clientMessageId:string;attachmentIds?:number[]}
export async function getStaffConversations(filters:ChatFilters){const response=await api.get('/chat/staff/conversations',{params:{page:filters.page,limit:filters.limit,...(filters.status?{status:filters.status}:{}),...(filters.assigned?{assigned:filters.assigned}:{}),...(filters.branchId?{branchId:filters.branchId}:{}),...(filters.unreadOnly?{unreadOnly:true}:{})}});return chatConversationListSchema.parse(response.data)}
export async function getStaffConversation(id:number){const response=await api.get('/chat/staff/conversations/'+id);return chatConversationSchema.parse(response.data)}
export async function getStaffMessages(id:number){const response=await api.get('/chat/staff/conversations/'+id+'/messages',{params:{limit:100}});return chatMessageListSchema.parse(response.data)}
export async function sendStaffMessage(id:number,payload:ChatMessagePayload){const response=await api.post('/chat/staff/conversations/'+id+'/messages',payload);return response.data}
export async function uploadStaffAttachment(id:number,file:File){const data=new FormData();data.append('file',file);const response=await api.post('/chat/staff/conversations/'+id+'/attachments',data);return response.data as {id:number;originalName:string;mimeType:string;sizeBytes:number;status:string}}
export async function downloadStaffAttachment(id:number){const response=await api.get('/chat/staff/attachments/'+id,{responseType:'blob'});return response.data as Blob}
export async function markStaffRead(id:number,upToSeq:number){const response=await api.patch('/chat/staff/conversations/'+id+'/read',{upToSeq});return response.data}
export async function claimConversation(id:number){const response=await api.patch('/chat/staff/conversations/'+id+'/claim');return response.data}
export async function assignConversation(id:number,employeeId:number){const response=await api.patch('/chat/staff/conversations/'+id+'/assign',{employeeId});return response.data}
export async function unassignConversation(id:number){const response=await api.patch('/chat/staff/conversations/'+id+'/unassign');return response.data}
export async function closeConversation(id:number){const response=await api.patch('/chat/staff/conversations/'+id+'/close');return response.data}
export async function reopenConversation(id:number){const response=await api.patch('/chat/staff/conversations/'+id+'/reopen');return response.data}
