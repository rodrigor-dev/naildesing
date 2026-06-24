'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import { CalendarDays, Clock, Check, ArrowLeft, Sparkles } from 'lucide-react'
import { formatCurrency, addMinutes, timeToMinutes, generateTimeSlots } from '@/lib/utils'
import type { Service, Appointment, BusinessHours, BlockedDate } from '@/types'

type Step = 'service' | 'date' | 'time' | 'confirm'

const generateAvailableSlots = (
  date: string,
  service: Service,
  hours: BusinessHours[],
  blockedDates: BlockedDate[],
  appointments: Appointment[]
) => {
  const dayOfWeek = new Date(date + 'T12:00:00').getDay()
  const dayHours = hours.find(h => h.day_of_week === dayOfWeek)
  if (!dayHours || !dayHours.is_open) return []

  const isBlockedDate = blockedDates.some(bd =>
    bd.date === date && bd.is_all_day
  )
  if (isBlockedDate) return []

  let slots = generateTimeSlots(dayHours.open_time, dayHours.close_time, 30)

  if (dayHours.lunch_start && dayHours.lunch_end) {
    slots = slots.filter(s =>
      timeToMinutes(s) < timeToMinutes(dayHours.lunch_start!) ||
      timeToMinutes(s) >= timeToMinutes(dayHours.lunch_end!)
    )
  }

  const dayBlockedRanges = blockedDates.filter(bd => bd.date === date && !bd.is_all_day)
  slots = slots.filter(slot => {
    const slotStart = timeToMinutes(slot)
    const slotEnd = slotStart + service.duration_minutes
    return !dayBlockedRanges.some(bd => {
      const bStart = timeToMinutes(bd.start_time!)
      const bEnd = timeToMinutes(bd.end_time!)
      return slotStart < bEnd && bStart < slotEnd
    })
  })

  slots = slots.filter(slot => {
    const slotStart = timeToMinutes(slot)
    const slotEnd = slotStart + service.duration_minutes
    return !appointments.some(apt => {
      const aptStart = timeToMinutes(apt.start_time)
      const aptEnd = timeToMinutes(apt.end_time)
      return slotStart < aptEnd && aptStart < slotEnd
    })
  })

  const closeMinutes = timeToMinutes(dayHours.close_time)
  slots = slots.filter(slot => {
    const slotStart = timeToMinutes(slot)
    return slotStart + service.duration_minutes <= closeMinutes
  })

  return slots
}

