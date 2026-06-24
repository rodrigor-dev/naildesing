import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo de 6 caracteres'),
})

export const signUpSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo de 6 caracteres'),
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  phone: z.string().min(10, 'Telefone inválido').max(11, 'Telefone inválido'),
})

export const profileSchema = z.object({
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  phone: z.string().min(10, 'Telefone inválido'),
})

export const serviceSchema = z.object({
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  description: z.string().optional(),
  price: z.number().positive('Preço deve ser positivo'),
  duration_minutes: z.number().int().positive('Duração deve ser positiva'),
})

export const appointmentSchema = z.object({
  service_id: z.string().uuid('Serviço inválido'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido'),
})

export const businessHoursSchema = z.object({
  day_of_week: z.number().int().min(0).max(6),
  open_time: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido'),
  close_time: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido'),
  lunch_start: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido').optional(),
  lunch_end: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido').optional(),
  is_open: z.boolean(),
})

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
})

export const blockedDateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido').optional(),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido').optional(),
  reason: z.string().min(2, 'Motivo é obrigatório'),
  is_all_day: z.boolean().default(true),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type SignUpFormData = z.infer<typeof signUpSchema>
export type ProfileFormData = z.infer<typeof profileSchema>
export type ServiceFormData = z.infer<typeof serviceSchema>
export type AppointmentFormData = z.infer<typeof appointmentSchema>
export type BusinessHoursFormData = z.infer<typeof businessHoursSchema>
export type ReviewFormData = z.infer<typeof reviewSchema>
export type BlockedDateFormData = z.infer<typeof blockedDateSchema>
