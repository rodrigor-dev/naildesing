'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { ChevronLeft, ChevronRight, CalendarDays, Clock, User, Scissors, Check, X, Play, Square, AlertCircle } from 'lucide-react'
import { formatDate, formatTime, formatCurrency, generateTimeSlots, timeToMinutes, addMinutes, getStatusColor, getStatusLabel } from '@/lib/utils'
import type { Appointment, Service, Profile, BusinessHours, BlockedDate } from '@/types'

export default function AdminAgenda() {
  const supabase = createClient()
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0])
  const [appointments, setAppointments] = useState<(Appointment & { service?: Service; client?: Profile })[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [clients, setClients] = useState<Profile[]>([])
  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([])
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([])
  const [loading, setLoading] = useState(true)
  const [timeSlots, setTimeSlots] = useState<string[]>([])

  const [createOpen, setCreateOpen] = useState(false)
  const [newAppointmentClient, setNewAppointmentClient] = useState('')
  const [newAppointmentService, setNewAppointmentService] = useState('')
  const [newAppointmentTime, setNewAppointmentTime] = useState('')
  const [newAppointmentNotes, setNewAppointmentNotes] = useState('')
  const [creating, setCreating] = useState(false)

  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<(Appointment & { service?: Service; client?: Profile }) | null>(null)
  const [statusLoading, setStatusLoading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [currentDate])

  const fetchData = async () => {
    setLoading(true)
    try {
      const dayOfWeek = new Date(currentDate + 'T12:00:00').getDay()

      const [apptsRes, servicesRes, clientsRes, hoursRes, blockedRes] = await Promise.all([
        supabase.from('appointments').select('*, service:services(*), client:profiles(*)').eq('date', currentDate).order('start_time'),
        supabase.from('services').select('*').eq('active', true).order('name'),
        supabase.from('profiles').select('*').eq('role', 'client').order('name'),
        supabase.from('business_hours').select('*').eq('day_of_week', dayOfWeek),
        supabase.from('blocked_dates').select('*').eq('date', currentDate),
      ])

      setAppointments((apptsRes.data || []) as (Appointment & { service?: Service; client?: Profile })[])
      setServices((servicesRes.data || []) as Service[])
      setClients((clientsRes.data || []) as Profile[])
      setBusinessHours((hoursRes.data || []) as BusinessHours[])
      setBlockedDates((blockedRes.data || []) as BlockedDate[])

      const dayHours = (hoursRes.data as BusinessHours[])?.[0]
      if (dayHours?.is_open) {
        let slots = generateTimeSlots(dayHours.open_time, dayHours.close_time, 30)
        if (dayHours.lunch_start && dayHours.lunch_end) {
          slots = slots.filter(s =>
            timeToMinutes(s) < timeToMinutes(dayHours.lunch_start!) ||
            timeToMinutes(s) >= timeToMinutes(dayHours.lunch_end!)
          )
        }
        setTimeSlots(slots)
      } else {
        setTimeSlots([])
      }
    } catch {
      toast.error('Erro ao carregar agenda')
    } finally {
      setLoading(false)
    }
  }

  const goToPrevDay = () => {
    const d = new Date(currentDate + 'T12:00:00')
    d.setDate(d.getDate() - 1)
    setCurrentDate(d.toISOString().split('T')[0])
  }

  const goToNextDay = () => {
    const d = new Date(currentDate + 'T12:00:00')
    d.setDate(d.getDate() + 1)
    setCurrentDate(d.toISOString().split('T')[0])
  }

  const goToToday = () => {
    setCurrentDate(new Date().toISOString().split('T')[0])
  }

  const isBlockedAllDay = blockedDates.some(bd => bd.is_all_day)
  const dayHours = businessHours[0]

  const getAppointmentForSlot = (time: string) => {
    return appointments.find(apt => apt.start_time === time)
  }

  const isSlotBlocked = (time: string) => {
    const t = timeToMinutes(time)
    return blockedDates.some(bd =>
      !bd.is_all_day &&
      t >= timeToMinutes(bd.start_time!) &&
      t < timeToMinutes(bd.end_time!)
    )
  }

  const openCreateDialog = (time: string) => {
    setNewAppointmentTime(time)
    setNewAppointmentClient('')
    setNewAppointmentService('')
    setNewAppointmentNotes('')
    setCreateOpen(true)
  }

  const handleCreateAppointment = async () => {
    if (!newAppointmentClient || !newAppointmentService || !newAppointmentTime) {
      toast.error('Preencha todos os campos')
      return
    }

    setCreating(true)
    try {
      const service = services.find(s => s.id === newAppointmentService)
      if (!service) throw new Error('Serviço não encontrado')

      const endTime = addMinutes(newAppointmentTime, service.duration_minutes)

      const { data: adminProfile } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('role', 'admin')
        .limit(1)

      const professionalId = adminProfile?.[0]?.user_id || ''

      const { error } = await supabase.from('appointments').insert({
        client_id: newAppointmentClient,
        service_id: newAppointmentService,
        professional_id: professionalId,
        date: currentDate,
        start_time: newAppointmentTime,
        end_time: endTime,
        status: 'scheduled',
        notes: newAppointmentNotes || null,
      })

      if (error) throw error

      toast.success('Agendamento criado com sucesso')
      setCreateOpen(false)
      fetchData()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao criar agendamento'
      toast.error(message)
    } finally {
      setCreating(false)
    }
  }

  const openDetailDialog = (apt: Appointment & { service?: Service; client?: Profile }) => {
    setSelectedAppointment(apt)
    setDetailOpen(true)
  }

  const handleChangeStatus = async (status: Appointment['status']) => {
    if (!selectedAppointment) return
    setStatusLoading(true)
    try {
      const updates: Partial<Appointment> = { status }
      if (status === 'cancelled') {
        updates.cancelled_at = new Date().toISOString()
        updates.cancellation_reason = 'Cancelado pelo administrador'
      }
      const { error } = await supabase
        .from('appointments')
        .update(updates)
        .eq('id', selectedAppointment.id)

      if (error) throw error
      toast.success('Status atualizado')
      setDetailOpen(false)
      fetchData()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao atualizar status'
      toast.error(message)
    } finally {
      setStatusLoading(false)
    }
  }

  const today = new Date().toISOString().split('T')[0]
  const isToday = currentDate === today

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Agenda</h1>
          <p className="text-zinc-500 mt-1">Gerencie os agendamentos do dia</p>
        </div>
        <Button variant={isToday ? 'default' : 'outline'} size="sm" onClick={goToToday}>
          Hoje
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={goToPrevDay}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="text-center">
          <p className="text-lg font-semibold text-zinc-800">
            {new Date(currentDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
          {isToday && <Badge variant="default" className="mt-1">Hoje</Badge>}
        </div>
        <Button variant="ghost" onClick={goToNextDay}>
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-600 border-t-transparent" />
        </div>
      ) : (
        <Card className="border-pink-100">
          <CardContent className="p-0">
            {!dayHours?.is_open || isBlockedAllDay ? (
              <div className="text-center py-16">
                <CalendarDays className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
                <p className="text-zinc-500 font-medium">
                  {isBlockedAllDay ? 'Data bloqueada' : 'Dia fechado'}
                </p>
                <p className="text-sm text-zinc-400 mt-1">
                  {isBlockedAllDay
                    ? blockedDates.find(bd => bd.is_all_day)?.reason
                    : 'Não há horários de funcionamento para este dia'}
                </p>
              </div>
            ) : timeSlots.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-zinc-500">Nenhum horário disponível</p>
              </div>
            ) : (
              <div className="divide-y divide-pink-100">
                {timeSlots.map((time) => {
                  const apt = getAppointmentForSlot(time)
                  const blocked = isSlotBlocked(time)

                  return (
                    <div
                      key={time}
                      className={`flex items-center px-4 py-3 hover:bg-pink-50 transition-colors ${
                        blocked ? 'bg-red-50' : apt ? 'bg-white' : 'bg-white'
                      }`}
                    >
                      <div className="w-20 shrink-0">
                        <span className={`text-sm font-medium ${blocked ? 'text-red-500' : 'text-zinc-700'}`}>
                          {time.slice(0, 5)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        {blocked ? (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-red-600 line-through">Bloqueado</span>
                            <span className="text-xs text-zinc-400">
                              {blockedDates.find(bd => !bd.is_all_day && timeToMinutes(time) >= timeToMinutes(bd.start_time!) && timeToMinutes(time) < timeToMinutes(bd.end_time!))?.reason}
                            </span>
                          </div>
                        ) : apt ? (
                          <div
                            className="cursor-pointer"
                            onClick={() => openDetailDialog(apt)}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-zinc-800 truncate">
                                {apt.client?.name || 'Cliente'}
                              </span>
                              <Badge className={getStatusColor(apt.status)}>
                                {getStatusLabel(apt.status)}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-zinc-500 mt-0.5">
                              <span className="flex items-center gap-1">
                                <Scissors className="h-3 w-3 text-pink-500" />
                                {apt.service?.name}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3 text-pink-500" />
                                {formatTime(apt.start_time)} - {formatTime(apt.end_time)}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => openCreateDialog(time)}
                            className="text-sm text-zinc-400 hover:text-pink-600 hover:font-medium transition-colors w-full text-left"
                          >
                            + Novo agendamento
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-pink-600" />
              Novo Agendamento
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Data</Label>
              <p className="text-sm font-medium text-zinc-800 mt-1">
                {formatDate(currentDate)} às {newAppointmentTime.slice(0, 5)}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Cliente</Label>
              <Select onValueChange={setNewAppointmentClient} value={newAppointmentClient}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.user_id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Serviço</Label>
              <Select onValueChange={setNewAppointmentService} value={newAppointmentService}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um serviço" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} - {formatCurrency(s.price)} ({s.duration_minutes}min)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Observações</Label>
              <Input
                placeholder="Observações (opcional)"
                value={newAppointmentNotes}
                onChange={(e) => setNewAppointmentNotes(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={handleCreateAppointment}
              disabled={creating || !newAppointmentClient || !newAppointmentService}
            >
              {creating ? 'Criando...' : 'Criar Agendamento'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-pink-600" />
              Detalhes do Agendamento
            </DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="p-4 bg-pink-50 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-zinc-500 flex items-center gap-1"><User className="h-3.5 w-3.5" /> Cliente</span>
                  <span className="text-sm font-medium text-zinc-800">{selectedAppointment.client?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-zinc-500 flex items-center gap-1"><Scissors className="h-3.5 w-3.5" /> Serviço</span>
                  <span className="text-sm font-medium text-zinc-800">{selectedAppointment.service?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-zinc-500 flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Horário</span>
                  <span className="text-sm font-medium text-zinc-800">
                    {formatTime(selectedAppointment.start_time)} - {formatTime(selectedAppointment.end_time)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-zinc-500">Data</span>
                  <span className="text-sm font-medium text-zinc-800">{formatDate(selectedAppointment.date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-zinc-500">Status</span>
                  <Badge className={getStatusColor(selectedAppointment.status)}>
                    {getStatusLabel(selectedAppointment.status)}
                  </Badge>
                </div>
                {selectedAppointment.service && (
                  <div className="flex justify-between border-t border-pink-200 pt-2">
                    <span className="text-sm text-zinc-500">Valor</span>
                    <span className="text-sm font-bold text-pink-700">
                      {formatCurrency(selectedAppointment.service.price)}
                    </span>
                  </div>
                )}
              </div>

              {selectedAppointment.notes && (
                <div className="p-3 bg-zinc-50 rounded-lg">
                  <p className="text-xs text-zinc-500 mb-1">Observações</p>
                  <p className="text-sm text-zinc-700">{selectedAppointment.notes}</p>
                </div>
              )}

              {selectedAppointment.status !== 'cancelled' && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-zinc-700">Alterar Status</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedAppointment.status === 'scheduled' && (
                      <Button size="sm" variant="outline" className="border-green-200 text-green-700 hover:bg-green-50" onClick={() => handleChangeStatus('confirmed')} disabled={statusLoading}>
                        <Check className="h-3.5 w-3.5 mr-1" /> Confirmar
                      </Button>
                    )}
                    {['scheduled', 'confirmed'].includes(selectedAppointment.status) && (
                      <Button size="sm" variant="outline" className="border-yellow-200 text-yellow-700 hover:bg-yellow-50" onClick={() => handleChangeStatus('in_progress')} disabled={statusLoading}>
                        <Play className="h-3.5 w-3.5 mr-1" /> Iniciar
                      </Button>
                    )}
                    {selectedAppointment.status === 'in_progress' && (
                      <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleChangeStatus('completed')} disabled={statusLoading}>
                        <Square className="h-3.5 w-3.5 mr-1" /> Concluir
                      </Button>
                    )}
                    {['scheduled', 'confirmed'].includes(selectedAppointment.status) && (
                      <Button size="sm" variant="destructive" onClick={() => handleChangeStatus('cancelled')} disabled={statusLoading}>
                        <X className="h-3.5 w-3.5 mr-1" /> Cancelar
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {selectedAppointment.cancelled_at && (
                <div className="p-3 bg-red-50 rounded-lg flex items-center gap-2 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  Cancelado em {formatDate(selectedAppointment.cancelled_at)}
                  {selectedAppointment.cancellation_reason && ` - ${selectedAppointment.cancellation_reason}`}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