export default function AgendarPage() {
  const router = useRouter()
  const { user, profile } = useAuth()
  const supabase = createClient()

  const [step, setStep] = useState<Step>('service')
  const [services, setServices] = useState<Service[]>([])
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    const fetchServices = async () => {
      const { data } = await supabase
        .from('services')
        .select('*')
        .eq('active', true)
        .order('name')
      if (data) setServices(data as Service[])
    }
    fetchServices()
  }, [])

  useEffect(() => {
    if (!selectedService || !selectedDate) {
      setAvailableSlots([])
      return
    }

    const fetchSlots = async () => {
      const dayOfWeek = new Date(selectedDate + 'T12:00:00').getDay()

      const [hoursRes, blockedRes, appointmentsRes] = await Promise.all([
        supabase.from('business_hours').select('*').eq('day_of_week', dayOfWeek),
        supabase.from('blocked_dates').select('*').eq('date', selectedDate),
        supabase.from('appointments').select('*').eq('date', selectedDate).in('status', ['scheduled', 'confirmed', 'in_progress']),
      ])

      const hours = (hoursRes.data || []) as BusinessHours[]
      const blocked = (blockedRes.data || []) as BlockedDate[]
      const appointments = (appointmentsRes.data || []) as Appointment[]

      const slots = generateAvailableSlots(selectedDate, selectedService, hours, blocked, appointments)
      setAvailableSlots(slots)
      setSelectedTime('')
    }

    fetchSlots()
  }, [selectedService, selectedDate])

  const handleSelectService = (service: Service) => {
    setSelectedService(service)
    setStep('date')
  }

  const handleSelectDate = (date: string) => {
    setSelectedDate(date)
    setStep('time')
  }

  const handleSelectTime = (time: string) => {
    setSelectedTime(time)
    setStep('confirm')
  }

  const handleConfirm = async () => {
    if (!user || !selectedService || !selectedDate || !selectedTime) return

    setSubmitting(true)
    try {
      const { data: professionals } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('role', 'admin')
        .limit(1)

      const professionalId = professionals?.[0]?.user_id || user.id

      const endTime = addMinutes(selectedTime, selectedService.duration_minutes)

      const { error } = await supabase.from('appointments').insert({
        client_id: user.id,
        service_id: selectedService.id,
        professional_id: professionalId,
        date: selectedDate,
        start_time: selectedTime,
        end_time: endTime,
        status: 'scheduled',
      })

      if (error) throw error

      toast.success('Agendamento realizado com sucesso!')
      router.push('/cliente/meus-agendamentos')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao criar agendamento'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  const formatTimeDisplay = (time: string) => {
    return time.slice(0, 5)
  }

  if (!user) return null

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">
          Agendar Horário
        </h1>
        <p className="text-zinc-500 mt-1">Escolha o serviço, data e horário ideal para você</p>
      </div>

      <div className="flex items-center gap-2 mb-8">
        {(['service', 'date', 'time', 'confirm'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                step === s
                  ? 'bg-pink-600 text-white'
                  : ['date', 'time', 'confirm'].indexOf(s) <= ['service', 'date', 'time', 'confirm'].indexOf(step) && s !== step
                  ? 'bg-pink-100 text-pink-700'
                  : 'bg-zinc-100 text-zinc-400'
              }`}
            >
              {['date', 'time', 'confirm'].indexOf(s) <= ['service', 'date', 'time', 'confirm'].indexOf(step) && s !== step ? (
                <Check className="h-4 w-4" />
              ) : (
                i + 1
              )}
            </div>
            <span
              className={`text-sm hidden sm:inline ${
                step === s ? 'text-pink-700 font-medium' : 'text-zinc-400'
              }`}
            >
              {s === 'service' ? 'Serviço' : s === 'date' ? 'Data' : s === 'time' ? 'Horário' : 'Confirmar'}
            </span>
            {i < 3 && <div className="w-8 h-px bg-zinc-200 mx-1 hidden sm:block" />}
          </div>
        ))}
      </div>

      {step === 'service' && (
        <div>
          <h2 className="text-lg font-semibold text-zinc-800 mb-4">Selecione o Serviço</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {services.map((service) => (
              <Card
                key={service.id}
                className={`cursor-pointer border-2 transition-all hover:shadow-md ${
                  selectedService?.id === service.id
                    ? 'border-pink-500 bg-pink-50'
                    : 'border-pink-100 hover:border-pink-300'
                }`}
                onClick={() => handleSelectService(service)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-zinc-800">{service.name}</h3>
                    <Sparkles className="h-4 w-4 text-pink-500 shrink-0" />
                  </div>
                  {service.description && (
                    <p className="text-sm text-zinc-500 mb-3">{service.description}</p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-pink-600">
                      {formatCurrency(service.price)}
                    </span>
                    <span className="text-sm text-zinc-400 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {service.duration_minutes} min
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {services.length === 0 && (
            <p className="text-center text-zinc-400 py-12">Nenhum serviço disponível no momento.</p>
          )}
        </div>
      )}

      {step === 'date' && (
        <div>
          <Button
            variant="ghost"
            className="mb-4 text-zinc-600 hover:text-pink-600 -ml-3"
            onClick={() => setStep('service')}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Voltar
          </Button>

          <Card className="border-pink-100">
            <CardHeader>
              <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-pink-600" />
                Selecione a Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <input
                type="date"
                min={today}
                value={selectedDate}
                onChange={(e) => handleSelectDate(e.target.value)}
                className="w-full rounded-lg border border-pink-200 bg-white px-4 py-3 text-zinc-800 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
              {selectedService && (
                <div className="mt-4 p-4 bg-pink-50 rounded-lg">
                  <p className="text-sm text-zinc-600">
                    Serviço selecionado: <span className="font-medium text-zinc-800">{selectedService.name}</span>
                  </p>
                  <p className="text-sm text-zinc-600">
                    Duração: <span className="font-medium text-zinc-800">{selectedService.duration_minutes} minutos</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {step === 'time' && (
        <div>
          <Button
            variant="ghost"
            className="mb-4 text-zinc-600 hover:text-pink-600 -ml-3"
            onClick={() => setStep('date')}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Voltar
          </Button>

          <Card className="border-pink-100">
            <CardHeader>
              <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
                <Clock className="h-5 w-5 text-pink-600" />
                Selecione o Horário
              </CardTitle>
            </CardHeader>
            <CardContent>
              {availableSlots.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-zinc-400">Nenhum horário disponível para esta data.</p>
                  <p className="text-sm text-zinc-400 mt-1">Tente selecionar outra data.</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                  {availableSlots.map((time) => (
                    <button
                      key={time}
                      onClick={() => handleSelectTime(time)}
                      className={`py-3 px-2 rounded-lg text-sm font-medium border transition-all ${
                        selectedTime === time
                          ? 'bg-pink-600 text-white border-pink-600 shadow-md'
                          : 'bg-white text-zinc-700 border-pink-200 hover:border-pink-400 hover:bg-pink-50'
                      }`}
                    >
                      {formatTimeDisplay(time)}
                    </button>
                  ))}
                </div>
              )}

              {selectedService && (
                <div className="mt-4 p-4 bg-pink-50 rounded-lg">
                  <p className="text-sm text-zinc-600">
                    Serviço: <span className="font-medium text-zinc-800">{selectedService.name}</span>
                  </p>
                  <p className="text-sm text-zinc-600">
                    Data: <span className="font-medium text-zinc-800">{new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR')}</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {step === 'confirm' && (
        <div>
          <Button
            variant="ghost"
            className="mb-4 text-zinc-600 hover:text-pink-600 -ml-3"
            onClick={() => setStep('time')}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Voltar
          </Button>

          <Card className="border-pink-100">
            <CardHeader>
              <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
                <Check className="h-5 w-5 text-green-600" />
                Confirme seu Agendamento
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedService && (
                <div className="p-4 bg-pink-50 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-zinc-500">Serviço</span>
                    <span className="text-sm font-medium text-zinc-800">{selectedService.name}</span>
                  </div>
                  {selectedService.description && (
                    <div className="flex justify-between">
                      <span className="text-sm text-zinc-500">Descrição</span>
                      <span className="text-sm text-zinc-600">{selectedService.description}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-sm text-zinc-500">Duração</span>
                    <span className="text-sm font-medium text-zinc-800">{selectedService.duration_minutes} minutos</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-zinc-500">Data</span>
                    <span className="text-sm font-medium text-zinc-800">
                      {new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-zinc-500">Horário</span>
                    <span className="text-sm font-medium text-zinc-800">{formatTimeDisplay(selectedTime)}</span>
                  </div>
                  <div className="border-t border-pink-200 pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-base font-semibold text-zinc-800">Valor</span>
                      <span className="text-lg font-bold text-pink-600">
                        {formatCurrency(selectedService.price)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <Button
                className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 shadow-lg shadow-pink-200"
                size="lg"
                onClick={handleConfirm}
                disabled={submitting}
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Confirmando...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Check className="h-5 w-5" />
                    Confirmar Agendamento
                  </span>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
