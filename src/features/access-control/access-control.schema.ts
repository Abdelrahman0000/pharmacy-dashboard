import {z} from 'zod'
const permission=z.object({id:z.number().int(),code:z.string(),name:z.string(),description:z.string().nullable(),isActive:z.boolean()}).passthrough()
const rolePermission=z.object({roleId:z.number().int(),permissionId:z.number().int(),permission}).passthrough()
export const roleListSchema=z.array(z.object({id:z.number().int(),name:z.string(),description:z.string().nullable(),isActive:z.boolean(),permissions:z.array(rolePermission)}).passthrough())
export const permissionListSchema=z.array(permission)
export const jobTitleListSchema=z.array(z.object({id:z.number().int(),name:z.string(),description:z.string().nullable(),isActive:z.boolean()}).passthrough())
export const roleHistoryListSchema=z.array(z.object({id:z.number().int(),userId:z.number().int(),changedAt:z.string(),user:z.object({id:z.number(),name:z.string(),email:z.string()}),oldRole:z.object({name:z.string()}),newRole:z.object({name:z.string()}),changedBy:z.object({id:z.number(),name:z.string(),email:z.string()}).nullable()}).passthrough())
export type Role=z.infer<typeof roleListSchema>[number]
export type Permission=z.infer<typeof permissionListSchema>[number]
export type JobTitle=z.infer<typeof jobTitleListSchema>[number]
export type RoleHistory=z.infer<typeof roleHistoryListSchema>[number]
