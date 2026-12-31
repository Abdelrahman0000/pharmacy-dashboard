import {z} from 'zod'
export const staffRoles=['EMPLOYEE','BRANCH_MANAGER','MULTI_BRANCH_MANAGER','COMPANY_OWNER'] as const
export const sessionSchema=z.object({user:z.object({id:z.number(),name:z.string(),email:z.string().email(),phone:z.string().nullable()}),role:z.object({name:z.string()}),permissions:z.array(z.string()),branchScope:z.enum(['ALL','ASSIGNED']),branches:z.array(z.object({id:z.number(),name:z.string(),isOnDuty:z.boolean()})),jobTitle:z.object({id:z.number(),name:z.string()}).nullable()}).superRefine((value,ctx)=>{if(!staffRoles.includes(value.role.name as typeof staffRoles[number]))ctx.addIssue({code:'custom',message:'هذا الحساب غير مصرح له باستخدام لوحة الإدارة',path:['role','name']})})
export const loginSchema=z.object({accessToken:z.string().min(1),user:z.object({id:z.number(),name:z.string(),email:z.string().email(),phone:z.string().nullable().optional()}).passthrough()})
export type Session=z.infer<typeof sessionSchema>
