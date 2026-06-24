'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
  DialogFooter, DialogTrigger,
} from '@/components/ui/dialog'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import { CalendarDays, Clock, X, RotateCcw, AlertCircle, Sparkles } from 'lucide-react'
import { formatDate, formatTime, formatCurrency, getStatusColor, getStatusLabel } from '@/lib/utils'
import type { Appointment, Service } from '@/types'

interface AppointmentWithService extends Appointment {
  service: Service
}

export default function MeusAgendamentosPage() {
  const { user } = useAuth()
  const supabase = createClient()
  const [appointments, setAppointments] = useState<AppointmentWithService[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelDialog, setCancelDialog] = useState<AppointmentWithService | null>(null)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (!user) return
    fetchAppointments()
  }, [user])

  const fetchAppointments = async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('appointments')
      .select('*, service:services(*)')
      .eq('client_id', user.id)
      .order('date', { ascending: false })
      .order('start_time', { ascending: false })

    if (error) {
      toast.error('Erro ao carregar agendamentos')
    } else {
      setAppointments((data || []) as AppointmentWithService[])
    }
    setLoading(false)
  }

  const handleCancel = async () => {
    if (!cancelDialog) return
    setCancelling(true)
    try {
      const { error } = await supabase
        .from('appointments')
        .update({
          status: 'cancelled',
          cancellation_reason: 'Cancelado pelo cliente',
          cancelled_at: new Date().toISOString(),
        })
        .eq('id', cancelDialog.id)

      if (error) throw error

      toast.success('Agendamento cancelado com sucesso')
      setCancelDialog(null)
      fetchAppointments()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao cancelar agendamento'
      toast.error(message)
    } finally {
      setCancelling(false)
    }
  }

  const isUpcoming = (apt: AppointmentWithService) => {
    return ['scheduled', 'confirmed'].includes(apt.status)
  }

  const upcoming = appointments.filter(isUpcoming)
  const past = appointments.filter(apt => !isUpcoming(apt))

  if (!user) return null

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Meus Agendamentos</h1>
        <p className="text-zinc-500 mt-1">Acompanhe seus horários agendados</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-600 border-t-transparent" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center mx-auto mb-4">
            <CalendarDays className="h-8 w-8 text-pink-500" />
          </div>
          <h3 className="text-lg font-semibold text-zinc-700 mb-2">Nenhum agendamento</h3>
          <p className="text-zinc-400 mb-6">Você ainda não tem agendamentos. Que tal agendar agora?</p>
          <Button
            onClick={() => window.location.href = '/cliente/agendar'}
            className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
          >
            Agendar Horário
          </Button>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div className="mb-10">
              <h2 className="text-lg font-semibold text-zinc-800 mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-pink-600" />
                Próximos Agendamentos
              </h2>
              <div className="space-y-4">
                {upcoming.map((apt) => (
                  <AppointmentCard
                    key={apt.id}
                    appointment={apt}
                    onCancel={setCancelDialog}
                    onReschedule={() => {}}
                  />
                ))}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-zinc-800 mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-zinc-400" />
                Histórico
              </h2>
              <div className="space-y-4">
                {past.map((apt) => (
                  <AppointmentCard
                    key={apt.id}
                    appointment={apt}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <Dialog open={!!cancelDialog} onOpenChange={(open) => !open && setCancelDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cancelar Agendamento</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja cancelar este agendamento?
              {cancelDialog && (
                <div className="mt-3 p-3 bg-pink-50 rounded-lg text-sm space-y-1">
                  <p><span className="font-medium text-zinc-700">Serviço:</span> {cancelDialog.service?.name}</p>
                  <p><span className="font-medium text-zinc-700">Data:</span> {formatDate(cancelDialog.date)}</p>
                  <p><span className="font-medium text-zinc-700">Horário:</span> {formatTime(cancelDialog.start_time)}</p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setCancelDialog(null)}>
              Manter Agendamento
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelando...' : 'Sim, Cancelar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AppointmentCard({
  appointment,
  onCancel,
  onReschedule,
}: {
  appointment: AppointmentWithService
  onCancel?: (apt: AppointmentWithService) => void
  onReschedule?: (apt: AppointmentWithService) => void
}) {
  const isUpcoming = ['scheduled', 'confirmed'].includes(appointment.status)

  return (
    <Card className="border-pink-100 hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-zinc-800 truncate">
                {appointment.service?.name || 'Serviço'}
              </h3>
              <Badge className={getStatusColor(appointment.status)}>
                {getStatusLabel(appointment.status)}
              </Badge>
            </div>

            <div className="space-y-1 text-sm text-zinc-500">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-pink-500 shrink-0" />
                <span>{formatDate(appointment.date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-pink-500 shrink-0" />
                <span>
                  {formatTime(appointment.start_time)} - {formatTime(appointment.end_time)}
                </span>
              </div>
              {appointment.service && (
                <div className="flex items-center gap-2">
                  <span className="text-pink-600 font-medium">
                    {formatCurrency(appointment.service.price)}
                  </span>
                  <span className="text-zinc-300">|</span>
                  <span>{appointment.service.duration_minutes} min</span>
                </div>
              )}
            </div>
          </div>

          {isUpcoming && (
            <div className="flex flex-col gap-2 shrink-0">
              {onCancel && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                  onClick={() => onCancel(appointment)}
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Cancelar
                </Button>
              )}
            </div>
          )}
        </div>

        {appointment.cancelled_at && (
          <div className="mt-3 pt-3 border-t border-red-100 flex items-center gap-2 text-xs text-red-600">
            <AlertCircle className="h-3.5 w-3.5" />
            Cancelado em {formatDate(appointment.cancelled_at)}
            {appointment.cancellation_reason && ` - ${appointment.cancellation_reason}`}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
