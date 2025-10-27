import { z } from 'zod'

export const RegisterSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
})

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const CreateCourseSchema = z.object({
  title: z.string().min(3),
  subtitle: z.string().optional(),
  description: z.string().min(10),
  priceCents: z.number().int().nonnegative(),
  currency: z.string().default('USD'),
  level: z.string().optional(),
  durationHours: z.number().int().nonnegative().optional(),
  imageUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  selfPaced: z.boolean().optional(),
  startDate: z.string().optional(),
  courseType: z.enum(['FREE', 'SCHOLARSHIP', 'PAID', 'TRIMESTER', 'OTHER']).optional(),
  modules: z
    .array(
      z.object({
        order: z.number().int().positive(),
        title: z.string().min(2),
        description: z.string().optional(),
        hours: z.number().int().nonnegative().optional(),
      }),
    )
    .default([]),
  categoryId: z.string().optional(),
  instructorId: z.string().optional(),
  skills: z.array(z.string()).optional(),
})


