import {z} from 'zod'

const personSchema=z.object({id:z.number().int(),name:z.string(),phone:z.string().nullable().optional()}).passthrough()
const branchSchema=z.object({id:z.number().int(),name:z.string()}).passthrough()
const latestMessageSchema=z.object({id:z.number().int(),seq:z.number().int(),type:z.enum(['USER','SYSTEM']),body:z.string().nullable().optional(),sender:personSchema.nullable().optional(),createdAt:z.string()}).passthrough()
export const chatConversationSchema=z.object({
 id:z.number().int(),orderId:z.number().int().nullable(),status:z.enum(['OPEN','CLOSED']),messageSeq:z.number().int(),lastMessageAt:z.string().nullable(),createdAt:z.string(),
 branch:branchSchema,customer:personSchema,assignedEmployee:personSchema.nullable(),order:z.object({id:z.number().int(),orderNumber:z.string(),status:z.string(),placedAt:z.string().nullable().optional(),deliveredAt:z.string().nullable().optional(),cancelledAt:z.string().nullable().optional()}).passthrough().nullable().optional()
}).passthrough()
export const chatConversationListSchema=z.object({
 data:z.array(z.object({id:z.number().int(),orderId:z.number().int().nullable(),customer:personSchema,branch:branchSchema,assignedEmployee:personSchema.nullable(),status:z.enum(['OPEN','CLOSED']),messageSeq:z.number().int(),lastMessageAt:z.string().nullable(),createdAt:z.string(),latestMessage:latestMessageSchema.nullable(),unreadCount:z.number().int().nonnegative(),messagesCount:z.number().int().nonnegative()}).passthrough()),
 meta:z.object({page:z.number().int().positive(),limit:z.number().int().positive(),total:z.number().int().nonnegative(),totalPages:z.number().int().nonnegative()}).passthrough()
}).passthrough()
const attachmentSchema=z.object({id:z.number().int(),originalName:z.string(),mimeType:z.string(),sizeBytes:z.number().int().nonnegative()}).passthrough()
export const chatMessageSchema=z.object({id:z.number().int(),conversationId:z.number().int(),seq:z.number().int(),senderId:z.number().int().nullable().optional(),type:z.enum(['USER','SYSTEM']),body:z.string().nullable().optional(),createdAt:z.string(),sender:personSchema.nullable().optional(),attachments:z.array(attachmentSchema).optional()}).passthrough()
export const chatMessageListSchema=z.object({messages:z.array(chatMessageSchema),meta:z.object({hasMore:z.boolean(),nextCursor:z.number().int().nullable()}).passthrough()}).passthrough()
export type ChatConversation=z.infer<typeof chatConversationSchema>
export type ChatMessage=z.infer<typeof chatMessageSchema>
