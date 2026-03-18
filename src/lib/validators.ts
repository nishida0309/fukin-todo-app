import { z } from 'zod/v4'

const taskStatusSchema = z.enum(['todo', 'doing', 'done', 'archived'])

export const createTaskSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です').max(200, 'タイトルは200文字以内です'),
  description: z.string().max(2000, '説明は2000文字以内です').nullable().optional(),
  priority: z.number().int().min(1).max(5).optional().default(3),
  energyRequired: z.number().int().min(1).max(5).optional().default(3),
  estimatedMinutes: z.number().int().min(1).max(480).nullable().optional(),
  dueDate: z.iso.datetime().nullable().optional(),
})

export const updateTaskSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です').max(200, 'タイトルは200文字以内です').optional(),
  description: z.string().max(2000, '説明は2000文字以内です').nullable().optional(),
  priority: z.number().int().min(1).max(5).optional(),
  energyRequired: z.number().int().min(1).max(5).optional(),
  estimatedMinutes: z.number().int().min(1).max(480).nullable().optional(),
  dueDate: z.iso.datetime().nullable().optional(),
  status: taskStatusSchema.optional(),
})

export const updateProfileSchema = z.object({
  currentEnergyLevel: z.number().int().min(1).max(5).optional(),
  workStartTime: z.string().regex(/^\d{2}:\d{2}$/, '時刻はHH:MM形式で入力してください').nullable().optional(),
  workEndTime: z.string().regex(/^\d{2}:\d{2}$/, '時刻はHH:MM形式で入力してください').nullable().optional(),
})

export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
